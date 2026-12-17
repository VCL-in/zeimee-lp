import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import ts from "typescript";
import * as inquiryLib from "../src/lib/fax-inquiry.ts";

// 実環境のキーを読まず、Resend通信を差し替えてrouteの分岐と送信内容を検証する。
function routeFixture({ env = {}, status = 200 } = {}) {
  const calls = [];
  const exports = {};
  const source = readFileSync(new URL("../src/app/api/fax-inquiry/route.ts", import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(compiled, {
    exports,
    require: (id) => {
      if (id === "next/server") return { NextResponse: { json: (value, init) => Response.json(value, init) } };
      if (id === "@/lib/fax-inquiry") return inquiryLib;
      throw new Error(`Unexpected import: ${id}`);
    },
    process: { env: { RESEND_API_KEY: "test-only-fake-key", ...env } },
    console: { error() {} },
    fetch: async (url, init) => {
      calls.push({ url, ...JSON.parse(init.body) });
      return new Response("{}", { status });
    },
  });
  return {
    calls,
    post: (body) => exports.POST(new Request("http://localhost/api/fax-inquiry", {
      method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "application/json" },
    })),
  };
}
const base = { company: "テスト会社", name: "山田", phone: "03-1234-5678", email: "test@example.com" };

test("route：研修と既存3業界が同じ宛先・差出人で送信される", async () => {
  const fixture = routeFixture({ env: { CONTACT_TO_EMAILS: "qa@example.com, qa@example.com", CONTACT_FROM_EMAIL: "QA <qa@example.com>" } });
  for (const body of [
    { ...base, kind: "kenshu", code: "kt", participants: "2" },
    ...["setsubi", "sogo", "oroshi"].map((industry) => ({ ...base, industry, wish: "trial" })),
  ]) assert.equal((await fixture.post(body)).status, 200);
  assert.equal(fixture.calls.length, 4);
  for (const call of fixture.calls) {
    assert.equal(call.url, "https://api.resend.com/emails");
    assert.deepEqual(call.to, ["qa@example.com", "iwasaki@vclab.jp"]);
    assert.equal(call.from, "QA <qa@example.com>");
    assert.equal(call.reply_to, base.email);
  }
  assert.equal(fixture.calls[0].subject, "【FAX研修】申込 F-KT テスト会社");
  assert.match(fixture.calls[1].subject, /FAX／設備工事/);
  assert.match(fixture.calls[2].subject, /FAX／総合工事/);
  assert.match(fixture.calls[3].subject, /FAX／卸/);
});

test("route：既定宛先・差出人と電話のみの申込", async () => {
  const fixture = routeFixture();
  assert.equal((await fixture.post({ ...base, email: "", kind: "kenshu" })).status, 200);
  assert.deepEqual(fixture.calls[0].to, ["vclab.jp@gmail.com", "iwasaki@vclab.jp", "sajimoto@vclab.jp"]);
  assert.equal(fixture.calls[0].from, "Zeimee <noreply@zeimee.com>");
  assert.ok(!("reply_to" in fixture.calls[0]));
  assert.match(fixture.calls[0].subject, /F-不明/);
});

test("route：honeypotは送信せず成功、入力不備は400", async () => {
  const fixture = routeFixture();
  for (const kind of [undefined, "kenshu", "jimusho_kenshu", "kigyo_kenshu"]) {
    const response = await fixture.post({ kind, website: "spam" });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
  }
  for (const change of [{ company: "" }, { phone: "", email: "" }, { participants: "1000" }]) {
    assert.equal((await fixture.post({ ...base, kind: "kenshu", ...change })).status, 400);
  }
  assert.equal(fixture.calls.length, 0);
});

test("route：未設定503とResend失敗502を返し、成功にしない", async () => {
  const missing = routeFixture({ env: { RESEND_API_KEY: "" } });
  assert.equal((await missing.post({ ...base, kind: "kenshu" })).status, 503);
  assert.equal(missing.calls.length, 0);
  const failed = routeFixture({ status: 500 });
  assert.equal((await failed.post({ ...base, kind: "kenshu" })).status, 502);
});


test("route：クライアントofferを信用せず、原稿コードで環境構築メールを送る", async () => {
  const fixture = routeFixture();
  for (const code of ["bor", "bsz", "bks", "bun", "bfd", "st"]) {
    assert.equal((await fixture.post({ ...base, kind: "kenshu", code, offer: "kenshu" })).status, 200);
    const mail = fixture.calls.at(-1);
    assert.equal(mail.subject, `【FAX環境構築】申込 F-${code.toUpperCase()} テスト会社`);
    assert.ok(mail.text.includes("経路: FAX環境構築　zeimee.com/fax/kenshu"));
    assert.ok(mail.html.includes("FAXの無料AI環境構築ページからお申し込みがありました。"));
  }
  assert.equal((await fixture.post({ ...base, kind: "kenshu", code: "aor", offer: "setup" })).status, 200);
  assert.equal(fixture.calls.at(-1).subject, "【FAX研修】申込 F-AOR テスト会社");
});

test("route：事務所研修はFAXと同じ送信設定を使い、住所が必要", async () => {
  const fixture = routeFixture();
  const body = { ...base, kind: "jimusho_kenshu", code: "pt" };
  assert.equal((await fixture.post(body)).status, 400);
  assert.equal(fixture.calls.length, 0);
  assert.equal((await fixture.post({ ...body, address: "東京都" })).status, 200);
  await fixture.post({ ...base, kind: "kenshu" });
  const [office, fax] = fixture.calls;
  for (const field of ["url", "from", "to", "reply_to"]) assert.deepEqual(office[field], fax[field]);
  assert.equal(office.subject, "【事務所研修】申込 P-PT テスト会社");
});

test("route：会社研修は事務所研修と同じ宛先で件名・本文を切り替える", async () => {
  const fixture = routeFixture();
  const body = { ...base, code: "pt", address: "東京都" };
  for (const kind of ["kigyo_kenshu", "jimusho_kenshu"]) {
    assert.equal((await fixture.post({ ...body, kind })).status, 200);
  }
  const [company, office] = fixture.calls;
  for (const field of ["url", "from", "to", "reply_to"]) assert.deepEqual(company[field], office[field]);
  assert.equal(office.subject, "【事務所研修】申込 P-PT テスト会社");
  assert.equal(company.subject, "【会社研修】申込 P-PT テスト会社");
  for (const value of ["会社向けの対面AI研修にお申し込みがありました。", "会社研修　zeimee.com/kenshu/kigyo", "会社名"]) {
    assert.ok(company.text.includes(value));
    assert.ok(company.html.includes(value));
  }
  assert.ok(company.text.includes("会社名: テスト会社"));
});

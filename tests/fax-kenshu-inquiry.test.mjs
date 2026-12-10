import assert from "node:assert/strict";
import { test } from "node:test";
import {
  validateFaxKenshuInquiry,
  normalizeFaxKenshuCode,
  faxKenshuInquiryEmail,
  faxKenshuOffer,
} from "../src/lib/fax-inquiry.ts";

const valid = {
  code: "kt", company: "株式会社テスト", name: "山田 太郎",
  phone: "03-1234-5678", email: "", role: "代表", participants: "10",
  message: "請求書の入力を相談したい",
};

test("研修：電話のみ・メールのみ・任意項目なしで申込できる", () => {
  assert.equal(validateFaxKenshuInquiry(valid).ok, true);
  const result = validateFaxKenshuInquiry({ ...valid, phone: "", email: "test@example.com", role: "", participants: "", message: "" });
  assert.equal(result.ok, true);
  assert.equal(result.inquiry.email, "test@example.com");
  assert.equal(validateFaxKenshuInquiry({ company: "会社", name: "氏名", phone: valid.phone }).ok, true);
});

test("研修：会社名・氏名・連絡先が必要、連絡先の形式も検証", () => {
  for (const change of [{ company: " " }, { name: "" }, { phone: "", email: "" }, { phone: "123" }, { email: "bad" }]) {
    assert.equal(validateFaxKenshuInquiry({ ...valid, ...change }).ok, false);
  }
  for (const body of [null, [], "invalid"]) assert.equal(validateFaxKenshuInquiry(body).ok, false);
});

test("研修：参加人数は任意、1〜999の整数のみ", () => {
  for (const participants of ["", "1", "999", 1, 999]) {
    assert.equal(validateFaxKenshuInquiry({ ...valid, participants }).ok, true);
  }
  for (const participants of ["文字", "0", "1000", "-1", "1.5", "1e2", true, {}, [], 0, 1000]) {
    assert.equal(validateFaxKenshuInquiry({ ...valid, participants }).ok, false, String(participants));
  }
});

test("研修：既知・未知の原稿を保持し、規則外・欠落・複数指定は不明", () => {
  for (const code of ["hg", "nr", "kt", "zk", "sg", "os", "tk", "ab-123", "a".repeat(12)]) {
    assert.equal(normalizeFaxKenshuCode(code), code);
    const result = validateFaxKenshuInquiry({ ...valid, code });
    assert.equal(result.inquiry.code, code);
    assert.match(faxKenshuInquiryEmail(result.inquiry).subject, new RegExp(`F-${code.toUpperCase()} `));
  }
  for (const code of [undefined, "", "a".repeat(13), "KT", " kt ", "@kt", "kt\n", ["kt", "nr"]]) {
    assert.equal(normalizeFaxKenshuCode(code), "不明");
    const result = validateFaxKenshuInquiry({ ...valid, code });
    assert.equal(result.inquiry.code, "不明");
    assert.match(faxKenshuInquiryEmail(result.inquiry).subject, /F-不明/);
  }
});

test("研修：全テキスト入力の長さ制限", () => {
  for (const [field, limit] of Object.entries({ company: 200, name: 100, role: 100, phone: 40, email: 254, message: 2000 })) {
    assert.equal(validateFaxKenshuInquiry({ ...valid, [field]: "a".repeat(limit + 1) }).ok, false, field);
  }
});

test("研修：honeypotはほかの入力不備より優先", () => {
  assert.deepEqual(validateFaxKenshuInquiry({ website: "https://spam.example", participants: "1000" }), { ok: false, spam: true });
});

test("研修：件名・全項目・改行・HTMLエスケープ", () => {
  const result = validateFaxKenshuInquiry({ ...valid, company: "テスト\r\n商事", role: '<b>代表</b>', message: '見積\n<script>"&\'</script>' });
  const mail = faxKenshuInquiryEmail(result.inquiry);
  assert.equal(mail.subject, "【FAX研修】申込 F-KT テスト 商事");
  for (const value of ["原稿記号: F-KT", "会社名: テスト", "お名前: 山田 太郎", "ご役職: <b>代表</b>", "電話番号: 03-1234-5678", "メールアドレス: 未入力", "参加人数: 10", "ご相談したい業務: 見積"]) assert.ok(mail.text.includes(value), value);
  assert.ok(!mail.html.includes("<script>"));
  assert.ok(!mail.html.includes("<b>代表"));
  assert.match(mail.html, /見積<br \/>&lt;script&gt;&quot;&amp;&#039;/);
});


test("原稿の先頭b・stだけが環境構築、それ以外と規則外は研修", () => {
  for (const code of ["bor", "bsz", "bks", "bun", "bfd", "st", "b", "b-new"]) {
    assert.equal(faxKenshuOffer(code), "setup", code);
  }
  for (const code of ["aor", "kt", "sg", "zk", "不明", "", "aob", "BOR", "ST", "bor\n", " bor", "b".repeat(13), undefined, null, ["bor", "kt"], {}]) {
    assert.equal(faxKenshuOffer(code), "kenshu", String(code));
  }
});

test("環境構築：件名・本文・経路・人数とHTMLエスケープ", () => {
  for (const code of ["bor", "bsz", "bks", "bun", "bfd", "st"]) {
    const result = validateFaxKenshuInquiry({ ...valid, code, company: "テスト\r\n商事", message: '<script>"&' });
    assert.equal(result.ok, true);
    const mail = faxKenshuInquiryEmail(result.inquiry);
    assert.equal(mail.subject, `【FAX環境構築】申込 F-${code.toUpperCase()} テスト 商事`);
    const heading = "FAXの無料AI環境構築ページからお申し込みがありました。";
    assert.ok(mail.text.startsWith(heading));
    assert.ok(mail.html.startsWith(`<p>${heading}</p>`));
    assert.ok(mail.text.includes("経路: FAX環境構築　zeimee.com/fax/kenshu"));
    assert.ok(mail.text.includes("対象の人数: 10"));
    assert.ok(!mail.html.includes("<script>"));
    assert.ok(mail.html.includes("&lt;script&gt;&quot;&amp;"));
  }
});

test("環境構築のofferを付けても、メールは原稿から研修と判定する", () => {
  for (const code of ["aor", "kt", "sg", "zk", "aob", "BOR", "", undefined]) {
    const result = validateFaxKenshuInquiry({ ...valid, code, offer: "setup" });
    assert.equal(result.ok, true);
    const mail = faxKenshuInquiryEmail(result.inquiry);
    assert.match(mail.subject, /^【FAX研修】申込 /);
    assert.ok(mail.text.startsWith("FAXの無料AI研修ページからお申し込みがありました。"));
    assert.ok(mail.text.includes("経路: FAX研修　zeimee.com/fax/kenshu"));
  }
});

// 既存routeテストと同様、TSXを変換して外部境界だけ差し替える。
async function componentFixture() {
  const { readFileSync } = await import("node:fs");
  const { default: vm } = await import("node:vm");
  const { default: ts } = await import("typescript");
  const lib = await import("../src/lib/fax-inquiry.ts");
  const runtime = await import("react/jsx-runtime");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const state = [];
  const events = [];
  const requests = [];
  let cursor = 0;
  function load(path, extra = {}) {
    const exports = {};
    const source = readFileSync(new URL(path, import.meta.url), "utf8");
    const compiled = ts.transpileModule(source, { compilerOptions: {
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
    } }).outputText;
    vm.runInNewContext(compiled, {
      exports,
      require(id) {
        if (id === "react/jsx-runtime") return runtime;
        if (id === "@/lib/fax-inquiry") return lib;
        if (id.endsWith("fax.module.css")) return { default: {} };
        if (Object.hasOwn(extra, id)) return extra[id];
        throw new Error(`Unexpected import: ${id}`);
      },
      FormData: class { get(key) { return valid[key] ?? ""; } },
      fetch: async (url, init) => {
        requests.push({ url, body: JSON.parse(init.body) });
        return { ok: true, json: async () => ({ ok: true }) };
      },
    });
    return exports;
  }
  const { FaxKenshuForm } = load("../src/app/fax/FaxKenshuForm.tsx", {
    react: {
      useState(initial) {
        const index = cursor++;
        if (!(index in state)) state[index] = initial;
        return [state[index], (value) => { state[index] = value; }];
      },
      useEffect() {}, useRef() { return { current: null }; },
    },
    "@vercel/analytics": { track: (...args) => events.push(args) },
  });
  const page = load("../src/app/fax/kenshu/page.tsx", {
    "@/components/SiteChrome": {
      SiteChromeHeader: ({ cta }) => runtime.jsx("a", { href: cta.href, children: cta.label }),
      SiteChromeFooter: () => null,
    },
    "@/lib/site-fonts": { siteFontClass: "" },
    "../FaxKenshuForm": { FaxKenshuForm: () => null },
  }).default;
  return {
    page, events, requests, renderToStaticMarkup,
    form(code) { cursor = 0; return FaxKenshuForm({ code }); },
  };
}

test("ページ：環境構築と研修の見出し・CTA・詳細を原稿から切り替える", async () => {
  const fixture = await componentFixture();
  for (const r of ["bor", "st", "aor", "kt", "sg", "unknown", undefined, "BOR", ["bor", "kt"]]) {
    const html = fixture.renderToStaticMarkup(await fixture.page({ searchParams: Promise.resolve({ r }) }));
    const setup = r === "bor" || r === "st";
    for (const text of setup ? [
      "AIの環境構築 無料実施のご案内", "環境構築を申し込む", "当日やること", "御社に訪問・約2時間",
      "無料（交通費のみ実費をいただきます）", "<h2>担当</h2>", "環境構築のお申し込み",
      "御社に合うAIを選び、契約と初期設定まで行います",
    ] : ["社員向けAI研修 無料実施のご案内", "研修を申し込む", "研修の内容", "オンライン（Zoom または Google Meet）・60分", "<h2>講師</h2>", "研修のお申し込み"]) assert.ok(html.includes(text), `${r}: ${text}`);
    assert.ok(html.includes("セミナー・研修の実施実績は100社超。"));
  }
});

test("フォーム：人数・ボタン・完了文と送信後の計測offerが切り替わる", async () => {
  for (const code of ["bor", "st", "aor", "BOR"]) {
    const fixture = await componentFixture();
    const setup = code === "bor" || code === "st";
    const form = fixture.form(code);
    const html = fixture.renderToStaticMarkup(form);
    assert.ok(html.includes(setup ? "対象の人数（任意）" : "参加人数（任意）"));
    assert.ok(html.includes(setup ? "環境構築を申し込む" : "研修を申し込む"));
    await form.props.onSubmit({ preventDefault() {}, currentTarget: {} });
    assert.equal(fixture.requests[0].body.kind, "kenshu");
    assert.equal(fixture.requests[0].body.code, code);
    assert.ok(!("offer" in fixture.requests[0].body));
    assert.equal(fixture.events[0][0], "fax_kenshu_inquiry");
    assert.equal(fixture.events[0][1].code, normalizeFaxKenshuCode(code));
    assert.equal(fixture.events[0][1].offer, setup ? "setup" : "kenshu");
    const done = fixture.renderToStaticMarkup(fixture.form(code));
    assert.ok(done.includes(setup ? "2営業日以内に、お電話で伺う日をご相談します。" : "2営業日以内に、お電話で日程をご相談します。"));
  }
});

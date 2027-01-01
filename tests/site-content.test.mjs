import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import ts from "typescript";
import * as jsx from "react/jsx-runtime";

// route と依存先を同じ仮想環境で読み込み、実際の環境変数・通信を使わない。
function fixture(statuses = [], mocks = {}, env = { RESEND_API_KEY: "fake" }) {
  const calls = [];
  function load(path) {
    if (Object.hasOwn(mocks, path)) return mocks[path];
    if (path.endsWith(".css")) return { default: {} };
    if (path === "react/jsx-runtime") return jsx;
    if (path === "next/server") return { NextResponse: Response };
    const file = path.replace(/^@\/lib\//, "lib/").replace(/^\.\//, "lib/");
    const source = readFileSync(
      new URL("../src/" + (file.endsWith(".tsx") ? file : file + ".ts"), import.meta.url),
      "utf8",
    );
    const compiled = ts.transpileModule(source, {
      fileName: file,
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    });
    const exports = {};
    vm.runInNewContext(compiled.outputText, {
      exports,
      URL,
      require: load,
      process: { env },
      console: { error() {} },
      fetch: async (url, init) => {
        assert.equal(url, "https://api.resend.com/emails");
        calls.push(JSON.parse(init.body));
        const status = statuses.shift() ?? 200;
        if (status === 0) throw new Error("network");
        return new Response("{}", { status });
      },
    });
    return exports;
  }
  return {
    calls,
    load,
    route(name) {
      const { POST } = load("app/api/" + name + "/route");
      return (body) =>
        POST(
          new Request("http://localhost/", {
            method: "POST",
            body: JSON.stringify(body),
          }),
        );
    },
  };
}

test("資料請求の社内通知は件名とテキスト・HTMLの項目を維持する", async () => {
  const { calls, route } = fixture();
  const res = await route("contact")({
    company: "テスト",
    lastName: "山",
    firstName: "田",
    email: "test@example.com",
    phone: "000",
  });
  assert.equal(res.status, 200);
  assert.equal(calls.length, 2);
  const [mail] = calls;
  assert.equal(mail.subject, "【Zeimee】資料請求: テスト");
  assert.equal(mail.reply_to, "test@example.com");
  assert.equal(mail.text, [
    "Zeimee LPから資料請求がありました。",
    "",
    "種別: 資料請求",
    "",
    "会社名: テスト",
    "業種: 未入力",
    "顧問先件数: 未入力",
    "お名前: 山 田",
    "会社のメールアドレス: test@example.com",
    "電話番号: 000",
    "流入元: 未入力",
    "検索・AIで入力した言葉: 未入力",
    "",
    "詳細:",
    "未入力",
  ].join("\n"));
  assert.equal(mail.html.trim().replace(/>\s+</g, "><"), [
    "<h1>Zeimee LPから資料請求がありました</h1>",
    "<dl>",
    "<dt>種別</dt><dd>資料請求</dd>",
    "<dt>会社名</dt><dd>テスト</dd>",
    "<dt>業種</dt><dd>未入力</dd>",
    "<dt>顧問先件数</dt><dd>未入力</dd>",
    "<dt>お名前</dt><dd>山 田</dd>",
    "<dt>会社のメールアドレス</dt><dd>test@example.com</dd>",
    "<dt>電話番号</dt><dd>000</dd>",
    "<dt>流入元</dt><dd>未入力</dd>",
    "<dt>検索・AIで入力した言葉</dt><dd>未入力</dd>",
    "<dt>詳細</dt><dd>未入力</dd>",
    "</dl>",
  ].join(""));
});

const template = {
  company: "A&B",
  name: "山田<太郎>",
  email: "test@example.com",
  article: "10010",
};
test("ひな形の通知と自動返信は本文とHTMLに同じリンクを含む", async () => {
  const { calls, route, load } = fixture();
  const post = route("template-request");
  for (const article of [
    "10009",
    "10010",
    "10013",
    "10023",
    "10011",
    "10010\nBcc: spam",
  ]) {
    const res = await post({ ...template, article });
    assert.equal(res.status, 200);
    const [mail, reply] = calls.slice(-2);
    assert.equal(mail.subject, "【Zeimee】ひな形DL: A&B");
    assert.ok(
      mail.text.includes(
        "記事番号: " +
          (["10009", "10010", "10013", "10023"].includes(article)
            ? article
            : "不明"),
      ),
    );
    assert.doesNotMatch(mail.text, /spam/);
    assert.match(mail.html, /A&amp;B/);
    assert.equal(reply.to, template.email);
    assert.equal(reply.subject, "【Zeimee】AI利用規程のひな形をお送りします");
    assert.match(reply.html, /山田&lt;太郎&gt; 様/);
    assert.match(reply.text, /■ Zeimeeの導入事例/);
    for (const link of [
      "https://zeimee.com/documents/zeimee-ai-policy-template.docx",
      "https://zeimee.com/cases/rikimaru",
      load("lib/document-offer").BOOKING_URL,
    ]) {
      assert.ok(reply.text.includes(link));
      assert.ok(reply.html.includes('href="' + link + '"'));
    }
  }
});
test("ひな形の必須もれ・長さ・メール形式・改行とハニーポット", async () => {
  const { calls, route } = fixture();
  const post = route("template-request");
  for (const change of [
    { company: " " },
    { name: null },
    { email: "" },
    { name: "x".repeat(101) },
    { company: "x".repeat(201) },
    { email: "a".repeat(250) + "@example.com" },
    { email: "a@b" },
    { email: "a@@b.jp" },
    { email: "a@b.jp,c@d.jp" },
    { company: "a\nBCC: X" },
  ]) {
    assert.equal((await post({ ...template, ...change })).status, 400);
  }
  assert.deepEqual(await (await post({ website: "spam" })).json(), {
    ok: true,
  });
  assert.equal(calls.length, 0);
});
test("ひな形の社内通知・自動返信のHTTPエラーと通信失敗は502", async () => {
  for (const statuses of [[500], [200, 400], [0], [200, 0]]) {
    const count = statuses.length;
    const { calls, route } = fixture(statuses);
    assert.equal((await route("template-request")(template)).status, 502);
    assert.equal(calls.length, count);
  }
});

test("サイトマップがツール・コラムの全件を含み、終了済みセミナーを含まない", () => {
  const { load } = fixture();
  const entries = load("app/sitemap").default();
  const dates = new Map(
    entries.map(({ url, lastModified }) => [url, lastModified]),
  );
  assert.equal(dates.size, entries.length);
  const origin = "https://zeimee.com";
  assert.equal(dates.get(origin), "2026-12-23");
  assert.ok(!dates.has(origin + "/seminar"));
  for (const { slug } of load("lib/tool-pages").toolPages)
    assert.ok(dates.has(origin + "/tools/" + slug));
  const { columns } = load("lib/columns");
  for (const { id, updatedAt } of columns)
    assert.equal(dates.get(origin + "/column/" + id), updatedAt);
  assert.equal(
    Date.parse(dates.get(origin + "/column")),
    Math.max(...columns.map(({ updatedAt }) => Date.parse(updatedAt))),
  );
});

test("共通layoutはトップのcanonicalとog:urlを下層ページに引き継がない", () => {
  const { load } = fixture([], {
    "@vercel/analytics/next": {},
    "@/components/FlyerAttribution": {},
  });
  const { metadata } = load("app/layout.tsx");
  const { homeMetadata, defaultImage } = load("lib/site-metadata");
  assert.equal(metadata.alternates?.canonical, undefined);
  assert.equal(metadata.openGraph.url, undefined);
  assert.equal(metadata.openGraph.images[0].url, defaultImage.url);
  assert.equal(metadata.twitter.card, "summary_large_image");
  assert.equal(homeMetadata.alternates.canonical, "https://zeimee.com/");
  assert.equal(homeMetadata.openGraph.url, "https://zeimee.com/");
});

test("サイトマップは配列順に依存せず、新しい記事と最新更新日を反映する", () => {
  const updatedAt = "2026-12-14T00:00:00+09:00";
  const { load } = fixture([], {
    "@/lib/columns": { columns: [
      { id: "10001", updatedAt: "2026-10-10T00:00:00+09:00" },
      { id: "10027", updatedAt },
      { id: "10002", updatedAt: "2026-10-14T00:00:00+09:00" },
    ] },
  });
  const entries = load("app/sitemap").default();
  for (const path of ["/column", "/column/10027"]) {
    assert.equal(entries.find(({ url }) => url === "https://zeimee.com" + path)?.lastModified, updatedAt);
  }
});

test("目次下のリンクは4記事の申込枠を指し、記事番号だけを計測する", () => {
  const events = [];
  const { load } = fixture([], {
    react: { useState: (value) => [value] },
    "@vercel/analytics": { track: (name, props) => events.push([name, { ...props }]) },
  });
  const { TemplateLink, TemplateRequest } = load("components/TemplateRequest.tsx");
  const { templateArticles } = load("lib/template-request");
  const expected = ["10009", "10010", "10013", "10023"];
  assert.deepEqual([...templateArticles], expected);
  for (const article of expected) {
    const link = TemplateLink({ article });
    assert.equal(link.props.href, "#template");
    assert.equal(TemplateRequest({ article }).props.id, "template");
    link.props.onClick();
  }
  assert.deepEqual(events, expected.map((article) => ["template_link", { article }]));
});

test("全コラムで成和と力丸の2件を記事に応じた順序で表示する", () => {
  const { load } = fixture();
  const { columns } = load("lib/columns");
  const { columnCases } = load("lib/cases");
  for (const column of columns) {
    const firstSeiwa = column.category === "記帳自動化" ||
      ["10012", "10015", "10019", "10020", "10021", "10026"].includes(column.id);
    assert.deepEqual(
      Array.from(columnCases(column), ({ slug }) => slug),
      firstSeiwa ? ["seiwa", "rikimaru"] : ["rikimaru", "seiwa"],
      column.id,
    );
  }
});

test("未知の記事番号・カテゴリでも力丸と成和の2件を返す", () => {
  const { columnCases } = fixture().load("lib/cases");
  const stories = columnCases({ id: "unknown", category: "未分類" });
  assert.deepEqual(Array.from(stories, ({ slug }) => slug), ["rikimaru", "seiwa"]);
});

test("サイトマップに導入事例3件がすべて含まれる", () => {
  const { load } = fixture();
  const { cases } = load("lib/cases");
  const urls = new Set(load("app/sitemap").default().map(({ url }) => url));
  assert.equal(new Set(cases.map(({ slug }) => slug)).size, 3);
  for (const { slug } of cases)
    assert.ok(urls.has("https://zeimee.com/cases/" + slug), slug);
});

const applicant = { job: "sales-intern", name: "氏名", email: "test@example.com" };

test("採用は既存の宛先だけに1通通知し、返信先・件名・HTMLを整える", async () => {
  const { calls, route, load } = fixture();
  const apply = route("recruit");
  const res = await apply({ ...applicant, message: "<test>\n&" });
  assert.equal(res.status, 200);
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].to, [...load("@/lib/contact-mail").getRecipients()]);
  assert.equal(calls[0].subject, "【Zeimee採用】営業インターン: 氏名");
  assert.equal(calls[0].reply_to, applicant.email);
  assert.match(calls[0].html, /&lt;test&gt;<br>&amp;/);
  await apply({ ...applicant, name: "山\r\n田", message: "あ".repeat(2000) });
  assert.equal(calls[1].subject, "【Zeimee採用】営業インターン: 山 田");
});

test("採用は必須欠落・不正な形式・未知の職種・各上限超過を送らない", async () => {
  const { calls, route, load } = fixture();
  const apply = route("recruit");
  for (const invalid of [
    { job: undefined }, { job: "unknown" }, { name: " " }, { name: undefined },
    { email: undefined }, { email: "a@b" }, { email: "a@b.com\ncc:x@y.com" },
    { phone: 123 },
    ...Object.entries(load("@/lib/recruit").fields).map(([key, { limit }]) =>
      ({ [key]: "a".repeat(limit + 1) })),
  ]) {
    assert.equal((await apply({ ...applicant, ...invalid })).status, 400);
  }
  assert.equal(calls.length, 0);
});

test("採用のハニーポットは送信せず成功を返す", async () => {
  const { calls, route } = fixture();
  assert.equal((await route("recruit")({ ...applicant, website: "bot" })).status, 200);
  assert.equal(calls.length, 0);
});

test("採用は送信失敗・通信例外を502、鍵の欠落を503にする", async () => {
  const { calls, route } = fixture([500, 0]);
  const apply = route("recruit");
  for (let i = 0; i < 2; i++) assert.equal((await apply(applicant)).status, 502);
  assert.equal(calls.length, 2);
  const missing = fixture([], {}, {});
  assert.equal((await missing.route("recruit")(applicant)).status, 503);
  assert.equal(missing.calls.length, 0);
});

test("採用一覧と4職種をサイトマップに掲載し、全職種の応募を受け付ける", async () => {
  const { load, route, calls } = fixture();
  const urls = load("app/sitemap").default().map(({ url }) => url);
  const base = "https://zeimee.com/recruit";
  assert.ok(urls.includes(base));
  const apply = route("recruit");
  for (const job of ["sales-intern", "sales", "fde-intern", "fde"]) {
    assert.ok(urls.includes(base + "/" + job));
    assert.equal((await apply({ ...applicant, job })).status, 200);
  }
  assert.equal(calls.length, 4);
});

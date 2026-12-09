import assert from "node:assert/strict";
import { test } from "node:test";
import {
  validateFaxKenshuInquiry,
  normalizeFaxKenshuCode,
  faxKenshuInquiryEmail,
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

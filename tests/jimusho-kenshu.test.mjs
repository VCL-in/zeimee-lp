import assert from "node:assert/strict";
import { test } from "node:test";
import {
  validateJimushoKenshuInquiry as validate,
  jimushoKenshuInquiryEmail as email,
} from "../src/lib/fax-inquiry.ts";

const valid = {
  company: "山田事務所", name: "山田", phone: "03-1234-5678", address: "東京都調布市",
};

test("事務所研修：電話かメールで申し込め、必須欄・連絡先・文字数を検証する", () => {
  assert.ok(validate(valid).ok);
  assert.ok(validate({ ...valid, phone: "", email: "test@example.com" }).ok);
  for (const change of [
    { company: " " }, { name: "" }, { address: " " }, { address: "市\n町" },
    { phone: "" }, { phone: "123" }, { email: "bad" },
    { address: "あ".repeat(301) }, { schedule: "あ".repeat(501) }, { message: "あ".repeat(2001) },
  ]) assert.equal(validate({ ...valid, ...change }).ok, false);
});

test("事務所研修：任意の人数は1〜999の整数に限る", () => {
  for (const participants of ["", "1", 999]) assert.ok(validate({ ...valid, participants }).ok);
  for (const participants of ["文字", 0, "0", "1000", "1.5", "1e2", []]) {
    assert.equal(validate({ ...valid, participants }).ok, false);
  }
});

test("事務所研修：未知の記号もP-で通知し、不正・欠落・重複は不明", () => {
  for (const code of ["pt", "ps", "b-1234567890", "st", undefined, "PT", "@", "a".repeat(13), ["pt", "ps"]]) {
    const { inquiry } = validate({ ...valid, code });
    const expected = ["pt", "ps", "b-1234567890", "st"].includes(code) ? code : "不明";
    assert.equal(inquiry.code, expected);
    assert.equal(email(inquiry).subject, `【事務所研修】申込 P-${expected.toUpperCase()} 山田事務所`);
  }
});

test("事務所研修：件名の改行除去と本文の全項目・エスケープ", () => {
  const { inquiry } = validate({
    ...valid, company: "山田\r\n事務所", code: "pt", address: "<東京>",
    participants: 20, schedule: "1月\n午後", message: "<script>&",
  });
  const mail = email(inquiry);
  assert.equal(mail.subject, "【事務所研修】申込 P-PT 山田 事務所");
  for (const value of ["zeimee.com/kenshu", "P-PT", "事務所名: 山田", "お名前: 山田",
    valid.phone, "メールアドレス: 未入力", "伺う住所: <東京>", "参加予定の人数: 20",
    "ご希望の時期・日時: 1月\n午後", "ご質問など: <script>&"]) assert.ok(mail.text.includes(value));
  assert.match(mail.html, /&lt;東京&gt;/);
  assert.match(mail.html, /1月<br \/>午後/);
  assert.match(mail.html, /&lt;script&gt;&amp;/);
});

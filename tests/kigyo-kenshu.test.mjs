import assert from "node:assert/strict";
import { test } from "node:test";
import {
  validateKigyoKenshuInquiry as validate,
  kigyoKenshuInquiryEmail as email,
} from "../src/lib/fax-inquiry.ts";

const valid = {
  company: "株式会社〇〇", name: "山田", email: "test@example.com", address: "東京都",
};

test("会社研修：必須欄・連絡先と任意の人数を検証する", () => {
  assert.ok(validate(valid).ok);
  assert.ok(validate({ ...valid, email: "", phone: "03-1234-5678" }).ok);
  assert.match(validate({ ...valid, company: "" }).message, /会社名/);
  for (const participants of [1, "999"]) assert.ok(validate({ ...valid, participants }).ok);
  for (const change of [
    { company: " " }, { name: "" }, { address: "" }, { email: "" },
    { participants: 0 }, { participants: "1000" }, { participants: "1.5" },
  ]) assert.equal(validate({ ...valid, ...change }).ok, false);
});

test("会社研修：不正・欠落・重複した原稿記号は不明で通知する", () => {
  for (const code of ["PT", "@", "a".repeat(13), undefined, ["pt", "ps"]]) {
    const { inquiry } = validate({ ...valid, code });
    assert.equal(inquiry.code, "不明");
    assert.equal(email(inquiry).subject, "【会社研修】申込 P-不明 株式会社〇〇");
  }
});

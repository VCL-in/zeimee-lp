import { NextResponse } from "next/server";
import { escapeHtml, getRecipients, sendEmail } from "@/lib/contact-mail";
import { fields, jobs } from "@/lib/recruit";

function error(message: string, status = 400) {
  return NextResponse.json({ message }, { status });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (body?.website) return NextResponse.json({ ok: true });

  const job = jobs.find(({ slug }) => slug === body?.job);
  if (!job) return error("応募する職種を選択してください。");

  const lines = [`応募する職種: ${job.name}`];
  for (const [key, { label, limit }] of Object.entries(fields)) {
    const value = body[key] === undefined ? "" : body[key];
    if (typeof value !== "string" || value.length > limit) {
      return error(`${label}は${limit}字以内で入力してください。`);
    }
    if (value.trim()) lines.push(`${label}: ${value.trim()}`);
  }

  const name = body.name?.replace(/[\r\n\u2028\u2029]+/g, " ").trim();
  if (!name) return error("お名前を入力してください。");
  const email = body.email?.trim();
  if (!email || !/^[a-z0-9_+%'-]+(?:\.[a-z0-9_+%'-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(email)) {
    return error("メールアドレスの形式を確認してください。");
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) return error("メール送信設定が未設定です。", 503);

  const text = lines.join("\n");
  try {
    const response = await sendEmail(key, {
      from: process.env.CONTACT_FROM_EMAIL ?? "Zeimee <noreply@zeimee.com>",
      to: getRecipients(),
      reply_to: email,
      subject: `【Zeimee採用】${job.name}: ${name}`,
      text,
      html: `<p>${escapeHtml(text).replace(/\r?\n/g, "<br>")}</p>`,
    });
    if (response.ok) return NextResponse.json({ ok: true });
  } catch {
    // 通信例外にも応募内容が含まれ得るため、ログには残さない。
  }
  return error("送信に失敗しました。時間をおいてもう一度お試しください。", 502);
}

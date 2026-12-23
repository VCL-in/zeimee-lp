import { NextResponse } from "next/server";
import { BOOKING_URL, TEMPLATE_PATH } from "@/lib/document-offer";
import { escapeHtml, getRecipients, sendEmail } from "@/lib/contact-mail";
import { templateArticles, templateLimits } from "@/lib/template-request";

function field(value: unknown, limit: number) {
  if (
    typeof value !== "string" ||
    value.length > limit ||
    /[\r\n\u2028\u2029]/.test(value)
  )
    return "";
  return value.trim();
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (body?.website) return NextResponse.json({ ok: true });
  const company = field(body?.company, templateLimits.company);
  const name = field(body?.name, templateLimits.name);
  const email = field(body?.email, templateLimits.email);
  if (
    !company ||
    !name ||
    !/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(
      email,
    ) ||
    /(^\.|\.\.|\.@|[@.]-|-(?:\.|$))/.test(email)
  ) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const article = templateArticles.find((id) => id === body.article) ?? "不明";
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ ok: false }, { status: 503 });
  const from = process.env.CONTACT_FROM_EMAIL ?? "Zeimee <noreply@zeimee.com>";
  const recipients = getRecipients();
  const notification = `事務所名・会社名: ${company}
お名前: ${name}
メールアドレス: ${email}
記事番号: ${article}`;
  const downloadUrl = `https://zeimee.com${TEMPLATE_PATH}`;
  const caseUrl = "https://zeimee.com/cases/rikimaru";
  const reply = `${name} 様

AI利用規程のひな形をご請求いただき、ありがとうございます。
下記のリンクからダウンロードいただけます。
${downloadUrl}

ひな形は一般的な条項例です。事務所の業務や就業規則、顧問契約に合わせて書き換えてお使いください。

■ Zeimeeの導入事例
${caseUrl}

■ オンライン面談のご予約（30分・無料）
${BOOKING_URL}

ご不明な点がございましたら、本メールにご返信ください。

――――――――――
株式会社Zeimee`;
  const html = reply
    .split("\n")
    .map((line) =>
      [downloadUrl, caseUrl, BOOKING_URL].includes(line)
        ? `<a href="${line}">${line}</a>`
        : escapeHtml(line),
    )
    .join("<br />");
  const failed = () => NextResponse.json({ ok: false }, { status: 502 });
  try {
    const notified = await sendEmail(key, {
      from,
      to: recipients,
      reply_to: email,
      subject: `【Zeimee】ひな形DL: ${company}`,
      text: notification,
      html: escapeHtml(notification).replaceAll("\n", "<br />"),
    });
    if (!notified.ok) return failed();
    const sent = await sendEmail(key, {
      from,
      to: email,
      reply_to: recipients[0],
      subject: "【Zeimee】AI利用規程のひな形をお送りします",
      text: reply,
      html,
    });
    if (!sent.ok) return failed();
  } catch {
    return failed();
  }
  return NextResponse.json({ ok: true });
}

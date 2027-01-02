"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { eligibility, fields, jobs } from "@/lib/recruit";

const inputs = [
  ["name", "text", "name"],
  ["email", "email", "email"],
  ["phone", "tel", "tel"],
  ["organization", "text", "organization"],
  ["url", "url", "url"],
] as const;

export function EntryForm({ slug = "" }: { slug?: string }) {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const done = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setSending(true);
    setError("");
    const fallback = "送信に失敗しました。時間をおいてもう一度お試しください。";
    try {
      const response = await fetch("/api/recruit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (response.ok && result.ok) setSent(true);
      else setError(result.message || fallback);
    } catch {
      setError(fallback);
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div ref={done} tabIndex={-1} role="status">
        <h3>ご応募ありがとうございます。</h3>
        <p>内容を確認し、メールでご連絡します。</p>
      </div>
    );
  }

  return (
    <form method="post" action="/api/recruit" onSubmit={submit} aria-busy={sending}>
      <p className="rc-eligibility">応募条件：{eligibility}</p>
      <input hidden name="website" tabIndex={-1} autoComplete="off" />
      <label>
        <span>応募する職種<small>必須</small></span>
        <select name="job" defaultValue={slug} required>
          <option value="" disabled>選択してください</option>
          {jobs.map(job => <option key={job.slug} value={job.slug}>{job.name}</option>)}
        </select>
      </label>
      {inputs.map(([key, type, autoComplete]) => {
        const required = key === "name" || key === "email";
        return (
          <label key={key}>
            <span>{fields[key].label}<small>{required ? "必須" : "任意"}</small></span>
            <input name={key} type={type} autoComplete={autoComplete}
              maxLength={fields[key].limit} required={required} />
          </label>
        );
      })}
      <label>
        <span>{fields.message.label}<small>任意、2000字まで</small></span>
        <textarea name="message" rows={6} maxLength={fields.message.limit} />
      </label>
      {error && <p role="alert">{error}</p>}
      <button type="submit" className="sc-pill sc-lg sc-arrow" disabled={sending}>
        {sending ? "送信中…" : "応募する"}
      </button>
      <p>ご入力いただいた情報は、採用選考とそのご連絡にだけ使います。<br />
        <Link href="/privacy">個人情報の取扱い</Link>
      </p>
    </form>
  );
}

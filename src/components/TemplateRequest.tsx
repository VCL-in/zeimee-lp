"use client";

import { type FormEvent, useState } from "react";
import { track } from "@vercel/analytics";
import { TEMPLATE_PATH } from "@/lib/document-offer";
import { templateLimits, type templateArticles } from "@/lib/template-request";
import styles from "./column.module.css";

type TemplateProps = { article: (typeof templateArticles)[number] };

export function TemplateLink({ article }: TemplateProps) {
  return (
    <a
      className={styles.templateLink}
      href="#template"
      onClick={() => track("template_link", { article })}
    >
      AI利用規程のひな形（Word）をダウンロードする
    </a>
  );
}

export function TemplateRequest({ article }: TemplateProps) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setStatus("sending");
    try {
      const response = await fetch("/api/template-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, article }),
      });
      if (!response.ok || !(await response.json()).ok) {
        setStatus("error");
        return;
      }
    } catch {
      setStatus("error");
      return;
    }
    setStatus("sent");
    track("template_request", { article });
  }
  return (
    <aside id="template" className={styles.template} aria-labelledby="template-heading">
      <h2 id="template-heading">AI利用規程のひな形（Word）</h2>
      <p>
        本文10条と、許可ツール・入力区分・相談窓口の別表3つを、編集できるWordファイルで配布しています。事務所の業務に合わせて書き換えてお使いください。
      </p>
      {status === "sent" ? (
        <div role="status">
          <p>
            ダウンロードの準備ができました。メールでもリンクをお送りしました。
          </p>
          <a
            href={TEMPLATE_PATH}
            download
            onClick={() => track("template_download", { article })}
          >
            Wordファイルをダウンロード
          </a>
        </div>
      ) : (
        <form onSubmit={submit} aria-busy={status === "sending"}>
          <div aria-hidden="true" className={styles.trap}>
            <input name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <label>
            事務所名・会社名（必須）
            <input
              required
              name="company"
              autoComplete="organization"
              maxLength={templateLimits.company}
            />
          </label>
          <label>
            お名前（必須）
            <input
              required
              name="name"
              autoComplete="name"
              maxLength={templateLimits.name}
            />
          </label>
          <label>
            メールアドレス（必須）
            <input
              required
              type="email"
              name="email"
              autoComplete="email"
              maxLength={templateLimits.email}
            />
          </label>
          <button disabled={status === "sending"} type="submit">
            {status === "sending"
              ? "送信しています…"
              : "ひな形をダウンロードする"}
          </button>
          <small>
            ご入力いただいた情報は、資料の送付とご連絡に利用します。ひな形は一般的な条項例で、法的助言ではありません。
          </small>
          {status === "error" && (
            <p role="alert">
              送信できませんでした。時間をおいて、もう一度お試しください。
            </p>
          )}
        </form>
      )}
    </aside>
  );
}

"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import {
  FAX_HONEYPOT_FIELD,
  type KenshuKind,
  validateKigyoKenshuInquiry,
  validateJimushoKenshuInquiry,
} from "@/lib/fax-inquiry";
import styles from "../fax/fax.module.css";

const FALLBACK_ERROR =
  "送信に失敗しました。時間をおいてもう一度お試しいただくか、お電話・メールでご連絡ください。";

export function KenshuForm({ code, kind }: { code: string; kind: KenshuKind }) {
  const isKigyo = kind === "kigyo_kenshu";
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [errorMessage, setErrorMessage] = useState("");
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "sent") doneRef.current?.focus();
  }, [status]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const payload = {
      ...Object.fromEntries(new FormData(event.currentTarget)),
      kind,
      code,
    };
    // サーバーと同じ検証を先にかけて、電話もメールも空のときなどはその場で伝える
    const checked = isKigyo
      ? validateKigyoKenshuInquiry(payload)
      : validateJimushoKenshuInquiry(payload);
    if (!checked.ok && !checked.spam) {
      setStatus("error");
      setErrorMessage(checked.message);
      return;
    }
    setStatus("sending");
    setErrorMessage("");
    try {
      const response = await fetch("/api/fax-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.message ?? FALLBACK_ERROR);
      setStatus("sent");
      // 計測の失敗で、受付済みの申込を再送させない。
      try {
        if (checked.ok) track(`${kind}_inquiry`, { code });
      } catch {
        // メール受付は成功済み
      }
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : FALLBACK_ERROR,
      );
    }
  }

  if (status === "sent") {
    return (
      <div className={styles.done} ref={doneRef} tabIndex={-1} role="status">
        <h3>お申し込みありがとうございます。</h3>
        <p>2営業日以内に、お電話かメールで日程をご相談します。</p>
      </div>
    );
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      aria-busy={status === "sending"}
    >
      <div className={styles.field}>
        <label htmlFor="kenshu-company">
          {isKigyo ? "会社名" : "事務所名"}<em>必須</em>
        </label>
        <input
          id="kenshu-company"
          name="company"
          autoComplete="organization"
          placeholder={isKigyo ? "例）株式会社〇〇" : "例）〇〇税理士事務所"}
          required
          maxLength={200}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="kenshu-name">
          お名前<em>必須</em>
        </label>
        <input
          id="kenshu-name"
          name="name"
          autoComplete="name"
          placeholder="例）山田 太郎"
          required
          maxLength={100}
        />
      </div>
      <fieldset className={styles.group}>
        <legend>
          ご連絡先<em>どちらか1つは必須</em>
        </legend>
        <div className={styles.field}>
          <label htmlFor="kenshu-phone">お電話番号</label>
          <input
            id="kenshu-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="例）03-0000-0000"
            maxLength={40}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="kenshu-email">メールアドレス</label>
          <input
            id="kenshu-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="例）you@example.com"
            maxLength={254}
          />
        </div>
      </fieldset>
      <div className={styles.field}>
        <label htmlFor="kenshu-address">伺う住所<em>必須</em></label>
        <input
          id="kenshu-address"
          name="address"
          autoComplete="street-address"
          placeholder="例）東京都千代田区〇〇1-2-3"
          required
          maxLength={300}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="kenshu-participants">参加予定の人数（任意）</label>
        <input
          id="kenshu-participants"
          name="participants"
          inputMode="numeric"
          pattern="[0-9]{1,3}"
          title="1〜999の数字で入力してください"
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="kenshu-schedule">ご希望の時期・日時（任意）</label>
        <textarea
          id="kenshu-schedule"
          name="schedule"
          rows={2}
          maxLength={500}
          placeholder="例）1月の平日午後"
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="kenshu-message">ご質問など（任意）</label>
        <textarea id="kenshu-message" name="message" rows={3} maxLength={2000} />
      </div>
      {/* 人には見えない欄。機械の送信を見分けるために置いている */}
      <div className={styles.trap} aria-hidden="true">
        <label htmlFor="kenshu-website">この欄は空のままにしてください</label>
        <input
          id="kenshu-website"
          name={FAX_HONEYPOT_FIELD}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <div aria-live="polite" aria-atomic="true">
        {status === "error" && <p className={styles.error}>{errorMessage}</p>}
      </div>
      <button
        className={styles.submit}
        type="submit"
        disabled={status === "sending"}
      >
        {status === "sending" ? "送信しています…" : "研修を申し込む"}
      </button>
      <p className={styles.formNote}>
        お申し込み後、2営業日以内にお電話かメールで日程を調整します。
      </p>
      <p className={styles.formNote}>
        ご入力いただいた情報は、このお問い合わせへのご連絡にだけ使います。
      </p>
    </form>
  );
}

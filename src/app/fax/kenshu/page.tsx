import type { Metadata } from "next";
import { SiteChromeFooter, SiteChromeHeader } from "@/components/SiteChrome";
import { FAX_CONTACT, faxKenshuOffer, normalizeFaxKenshuCode } from "@/lib/fax-inquiry";
import { siteFontClass } from "@/lib/site-fonts";
import { FaxKenshuForm } from "../FaxKenshuForm";
import styles from "../fax.module.css";

export const metadata: Metadata = {
  title: "社員向けAI研修 無料実施のご案内｜株式会社Zeimee",
  description: "御社の実際の業務に沿ってご説明する、無料・オンライン60分のAI研修です。",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ r?: string | string[] }> };

export default async function FaxKenshuPage({ searchParams }: Props) {
  const { r } = await searchParams;
  const code = normalizeFaxKenshuCode(r);
  const isSetup = faxKenshuOffer(code) === "setup";
  const label = isSetup ? "環境構築" : "研修";
  const contents = isSetup ? [
    "御社に合うAIを選び、契約と初期設定まで行います",
    "社員のパソコンで、その場で一緒に設定します",
    "情報漏えいを防ぐ社内ルール（入れてよい情報・いけない情報など）を決めます",
    "日報・見積・メールなど、御社の業務1つで実際に使ってお見せします",
  ] : [
    "御社の業務のうち、AIで効率化できるところの整理",
    "ChatGPT・Claude など主要なAIツールの使い方（実演）",
    "情報漏えいを防ぐための社内ルールの作り方",
    "研修後、御社向けのAI活用プラン（A4・1枚）をお渡しします",
  ];
  return (
    <div className={`sc ${siteFontClass} ${styles.page}`}>
      <SiteChromeHeader cta={{ href: "#fax-form", label: `${label}を申し込む` }} />
      <main className={styles.main}>
        <section className={styles.hero}>
          <p className={styles.eyebrow}>FAXでご案内した内容の続きです</p>
          <h1>{isSetup ? "AIの環境構築 無料実施のご案内" : "社員向けAI研修 無料実施のご案内"}</h1>
          <p className={styles.kenshuIntro}>
            {isSetup
              ? "ChatGPT・Claude などの生成AIを、社員の皆様が明日から仕事で使える状態に整えます。担当者が御社に伺い、その場で設定します。費用は無料で、交通費のみ実費をいただきます。"
              : "ChatGPTなどの生成AIを、御社の業務にどう使えるかを、実際の業務に沿ってご説明する60分の研修です。先着順で無料で実施します。"}
          </p>
          <a className={styles.heroButton} href="#fax-form">{label}を申し込む</a>
        </section>
        <section className={styles.section} aria-labelledby="kenshu-details">
          <h2 id="kenshu-details">{isSetup ? "当日やること" : "研修の内容"}</h2>
          <table className={styles.kenshuTable}>
            <tbody>
              <tr><th scope="row">内容</th><td><ul>
                {contents.map((content) => <li key={content}>{content}</li>)}
              </ul></td></tr>
              <tr><th scope="row">形式・時間</th><td>{isSetup ? "御社に訪問・約2時間" : "オンライン（Zoom または Google Meet）・60分"}</td></tr>
              <tr><th scope="row">対象</th><td>代表者様と社員の皆様</td></tr>
              <tr><th scope="row">費用</th><td>{isSetup ? "無料（交通費のみ実費をいただきます）" : "無料"}</td></tr>
            </tbody>
          </table>
        </section>
        <section className={styles.section}>
          <h2>{isSetup ? "担当" : "講師"}</h2>
          <p className={styles.lead}>
            岩﨑 琉晟（株式会社Zeimee 代表取締役）。LINEヤフー出身のAIエンジニア。孫正義氏主催の生成AIコンテストで、応募者2万人超から上位10名に選出。セミナー・研修の実施実績は100社超。
          </p>
        </section>
        <section className={styles.section} id="fax-form">
          <h2>{label}のお申し込み</h2>
          <FaxKenshuForm code={code} />
          <div className={styles.direct}>
            <h3>お電話・メールでも受け付けています</h3>
            <dl>
              <div><dt>お電話</dt><dd><a href={`tel:${FAX_CONTACT.tel.replaceAll("-", "")}`}>{FAX_CONTACT.tel}</a></dd></div>
              <div><dt>メール</dt><dd><a href={`mailto:${FAX_CONTACT.mail}`}>{FAX_CONTACT.mail}</a></dd></div>
            </dl>
          </div>
        </section>
        <address className={styles.sender}>
          <b>{FAX_CONTACT.company}</b>
          <span>{FAX_CONTACT.sender}</span>
          <span>東京都調布市調布ヶ丘1-5-1</span>
        </address>
      </main>
      <SiteChromeFooter />
    </div>
  );
}

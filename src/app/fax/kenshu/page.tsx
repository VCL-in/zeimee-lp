import type { Metadata } from "next";
import { SiteChromeFooter, SiteChromeHeader } from "@/components/SiteChrome";
import { FAX_CONTACT, normalizeFaxKenshuCode } from "@/lib/fax-inquiry";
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
  return (
    <div className={`sc ${siteFontClass} ${styles.page}`}>
      <SiteChromeHeader cta={{ href: "#fax-form", label: "研修を申し込む" }} />
      <main className={styles.main}>
        <section className={styles.hero}>
          <p className={styles.eyebrow}>FAXでご案内した内容の続きです</p>
          <h1>社員向けAI研修 無料実施のご案内</h1>
          <p className={styles.kenshuIntro}>
            ChatGPTなどの生成AIを、御社の業務にどう使えるかを、実際の業務に沿ってご説明する60分の研修です。先着順で無料で実施します。
          </p>
          <a className={styles.heroButton} href="#fax-form">研修を申し込む</a>
        </section>
        <section className={styles.section} aria-labelledby="kenshu-details">
          <h2 id="kenshu-details">研修の内容</h2>
          <table className={styles.kenshuTable}>
            <tbody>
              <tr><th scope="row">内容</th><td><ul>
                <li>御社の業務のうち、AIで効率化できるところの整理</li>
                <li>ChatGPT・Claude など主要なAIツールの使い方（実演）</li>
                <li>情報漏えいを防ぐための社内ルールの作り方</li>
                <li>研修後、御社向けのAI活用プラン（A4・1枚）をお渡しします</li>
              </ul></td></tr>
              <tr><th scope="row">形式・時間</th><td>オンライン（Zoom または Google Meet）・60分</td></tr>
              <tr><th scope="row">対象</th><td>代表者様と社員の皆様</td></tr>
              <tr><th scope="row">費用</th><td>無料</td></tr>
            </tbody>
          </table>
        </section>
        <section className={styles.section}>
          <h2>講師</h2>
          <p className={styles.lead}>
            岩﨑 琉晟（株式会社Zeimee 代表取締役）。LINEヤフー出身のAIエンジニア。孫正義氏主催の生成AIコンテストで、応募者2万人超から上位10名に選出。これまでのセミナー・研修を実施した法人数は100社を超えます。
          </p>
        </section>
        <section className={styles.section} id="fax-form">
          <h2>研修のお申し込み</h2>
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

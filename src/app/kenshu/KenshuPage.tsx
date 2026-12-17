import { SiteChromeFooter, SiteChromeHeader } from "@/components/SiteChrome";
import { type KenshuKind, normalizeFaxKenshuCode } from "@/lib/fax-inquiry";
import { siteFontClass } from "@/lib/site-fonts";
import styles from "../fax/fax.module.css";
import { KenshuForm } from "./KenshuForm";

export type KenshuPageProps = { searchParams: Promise<{ r?: string | string[] }> };

export async function KenshuPage({ searchParams, kind }: KenshuPageProps & { kind: KenshuKind }) {
  const { r } = await searchParams;
  const isKigyo = kind === "kigyo_kenshu";
  const topics = [
    "生成AIの仕組み",
    "生成AIを安全に使うためのセキュリティ",
    isKigyo ? "御社の業務のどこでAIが使えるか" : "税務・会計のどこでAIが使えるか",
    "おすすめのAIツールと使い方",
  ];
  return (
    <div className={`sc ${siteFontClass} ${styles.page}`}>
      <SiteChromeHeader cta={{ href: "#kenshu-form", label: "研修を申し込む" }} />
      <main className={styles.main}>
        <section className={styles.hero}>
          <p className={styles.eyebrow}>{isKigyo ? "経営者・管理部門の皆さまへ" : "税理士・会計事務所の皆さまへ"}</p>
          <h1>
            <span style={{ fontSize: "0.8em" }}>{isKigyo ? "AIエンジニアが御社に伺う" : "AIエンジニアが事務所に伺う"}</span>
            <br />対面AI研修<wbr />（研修費 無料）
          </h1>
          <p className={styles.kenshuIntro}>
            {isKigyo
              ? "講師が御社に伺い、社員の皆さまとご一緒に1時間の研修を行います。研修費は無料です（交通費のみ実費をご負担ください）。"
              : "講師が事務所に伺い、職員の皆さまとご一緒に1時間の研修を行います。研修費は無料です（交通費のみ実費をご負担ください）。"}
          </p>
          <a className={styles.heroButton} href="#kenshu-form">研修を申し込む</a>
        </section>
        <section className={styles.section}>
          <h2>研修の内容</h2>
          <ol className={styles.steps}>
            {topics.map((topic, index) => (
              <li key={topic}><span>{index + 1}</span>{topic}</li>
            ))}
          </ol>
          <table className={styles.kenshuTable}>
            <tbody>
              <tr><th scope="row">形式・時間</th><td>{isKigyo ? "御社に伺って対面・1時間" : "事務所に伺って対面・1時間"}</td></tr>
              <tr><th scope="row">対象</th><td>{isKigyo ? "経営者・社員の皆さま" : "所長・職員の皆さま"}</td></tr>
              <tr><th scope="row">費用</th><td>研修費は無料（交通費のみ実費）</td></tr>
            </tbody>
          </table>
        </section>
        <section className={styles.section}>
          <h2>導入事例</h2>
          <p className={styles.lead}>
            力丸公認会計士事務所様（福岡県・職員22人）<br />
            <strong>AIを使う職員が2人から22人に</strong>
          </p>
          <p className={styles.lead}>
            成和税理士法人様（広島県・顧問先2,000件超）<br />
            <strong>相続税の預金履歴表づくりが1件6時間から30分に</strong>
          </p>
          <p className={styles.note}>※6時間→30分は預金履歴表1件での当社の利用実績です</p>
        </section>
        <section className={styles.section}>
          <h2>講師</h2>
          <p className={styles.lead}>
            岩﨑 琉晟（株式会社Zeimee 代表取締役）。LINEヤフー出身のAIエンジニア。孫正義氏主催の生成AIコンテストで、2万人超から上位10名に選出。{isKigyo ? "全国の企業・会計事務所でAI導入を支援" : "全国の税理士・会計事務所でAI導入を支援"}。JAFCO SEED Pitch 準優勝、B Dash Camp ファイナリスト。
          </p>
        </section>
        <section className={styles.section} id="kenshu-form">
          <h2>研修のお申し込み</h2>
          <KenshuForm kind={kind} code={normalizeFaxKenshuCode(r)} />
          <div className={styles.direct}>
            <h3>お電話・メールでも受け付けています（担当 岩﨑）</h3>
            <dl>
              <div><dt>電話</dt><dd><a href="tel:07056541429">070-5654-1429</a></dd></div>
              <div><dt>メール</dt><dd><a href="mailto:iwasaki@vclab.jp">iwasaki@vclab.jp</a></dd></div>
            </dl>
          </div>
        </section>
        <address className={styles.sender}>
          <b>株式会社Zeimee</b>
          <span>東京都調布市調布ヶ丘1-5-1</span>
        </address>
      </main>
      <SiteChromeFooter />
    </div>
  );
}

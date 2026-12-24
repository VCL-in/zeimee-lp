import { DetailShell } from "@/components/DetailShell";
import styles from "@/components/detail.module.css";
import { websiteMetadata } from "@/lib/site-metadata";
import type { Metadata } from "next";

export const metadata: Metadata = websiteMetadata(
  "個人情報の取扱いについて | Zeimee",
  "株式会社Zeimeeが、お問い合わせ・資料請求・セミナーのお申し込みなどで取得する個人情報の利用目的、第三者提供、共催セミナーでの共有、開示等のご請求の窓口を説明します。",
  "https://zeimee.com/privacy",
);

const CONTACT_MAIL = "iwasaki@vclab.jp";

export default function PrivacyPage() {
  return (
    <DetailShell label="個人情報の取扱いについて">
      <header className={styles.hero}>
        <p className={styles.eyebrow}>PRIVACY POLICY</p>
        <h1>個人情報の取扱いについて</h1>
        <p className={styles.lead}>
          株式会社Zeimee（以下「当社」）は、個人情報の保護に関する法律その他の法令を守り、お預かりした個人情報を以下のとおり取り扱います。
        </p>
      </header>
      <div className={styles.body}>
        <section className={styles.section}>
          <h2>1. 対象となる個人情報</h2>
          <p>
            このページは、当社のWebサイト、メール、セミナー、商談などを通じて、当社が自ら取得する個人情報を対象とします。取得する主な情報は次のとおりです。
          </p>
          <ul>
            <li>氏名、会社名・事務所名、役職、メールアドレス、電話番号、住所</li>
            <li>お問い合わせ・ご相談の内容、セミナーや研修のお申し込み内容、アンケートの回答</li>
            <li>名刺や、会社のWebサイトなどで公開されている連絡先</li>
            <li>Webサイトの閲覧に関する情報（閲覧したページ、参照元、端末やブラウザの種類など）</li>
          </ul>
          <p>
            導入支援やAI顧問などのサービスで、お客様から業務上お預かりするデータは、お客様との契約に基づいて取り扱います。
          </p>
        </section>

        <section className={styles.section}>
          <h2>2. 利用目的</h2>
          <ul>
            <li>お問い合わせ・ご相談への回答、資料の送付</li>
            <li>セミナー、研修、面談の受付、運営、ご連絡</li>
            <li>当社のサービスの提供、契約の締結と履行、ご請求</li>
            <li>当社のサービスやセミナーのご案内</li>
            <li>サービス、セミナー、Webサイトの改善</li>
          </ul>
          <p>
            お申し込みフォームなどで利用目的を別に記載している場合は、その記載の範囲で利用します。当社からのご案内は、下記の窓口へご連絡いただければ停止します。
          </p>
        </section>

        <section className={styles.section}>
          <h2>3. 第三者への提供</h2>
          <p>
            法令で認められる場合を除き、ご本人の同意なく個人データを第三者に提供しません。
          </p>
        </section>

        <section className={styles.section}>
          <h2>4. 共催セミナーでの共有</h2>
          <p>
            他社と共催するセミナーでは、受付や当日の運営などのために、参加者の情報を共催する会社との間で共有することがあります。その場合は、共有する情報の項目、共有する会社、利用目的をお申し込みの際にお知らせし、ご同意いただいた範囲で共有します。
          </p>
        </section>

        <section className={styles.section}>
          <h2>5. 業務の委託と、外国の事業者のサービス利用</h2>
          <p>
            当社は、利用目的の達成に必要な範囲で、個人データの取扱いを外部に委託することがあります。委託先は、個人データを適切に取り扱えるかを確かめて選び、必要な監督を行います。
          </p>
          <p>
            Webサイトの配信、メールの送受信、ファイルの保管、社内の連絡、AIによる業務の補助には、主に米国の事業者が提供するクラウドサービスを利用しています。データが保存される国はサービスの構成によって変わるため特定できませんが、米国を含む日本国外のサーバーに保存される場合があります。
          </p>
        </section>

        <section className={styles.section}>
          <h2>6. 安全管理</h2>
          <p>
            個人データの漏えい、滅失、毀損を防ぐため、個人データを取り扱う者を業務上必要な範囲に限り、利用するサービスのアクセス権限を管理します。外国の事業者のサービスを利用する場合は、その国の個人情報保護に関する制度を把握したうえで、必要な措置を講じます。措置の詳しい内容は、下記の窓口へのお問い合わせに応じて回答します。
          </p>
        </section>

        <section className={styles.section}>
          <h2>7. アクセス解析</h2>
          <p>
            このWebサイトでは、利用状況を把握して改善するために、Vercel Inc.（米国）のアクセス解析サービス「Vercel Web Analytics」を利用しています。
          </p>
        </section>

        <section className={styles.section}>
          <h2>8. 開示、訂正、利用停止などのご請求</h2>
          <p>
            ご本人から、保有個人データの利用目的の通知、開示、訂正・追加・削除、利用の停止・消去、第三者への提供の停止、第三者提供記録の開示のご請求があった場合は、ご本人であることを確かめたうえで、法令に従って対応します。下記の窓口へメールでご連絡ください。
          </p>
        </section>

        <section className={styles.section}>
          <h2>9. お問い合わせ窓口</h2>
          <p>個人情報の取扱いに関するご質問、ご請求、苦情は、下記で受け付けます。</p>
          <dl className={styles.profile}>
            <div>
              <dt>事業者</dt>
              <dd>株式会社Zeimee</dd>
            </div>
            <div>
              <dt>代表者</dt>
              <dd>代表取締役 岩﨑 琉晟、佐次本 脩真</dd>
            </div>
            <div>
              <dt>所在地</dt>
              <dd>東京都調布市調布ヶ丘1-5-1 電気通信大学 西11号館4階411号室</dd>
            </div>
            <div>
              <dt>窓口</dt>
              <dd>
                <a href={`mailto:${CONTACT_MAIL}`}>{CONTACT_MAIL}</a>（担当 岩﨑）
              </dd>
            </div>
          </dl>
        </section>

        <section className={styles.section}>
          <h2>10. 改定</h2>
          <p>内容を改定した場合は、このページに掲載します。</p>
          <p className={styles.checked}>制定日: 2026年12月24日</p>
        </section>
      </div>
    </DetailShell>
  );
}

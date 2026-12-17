import { CaseStory, caseMetadata, type CaseStoryData } from "@/components/CaseStory";
import styles from "@/components/detail.module.css";

const c: CaseStoryData = {
  slug: "rikimaru",
  title: "力丸公認会計士事務所、4日間の対面導入で職員20人以上がAIを利用｜会計事務所のAI導入事例",
  description: "福岡県の力丸公認会計士事務所に、Zeimeeのエンジニアが4日間入り込みClaude Codeを事務所全体に導入。資料回収から仕訳、月次監査までを事務所のルールで処理できる環境を構築した導入事例です。",
  heading: <><span className={styles.phrase}>力丸公認会計士事務所、</span><br /><span className={styles.phrase}>4日間の対面導入で</span><span className={styles.phrase}>職員20人以上がAIを利用</span></>,
  byline: "力丸公認会計士事務所（福岡県）",
  profile: [["業種", "会計事務所"], ["規模", "職員20名超"], ["地域", "福岡県"], ["支援内容", "対面での導入・研修とAI顧問"], ["使用システム", "Claude Code、マネーフォワード クラウド、Chatwork"]],
  metrics: [
    { label: "AI利用者数", value: <>20<small>人以上</small></>, note: "導入から2週間" },
    { label: "1週間のプロンプト送信回数", value: <><small>約</small>3,000<small>回</small></>, note: "導入から2週間" },
  ],
  summary: [
    "福岡県の力丸公認会計士事務所に、Zeimeeのエンジニアが4日間入り込み、Claude Codeを事務所全体に導入しました。資料回収から仕訳、月次監査までを、事務所のルールに沿って Claude Code で処理できる環境を構築しました。",
    "導入後も AI 顧問として、週次の定例と日々の改善を続けています。",
  ],
  challengeLead: "職員はそれぞれ Claude（Cowork）を使っていましたが、事務所としての運用ルールは整っていませんでした。",
  challenges: [
    "セッションごとに、フォルダ構成や仕訳ルールを一から指示し直していた",
    "職員ごとの利用状況を、所長が把握できていなかった",
    "採用や担当替えのたびに、レビューと修正の工数が発生していた",
  ],
  approaches: [
    ["業務ヒアリングとスキルの設計", "所長・職員への業務ヒアリングをもとに、資料回収から月次監査までの業務フローを Claude Code のスキルとして設計しました。"],
    ["現場での改修", "職員の操作を隣で見ながら、作業が止まる箇所をその日のうちに改修し、配布しました。改修と確認を繰り返し、業務時間外も作業を続けました。"],
    ["ガードレールの設定", "顧問先をまたぐ書き込みや共有サーバー上のファイル変更は、フックで自動的にブロックします。Chatwork への送信やマネーフォワード クラウドへの仕訳登録は、職員の承認を経て実行します。"],
    ["全職員への展開と研修", "最終日は職員の PC へのセットアップに立ち会い、資料回収から仕訳登録までの流れを研修で実演しました。"],
  ],
  impacts: [
    <>導入から2週間で、<strong>20人以上の職員</strong>が利用し、1週間のプロンプト送信回数は<strong>約3,000回</strong>に</>,
    "セッションごとの指示が不要になり、担当替えでも作業を引き継げるように",
    "職員ごとの利用状況を、ダッシュボードで把握できるように",
  ],
  quote: { text: <><span className={styles.phrase}>「体系で見えるのが</span><span className={styles.phrase}>めちゃくちゃいい」</span></>, by: "力丸公認会計士事務所 職員様" },
  next: "今後は顧問先ごとの進捗管理画面を構築し、年末調整や決算業務にも対象を広げていきます。",
  published: "2026-12-17T00:00:00+09:00",
};

export const metadata = caseMetadata(c);
export default function RikimaruCase() { return <CaseStory c={c} />; }

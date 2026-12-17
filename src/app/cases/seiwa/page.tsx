import { CaseStory, caseMetadata, type CaseStoryData } from "@/components/CaseStory";
import styles from "@/components/detail.module.css";

const c: CaseStoryData = {
  slug: "seiwa",
  title: "成和税理士法人、エンジニアの常駐で記帳と相続税の作業をAI化｜税理士法人のAI導入事例",
  description: "広島県の成和税理士法人に、Zeimeeのエンジニアが常駐。ミロク（MJS）とマネーフォワード クラウドの記帳AI、相続税の預金履歴表作成ツールを導入した事例です。",
  heading: <><span className={styles.phrase}>成和税理士法人、</span><br /><span className={styles.phrase}>エンジニアの常駐で</span><span className={styles.phrase}>記帳と相続税の作業をAI化</span></>,
  byline: "成和税理士法人（広島県）",
  profile: [["業種", "税理士法人"], ["規模", "顧問先2,000件超"], ["地域", "広島県"], ["支援内容", "常駐での開発・導入と社外CTO"], ["使用システム", "Zeimee、ミロク（MJS）、マネーフォワード クラウド"]],
  metrics: [
    { label: "人間の仕訳の再現率", value: <>90<small>%以上</small></>, note: "当社による検証結果" },
    { label: "預金履歴表の作成時間", value: <>6<small>時間 →</small>30<small>分</small></>, note: "1件あたり・通帳40ページ程度" },
  ],
  summary: [
    "広島県の成和税理士法人に、Zeimeeのエンジニアが常駐し、記帳と相続税申告の作業をAI化しました。呉事務所のミロク（MJS）、広島事務所のマネーフォワード クラウドと、拠点ごとに異なる会計ソフトはそのまま使い、記帳AI「Zeimee」と相続税の預金履歴表作成ツールを導入しました。",
    "導入後は社外CTOとして、事務所の業務システムの改善も続けています。",
  ],
  challengeLead: "顧問先2,000件超の記帳と、相続税申告の調査作業に、多くの工数がかかっていました。",
  challenges: [
    "顧問先ごとに証憑のフォーマットが異なり、入力と確認に手間がかかっていた",
    "拠点ごとに会計ソフトが異なり、ソフトを入れ替えずに使える仕組みが必要だった",
    "相続税申告の預金履歴表は、通帳の入出金を1件ずつ確認して作成していた",
  ],
  approaches: [
    ["事務所への常駐", "エンジニアが事務所に常駐し、職員ごとの使い方と要望を毎日記録しました。作業が止まる箇所は、その場で改修して反映しました。"],
    ["2つの会計ソフトへの記帳AIの対応", "ミロク（MJS）とマネーフォワード クラウドの両方に、仕訳を連携できるようにしました。顧問先ごとの過去の仕訳から仕訳ルールを作り、事務所の入力の仕方に合わせています。"],
    ["相続税の預金履歴表作成ツール", "通帳の画像から入出金を読み取り、預金履歴表と使途不明金の候補を作るツールを開発しました。職員が実際の案件で使いながら、確認しやすい形に改修を重ねました。"],
    ["全拠点への展開", "呉事務所での運用を固めたうえで、広島事務所の顧問先にも記帳AIを展開しました。"],
  ],
  impacts: [
    <>記帳AIが、人間の仕訳を<strong>90%以上</strong>再現（当社による検証結果）</>,
    <>預金履歴表の作成時間が、1件あたり<strong>6時間から30分</strong>に</>,
    "会計ソフトを入れ替えずに、呉・広島の両事務所で記帳AIを利用できるように",
  ],
  quote: { text: <><span className={styles.phrase}>「体感で工数が</span><span className={styles.phrase}>10分の1になった」</span></>, by: "成和税理士法人 職員様" },
  next: "今後は社外CTOとして、請求書管理など事務所の業務システムにも対象を広げていきます。",
  published: "2026-12-17T00:00:00+09:00",
};

export const metadata = caseMetadata(c);
export default function SeiwaCase() { return <CaseStory c={c} />; }

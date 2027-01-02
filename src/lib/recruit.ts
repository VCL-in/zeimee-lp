const internship = {
  employment: "長期インターン",
  payLabel: "給与",
  pay: "時給1,500〜5,000円（経験・スキルによる）",
  timeLabel: "勤務日数・時間",
};
const professional = {
  employment: "業務委託または正社員",
  payLabel: "報酬",
  pay: "経験・スキルと契約形態に応じて、選考の中で提示",
  timeLabel: "稼働",
};
const office = "東京都調布市（電気通信大学内のオフィス）。リモート勤務は面談で相談";

export const eligibility = "日本在住・日本語で業務ができる方";

export const jobs = [
  {
    slug: "sales-intern",
    group: "営業",
    name: "営業インターン",
    summary: "法人向けのAI導入支援・AI顧問の商談をつくる仕事です。",
    tasks: [
      "電話・メール・フォームでの新規開拓",
      "営業メールやフォームの文面の改善",
      "展示会の準備と当日の対応",
      "商談への同席と議事録の作成",
    ],
    required: "大学生・大学院生",
    welcome: "電話営業・接客の経験、ChatGPTやClaudeなどの生成AIを普段から使っている",
    location: office,
    ...internship,
  },
  {
    slug: "sales",
    group: "営業",
    name: "営業（業務委託・正社員）",
    summary: "新規開拓から提案・受注まで、法人営業の全体を担う仕事です。",
    tasks: [
      "営業施策の立案と実行（電話、メール、展示会、紹介など）",
      "経営者・管理部門との商談、提案、受注",
      "提案資料・営業文面の作成と改善",
      "営業の進め方づくりと、インターンへの共有",
    ],
    required: "法人営業の経験",
    welcome: "無形商材・SaaS・コンサルティングの営業経験、営業組織の立ち上げ経験",
    location: office,
    ...professional,
  },
  {
    slug: "fde-intern",
    group: "FDE",
    name: "FDEインターン",
    summary: "お客様の業務に合わせたAIツールを、エンジニアと一緒に開発する仕事です。",
    tasks: [
      "業務ヒアリングへの同席と、課題の整理",
      "Claude CodeなどのAIを使ったツールの開発・改修",
      "導入先での設定、操作説明、問い合わせへの対応",
      "使われ方の確認と改善",
    ],
    required: "大学生・大学院生、プログラミングの経験（授業・個人開発を含む）",
    welcome: "Claude CodeやCodexなどのコーディングエージェントを使った開発経験、TypeScript・Pythonでの開発経験",
    location: office + "。お客様先への訪問あり",
    ...internship,
  },
  {
    slug: "fde",
    group: "FDE",
    name: "FDE（業務委託・正社員）",
    summary: "お客様の現場に入り、課題の整理からAI・システムの開発、定着までを担う仕事です。",
    tasks: [
      "現場での業務ヒアリングと課題設定",
      "AIエージェント・業務システムの設計と開発",
      "対面での導入、研修、運用の定着支援",
      "導入後の改善提案",
    ],
    required: "ソフトウェア開発の実務経験",
    welcome: "生成AI・AIエージェントを使った開発経験、お客様と直接話して要件を決めた経験",
    location: office + "。お客様先への訪問・出張あり",
    ...professional,
  },
];

export const fields = {
  name: { label: "お名前", limit: 100 },
  email: { label: "メールアドレス", limit: 254 },
  phone: { label: "電話番号", limit: 40 },
  organization: { label: "学校・勤務先", limit: 200 },
  url: { label: "SNS・GitHub・ポートフォリオなどのURL", limit: 2048 },
  message: { label: "自己紹介・応募理由", limit: 2000 },
};

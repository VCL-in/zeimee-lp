import type { ColumnMeta } from "./columns";

const seiwa = {
  slug: "seiwa",
  name: "成和税理士法人",
  lead: "エンジニアの常駐で、記帳と相続税の作業をAI化。預金履歴表の作成は1件6時間から30分に。",
  sideLines: ["記帳と相続税の作業をAI化。", "預金履歴表は6時間から30分に。"],
} as const;

const rikimaru = {
  slug: "rikimaru",
  name: "力丸公認会計士事務所",
  lead: "4日間の対面導入で、職員20人以上がAIを利用。",
  sideLines: ["4日間の対面導入で、", "職員20人以上がAIを利用。"],
} as const;

export const cases = [
  seiwa,
  rikimaru,
  { slug: "field-development", name: "日計表・CSV作成の改善" },
] as const;

const seiwaFirst = new Set(["10012", "10015", "10019", "10020", "10021", "10026"]);

export function columnCases({ id, category }: Pick<ColumnMeta, "id" | "category">) {
  return category === "記帳自動化" || seiwaFirst.has(id)
    ? [seiwa, rikimaru]
    : [rikimaru, seiwa];
}

import type { Metadata } from "next";
import { KenshuPage, type KenshuPageProps } from "./KenshuPage";

export const metadata: Metadata = {
  title: "税理士・会計事務所向け 対面AI研修（研修費 無料）｜株式会社Zeimee",
  description: "AIエンジニアが事務所に伺い、職員の皆さまとご一緒に1時間の研修を行います。研修費は無料です（交通費のみ実費をご負担ください）。",
  robots: { index: false, follow: false },
};

export default function JimushoKenshuPage({ searchParams }: KenshuPageProps) {
  return <KenshuPage kind="jimusho_kenshu" searchParams={searchParams} />;
}

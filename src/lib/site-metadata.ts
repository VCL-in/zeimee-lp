export const defaultImage = {
  url: "https://zeimee.com/og/default.png",
  width: 1200,
  height: 630,
  alt: "Zeimee AI導入支援・AI顧問",
};

export function websiteMetadata(
  title: string,
  description: string,
  url: string,
) {
  const shared = { title, description, images: [defaultImage] };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...shared,
      url,
      locale: "ja_JP",
      type: "website" as const,
      siteName: "Zeimee",
    },
    twitter: { ...shared, card: "summary_large_image" as const },
  };
}

export const homeMetadata = websiteMetadata(
  "AI導入支援・AI顧問の株式会社Zeimee｜すべての現場に感動されるAXを届ける",
  "株式会社Zeimeeは、エンジニアが現場に入り、業務の整理からAI・システムの設計、開発、定着までを担う会社です。対面でのAI導入支援と、月額のAI顧問を提供しています。業種は問いません。税理士法人・会計事務所での導入事例を公開しています。",
  "https://zeimee.com/",
);

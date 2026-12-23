import { homeMetadata } from "@/lib/site-metadata";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { FlyerAttribution } from "@/components/FlyerAttribution";
import "@fontsource/line-seed-jp/japanese-400.css";
import "@fontsource/line-seed-jp/japanese-700.css";
import "@fontsource/line-seed-jp/japanese-800.css";
import "@fontsource/line-seed-jp/latin-400.css";
import "@fontsource/line-seed-jp/latin-700.css";
import "@fontsource/line-seed-jp/latin-800.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://zeimee.com"),
  title: homeMetadata.title,
  description: homeMetadata.description,
  openGraph: { images: homeMetadata.openGraph.images },
  twitter: homeMetadata.twitter,
  verification: {
    google: "v3B1BTXFCEKFxbEFjk96Aot0uYHoBZoB7iTsmEUNQO8",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>
        {children}
        <Analytics />
        <FlyerAttribution />
      </body>
    </html>
  );
}

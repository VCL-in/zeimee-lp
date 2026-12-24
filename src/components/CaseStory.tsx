import { RelatedCases } from "@/components/RelatedCases";
import { defaultImage } from "@/lib/site-metadata";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DetailShell } from "@/components/DetailShell";
import styles from "@/components/detail.module.css";

export type CaseStoryData = {
  slug: string;
  title: string;
  description: string;
  heading: ReactNode;
  byline: string;
  profile: [string, string][];
  metrics: { label: string; value: ReactNode; note: string }[];
  summary: string[];
  challengeLead: string;
  challenges: string[];
  approaches: [string, string][];
  impacts: ReactNode[];
  quote: { text: ReactNode; by: string };
  next: string;
  published: string;
};

export function caseMetadata(c: CaseStoryData): Metadata {
  const url = `https://zeimee.com/cases/${c.slug}`;
  return {
    title: `${c.title}｜Zeimee`,
    description: c.description,
    alternates: { canonical: url },
    twitter: { card: "summary_large_image", title: c.title, description: c.description, images: [defaultImage] }, openGraph: { images: [defaultImage], title: c.title, description: c.description, url, type: "article", publishedTime: c.published, locale: "ja_JP" },
  };
}

export function CaseStory({ c }: { c: CaseStoryData }) {
  const url = `https://zeimee.com/cases/${c.slug}`;
  const schema = { "@context": "https://schema.org", "@type": "Article", headline: c.title, description: c.description, mainEntityOfPage: url, datePublished: c.published, dateModified: c.published, publisher: { "@type": "Organization", name: "株式会社Zeimee", url: "https://zeimee.com" } };
  return <DetailShell label="導入事例" casePage>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className={styles.hero}>
      <p className={styles.eyebrow}>導入事例</p>
      <h1>{c.heading}</h1>
      <p className={styles.byline}>{c.byline}</p>
      <dl className={styles.profile}>
        {c.profile.map(([dt, dd]) => <div key={dt}><dt>{dt}</dt><dd>{dd}</dd></div>)}
      </dl>
      <dl className={styles.caseMetrics} aria-label="導入後の実績">
        {c.metrics.map((m) => <div key={m.label}><dt>{m.label}</dt><dd className={styles.metricValue}>{m.value}</dd><dd className={styles.metricNote}>{m.note}</dd></div>)}
      </dl>
    </header>
    <article className={styles.body}>
      <section className={styles.section}>
        <h2>概要</h2>
        {c.summary.map((p) => <p key={p}>{p}</p>)}
      </section>
      <section className={styles.section}>
        <h2>導入前の課題</h2>
        <p>{c.challengeLead}</p>
        <ul>{c.challenges.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>
      <section className={styles.section}>
        <h2>取り組み</h2>
        <div className={styles.steps}>{c.approaches.map(([h, b]) => <div className={styles.step} key={h}><h3>{h}</h3><p>{b}</p></div>)}</div>
      </section>
      <section className={styles.section}>
        <h2>導入の効果</h2>
        <ul>{c.impacts.map((t, i) => <li key={i}>{t}</li>)}</ul>
        <figure className={styles.caseQuote}>
          <blockquote>{c.quote.text}</blockquote>
          <figcaption>{c.quote.by}</figcaption>
        </figure>
        <p>{c.next}</p>
      </section>
      <RelatedCases current={c.slug} />
    </article>
  </DetailShell>;
}

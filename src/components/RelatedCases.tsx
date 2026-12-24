import Link from "next/link";
import { cases } from "@/lib/cases";
import styles from "./detail.module.css";

export function RelatedCases({ current }: { current: string }) {
  return (
    <nav className={styles.related} aria-label="関連する導入事例">
      {cases.filter(({ slug }) => slug !== current).map(({ slug, name }) => (
        <Link key={slug} href={`/cases/${slug}`}>
          {name}{slug === "field-development" ? "事例" : "の導入事例"} →
        </Link>
      ))}
    </nav>
  );
}

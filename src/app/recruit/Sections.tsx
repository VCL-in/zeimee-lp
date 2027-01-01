import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { jobs } from "@/lib/recruit";
import { EntryForm } from "./EntryForm";

export function Heading({ ja, en }: { ja: string; en: string }) {
  return <h2 className="rc-heading"><span>{ja}</span><b lang="en">{en}</b></h2>;
}

export function JobRow({ job }: { job: typeof jobs[number] }) {
  return (
    <Link className="rc-row" href={`/recruit/${job.slug}`}>
      {job.name}<ArrowRight aria-hidden />
    </Link>
  );
}

const steps = [
  ["応募", "フォームから送信"],
  ["カジュアル面談", "オンライン。仕事内容と希望の働き方を話します"],
  ["面接", "代表が担当します"],
  ["条件の提示", "報酬・勤務時間・契約内容を書面でお伝えします"],
];

export function ProcessAndEntry({ slug }: { slug?: string }) {
  return (
    <>
      <section className="rc-wrap rc-section">
        <Heading ja="選考の流れ" en="Process" />
        <ol className="rc-process">
          {steps.map(([title, text], i) => (
            <li key={title}>
              <span>0{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="rc-pale" id="entry">
        <div className="rc-wrap rc-section rc-entry">
          <Heading ja="応募フォーム" en="Entry" />
          <EntryForm slug={slug} />
        </div>
      </section>
    </>
  );
}

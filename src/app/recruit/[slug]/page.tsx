import Link from "next/link";
import { notFound } from "next/navigation";
import { eligibility, jobs } from "@/lib/recruit";
import { websiteMetadata } from "@/lib/site-metadata";
import { JobRow, ProcessAndEntry } from "../Sections";

export const dynamicParams = false;
export function generateStaticParams() {
  return jobs.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

async function getJob(params: Props["params"]) {
  const { slug } = await params;
  return jobs.find(job => job.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const job = await getJob(params);
  return websiteMetadata(
    `${job.name}｜採用情報｜株式会社Zeimee`,
    job.summary,
    `https://zeimee.com/recruit/${job.slug}`,
  );
}

export default async function JobPage({ params }: Props) {
  const job = await getJob(params);
  const conditions = [
    ["雇用形態", job.employment],
    [job.payLabel, job.pay],
    [job.timeLabel, "面談で相談"],
    ["勤務地", job.location],
  ];
  return (
    <>
      <article className="rc-wrap rc-detail">
        <nav aria-label="パンくず">
          <Link href="/">トップ</Link> / <Link href="/recruit">採用情報</Link> / {job.name}
        </nav>
        <h1>{job.name}</h1>
        <p>{job.summary}</p>
        {job.group === "FDE" && <p>FDE（Forward Deployed Engineer）は、お客様の現場に入って開発と導入を担うエンジニアです。</p>}
        <table aria-label="募集条件">
          <tbody>
            {conditions.map(([label, value]) => (
              <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>
            ))}
          </tbody>
        </table>
        <p>詳しい労働条件・契約条件は、選考の中で書面でお伝えします。</p>
        <h2>仕事内容</h2>
        <ul>{job.tasks.map(task => <li key={task}>{task}</li>)}</ul>
        <h2>応募条件</h2>
        <p>{eligibility}</p>
        <p>{job.required}</p>
        <h2>歓迎</h2>
        <p>{job.welcome}</p>
      </article>
      <ProcessAndEntry slug={job.slug} />
      <section className="rc-wrap rc-section">
        <h2>ほかの職種</h2>
        {jobs.filter(other => other !== job).map(other => <JobRow job={other} key={other.slug} />)}
      </section>
    </>
  );
}

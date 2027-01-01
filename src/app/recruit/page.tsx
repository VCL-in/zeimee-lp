import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { jobs } from "@/lib/recruit";
import { members } from "@/lib/members";
import { websiteMetadata } from "@/lib/site-metadata";
import { Heading, JobRow, ProcessAndEntry } from "./Sections";

const introduction = "Zeimeeは、エンジニアが現場に入り、業務の整理からAI・システムの設計、開発、定着までを担う会社です。2026年3月に創業し、税理士法人や会計事務所をはじめとする現場でAIの導入を進めています。事業の拡大にあわせて、営業とFDEのメンバーを募集します。";

export const metadata = websiteMetadata(
  "採用情報｜株式会社Zeimee",
  introduction,
  "https://zeimee.com/recruit",
);

const businesses = [
  {
    name: "AX Solution事業",
    lead: "現場に入る開発・導入支援",
    description:
      "エンジニアが現場に入り、業務の整理から、AI・システムの設計、開発、運用改善までを担います。",
  },
  {
    name: "AI顧問",
    lead: "月額の伴走支援",
    description:
      "面談とチャットで業務を聞き、会社専用のAIツールをつくり、社員の方が使えるようになるまで伴走します。",
  },
];

const cases = [
  ["seiwa", "成和税理士法人", "預金履歴表の作成は1件6時間から30分に"],
  ["rikimaru", "力丸公認会計士事務所", "4日間の対面導入で、職員20人以上がAIを利用"],
];

export default function RecruitPage() {
  return (
    <>
      <div className="rc-hero">
        <div>
          <h1><span lang="en">Recruit</span>採用情報</h1>
          <p>全ての現場に、感動されるAXを届ける。</p>
        </div>
        <figure>
          <Image src="/lp/hero-field-poster.jpg" alt="" fill priority sizes="(max-width: 700px) 100vw, 55vw" />
        </figure>
      </div>
      <div className="rc-wrap rc-pair rc-groups">
        {Array.from(new Set(jobs.map(job => job.group))).map(group => (
          <section key={group}>
            <h2>{group}</h2>
            {jobs.filter(job => job.group === group).map(job => <JobRow key={job.slug} job={job} />)}
          </section>
        ))}
      </div>
      <section className="rc-wrap rc-statement">
        <h2>AXで、日本全体をアップデートする。</h2>
        <p>{introduction}</p>
      </section>
      <section className="rc-pale">
        <div className="rc-wrap rc-section">
          <Heading ja="募集職種" en="Jobs" />
          {jobs.map(job => (
            <Link className="rc-job" href={`/recruit/${job.slug}`} key={job.slug}>
              <div><small>{job.employment}</small><h3>{job.name}</h3></div>
              <div><p>{job.summary}</p><p>{job.payLabel}　{job.pay}</p></div>
              <ArrowRight aria-hidden />
            </Link>
          ))}
        </div>
      </section>
      <section className="rc-wrap rc-section">
        <Heading ja="事業と実績" en="About Us" />
        <div className="rc-pair">
          {businesses.map(b => (
            <article key={b.name}>
              <h3>{b.name}</h3><strong>{b.lead}</strong><p>{b.description}</p>
            </article>
          ))}
        </div>
        {cases.map(([slug, name, text]) => (
          <Link key={slug} className="rc-row" href={`/cases/${slug}`}>
            <div><small>{name}</small>{text}</div><ArrowRight aria-hidden />
          </Link>
        ))}
      </section>
      <section className="rc-pale">
        <div className="rc-wrap rc-section">
          <Heading ja="代表メンバー" en="Members" />
          <div className="rc-pair">
            {members.slice(0, 2).map(member => (
              <article key={member.name}>
                <figure>
                  <Image src={`/lp/${member.image}`} alt="" fill sizes="(max-width: 700px) 100vw, 50vw" />
                </figure>
                <small>{member.role}</small>
                <h3>{member.name}</h3>
                <strong>{member.title}</strong>
                <p>{member.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <ProcessAndEntry />
    </>
  );
}

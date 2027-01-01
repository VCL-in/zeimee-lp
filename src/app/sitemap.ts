import { jobs } from "@/lib/recruit";
import type { MetadataRoute } from "next";
import { columns } from "@/lib/columns";
import { toolPages } from "@/lib/tool-pages";

const dates = {
  recruit: "2027-01-01",
  home: "2026-12-23",
  tools: "2026-10-09",
  security: "2026-11-20",
  privacy: "2026-12-24",
  fieldDevelopment: "2026-10-09",
  rikimaru: "2026-12-17",
  seiwa: "2026-12-17",
};

function entry(path: string, lastModified: string) {
  return { url: `https://zeimee.com${path}`, lastModified };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const latest = columns.reduce<string | undefined>(
    (date, { updatedAt }) =>
      !date || Date.parse(updatedAt) > Date.parse(date) ? updatedAt : date,
    undefined,
  );
  return [
    entry("", dates.home),
    entry("/recruit", dates.recruit),
    ...jobs.map(({ slug }) => entry(`/recruit/${slug}`, dates.recruit)),
    entry("/cases/rikimaru", dates.rikimaru),
    entry("/cases/seiwa", dates.seiwa),
    entry("/security", dates.security),
    entry("/privacy", dates.privacy),
    entry("/cases/field-development", dates.fieldDevelopment),
    ...toolPages.map(({ slug }) => entry(`/tools/${slug}`, dates.tools)),
    { url: "https://zeimee.com/column", lastModified: latest },
    ...columns.map(({ id, updatedAt }) => entry(`/column/${id}`, updatedAt)),
  ];
}

import { SiteChromeHeader, SiteChromeFooter } from "@/components/SiteChrome";
import { siteFontClass } from "@/lib/site-fonts";
import "./recruit.css";

export default function RecruitLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`sc recruit ${siteFontClass}`}>
      <SiteChromeHeader cta={{ href: "#entry", label: "応募する" }} />
      <main>{children}</main>
      <SiteChromeFooter />
    </div>
  );
}

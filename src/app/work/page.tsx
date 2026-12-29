import type { Metadata } from "next";
import { projects, thumbFor } from "@/content/site";
import HoverIndex from "@/components/annnimate/hover-index/hover-index";
import WorkGrid from "./WorkGrid";
import s from "./work.module.css";
import Motion from "@/components/Motion";
import { pageMeta } from "@/lib/seo";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = pageMeta({
  title: "Custom Systems & Website Case Studies",
  description:
    "Selected work by Monark Studio: a live resort website, a restaurant review system, a client system for interior studios, and concept sites.",
  path: "/work",
});

export default function WorkPage() {
  return (
    <>
      <section className={`${s.page} wrap`}>
        <Breadcrumbs trail={[{ name: "Work", path: "/work" }]} />
        <div className={s.head}>
          <h1 className="t-mega" data-lines>
            Work
          </h1>
          <span className={`${s.count} t-meta muted`} data-fade>
            ({String(projects.length).padStart(2, "0")})
          </span>
        </div>
        <p className={`${s.intro} t-lead`} data-fade>
          Every project here started with a problem, not a brief. Each case
          study shows what was broken, what we built, and what changed.
        </p>
        <WorkGrid projects={projects} />
      </section>

      {/* ── Index: every project, lit by the pointer ── */}
      <HoverIndex
        label="Index"
        projects={projects.map((p) => ({
          name: p.title,
          image: thumbFor(p) ?? "",
          alt: "",
          href: `/work/${p.slug}`,
        }))}
        range={2}
        dim={14}
        follow={9}
      />
      <Motion />
    </>
  );
}

"use client";

import { useRef, useState } from "react";
import type { Discipline, Project } from "@/content/site";
import WorkCard from "@/components/WorkCard";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import s from "./work.module.css";

const filters: ("All" | Discipline)[] = ["All", "Platforms", "Automation", "Brand"];
// Every card shows the desktop screen whole: wide frames, no phone placeholders.
const ratios = ["landscape"] as const;

export default function WorkGrid({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<(typeof filters)[number]>("All");
  const grid = useRef<HTMLDivElement>(null);
  // Filtered cards are hidden, not removed: removing them would drop their scroll motion for good.
  const isShown = (p: Project) => active === "All" || p.disciplines.includes(active);
  // Shown cards first, so the staggered nth-child layout has no holes.
  const ordered = [...projects.filter(isShown), ...projects.filter((p) => !isShown(p))];

  const choose = (f: (typeof filters)[number]) => {
    if (f === active) return;
    const el = grid.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setActive(f);
    gsap.to(el, {
      autoAlpha: 0,
      y: 12,
      duration: 0.3,
      ease: "power2.in",
      onComplete: () => {
        setActive(f);
        requestAnimationFrame(() => {
          gsap.fromTo(el, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "expo.out" });
          ScrollTrigger.refresh();
        });
      },
    });
  };

  return (
    <>
      <div className={`${s.filters} t-meta`} role="group" aria-label="Filter by discipline" data-fade>
        {filters.map((f) => {
          const n = f === "All" ? projects.length : projects.filter((p) => p.disciplines.includes(f)).length;
          return (
            <button key={f} className={`link ${s.filter}`} aria-pressed={active === f} aria-current={active === f ? "page" : undefined} onClick={() => choose(f)}>
              {f} <sup className="muted">{n}</sup>
            </button>
          );
        })}
      </div>

      <div ref={grid} className={`${s.grid} grid`}>
        {ordered.map((p, i) => (
          <div key={p.slug} className={s.cell} hidden={!isShown(p)}>
            <WorkCard project={p} ratio={ratios[i % ratios.length]} />
          </div>
        ))}
      </div>
    </>
  );
}

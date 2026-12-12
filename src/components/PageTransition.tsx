"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "@/lib/gsap";
import { markNavigation, peekIntroDelay } from "@/lib/intro";
import s from "./PageTransition.module.css";

const COVER = 0.6;
const REVEAL = 0.75;
const EASE = "power4.inOut";

/**
 * Page-to-page wipe: an internal link click raises an ink panel with the wordmark,
 * the new page loads beneath it, then the panel lifts off the top. Back/forward,
 * new-tab clicks, downloads and same-page hash links are left alone.
 */
export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const covering = useRef(false);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return; // same page (incl. #hash): let it be
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      e.preventDefault();
      if (covering.current) return;
      covering.current = true;
      const el = panel.current!;
      gsap.killTweensOf(el);
      gsap.fromTo(
        el,
        { clipPath: "inset(100% 0% 0% 0%)", visibility: "visible" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: COVER,
          ease: EASE,
          onComplete: () => {
            markNavigation();
            router.push(url.pathname + url.search + url.hash);
          },
        },
      );
      gsap.fromTo(`.${s.word}`, { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: COVER, ease: "expo.out", delay: COVER * 0.4 });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  // First load on a page without the hero strip: nothing flies the photos home, so lift the loader here.
  useEffect(() => {
    const loader = document.querySelector<HTMLElement>("[data-loader]");
    if (!loader || getComputedStyle(loader).display === "none") return;
    const call = gsap.delayedCall(peekIntroDelay() + 0.05, () => {
      if (loader.dataset.handoff) return;
      loader.style.animation = "none";
      gsap.to(loader, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.9,
        ease: "power4.inOut",
        onComplete: () => {
          loader.style.display = "none";
        },
      });
    });
    return () => {
      call.kill();
    };
  }, []);

  // The new route has rendered: lift the panel.
  useEffect(() => {
    if (!covering.current) return;
    const el = panel.current!;
    const tl = gsap.timeline({
      delay: 0.1,
      onComplete: () => {
        covering.current = false;
        gsap.set(el, { visibility: "hidden" });
      },
    });
    tl.to(`.${s.word}`, { yPercent: -60, autoAlpha: 0, duration: 0.4, ease: "power2.in" }, 0).to(
      el,
      { clipPath: "inset(0% 0% 100% 0%)", duration: REVEAL, ease: EASE },
      0.1,
    );
  }, [pathname]);

  return (
    <div ref={panel} className={s.panel} aria-hidden>
      <span className={s.word}>MONARK</span>
    </div>
  );
}

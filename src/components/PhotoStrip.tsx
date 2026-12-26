"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { peekIntroDelay } from "@/lib/intro";
import { isLowPower } from "@/lib/perf";
import s from "./PhotoStrip.module.css";

export type StripItem = {
  src: string;
  alt: string;
  caption: string;
  meta: string;
  ratio: number; // width / height of the frame
  href?: string;
};

/**
 * An endless, slowly drifting row of images with mono captions (after onseis.com).
 * Slows to a crawl on hover; with reduced motion it becomes a plain swipeable row.
 */
export default function PhotoStrip({ items }: { items: StripItem[] }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const el = track.current!;
        // The list is rendered twice, so sliding by half its width loops seamlessly.
        // On first load the intro is holding these same photos; the loop waits until they land.
        const loader = document.querySelector<HTMLElement>("[data-loader]");
        // Query the whole document: this effect is scoped to the strip, and the loader lives in the layout.
        const loaderCovers = Array.from(document.querySelectorAll<HTMLElement>("[data-loader-cover]"));
        const showing = !!loader && getComputedStyle(loader).display !== "none" && getComputedStyle(loader).visibility !== "hidden";
        const handoff = showing && loaderCovers.length > 0 && !!(window as Window & { __monarkIntro?: number }).__monarkIntro;
        let ready = !handoff;
        const tween = gsap.to(el, { xPercent: -50, duration: items.length * 3.5, ease: "none", repeat: -1, paused: handoff });

        const slow = () => gsap.to(tween, { timeScale: 0.15, duration: 0.8, ease: "power2.out" });
        const go = () => gsap.to(tween, { timeScale: 1, duration: 0.8, ease: "power2.inOut" });
        el.addEventListener("pointerenter", slow);
        el.addEventListener("pointerleave", go);

        // Don't spend frames on it while it's off screen.
        const io = new IntersectionObserver(([e]) => (e.isIntersecting && ready ? tween.play() : tween.pause()));
        io.observe(root.current!);

        // The row rides a shallow drum: photos near the middle of the screen come forward,
        // photos toward the edges sink back in z and turn with the curve.
        const cards = gsap.utils.toArray<HTMLElement>(`.${s.item}`, el);
        let centers: number[] = [];
        let trackW = 1;
        const measure = () => {
          trackW = el.offsetWidth;
          centers = cards.map((it) => it.offsetLeft + it.offsetWidth / 2);
        };
        const setters = cards.map((it) => ({
          z: gsap.quickSetter(it, "z", "px"),
          ry: gsap.quickSetter(it, "rotationY", "deg"),
          img: it.querySelector("img")!,
        }));
        const DEPTH = 300; // how far the edges sink back, px
        const TURN = 22; // how far the edges turn, deg
        const SHIFT = 6; // how far a photo slides inside its frame, % each way
        // The intro lands plain photos on these frames, so the slide only eases in after that.
        const depth = { k: handoff ? 0 : 1 };
        const path = () => {
          const vw = window.innerWidth;
          const x = (Number(gsap.getProperty(el, "xPercent")) / 100) * trackW;
          for (let i = 0; i < cards.length; i++) {
            const u = gsap.utils.clamp(-1.4, 1.4, (centers[i] + x - vw / 2) / (vw / 2));
            setters[i].z(-DEPTH * u * u);
            setters[i].ry(TURN * u);
            const slide = -SHIFT * gsap.utils.clamp(-1, 1, u) * depth.k;
            setters[i].img.style.transform = `translate3d(${slide}%,0,0) scale(${1 + (SHIFT * 2 * depth.k) / 100})`;
          }
        };
        const curved = !isLowPower();
        if (curved) {
          measure();
          path();
          gsap.ticker.add(path);
          window.addEventListener("resize", measure);
        }

        let landing: gsap.core.Tween | gsap.core.Timeline | undefined;
        if (handoff) {
          // Hide the real photos; the loader's copies stand in for them until they land.
          const frames = cards.map((c) => c.querySelector<HTMLElement>(`.${s.frame}`)!);
          const caps = cards.map((c) => c.querySelector<HTMLElement>(`.${s.cap}`)!);
          gsap.set([...frames, ...caps], { autoAlpha: 0 });
          loader!.dataset.handoff = "strip"; // tells PageTransition not to lift the loader itself

          landing = gsap.delayedCall(peekIntroDelay(), () => {
            const veil = loader!.querySelector("[data-loader-veil]");
            const mark = loader!.querySelector("[data-loader-mark]");
            loader!.style.animation = "none"; // the CSS fallback exit is no longer needed

            // Pin each loader photo where it is now, then fly it onto its twin in the strip.
            const flights = loaderCovers.map((cover, i) => {
              const from = cover.getBoundingClientRect();
              const to = frames[i].getBoundingClientRect();
              // Out of the 3D strip (which would anchor "fixed" to itself) onto the loader, which fills the screen.
              loader!.appendChild(cover);
              gsap.set(cover, {
                position: "fixed",
                left: from.left,
                top: from.top,
                width: from.width,
                height: from.height,
                margin: 0,
                transform: "none",
                clipPath: "none",
                animation: "none",
              });
              return { cover, to };
            });

            const tl = gsap.timeline({
              onComplete: () => {
                gsap.set(frames, { autoAlpha: 1 });
                loader!.style.display = "none";
                gsap.to(caps, { autoAlpha: 1, duration: 0.6, stagger: 0.04, ease: "power2.out" });
                ready = true;
                tween.play();
                gsap.to(depth, { k: 1, duration: 1.8, ease: "power2.inOut" });
              },
            });
            tl.to(veil, { autoAlpha: 0, duration: 0.9, ease: "power2.inOut" }, 0)
              .to(mark, { autoAlpha: 0, y: -16, duration: 0.5, ease: "power2.in" }, 0);
            flights.forEach(({ cover, to }, i) => {
              tl.to(
                cover,
                { left: to.left, top: to.top, width: to.width, height: to.height, duration: 1.2, ease: "expo.inOut" },
                0.05 + i * 0.035,
              );
            });
          });
        } else {
          // No intro (in-site visit): the photos arrive one by one out of the depth.
          gsap.from(cards.map((it) => it.children), {
            autoAlpha: 0,
            y: 70,
            z: -300,
            duration: 1.4,
            stagger: 0.07,
            ease: "expo.out",
            delay: 0.4,
          });
        }

        return () => {
          landing?.kill();
          if (curved) {
            gsap.ticker.remove(path);
            window.removeEventListener("resize", measure);
          }
          io.disconnect();
          el.removeEventListener("pointerenter", slow);
          el.removeEventListener("pointerleave", go);
        };
      });
    },
    { scope: root },
  );

  const row = [...items, ...items];

  return (
    <div ref={root} className={s.strip} aria-label="Selected images">
      <div ref={track} className={s.track}>
        {row.map((it, i) => {
          const dup = i >= items.length;
          const body = (
            <>
              <div className={`${s.frame} media`} style={{ aspectRatio: it.ratio }}>
                <Image src={it.src} alt={dup ? "" : it.alt} fill sizes="(min-width: 900px) 18vw, 50vw" />
              </div>
              <p className={`${s.cap} t-meta`}>
                {it.caption} <span aria-hidden>•</span> <span className="muted">{it.meta}</span>
              </p>
            </>
          );
          return it.href ? (
            <Link key={i} href={it.href} className={s.item} aria-hidden={dup || undefined} tabIndex={dup ? -1 : undefined}>
              {body}
            </Link>
          ) : (
            <figure key={i} className={s.item} aria-hidden={dup || undefined}>
              {body}
            </figure>
          );
        })}
      </div>
    </div>
  );
}

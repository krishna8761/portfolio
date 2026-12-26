"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import s from "./SplitReveal.module.css";

type Props = {
  /** Light layer: small centred card and a two-line title above it. */
  card: { src: string; alt: string };
  title: [string, string];
  /** Full-bleed photo that arrives in two halves, with its caption top-left. */
  image: { src: string; alt: string };
  caption: [string, string];
};

export default function SplitReveal({ card, title, image, caption }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true },
        });
        tl.to(`.${s.title}`, { autoAlpha: 0, yPercent: -20, duration: 0.15 }, 0)
          .fromTo(
            `.${s.left}`,
            { xPercent: -118, rotateY: 14 },
            { xPercent: 0, rotateY: 0, duration: 0.8, ease: "power2.inOut" },
            0.05
          )
          .fromTo(
            `.${s.right}`,
            { xPercent: 118, rotateY: -14 },
            { xPercent: 0, rotateY: 0, duration: 0.8, ease: "power2.inOut" },
            0.05
          )
          // Both halves scale about the seam, so the photo settles as one picture.
          .fromTo(`.${s.photo}`, { scale: 1.18 }, { scale: 1, duration: 0.95 }, 0.05)
          .fromTo(`.${s.card}`, { yPercent: 0 }, { yPercent: -14, duration: 0.6 }, 0)
          .to({}, { duration: 0.15 });
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} className={s.root}>
      <div className={s.stage}>
        <div className={s.base}>
          <h2 className={`${s.title} t-h3`}>
            {title[0]}
            <br />
            <span className="muted">{title[1]}</span>
          </h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={s.card} src={card.src} alt={card.alt} />
        </div>

        <div className={`${s.half} ${s.left}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={s.photo} src={image.src} alt={image.alt} />
          <p className={`${s.caption} t-h3`}>
            {caption[0]}
            <br />
            <span className={s.captionMuted}>{caption[1]}</span>
          </p>
        </div>
        <div className={`${s.half} ${s.right}`} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={s.photo} src={image.src} alt="" />
        </div>
      </div>
    </section>
  );
}

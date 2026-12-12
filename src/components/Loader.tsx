import type { CSSProperties } from "react";
import s from "./Loader.module.css";
import { strip } from "@/content/strip";

// The hero strip's own photos open here first, then PhotoStrip flies each one into its place.
const covers = strip.map((it) => it.src);

const MID = (covers.length - 1) / 2;

/**
 * First-load intro: a thin line swells into the MONARK wordmark and the hero's photos open
 * in a strip beneath it. PhotoStrip then fades the backdrop and flies each photo into its
 * spot in the hero strip (see handoff there). The opening is pure CSS so it plays before
 * hydration; if JS never arrives, the whole panel still lifts away on its own.
 * Skipped for reduced motion and in-site arrivals (html.no-intro, set in <head>).
 */
export default function Loader() {
  return (
    <div className={s.loader} data-loader aria-hidden>
      <div className={s.veil} data-loader-veil />
      <svg className={s.defs} width="0" height="0">
        {/* Liquid edges: blur the letters, then snap the alpha back so neighbours melt together. */}
        <filter id="loader-goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3" />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
        </filter>
      </svg>

      <div className={s.mark} data-loader-mark>
        <div className={s.swell}>
          <span className={s.word}>MONARK</span>
        </div>
        {/* Crisp copy that takes over once the liquid swell has settled. */}
        <span className={`${s.word} ${s.crisp}`}>MONARK</span>
      </div>

      <div className={s.strip}>
        {covers.map((src, i) => {
          const d = i - MID;
          const style = {
            "--d": d,
            "--ad": Math.abs(d),
            zIndex: 20 - Math.abs(d),
          } as CSSProperties;
          return (
            <span key={src} className={s.cover} style={style} data-loader-cover>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" decoding="async" />
            </span>
          );
        })}
      </div>
    </div>
  );
}

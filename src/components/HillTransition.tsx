"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, MOTION_OK } from "@/lib/gsap";
import s from "./HillTransition.module.css";

type Props = {
  /** "rise": a hill grows from the bottom of a light page until its core is the dark section below.
   *  "handback": the dark section sinks back to the top as an arch and hands over to a light page. */
  mode?: "rise" | "handback";
  /** Colour ramp, outer band → core. Ends should match the page and the dark section. */
  light?: string;
  mid?: string;
  dark?: string;
  /** How many bands. */
  bands?: number;
  /** Blur at the start and at the end, as a share of the screen height. */
  blur?: [number, number];
  /** Hill width at the start, as a share of the screen width. */
  startWidth?: number;
  /** How far the peak leans toward the cursor, as a share of the screen width. */
  lean?: number;
};

const hex = (c: string) => {
  const n = parseInt(c.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

export default function HillTransition({
  mode = "rise",
  light = "#ede9e1",
  mid = "#5a4a32",
  dark = "#141413",
  bands = 9,
  blur = [0.012, 0.045],
  startWidth = 0.18,
  lean = 0.08,
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const el = canvas.current!;
        const ctx = el.getContext("2d")!;
        const L = hex(light), M = hex(mid), D = hex(dark);
        // Outer band is the page, core is the dark section, mid tone sits two thirds of the way in.
        const ramp = Array.from({ length: bands }, (_, i) => {
          const t = i / (bands - 1);
          const c = t < 0.7 ? mix(L, M, t / 0.7) : mix(M, D, (t - 0.7) / 0.3);
          return `rgb(${c.join(",")})`;
        });
        const CORE = 0.62; // core band is 62% the size of the outer one

        let w = 0, h = 0, pad = 0, hMax = 0, wEnd = 0;
        let p = 0, leanX = 0, target = 0;
        const Q0 = 2, Q1 = 2.6;
        const bell = (u: number, q: number) => Math.exp(-Math.pow(Math.abs(u), q));

        const size = () => {
          const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
          w = window.innerWidth;
          h = window.innerHeight;
          pad = Math.ceil(h * blur[1] * 2); // room for the blur so the edges never go see-through
          el.width = Math.round((w + pad * 2) * dpr);
          el.height = Math.round((h + pad * 2) * dpr);
          el.style.width = `${w + pad * 2}px`;
          el.style.height = `${h + pad * 2}px`;
          el.style.left = el.style.top = `${-pad}px`;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          // Height is worked out per screen so the core reaches both sides at the same moment it fills the top.
          wEnd = w * 1.1;
          const edge = bell((w / 2 + w * lean) / (wEnd * CORE), Q1);
          hMax = (h + pad) * 1.12 / (CORE * edge);
        };

        const draw = () => {
          const e = mode === "rise" ? p : 1 - p;
          ctx.clearRect(0, 0, w + pad * 2, h + pad * 2);
          el.style.filter = `blur(${(h * (blur[0] + (blur[1] - blur[0]) * e)).toFixed(1)}px)`;
          if (e <= 0.001) return;
          const H = hMax * Math.pow(e, 2);
          const W = w * (startWidth + (1.1 - startWidth) * Math.pow(e, 1.6));
          const q = Q0 + (Q1 - Q0) * e;
          const cx = pad + w / 2 + leanX * (1 - e);
          const base = mode === "rise" ? pad + h : pad;
          const dir = mode === "rise" ? -1 : 1;
          const step = 6;
          for (let i = 0; i < bands; i++) {
            const k = 1 - (i / (bands - 1)) * (1 - CORE);
            ctx.beginPath();
            ctx.moveTo(0, base + dir * -pad);
            for (let x = 0; x <= w + pad * 2 + step; x += step) {
              const y = base + dir * H * k * bell((x - cx) / (W * k), q);
              ctx.lineTo(x, y);
            }
            ctx.lineTo(w + pad * 2, base + dir * -pad);
            ctx.closePath();
            ctx.fillStyle = ramp[i];
            ctx.fill();
          }
        };

        size();
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            p = self.progress;
            draw();
          },
          onRefresh: (self) => {
            p = self.progress;
            draw();
          },
        });

        const move = (ev: PointerEvent) => {
          target = (ev.clientX / w - 0.5) * 2 * w * lean;
        };
        const tick = () => {
          const next = leanX + (target - leanX) * 0.08;
          if (Math.abs(next - leanX) > 0.1) {
            leanX = next;
            draw();
          }
        };
        const resize = () => {
          size();
          draw();
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("resize", resize);
        gsap.ticker.add(tick);

        return () => {
          st.kill();
          window.removeEventListener("pointermove", move);
          window.removeEventListener("resize", resize);
          gsap.ticker.remove(tick);
        };
      });
    },
    { scope: root }
  );

  return (
    <div ref={root} className={`${s.root} ${mode === "rise" ? s.rise : s.handback}`} aria-hidden>
      <div className={s.stage}>
        <canvas ref={canvas} className={s.canvas} />
      </div>
    </div>
  );
}

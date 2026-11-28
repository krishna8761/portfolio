import s from "./Loader.module.css";
import { SIGNATURE } from "./signature";

// Pen timing: strokes are written one after another at an even speed, with a short lift between them.
const START = 0.25; // s
const WRITE = 1.75; // s for the whole signature, excluding lifts
const LIFT = 0.07; // s between strokes
const total = SIGNATURE.strokes.reduce((a, st) => a + st.len, 0);
let at = START;
const timed = SIGNATURE.strokes.map((st) => {
  const dur = (st.len / total) * WRITE;
  const t = { ...st, delay: at, dur };
  at += dur + LIFT;
  return t;
});

/**
 * First-load intro: the founder's signature writes itself, then the panel lifts away.
 * Pure CSS, so it plays before hydration and exits on its own even if JS fails.
 * Skipped for reduced motion and in-site arrivals (html.no-intro, set in <head>).
 */
export default function Loader() {
  return (
    <div className={s.loader} aria-hidden>
      <div className={s.inner}>
        <svg className={s.sig} viewBox={SIGNATURE.viewBox} fill="none">
          {timed.map((st, i) => (
            <path
              key={i}
              d={st.d}
              pathLength={1}
              strokeWidth={SIGNATURE.width}
              style={{ animationDelay: `${st.delay.toFixed(3)}s`, animationDuration: `${st.dur.toFixed(3)}s` }}
            />
          ))}
        </svg>
        <p className={`${s.name} t-meta`}>Monark Studio</p>
      </div>
    </div>
  );
}

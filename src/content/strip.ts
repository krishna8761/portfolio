import type { StripItem } from "@/components/PhotoStrip";

// Shared by the hero strip and the first-load intro, which flies these same photos into place.
// Mood images only. They are labelled as mood, never as projects.
export const strip: StripItem[] = [
  { src: "/mood/mood-attention.jpg", alt: "Woman in hair rollers reading a newspaper as a match is lit", caption: "Attention", meta: "Mood", ratio: 3 / 4 },
  { src: "/mood/mood-craft.jpg", alt: "A single white tulip against black, with quotation typography", caption: "Craft", meta: "Mood", ratio: 4 / 5 },
  { src: "/mood/mood-strategy.jpg", alt: "Chess king in hard black-and-white light", caption: "Strategy", meta: "Mood", ratio: 9 / 13 },
  { src: "/mood/mood-trust.jpg", alt: "Halftone hand shaking a wireframe hand", caption: "Trust", meta: "Mood", ratio: 4 / 5 },
  { src: "/mood/mood-vision.jpg", alt: "Woman in a steel chair reading a newspaper headlined Think Bigger", caption: "Vision", meta: "Mood", ratio: 1 },
  { src: "/mood/mood-focus.jpg", alt: "Grainy portrait of a man in sunglasses, half in shadow", caption: "Focus", meta: "Mood", ratio: 9 / 14 },
  { src: "/mood/mood-detail.jpg", alt: "White flower with folded silk-like petals on black", caption: "Detail", meta: "Mood", ratio: 4 / 5 },
  { src: "/mood/mood-ambition.jpg", alt: "Woman in money hair rollers holding champagne", caption: "Ambition", meta: "Mood", ratio: 3 / 4 },
];

import type { FC } from "react";

export type ProcessRailStep = { num?: string; title: string; text: string; image?: string; alt?: string };

declare const ProcessRail: FC<{
  className?: string;
  steps?: ProcessRailStep[];
  scrub?: number;
  beadSize?: number;
  sticky?: boolean;
  stagger?: number;
  disable?: string;
}>;
export default ProcessRail;

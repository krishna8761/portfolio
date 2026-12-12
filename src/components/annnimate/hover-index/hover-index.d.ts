import type { FC } from "react";
export type HoverProject = { name: string; image: string; alt: string; href?: string };
declare const HoverIndex: FC<{ className?: string; range?: number; dim?: number; follow?: number; projects?: HoverProject[]; label?: string }>;
export default HoverIndex;

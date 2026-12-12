import type { FC, ReactNode, RefObject } from "react";
type ItemApi = {
  toggle: () => void;
  isOpen: boolean;
  contentRef: RefObject<HTMLDivElement>;
  iconRef: RefObject<SVGSVGElement>;
  verticalBarRef: RefObject<SVGPathElement>;
};
type Common = {
  duration?: number;
  ease?: string;
  iconMode?: string;
  iconRotation?: number;
};
type ItemProps = Common & {
  defaultOpen?: boolean;
  enableStagger?: boolean;
  staggerDuration?: number;
  staggerDelay?: number;
  staggerEase?: string;
  staggerYPercent?: number;
  staggerStartDelay?: number;
  children: (api: ItemApi) => ReactNode;
};
declare const Accordion: FC<Common & { className?: string; allowMultiple?: boolean; children?: ReactNode }> & { Item: FC<ItemProps> };
export default Accordion;

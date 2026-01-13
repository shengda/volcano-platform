export type TooltipPosition = (typeof TOOLTIP_POSITIONS)[number];
export const TOOLTIP_POSITIONS = [
  "top",
  "bottom",
  "left",
  "right",
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
] as const;

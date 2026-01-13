export type BadgeSize = (typeof BADGE_SIZES)[number];
export const BADGE_SIZES = ["sm", "lg"] as const;

export type BadgeRounding = (typeof BADGE_ROUNDINGS)[number];
export const BADGE_ROUNDINGS = ["square", "rounded"] as const;

export type BadgeTheme = (typeof BADGE_THEMES)[number];
export const BADGE_THEMES = [
  "neutral",
  "success",
  "information",
  "warning",
  "danger",
  "violet",
] as const;

export type ButtonSize = (typeof BUTTON_SIZES)[number];
export const BUTTON_SIZES = ["xs", "sm", "base", "lg", "icon"] as const;

export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];
export const BUTTON_VARIANTS = [
  "filled",
  "filledNoBorder",
  "pill",
  "pillNoBorder",
  "outlined",
  "outlinedNoBorder",
  "link",
  "linkNoBorder",
] as const;

export type ButtonTheme = (typeof BUTTON_THEMES)[number];
export const BUTTON_THEMES = ["primary", "danger"] as const;

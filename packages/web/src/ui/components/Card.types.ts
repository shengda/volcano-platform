export const CARD_VARIANTS = ["outlined", "borderless"] as const;
export type CardVariant = (typeof CARD_VARIANTS)[number];

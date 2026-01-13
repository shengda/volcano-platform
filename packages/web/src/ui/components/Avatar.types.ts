export type AvatarSize = (typeof AVATAR_SIZES)[number];
export const AVATAR_SIZES = ["xs", "sm", "md", "lg", "xl", "2xl"] as const;

export type AvatarType = (typeof AVATAR_TYPE)[number];
export const AVATAR_TYPE = [
  "user",
  "asset",
  "safe",
  "external-wallet",
  "wallet-group",
] as const;

import { BadgeRounding, BadgeSize, BadgeTheme } from "./Badge.types";
import { XMarkIcon } from "@heroicons/react/24/solid";
import { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

/**
 * Renders a small string, with or without an icon, in a colored box.
 */
export function Badge({
  label,
  RenderIcon,
  rounding = "square",
  size = "sm",
  theme = "neutral",
  onDismiss,
  className,
}: Readonly<{
  label: string;
  RenderIcon?: (
    props: Readonly<{ width: number; height: number; className: string }>,
  ) => ReactNode;
  rounding?: keyof typeof ROUNDING_CLASS_NAMES;
  size?: keyof typeof SIZE_CLASS_NAMES;
  theme?: keyof typeof THEME_CLASS_NAMES;
  onDismiss?: () => void;
  className?: string;
}>): JSX.Element {
  const iconSize = size === "sm" ? 16 : 20;
  return (
    <span
      className={twMerge(
        "flex max-w-fit items-center gap-3xs px-xs py-3xs",
        ROUNDING_CLASS_NAMES[rounding],
        SIZE_CLASS_NAMES[size],
        THEME_CLASS_NAMES[theme],
        className,
      )}
    >
      {RenderIcon !== undefined && (
        <RenderIcon
          className={THEME_CLASS_NAMES[theme]}
          width={iconSize}
          height={iconSize}
        />
      )}
      <p className="overflow-hidden text-ellipsis whitespace-nowrap">{label}</p>
      {onDismiss !== undefined && (
        <XMarkIcon
          className="cursor-pointer rounded-full hover:bg-black hover:bg-opacity-20 active:bg-opacity-40"
          width={iconSize}
          height={iconSize}
          onClick={() => {
            onDismiss();
          }}
        />
      )}
    </span>
  );
}

const ROUNDING_CLASS_NAMES = {
  square: "rounded-md",
  rounded: "rounded-2xl",
} as const satisfies Record<BadgeRounding, string>;

const SIZE_CLASS_NAMES = {
  sm: "text-xs",
  lg: "text-sm",
} as const satisfies Record<BadgeSize, string>;

const THEME_CLASS_NAMES = {
  neutral: "text-body bg-secondary",
  success: "text-success bg-success",
  information: "text-information bg-information",
  warning: "text-warning bg-warning",
  danger: "text-error bg-error",
  violet: "text-highlight bg-alert-highlight",
} as const satisfies Record<BadgeTheme, string>;

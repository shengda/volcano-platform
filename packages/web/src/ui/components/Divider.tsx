import { DividerVariant } from "./Divider.types";
import { twMerge } from "tailwind-merge";

export const Divider = ({
  variant = "horizontal",
  className,
}: Readonly<{ variant?: DividerVariant; className?: string }>) => {
  return (
    <div
      className={twMerge("bg-divider", VARIANT_CLASS_NAMES[variant], className)}
    />
  );
};

const VARIANT_CLASS_NAMES = {
  horizontal: "h-px w-full",
  verticalS: "w-px h-[14px]",
  vertical: "w-px h-[28px]",
} as const satisfies Record<DividerVariant, string>;

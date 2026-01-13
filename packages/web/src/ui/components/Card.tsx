import { CardVariant } from "./Card.types";
import React from "react";
import { twMerge } from "tailwind-merge";

export const Card = ({
  children,
  className,
  onClick,
  variant = "borderless",
  active,
}: Readonly<{
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: "borderless" | "outlined";
  active?: boolean;
}>) => {
  return (
    <div
      className={twMerge(
        "rounded-lg border border-solid bg-primary p-4",
        VARIANTS_CLASS_NAMES[variant],
        active && "border-information bg-alert-information",
        className,
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

const VARIANTS_CLASS_NAMES = {
  borderless: "border-transparent",
  outlined: "border-primary",
} as const satisfies Record<CardVariant, string>;

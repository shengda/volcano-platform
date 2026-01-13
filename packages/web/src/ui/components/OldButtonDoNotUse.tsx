import React, { FC } from "react";
import { BounceLoader } from "react-spinners";
import { tv } from "tailwind-variants";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  color?: "primary" | "error" | "white";
  size?: "sm" | "md" | "lg";
  variant?: "text" | "contained" | "outlined";
  fullWidth?: boolean;
}

const button = tv({
  base: "text-white font-[500] py-1 px-4 rounded-md active:opacity-80 flex items-center justify-center",
  variants: {
    color: {
      primary: "bg-blue-500 hover:bg-blue-600",
      error: "bg-gradient-to-r from-red-500 from-80% to-red-400",
      white: "bg-white text-blue-500",
    },
    variant: {
      text: "bg-[none] text-gray-800 hover:bg-[none] font-[400]",
      contained: "bg-blue-500 hover:bg-blue-600",
      outlined:
        "bg-[transparent] border border-[#DDECFF] text-[#0083F9] hover:bg-gray-50 shadow",
    },
    size: {
      sm: "py-1 px-3 text-xs",
      md: "py-2 px-4 text-sm",
      lg: "py-3 px-6 text-md",
    },
    fullWidth: {
      true: "w-full",
    },
    disabled: {
      true: "opacity-50 bg-gray-500 pointer-events-none",
    },
  },
});

/**
 * @deprecated
 * @see Button
 */
export const OldButtonDoNotUse: FC<ButtonProps> = ({
  children,
  onClick,
  type = "button",
  disabled,
  className,
  fullWidth,
  variant = "contained",
  color = "primary",
  size = "md",
  loading,
}) => {
  const classNames = button({
    color: color,
    size,
    fullWidth,
    disabled: disabled || loading,
    className,
    variant,
  });

  return (
    <button
      onClick={onClick}
      type={type}
      className={classNames}
      disabled={disabled || loading}
    >
      {loading && <BounceLoader size="10px" color="white" className="mr-2" />}
      {children}
    </button>
  );
};

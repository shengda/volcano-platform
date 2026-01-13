import { ButtonSize, ButtonVariant } from "./Button.types";
import { BounceLoader } from "react-spinners";
import { twMerge } from "tailwind-merge";

export const Button = ({
  variant = "filled",
  size = "base",
  disabled,
  loading,
  className,
  children,
  LeftIcon,
  RightIcon,
  type = "button",
  ...rest
}: Readonly<
  React.ButtonHTMLAttributes<HTMLButtonElement> &
    Readonly<{
      /** Variant of the button. */
      variant?: ButtonVariant;
      /** Size of the button. */
      size?: ButtonSize;
      /** Whether the button is loading. */
      loading?: boolean;
      /** Icon to render on the left of the button text. */
      LeftIcon?: React.ReactNode;
      /** Icon to render on the right of the button text. */
      RightIcon?: React.ReactNode;
    }>
>) => {
  return (
    <button
      className={twMerge(
        "flex h-max w-max cursor-pointer items-center justify-center gap-2 font-semibold disabled:cursor-default",
        SIZES_CLASS_NAMES[size],
        VARIANTS_CLASS_NAMES[variant],
        className,
      )}
      disabled={disabled || loading}
      type={type}
      {...rest}
    >
      {loading && <BounceLoader size="10px" color="#f2f2f2" />}
      {LeftIcon}
      {children}
      {RightIcon}
    </button>
  );
};

const SIZES_CLASS_NAMES = {
  xs: "px-xs py-2xs text-xs leading-none",
  sm: "px-xs py-2xs text-sm leading-none",
  base: "px-lg py-xs text-sm",
  lg: "px-lg py-sm text-base",
  icon: "py-2xs px-2xs",
} as const satisfies Record<ButtonSize, string>;

const VARIANTS_CLASS_NAMES = {
  filled:
    "bg-action-primary border border-action-primary hover:bg-action-primary-hover text-on-action rounded-md disabled:bg-action-disabled focus:ring-2 focus:ring-focus",
  filledNoBorder:
    "bg-action-primary hover:bg-action-primary-hover text-on-action rounded-md disabled:bg-action-disabled focus:ring-2 focus:ring-focus",

  pill: "bg-action-primary hover:bg-action-primary-hover text-on-action rounded-full disabled:bg-action-disabled focus:ring-2 focus:ring-focus",
  pillNoBorder:
    "bg-action-primary hover:bg-action-primary-hover text-on-action rounded-full disabled:bg-action-disabled focus:ring-2 focus:ring-focus",

  outlined:
    "border border-action text-body rounded-md disabled:border-action-disabled focus:ring-2 focus:ring-focus disabled:text-action-tertiary-disabled",
  outlinedNoBorder:
    "text-body rounded-md disabled:text-action-tertiary-disabled",

  link: "text-action-primary rounded-md bg-action-secondary hover:bg-action-secondary-hover focus:ring-2 focus:ring-focus disabled:text-action-primary-disabled disabled:bg-action-secondary",
  linkNoBorder:
    "text-action-primary rounded-md bg-action-secondary hover:bg-action-secondary-hover focus:ring-2 focus:ring-focus disabled:text-action-primary-disabled disabled:bg-action-secondary",
} as const satisfies Record<ButtonVariant, string>;

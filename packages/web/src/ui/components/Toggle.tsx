import { ToggleVariant } from "./Toggle.types";
import { CheckIcon, XMarkIcon } from "@heroicons/react/16/solid";
import { twMerge } from "tailwind-merge";
import { tv } from "tailwind-variants";

type Props = {
  /** Variant of the Toggle. */
  variant?: ToggleVariant;
  classes?: {
    /** Root container classes */
    root?: string;
    /** Thumb classes */
    thumb?: string;
  };
  /** Handle value change */
  onChange: (value: boolean) => void;
  /** Value of toggle */
  value: boolean;
};

const toggleVariants = tv({
  base: "w-full relative rounded-full bg-tab p-0.5 focus:ring-offset-2 focus:ring-2 focus:ring-focus",
  variants: {
    variant: {
      [ToggleVariant.SIMPLE]: "h-6 w-11",
      [ToggleVariant.SMALL]: "h-4 w-9 p-0",
      [ToggleVariant.WITH_ICON]: "h-6 w-11",
    },
  },
});

const thumbClassName =
  "absolute left-0.5 h-5 w-5 rounded-full bg-action-tertiary shadow flex items-center justify-center transition-left duration-500";

export const Toggle = ({
  variant = ToggleVariant.SIMPLE,
  classes,
  onChange,
  value,
}: Readonly<Props>) => {
  const rootClasses = toggleVariants({
    variant,
    className: twMerge(value && "bg-action-primary", classes?.root),
  });

  const thumbClasses = twMerge(
    thumbClassName,
    value && "!left-1/2",
    variant === ToggleVariant.SMALL &&
      "-top-0.5 left-0 border border-secondary",
    classes?.thumb,
  );

  const Icon = value ? (
    <CheckIcon className="h-3.5 w-3.5 text-action-primary" />
  ) : (
    <XMarkIcon className="h-3.5 w-3.5 fill-icon-disabled" />
  );

  const toggleValue = () => {
    onChange(!value);
  };

  return (
    <div tabIndex={1} onClick={toggleValue} className={rootClasses}>
      <div className={thumbClasses}>
        {variant === ToggleVariant.WITH_ICON && Icon}
      </div>
    </div>
  );
};

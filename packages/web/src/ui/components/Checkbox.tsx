import { CheckboxRounding, CheckboxSize } from "./Checkbox.types";
import { CheckIcon } from "@heroicons/react/16/solid";
import React, { FunctionComponent } from "react";
import { twMerge } from "tailwind-merge";

export const Checkbox: FunctionComponent<
  Readonly<{
    /** Value to handle checkbox status */
    readonly checked: boolean;
    /** Handle value change */
    readonly onChange?: (e?: React.ChangeEvent<HTMLInputElement>) => void;
    /** Label for checkbox */
    readonly label?: string;
    /** Classname for checkbox */
    readonly className?: string;
    /** Description for checkbox */
    readonly description?: string;
    /** Size of checkbox */
    readonly size?: CheckboxSize;
    /** Rounding of checkbox */
    readonly rounding?: CheckboxRounding;
  }> &
    React.HTMLAttributes<HTMLInputElement>
> = ({
  checked,
  onChange,
  label,
  className,
  description,
  rounding = "square",
  size = "lg",
  ...inputProps
}) => {
  return (
    <div className="flex items-center">
      <label className="inline-flex cursor-pointer justify-center">
        <input
          type="checkbox"
          className="sr-only"
          checked={checked}
          onChange={onChange}
          {...inputProps}
        />
        <span
          className={twMerge(
            "mr-2 flex items-center justify-center gap-2 rounded-md border bg-action-primary-hover focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-opacity-50",
            !checked && "border-neutral bg-primary",
            ROUNDING_CLASS_NAMES[rounding],
            SIZE_CLASS_NAMES[size],
            className,
          )}
          tabIndex={0}
        >
          {checked && <CheckIcon className="text-white" />}
        </span>
        <div className={TEXT_SIZE_CLASS_NAMES[size]}>
          <p className="font-medium text-headings">{label}</p>
          <p className="font-normal text-body">{description}</p>
        </div>
      </label>
    </div>
  );
};

const ROUNDING_CLASS_NAMES = {
  square: "rounded-md",
  rounded: "rounded-2xl",
} as const satisfies Record<CheckboxRounding, string>;

const TEXT_SIZE_CLASS_NAMES = {
  sm: "text-xs",
  lg: "text-sm",
} as const satisfies Record<CheckboxSize, string>;

const SIZE_CLASS_NAMES = {
  sm: "h-4 w-4",
  lg: "h-5 w-5",
} as const satisfies Record<CheckboxSize, string>;

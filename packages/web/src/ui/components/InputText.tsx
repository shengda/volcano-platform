import React, { useState } from "react";
import { twMerge } from "tailwind-merge";

export const InputText = ({
  value,
  leftIcon,
  rightIcon,
  error = false,
  placeholder,
  className,
  disabled,
  showLabel = true,
  errorText,
  ...rest
}: Readonly<
  React.InputHTMLAttributes<HTMLInputElement> &
    Readonly<{
      leftIcon?: React.ReactNode;
      rightIcon?: React.ReactNode;
      error?: boolean;
      placeholder?: string;
      showLabel?: boolean;
      errorText?: string;
    }>
>) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div
      className={twMerge(
        "relative flex w-full items-center justify-between rounded-md border bg-primary p-2 outline-none",
        getErrorClassNames(error, isFocused),
        disabled && "bg-disabled !ring-0",
        className,
      )}
    >
      <div className="w-full">
        {value !== undefined && String(value).length > 0 && showLabel && (
          <p
            className={twMerge(
              "text-2xs font-medium",
              ERROR_TEXT_CLASS_NAMES[String(error)],
            )}
          >
            {placeholder}
          </p>
        )}
        <div className="flex items-center gap-2">
          {leftIcon}
          <input
            className="h-full w-full border-none bg-transparent text-sm text-gray-900 outline-none placeholder:text-muted disabled:placeholder:text-action-tertiary"
            value={value}
            placeholder={placeholder}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={disabled}
            {...rest}
          />
        </div>
      </div>
      {rightIcon}
      {errorText && error && (
        <p className="absolute right-5 top-3 text-xs font-medium text-error">
          {errorText}
        </p>
      )}
    </div>
  );
};

type BooleanToString = "true" | "false";

const getErrorClassNames = (error: boolean, isFocus: boolean) => {
  const errorClassName = error ? "border-error" : "border-primary";
  const focusClassName = isFocus ? "ring-input-focus ring-2" : "";
  const focusColor = isFocus
    ? error
      ? "ring-error"
      : "ring-input-focus"
    : undefined;

  return twMerge(errorClassName, focusClassName, focusColor);
};

const ERROR_TEXT_CLASS_NAMES = {
  true: "text-error",
  false: "text-muted",
} as const satisfies Record<BooleanToString, string>;

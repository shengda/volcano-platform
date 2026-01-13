import React, { useEffect, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";

type Props = React.TextareaHTMLAttributes<HTMLTextAreaElement> &
  Readonly<{
    error?: boolean;
    label?: string;
    errorText?: string;
    maxRows?: number;
  }>;

export const Textarea = ({
  value,
  error = false,
  label,
  className,
  disabled,
  errorText,
  maxRows = 15,
  ...rest
}: Props) => {
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Auto resize textarea
    textarea.addEventListener("input", (e) => {
      const el = e.target as HTMLTextAreaElement;
      const numLines = el.value.split("\n").length;
      el.rows = Math.min(numLines, maxRows);
    });

    return () => {
      textarea.removeEventListener("input", () => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textareaRef]);

  return (
    <div
      className={twMerge(
        "relative h-full w-full rounded-md border bg-primary p-xs outline-none",
        getErrorClassNames(error, isFocused),
        disabled && "bg-disabled !ring-0",
        className,
      )}
    >
      {label && (
        <p
          className={twMerge(
            "text-start text-xs font-bold",
            ERROR_TEXT_CLASS_NAMES[String(error)],
          )}
        >
          {label}
        </p>
      )}
      <div
        className={twMerge("size-full", label ? "max-h-[calc(100%-16px)]" : "")}
      >
        <textarea
          ref={textareaRef}
          className="size-full max-h-full min-h-full min-w-full max-w-full overflow-auto border-none bg-transparent text-sm text-gray-900 outline-none placeholder:text-muted disabled:placeholder:text-action-tertiary"
          value={value}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          {...rest}
        />
      </div>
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

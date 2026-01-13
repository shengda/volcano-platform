import { cn } from "../../lib/utils";
import * as React from "react";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  suffix?: React.ReactNode;
  icon?: React.ReactNode;
  errorMessage?: string;
}
export interface InputWithLabelProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  errorMessage?: string;
  suffix?: React.ReactNode;
  icon?: React.ReactNode;
  label: string;
  disabled?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, icon, errorMessage, suffix, ...props }, ref) => {
    const suffixRef = React.useRef<HTMLDivElement>(null);
    const [suffixWidth, setSuffixWidth] = React.useState<number>(0);
    React.useEffect(() => {
      if (suffixRef.current) {
        setSuffixWidth(suffixRef.current.clientWidth);
      }
    }, [suffixRef]);
    const [iconRef, setIconRef] = React.useState<HTMLDivElement | null>(null);

    return (
      <div className="relative w-full">
        {!!icon && (
          <div
            className="absolute left-0 top-0 flex h-full items-center justify-start pl-3 pr-1 text-sm text-muted"
            ref={(ref) => setIconRef(ref)}
          >
            {icon}
          </div>
        )}
        <input
          type={type}
          className={cn(
            "border-input placeholder:text-muted-foreground focus-visible:ring-ring flex h-12 w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
          style={{
            paddingRight: suffixWidth || undefined,
            paddingLeft: iconRef?.clientWidth || undefined,
          }}
          ref={ref}
          {...props}
        />
        {!!suffix && (
          <div
            className="absolute right-0 top-0 flex h-full items-center justify-end px-3 text-sm text-muted"
            ref={suffixRef}
          >
            {suffix}
          </div>
        )}
        {errorMessage && (
          <p className="w-full text-end text-sm text-error">{errorMessage}</p>
        )}
      </div>
    );
  },
);
Input.displayName = "Input";

const InputWithLabel = React.forwardRef<HTMLInputElement, InputWithLabelProps>(
  (
    { className, errorMessage, type, icon, suffix, label, disabled, ...props },
    ref,
  ) => {
    const suffixRef = React.useRef<HTMLDivElement>(null);
    const [suffixWidth, setSuffixWidth] = React.useState<number>(0);
    React.useEffect(() => {
      if (suffixRef.current) {
        setSuffixWidth(suffixRef.current.clientWidth);
      }
    }, [suffixRef]);
    const [iconRef, setIconRef] = React.useState<HTMLDivElement | null>(null);

    return (
      <div className="relative w-full">
        {!!icon && (
          <div
            className="absolute left-0 top-0 flex h-full items-center justify-start pl-3 pr-1 text-sm text-muted"
            ref={(ref) => setIconRef(ref)}
          >
            {icon}
          </div>
        )}
        <div
          className={cn(
            "border-input placeholder:text-muted-foreground focus-visible:ring-ring flex flex-col rounded-md border bg-background px-3 py-1 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
            disabled &&
              "!cursor-not-allowed !border-neutral-200 !bg-neutral-50",
            className,
          )}
          style={{
            paddingRight: suffixWidth || undefined,
            paddingLeft: iconRef?.clientWidth || undefined,
          }}
        >
          <span className="block text-left text-xs text-gray-400">{label}</span>
          <div
            className={cn(
              "flex flex-row items-center gap-1",
              !label && "min-h-[38px]",
            )}
          >
            <input
              type={type}
              ref={ref}
              {...props}
              className={
                "focus-visible:ring-ring w-full rounded-md file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              }
              disabled={disabled}
            />
            {!!suffix && <p className="px-0 text-sm text-muted">{suffix}</p>}
          </div>
        </div>
        {errorMessage && (
          <p className="w-full text-end text-sm text-error">{errorMessage}</p>
        )}
      </div>
    );
  },
);
Input.displayName = "InputWithLabel";

export { Input, InputWithLabel };

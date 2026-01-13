import { ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { tv } from "tailwind-variants";

type Props = {
  label?: string | ReactNode;
  placeholder?: string;
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  type?: React.HTMLInputTypeAttribute | undefined;
  className?: string;
  id?: string;
  required?: boolean;
  isError?: boolean;
  onBlur?: () => void;
  disabled?: boolean;
  onFocus?: () => void;
  inputClassname?: string;
  fullWidth?: boolean;
};

const inputTextContainer = tv({
  base: "flex flex-col",
  variants: {
    fullWidth: {
      true: "w-full",
    },
  },
});
const inputText = tv({
  base: "text-black rounded-xl border border-solid p-3  text-[14px] outline-gray-200 placeholder:font-[400] placeholder:text-gray-500",
  variants: {
    fullWidth: {
      true: "w-full",
    },
    disabled: {
      true: "bg-gray-50",
    },
    error: {
      true: "border-red-500 outline-red-200",
    },
  },
});

/**
 * @deprecated
 *
 * This component is deprecated. Use `InputText` instead.
 */
export const OldInputTextDoNotUse = (props: Props) => {
  const {
    label,
    placeholder,
    value,
    onChange,
    type,
    className,
    id,
    required,
    isError,
    onBlur,
    disabled,
    onFocus,
    inputClassname,
    fullWidth,
  } = props;
  const classNames = inputText({
    className: inputClassname,
    disabled,
    error: isError,
    fullWidth,
  });

  const containerClassNames = inputTextContainer({ className, fullWidth });

  return (
    <div className={containerClassNames}>
      {label && (
        <label
          className={twMerge(
            "mb-2 text-[13px] font-[500]",
            isError ? "text-red-500" : "text-gray-700",
          )}
        >
          {label}
        </label>
      )}
      <input
        placeholder={placeholder ?? ""}
        value={value}
        onChange={onChange}
        type={type}
        id={id}
        required={required}
        onBlur={onBlur}
        onFocus={onFocus}
        disabled={disabled}
        className={classNames}
      />
    </div>
  );
};

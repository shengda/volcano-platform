import { ChevronDownIcon } from "@heroicons/react/24/solid";
import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { BounceLoader } from "react-spinners";
import { twMerge } from "tailwind-merge";

export type OldSelectInputDoNotUseOptionsProp = {
  value: string;
  label: string | React.ReactNode;
  selectedValueDisplay?: string | React.ReactNode;
  disabled?: boolean;
}[];
export type OldSelectInputDoNotUseProps = {
  value?: string;
  label?: string | ReactNode;
  className?: string;
  placeholder?: string | ReactNode;
  options?: OldSelectInputDoNotUseOptionsProp;
  onChange?: (val: string) => void;
  isDisabled?: boolean;
  optionClassName?: string;
  selectClassName?: string;
  fullWidth?: boolean;
  isLoading?: boolean;
  chevronClassName?: string;
  listClassName?: string;
};

function assertIsNode(e: EventTarget | null): asserts e is Node {
  if (!e || !("nodeType" in e)) {
    throw new Error(`Node expected`);
  }
}

/**
 * @deprecated Use `SelectInput` instead
 */
export const OldSelectInputDoNotUse = ({
  value,
  label,
  className,
  options,
  onChange,
  isDisabled: disabled,
  placeholder,
  optionClassName,
  selectClassName,
  fullWidth,
  isLoading,
  chevronClassName,
  listClassName,
}: OldSelectInputDoNotUseProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const handleOpen = () => {
    !isDisabled && setIsOpen(!isOpen);
  };

  useEffect(() => {
    function handleClickOutside(ev: MouseEvent) {
      assertIsNode(ev.target);
      if (ref.current && !ref.current.contains(ev.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [ref]);

  const handleChange = (e: React.MouseEvent<HTMLLIElement, MouseEvent>) => {
    onChange && onChange(e.currentTarget.id);
    handleOpen();
  };

  const valueSelected = useMemo(() => {
    const selectedOption = options?.find((opt) => opt.value === value);
    return selectedOption?.selectedValueDisplay
      ? selectedOption?.selectedValueDisplay
      : selectedOption?.label || "";
  }, [value, options]);

  const isDisabled = disabled || isLoading;
  return (
    <div
      className={twMerge(
        "relative flex select-none flex-col bg-white",
        fullWidth && "w-full",
        className,
      )}
      ref={ref}
    >
      {label && (
        <label className="mb-2 text-[13px] font-[500] text-gray-700">
          {label}
        </label>
      )}
      <div className={twMerge("h-full", fullWidth && "w-full")}>
        <div
          onClick={handleOpen}
          className={twMerge(
            "flex h-full items-center justify-between rounded-xl border border-solid border-gray-200 p-3 text-[14px] text-gray-800 outline-gray-300",
            selectClassName,
            isDisabled && "bg-gray-50",
            fullWidth && "w-full",
          )}
          data-testid="dropdown-toggle-button"
        >
          {valueSelected ? (
            <div className="w-full">{valueSelected}</div>
          ) : (
            <div className="flex items-center gap-2">
              {isLoading && (
                <BounceLoader size="10px" color="#0083F9" className="mr-2" />
              )}
              {typeof placeholder === "string" ? (
                <p className="text-gray-600">{placeholder}</p>
              ) : (
                placeholder
              )}
            </div>
          )}

          <ChevronDownIcon className={twMerge("h-5 w-5", chevronClassName)} />
        </div>
        {isOpen && !isDisabled && options && options.length !== 0 && (
          <ul
            className={twMerge(
              "absolute z-10 mt-1 max-h-[300px] w-full list-none overflow-y-scroll rounded-xl border border-solid border-gray-200 bg-white p-2",
              listClassName,
            )}
          >
            {options?.map((opt) => (
              <li
                key={opt.value}
                value={opt.value}
                onClick={opt.disabled ? () => {} : handleChange}
                id={opt.value}
                className={twMerge(
                  "mb-1 cursor-pointer rounded-xl border border-b-[1px] border-gray-200 p-2 text-[14px] font-[400] text-gray-800 hover:bg-gray-100",
                  opt.disabled && "cursor-not-allowed bg-gray-100",
                  optionClassName,
                )}
              >
                {opt.label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

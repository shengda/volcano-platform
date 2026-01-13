import {
  ERROR_CLASS_NAMES,
  ERROR_TEXT_CLASS_NAMES,
} from "../../utils/constants.ts";
import { Checkbox } from "./Checkbox";
import {
  CheckIcon,
  ChevronDownIcon,
  XMarkIcon,
} from "@heroicons/react/24/solid";
import {
  Dispatch,
  ReactNode,
  SetStateAction,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { DotLoader } from "react-spinners";
import { twMerge } from "tailwind-merge";

//
// #region SelectWrapper
//

export const SelectWrapper = ({
  children,
  isOpen,
  setIsOpen,
  error,
  className,
  disabled,
  isLoading,
}: Readonly<{
  children?: ReactNode;
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  error: boolean;
  className?: string;
  disabled?: boolean;
  isLoading?: boolean;
}>) => {
  const toggleDropdown = useCallback(() => {
    setIsOpen(!isOpen);
  }, [isOpen, setIsOpen]);

  return (
    <button
      disabled={disabled || isLoading}
      className={twMerge(
        "relative w-full rounded-md border border-primary bg-primary p-xs outline-none",
        ERROR_CLASS_NAMES[String(Boolean(error))],
        (isLoading || disabled) && "!bg-disabled focus:ring-0",
        className,
      )}
      onClick={toggleDropdown}
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      type="button"
    >
      <div className="flex items-center justify-between space-x-1.5 text-sm text-body">
        {isLoading && <DotLoader size={16} color="#a3a3a3" />}
        {children}
        <ChevronDownIcon
          className={twMerge(
            "h-5 w-5 fill-icon-primary/50",
            (isLoading || disabled) && "fill-icon-disabled",
          )}
        />
      </div>
    </button>
  );
};

//
// #endregion SelectWrapper
// #region SelectItem
//

const SelectItem = ({
  option,
  onClick,
  showCheckbox,
  isSelected,
  showCheckForSelected,
}: Readonly<{
  option: {
    readonly label: string | ReactNode;
    readonly value: string;
    readonly disabled?: boolean;
  };
  isSelected?: boolean;
  showCheckbox?: boolean;
  onClick: (value: string) => void;
  showCheckForSelected?: boolean;
}>) => {
  const handleClick = useCallback(() => {
    if (!option.disabled) {
      onClick(option.value);
    }
  }, [onClick, option]);

  return (
    <li
      onClick={handleClick}
      className={twMerge(
        "flex w-full cursor-pointer items-center justify-between p-xs text-sm text-body hover:bg-action-tertiary-hover hover:text-action-tertiary",
        option.disabled && "text-disabled cursor-not-allowed bg-disabled",
      )}
      role="option"
    >
      <div className="flex w-full items-center gap-2">
        {showCheckbox && (
          <Checkbox checked={Boolean(isSelected)} onChange={handleClick} />
        )}
        {option.label}
      </div>
      {isSelected && showCheckForSelected && (
        <CheckIcon className="h-4 w-4 fill-icon-brand" />
      )}
    </li>
  );
};

//
// #endregion SelectItem
// #region MultiSelect
//

const MultiSelect = ({
  value,
  selectWrapper,
  onChange,
  error,
  options,
  renderChip,
  placeholder,
  isOpen,
  showLabel,
}: Readonly<{
  value: string[] | undefined;
  onChange?: (value: string[]) => void | undefined;
  selectWrapper(children: ReactNode): JSX.Element;
  error: boolean;
  options?: SelectInputProps["options"];
  renderChip?: SelectInputProps["renderChip"];
  placeholder?: string;
  isOpen: boolean;
  showLabel?: boolean;
}>) => {
  const selectedOption = useMemo(() => {
    if (value === undefined) return undefined;

    return options?.filter((option) => value.includes(option.value));
  }, [options, value]);

  const isOptionSelected = useMemo(() => {
    if (!selectedOption) return false;

    return selectedOption.length > 0;
  }, [selectedOption]);

  const handleOptionClick = useCallback(
    (option: string) => {
      if (value?.includes(option)) {
        return onChange?.(value.filter((v) => v !== option));
      }
      return onChange?.([...(value ?? []), option]);
    },
    [value, onChange],
  );

  return (
    <>
      {selectWrapper(
        <div className="relative text-start">
          {showLabel && (
            <p
              className={twMerge(
                "mb-1 text-start text-2xs font-normal",
                ERROR_TEXT_CLASS_NAMES[String(Boolean(error))],
              )}
            >
              {placeholder}
            </p>
          )}
          {selectedOption && (
            <div
              className={twMerge(
                "flex flex-wrap items-center gap-1",
                !isOptionSelected && "py-0.5",
              )}
            >
              {selectedOption.map((o) =>
                renderChip ? (
                  renderChip(o.value, () => handleOptionClick(o.value))
                ) : (
                  <div className="flex items-center gap-2 rounded-md bg-secondary px-xs py-3xs">
                    <p className="text-xs font-medium text-body">{o.label} </p>
                    <button onClick={() => handleOptionClick(o.value)}>
                      <XMarkIcon className="h-3 w-3 fill-icon-tertiary" />
                    </button>
                  </div>
                ),
              )}
              {selectedOption.length === 0 && (
                <p className="text-muted">{placeholder}</p>
              )}
            </div>
          )}

          {!selectedOption && (
            <p className={ERROR_TEXT_CLASS_NAMES[String(Boolean(error))]}>
              {placeholder}
            </p>
          )}
        </div>,
      )}
      {isOpen && (
        <ul className="absolute z-20 mt-2 w-full rounded-md bg-primary shadow-lg">
          {options?.map((option) => (
            <SelectItem
              onClick={handleOptionClick}
              option={option}
              key={option.value}
              showCheckbox
              isSelected={value?.includes(option.value)}
            />
          ))}
        </ul>
      )}
    </>
  );
};

//
// #endregion MultiSelect
// #region SingleSelect
//

const SingleSelect = ({
  value,
  selectWrapper,
  onChange,
  error,
  options,
  placeholder,
  noResultPlaceholder = "No result found",
  isOpen,
  showLabel,
  onClose,
  renderSelectedOption,
  disabled,
  showCheckForSelected,
  renderCustomList,
}: Readonly<{
  value: string | undefined;
  selectWrapper(children: ReactNode): JSX.Element;
  onChange?: (value: string) => void | undefined;
  error: boolean;
  options?: SelectInputProps["options"];
  placeholder?: string;
  noResultPlaceholder?: React.ReactNode;
  isOpen: boolean;
  showLabel?: boolean;
  onClose: () => void;
  renderSelectedOption?: (val: string) => ReactNode;
  renderCustomList?: SelectInputProps["renderCustomList"];
  disabled?: boolean;
  showCheckForSelected?: boolean;
}>) => {
  const handleOptionClick = useCallback(
    (option: string) => {
      onChange?.(option);
      onClose();
    },
    [onChange, onClose],
  );

  const selectedOption = useMemo(() => {
    if (value === undefined) return undefined;

    return options?.find((option) => option.value === value);
  }, [options, value]);

  return (
    <>
      {selectWrapper(
        <div
          className={twMerge(
            "relative w-full text-start",
            disabled && "text-action-tertiary-disabled",
          )}
        >
          {renderSelectedOption && value ? (
            renderSelectedOption(value)
          ) : (
            <>
              {showLabel && selectedOption && (
                <p
                  className={twMerge(
                    "text-start text-2xs font-normal",
                    ERROR_TEXT_CLASS_NAMES[String(Boolean(error))],
                  )}
                >
                  {placeholder}
                </p>
              )}
              <span
                className={twMerge(
                  "text-sm font-medium text-body",
                  !selectedOption && showLabel && "py-0.5",
                )}
              >
                {selectedOption && selectedOption.label}
              </span>

              {!selectedOption && (
                <p className={ERROR_TEXT_CLASS_NAMES[String(Boolean(error))]}>
                  {placeholder}
                </p>
              )}
            </>
          )}
        </div>,
      )}
      {isOpen &&
        (options && options.length > 0 ? (
          <ul className="absolute z-20 mt-2 w-full rounded-md bg-primary shadow-lg">
            {
              // Custom list for rendering custom options
              renderCustomList
                ? renderCustomList(options, handleOptionClick)
                : options?.map((option) => (
                    <SelectItem
                      onClick={handleOptionClick}
                      option={option}
                      key={option.value}
                      isSelected={value === option.value}
                      showCheckForSelected={showCheckForSelected}
                    />
                  ))
            }
          </ul>
        ) : (
          <div className="absolute z-20 mt-2 w-full rounded-md bg-primary p-5 shadow-lg">
            {typeof noResultPlaceholder === "string" ? (
              <p className="text-center text-sm">{noResultPlaceholder}</p>
            ) : (
              noResultPlaceholder
            )}
          </div>
        ))}
    </>
  );
};

//
// #endregion SingleSelect
// #region SelectInput
//

type BaseProps = Readonly<{
  options?: ReadonlyArray<{
    label: string | ReactNode;
    value: string;
    disabled?: boolean;
  }>;
  placeholder?: string;
  error?: boolean;
  className?: string;
  containerClasses?: string;
  required?: boolean;
  showLabel?: boolean;
  renderSelectedOption?: (val: string) => ReactNode;
  disabled?: boolean;
  renderChip?: (val: string, onRemove: () => void) => ReactNode;
  showCheckForSelected?: boolean;
  renderCustomList?: (
    options: SelectInputProps["options"],
    handleOptionClick: (v: string) => void,
  ) => ReactNode;
  isLoading?: boolean;
}>;

// TODO: remove these 2 that arent even used in the actual components and hence dont represent the actual props
type SingleSelectProps = BaseProps & {
  multiple?: false;
  value?: string;
  onChange?: (value: string) => void;
  renderSelectedOption?: (val: string) => ReactNode;
  renderChip?: undefined;
  noResultPlaceholder?: ReactNode;
};

type MultiSelectProps = BaseProps & {
  multiple: true;
  value?: string[];
  renderSelectedOption?: undefined;
  onChange?: (value: string[]) => void;
  renderChip?: (val: string, onRemove: () => void) => ReactNode;
  noResultPlaceholder?: ReactNode;
};

type SelectInputProps = SingleSelectProps | MultiSelectProps;

/**
 * @description Select component following the design system.
 *
 * It can handle single and multiple select options.
 *
 * @example
 *
 * ```tsx
 * <SelectInput
 *  options={[
 *    { label: "Option 1", value: "option1" },
 *    { label: "Option 2", value: "option2" },
 *    { label: "Option 3", value: "option3" },
 *  ]}
 *  value="option1"
 *  onChange={(value) => console.log(value)}
 *  placeholder="Select an option"
 * />
 *
 * <SelectInput
 *  options={[
 *    { label: "Option 1", value: "option1" },
 *    { label: "Option 2", value: "option2" },
 *    { label: "Option 3", value: "option3" },
 *   ]}
 *  value={["option1", "option2"]}
 *  onChange={(value) => console.log(value)}
 *  placeholder="Select an option"
 *  multiple
 * />
 * ```
 */
export const SelectInput = ({
  options,
  value,
  placeholder,
  onChange,
  error,
  className,
  containerClasses,
  required,
  multiple,
  renderChip,
  showLabel = true,
  renderSelectedOption,
  disabled,
  showCheckForSelected = true,
  renderCustomList,
  isLoading,
  noResultPlaceholder,
}: SelectInputProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleButtonRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        toggleButtonRef.current &&
        !toggleButtonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const safePlaceholder = useMemo(
    () => (required ? `${placeholder}*` : placeholder),
    [placeholder, required],
  );

  const renderWrapper = useCallback(
    (children: ReactNode) => {
      return (
        <SelectWrapper
          isOpen={isOpen}
          setIsOpen={setIsOpen}
          error={Boolean(error)}
          className={className}
          disabled={disabled}
          isLoading={isLoading}
        >
          {children}
        </SelectWrapper>
      );
    },
    [className, error, isOpen, disabled, isLoading],
  );

  return (
    <div
      className={twMerge("relative w-full", containerClasses)}
      ref={toggleButtonRef}
    >
      {multiple ? (
        <MultiSelect
          value={value}
          selectWrapper={renderWrapper}
          error={Boolean(error)}
          options={options}
          renderChip={renderChip}
          placeholder={safePlaceholder}
          onChange={onChange}
          isOpen={isOpen}
          showLabel={showLabel}
        />
      ) : (
        <SingleSelect
          noResultPlaceholder={noResultPlaceholder}
          value={value}
          selectWrapper={renderWrapper}
          error={Boolean(error)}
          options={options}
          placeholder={safePlaceholder}
          onChange={onChange}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          showLabel={showLabel}
          renderSelectedOption={renderSelectedOption}
          disabled={disabled}
          showCheckForSelected={showCheckForSelected}
          renderCustomList={renderCustomList}
        />
      )}

      <input
        value={value ?? ""}
        className="hidden"
        required={required}
        // onChange is reuired for compiler to not complain
        // because value is provided and makes this a controlled input
        onChange={() => {
          // TODO? or can we remove this input?
        }}
      />
    </div>
  );
};

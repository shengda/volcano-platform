import { isPotentialNumber } from "../../utils";
import { formatAmount, formatUSDAmount } from "../../utils/assets";
import { Button } from "./Button";
import DefiUtils from "defi-utils";
import { useMemo } from "react";
import { twMerge } from "tailwind-merge";

export const AmountInput = ({
  type = "unit",
  onChangeType,
  asset,
  value,
  label,
  onClickMax,
  onChange,
  error,
  disabled,
}: Readonly<{
  /** The label to display above this input. */
  label?: string;
  /** The type of this form input. Defaults to `unit` if unset. */
  type?: "unit" | "usd";
  /**
   * If set, will be called when the user changes the type of the input.
   * This will be called with the new type of the input.
   */
  onChangeType?: (type: "unit" | "usd") => void;
  /** The asset to use for the conversion. */
  asset?: Readonly<{ price: number; symbol: string }>;
  /** The value of the input. */
  value?: string;
  /** If set, will be called when the user clicks the "MAX" button. */
  onClickMax?: () => void;
  /** If set, will be called when the user changes the value of the input. */
  onChange?: (value: string) => void;
  /** If set, will be displayed as an error message. */
  error?: string | undefined;
  /** Disables the input. */
  disabled?: boolean;
}>) => {
  const proportionalValue = useMemo(() => {
    if (!value || !asset) return 0;
    if (type === "unit") {
      return new DefiUtils(value).multipliedBy(asset.price).toString();
    }
    return new DefiUtils(value).dividedBy(asset.price).toString();
  }, [value, type, asset]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val !== "" && !isPotentialNumber(val)) return;
    onChange?.(val);
  };

  return (
    <div
      className={twMerge(
        "flex h-22 w-full items-center justify-between overflow-hidden rounded-lg border border-transparent bg-primary",
        error && "border border-error",
        disabled && "cursor-not-allowed bg-disabled",
      )}
    >
      <div className="flex w-3/4 items-center justify-between p-sm">
        <div>
          <p className="mb-1 text-2xs font-medium text-headings">{label}</p>

          <div className="flex items-center gap-2">
            <input
              className="w-28 text-2xl font-medium text-body outline-none placeholder:text-muted"
              placeholder="00.00"
              value={value}
              onChange={handleChange}
              disabled={disabled}
            />
            <p className="text-xs text-muted">
              {type === "unit" ? asset?.symbol : "USD"}
            </p>
          </div>
          <p className="text-xs font-medium text-muted">
            ~{" "}
            {(type === "unit" ? formatUSDAmount : formatAmount)(
              proportionalValue,
            )}
            <span className="ml-1 text-2xs font-normal">
              {type === "unit" ? "USD" : asset?.symbol}
            </span>{" "}
          </p>
        </div>
        {error && <p className="text-xs text-error">{error}</p>}
        <Button
          variant="outlined"
          size="xs"
          onClick={onClickMax}
          disabled={disabled}
        >
          MAX
        </Button>
      </div>
      <div className="flex h-full w-1/4 items-center justify-center border-l border-secondary bg-gray-50 p-sm disabled:bg-disabled">
        <Button
          variant="link"
          size="sm"
          className={twMerge(type !== "unit" && "text-muted")}
          onClick={() => onChangeType?.("unit")}
          disabled={disabled}
        >
          UNIT
        </Button>
        <Button
          variant="link"
          size="sm"
          className={twMerge(
            type !== "usd" && "text-muted",
            "disabled:text-muted",
          )}
          onClick={() => onChangeType?.("usd")}
          disabled={disabled}
        >
          USD
        </Button>
      </div>
    </div>
  );
};

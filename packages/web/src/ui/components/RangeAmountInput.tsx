import { formatAmount, formatUSDAmount } from "../../utils/assets";
import { Button } from "./Button";
import { Divider } from "./Divider";
import { useMemo } from "react";
import { FieldValues, UseFormRegister } from "react-hook-form";
import { twMerge } from "tailwind-merge";

export const RangeAmountInput = ({
  registerFrom,
  nameFrom,
  labelFrom,
  labelTo,
  type = "unit",
  onChangeType,
  asset,
  valueFrom,
  valueTo,
  nameTo,
}: Readonly<{
  /**
   * Registration function, used by `react-hook-form` to notify the framework
   * of this form input.
   */
  registerFrom?: UseFormRegister<FieldValues>;
  /** The name of `From` form field. Must correspond to a field in `FormDataT`. */
  nameFrom: string;
  /** The name of `To` form field. Must correspond to a field in `FormDataT`. */
  nameTo: string;
  /** The label to display above the from input. */
  labelFrom?: string;
  /** The label to display above the to input. */
  labelTo?: string;
  /** The type of this form input. Defaults to `unit` if unset. */
  type?: "unit" | "usd";
  /**
   * If set, will be called when the user changes the type of the input.
   * This will be called with the new type of the input.
   */
  onChangeType?: (type: "unit" | "usd") => void;
  /** The asset to use for the conversion. */
  asset?: Readonly<{ price: number; symbol: string }>;
  /** The value of `From` this form input. This is only used for display information. */
  valueFrom?: number;
  /** The value of `To` this form input. This is only used for display information. */
  valueTo?: number;
}>) => {
  const proportionalValueFrom = useMemo(() => {
    if (!valueFrom || !asset) return 0;
    if (type === "unit") {
      return valueFrom * asset.price;
    }
    return valueFrom / asset.price;
  }, [valueFrom, type, asset]);

  const proportionalValueTo = useMemo(() => {
    if (!valueTo || !asset) return 0;
    if (type === "unit") {
      return valueTo * asset.price;
    }
    return valueTo / asset.price;
  }, [valueTo, type, asset]);

  return (
    <div className="flex h-22 w-full items-center justify-between overflow-hidden rounded-lg bg-primary">
      <div className="flex w-3/4 items-center justify-between p-sm">
        <div className="w-1/2">
          <p className="mb-1 text-2xs font-medium text-headings">{labelFrom}</p>

          <div className="flex items-center gap-2">
            <input
              className="w-28 text-2xl font-medium text-body outline-none placeholder:text-muted"
              placeholder="00.00"
              {...registerFrom?.(nameFrom, { valueAsNumber: true })}
            />
            <p className="text-xs text-muted">
              {type === "unit" ? asset?.symbol : "USD"}
            </p>
          </div>
          <p className="text-xs font-medium text-muted">
            ~{" "}
            {(type === "unit" ? formatUSDAmount : formatAmount)(
              proportionalValueFrom,
            )}
            <span className="ml-1 text-2xs font-normal">
              {type === "unit" ? "USD" : asset?.symbol}
            </span>{" "}
          </p>
        </div>

        <div className="mr-3 w-4">
          <Divider />
        </div>
        <div className="flex w-1/2 items-center gap-2">
          <div>
            <p className="mb-1 text-2xs font-medium text-headings">{labelTo}</p>
            <div className="flex items-center gap-2">
              <input
                className="w-28 text-2xl font-medium text-body outline-none placeholder:text-muted"
                placeholder="00.00"
                {...registerFrom?.(nameTo, { valueAsNumber: true })}
              />
              <p className="text-xs text-muted">
                {type === "unit" ? asset?.symbol : "USD"}
              </p>
            </div>
            <p className="text-xs font-medium text-muted">
              ~{" "}
              {(type === "unit" ? formatUSDAmount : formatAmount)(
                proportionalValueTo,
              )}
              <span className="ml-1 text-2xs font-normal">
                {type === "unit" ? "USD" : asset?.symbol}
              </span>{" "}
            </p>
          </div>
        </div>
      </div>
      <div className="flex h-full w-1/4 items-center justify-center border-l border-secondary bg-gray-50 p-sm">
        <Button
          variant="link"
          size="sm"
          className={twMerge(type !== "unit" && "text-muted")}
          onClick={() => onChangeType?.("unit")}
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
        >
          USD
        </Button>
      </div>
    </div>
  );
};

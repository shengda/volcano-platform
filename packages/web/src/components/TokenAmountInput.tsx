import { usePriceQuote } from "../hooks/queries/usePriceQuote";
import { cn } from "../lib/utils";
import { Button } from "../ui/components";
import { Tooltip } from "../ui/components/Tooltip";
import { removeTrailingZeros } from "../utils";
import { formatAmount } from "../utils/assets";
import { TokenLogoWithSymbol } from "./TokenLogoWithSymbol";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/Select";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import BN from "bignumber.js";
import DefiUtils from "defi-utils";
import { formatUnits } from "ethers";
import React, { useCallback, useEffect, useState } from "react";
import { parseUnits } from "viem";

export type AmountInputUnit = "absolute" | "percentage";

type ValueBox = {
  value: string | undefined;
  unit: AmountInputUnit;
};

type Props = {
  className?: string;
  disabled?: boolean;
  token?: TokenBasicInfo;
  valueBox?: ValueBox;
  valueInPercentage?: number;
  maxValue?: string;
  onChange?: (value: string) => void;
  onChangeUnit?: (unit: AmountInputUnit) => void;
  label?: string;
  showPrice?: boolean;
  supportingLabel?: React.ReactNode;
  suffix?: React.ReactNode;
  containerClassName?: string;
  syncWithParent?: boolean;
  resetOnTokenChange?: boolean;
  enabledUnits?: AmountInputUnit[];
  verticalUSDValue?: boolean;
};

export const TokenAmountInput: React.FC<Props> = ({
  valueBox,
  token,
  className,
  maxValue,
  disabled,
  label,
  verticalUSDValue = true,
  suffix,
  supportingLabel,
  containerClassName,
  onChange,
  onChangeUnit,
  syncWithParent = true,
  showPrice = true,
  enabledUnits = ["absolute", "percentage"],
}) => {
  const unit = valueBox?.unit ?? "absolute";

  const convertBigIntToInput = (value: string | undefined) => {
    if (!token || !value) return "";
    if (unit === "percentage") return value;
    const formatted = formatUnits(value, token.decimals);
    return !formatted ? "" : removeTrailingZeros(formatted);
  };

  const [input, setInput] = useState(
    valueBox?.unit !== "percentage"
      ? convertBigIntToInput(valueBox?.value)
      : valueBox?.value?.toString(),
  );

  useEffect(() => {
    // in the swap component, when u update one of the two, we update the value of the other one
    // then, by tracking "syncWithParent" at a token level, then we can update the other one appropriately
    // but only do this for one of them and sometimes.
    if (syncWithParent) {
      setInput(convertBigIntToInput(valueBox?.value));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valueBox?.value, syncWithParent]);

  const { data } = usePriceQuote(showPrice ? token?.symbol : undefined);

  const convertInputToBigInt = useCallback(
    (input: string) => {
      if (!token) return "0";

      try {
        return parseUnits(input, token.decimals).toString();
      } catch (e) {
        return "0";
      }
    },
    [token],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      // if (unit === "fraction") {
      //   // Ensure that only numbers and the / sign is used
      //   if (!/^(\d*\/?\d*)$/.test(e.target.value)) {
      //     return;
      //   }

      //   setInput(e.target.value);
      //   onChange?.(e.target.value);
      //   return;
      // }
      // validate input is valid number
      if (Number.isNaN(Number(e.target.value))) return;
      const hasSpecialCharacters = /[^\d.]/.test(e.target.value);
      if (hasSpecialCharacters) return;

      let newValue: string;
      if (unit === "percentage") {
        if (Number(e.target.value) > 100) return;
        newValue = e.target.value;
      } else {
        newValue = convertInputToBigInt(e.target.value);
      }
      setInput(e.target.value);
      onChange?.(newValue);
    },
    [convertInputToBigInt, onChange, unit],
  );

  const handleMax = () => {
    if (maxValue === undefined)
      throw new Error("[TokenAmountInput] Max token amount not set");
    if (!token) return;

    setInput(formatUnits(maxValue, token.decimals));
    onChange?.(maxValue);
  };

  const secondaryValue =
    !data || !token
      ? undefined
      : new DefiUtils(input || "0")
          .multipliedBy(data.getPriceQuote.price)
          .toString();

  return (
    <div
      className={cn(
        "border-input flex w-full items-center gap-2 rounded-md border bg-white px-2 py-1",
        disabled && !suffix && "cursor-not-allowed opacity-50", // suffix check is somewhat of a hack to get the transparecy right for both transfer and swap
        containerClassName,
      )}
    >
      <div
        className={cn("flex-1", disabled && "cursor-not-allowed opacity-50")}
      >
        <p className="text-start text-2xs text-body">
          {label}
          {maxValue !== undefined &&
            valueBox?.unit === "absolute" &&
            new BN(valueBox?.value ?? 0).gt(new BN(maxValue)) && (
              <p className="ml-2 inline text-error underline">
                Insufficient balance
              </p>
            )}
        </p>
        <div
          className={cn(
            "flex w-full justify-between",
            verticalUSDValue ? "" : "flex-row",
          )}
        >
          <Tooltip title={input}>
            <input
              placeholder="0.00"
              className={cn(
                "w-[200px] overflow-hidden text-ellipsis whitespace-nowrap pt-1 text-2xl font-medium text-body focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
                className,
              )}
              // type={unit === "fraction" ? "text" : "number"}
              type="number"
              max={unit === "percentage" ? 100 : undefined}
              value={input}
              onChange={handleChange}
              disabled={disabled}
            />
          </Tooltip>
          {showPrice && unit !== "percentage" && (
            <div className="flex items-center gap-1">
              {secondaryValue === undefined ? (
                <></>
              ) : (
                <p className="whitespace-nowrap text-xs text-muted">
                  ~ {formatAmount(secondaryValue, { significantDigits: 4 })}
                  <span className="ml-1 text-2xs font-normal">USD</span>
                </p>
              )}
              {supportingLabel}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-5">
        {maxValue !== undefined && (
          <Button
            variant="outlined"
            size="xs"
            onClick={handleMax}
            disabled={disabled}
          >
            MAX
          </Button>
        )}
        {/* Hack to make sure token is fully visible */}
        <div
          className={cn(
            "flex w-full flex-col items-end gap-1",
            unit === "absolute" && "min-w-[120px]",
          )}
        >
          {suffix}
          {enabledUnits.length > 1 && (
            <Select
              key={+new Date()}
              value={!token ? undefined : unit}
              onValueChange={(newUnit) => {
                onChangeUnit?.(newUnit as AmountInputUnit);
              }}
            >
              <SelectTrigger
                disabled={!token}
                className="p-2 font-medium text-body"
              >
                <SelectValue placeholder="Unit" />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectGroup>
                  {enabledUnits.map((unit) => (
                    <SelectItem key={unit} value={unit}>
                      {unit === "absolute" ? (
                        token ? (
                          <TokenLogoWithSymbol token={token} />
                        ) : (
                          "token"
                        )
                      ) : (
                        <p className="px-1 text-sm">%</p>
                      )}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          )}
        </div>
      </div>
    </div>
  );
};

import { formatTokenUnits } from "../utils/assets";
import { TokenAmountInput } from "./TokenAmountInput";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import React, { useMemo } from "react";

type Props = {
  value?: bigint;
  onChange?: (value: bigint) => void;
  label?: string;
  quoteToken?: TokenBasicInfo;
  baseToken?: TokenBasicInfo;
};

export const TokenPairAmountInput: React.FC<Props> = ({
  value,
  onChange,
  label,
  quoteToken,
  baseToken,
}) => {
  const displayedValue = useMemo(() => {
    if (!value || !quoteToken || !baseToken) return "??";
    return formatTokenUnits(value, baseToken.decimals);
  }, [baseToken, quoteToken, value]);
  return (
    <TokenAmountInput
      className="min-w-24"
      label={label}
      token={baseToken}
      onChange={(e) => onChange?.(BigInt(e))}
      valueBox={{ value: value?.toString(), unit: "absolute" }}
      disabled={!baseToken || !quoteToken}
      suffix={
        baseToken && quoteToken ? (
          <p className="text-sm text-muted">
            {baseToken?.symbol}/{quoteToken?.symbol}
          </p>
        ) : (
          <div />
        )
      }
      showPrice={false}
      supportingLabel={
        baseToken && quoteToken ? (
          <p className="text-xs text-muted">
            1 {quoteToken.symbol} = {displayedValue} {baseToken.symbol}
          </p>
        ) : null
      }
    />
  );
};

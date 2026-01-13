import { AmountInputUnit } from "../../../components/TokenAmountInput";
import { TokensSelect } from "../../../components/TokensSelect";
import { Spinner } from "../../../components/ui/Spinner";
import { cn } from "../../../lib/utils";
import { OrganizationSafeWithBalances } from "../../../safes/hooks/useOrganizationSafesWithBalances";
import { Card } from "../../../ui";
import { Button } from "../../../ui/components/Button";
import { Tooltip } from "../../../ui/components/Tooltip";
import { SwapMode } from "../swaps/swap.types";
import { InputCard } from "./InputCard";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  ArrowsUpDownIcon,
  QuestionMarkCircleIcon,
} from "@heroicons/react/16/solid";
import { useCallback, useEffect, useMemo, useState } from "react";

export const MaxSlippage = ({
  slippageValue,
  onChangeSlippage,
  compact,
}: Readonly<{
  slippageValue?: string;
  compact?: boolean;
  onChangeSlippage?: (value: string) => void;
}>) => {
  const [isAuto, setIsAuto] = useState(true);

  const onClickAuto = useCallback(() => {
    onChangeSlippage?.("0.5");
    setIsAuto(true);
  }, [onChangeSlippage]);

  const onClickCustom = useCallback(() => {
    onChangeSlippage?.("0.5");
    setIsAuto(false);
  }, [onChangeSlippage]);

  const handleSlippageChange = useCallback(
    (value: string) => {
      const parsedValue = Number(value);
      if (isNaN(parsedValue) || parsedValue < 0 || parsedValue > 100) {
        return;
      }
      onChangeSlippage?.(value);
    },
    [onChangeSlippage],
  );

  return (
    <Card
      className={cn(
        "flex items-center justify-between",
        compact ? "!p-2xs" : "px-sm py-xs",
      )}
    >
      <div className="flex items-center gap-2">
        <p
          className={cn(
            "font-semibold text-headings",
            compact && "font-medium",
          )}
        >
          Max Slippage
        </p>
        <Tooltip description="The maximum discrepancy allowed between price at transaction creation and execution.">
          <QuestionMarkCircleIcon className="h-4 w-4 fill-icon-brand text-white" />
        </Tooltip>
      </div>
      <div className={cn("flex items-center gap-2", compact && "gap-1")}>
        <div className="flex items-center">
          <Button
            variant="link"
            size={compact ? "icon" : "sm"}
            onClick={onClickAuto}
            className={!isAuto ? "text-muted" : ""}
          >
            Auto
          </Button>
          <Button
            variant="link"
            size="sm"
            onClick={onClickCustom}
            className={isAuto ? "text-muted" : ""}
          >
            Custom
          </Button>
        </div>
        <input
          className={cn(
            "h-8 w-20 rounded-md border border-primary p-xs",
            isAuto && "bg-gray-100 text-muted",
          )}
          placeholder="0.5"
          disabled={isAuto}
          value={slippageValue}
          onChange={(e) => handleSlippageChange?.(e.target.value)}
        />
        <p className="text-sm text-body">%</p>
      </div>
    </Card>
  );
};

type AbsoluteComponent = {
  asset: TokenBasicInfo | undefined;
  value: string | undefined;
  unit: "absolute";
};

type PercentageComponent = {
  asset: TokenBasicInfo | undefined;
  value: string | undefined; // TODO: Change this to number
  unit: "percentage";
};

// type FractionComponent = {
//   asset: TokenBasicInfo | undefined;
//   value: string | undefined; // TODO: Change this to number
//   unit: "fraction";
// };

export type SwapDataType = Readonly<{
  pay: AbsoluteComponent | PercentageComponent;
  receive: AbsoluteComponent | PercentageComponent;
  slippage: string;
}>;

export const SwapCard = ({
  safe,
  chainId,
  swapData,
  onChange,
  calculateNewSwapData,
  disableAssetSelect,
  disableInputs,
  showReceiveValue,
  showMaxValueButton,
  hideTokensWithoutBalance,
  error,
  loading,
  enabledUnits,
  // what is the ad
  inputTokenFilter,
  outputTokenFilter,
}: Readonly<{
  safe: OrganizationSafeWithBalances | undefined;
  chainId: ChainId | undefined;
  swapData: SwapDataType;
  onChange: (data: SwapDataType) => void;
  calculateNewSwapData: (
    value: string,
    mode: SwapMode,
  ) => Promise<SwapDataType | undefined>;
  disableAssetSelect?: boolean;
  disableInputs?: boolean;
  showReceiveValue?: boolean;
  showMaxValueButton?: boolean;
  hideTokensWithoutBalance?: boolean;
  error?: string;
  loading?: boolean;
  inputTokenFilter?: (token: TokenBasicInfo) => boolean;
  outputTokenFilter?: (token: TokenBasicInfo) => boolean;
  enabledUnits?: AmountInputUnit[];
}>) => {
  const [typeToSync, setTypeToSync] = useState<"input" | "output">("output");
  const payPriceQuoteArg = swapData.pay.asset?.symbol;
  const receivePriceQuoteArg = swapData.receive.asset?.symbol;

  const maxSellAmount = useMemo(() => {
    if (!safe || swapData.pay.asset?.address === undefined) return "0";
    return (
      safe.balances.find(
        (b) => b.asset.contractAddress === swapData.pay.asset?.address,
      )?.assetBalance ?? "0"
    );
  }, [safe, swapData.pay.asset?.address]);

  const onChangePayAsset = useCallback(
    (newTokenInfo: TokenBasicInfo | undefined) => {
      const newSwapData: SwapDataType = {
        ...swapData,
        receive: { ...swapData.receive, value: "0" },
        pay: { value: "0", asset: newTokenInfo, unit: "absolute" },
      };
      onChange?.(newSwapData);
    },
    [swapData, onChange],
  );

  const onChangeReceiveAsset = useCallback(
    (newTokenInfo: TokenBasicInfo | undefined) => {
      const newSwapData: SwapDataType = {
        ...swapData,
        pay: { ...swapData.pay, value: "0" },
        receive: { unit: "absolute", value: "0", asset: newTokenInfo },
      };
      onChange?.(newSwapData);
    },
    [swapData, onChange],
  );

  const onChangePayValue = useCallback(
    async (payValue: string | undefined) => {
      setTypeToSync("output");
      let newSwapData: SwapDataType | undefined;
      if (payValue) {
        newSwapData = await calculateNewSwapData(payValue, "sell");
      } else {
        newSwapData = {
          ...swapData,
          pay: { ...swapData.pay, value: payValue },
          receive: {
            ...swapData.receive,
            value: "0",
          },
        };
      }

      if (!newSwapData) {
        return;
      }

      onChange?.(newSwapData);
    },
    [swapData, onChange, calculateNewSwapData],
  );

  //////////////////////////////////////////////////////////////////////////////////////////////////////
  // TODO Remove these useEffects - will likely require rewriting a lot of this UI's state management //
  //////////////////////////////////////////////////////////////////////////////////////////////////////
  useEffect(() => {
    if (payPriceQuoteArg) {
      onChangeReceiveValue(swapData.receive.value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payPriceQuoteArg]);

  useEffect(() => {
    if (receivePriceQuoteArg) {
      onChangePayValue(swapData.pay.value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [receivePriceQuoteArg]);

  const onChangeReceiveValue = useCallback(
    async (v: string | undefined) => {
      setTypeToSync("input");
      let newSwapData: SwapDataType | undefined;
      if (v) {
        newSwapData = await calculateNewSwapData(v, "buy");
      } else {
        newSwapData = {
          ...swapData,
          receive: { ...swapData.receive, value: v },
          pay: { ...swapData.pay, value: "0" },
        };
      }

      if (!newSwapData) {
        return;
      }

      onChange?.(newSwapData);
    },
    [swapData, onChange, calculateNewSwapData],
  );

  const onChangeSlippage = useCallback(
    (v: string) => {
      const newSwapData = { ...swapData, slippage: v };
      onChange?.(newSwapData);
    },
    [swapData, onChange],
  );

  const onSwapAsset = useCallback(() => {
    let newPayData = swapData.receive;
    if (hideTokensWithoutBalance) {
      const hasBalance =
        BigInt(
          safe?.balances.find(
            (b) => b.asset.contractAddress === newPayData.asset?.address,
          )?.assetBalance ?? 0,
        ) > 0;

      if (!hasBalance) {
        newPayData = {
          asset: undefined,
          value: "0",
          unit: "absolute",
        };
      }
    }

    const newSwapData = {
      ...swapData,
      pay: newPayData,
      receive: swapData.pay,
    };
    onChange?.(newSwapData);
  }, [swapData, hideTokensWithoutBalance, onChange, safe?.balances]);

  return (
    <div className="flex flex-col gap-2">
      <MaxSlippage
        slippageValue={swapData.slippage}
        onChangeSlippage={onChangeSlippage}
      />
      <div
        className={cn(
          "relative mt-1 flex flex-col items-stretch gap-3",
          error !== undefined && "rounded-md border border-error",
        )}
      >
        <InputCard
          title="You pay"
          chainId={chainId ?? ChainId.ETH_MAINNET}
          type="input"
          typeToSync={typeToSync}
          onChangeAsset={onChangePayAsset}
          calculateNewSwapData={onChangePayValue}
          value={swapData.pay.value}
          unit={swapData.pay.unit}
          onChangeUnit={(unit) => {
            onChangePayValue(undefined);
            onChange({ ...swapData, pay: { ...swapData.pay, unit } });
          }}
          maxValue={showMaxValueButton ? maxSellAmount : undefined}
          disabled={disableInputs}
          tokenFilter={inputTokenFilter}
          enabledUnits={enabledUnits}
          selectedAsset={swapData.pay.asset}
          disabledAssetSelect={disableAssetSelect}
        />

        {/* We won't know the receive value if it's an automation (will happen in the future, will depend on exchange rate) */}
        {showReceiveValue && swapData.pay.unit === "absolute" ? (
          <>
            <Button
              size="icon"
              type="button"
              onClick={onSwapAsset}
              className="absolute left-1/2 top-1/2 z-10 h-7 w-7 -translate-x-1/2 -translate-y-1/2 transform rounded-full p-0"
              disabled={loading}
            >
              {loading ? (
                <Spinner className="h-4 w-4 fill-icon-secondary" />
              ) : (
                <ArrowsUpDownIcon className="h-4 w-4 fill-icon-secondary" />
              )}
            </Button>
            <InputCard
              title="You receive"
              chainId={chainId ?? ChainId.ETH_MAINNET}
              type="output"
              typeToSync={typeToSync}
              onChangeAsset={onChangeReceiveAsset}
              calculateNewSwapData={onChangeReceiveValue}
              value={swapData.receive.value}
              unit={swapData.receive.unit}
              onChangeUnit={undefined} // can't change unit for output
              disabled={disableInputs}
              tokenFilter={outputTokenFilter}
              selectedAsset={swapData.receive.asset}
              disabledAssetSelect={disableAssetSelect}
              enabledUnits={["absolute"]} // can only specify absolute for output
            />
          </>
        ) : (
          <Card className="border-input flex flex-row items-center gap-1 rounded-md border border-none bg-white">
            <p className="w-full flex-1 font-medium text-headings">
              You will receive
            </p>
            <div>
              <TokensSelect
                chainId={chainId ?? ChainId.ETH_MAINNET}
                value={swapData.receive.asset}
                multiple={false}
                filter={outputTokenFilter}
                onChange={onChangeReceiveAsset}
              />
            </div>
          </Card>
        )}
      </div>
      {error && <p className="text-xs font-medium text-error">{error}</p>}
    </div>
  );
};

//
// #endregion Swap }}}
//

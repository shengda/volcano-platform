import { Spinner } from "../../../components/ui/Spinner";
import { SafeWithBalanceAndPolicies } from "../../../safes/types";
import { Alert } from "../../../ui";
import { AlertVariants } from "../../../ui/components/Alert.types";
import { noop } from "../../../utils/hooks/helper";
import { useGetLazyZeroExSwapPrice } from "../../hooks/swaps/useZeroExSwapPrice";
import { useTokenFilters } from "../../hooks/useTokenFilters";
import { SwapMode } from "../swaps/swap.types";
import { SwapCard, SwapDataType } from "./SwapCard";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useState } from "react";

export type ZeroExSwapDataType = SwapDataType;

export const SwapZeroEx = ({
  safe,
  chainId,
  swapData,
  onChange,
  disabled = false,
  showReceiveValue = true,
  showMaxValueButton = true,
  hideTokensWithoutBalance = false,
  denySwap = false,
  isTemplate,
  isDelegate,
}: Readonly<{
  safe: SafeWithBalanceAndPolicies | undefined;
  chainId: ChainId | undefined;
  swapData: ZeroExSwapDataType;
  onChange: (data: ZeroExSwapDataType) => void;
  showReceiveValue?: boolean;
  showMaxValueButton?: boolean;
  hideTokensWithoutBalance?: boolean;
  denySwap?: boolean;
  disabled?: boolean;
  isTemplate?: boolean;
  isDelegate?: boolean;
}>) => {
  const [lazyGetSwapPrices, { loading }] = useGetLazyZeroExSwapPrice();
  const [error, setError] = useState<string | undefined>(undefined);

  const {
    inputTokenFilter,
    outputTokenFilter,
    canDelegateSwap,
    loading: isLoadingTokenFilters,
  } = useTokenFilters({
    safe,
    selectedInputToken: swapData.pay.asset,
    selectedOutputToken: swapData.receive.asset,
    hideTokensWithoutBalance,
    isTemplate,
  });

  const onChangeWrapper = (data: ZeroExSwapDataType) => {
    setError(undefined);
    onChange(data);
  };

  const calculateNewSwapData = async (
    value: string,
    mode: SwapMode,
  ): Promise<ZeroExSwapDataType | undefined> => {
    const isSellMode = mode === "sell";

    if (!chainId || swapData?.slippage === undefined) {
      throw new Error("Parameters were not ready to be called");
    }

    const swapDataUpdatedWithValue = {
      ...swapData,
      pay: {
        ...swapData.pay,
        value: isSellMode ? value : swapData.pay.value,
      },
      receive: {
        ...swapData.receive,
        value: isSellMode ? swapData.receive.value : value,
      },
    };

    // update it before we call `await`. otherwise the UI doesnt update unti lthe await has finished
    // super unresponsive experience.
    // i think this causes unnecessary re-renders which isn't good but better than crazy useEffects all the time inside of TokenAmountInput
    onChange(swapDataUpdatedWithValue);
    if (swapData.pay.unit === "percentage") {
      return swapDataUpdatedWithValue;
    }

    // need both addresses to be set to get a price
    if (!swapData.pay.asset?.address || !swapData.receive.asset?.address) {
      return;
    }
    // if no input value, dont want to get a price yet
    const emptyInputValue = !value || value === "0";
    if (emptyInputValue) {
      return;
    }

    const { data: oppositeValue } = await lazyGetSwapPrices({
      variables: {
        input: {
          chainId,
          sellToken: Address.ofStringOrThrow(
            swapData?.pay.asset?.address ?? "",
          ),
          buyToken: Address.ofStringOrThrow(
            swapData?.receive.asset?.address ?? "",
          ),
          slippagePercentage: Number(swapData?.slippage) / 100,
          sellAmount: mode === "sell" ? BigInt(value) : undefined,
          buyAmount: mode === "buy" ? BigInt(value) : undefined,
        },
      },
      // dont want to cache pricing results from 0x
      // refetch on every change (prices are dynamic)
      fetchPolicy: "network-only",
    });

    if (!oppositeValue) {
      setError("Failed to fetch 0x price");
      return;
    }
    const result = oppositeValue.getZeroExSwapPrice;
    if (result.__typename === "ErrorResponse") {
      if (result.error.description?.includes("due to a lack of liquidity")) {
        setError("Invalid amount or token pair");
        return;
      } else {
        setError(
          result.error.description ??
            result.error.reason ??
            "Failed to fetch 0x price",
        );
        return;
      }
    }

    return {
      ...swapData,
      pay: {
        ...swapData.pay,
        value: isSellMode ? value : result.sellAmount.toString(),
      },
      receive: {
        ...swapData.receive,
        value: isSellMode ? result.buyAmount.toString() : value,
      },
    };
  };

  return (
    <div className="flex flex-col gap-3">
      {!disabled &&
        (isLoadingTokenFilters ? (
          <div className="flex justify-center">
            <Spinner />
          </div>
        ) : (
          <>
            {canDelegateSwap === false ? (
              <Alert
                variant={AlertVariants.WARNING}
                onCtaClick={noop}
                onDismiss={noop}
                title="You are not allowed to swap any tokens"
              />
            ) : (
              <>
                <SwapCard
                  safe={safe}
                  chainId={chainId}
                  swapData={swapData}
                  onChange={onChangeWrapper}
                  disableInputs={
                    // if we haven't filled out the asset addresses dont allow putting in inputs yet
                    !swapData.pay.asset?.address ||
                    !swapData.receive.asset?.address
                  }
                  loading={loading}
                  inputTokenFilter={inputTokenFilter}
                  outputTokenFilter={outputTokenFilter}
                  calculateNewSwapData={calculateNewSwapData}
                  showReceiveValue={showReceiveValue}
                  showMaxValueButton={showMaxValueButton}
                  hideTokensWithoutBalance={hideTokensWithoutBalance}
                  enabledUnits={
                    isDelegate ? (["absolute"] as const) : undefined
                  }
                />
                {denySwap && (
                  <Alert
                    variant={AlertVariants.WARNING}
                    onCtaClick={noop}
                    onDismiss={noop}
                    title="You are not allowed to execute this swap"
                  />
                )}
              </>
            )}
          </>
        ))}
      {error && (
        <Alert
          variant={AlertVariants.ERROR}
          onCtaClick={noop}
          onDismiss={noop}
          title={error}
        />
      )}
    </div>
  );
};

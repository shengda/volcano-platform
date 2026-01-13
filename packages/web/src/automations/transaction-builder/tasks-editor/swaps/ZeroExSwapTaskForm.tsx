import { Button } from "../../../../components/ui/Button";
import { Spinner } from "../../../../components/ui/Spinner";
import { SafeWithBalanceAndPolicies } from "../../../../safes/types";
import {
  SwapZeroEx,
  ZeroExSwapDataType,
} from "../../../../transactions/components/swaps/SwapZeroEx";
import { useGetRecommendedPolicyDelegateSwap } from "../../../../transactions/hooks/useGetRecommendedPolicyDelegateSwap";
import { DEFAULT_SWAP_DATA } from "../../../../utils/constants";
import { useUserSafeRoles } from "../../../../utils/hooks/useUserSafeRole";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { CheckIcon, TrashIcon } from "@heroicons/react/16/solid";
import { useMemo, useState } from "react";
import { useAccount } from "wagmi";

export type ZeroExTaskFormBaseProps = {
  chainId: ChainId | undefined;
  value?: ZeroExSwapDataType;
  onDelete?: () => void;
  onChange?: (value: ZeroExSwapDataType) => void;
  isAutomation?: boolean;
};

export type ZeroExTaskFormProps = ZeroExTaskFormBaseProps &
  (
    | {
        isTemplate: true;
        safe?: undefined;
      }
    | {
        isTemplate?: false;
        safe: SafeWithBalanceAndPolicies | undefined;
      }
  );

export const ZeroExSwapTaskForm = ({
  onDelete,
  value,
  onChange,
  safe,
  chainId,
  isAutomation,
  isTemplate,
}: ZeroExTaskFormProps) => {
  const { address: walletAddress } = useAccount();
  const { data: userSafeRoles, loading: isLoadingRoles } = useUserSafeRoles(
    safe?.safeId,
  );
  const [optionalSwapData, setSwapData] = useState<
    ZeroExSwapDataType | undefined
  >(value);

  const swapData = optionalSwapData ?? DEFAULT_SWAP_DATA;
  const isOwner = userSafeRoles?.includes("owner");

  const {
    recommendedPolicy,
    loading: loadingRecommendedPolicy,
    called,
  } = useGetRecommendedPolicyDelegateSwap({
    delegateAddress: walletAddress
      ? Address.ofStringOrThrow(walletAddress)
      : undefined,
    safeId: safe?.safeId,
    sellToken: Address.ofString(swapData?.pay.asset?.address ?? ""),
    buyToken: Address.ofString(swapData?.receive.asset?.address ?? ""),
    sellAmount:
      swapData?.pay.unit === "absolute"
        ? BigInt(swapData?.pay.value ?? "0")
        : undefined,
    buyAmount:
      swapData?.receive.unit === "absolute"
        ? BigInt(swapData?.receive.value ?? "0")
        : undefined,
    userSafeRoles: userSafeRoles ?? [],
    forceSkip: isOwner || swapData?.pay.unit !== "absolute",
  });

  const denyDelegateSwap =
    !isOwner &&
    !isTemplate &&
    called &&
    !loadingRecommendedPolicy &&
    !recommendedPolicy;

  const maxSellAmount = useMemo(() => {
    if (!safe || swapData.pay.asset?.address === undefined) return undefined;
    return BigInt(
      safe.balances.find(
        (b) => b.asset.contractAddress === swapData.pay.asset?.address,
      )?.assetBalance ?? "0",
    );
  }, [safe, swapData.pay.asset?.address]);

  const { disabled, handleSave } = useMemo(() => {
    // TODO Nail this in
    let valueToCompareToMax: bigint;
    try {
      if (swapData.pay.unit === "absolute") {
        valueToCompareToMax = BigInt(swapData.pay.value ?? "0");
      } else {
        valueToCompareToMax = 0n;
      }
    } catch (e) {
      valueToCompareToMax = 0n;
    }

    if (
      swapData === undefined ||
      !swapData.pay.asset ||
      !swapData.pay.value ||
      !swapData.receive.asset ||
      (!isAutomation &&
        valueToCompareToMax > requireNotNullish(maxSellAmount)) ||
      (!isOwner && !isTemplate && !recommendedPolicy)
    )
      return { disabled: true };

    return {
      disabled: false,
      handleSave: () => onChange?.(swapData),
    };
  }, [
    swapData,
    isAutomation,
    maxSellAmount,
    isOwner,
    isTemplate,
    recommendedPolicy,
    onChange,
  ]);

  return (
    <div className="flex flex-col gap-1">
      {isLoadingRoles ? (
        <div className="flex justify-center">
          <Spinner />
        </div>
      ) : (
        <>
          <SwapZeroEx
            safe={safe}
            chainId={chainId}
            swapData={swapData}
            onChange={setSwapData}
            showReceiveValue={!isAutomation}
            showMaxValueButton={!isAutomation}
            hideTokensWithoutBalance={!isAutomation}
            denySwap={denyDelegateSwap}
            isTemplate={isTemplate}
            isDelegate={!isOwner && !isTemplate} // if delegate, wont be able to do percentages
          />
          <div className="mt-2 flex items-center gap-2">
            <Button
              className="gap-2"
              onClick={onDelete}
              size="sm"
              type="button"
              variant="destructive"
            >
              <TrashIcon className="h-4 w-4" />
              <span>Delete</span>
            </Button>
            <Button
              className="gap-2"
              disabled={disabled}
              onClick={handleSave}
              size="sm"
              type="button"
              loading={loadingRecommendedPolicy}
            >
              {!loadingRecommendedPolicy && <CheckIcon className="h-4 w-4" />}
              <span>Save</span>
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

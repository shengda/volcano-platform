import { Button } from "../../../../components/ui/Button";
import { CompactSafeFieldsFragment } from "../../../../gql/generated/graphql";
import {
  LiFiSwapDataType,
  SwapLifi,
} from "../../../../transactions/components/swaps/SwapLifi";
import { DEFAULT_LIFI_SWAP_DATA } from "../../../../utils/constants";
import { NULL_ADDRESS } from "@fountain/protocol-sdk/src/constants";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { CheckIcon, TrashIcon } from "@heroicons/react/16/solid";
import { useMemo, useState } from "react";

export type LiFiTaskFormBaseProps = {
  chainId: ChainId | undefined;
  value?: LiFiSwapDataType;
  onDelete?: () => void;
  onChange: (value: LiFiSwapDataType) => void;
  isAutomation?: boolean;
};

export type LiFiTaskFormProps = LiFiTaskFormBaseProps &
  (
    | {
        isTemplate: true;
        safe?: undefined;
      }
    | {
        isTemplate?: false;
        safe: CompactSafeFieldsFragment | undefined;
      }
  );

const getSwapDataInit = (
  value: LiFiSwapDataType | undefined,
  chainId: ChainId | undefined,
  safe: CompactSafeFieldsFragment | undefined,
) => {
  return (
    value || {
      ...DEFAULT_LIFI_SWAP_DATA,
      pay: {
        ...DEFAULT_LIFI_SWAP_DATA.pay,
        chain: chainId,
      },
      fromAddress: safe?.safeAddress ?? NULL_ADDRESS, // null as placeholder for templates
    }
  );
};

export const LiFiSwapTaskForm = ({
  onDelete,
  value,
  onChange,
  safe,
  chainId,
  isTemplate,
}: LiFiTaskFormProps) => {
  const [swapData, setSwapData] = useState<LiFiSwapDataType>(
    getSwapDataInit(value, chainId, safe),
  );

  const incompatibleNetworks = useMemo(() => {
    if (
      !swapData.receive.chain ||
      !swapData.toAddressChains?.length ||
      !swapData.toAddress
    ) {
      return false;
    }
    return swapData.toAddressChains.includes(ChainId.ANY_CHAIN_ID)
      ? false
      : !swapData.toAddressChains.includes(swapData.receive.chain);
  }, [swapData]);

  const { disabled, handleSave } = useMemo(() => {
    if (
      swapData === undefined ||
      !swapData.pay.asset ||
      !swapData.pay.value ||
      !swapData.pay.chain ||
      !swapData.receive.asset ||
      !swapData.receive.chain ||
      !swapData.toAddress ||
      !swapData.toAddressChains?.length ||
      (!swapData.fromAddress && !isTemplate) ||
      incompatibleNetworks
    )
      return { disabled: true };
    return {
      disabled: false,
      handleSave: () => onChange({ ...swapData }),
    };
  }, [onChange, swapData, incompatibleNetworks, isTemplate]);

  return (
    <SwapLifi
      safe={safe}
      swapData={swapData}
      onChange={setSwapData}
      incompatibleNetworks={incompatibleNetworks}
      isTemplate={isTemplate}
      leftToolbar={
        <div className="flex items-center gap-2">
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
          >
            <CheckIcon className="h-4 w-4" />
            <span>Save</span>
          </Button>
        </div>
      }
    />
  );
};

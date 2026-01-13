import { TokenLogoWithSymbol } from "../../../../components/TokenLogoWithSymbol";
import { SwapDataType } from "../../../../transactions/components/swaps/SwapCard";
import { formatTokenUnits } from "../../../../utils/assets";
import { PreviewCard } from "../../PreviewCard";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { ArrowPathIcon } from "@heroicons/react/16/solid";

export const SwapTaskPreview: React.FC<{
  index: number;
  data: SwapDataType;
  icon: React.ReactNode;
  swapType: string;
  additionalSettings?: React.ReactNode;
  showReceiveValue?: boolean;
  chainInfo?: {
    from: ChainId;
    to: ChainId;
  };
  viewOnly?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}> = ({
  data,
  icon,
  swapType,
  index,
  onDelete,
  onEdit,
  viewOnly,
  showReceiveValue,
  chainInfo,
  additionalSettings,
}) => {
  return (
    <PreviewCard
      onDelete={onDelete}
      onEdit={onEdit}
      viewOnly={viewOnly}
      header={
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-body">#{index + 1}</p>
          <div className="flex items-center gap-1 rounded-lg bg-information px-2 py-1 text-information">
            <ArrowPathIcon className="h-3 w-3" />
            <p className="text-xs font-medium">Swap</p>
          </div>
          <span>|</span>
          <div className="flex items-center gap-2">
            {icon}
            <p className="text-sm text-body">{swapType}</p>
          </div>
        </div>
      }
    >
      <div className="mt-4 grid grid-cols-2">
        <div className=" flex flex-col">
          <p className="text-sm">
            Swap:{" "}
            <span className="font-semibold">
              {data.pay.unit === "absolute"
                ? formatTokenUnits(data.pay.value!, data.pay.asset?.decimals)
                : `${data.pay.value}% of safe's`}{" "}
              {data.pay.asset?.symbol}
            </span>{" "}
            to{" "}
            <span className="font-semibold">
              {showReceiveValue && (
                <>
                  ~
                  {formatTokenUnits(
                    data.receive.value!,
                    data.receive.asset?.decimals,
                  )}{" "}
                </>
              )}
              {data.receive.asset?.symbol}
            </span>
          </p>
          {additionalSettings}
        </div>
        <div className="mr-3 flex items-center justify-end gap-2">
          <TokenLogoWithSymbol
            token={{ ...data.pay.asset!, chainId: chainInfo?.from }}
            showChain={!!chainInfo}
          />
          <ArrowPathIcon className="h-4 w-4 text-icon-disabled" />
          <TokenLogoWithSymbol
            token={{ ...data.receive.asset!, chainId: chainInfo?.to }}
            showChain={!!chainInfo}
          />
        </div>
      </div>
    </PreviewCard>
  );
};

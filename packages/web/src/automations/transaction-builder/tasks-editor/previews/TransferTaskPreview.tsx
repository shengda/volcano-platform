import { TokenLogoWithSymbol } from "../../../../components/TokenLogoWithSymbol";
import { usePriceQuote } from "../../../../hooks/queries/usePriceQuote";
import { UserAvatar } from "../../../../ui";
import { truncate } from "../../../../utils";
import { getAddressFromAddressType } from "../../../../utils/addresses";
import { formatTokenUnits, formatUSDAmount } from "../../../../utils/assets";
import { PreviewCard } from "../../PreviewCard";
import { TransactionBuilderTransferTask } from "../tasks.types";
import { ArrowsRightLeftIcon } from "@heroicons/react/16/solid";
import { formatUnits } from "ethers";
import { useMemo } from "react";

export const TransferTaskPreview: React.FC<{
  index: number;
  viewOnly?: boolean;
  data: Required<TransactionBuilderTransferTask>["data"];
  onEdit?: () => void;
  onDelete?: () => void;
}> = ({ data, index, onDelete, viewOnly, onEdit }) => {
  const { data: priceData } = usePriceQuote(data.token.symbol);

  const transferValue = useMemo(() => {
    if (!priceData) return "";
    const value =
      +formatUnits(data.amountBN, data.token.decimals) *
      priceData.getPriceQuote.price;
    return `($${formatUSDAmount(value)})`;
  }, [data.amountBN, data.token.decimals, priceData]);

  return (
    <PreviewCard
      onDelete={onDelete}
      onEdit={onEdit}
      viewOnly={viewOnly}
      header={
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-body">#{index + 1}</p>
          <div className="flex items-center gap-1 rounded-lg bg-information px-2 py-1 text-information">
            <ArrowsRightLeftIcon className="h-3 w-3" />
            <p className="text-xs font-medium">Transfer</p>
          </div>
          <TokenLogoWithSymbol
            className="text-sm font-semibold text-body"
            token={data.token}
          />
        </div>
      }
    >
      <div className="grid grid-cols-2">
        <div>
          <p className="mb-0.5 text-xs text-muted">Amount</p>
          <p className="text-sm text-body">
            <span className="font-semibold">
              {formatTokenUnits(data.amountBN, data.token.decimals)}{" "}
              {data.token.symbol}
            </span>{" "}
            <span className="text-muted">{transferValue}</span>
          </p>
        </div>

        <div>
          <p className="mb-0.5 text-xs text-muted">Recipient</p>
          <div className="flex items-center gap-1">
            <UserAvatar
              size="xs"
              className="h-5 w-5"
              name={data.recipient.name}
            />
            <p className="text-sm font-semibold text-body">
              {data.recipient.name}
            </p>
            <p className="border-l border-l-primary pl-1 text-sm text-muted">
              {truncate(getAddressFromAddressType(data.recipient))}
            </p>
          </div>
        </div>
      </div>
    </PreviewCard>
  );
};

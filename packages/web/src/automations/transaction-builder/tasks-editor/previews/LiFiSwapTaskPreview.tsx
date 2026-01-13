import { LiFiIcon } from "../../../../ui/assets/LiFiIcon";
import { TransactionBuilderLiFiSwapTask } from "../tasks.types";
import { SwapTaskPreview } from "./SwapTaskPreview";

export const LiFiSwapTaskPreview: React.FC<{
  index: number;
  data: Required<TransactionBuilderLiFiSwapTask>["data"];
  onEdit?: () => void;
  onDelete?: () => void;
  viewOnly?: boolean;
  showReceiveValue?: boolean;
}> = ({ data, index, onDelete, viewOnly, onEdit, showReceiveValue }) => {
  const chainInfo =
    data.pay.chain && data.receive.chain
      ? {
          from: data.pay.chain,
          to: data.receive.chain,
        }
      : undefined;

  return (
    <SwapTaskPreview
      data={data}
      viewOnly={viewOnly}
      icon={<LiFiIcon />}
      swapType="LiFi"
      index={index}
      onDelete={onDelete}
      onEdit={onEdit}
      showReceiveValue={showReceiveValue}
      chainInfo={chainInfo}
      additionalSettings={
        <div className="text-xs">
          Max Slippage: <span className="font-semibold">{data.slippage}%</span>,{" "}
          Priority: <span className="font-semibold">{data.priority}</span>
        </div>
      }
    />
  );
};

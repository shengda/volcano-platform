import { ZeroExSwapDataType } from "../../../../transactions/components/swaps/SwapZeroEx";
import { ZeroExIcon } from "../../../../ui/assets/ZeroExIcon";
import { SwapTaskPreview } from "./SwapTaskPreview";

export const ZeroExSwapTaskPreview: React.FC<{
  index: number;
  data: ZeroExSwapDataType;
  onEdit?: () => void;
  onDelete?: () => void;
  viewOnly?: boolean;
  showReceiveValue?: boolean;
}> = ({ data, index, viewOnly, onDelete, onEdit, showReceiveValue }) => {
  return (
    <SwapTaskPreview
      data={data}
      icon={<ZeroExIcon />}
      swapType="ZeroEx"
      index={index}
      onDelete={onDelete}
      onEdit={onEdit}
      viewOnly={viewOnly}
      showReceiveValue={showReceiveValue}
      additionalSettings={
        <div className="text-xs">
          Max Slippage: <span className="font-semibold">{data.slippage}%</span>
        </div>
      }
    />
  );
};

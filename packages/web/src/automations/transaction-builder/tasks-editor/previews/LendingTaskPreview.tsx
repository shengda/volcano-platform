import { titleCase } from "../../../../utils";
import { formatTokenUnits } from "../../../../utils/assets";
import { PreviewCard } from "../../PreviewCard";
import { LendingData } from "../tasks.types";
import { BanknotesIcon } from "@heroicons/react/24/outline";

export const LendingTaskPreview: React.FC<{
  index: number;
  viewOnly?: boolean;
  data: LendingData;
  onEdit?: () => void;
  onDelete?: () => void;
}> = ({ data, index, onDelete, viewOnly, onEdit }) => {
  return (
    <PreviewCard
      onDelete={onDelete}
      onEdit={onEdit}
      viewOnly={viewOnly}
      header={
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-body">#{index + 1}</p>
          <div className="flex items-center gap-1 rounded-lg bg-information px-2 py-1 text-information">
            <BanknotesIcon className="h-3 w-3" />
            <p className="text-xs font-medium">Lending</p>
          </div>
        </div>
      }
    >
      <div className="flex flex-row gap-3">
        <div className="flex flex-row justify-between">
          <div className="flex flex-col">
            <p className="mb-0.5 text-xs text-muted">Protocol</p>
            <p className="text-sm">{data.poolType}</p>
          </div>
        </div>

        <p className="text-sm">
          {titleCase(data.action)}{" "}
          {formatTokenUnits(data.amountBN, data.token.decimals)}{" "}
          {data.token.symbol}
        </p>
      </div>
    </PreviewCard>
  );
};

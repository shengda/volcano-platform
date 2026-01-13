import { AddressPreviewBadge } from "../../../../components/AdvancedAddressSelect";
import { TokenLogoWithSymbol } from "../../../../components/TokenLogoWithSymbol";
import { PreviewCard } from "../../PreviewCard";
import { SplitterIndividualRecipient } from "../tasks.types";
import { ScissorsIcon } from "@heroicons/react/24/outline";

export const SplitterTaskPreview: React.FC<{
  index: number;
  viewOnly?: boolean;
  data: SplitterIndividualRecipient[];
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
            <ScissorsIcon className="h-3 w-3" />
            <p className="text-xs font-medium">Split</p>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-2">
        {data.map((recipient, index) => {
          return (
            <div key={index} className="flex items-center gap-2">
              <div>
                <AddressPreviewBadge address={recipient.recipient} />
              </div>
              <p className="text-sm font-semibold text-body">
                receives {recipient.transferAmount.value}
                {recipient.transferAmount.type === "percentage" ? "%" : ""} of
                safe's
              </p>
              <TokenLogoWithSymbol token={recipient.token} />
            </div>
          );
        })}
      </div>
    </PreviewCard>
  );
};

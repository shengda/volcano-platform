import { AdvancedAddressSelect } from "../../components/AdvancedAddressSelect";
import { Switch } from "../../components/ui/Switch";
import { AddressType } from "../../utils/addresses";
import React, { useCallback, useState } from "react";
import { toast } from "sonner";

type Props = {
  approvers: AddressType[];
  viewOnly?: boolean;
  onChange: (approvers: AddressType[]) => void;
  safeIsSelected?: boolean;
  isTemplate?: boolean;
};

export const SignOff: React.FC<Props> = ({
  approvers,
  onChange,
  viewOnly,
  safeIsSelected,
  isTemplate,
}) => {
  const [enabled, setEnabled] = useState(approvers.length > 0);

  const handleToggle = useCallback(
    (isChecked: boolean) => {
      if (!safeIsSelected && !isTemplate) {
        toast.warning("Please select a safe first.");
        return;
      }
      if (!isChecked) {
        onChange([]);
      }
      setEnabled(isChecked);
    },
    [onChange, safeIsSelected, isTemplate],
  );

  return (
    <div className="w-full rounded-xl bg-white p-5">
      <div className="flex w-full items-center justify-between py-2">
        <h4 className="font-semibold text-headings">
          <span className={!enabled ? "opacity-50" : ""}>Sign Off</span>{" "}
          <span className="text-sm font-normal text-muted">(Optional)</span>
        </h4>
        <Switch
          checked={enabled}
          disabled={viewOnly}
          onCheckedChange={handleToggle}
        />
      </div>
      {enabled && (
        <div className="mt-3 w-full">
          <h4 className="text-sm font-semibold text-body">Specify Approvers</h4>
          <p className="mb-2 text-sm text-neutral-500">
            By specifying approvers, your transactions are created automatically
            when the triggers conditions are met. At least 1 specified approvers
            must approve the created transactions to have them executed.
          </p>
          <AdvancedAddressSelect
            multiple
            disabled={viewOnly}
            onChange={onChange}
            value={approvers}
          />
        </div>
      )}
    </div>
  );
};

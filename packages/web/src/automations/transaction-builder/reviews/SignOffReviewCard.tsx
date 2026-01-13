import { UserAvatar } from "../../../ui";
import { truncate } from "../../../utils";
import {
  AddressType,
  getAddressFromAddressType,
} from "../../../utils/addresses";
import React from "react";

type Props = {
  approvers: AddressType[];
};

export const SignOffReviewCard: React.FC<Props> = ({ approvers }) => {
  const firstApprover = approvers[0];

  if (!firstApprover) return null;

  return (
    <div className="flex w-full items-center justify-between gap-1 rounded-xl border border-primary px-4 py-3 text-sm text-body">
      <p className="font-medium text-headings">Sign Off</p>
      <div className="flex items-center justify-end gap-2">
        <div className="flex items-center gap-2 rounded-md bg-secondary px-2 py-1">
          <UserAvatar name={firstApprover.name} size="sm" className="h-5 w-5" />
          <p className="text-sm font-medium">{firstApprover.name}</p>
          <p className="text-xs">
            {truncate(getAddressFromAddressType(firstApprover))}
          </p>
        </div>
        {approvers.length > 1 && (
          <p className="text-xs text-muted">+{approvers.length - 1} more</p>
        )}
      </div>
    </div>
  );
};

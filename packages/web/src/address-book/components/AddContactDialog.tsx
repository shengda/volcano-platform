import { ConfirmationDialog } from "../../ui/components/ConfirmationDialog.tsx";
import { InformationCircleIcon } from "@heroicons/react/24/outline";
import React from "react";

type Props = {
  open?: boolean;
  onClose: () => void;
  onSubmit: () => void;
};

export const AddContactDialog = ({ open, onSubmit, onClose }: Props) => {
  return (
    <ConfirmationDialog
      open={open}
      onClose={onClose}
      onConfirm={onSubmit}
      Icon={InformationCircleIcon}
      title="Add сontact requires approvals from admins in your company"
      description="The address will show once it meets the approval threshold."
      confirmCtaTitle="Submit for approval"
      classes={{
        icon: "text-icon-information",
      }}
    />
  );
};

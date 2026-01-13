import { ConfirmationDialog } from "../../ui/components/ConfirmationDialog.tsx";
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import React from "react";

type Props = {
  open?: boolean;
  onClose: () => void;
};

export const RequestSubmittedDialog = ({ open, onClose }: Props) => {
  return (
    <ConfirmationDialog
      open={open}
      onClose={onClose}
      Icon={CheckCircleIcon}
      title="Request submitted"
      description="Admins have been notified to review this request."
      confirmCtaTitle="Submit for approval"
      classes={{
        icon: "text-success",
      }}
      hideConfirmCta
    />
  );
};

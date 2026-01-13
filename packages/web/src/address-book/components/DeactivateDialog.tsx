import { ConfirmationDialog } from "../../ui/components/ConfirmationDialog.tsx";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import React from "react";

type Props = {
  open?: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmCtaTitle: string;
};

export const DeactivateDialog = ({
  open,
  onConfirm,
  onClose,
  description,
  title,
  confirmCtaTitle,
}: Props) => {
  return (
    <ConfirmationDialog
      open={open}
      onClose={onClose}
      onConfirm={onConfirm}
      Icon={ExclamationTriangleIcon}
      title={title}
      description={description}
      confirmCtaTitle={confirmCtaTitle}
      classes={{
        icon: "text-error",
        confirmCta: "bg-action-danger",
      }}
    />
  );
};

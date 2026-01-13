import { Button, Modal } from "../../ui";
import React, { ForwardRefExoticComponent } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  /** Dialog visibility */
  open?: boolean;
  /** On dialog close */
  onClose: () => void;
  /** On confirm click */
  onConfirm?: () => void;
  /** confirm cta title */
  confirmCtaTitle?: string;
  /** dialog title */
  title: string;
  /** dialog description */
  description: string;
  /** dialog icon */
  Icon: ForwardRefExoticComponent<{ className?: string }>;
  /** Hide confirmation cta */
  hideConfirmCta?: boolean;
  classes?: {
    /** dialog content className */
    content?: string;
    /** dialog icon className */
    icon?: string;
    /** dialog title className */
    title?: string;
    /** dialog description className */
    description?: string;
    /** dialog confirmCTA className */
    confirmCta?: string;
  };
};

export const ConfirmationDialog = ({
  open,
  onConfirm,
  onClose,
  Icon,
  classes,
  confirmCtaTitle,
  description,
  title,
  hideConfirmCta = false,
}: Props) => {
  return (
    <Modal showCloseButton className="w-105" isOpen={open} onClose={onClose}>
      <div
        className={twMerge(
          "flex flex-col items-center justify-center space-y-4",
          classes?.content,
        )}
      >
        <Icon className={twMerge("size-10", classes?.icon)} />
        <div className="flex flex-col space-y-1 px-4">
          <span
            className={twMerge(
              "text-center font-medium text-headings",
              classes?.title,
            )}
          >
            {title}
          </span>
          <span
            className={twMerge(
              "text-center text-sm text-body",
              classes?.description,
            )}
          >
            {description}
          </span>
        </div>
      </div>
      <div className="p flex items-center space-x-3 px-2 pb-2 pt-4">
        <Button
          onClick={onClose}
          size="sm"
          variant="outlined"
          className="flex-1"
        >
          Cancel
        </Button>
        {!hideConfirmCta && (
          <Button
            onClick={onConfirm}
            size="sm"
            className={twMerge("flex-1", classes?.confirmCta)}
          >
            {confirmCtaTitle ?? "Confirm"}
          </Button>
        )}
      </div>
    </Modal>
  );
};

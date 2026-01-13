import { Button } from "./Button";
import { FeedbackModalTypes } from "./FeedbackModal.types";
import { Modal } from "./Modal";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { ReactNode } from "react";
import { PuffLoader } from "react-spinners";
import { twMerge } from "tailwind-merge";

const getIconByVariant = (variant: FeedbackModalTypes) => {
  switch (variant) {
    case "success":
      return <CheckCircleIcon className="h-10 w-10 text-icon-success" />;
    case "error":
      return <XCircleIcon className="h-10 w-10 text-icon-error" />;
    case "info":
      return (
        <ExclamationCircleIcon className="h-10 w-10 text-icon-information" />
      );
  }
};
export type FeedbackModalProps = Readonly<{
  variant?: FeedbackModalTypes;
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: ReactNode;
  loadingText?: string;
  secondaryButton?: {
    label: string;
    onClick: () => void;
  };
  primaryButton?: {
    label: string;
    onClick: () => void;
  };
}>;
export const FeedbackModal = ({
  variant = "success",
  isOpen,
  onClose,
  title,
  description,
  secondaryButton,
  primaryButton,
  loadingText,
}: FeedbackModalProps) => {
  return (
    <Modal onClose={onClose} isOpen={isOpen} size="xs" showCloseButton>
      <div className="flex w-full flex-col items-center gap-sm py-4">
        {getIconByVariant(variant)}
        <div className="text-center">
          <p className="mb-2xs font-medium text-headings">{title}</p>
          <p className="text-center text-sm text-body">{description}</p>
        </div>
      </div>

      <div className="mt-3 flex justify-center gap-2xs">
        {loadingText && (
          <div className="flex flex-col items-center gap-1">
            <p className="text-sm text-body">{loadingText}</p>
            <PuffLoader size={20} color="#a0aec0" />
          </div>
        )}

        {!loadingText && (
          <>
            {secondaryButton && (
              <Button
                size="sm"
                variant="outlined"
                className="w-full"
                onClick={secondaryButton.onClick}
              >
                {secondaryButton.label}
              </Button>
            )}
            {primaryButton && (
              <Button
                size="sm"
                className={twMerge(
                  "w-full",
                  variant === "error" &&
                    "bg-action-danger !ring-error hover:!bg-action-danger-hover",
                )}
                onClick={primaryButton.onClick}
              >
                {primaryButton.label}
              </Button>
            )}
          </>
        )}
      </div>
    </Modal>
  );
};

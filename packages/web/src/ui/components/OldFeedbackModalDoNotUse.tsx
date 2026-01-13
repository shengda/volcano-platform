import { OldButtonDoNotUse, Modal } from ".";
import { ErrorFeedbackModalIcon, SuccessFeedbackModalIcon } from "..";
import { FC, ReactNode } from "react";

export type OldFeedbackModalDoNotUseType = "error" | "success";
export type OldFeedbackModalDoNotUseProps = {
  type?: OldFeedbackModalDoNotUseType;
  title?: string;
  message?: string;
  onSubmit?: () => void;
  submitText?: string;
  onClose?: () => void;
  closeText?: string;
  isOpen?: boolean;
  children?: ReactNode;
  isLoading?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | undefined;
  className?: string;
};

/**
 * @deprecated
 * Use `FeedbackModal` instead
 */
export const OldFeedbackModalDoNotUse: FC<OldFeedbackModalDoNotUseProps> = ({
  onClose,
  onSubmit,
  message,
  title,
  children,
  isOpen,
  isLoading,
  type = "success",
  closeText = "Close",
  submitText = "Submit",
  size = "xs",
  className,
}) => {
  return (
    <Modal
      className={className}
      showCloseButton
      onClose={onClose}
      isOpen={isOpen}
      size={size}
    >
      <div className="flex flex-col items-center justify-center gap-2">
        {type === "success" ? (
          <SuccessFeedbackModalIcon />
        ) : (
          <ErrorFeedbackModalIcon />
        )}
        <p className="text-center font-[500]">{title}</p>
        <p className="text-center text-sm text-[#6C7EA0]">{message}</p>
        {children}
        <div className="mt-2 flex w-full items-center gap-2">
          <OldButtonDoNotUse
            onClick={onClose}
            fullWidth
            className="border border-[#D5E0F6] bg-white text-[#2C3B58] shadow hover:bg-gray-50"
            loading={isLoading}
          >
            {closeText}
          </OldButtonDoNotUse>
          {onSubmit && (
            <OldButtonDoNotUse
              onClick={onSubmit}
              fullWidth
              color={type === "error" ? "error" : "primary"}
              loading={isLoading}
            >
              {submitText}
            </OldButtonDoNotUse>
          )}
        </div>
      </div>
    </Modal>
  );
};

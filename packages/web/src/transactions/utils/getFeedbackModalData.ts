import { FeedbackModalProps } from "../../ui/components/FeedbackModal";

export const getFeedbackModalData = ({
  variant,
  setFeedbackModalData,
  transactionId,
  navigate,
  errorTitle,
}: {
  variant: "success" | "error";
  transactionId?: string;
  errorTitle?: string;
  setFeedbackModalData: (feedbackModal: FeedbackModalProps) => void;
  navigate: (path: string) => void;
}): FeedbackModalProps => {
  const emptyStatus = {
    isOpen: false,
    variant: undefined,
    title: undefined,
    description: undefined,
    onClose: () => undefined,
    secondaryButton: undefined,
    primaryButton: undefined,
  };

  if (variant === "error") {
    return {
      isOpen: true,
      variant,
      title: errorTitle,
      description:
        "If this problem persists please switch wallets and try again.",
      secondaryButton: {
        label: "Cancel",
        onClick: () => setFeedbackModalData(emptyStatus),
      },
      primaryButton: {
        label: "Retry",
        onClick: () => setFeedbackModalData(emptyStatus),
      },
      onClose: () => setFeedbackModalData(emptyStatus),
    };
  }

  return {
    isOpen: true,
    variant,
    title: "Transaction created successfully",
    description:
      "Your transaction has been created successfully. You can view the transaction details or create another transaction.",
    secondaryButton: {
      label: "Create Another",
      onClick: () => setFeedbackModalData(emptyStatus),
    },
    primaryButton: {
      label: "View Transaction",
      onClick: () => navigate(`/transaction/${transactionId}`),
    },
    onClose: () => setFeedbackModalData(emptyStatus),
  };
};

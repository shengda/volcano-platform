import { Dialog, DialogContent, DialogTitle } from "../../components/ui/Dialog";
import { Skeleton } from "../../components/ui/Skeleton";
import { Spinner } from "../../components/ui/Spinner";
import { useIsSuperAdmin } from "../../team/hooks/useIsSuperAdmin";
import { Button } from "../../ui/components/Button";
import { Card } from "../../ui/components/Card";
import { Stepper } from "../../ui/components/Stepper";
import {
  SAFE_WITH_NONCE_DOC,
  SAFE_TRANSACTIONS_WITH_NONCE_DOC,
} from "../utils/graphql";
import { SelectNonceInput } from "./SelectNonceInput";
import { useQuery } from "@apollo/client";
import { ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";

//
// #region ReviewTransactionCard {{{
//

export const ReviewTransactionCard = ({
  values,
}: Readonly<{
  values: ReadonlyArray<{ key: ReactNode; value: ReactNode }>;
}>) => {
  return (
    <Card variant="outlined" className="flex flex-col gap-xs !rounded-xl">
      {values.map(({ key, value }) => (
        <div key={String(key)} className="flex justify-between">
          <span className="text-sm font-medium text-muted">{key}</span>
          <span className="text-sm font-medium text-body">{value}</span>
        </div>
      ))}
    </Card>
  );
};

//
// #endregion ReviewTransactionCard }}}
// #region ReviewTransactionModal {{{
//

type Step = "Nonce" | "Review" | "Confirm";

export const ReviewTransactionModal = ({
  isLoading,
  isOpen,
  nonce,
  onChangeNonce,
  onClose,
  onSubmit,
  onDryrunSubmit,
  ReviewStep,
  safeId,
  showNonceStep,
  title = "Review Transaction",
  keepCurrentNonce = false,
}: {
  showNonceStep?: boolean;
  nonce?: number;
  ReviewStep: ReactNode;
  safeId?: string;
  isOpen?: boolean;
  onChangeNonce?: (value: number) => void;
  onSubmit: () => Promise<void> | void;
  onDryrunSubmit?: () => Promise<void> | void;
  onClose?: () => void;
  isLoading?: boolean;
  title?: string;
  keepCurrentNonce?: boolean;
}) => {
  const { isSuperAdmin } = useIsSuperAdmin();
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const steps = useMemo(() => {
    const _steps: Step[] = [];

    if (showNonceStep) _steps.push("Nonce");
    _steps.push("Review");
    _steps.push("Confirm");

    return _steps.map((title, index) => ({ id: index, title }));
  }, [showNonceStep]);

  const activeStep = useMemo(
    () => steps[activeStepIndex]?.title,
    [activeStepIndex, steps],
  );

  const isMissingNonce = useMemo(() => {
    if (!showNonceStep) return false;
    return nonce === undefined;
  }, [nonce, showNonceStep]);

  const isReviewing = useMemo(() => activeStep === "Review", [activeStep]);

  const handleClose = useCallback(() => {
    setActiveStepIndex(0);
    onClose?.();
  }, [onClose]);

  useEffect(() => {
    if (activeStep === "Confirm" && !submitting) handleClose();
  }, [activeStep, submitting, handleClose]);

  const handleNext = useCallback(async () => {
    setActiveStepIndex((prev) => prev + 1);
    if (activeStep !== "Review") return;
    try {
      setSubmitting(true);
      await onSubmit();
    } catch (e) {
      console.error(e);
      setActiveStepIndex((prev) => prev - 1);
      const error = e as Error & { shortMessage?: string };
      toast.error("Transaction Failed", {
        description: error.shortMessage ?? error.message,
      });
    } finally {
      setSubmitting(false);
    }
  }, [activeStep, onSubmit]);

  const { data: safeQuery, loading: nonceLoading } = useQuery(
    SAFE_WITH_NONCE_DOC,
    {
      variables: { safeId: safeId ?? "" },
      skip: !safeId,
      fetchPolicy: "network-only",
      pollInterval: 30_000,
    },
  );

  const { orgId } = useParams();
  const { data: transactions, loading: safeTransactionsLoading } = useQuery(
    SAFE_TRANSACTIONS_WITH_NONCE_DOC,
    {
      variables: {
        safeId: safeId,
        organizationId: orgId!,
      },
      skip: !orgId,
    },
  );

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        // disabled closing while transaction is in progress
        if (!open && !submitting) handleClose();
      }}
    >
      <DialogContent className="min-w-160">
        <DialogTitle className="text-center text-lg font-semibold">
          {title}
        </DialogTitle>
        <div className="mt-4 flex w-full justify-center">
          <Stepper
            classes={{
              root: "w-2/5",
            }}
            activeStepIndex={activeStepIndex}
            steps={steps}
          />
        </div>
        <div className="w-full">
          {(() => {
            switch (activeStep) {
              case "Nonce":
                if (nonceLoading || safeTransactionsLoading) {
                  return <Skeleton className="h-[40px] w-full" />;
                }

                return (
                  <SelectNonceInput
                    safe={safeQuery?.safe ?? undefined}
                    transactions={transactions}
                    value={nonce}
                    onChange={onChangeNonce}
                    keepCurrentNonce={keepCurrentNonce}
                  />
                );
              case "Review":
                return ReviewStep;
              case "Confirm":
                return (
                  <div className="flex flex-col gap-2xs text-center">
                    <p className="font-medium text-body">
                      Waiting for confirmation via wallet
                    </p>
                    <div className="flex items-center justify-center gap-3">
                      <Spinner />
                      <p className="text-sm font-normal text-muted">
                        Loading...
                      </p>
                    </div>
                  </div>
                );
              default:
                return null;
            }
          })()}
        </div>
        {activeStep !== "Confirm" && (
          <>
            <Button
              className="w-full"
              onClick={handleNext}
              disabled={isMissingNonce || isLoading}
              loading={isLoading}
            >
              {isMissingNonce
                ? "Please select a nonce"
                : isReviewing
                  ? "Confirm transaction"
                  : "Next"}
            </Button>
            {!!onDryrunSubmit &&
              !isMissingNonce &&
              isReviewing &&
              isSuperAdmin && (
                <Button
                  className="w-full"
                  onClick={async () => {
                    setSubmitting(true);
                    try {
                      await onDryrunSubmit();
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                  disabled={submitting}
                >
                  Dryrun (admin only)
                </Button>
              )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

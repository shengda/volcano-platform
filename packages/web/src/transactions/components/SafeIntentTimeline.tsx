import { FullSafeIntentFragment } from "../../gql/generated/graphql";
import { useSafeOwnersDetailsWithSafe } from "../../safes/hooks/useSafeOwnersDetails";
import { SafeOwnerDetails } from "../../safes/hooks/useSafeOwnersDetails";
import { TransactionDetailsTimeline } from "../../ui/components/TransactionDetailsTimeline";
import { TimelineRow } from "../../ui/components/TransactionDetailsTimeline.types";
import {
  TransactionActions,
  TransactionStatus,
} from "../../ui/components/TransactionDetailsTimeline.types";
import { useMemo } from "react";

export const SafeIntentTimeline = ({
  intent,
}: {
  intent: FullSafeIntentFragment;
}) => {
  // TODO shouldnt have to refetch this safe
  const owners = useSafeOwnersDetailsWithSafe(intent.safe);

  function buildTimeline(
    intent: FullSafeIntentFragment,
    owners: SafeOwnerDetails,
  ): TimelineRow[] {
    const rows: TimelineRow[] = [];

    const createdBy = intent.createdBy;

    const creatorWallet = createdBy
      ? [...intent.signatures].filter((sig) => sig.userId === createdBy.id)[0]
          ?.walletAddress
      : undefined;

    // created and creator first
    rows.push({
      action: TransactionActions.CREATE,
      signers: createdBy
        ? [
            {
              user: {
                name: `${createdBy.firstName} ${createdBy.lastName}`,
                walletAddress: creatorWallet ?? "",
              },
              status: TransactionStatus.APPROVED,
              createdAt: new Date(intent.createdAt),
            },
          ]
        : [],
    });

    const approvalThresholdReached = ["ReadyToExecute"].includes(
      intent.transactionStatus,
    );

    const approvalSigners = owners.map((owner) => {
      const confirmation = intent.signatures.find(
        (c) => c.walletAddress === owner.address,
      );
      return {
        status: confirmation
          ? TransactionStatus.APPROVED
          : approvalThresholdReached
            ? TransactionStatus.OPTIONAL
            : TransactionStatus.PENDING,
        user: {
          name: owner.name,
          walletAddress: owner.address,
        },
        createdAt: confirmation?.createdAt
          ? new Date(confirmation.createdAt)
          : undefined,
      };
    });

    const isExecuted = intent.transactionStatus === "Executed";
    const noConfirmationsRequired = intent.signaturesRequired === 0;
    // then confirmations
    rows.push({
      action: TransactionActions.NEED_APPROVAL,
      signers: isExecuted
        ? approvalSigners.filter((x) => x.status === TransactionStatus.APPROVED)
        : noConfirmationsRequired
          ? []
          : approvalSigners,
      metaData: (
        <p className="text-sm font-normal text-body">
          {" "}
          {noConfirmationsRequired ? (
            "not required"
          ) : (
            <>
              (<strong>{intent.signatures.length}</strong> out of{" "}
              <strong>{intent.signaturesRequired}</strong> required)
            </>
          )}
        </p>
      ),
    });

    return rows;
  }

  const timeline = useMemo(
    () => buildTimeline(intent, owners),
    [intent, owners],
  );

  return (
    <TransactionDetailsTimeline
      timelineData={timeline}
      nextActions={undefined}
      alert={undefined}
      onActionButtonClick={() => {}}
    />
  );
};

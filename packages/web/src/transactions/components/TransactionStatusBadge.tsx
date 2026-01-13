import {
  TransactionStatus,
  SignerClassification,
} from "../../gql/generated/graphql";
import { Badge } from "../../ui/components/Badge";
import { BadgeRounding, BadgeSize } from "../../ui/components/Badge.types";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ExclamationCircleIcon as ExclamationCircleIconOutline } from "@heroicons/react/24/outline";
import {
  CheckIcon,
  ClockIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/solid";
import { useMemo } from "react";

/**
 * Renders a {@link Badge}, showing details of the status of the given
 * transaction.
 *
 * The following states can be shown:
 * - Needs your approval
 * - Needs more approvals (from others)
 * - Ready to execute
 * - Ready to execute later (nonce too high)
 * - Executed successfully
 * - Execution failed
 * - Replaced by another transaction
 * - Rejected
 */
export function TransactionStatusBadge({
  size,
  rounding,
  transaction: tx,
}: Readonly<{
  size?: BadgeSize;
  rounding?: BadgeRounding;
  transaction: Readonly<{
    status: TransactionStatus;
    confirmationDetails?: {
      callerOwners: readonly Address[];
      confirmationsRequired: number;
      confirmations: ReadonlyArray<
        Readonly<{
          signerClassification: SignerClassification;
        }>
      >;
    };
  }>;
}>): JSX.Element {
  const ownerApprovalCount = useMemo(
    () =>
      tx.confirmationDetails?.confirmations.filter(
        (x) => x.signerClassification === SignerClassification.Owner,
      ).length,
    [tx.confirmationDetails?.confirmations],
  );

  switch (tx.status) {
    case TransactionStatus.Executed: {
      return (
        <Badge
          label="Executed"
          theme="success"
          RenderIcon={CheckIcon}
          size={size}
          rounding={rounding}
        />
      );
    }
    case TransactionStatus.Failed: {
      return (
        <Badge
          label="Failed"
          theme="danger"
          RenderIcon={ExclamationTriangleIcon}
          size={size}
          rounding={rounding}
        />
      );
    }
    case TransactionStatus.Replaced: {
      return (
        <Badge
          label="Replaced"
          theme="warning"
          RenderIcon={ExclamationTriangleIcon}
          size={size}
          rounding={rounding}
        />
      );
    }
    case TransactionStatus.ReadyToExecuteLater: {
      return (
        <Badge
          label="Ready to Execute (later)"
          theme="information"
          RenderIcon={CheckIcon}
          size={size}
          rounding={rounding}
        />
      );
    }
    case TransactionStatus.ReadyToExecute: {
      return (
        <Badge
          label="Ready to Execute"
          theme="success"
          RenderIcon={CheckIcon}
          size={size}
          rounding={rounding}
        />
      );
    }
    case TransactionStatus.Rejected: {
      return (
        <Badge
          label="Rejected"
          theme="danger"
          RenderIcon={ExclamationCircleIconOutline}
          size={size}
          rounding={rounding}
        />
      );
    }
    case TransactionStatus.NeedsApprovals: {
      const approvals = `${ownerApprovalCount} / ${tx.confirmationDetails?.confirmationsRequired}`;

      const callerOwners = tx.confirmationDetails?.callerOwners;
      if ((callerOwners?.length ?? 0) > 0) {
        return (
          <Badge
            label={`${approvals} | Needs your approval`}
            theme="warning"
            RenderIcon={ExclamationCircleIcon}
            size={size}
            rounding={rounding}
          />
        );
      }

      return (
        <Badge
          label={`${approvals} | Needs approvals`}
          theme="warning"
          RenderIcon={ClockIcon}
          size={size}
          rounding={rounding}
        />
      );
    }
  }
}

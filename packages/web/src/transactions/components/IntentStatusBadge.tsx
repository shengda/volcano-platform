import { TransactionStatus } from "../../gql/generated/graphql";
import { Badge } from "../../ui/components/Badge";
import { BadgeRounding, BadgeSize } from "../../ui/components/Badge.types";
import { ExclamationCircleIcon as ExclamationCircleIconOutline } from "@heroicons/react/24/outline";
import {
  CheckIcon,
  ClockIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/solid";

/**
 * Renders a {@link Badge}, showing details of the status of the given
 * intent.
 */
export function IntentStatusBadge({
  size,
  rounding,
  status,
}: Readonly<{
  size?: BadgeSize;
  rounding?: BadgeRounding;
  status: TransactionStatus;
}>) {
  switch (status) {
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
      // TODO: show the number of approvals needed
      return (
        <Badge
          label={"Needs approvals"}
          theme="warning"
          RenderIcon={ClockIcon}
          size={size}
          rounding={rounding}
        />
      );
    }
    default:
      return null;
  }
}

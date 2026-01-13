import { SafeIntentStatus } from "../../gql/generated/graphql";
import { Badge } from "../../ui/components/Badge";
import { BadgeRounding, BadgeSize } from "../../ui/components/Badge.types";
import { ExclamationCircleIcon as ExclamationCircleIconOutline } from "@heroicons/react/24/outline";
import {
  CheckIcon,
  ClockIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/solid";

export function IntentActionStatusBadge({
  size,
  rounding,
  status,
}: Readonly<{
  size?: BadgeSize;
  rounding?: BadgeRounding;
  status: SafeIntentStatus;
}>) {
  switch (status) {
    case SafeIntentStatus.Proposed: {
      return (
        <Badge
          label="Signatures required"
          theme="warning"
          RenderIcon={ClockIcon}
          size={size}
          rounding={rounding}
        />
      );
    }
    case SafeIntentStatus.Active: {
      return (
        <Badge
          label="Intent active"
          theme="success"
          RenderIcon={CheckIcon}
          size="lg"
          rounding="square"
        />
      );
    }
    case SafeIntentStatus.Cancelled: {
      return (
        <Badge
          label="Cancelled"
          theme="danger"
          RenderIcon={ExclamationCircleIconOutline}
          size={size}
          rounding={rounding}
        />
      );
    }
    case SafeIntentStatus.Complete: {
      return (
        <Badge
          label="Intent complete"
          theme="information"
          RenderIcon={ExclamationCircleIcon}
          size="lg"
          rounding="square"
        />
      );
    }
    default:
      return null;
  }
}

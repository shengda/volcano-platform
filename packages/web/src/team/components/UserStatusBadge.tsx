import { MemberStatus } from "../../gql/generated/graphql";
import { Badge, BadgeTheme } from "../../ui";

function getStatusValues(
  status: UserStatusBadgeType,
): Readonly<{ label: string; theme: BadgeTheme }> {
  switch (status) {
    case MemberStatus.Active:
      return {
        label: "Active",
        theme: "success",
      };
    case MemberStatus.Deactivated:
      return {
        label: "Deactivated",
        theme: "danger",
      };
    case "Pending":
      return {
        label: "Pending",
        theme: "warning",
      };
  }
}

export const UserStatusBadge = ({
  status,
}: {
  status: UserStatusBadgeType;
}) => {
  const { label, theme } = getStatusValues(status);
  return <Badge label={label} theme={theme} />;
};

export type UserStatusBadgeType = MemberStatus | "Pending";

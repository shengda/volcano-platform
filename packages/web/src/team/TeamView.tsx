import { Invitation, RolePermissionType } from "../gql/generated/graphql.ts";
import { CLIENT_NOT_CONFIGURED, graphql, useQueryFunc } from "../gql/index.ts";
import { useUserHasPermissions } from "../organization/hooks/useUserHasPermissions.ts";
import { LinkOrganization, useOrganization } from "../organization/index.ts";
import { PageWrapper } from "../ui/components/PageWrapper.tsx";
import { Avatar, Button, Card, InputText, Tabs } from "../ui/index.ts";
import { TeamMembers } from "./components/TeamMembers.tsx";
import { RectangleGroupIcon } from "@heroicons/react/16/solid";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { UserGroupIcon, UserIcon } from "@heroicons/react/24/solid";
import React, { ChangeEvent, useEffect, useMemo, useState } from "react";
import { twMerge } from "tailwind-merge";

//
// #region InternalTeamView
//

const TEAM_TABS = [
  {
    label: "Team Members",
    Icon: UserIcon,
  },
  {
    label: "User Groups (soon)",
    Icon: UserGroupIcon,
    disabled: true,
  },
];

export const TeamView = () => {
  const { queryFunc: getPendingInvitations } = useQueryFunc(
    PENDING_INVITATIONS_DOC,
  );
  const { orgName, orgId = "", members } = useOrganization();
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  const [pendingInvitations, setPendingInvitations] = useState<Invitation[]>(
    [],
  );

  const hasPermissions = useUserHasPermissions();

  const [searchTerm, setSearchTerm] = useState("");

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm?.(e.target.value);
  };

  useEffect(() => {
    getPendingInvitations({ orgId }).then((invitations) => {
      if (invitations === CLIENT_NOT_CONFIGURED)
        throw new Error("Client not configured");
      setPendingInvitations(
        invitations.pendingInvitations.invitations as Invitation[],
      );
    });
  }, [getPendingInvitations, orgId]);

  const actions = useMemo(() => {
    if (hasPermissions([RolePermissionType.InviteUser]))
      return [
        <Button variant="outlinedNoBorder" size="sm" className="h-9" disabled>
          Add Group
        </Button>,
        <LinkOrganization to="/team/member/new">
          <Button size="sm" variant="outlinedNoBorder">
            Invite Member
          </Button>
        </LinkOrganization>,
      ];

    return [];
  }, [hasPermissions]);

  return (
    <PageWrapper title="Team" className="flex flex-col gap-xs">
      <Card>
        <div className="flex items-center space-x-2">
          <Avatar
            size="md"
            renderPlaceholder={() => (
              <div className="flex h-full w-full items-center justify-center">
                <RectangleGroupIcon className="size-5" />
              </div>
            )}
          />
          <div className="flex flex-col space-y-1">
            <span className="text-sm text-body">{orgName}</span>
            <span className="text-xs font-medium text-muted">
              {members?.length} members
            </span>
          </div>
        </div>
      </Card>
      <Card className="flex items-center justify-between gap-xs">
        <Tabs
          tabs={TEAM_TABS}
          activeTabIndex={activeTabIndex}
          onTabClick={setActiveTabIndex}
          dropdownItems={actions}
        />
        <InputText
          className={twMerge("flex-1")}
          leftIcon={
            <MagnifyingGlassIcon className="size-5 text-action-tertiary-disabled" />
          }
          value={searchTerm}
          placeholder={
            !searchTerm ? "Search by asset type, address, or user" : ""
          }
          onChange={handleSearchChange}
        />
      </Card>
      {(() => {
        switch (activeTabIndex) {
          case 0:
            return (
              <div className="min-h-max">
                <TeamMembers
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  pendingInvitations={pendingInvitations ?? []}
                />
              </div>
            );
          case 1:
            return <div>Groups</div>;
          default:
            return null;
        }
      })()}
    </PageWrapper>
  );
};

const PENDING_INVITATIONS_DOC = graphql(`
  query PendingInvitationsQuery($orgId: OrganizationId!) {
    pendingInvitations(orgId: $orgId) {
      invitations {
        id
        email
        firstName
        lastName
        role {
          name
        }
        status
      }
    }
  }
`);

import { useOrganizationContacts } from "../address-book/hooks/useOrganizationContacts.ts";
import { useOrganizationWallets } from "../address-book/hooks/useOrganizationWallets.ts";
import {
  MemberStatus,
  RolePermissionType,
  RoleType,
} from "../gql/generated/graphql.ts";
import { graphql } from "../gql/index.ts";
import { useUserHasPermissions } from "../organization/hooks/useUserHasPermissions.ts";
import { LinkOrganization, useOrganization } from "../organization/index.ts";
import { SafesTable, UserSafeRole } from "../safes/components/SafesTable.tsx";
import { useOrganizationSafesWithDelegates } from "../safes/hooks/useOrganizationSafesWithDelegates.ts";
import { CopyButton } from "../ui/components/CopyButton.tsx";
import {
  FeedbackModal,
  FeedbackModalProps,
} from "../ui/components/FeedbackModal.tsx";
import { PageWrapper } from "../ui/components/PageWrapper.tsx";
import { RoleSelectInput } from "../ui/components/RoleSelectInput.tsx";
import { Tooltip } from "../ui/components/Tooltip.tsx";
import { UserInfo } from "../ui/components/UserInfo.tsx";
import { Button, Card, Divider, MetamaskIcon, Table } from "../ui/index.ts";
import { cardClasses } from "../utils/constants.ts";
import { truncate } from "../utils/strings.ts";
import { UserStatusBadge } from "./components/UserStatusBadge.tsx";
import { MEMBER_DOC } from "./docs.ts";
import { useCurrentMember } from "./hooks/useCurrentMember.ts";
import { useMutation, useQuery } from "@apollo/client";
import { Address } from "@fountain/protocol-sdk/src/types/Address.ts";
import {
  CheckIcon,
  ChevronDoubleRightIcon,
  PencilIcon,
  XMarkIcon,
} from "@heroicons/react/16/solid";
import { ColumnDef } from "@tanstack/react-table";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { twMerge } from "tailwind-merge";

//
// #region MemberContactDetails {{{
//

type MemberContactDetails = Readonly<{
  walletName: string;
  walletAddress: string;
  signing: boolean;
  depositDest: boolean;
  id: string;
}>;

const MEMBER_CONTACT_DETAILS_COLUMNS: ColumnDef<MemberContactDetails>[] = [
  {
    accessorKey: "walletName",
    header: () => "Wallet Name",
    cell: ({ row }) => (
      <div className="flex h-8 items-center border-r border-secondary">
        <p className="text-sm font-medium text-body">
          {row?.original.walletName}
        </p>
      </div>
    ),
    enableSorting: false,
  },
  {
    accessorKey: "walletAddress",
    header: () => "Address",
    cell: ({ row }) => (
      <div className="flex h-8 items-center space-x-2 border-r border-secondary">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-body">
            {truncate(row.original.walletAddress)}
          </span>
          <CopyButton content={row.original.walletAddress} />
        </div>
        <span className="text-action-secondary-hover">|</span>
        <div className="flex items-center space-x-2">
          <MetamaskIcon className="h-5 w-5" />
          <span className="text-sm font-medium text-body">Metamask</span>
        </div>
      </div>
    ),
    enableSorting: false,
  },
  {
    accessorKey: "signing",
    header: () => "Signing",
    cell: ({ row }) => {
      return (
        <div className="flex h-8 items-center border-r border-secondary">
          {row?.original?.signing ? (
            <CheckIcon className="size-4 text-success" />
          ) : (
            <XMarkIcon className="size-4 text-error" />
          )}
        </div>
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: "depositDest",
    header: () => "Deposit Dest.",
    cell: ({ row }) => {
      return (
        <>
          {row.original.depositDest ? (
            <CheckIcon className="size-4 text-success" />
          ) : (
            <XMarkIcon className="size-4 text-error" />
          )}
        </>
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: "action",
    header: () => "",
    cell: ({ row }) => (
      <div className="flex justify-end">
        <LinkOrganization to={`/address-book/address/${row.original.id}`}>
          <Button variant="outlined" size="xs" className="border-action">
            <ChevronDoubleRightIcon className="size-4" />
          </Button>
        </LinkOrganization>
      </div>
    ),
    enableSorting: false,
  },
];

const MemberContactDetails = ({
  wallets,
}: {
  wallets: MemberContactDetails[];
}) => {
  const isActive = true;

  return (
    <Card>
      <span className="mb-md flex text-lg font-semibold">Contact Details</span>

      {wallets.length === 0 ? (
        <p className="text-sm font-medium text-muted">
          No wallets assigned to this member
        </p>
      ) : (
        <Table
          classes={{
            root: twMerge(!isActive && "opacity-50 pointer-events-none"),
            rowCell: "border-t-0 border-x-0 !pt-1.5 pb-3",
          }}
          columns={MEMBER_CONTACT_DETAILS_COLUMNS}
          data={wallets}
        />
      )}
    </Card>
  );
};

//
// #endregion MemberContactDetails }}}
// #region MemberView {{{
//

export const MemberView = () => {
  const { userInfo: currentMember } = useCurrentMember();
  const { userId = "" } = useParams();
  const { orgId = "", refetch: refetchOrg } = useOrganization();
  const { safes } = useOrganizationSafesWithDelegates();
  const { wallets: orgWallets } = useOrganizationWallets();
  const { contacts } = useOrganizationContacts();
  const {
    data: memberData,
    loading: isLoading,
    refetch,
  } = useQuery(MEMBER_DOC, {
    variables: { organizationId: orgId, userId },
    skip: !orgId || !userId,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [newRole, setNewRole] = useState<RoleType>();
  const userHasPermission = useUserHasPermissions();
  const [deactivateMember] = useMutation(DEACTIVATE_MEMBER);
  const [activateMember] = useMutation(ACTIVATE_MEMBER);
  const [updateMemberRole] = useMutation(UPDATE_MEMBER_ROLE);
  const [feedbackModalData, setFeedbackModalData] =
    useState<FeedbackModalProps>({
      isOpen: false,
      onClose: () => {},
    });

  const canEditMember = userHasPermission([
    RolePermissionType.ActivateDeactivateMember,
  ]);

  const member = useMemo(() => memberData?.member, [memberData]);

  useEffect(() => {
    if (member) {
      setNewRole(member.role.name);
    }
  }, [member]);

  // Map all user wallets
  const userWallets = useMemo(() => {
    if (!orgWallets || !member) return [];
    const contact = contacts.find(
      (contact) => contact.email === member.user.email,
    );

    if (!contact) return [];

    return orgWallets
      .filter(
        (address) =>
          address.__typename === "InternalWallet" &&
          address.contact.contactId === contact.contactId,
      )
      .map((address) => ({
        walletName: address.name,
        walletAddress: address.address,
        signing: true,
        depositDest: true,
        id: address.walletId,
      }));
  }, [orgWallets, member, contacts]);

  // Map safe accounts where the user is an owner or delegate
  const attachedAccounts = useMemo(() => {
    if (!safes || !userWallets) return [];
    const userWalletAddresses = userWallets.map((wallet) =>
      Address.ofStringOrThrow(wallet.walletAddress),
    );

    const ownerSafes = safes
      .filter((safe) =>
        safe.ownerAddresses
          .map(Address.ofStringOrThrow)
          .some((own) => userWalletAddresses.includes(own)),
      )
      .map((safe) => ({ ...safe, role: "Owner" }));

    const delegateSafes = safes
      .filter((safe) =>
        safe.delegateAddresses
          .map(Address.ofStringOrThrow)
          .some((del) => userWalletAddresses.includes(del)),
      )
      .map((safe) => ({ ...safe, role: "Delegate" }));

    return [...ownerSafes, ...delegateSafes].map((safe) => ({
      ...safe,
      role: safe.role as UserSafeRole,
    }));
  }, [safes, userWallets]);

  const onCloseModal = () => {
    setFeedbackModalData({
      isOpen: false,
      onClose: () => {},
    });
    setIsEditing(false);
  };

  const refetchData = useCallback(async () => {
    await refetchOrg();
    await refetch();
  }, [refetchOrg, refetch]);

  const handleDeactivate = useCallback(async () => {
    if (!member) return;
    await deactivateMember({
      variables: {
        input: {
          organizationId: orgId,
          userId,
        },
      },
    });
    await refetchData();
    onCloseModal();
  }, [member, orgId, userId, refetchData, deactivateMember]);

  const handleActivate = useCallback(async () => {
    if (!member) return;
    await activateMember({
      variables: {
        input: {
          organizationId: orgId,
          userId,
        },
      },
    });
    await refetchData();

    onCloseModal();
  }, [member, orgId, userId, refetchData, activateMember]);

  const handleUpdateRole = useCallback(async () => {
    if (!member || !newRole) return;
    await updateMemberRole({
      variables: {
        input: {
          organizationId: orgId,
          userId,
          roleId: newRole,
        },
      },
    });

    await refetchData();
    onCloseModal();
  }, [member, newRole, orgId, userId, refetchData, updateMemberRole]);

  const hasAnAttachedAccount = attachedAccounts.length > 0;
  const isSameUser = currentMember?.user?.id === userId;
  const isDeactivated = member?.status === MemberStatus.Deactivated;
  const isMemberAdmin = member?.role.name === RoleType.Admin;

  return (
    <PageWrapper
      title=""
      breadcrumbs={[
        { link: "/team", title: "Team" },
        { link: "", title: "Member Details" },
      ]}
      className="flex flex-col gap-md"
      loading={isLoading}
      loadingText="Loading member information..."
    >
      {member && (
        <>
          <Card className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <UserInfo
                name={`${member.user.firstName} ${member.user.lastName}`}
                metaInfo={member.user.email}
                avatarSize="md"
                classes={{
                  userName: "text-sm font-normal text-body mb-3xs",
                  detail: "text-xs font-medium text-muted",
                  avatar: "mr-2xs",
                }}
              />
              <Divider variant="vertical" className="h-10" />
              <div className="flex flex-col gap-1">
                <p className="text-xs font-medium text-muted">Role</p>
                {isEditing ? (
                  <RoleSelectInput
                    value={newRole}
                    onChange={setNewRole}
                    className="w-32"
                  />
                ) : (
                  <span className="text-sm text-body">{member.role.name}</span>
                )}
              </div>
              <Divider variant="vertical" className="h-10" />
              <div className="flex flex-col gap-1">
                <p className="text-xs font-medium text-muted">Status</p>
                <UserStatusBadge status={member.status} />
              </div>
            </div>
            {canEditMember &&
              !isMemberAdmin &&
              !isSameUser &&
              !isDeactivated && (
                <div className="flex items-center gap-2">
                  {!isEditing && (
                    <Button
                      variant="outlined"
                      className="border-action"
                      LeftIcon={<PencilIcon className="size-3.5" />}
                      onClick={() => setIsEditing(true)}
                    >
                      Edit
                    </Button>
                  )}
                  {isEditing && (
                    <>
                      <Tooltip
                        title={
                          hasAnAttachedAccount
                            ? "You can't deactivate a member with attached Safe Accounts"
                            : "The member will no longer have access to the organization"
                        }
                      >
                        <Button
                          variant="outlined"
                          className="border-error"
                          disabled={hasAnAttachedAccount}
                          onClick={() => {
                            setFeedbackModalData({
                              ...getFeedbackModalData(
                                "deactivate",
                                onCloseModal,
                              ),
                              primaryButton: {
                                label: "Deactivate",
                                onClick: handleDeactivate,
                              },
                            });
                          }}
                        >
                          Deactivate
                        </Button>
                      </Tooltip>
                      <Button
                        variant="outlined"
                        onClick={() => {
                          setIsEditing(false);
                          setNewRole(member.role.name);
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        disabled={newRole === member.role.name}
                        onClick={() => {
                          setFeedbackModalData({
                            ...getFeedbackModalData(
                              "role-change",
                              onCloseModal,
                            ),
                            primaryButton: {
                              label: "Change Role",
                              onClick: handleUpdateRole,
                            },
                          });
                        }}
                      >
                        Save
                      </Button>
                    </>
                  )}
                </div>
              )}
            {canEditMember && isDeactivated && (
              <Button
                variant="outlined"
                onClick={() => {
                  setFeedbackModalData({
                    ...getFeedbackModalData("activate", onCloseModal),
                    primaryButton: {
                      label: "Activate",
                      onClick: handleActivate,
                    },
                  });
                }}
              >
                Activate User
              </Button>
            )}
          </Card>

          <MemberContactDetails wallets={userWallets} />
          <div className="flex flex-col space-y-5">
            <div className={twMerge("flex flex-col space-y-6", cardClasses)}>
              <span className="flex text-lg font-semibold">
                Attached Account
              </span>
              {attachedAccounts.length === 0 ? (
                <p className="text-sm font-medium text-muted">
                  No accounts attached to this member
                </p>
              ) : (
                <SafesTable safes={attachedAccounts} showRole />
              )}
            </div>
          </div>
          <div className={twMerge("flex flex-col space-y-6", cardClasses)}>
            <div className="flex items-center space-x-3">
              <span className="flex text-lg font-semibold">User Groups</span>
            </div>
            <p className="text-sm font-medium text-muted">
              No groups assigned to this member
            </p>
          </div>
          <FeedbackModal {...feedbackModalData} />
        </>
      )}
    </PageWrapper>
  );
};

const DEACTIVATE_MEMBER = graphql(`
  mutation DeactivateMember($input: UpdateMemberStatusInput!) {
    deactivateMember(input: $input)
  }
`);

const ACTIVATE_MEMBER = graphql(`
  mutation ActivateMember($input: UpdateMemberStatusInput!) {
    activateMember(input: $input)
  }
`);

const UPDATE_MEMBER_ROLE = graphql(`
  mutation UpdateMemberRole($input: UpdateMemberRoleInput!) {
    updateMemberRole(input: $input)
  }
`);

// Function to get the feedback modal data according to each action
function getFeedbackModalData(
  action: "activate" | "deactivate" | "role-change",
  onCloseModal: () => void,
): FeedbackModalProps {
  switch (action) {
    case "activate":
      return {
        variant: "info",
        title: "Activate Member",
        description: (
          <div>
            <p>Are you sure you want to activate this member?</p>
            <p>The member will have access to the organization.</p>
          </div>
        ),
        onClose: onCloseModal,
        isOpen: true,
      };
    case "deactivate":
      return {
        variant: "error",
        title: "Deactivate Member",
        description: (
          <div>
            <p>Are you sure you want to deactivate this member?</p>
            <p>The member will no longer have access to the organization.</p>
          </div>
        ),
        onClose: onCloseModal,
        isOpen: true,
      };
    case "role-change":
      return {
        variant: "info",
        title: "Change Role",
        description: (
          <div>
            <p>Are you sure you want to change this member's role?</p>
            <p>
              The member will have access to the organization with the new role.
            </p>
          </div>
        ),
        onClose: onCloseModal,
        isOpen: true,
      };
  }
}

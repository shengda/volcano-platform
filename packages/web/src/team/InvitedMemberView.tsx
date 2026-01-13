import { CLIENT_NOT_CONFIGURED, graphql, useQueryFunc } from "../gql";
import {
  InvitationByIdQuery,
  RolePermissionType,
} from "../gql/generated/graphql";
import { useNavigateOrg } from "../organization";
import { useUserHasPermissions } from "../organization/hooks/useUserHasPermissions";
import { Alert, Avatar, Badge, Button, useAlert } from "../ui";
import { AlertVariants } from "../ui/components/Alert.types";
import { FeedbackModal } from "../ui/components/FeedbackModal";
import { HeaderInformation } from "../ui/components/HeaderInformation";
import { PageWrapper } from "../ui/components/PageWrapper";
import { titleCase } from "../utils";
import { noop } from "../utils/hooks/helper";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

export const InvitedMemberView = () => {
  const { invitationId = "" } = useParams();
  const navigate = useNavigateOrg();
  const openAlert = useAlert();
  const hasPermissions = useUserHasPermissions();

  const { queryFunc: getInvitation, isLoading } = useQueryFunc(INVITATION_DOC);
  const { queryFunc: deleteInvitation, isLoading: loadingDelete } =
    useQueryFunc(DELETE_INVITE_DOC);
  const { queryFunc: resendInvitation, isLoading: loadingResend } =
    useQueryFunc(RESEND_INVITE_DOC);

  const [invitation, setInvitation] = useState<
    InvitationByIdQuery["invitation"] | null
  >(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [timeSinceLastResend, setTimeSinceLastResend] = useState<number | null>(
    null,
  );

  useEffect(() => {
    getInvitation({ id: invitationId }).then((res) => {
      if (res === CLIENT_NOT_CONFIGURED)
        throw new Error("Client not configured");

      setInvitation(res.invitation);
    });
  }, [invitationId, getInvitation]);

  const handleCancel = useCallback(() => {
    deleteInvitation({ id: invitationId }).then((res) => {
      if (res === CLIENT_NOT_CONFIGURED)
        throw new Error("Client not configured");

      setCancelModalOpen(false);
      openAlert({
        type: "success",
        title: "Invitation has been cancelled",
        message: "The invitation has been successfully cancelled.",
      });
      navigate("/team");
    });
  }, [deleteInvitation, invitationId, navigate, openAlert]);

  const handleResend = useCallback(() => {
    resendInvitation({ id: invitationId }).then((res) => {
      if (res === CLIENT_NOT_CONFIGURED)
        throw new Error("Client not configured");

      openAlert({
        type: "success",
        title: "Invitation has been resent",
        message: "We have resent the email invitation to the invited member.",
      });
      setTimeSinceLastResend(Date.now());
    });
  }, [invitationId, openAlert, resendInvitation]);

  const isResendDisabled =
    timeSinceLastResend && Date.now() - timeSinceLastResend < 60000;

  const actionsByRole = useMemo(() => {
    if (hasPermissions([RolePermissionType.InviteUser]))
      return [
        <Button
          size="sm"
          type="button"
          variant="outlined"
          onClick={() => setCancelModalOpen(true)}
        >
          Cancel
        </Button>,
        <Button
          size="sm"
          type="button"
          onClick={handleResend}
          disabled={Boolean(isResendDisabled)}
          loading={loadingResend}
        >
          Resend
        </Button>,
      ];

    return [];
  }, [handleResend, hasPermissions, isResendDisabled, loadingResend]);

  return (
    <PageWrapper
      title=""
      breadcrumbs={[
        { link: "/team", title: "Team" },
        { link: "", title: "Invited Member" },
      ]}
      loading={isLoading}
    >
      {invitation && (
        <HeaderInformation
          data={[
            {
              value: (
                <div className="flex h-full items-center gap-xs border-r">
                  <Avatar />
                  <p className="text-sm text-body">{invitation.email}</p>
                </div>
              ),
            },
            {
              value: (
                <div className="flex items-center gap-xs border-r">
                  <p className="text-small text-body">
                    {titleCase(invitation.role.name)}
                  </p>
                </div>
              ),
              label: "Role",
            },
            {
              value: <Badge label="Pending" theme="warning" size="sm" />,
              label: "Status",
            },
          ]}
          actions={actionsByRole}
        />
      )}
      {isResendDisabled && (
        <Alert
          onCtaClick={noop}
          onDismiss={noop}
          variant={AlertVariants.SUCCESS}
          classes={{ root: "mt-sm" }}
          desc={
            <div className="flex w-full items-center justify-between">
              <p className="text-sm font-semibold text-success">
                The invitation has been resent
              </p>
              <p className="text-sm font-semibold text-success">
                Resend after 01:00
              </p>
            </div>
          }
        />
      )}
      <FeedbackModal
        title="Cancel Invitation"
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        description="Are you sure you want to cancel this invitation?"
        variant="error"
        primaryButton={{
          label: "Cancel Invitation",
          onClick: handleCancel,
        }}
        secondaryButton={{
          label: "Close",
          onClick: () => setCancelModalOpen(false),
        }}
        loadingText={loadingDelete ? "Cancelling" : ""}
      />
    </PageWrapper>
  );
};

const INVITATION_DOC = graphql(`
  query InvitationById($id: InvitationId!) {
    invitation(id: $id) {
      firstName
      lastName
      email
      role {
        name
      }
      status
    }
  }
`);

const DELETE_INVITE_DOC = graphql(`
  mutation DeleteInvite($id: InvitationId!) {
    deleteInvite(id: $id)
  }
`);
const RESEND_INVITE_DOC = graphql(`
  mutation ResendInvite($id: InvitationId!) {
    resendInvite(id: $id)
  }
`);

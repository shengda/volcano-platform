import { CLIENT_NOT_CONFIGURED, graphql, useQueryFunc } from "../gql";
import { InviteUserInput, RoleType } from "../gql/generated/graphql";
import { useNavigateOrg, useOrganization } from "../organization";
import {
  Avatar,
  Button,
  Card,
  InputText,
  MAX_EMAIL_LENGTH,
  useAlert,
} from "../ui";
import { PageWrapper } from "../ui/components/PageWrapper";
import { RoleSelectInput } from "../ui/components/RoleSelectInput";
import { useCustomFieldArray } from "../utils/hooks/useCustomFormArray";
import { Arrays } from "@fountain/common/src/Arrays";
import { Email } from "@fountain/common/src/Email";
import { PlusIcon, TrashIcon } from "@heroicons/react/16/solid";
import { ChangeEvent, useCallback, useEffect, useMemo, useState } from "react";

export const InviteMemberView = () => {
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const openAlert = useAlert();
  const navigate = useNavigateOrg();
  const { orgId, members } = useOrganization();

  const { formFields, handleChange, appendField, removeField } =
    useCustomFieldArray<Invitation>({});

  const { queryFunc: inviteMember, isLoading } =
    useQueryFunc(INVITE_MEMBER_DOC);
  const {
    queryFunc: getPendingInvitations,
    isLoading: loadingPendingInvitations,
  } = useQueryFunc(PENDING_INVITATIONS_DOC);

  const handleInputValChange =
    (key: keyof Invitation, i: number) =>
    (e: ChangeEvent<HTMLInputElement>) => {
      handleChange(key, i)(e.target.value);
    };

  const [emailsInUse, setEmailsInUse] = useState<Email[]>([]);
  useEffect(() => {
    const fetchEmailsInUse = async () => {
      if (!orgId || !members) return [];
      const result = await getPendingInvitations({
        orgId,
      });

      if (result === CLIENT_NOT_CONFIGURED)
        throw new Error("Client not configured");

      return [
        ...members.map((m) => m.user.email),
        ...result.pendingInvitations.invitations.map((inv) => inv.email),
      ];
    };
    (async () => {
      setEmailsInUse(await fetchEmailsInUse());
    })();
  }, [orgId, getPendingInvitations, members]);

  const handleSubmit = useCallback(async () => {
    inviteMember({
      input: formFields.map((inv) => ({
        email: inv.memberEmail,
        role: inv.role,
        firstName: "",
        lastName: "",
      })) as InviteUserInput[],
      organizationId: orgId ?? "",
    }).then((res) => {
      if (res === CLIENT_NOT_CONFIGURED)
        throw new Error("Client not configured");
      openAlert({
        type: "success",
        title: "Invitation has been sent",
        message: "We have sent an email invitation to everyone invited.",
      });
      navigate(`/team`);
    });
  }, [formFields, inviteMember, orgId, openAlert, navigate]);

  const areEmailsUnique = useMemo(() => {
    const values = Arrays.getUniqueValues(
      formFields.map((f) => f.memberEmail),
    ).length;
    return values === formFields.length;
  }, [formFields]);

  const isDisabled = useMemo(() => {
    if (!areEmailsUnique) return true;
    return formFields.some((f) => {
      if (!f.memberEmail || !f.role) return true;
      const emailParsed = Email.ofString(f.memberEmail);
      if (emailParsed === undefined) return true;
      if (emailsInUse.includes(emailParsed)) return true;
      return false;
    });
  }, [formFields, emailsInUse, areEmailsUnique]);

  return (
    <PageWrapper
      title=""
      breadcrumbs={[
        { link: "/team", title: "Team" },
        { link: "/", title: "Invite New Members" },
      ]}
      actions={[
        <div className="flex items-center gap-xs">
          {isDisabled && (
            <p className="text-medium text-xs text-muted">
              Please fill out all fields and ensure emails are unique
            </p>
          )}
          <Button
            size="sm"
            type="submit"
            loading={isLoading}
            disabled={isDisabled}
            onClick={handleSubmit}
          >
            Invite Members
          </Button>
        </div>,
      ]}
      className="h-screen !pb-32"
      loading={loadingPendingInvitations}
    >
      <Card>
        <div className="mb-sm flex flex-col items-center justify-start space-y-4 py-3">
          <Avatar size="2xl" type="user" />
          <div className="flex w-1/2 flex-col items-center space-y-2">
            <span className="text-center text-lg font-medium text-body">
              Invite team members
            </span>
            <span className="text-center text-sm text-body">
              Invite your team to Fountain via email.
            </span>
          </div>
        </div>
        <div className="flex flex-col space-y-5">
          {formFields.map((formValue, i) => {
            const emailParsed = Email.ofString(formValue.memberEmail ?? "");
            const isEmailInUse =
              emailParsed !== undefined
                ? emailsInUse.includes(emailParsed)
                : undefined;

            const isEmailInvalid =
              emailParsed === undefined &&
              focusedIndex !== i &&
              formValue.memberEmail !== "";

            return (
              <div key={i} className="flex items-center space-x-3">
                <InputText
                  value={formValue.memberEmail}
                  onChange={handleInputValChange("memberEmail", i)}
                  placeholder="Enter Member Email"
                  className="h-14"
                  type="email"
                  onBlur={() => setFocusedIndex(null)}
                  onFocus={() => setFocusedIndex(i)}
                  required
                  error={isEmailInUse || isEmailInvalid}
                  errorText={
                    isEmailInUse
                      ? "Email is already in use"
                      : isEmailInvalid
                        ? "Invalid Email"
                        : undefined
                  }
                  maxLength={MAX_EMAIL_LENGTH}
                />
                <RoleSelectInput
                  value={formValue.role}
                  onChange={(role) => handleChange("role", i)(role)}
                  className="h-14 min-w-40"
                />
                {formFields?.length > 1 && (
                  <TrashIcon
                    onClick={() => removeField(i)}
                    className="size-6 text-error"
                  />
                )}
              </div>
            );
          })}
        </div>
        <Button
          variant="outlined"
          onClick={appendField}
          LeftIcon={<PlusIcon className="size-4" />}
          className="mt-3"
        >
          Add another member
        </Button>
      </Card>
    </PageWrapper>
  );
};

type Invitation = Readonly<{
  memberEmail: string;
  role: RoleType;
}>;

const INVITE_MEMBER_DOC = graphql(`
  mutation InviteNewMember(
    $input: [InviteUserInput!]!
    $organizationId: OrganizationId!
  ) {
    inviteUsers(input: $input, organizationId: $organizationId) {
      email
    }
  }
`);

const PENDING_INVITATIONS_DOC = graphql(`
  query PendingEmailInvitations($orgId: OrganizationId!) {
    pendingInvitations(orgId: $orgId) {
      invitations {
        email
      }
    }
  }
`);

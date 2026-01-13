import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { graphql } from "../../gql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { cn } from "../../lib/utils";
import {
  Alert,
  Card,
  MAX_EMAIL_LENGTH,
  MAX_NAME_LENGTH,
  Table,
} from "../../ui";
import { AlertVariants } from "../../ui/components/Alert.types";
import { noop } from "../../utils/hooks/helper";
import { useMutation, useQuery } from "@apollo/client";
import { Email } from "@fountain/common/src/Email";
import { FC, useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const grantAccessDoc = graphql(`
  mutation GrantAccess($input: GrantAccessInput!) {
    grantAccess(input: $input) {
      email
      firstName
      lastName
    }
  }
`);
const ACCESS_LIST_DOC = graphql(`
  query AccessList {
    accessList {
      email
      firstName
      lastName
    }
  }
`);

const RESEND_ACCESS_EMAIL = graphql(`
  mutation ResendAccessEmail($email: Email!) {
    resendAccessEmail(email: $email) {
      email
      firstName
      lastName
    }
  }
`);
export const OnboardNewOrganizationView: FC = () => {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
  });
  const navigate = useNavigate();
  const { invalidateByDocument } = useInvalidateQueries();

  const [grantAccess, { loading }] = useMutation(grantAccessDoc, {
    onCompleted: () => {
      invalidateByDocument([ACCESS_LIST_DOC]);
      toast.success("Invitation Sent");
      setForm({ firstName: "", lastName: "", email: "" });
    },
    onError: (e) => {
      toast.error(e.message);
    },
  });

  const [resendAccessEmail, { loading: resendLoading }] = useMutation(
    RESEND_ACCESS_EMAIL,
    {
      onCompleted: () => {
        invalidateByDocument([ACCESS_LIST_DOC]);
        toast.success("Invitation Sent");
        setForm({ firstName: "", lastName: "", email: "" });
      },
      onError: (e) => {
        toast.error(e.message);
      },
    },
  );

  const { data: accessList, error } = useQuery(ACCESS_LIST_DOC);

  const onSubmit = useCallback(async () => {
    const email = Email.ofString(form.email);
    if (email === undefined) {
      toast.error("Invalid email");
      return;
    }
    if (accessList?.accessList?.find((access) => access.email === form.email)) {
      await resendAccessEmail({ variables: { email } });
      return;
    }
    await grantAccess({
      variables: {
        input: { ...form, email: Email.ofStringOrThrow(form.email) },
      },
    });
  }, [form, grantAccess, accessList, resendAccessEmail]);

  const onResend = async (email: Email) => {
    await resendAccessEmail({ variables: { email } });
  };

  const invalidEmail = useMemo(
    () => form.email !== "" && Email.ofString(form.email) === undefined,
    [form.email],
  );
  if (error) {
    return (
      <div className=" h-screen gap-xs overflow-y-scroll bg-gray-200 p-4">
        <Alert
          variant={AlertVariants.ERROR}
          onCtaClick={noop}
          onDismiss={noop}
          title="Error"
          desc={
            <div className="flex flex-col gap-3xs">
              <span>You are not authorized to view this page</span>
              <span className="underline" onClick={() => navigate("/logout")}>
                Click here to logout
              </span>
            </div>
          }
        />
      </div>
    );
  }
  return (
    <div className="flex h-screen gap-xs overflow-y-scroll bg-gray-200 p-4">
      <Card className="flex h-min w-120 flex-col items-center gap-3">
        <h1 className="mb-4 text-lg font-bold">Invite new Organization</h1>
        <Input
          placeholder="First name"
          value={form.firstName}
          onChange={(e) => setForm({ ...form, firstName: e.target.value })}
          maxLength={MAX_NAME_LENGTH}
        />
        <Input
          placeholder="Last name"
          value={form.lastName}
          onChange={(e) => setForm({ ...form, lastName: e.target.value })}
          maxLength={MAX_NAME_LENGTH}
        />
        <Input
          placeholder="Email"
          value={form.email}
          className={cn(invalidEmail && "border-red-500")}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          maxLength={MAX_EMAIL_LENGTH}
        />
        <Button
          className="mt-3 w-full"
          onClick={onSubmit}
          loading={loading}
          disabled={invalidEmail || !form.firstName || !form.lastName}
        >
          Send email
        </Button>
      </Card>

      <Card>
        <Table
          columns={[
            {
              accessorKey: "email",
              header: "Email",
              cell: ({ row }) => <span>{row.original.email}</span>,
            },
            {
              accessorKey: "firstName",
              header: "First Name",
              cell: ({ row }) => <span>{row.original.firstName}</span>,
            },
            {
              accessorKey: "lastName",
              header: "Last Name",
              cell: ({ row }) => <span>{row.original.lastName}</span>,
            },
            {
              accessorKey: "actions",
              header: "",
              cell: ({ row }) => (
                <Button
                  onClick={() => onResend(row.original.email)}
                  className="p-1"
                  loading={resendLoading}
                  size="sm"
                >
                  Resend Invitation
                </Button>
              ),
            },
          ]}
          data={accessList?.accessList ?? []}
        />
      </Card>
    </div>
  );
};

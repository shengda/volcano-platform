import { useAuth } from "../auth";
import { Button } from "../components/ui/Button";
import { graphql } from "../gql";
import { UserPendingOrgInvitationsQuery } from "../gql/generated/graphql";
import { USER_ORGANIZATIONS } from "../hooks/queries/useUserOrgs";
import {
  Card,
  Divider,
  InputText,
  LoadingScreen,
  Logo,
  LogoIcon,
  MAX_NAME_LENGTH,
} from "../ui";
import { Stepper } from "../ui/components/Stepper";
import { useQueryParams } from "../utils";
import { linkClasses } from "../utils/constants";
import { ExpiredInvitationIllustration } from "./assets/ExpiredInvitationIllustration";
import { MailSentIlustration } from "./assets/MailSentIlustration";
import { NoAccessIllustration } from "./assets/NoAccessIllustration";
import { CreateNewOrganizationForm } from "./components/CreateNewOrganizationForm";
import { InviteTeamMembersForm } from "./components/InviteTeamMembersForm";
import { useCreateNewOrganization } from "./hooks/useCreateNewOrganization";
import { useApolloClient, useMutation } from "@apollo/client";
import { useAuth0 } from "@auth0/auth0-react";
import { Email } from "@fountain/common/src/Email";
import { UserIcon } from "@heroicons/react/24/outline";
import { useQuery } from "@tanstack/react-query";
import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import { ClipLoader } from "react-spinners";
import { toast } from "sonner";

const SEND_REDIRECT_EMAIL_DOC = graphql(`
  mutation SendRedirectEmail($userId: String!) {
    resendEmailVerification(userId: $userId)
  }
`);

const MINUTE_IN_SECONDS = 60;
// This is a component that will be displayed when the user has no verified email.
// It means that the user email is not verified.
const EmailNotVerified = () => {
  const { loginWithRedirect, user } = useAuth0();
  const [sendRedirectEmail, { loading }] = useMutation(SEND_REDIRECT_EMAIL_DOC);
  const [timeSinceLastResend, setTimeSinceLastResend] = useState<number | null>(
    null,
  );
  const [remainingTime, setRemainingTime] = useState(MINUTE_IN_SECONDS);

  // Countdown to resend email
  useEffect(() => {
    if (!timeSinceLastResend) return;

    const intervalId = setInterval(() => {
      const now = Date.now();
      const elapsed = Math.floor((now - timeSinceLastResend) / 1000);
      setRemainingTime(Math.max(MINUTE_IN_SECONDS - elapsed, 0));
    }, 1000);

    return () => clearInterval(intervalId);
  }, [timeSinceLastResend]);

  const isResendDisabled = useMemo(
    () => remainingTime > 0 && remainingTime < MINUTE_IN_SECONDS,
    [remainingTime],
  );

  const onSendRedirectEmail = useCallback(async () => {
    if (!user || !user.sub || isResendDisabled) return;
    await sendRedirectEmail({
      variables: { userId: user.sub },
    });
    setTimeSinceLastResend(Date.now());
  }, [sendRedirectEmail, user, isResendDisabled]);

  return (
    <Card className="relative flex w-160  flex-col space-y-6 border-brand py-6 shadow">
      <div className="flex flex-col items-center space-y-4">
        <MailSentIlustration className="h-40 w-40" />
        <span className="text-center text-2xl font-semibold text-headings">
          Verify Your Email
        </span>
        <Divider />

        <div className="flex flex-col space-y-2 pt-4">
          <span className="text-center text-body">
            We've sent you an email to verify your email address.
          </span>
          <span className="text-center text-body">
            Please check your inbox and follow the instructions to verify your
            email.
          </span>
        </div>
        <div className="flex flex-col pt-4">
          <Button
            className="w-90 font-semibold"
            size="lg"
            onClick={() => loginWithRedirect()}
          >
            I verified my email
          </Button>
        </div>
        <div className="flex items-center gap-xs">
          <p className="text-sm font-medium text-muted">
            You didn't receive it?{" "}
            <span
              className="cursor-pointer font-semibold underline"
              onClick={onSendRedirectEmail}
            >
              Resend Verification Email
            </span>
            .
          </p>
          {loading && <ClipLoader color="#2563EB" size={16} />}
        </div>
        {isResendDisabled && (
          <div className="flex w-full items-center justify-center gap-6">
            <p className="text-sm font-semibold text-success">
              Verification email sent
            </p>
            <p className="text-sm font-semibold text-success">
              Resend after {remainingTime}s
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};

// This is a component that will be displayed when the user has pending invitations.
// It means that the user email is associated with some pending invitations.
const PendingInvitation = ({
  invite,
}: {
  invite:
    | UserPendingOrgInvitationsQuery["userPendingInvitations"][number]
    | null;
}) => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [acceptInvite, { loading }] = useMutation(ACCEPT_INVITATION, {
    onCompleted: (v) => {
      // Accept the invitation and set the user with the id
      setUser(v.acceptInvite.id);
      navigate(`/organization/${invite?.organization.id}`);
    },
    onError: () => {
      toast.error("An error occurred with your invitation", {
        description: "If the problem persists, please contact support.",
      });
    },
  });

  const onSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!invite) return;
      await acceptInvite({
        variables: {
          input: {
            id: invite.id,
            firstName,
            lastName,
          },
        },
      });
    },
    [acceptInvite, firstName, invite, lastName],
  );

  return (
    <Card className="flex w-150 flex-col space-y-6 py-6 shadow">
      <div className="flex flex-col items-center space-y-4">
        <Logo />
        <div className="flex flex-col space-y-2">
          <span className="text-center text-lg font-semibold text-headings">
            You've been invited
          </span>

          <span className="text-center text-sm text-body">
            {invite?.invitedByUser.firstName} {invite?.invitedByUser.lastName}{" "}
            has invited you to join{" "}
            <span className="font-semibold">{invite?.organization.name}</span>.
          </span>
          <span className="text-center text-sm text-body">
            Accept the invitation to join the organization.
          </span>
        </div>
        <Divider />
        <form className="flex flex-col space-y-3 pt-3" onSubmit={onSubmit}>
          <InputText
            placeholder="First Name"
            leftIcon={<UserIcon className="h-5 w-5 text-icon-disabled" />}
            className="w-96"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            showLabel={false}
            required
            maxLength={MAX_NAME_LENGTH}
          />
          <InputText
            placeholder="Last Name"
            leftIcon={<UserIcon className="h-5 w-5 text-icon-disabled" />}
            className="w-96"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            showLabel={false}
            required
            maxLength={MAX_NAME_LENGTH}
          />
          <div className="pt-4">
            <Button
              size="lg"
              className="w-96"
              type="submit"
              disabled={!firstName || !lastName}
              loading={loading}
            >
              Accept Invitation{" "}
            </Button>
          </div>
        </form>
        <span className="w-90 text-center text-sm text-body">
          By continuing, you agree to Fountain’s{" "}
          <a className={linkClasses}>Terms & Conditions</a> and{" "}
          <a className={linkClasses}>Privacy Policy.</a>
        </span>
      </div>
    </Card>
  );
};

const ACCEPT_INVITATION = graphql(`
  mutation AcceptInvitation($input: InviteAcceptInput!) {
    acceptInvite(input: $input) {
      id
      email
    }
  }
`);

// This is a component that will be displayed when the user has no access.
// It means that the user email is not associated with any organization, neither the access list or pending invitations.
const NoAccess = () => {
  return (
    <Card className="relative flex w-160  flex-col space-y-6 border-brand py-6 shadow">
      <div className="flex flex-col items-center space-y-4">
        <NoAccessIllustration className="h-40 w-40" />
        <span className="text-center text-2xl font-semibold text-headings">
          Sorry, you don't have access
        </span>
        <Divider />

        <div className="flex flex-col space-y-2 pt-4">
          <p className="text-center text-body">
            You don't have access to this organization.
            <br />
            Please contact Fountain to get access.
          </p>
        </div>
        <div className="flex flex-col pt-4">
          <a
            href="https://wqs1xmoq06z.typeform.com/to/QYnoHuyL"
            target="_blank"
            rel="noreferrer"
          >
            <Button className="font-semibold" size="lg">
              Request access
            </Button>
          </a>
        </div>
        <p className="text-sm font-medium text-muted">
          Wrong email?{" "}
          <Link to="/logout" className="font-semibold underline">
            {" "}
            Log out
          </Link>
        </p>
      </div>
    </Card>
  );
};

// This is a component that will be displayed when the user is listed in the access list.
const CreateNewOrganization = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [formValues, setFormValues] = useState({
    firstName: "",
    lastName: "",
    companyName: "",
  });
  const [orgId, setOrgId] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleInputValChange =
    (key: keyof typeof formValues) => (e: ChangeEvent<HTMLInputElement>) => {
      setFormValues({ ...formValues, [key]: e.target.value });
    };

  const isButtonDisabled = useMemo(() => {
    if (activeStep === 0) {
      return (
        !formValues.firstName || !formValues.lastName || !formValues.companyName
      );
    }

    return false;
  }, [formValues, activeStep]);

  const { createNewOrganization, isLoading: isCompanyLoading } =
    useCreateNewOrganization();
  const handleCreateOrganization = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      const orgId = await createNewOrganization({
        firstName: formValues.firstName,
        lastName: formValues.lastName,
        organizationName: formValues.companyName,
      });
      if (orgId) {
        setActiveStep(1);
        setOrgId(orgId);
      }
    },
    [formValues, createNewOrganization],
  );

  return (
    <Card className="flex w-150 flex-col space-y-6  py-9 shadow">
      <div className="flex flex-col items-center space-y-4">
        <Logo />
        <div className="flex flex-col gap-2xs space-y-2">
          <span className="text-center text-xl font-semibold text-headings">
            Create a New Organization
          </span>

          <span className="text-center text-body">
            Build your secure smart wallet infrastructure.
          </span>
        </div>
        <Divider />

        <div className="flex  items-center justify-center py-4">
          <Stepper
            activeStepIndex={activeStep}
            classes={{ root: "w-80", title: "text-nowrap" }}
            addTrailMargin
            steps={[
              {
                id: 0,
                title: "Create Organization",
              },
              {
                id: 1,
                title: "Invite Your Team",
              },
            ]}
          />
        </div>

        {activeStep === 0 && (
          <>
            <CreateNewOrganizationForm
              disabled={isButtonDisabled}
              loading={isCompanyLoading}
              formValues={formValues}
              onSubmit={handleCreateOrganization}
              handleInputValChange={handleInputValChange}
            />
            <span className="w-90 text-center text-sm text-body">
              By continuing, you agree to Fountain’s{" "}
              <a className={linkClasses}>Terms & Conditions</a> and{" "}
              <a className={linkClasses}>Privacy Policy.</a>
            </span>
          </>
        )}
        {activeStep === 1 && orgId && (
          <InviteTeamMembersForm
            organizationId={orgId}
            handleNextStep={() => {
              navigate(`/organization/${orgId}`);
              toast.success("Organization created successfully");
            }}
          />
        )}
      </div>
    </Card>
  );
};

const InvitationExpired = () => {
  return (
    <Card className="relative flex w-160  flex-col space-y-6 border-brand py-6 shadow">
      <div className="flex flex-col items-center space-y-4">
        <ExpiredInvitationIllustration className="h-40 w-40" />
        <span className="text-center text-2xl font-semibold text-headings">
          Invitation Expired
        </span>
        <Divider />

        <div className="flex flex-col space-y-2 pt-4">
          <span className="text-center text-body">
            The invitation has expired.
          </span>
          <span className="text-center text-body">
            Please ask your administrator to send you a new invitation.
          </span>
        </div>
      </div>

      <div className="flex items-center justify-center">
        <Link to="/logout">
          <Button variant="outline">Log out</Button>
        </Link>
      </div>
    </Card>
  );
};

//
// #region OnboardingView
//

export const OnboardingView = () => {
  const queryParams = useQueryParams();
  const emailVerifiedMessage = queryParams.get("message");
  const {
    isLoading: isAuthLoading,
    isAuth0Authenticated,
    isFountainAuthenticated,
  } = useAuth();
  const { user: auth0User, loginWithRedirect, isLoading } = useAuth0();
  const navigate = useNavigate();
  const client = useApolloClient();

  const { data, isLoading: loading } = useQuery({
    queryKey: ["verify-onboarding", isAuthLoading, isLoading],
    queryFn: async () => {
      if (isAuthLoading || isLoading) return null;
      try {
        // Check if the user is authenticated in Auth0
        if (!isAuth0Authenticated || !auth0User) {
          toast.error("You are not authenticated");
          navigate("/logout-sign-up");
          return null;
        }

        if (isFountainAuthenticated) {
          // Check if the user already has an organization
          // If the user has an organization, redirect to the dashboard
          const orgs = await client.query({ query: USER_ORGANIZATIONS });
          if (
            orgs.data.userOrganizations.length > 0 &&
            orgs.data.userOrganizations[0] !== undefined
          ) {
            navigate(`/organization/${orgs.data.userOrganizations[0].id}`);
            return null;
          }
        }

        const email = Email.ofString(String(auth0User.email));
        // This validation is only for type safety, it should never happen
        if (email === undefined) {
          toast.error("Invalid email");
          navigate("/logout");
          return null;
        }

        // Check if the user has pending invitations
        const userInvitations = await client.query({
          query: USER_PENDING_INVITATIONS,
          variables: { email },
        });
        const invitations = userInvitations.data.userPendingInvitations;

        if (invitations.length > 0 && invitations[0] !== undefined) {
          if (auth0User.email_verified === false)
            return { userCase: "email-not-verified" as const };

          // sort invitations by expiry date to get the latest invitation at top
          const invitationsByExpiry = [...invitations].sort((a, b) => {
            const dateA = new Date(a.expiry);
            const dateB = new Date(b.expiry);
            return -dateA.getTime() + dateB.getTime();
          });

          const latestInvitation = invitationsByExpiry[0];
          if (latestInvitation) {
            const expiry = new Date(latestInvitation.expiry);
            // the best invitation has expired
            if (new Date() > expiry)
              return { userCase: "invitation-expired" as const };

            // user has a valid invitation
            return {
              userCase: "pending-invitation" as const,
              invite: latestInvitation,
            };
          }
        }

        // Check if the user is listed in the access list
        const emailAccess = await client.query({
          query: EMAIL_ACCESS_DOC,
          variables: { email },
          // dont need to throw error here
          // just need to show the appropriate message/ui
          errorPolicy: "ignore",
        });
        if (emailAccess.data?.emailAccess.email === email) {
          if (auth0User.email_verified === false) {
            return { userCase: "email-not-verified" as const };
          }
          return { userCase: "access-list" as const };
        }

        // If the user is not listed in the access list and has no pending invitations
        // It means that the user has no access to Fountain.
        return { userCase: "no-access" as const };
      } catch (error) {
        console.error(error);
        toast.error("An error occurred");
        return null;
      }
    },
  });

  const { userCase, invite } = data ?? { userCase: "no-access" as const };

  useEffect(() => {
    // Email was verified, so we re-authenticate the user
    if (emailVerifiedMessage) {
      toast.success("Email verified successfully");
      loginWithRedirect();
    }
  }, [emailVerifiedMessage, loginWithRedirect]);

  if (isAuthLoading || isLoading || loading) {
    return <LoadingScreen />;
  }
  return (
    <div className="relative flex h-screen w-screen items-center justify-center overflow-x-scroll bg-secondary">
      <div className="absolute left-5 top-5">
        <Link to="/logout">
          <LogoIcon />
        </Link>
      </div>

      {(() => {
        switch (userCase) {
          case "access-list":
            return <CreateNewOrganization />;
          case "pending-invitation":
            return <PendingInvitation invite={invite ?? null} />;
          case "no-access":
            return <NoAccess />;
          case "email-not-verified":
            return <EmailNotVerified />;
          case "invitation-expired":
            return <InvitationExpired />;
        }
      })()}
    </div>
  );
};

const EMAIL_ACCESS_DOC = graphql(`
  query EmailAccessList($email: Email!) {
    emailAccess(email: $email) {
      firstName
      lastName
      email
    }
  }
`);

const USER_PENDING_INVITATIONS = graphql(`
  query UserPendingOrgInvitations($email: Email!) {
    userPendingInvitations(email: $email) {
      id
      firstName
      lastName
      email
      status
      expiry
      role {
        name
      }
      organization {
        name
        id
      }
      invitedByUser {
        email
        firstName
        lastName
      }
    }
  }
`);

//
// #endregion OnboardingView
//

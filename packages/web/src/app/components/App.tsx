import { AddressBookView } from "../../address-book/AddressBookView";
import { AddressGroupView } from "../../address-book/AddressGroupView";
import { AddressView } from "../../address-book/AddressView";
import { ContactView } from "../../address-book/ContactView";
import { CreateAddressGroupView } from "../../address-book/CreateAddressGroupView";
import { CreateAddressView } from "../../address-book/CreateAddressView";
import { CreateContactView } from "../../address-book/CreateContactView";
import { OnboardNewOrganizationView } from "../../admin-dashboard";
import {
  AuthProvider,
  InternalAuthProvider,
  Login,
  Logout,
  ProtectedAuthenticatedRoute,
} from "../../auth";
import { LogoutSignUp } from "../../auth/components/LogoutSignUp";
import { WrappedAutomationExecutionView } from "../../automations/AutomationExecutionView";
import { AutomationView } from "../../automations/AutomationView";
import { AutomationsView } from "../../automations/AutomationsView";
import { PlaygroundWrapper } from "../../automations/Playground";
import { TemplateBuilder } from "../../automations/TemplateBuilder";
import { TemplateEdit } from "../../automations/TemplateEdit";
import { TemplatesView } from "../../automations/TemplatesView";
import { TransactionBuilderEdit } from "../../automations/TransactionBuilderEdit";
import { TransactionBuilderView } from "../../automations/TransactionBuilderView";
import { TwapDca } from "../../automations/TwapDca";
import { Toaster } from "../../components/ui/Sonner";
import { RolePermissionType } from "../../gql/generated/graphql";
import { SlackCallbackView } from "../../integrations/slack/SlackCallbackView";
import { wagmiConfig } from "../../lib/wagmi";
import { OnboardingView } from "../../onboarding/OnboardingView";
import {
  NavigateOrganization,
  OrganizationProvider,
  UserOrganizationsView,
} from "../../organization";
import { RoleRoute } from "../../organization/components/RoleRoute";
import { ApolloProvider } from "../../providers/apollo";
import { SafeNewAccountView } from "../../safes/views/SafeNewAccountView";
import { SafeView } from "../../safes/views/SafeView";
import { SafesView } from "../../safes/views/SafesView";
import { SettingsView } from "../../settings/SettingsView";
import { InviteMemberView } from "../../team/InviteMemberView";
import { InvitedMemberView } from "../../team/InvitedMemberView";
import { MemberView } from "../../team/MemberView";
import { TeamView } from "../../team/TeamView";
import { SafeIntentGroupView } from "../../transactions/views/SafeIntentGroupView";
import { SafeIntentView } from "../../transactions/views/SafeIntentView";
import { TransactionView } from "../../transactions/views/TransactionView";
import { TransactionsView } from "../../transactions/views/TransactionsView";
import { AlertProvider } from "../../ui";
import { WalletConnectView } from "../../wallet-connect/components/WalletConnectView";
import "../styles/index.css";
import { FountainError } from "./Error";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { WagmiProvider } from "wagmi";

const commonRouteEls = { errorElement: <FountainError /> };

const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
    ...commonRouteEls,
  },
  {
    path: "/logout",
    element: <Logout />,
    ...commonRouteEls,
  },
  {
    path: "/logout-sign-up",
    element: <LogoutSignUp />,
    ...commonRouteEls,
  },
  {
    path: "/onboarding",
    element: <OnboardingView />,
    ...commonRouteEls,
  },
  {
    path: "/integrations/slack/callback",
    element: <SlackCallbackView />,
    ...commonRouteEls,
  },
  {
    children: [
      {
        element: <OnboardNewOrganizationView />,
        path: "admin-dashboard/new-organization",
        ...commonRouteEls,
      },
      {
        element: <UserOrganizationsView />,

        path: "",
        ...commonRouteEls,
      },
      {
        children: [
          {
            element: <NavigateOrganization to="/accounts" replace />,
            path: "",
            ...commonRouteEls,
          },

          // #region Address Book
          {
            element: <AddressBookView />,
            path: "address-book",
            ...commonRouteEls,
          },
          {
            element: <CreateContactView />,
            path: "address-book/create-contact",
            ...commonRouteEls,
          },
          {
            element: <ContactView />,
            path: "address-book/contact/:contactId",
            ...commonRouteEls,
          },
          {
            element: <CreateAddressView />,
            path: "address-book/create-address",
            ...commonRouteEls,
          },
          {
            element: <AddressView />,
            path: "address-book/address/:addressId",
            ...commonRouteEls,
          },
          {
            element: <CreateAddressGroupView />,
            path: "address-book/create-address-group",
            ...commonRouteEls,
          },
          {
            element: <AddressGroupView />,
            path: "address-book/address-group/:groupId",
            ...commonRouteEls,
          },
          // #endregion Address Book

          // #region Team
          {
            element: <TeamView />,
            path: "team",
            ...commonRouteEls,
          },
          {
            element: (
              <RoleRoute roles={[RolePermissionType.InviteUser]}>
                <InviteMemberView />{" "}
              </RoleRoute>
            ),
            path: "team/member/new",
            ...commonRouteEls,
          },
          {
            element: <MemberView />,
            path: "user/:userId",
            ...commonRouteEls,
          },
          {
            element: <InvitedMemberView />,
            path: "invitation/:invitationId",
            ...commonRouteEls,
          },
          // #endregion Team
          {
            path: "transactions",
            element: <TransactionsView />,
            ...commonRouteEls,
          },
          {
            element: <TransactionView />,
            path: "transaction/:id",
            ...commonRouteEls,
          },
          {
            element: <SafeIntentView />,
            path: "safeintent/:id",
            ...commonRouteEls,
          },
          {
            element: <SafeIntentGroupView />,
            path: "safeintentgroup/:id",
            ...commonRouteEls,
          },
          {
            element: <TransactionBuilderEdit />,
            path: "builder",
            ...commonRouteEls,
          },
          {
            element: <TransactionBuilderView />,
            path: "builder/:id",
            ...commonRouteEls,
          },
          {
            element: <TemplateBuilder />,
            path: "templatebuilder",
            ...commonRouteEls,
          },
          {
            element: <TemplateEdit />,
            path: "templatebuilder/:templateId",
            ...commonRouteEls,
          },
          {
            element: <TwapDca />,
            path: "twapdca",
            ...commonRouteEls,
          },
          {
            element: <PlaygroundWrapper />,
            path: "playground",
            ...commonRouteEls,
          },
          {
            element: <AutomationsView />,
            path: "automations",
            ...commonRouteEls,
          },
          {
            element: <AutomationView />,
            path: "automations/:automationId",
            ...commonRouteEls,
          },
          { element: <TemplatesView />, path: "templates", ...commonRouteEls },
          {
            element: <WrappedAutomationExecutionView />,
            path: "automations/execution/:txHash/safe/:safeAddress",
            ...commonRouteEls,
          },
          {
            element: <SettingsView />,
            path: "settings",
            ...commonRouteEls,
          },
          {
            element: <SafesView />,
            path: "accounts",
            ...commonRouteEls,
          },
          {
            element: (
              <RoleRoute roles={[RolePermissionType.CreateSafe]}>
                <SafeNewAccountView />
              </RoleRoute>
            ),
            path: "accounts/new",
            ...commonRouteEls,
          },
          {
            path: "account/:id",
            element: <SafeView />,
            ...commonRouteEls,
          },
          {
            path: "walletconnect/:safeId/:chainId/:request",
            element: <WalletConnectView />,
            ...commonRouteEls,
          },
        ],
        element: <OrganizationProvider />,
        path: "organization/:orgId",
        ...commonRouteEls,
      },
    ],
    element: <ProtectedAuthenticatedRoute />,
    path: "/",
    ...commonRouteEls,
  },
]);

const queryClient = new QueryClient();

export const App = () => {
  return (
    // the AuthProvider provides access token to ApolloProvider and everything else
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ApolloProvider>
            {/** InternalAuthProvider consumes ApolloProvider to check the authenticated user */}
            <InternalAuthProvider>
              <Toaster />
              <AlertProvider>
                <RouterProvider router={router} />
              </AlertProvider>
            </InternalAuthProvider>
          </ApolloProvider>
        </AuthProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
};

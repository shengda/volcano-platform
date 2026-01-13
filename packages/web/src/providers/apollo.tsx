import { useAccessToken } from "../auth";
import { TYPE_POLICIES } from "./apollo.constants";
import {
  ApolloClient,
  ApolloLink,
  createHttpLink,
  InMemoryCache,
  ApolloProvider as Provider,
  concat,
  Observable,
} from "@apollo/client";
import { useMemo } from "react";

const url = import.meta.env["VITE_API_URL"] ?? "http://localhost:3000";
const endpoint = url + "/graphql";

const cache = new InMemoryCache({
  possibleTypes: {
    PolicyChange: [
      "InitializeEditor",
      "AddGroupPolicyAccess",
      "RemoveGroupPolicyAccess",
      "AddGroupToSafe",
      "RemoveGroupFromSafe",
      "AddDelegatesToGroup",
      "RemoveDelegatesFromGroup",
      "AddDestinations",
      "RemoveDestinations",
      "AddSpendingLimits",
    ],
    Transaction: [
      "OwnerTransfer",
      "OwnerSwap",
      "OwnerSmartContractTransaction",
      "OwnerBatchTransaction",
      "DelegateTransfer",
      "DelegateSwap",
      "DelegateSmartContractTransaction",
      "DelegateBatchTransaction",
      "RejectTransaction",
      "UpdatePolicyTransaction",
      "SafeOwnershipUpdateTransaction",
    ],
    OwnerTransaction: [
      "OwnerTransfer",
      "OwnerSwap",
      "OwnerSmartContractTransaction",
      "OwnerBatchTransaction",
      "RejectTransaction",
      "UpdatePolicyTransaction",
      "SafeOwnershipUpdateTransaction",
      "StartAutomationTransaction",
    ],
    DelegateTransaction: [
      "DelegateTransfer",
      "DelegateSwap",
      "DelegateSmartContractTransaction",
      "DelegateBatchTransaction",
    ],
    Contact: ["InternalContact", "ExternalContact"],
    Wallet: ["InternalWallet", "ExternalWallet"],
    Organization: [
      "Organization",
      "OrganizationSafes",
      "OrganizationWallets",
      "OrganizationSafesWithBalances",
    ],
  },
  typePolicies: TYPE_POLICIES,
});

export const ApolloProvider: React.FC<React.PropsWithChildren> = ({
  children,
}) => {
  const accessToken = useAccessToken();

  const httpLink = createHttpLink({ uri: endpoint });

  const authMiddleware = useMemo(
    () =>
      new ApolloLink((operation, forward) => {
        // If we don't have a token, reject the request
        if (!accessToken) {
          return new Observable(() => {
            throw new Error("Authentication required");
          });
        }

        operation.setContext(({ headers = {} }) => ({
          headers: {
            ...headers,
            authorization: `Bearer ${accessToken}`,
          },
        }));

        return forward(operation);
      }),
    [accessToken],
  );

  const client = useMemo(
    () =>
      new ApolloClient({
        link: concat(authMiddleware, httpLink),
        connectToDevTools: true,
        cache,
      }),
    [authMiddleware, httpLink],
  );

  return <Provider client={client}>{children}</Provider>;
};

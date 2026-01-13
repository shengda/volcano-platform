import {
  SafeWithBalanceAndPoliciesQuery,
  SafeWithNonceQuery,
} from "../gql/generated/graphql";

export type SafeWithBalanceAndPolicies = NonNullable<
  SafeWithBalanceAndPoliciesQuery["safe"]
>;

export type SafeWithNonce = NonNullable<SafeWithNonceQuery["safe"]>;

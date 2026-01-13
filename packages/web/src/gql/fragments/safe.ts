import { graphql } from "../generated";

graphql(`
  fragment CompactSafeFields on Safe {
    __typename
    safeId
    organizationId
    name
    safeAddress
    ownerAddresses
    approvalThreshold
    currentNonce
    recommendedNonce
    chainId
    state
  }
`);

graphql(`
  fragment BalanceFragment on Balance {
    assetBalance
    asset {
      symbol
      name
      decimals
      contractAddress
      priceQuote {
        price
      }
    }
  }
`);

graphql(`
  fragment PolicyFragment on PolicyRules {
    groupId
    delegates
    transferControls {
      ...SpendingLimitFragment
    }
    allowlistPolicies {
      ...AllowlistPolicyFragment
    }
    swapPolicies {
      ...SwapPolicyFragment
    }
  }
`);

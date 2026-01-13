import { graphql } from "../generated/gql";

// we dont need to use or export this anywhere, just need to get the fragment type
graphql(`
  fragment FunctionAccessFragment on FunctionAccess {
    sig
    valueLimit
  }
`);

graphql(`
  fragment AllowlistPolicyFragment on AllowlistPolicy {
    target
    policyHash
    functionAccesses {
      ...FunctionAccessFragment
    }
  }
`);

graphql(`
  fragment SpendingLimitFragment on TransferControls {
    tokenAddress
    destinations
    spendingLimits {
      valueLimit
      timePeriod
      approvals
    }
  }
`);

graphql(`
  fragment SwapLimitFragment on SwapLimit {
    inputTokenAmount
    outputToken
    timePeriod
  }
`);

graphql(`
  fragment SwapPolicyFragment on SwapPolicy {
    inputToken
    swapLimits {
      ...SwapLimitFragment
    }
  }
`);

graphql(`
  fragment SetContractAccessFragment on SetContractAccess {
    __typename
    groupId
    target
    allowed
  }
`);

graphql(`
  fragment SetAccessListFragment on SetAccessList {
    __typename
    groupId
    target
    functionAccesses {
      ...FunctionAccessFragment
    }
  }
`);

graphql(`
  fragment AddSwapLimitsFragment on AddSwapLimits {
    __typename
    groupId
    inputToken
    limits {
      ...SwapLimitFragment
    }
  }
`);

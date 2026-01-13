/* eslint-disable */
import * as types from "./graphql";
import { TypedDocumentNode as DocumentNode } from "@graphql-typed-document-node/core";

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 */
const documents = {
  "\n  mutation CreateWalletGroup($input: CreateWalletGroupInput!) {\n    createWalletGroup(input: $input)\n  }\n":
    types.CreateWalletGroupDocument,
  "\n  mutation CreateContact($input: CreateContactInput!) {\n    createContact(input: $input) {\n      __typename\n      contactId\n      firstName\n      lastName\n      email\n    }\n  }\n":
    types.CreateContactDocument,
  "\n  mutation CreateWallet($input: CreateWalletInput!) {\n    createWallet(input: $input) {\n      __typename\n      walletId\n      name\n      address\n      chainIds\n      createdAt\n      ... on InternalWallet {\n        createdAt\n        contact {\n          createdAt\n          contactId\n          email\n          firstName\n          lastName\n          orgName\n        }\n      }\n      ... on ExternalWallet {\n        createdAt\n        contact {\n          createdAt\n          contactId\n          email\n          firstName\n          lastName\n          orgName\n        }\n      }\n    }\n  }\n":
    types.CreateWalletDocument,
  "\n  query GetContact($id: ContactId!) {\n    contact(id: $id) {\n      __typename\n      contactId\n      firstName\n      lastName\n      email\n      orgName\n\n      ... on InternalContact {\n        wallets {\n          address\n          name\n          walletId\n          chainIds\n        }\n      }\n      ... on ExternalContact {\n        wallets {\n          address\n          name\n          walletId\n          chainIds\n        }\n      }\n    }\n  }\n":
    types.GetContactDocument,
  "\n  query GetWallet($id: WalletId!) {\n    wallet(id: $id) {\n      walletId\n      name\n      address\n      chainIds\n      ... on InternalWallet {\n        contact {\n          contactId\n          firstName\n          lastName\n        }\n      }\n      ... on ExternalWallet {\n        contact {\n          contactId\n          firstName\n          lastName\n        }\n      }\n    }\n  }\n":
    types.GetWalletDocument,
  "\n  query GetOrgContacts($organizationId: OrganizationId!) {\n    contacts(organizationId: $organizationId) {\n      __typename\n      contactId\n      firstName\n      lastName\n      email\n      orgName\n    }\n  }\n":
    types.GetOrgContactsDocument,
  "\n  query WalletGroups($organizationId: OrganizationId!) {\n    getWalletGroups(organizationId: $organizationId) {\n      id\n      name\n      wallets {\n        walletId\n        address\n        name\n        createdAt\n        chainIds\n\n        ... on InternalWallet {\n          contact {\n            __typename\n            contactId\n            firstName\n            lastName\n            email\n          }\n        }\n        ... on ExternalWallet {\n          contact {\n            __typename\n            contactId\n            firstName\n            lastName\n            email\n          }\n        }\n      }\n    }\n  }\n":
    types.WalletGroupsDocument,
  "\n  query OrganizationWallets(\n    $orgId: OrganizationId!\n    $addressInput: [Address!]\n  ) {\n    organization(id: $orgId) {\n      id\n      wallets(addresses: $addressInput) {\n        __typename\n        walletId\n        name\n        address\n        createdAt\n        chainIds\n        ... on InternalWallet {\n          createdAt\n          contact {\n            contactId\n            createdAt\n            contactId\n            email\n            firstName\n            lastName\n            orgName\n          }\n        }\n        ... on ExternalWallet {\n          createdAt\n          contact {\n            contactId\n            createdAt\n            contactId\n            email\n            firstName\n            lastName\n            orgName\n          }\n        }\n      }\n    }\n  }\n":
    types.OrganizationWalletsDocument,
  "\n  mutation UpdateGroupAddresses($input: AddWalletsToGroupInput!) {\n    addWalletsToGroup(input: $input)\n  }\n":
    types.UpdateGroupAddressesDocument,
  "\n  mutation GrantAccess($input: GrantAccessInput!) {\n    grantAccess(input: $input) {\n      email\n      firstName\n      lastName\n    }\n  }\n":
    types.GrantAccessDocument,
  "\n  query AccessList {\n    accessList {\n      email\n      firstName\n      lastName\n    }\n  }\n":
    types.AccessListDocument,
  "\n  mutation ResendAccessEmail($email: Email!) {\n    resendAccessEmail(email: $email) {\n      email\n      firstName\n      lastName\n    }\n  }\n":
    types.ResendAccessEmailDocument,
  "\n  query AuthUser {\n    user {\n      id\n    }\n  }\n":
    types.AuthUserDocument,
  "\n  query GetPriceByReserves(\n    $token0: Address!\n    $token1: Address!\n    $chainId: ChainId!\n    $mode: String\n  ) {\n    getPriceByReserves(\n      input: { token0: $token0, token1: $token1, chainId: $chainId, mode: $mode }\n    )\n  }\n":
    types.GetPriceByReservesDocument,
  "\n  mutation sendSomeCoin(\n    $token: Address!\n    $receiver: Address!\n    $chainId: ChainId!\n    $mode: String\n    $rawAmount: String!\n  ) {\n    sendSomeCoin(\n      input: { token: $token, receiver: $receiver, chainId: $chainId, mode: $mode, rawAmount: $rawAmount }\n    )\n  }\n":
    types.SendSomeCoinDocument,
  "\n  mutation ProvideLiquidity(\n    $receiver: Address!\n    $token0: Address!\n    $token1: Address!\n    $chainId: ChainId!\n    $mode: String\n  ) {\n    delegateProvideLiquidity(\n      input: {\n        receiver: $receiver\n        token0: $token0\n        token1: $token1\n        chainId: $chainId\n        mode: $mode\n      }\n    )\n  }\n":
    types.ProvideLiquidityDocument,
  "\n  mutation ChangePrice(\n    $token0: Address!\n    $token1: Address!\n    $chainId: ChainId!\n    $newPrice: Float!\n    $mode: String\n  ) {\n    changePrice(\n      input: {\n        token0: $token0\n        token1: $token1\n        chainId: $chainId\n        newPrice: $newPrice\n        mode: $mode\n      }\n    )\n  }\n":
    types.ChangePriceDocument,
  "\n  query GetAutomationName($transactionId: TransactionId!) {\n    getAutomationTransaction(input: { transactionId: $transactionId }) {\n      transactionId\n      name\n    }\n  }\n":
    types.GetAutomationNameDocument,
  "\n  query DebugTxBuilder(\n    $generateInput: GenerateTransactionInput\n    $type: AutomationType!\n    $triggersInput: String\n    $chainId: ChainId!\n  ) {\n    debugTransactionBuilder(\n      chainId: $chainId\n      type: $type\n      triggersInput: $triggersInput\n      generateInput: $generateInput\n    ) {\n      triggered\n      generatedTx {\n        to\n        value\n        data\n        operation\n      }\n    }\n  }\n":
    types.DebugTxBuilderDocument,
  "\n  mutation InsertSafeIntentDoc($input: ProposeSafeIntentInput!) {\n    proposeSafeIntent(input: $input)\n  }\n":
    types.InsertSafeIntentDocDocument,
  "\n  mutation InsertSafeIntentGroupDoc($input: ProposeSafeIntentGroupInput!) {\n    proposeSafeIntentGroup(input: $input)\n  }\n":
    types.InsertSafeIntentGroupDocDocument,
  "\n  mutation SignSafeIntentDoc($input: SignSafeIntentInput!) {\n    signSafeIntent(input: $input)\n  }\n":
    types.SignSafeIntentDocDocument,
  "\n  query GetExecution(\n    $txHash: String!\n    $safeAddress: Address!\n    $chainId: ChainId!\n  ) {\n    getAutomationExecutionDetails(\n      input: { txHash: $txHash, safeAddress: $safeAddress, chainId: $chainId }\n    ) {\n      ...AutomationExecutionDetails\n    }\n  }\n":
    types.GetExecutionDocument,
  "\n  query GetIntentCompleted($safeIntentHash: String!, $chainId: ChainId!) {\n    getIntentCompletedDetails(\n      input: { safeIntentHash: $safeIntentHash, chainId: $chainId }\n    ) {\n      initialRemovalStats {\n        ...AutomationExecutionDetails\n      }\n      twapExecutionStats {\n        ...AutomationExecutionDetails\n      }\n    }\n  }\n":
    types.GetIntentCompletedDocument,
  "\n  fragment FunctionAccessFragment on FunctionAccess {\n    sig\n    valueLimit\n  }\n":
    types.FunctionAccessFragmentFragmentDoc,
  "\n  fragment AllowlistPolicyFragment on AllowlistPolicy {\n    target\n    policyHash\n    functionAccesses {\n      ...FunctionAccessFragment\n    }\n  }\n":
    types.AllowlistPolicyFragmentFragmentDoc,
  "\n  fragment SpendingLimitFragment on TransferControls {\n    tokenAddress\n    destinations\n    spendingLimits {\n      valueLimit\n      timePeriod\n      approvals\n    }\n  }\n":
    types.SpendingLimitFragmentFragmentDoc,
  "\n  fragment SwapLimitFragment on SwapLimit {\n    inputTokenAmount\n    outputToken\n    timePeriod\n  }\n":
    types.SwapLimitFragmentFragmentDoc,
  "\n  fragment SwapPolicyFragment on SwapPolicy {\n    inputToken\n    swapLimits {\n      ...SwapLimitFragment\n    }\n  }\n":
    types.SwapPolicyFragmentFragmentDoc,
  "\n  fragment SetContractAccessFragment on SetContractAccess {\n    __typename\n    groupId\n    target\n    allowed\n  }\n":
    types.SetContractAccessFragmentFragmentDoc,
  "\n  fragment SetAccessListFragment on SetAccessList {\n    __typename\n    groupId\n    target\n    functionAccesses {\n      ...FunctionAccessFragment\n    }\n  }\n":
    types.SetAccessListFragmentFragmentDoc,
  "\n  fragment AddSwapLimitsFragment on AddSwapLimits {\n    __typename\n    groupId\n    inputToken\n    limits {\n      ...SwapLimitFragment\n    }\n  }\n":
    types.AddSwapLimitsFragmentFragmentDoc,
  "\n  fragment CompactSafeFields on Safe {\n    __typename\n    safeId\n    organizationId\n    name\n    safeAddress\n    ownerAddresses\n    approvalThreshold\n    currentNonce\n    recommendedNonce\n    chainId\n    state\n  }\n":
    types.CompactSafeFieldsFragmentDoc,
  "\n  fragment BalanceFragment on Balance {\n    assetBalance\n    asset {\n      symbol\n      name\n      decimals\n      contractAddress\n      priceQuote {\n        price\n      }\n    }\n  }\n":
    types.BalanceFragmentFragmentDoc,
  "\n  fragment PolicyFragment on PolicyRules {\n    groupId\n    delegates\n    transferControls {\n      ...SpendingLimitFragment\n    }\n    allowlistPolicies {\n      ...AllowlistPolicyFragment\n    }\n    swapPolicies {\n      ...SwapPolicyFragment\n    }\n  }\n":
    types.PolicyFragmentFragmentDoc,
  "\n  fragment OwnerSwapDetails on OwnerSwap {\n    swap {\n      sellToken\n      buyToken\n      sellAmount\n      buyAmount\n      recipient\n      type\n    }\n  }\n":
    types.OwnerSwapDetailsFragmentDoc,
  "\n  fragment DelegateSwapDetails on DelegateSwap {\n    swap {\n      sellToken\n      buyToken\n      sellAmount\n      buyAmount\n      recipient\n      type\n    }\n  }\n":
    types.DelegateSwapDetailsFragmentDoc,
  "\n  fragment AutomationExecutionDetails on AutomationExecutionDetailsRes {\n    __typename\n    gasFee\n    blockTimestamp\n    incomingTransfers {\n      from\n      to\n      value\n      tokenAddress\n    }\n    outgoingTransfers {\n      from\n      to\n      value\n      tokenAddress\n    }\n    removePositionStats {\n      totalLiquidityBefore\n      removedLiquidity\n      receivedTokens {\n        tokenAddress\n        amount\n        symbol\n        decimals\n      }\n    }\n    feeDetails {\n      slippage\n      gelatoFee\n    }\n  }\n":
    types.AutomationExecutionDetailsFragmentDoc,
  "\n  fragment FullSafeIntent on SafeIntent {\n    __typename\n    id\n    safe {\n      ...CompactSafeFields\n    }\n    signatures {\n      walletId\n      createdAt\n      walletName\n      walletAddress\n      userId\n    }\n    isForPlayground\n    signaturesRequired\n    transactionStatus\n    safeIntent\n    name\n    safeIntentHash\n    actionStatus\n    createdBy {\n      id\n      firstName\n      lastName\n    }\n    createdAt\n  }\n":
    types.FullSafeIntentFragmentDoc,
  "\n  fragment WalletConnectDetails on WalletConnectTransaction {\n    __typename\n    pairingTopic\n    topic\n    eventId\n    sourceName\n    createdBy {\n      id\n      firstName\n      lastName\n      email\n    }\n    confirmationDetails {\n      ...ConfirmationDetails\n    }\n    executionDetails {\n      executedAt\n      transactionHash\n    }\n    createdAt\n\n    safe {\n      ...CompactSafeFields\n      balances {\n        ...BalanceFragment\n      }\n    }\n    sourceName\n    status\n    transactionId\n    txData {\n      to\n      value\n      data\n      operation\n    }\n  }\n":
    types.WalletConnectDetailsFragmentDoc,
  "\n  fragment ConfirmationDetails on TransactionConfirmationDetails {\n    confirmationsRequired\n    callerOwners\n    confirmations {\n      signature\n      signerClassification\n      createdAt\n      wallet {\n        __typename\n        walletId\n        address\n        name\n        ... on InternalWallet {\n          createdAt\n          contact {\n            __typename\n            contactId\n            firstName\n            lastName\n            createdAt\n          }\n        }\n        ... on ExternalWallet {\n          createdAt\n          contact {\n            __typename\n            contactId\n            firstName\n            lastName\n            orgName\n            orgAddress\n          }\n        }\n      }\n    }\n  }\n":
    types.ConfirmationDetailsFragmentDoc,
  "\n  query OrgAutomationTransactions($input: TransactionsInput!) {\n    __typename\n    transactions(input: $input) {\n      ... on StartAutomationTransaction {\n        __typename\n        transactionId\n        taskId\n        name\n        safeInfo: safe {\n          safeId\n          safeAddress\n          chainId\n        }\n      }\n      # for some reason RejectTransaction must be included in the query\n      # otherwise there will be a keyFields error\n      ... on RejectTransaction {\n        __typename\n        transactionId\n      }\n      ... on OwnerTransfer {\n        __typename\n        transactionId\n      }\n    }\n  }\n":
    types.OrgAutomationTransactionsDocument,
  "\n  query getTemplates($organizationId: OrganizationId!) {\n    templates(organizationId: $organizationId) {\n      ...TemplateFields\n    }\n  }\n":
    types.GetTemplatesDocument,
  "\n  query PriceQuote($symbol: String!) {\n    getPriceQuote(symbol: $symbol) {\n      price\n      priceChange1H\n      priceChange24H\n      priceChange7D\n      priceChange30D\n      currency\n      updatedAt\n    }\n  }\n":
    types.PriceQuoteDocument,
  "\n  fragment TemplateFields on Template {\n    id\n    chainId\n    to\n    value\n    data\n    operation\n    organizationId\n    name\n    createdAt\n    createdBy {\n      id\n      firstName\n      lastName\n      email\n    }\n  }\n":
    types.TemplateFieldsFragmentDoc,
  "\n  query getTemplate($input: GetTemplateInput!) {\n    template(input: $input) {\n      ...TemplateFields\n    }\n  }\n":
    types.GetTemplateDocument,
  "\n  query UserOrganizations {\n    userOrganizations {\n      id\n    }\n  }\n":
    types.UserOrganizationsDocument,
  "\n  query GetAutomation(\n    $automationManagerAddress: Address!\n    $safeAddress: Address!\n    $automationNonce: BigInt!\n    $chainId: ChainId!\n  ) {\n    automation(\n      input: {\n        automationManagerAddress: $automationManagerAddress\n        safeAddress: $safeAddress\n        automationNonce: $automationNonce\n        chainId: $chainId\n      }\n    ) {\n      status\n    }\n  }\n":
    types.GetAutomationDocument,
  "\n  query GetGelatoChecks($taskId: TransactionHash!, $chainId: ChainId!) {\n    getGelatoChecks(input: { taskId: $taskId, chainId: $chainId }) {\n      eventName\n      taskId\n      canExec\n      errorMessage\n      blockTimestamp\n      automationManagerAddress\n    }\n  }\n":
    types.GetGelatoChecksDocument,
  "\n  mutation InitiateSlackAuth($code: String!) {\n    initiateSlackAuth(code: $code)\n  }\n":
    types.InitiateSlackAuthDocument,
  "\n  mutation SendRedirectEmail($userId: String!) {\n    resendEmailVerification(userId: $userId)\n  }\n":
    types.SendRedirectEmailDocument,
  "\n  mutation AcceptInvitation($input: InviteAcceptInput!) {\n    acceptInvite(input: $input) {\n      id\n      email\n    }\n  }\n":
    types.AcceptInvitationDocument,
  "\n  query EmailAccessList($email: Email!) {\n    emailAccess(email: $email) {\n      firstName\n      lastName\n      email\n    }\n  }\n":
    types.EmailAccessListDocument,
  "\n  query UserPendingOrgInvitations($email: Email!) {\n    userPendingInvitations(email: $email) {\n      id\n      firstName\n      lastName\n      email\n      status\n      expiry\n      role {\n        name\n      }\n      organization {\n        name\n        id\n      }\n      invitedByUser {\n        email\n        firstName\n        lastName\n      }\n    }\n  }\n":
    types.UserPendingOrgInvitationsDocument,
  "\n  mutation CreateOrganization($name: String!) {\n    createOrganization(name: $name) {\n      name\n      id\n    }\n  }\n":
    types.CreateOrganizationDocument,
  "\n  mutation Register($input: RegisterUserInput!) {\n    register(input: $input) {\n      firstName\n      id\n    }\n  }\n":
    types.RegisterDocument,
  "\n  mutation InviteUsers(\n    $input: [InviteUserInput!]!\n    $organizationId: OrganizationId!\n  ) {\n    inviteUsers(input: $input, organizationId: $organizationId) {\n      email\n    }\n  }\n":
    types.InviteUsersDocument,
  "\n  query OrganizationData($input: OrganizationId!) {\n    organization(id: $input) {\n      name\n      id\n      members {\n        user {\n          id\n          email\n          firstName\n          lastName\n        }\n        role {\n          name\n          permissions {\n            permission\n          }\n        }\n        status\n      }\n    }\n  }\n":
    types.OrganizationDataDocument,
  "\n  query PolicyTypes($input: PolicyTypesInput!) {\n    policyTypes(input: $input)\n  }\n":
    types.PolicyTypesDocument,
  "\n  mutation UpdateSafe($input: UpdateSafeInput!) {\n    updateSafe(input: $input)\n  }\n":
    types.UpdateSafeDocument,
  "\n  mutation ImportSafe($input: ImportSafeInput!) {\n    importSafe(input: $input) {\n      __typename\n      safeId\n      organizationId\n      name\n      safeAddress\n      ownerAddresses\n      approvalThreshold\n      currentNonce\n      recommendedNonce\n      chainId\n      balances {\n        assetBalance\n        asset {\n          symbol\n          name\n          decimals\n          contractAddress\n          priceQuote {\n            price\n            priceChange24H\n            priceChange1H\n          }\n        }\n      }\n      policy {\n        groupId\n        delegates\n        transferControls {\n          tokenAddress\n          destinations\n          spendingLimits {\n            valueLimit\n            timePeriod\n            approvals\n          }\n        }\n      }\n    }\n  }\n":
    types.ImportSafeDocument,
  "\n  query CompactOrganizationSafesCompact(\n    $organizationId: OrganizationId!\n    $chainId: ChainId\n    $includeHidden: Boolean\n  ) {\n    safes(\n      organizationId: $organizationId\n      chainId: $chainId\n      includeHidden: $includeHidden\n    ) {\n      ...CompactSafeFields\n    }\n  }\n":
    types.CompactOrganizationSafesCompactDocument,
  "\n  query OrganizationSafesWithBalances(\n    $organizationId: OrganizationId!\n    $chainId: ChainId\n  ) {\n    safes(organizationId: $organizationId, chainId: $chainId) {\n      ...CompactSafeFields\n      balances {\n        assetBalance\n        asset {\n          symbol\n          name\n          decimals\n          contractAddress\n          priceQuote {\n            price\n          }\n        }\n      }\n    }\n  }\n":
    types.OrganizationSafesWithBalancesDocument,
  "\n  query OrganizationSafesWithDelegates(\n    $organizationId: OrganizationId!\n    $chainId: ChainId\n    $includeHidden: Boolean\n  ) {\n    organization(id: $organizationId) {\n      id\n      safes(chainId: $chainId, includeHidden: $includeHidden) {\n        ...CompactSafeFields\n        delegateAddresses\n      }\n    }\n  }\n":
    types.OrganizationSafesWithDelegatesDocument,
  "\n  query SafeCompact($input: SafeQueryInput!) {\n    safe(input: $input) {\n      ...CompactSafeFields\n    }\n  }\n":
    types.SafeCompactDocument,
  "\n  query SafeWithBalance($input: SafeQueryInput!) {\n    safe(input: $input) {\n      ...CompactSafeFields\n      balances {\n        ...BalanceFragment\n      }\n    }\n  }\n":
    types.SafeWithBalanceDocument,
  "\n  query SafeWithBalanceAndPolicies($input: SafeQueryInput!) {\n    safe(input: $input) {\n      ...CompactSafeFields\n      policy {\n        ...PolicyFragment\n      }\n      balances {\n        ...BalanceFragment\n      }\n    }\n  }\n":
    types.SafeWithBalanceAndPoliciesDocument,
  "\n  query SafeWithDelegates($input: SafeQueryInput!) {\n    safe(input: $input) {\n      ...CompactSafeFields\n      delegateAddresses\n    }\n  }\n":
    types.SafeWithDelegatesDocument,
  "\n  query SafeWithPolicies($input: SafeQueryInput!) {\n    safe(input: $input) {\n      ...CompactSafeFields\n      policy {\n        ...PolicyFragment\n      }\n    }\n  }\n":
    types.SafeWithPoliciesDocument,
  "\n  mutation UpdateOrg($input: UpdateOrganizationInput!) {\n    updateOrganization(input: $input)\n  }\n":
    types.UpdateOrgDocument,
  "\n  query VerifySlackAuth($userId: UserId!) {\n    verifySlackAuth(userId: $userId)\n  }\n":
    types.VerifySlackAuthDocument,
  "\n  mutation UpdateUser($input: UpdateUserInput!) {\n    updateUser(input: $input) {\n      id\n    }\n  }\n":
    types.UpdateUserDocument,
  "\n  query GetApiKeys {\n    apiKeys {\n      id\n      name\n      key\n      lastUsed\n      createdAt\n    }\n  }\n":
    types.GetApiKeysDocument,
  "\n  mutation CreateApiKey($input: CreateApiKeyInput!) {\n    createApiKey(input: $input) {\n      id\n      name\n      key\n      createdAt\n    }\n  }\n":
    types.CreateApiKeyDocument,
  "\n  mutation UpdateApiKey($input: UpdateApiKeyInput!) {\n    updateApiKey(input: $input) {\n      id\n      name\n    }\n  }\n":
    types.UpdateApiKeyDocument,
  "\n  mutation DeleteApiKey($id: ApiKeyId!) {\n    deleteApiKey(id: $id) {\n      id\n    }\n  }\n":
    types.DeleteApiKeyDocument,
  "\n  mutation InviteNewMember(\n    $input: [InviteUserInput!]!\n    $organizationId: OrganizationId!\n  ) {\n    inviteUsers(input: $input, organizationId: $organizationId) {\n      email\n    }\n  }\n":
    types.InviteNewMemberDocument,
  "\n  query PendingEmailInvitations($orgId: OrganizationId!) {\n    pendingInvitations(orgId: $orgId) {\n      invitations {\n        email\n      }\n    }\n  }\n":
    types.PendingEmailInvitationsDocument,
  "\n  query InvitationById($id: InvitationId!) {\n    invitation(id: $id) {\n      firstName\n      lastName\n      email\n      role {\n        name\n      }\n      status\n    }\n  }\n":
    types.InvitationByIdDocument,
  "\n  mutation DeleteInvite($id: InvitationId!) {\n    deleteInvite(id: $id)\n  }\n":
    types.DeleteInviteDocument,
  "\n  mutation ResendInvite($id: InvitationId!) {\n    resendInvite(id: $id)\n  }\n":
    types.ResendInviteDocument,
  "\n  mutation DeactivateMember($input: UpdateMemberStatusInput!) {\n    deactivateMember(input: $input)\n  }\n":
    types.DeactivateMemberDocument,
  "\n  mutation ActivateMember($input: UpdateMemberStatusInput!) {\n    activateMember(input: $input)\n  }\n":
    types.ActivateMemberDocument,
  "\n  mutation UpdateMemberRole($input: UpdateMemberRoleInput!) {\n    updateMemberRole(input: $input)\n  }\n":
    types.UpdateMemberRoleDocument,
  "\n  query PendingInvitationsQuery($orgId: OrganizationId!) {\n    pendingInvitations(orgId: $orgId) {\n      invitations {\n        id\n        email\n        firstName\n        lastName\n        role {\n          name\n        }\n        status\n      }\n    }\n  }\n":
    types.PendingInvitationsQueryDocument,
  "\n  query Member($organizationId: OrganizationId!, $userId: UserId!) {\n    member(organizationId: $organizationId, userId: $userId) {\n      role {\n        name\n      }\n      user {\n        id\n        firstName\n        lastName\n        email\n      }\n      joinedAt\n      status\n    }\n  }\n":
    types.MemberDocument,
  "\n  query safeTransactions(\n    $organizationId: OrganizationId!\n    $safeId: SafeId\n    $transactionIds: [TransactionId!]\n  ) {\n    transactions(\n      input: {\n        organizationId: $organizationId\n        safeId: $safeId\n        transactionIds: $transactionIds\n      }\n    ) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        nonce\n        status\n        confirmationDetails {\n          confirmations {\n            createdAt\n            wallet {\n              walletId\n              address\n            }\n          }\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n          createdAt\n        }\n        txData {\n          to\n          value\n          data\n          operation\n        }\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        transactionIndex\n        status\n        confirmationDetails {\n          confirmations {\n            createdAt\n            wallet {\n              walletId\n              address\n            }\n          }\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n          createdAt\n        }\n        txData {\n          to\n          value\n          data\n          operation\n        }\n      }\n\n      ... on StartAutomationTransaction {\n        __typename\n        type\n      }\n    }\n  }\n":
    types.SafeTransactionsDocument,
  "\n  query ZeroExSwapPrice($input: ZeroExSwapPriceInput!) {\n    getZeroExSwapPrice(input: $input) {\n      __typename\n      ... on ZeroExSwapPrice {\n        buyAmount\n        sellAmount\n      }\n      ... on ErrorResponse {\n        error {\n          code\n          reason\n          description\n        }\n      }\n    }\n  }\n":
    types.ZeroExSwapPriceDocument,
  "\n  mutation AddSecretsToTaskIdMutation($input: AddSecretsToTaskIdInput!) {\n    addSecretsToTaskIdMutation(input: $input)\n  }\n":
    types.AddSecretsToTaskIdMutationDocument,
  "\n  query AutomationTransaction($taskId: String!, $type: AutomationTxType!) {\n    getAutomationTransaction(input: { taskId: $taskId, type: $type }) {\n      transactionId\n    }\n  }\n":
    types.AutomationTransactionDocument,
  "\n  mutation CreateCustomAbi($input: CreateCustomAbiInput!) {\n    createCustomAbi(input: $input) {\n      contractAddress\n    }\n  }\n":
    types.CreateCustomAbiDocument,
  "\n  mutation CreateTemplate($input: CreateTemplateInput!) {\n    createTemplate(input: $input) {\n      id\n    }\n  }\n":
    types.CreateTemplateDocument,
  "\n  query SmartContractsAbis(\n    $chainId: ChainId!\n    $organizationId: OrganizationId!\n  ) {\n    customAbis(chainId: $chainId, organizationId: $organizationId) {\n      id\n      abi\n      chainId\n      contractAddress\n      name\n    }\n  }\n":
    types.SmartContractsAbisDocument,
  "\n  query GenerateTransactionFromArgs($input: GenerateTransactionInput!) {\n    generateTransactionFromArgs(input: $input) {\n      to\n      value\n      data\n      operation\n    }\n  }\n":
    types.GenerateTransactionFromArgsDocument,
  "\n  query RecommendedPolicyDelegateBatch($input: RecommendedDelegateBatchInput!) {\n    recommendedPolicyDelegateBatch(input: $input) {\n      policyRules {\n        groupId\n      }\n      nextTransactionIndex\n      approvalThreshold\n    }\n  }\n":
    types.RecommendedPolicyDelegateBatchDocument,
  "\n  query RecommendedPolicyDelegateSmartContractTransaction(\n    $input: RecommendedDelegateSmartContractTxInput!\n  ) {\n    recommendedPolicyDelegateSmartContractTransaction(input: $input) {\n      policyRules {\n        groupId\n        allowlistPolicies {\n          policyHash\n          functionAccesses {\n            sig\n          }\n        }\n      }\n      nextTransactionIndex\n      approvalThreshold\n    }\n  }\n":
    types.RecommendedPolicyDelegateSmartContractTransactionDocument,
  "\n  query RecommendedPolicyDelegateSwap($input: RecommendedDelegateSwapInput!) {\n    recommendedPolicyDelegateSwap(input: $input) {\n      policyRules {\n        groupId\n      }\n      nextTransactionIndex\n      approvalThreshold\n    }\n  }\n":
    types.RecommendedPolicyDelegateSwapDocument,
  "\n  query RecommendedPolicyDelegateTransfer(\n    $input: CreateDelegateTransferInput!\n  ) {\n    recommendedPolicyDelegateTransfer(input: $input) {\n      policyRules {\n        groupId\n      }\n      nextTransactionIndex\n      approvalThreshold\n    }\n  }\n":
    types.RecommendedPolicyDelegateTransferDocument,
  "\n  mutation ProposeDelegateTransaction(\n    $input: ProposeDelegateTransactionInput!\n  ) {\n    proposeDelegateTransaction(input: $input) {\n      transactionId\n    }\n  }\n":
    types.ProposeDelegateTransactionDocument,
  "\n  mutation ProposeOwnerTransaction($input: ProposeOwnerTransactionInput!) {\n    proposeOwnerTransaction(input: $input) {\n      transactionId\n    }\n  }\n":
    types.ProposeOwnerTransactionDocument,
  "\n  mutation ProposeUpdateAutomationTransaction(\n    $input: ProposeUpdateAutomationInput!\n  ) {\n    proposeUpdateAutomationTransaction(input: $input) {\n      transactionId\n    }\n  }\n":
    types.ProposeUpdateAutomationTransactionDocument,
  "\n  mutation RejectAutomationTemplateProposal(\n    $input: RejectAutomationTemplateProposalInput!\n  ) {\n    rejectAutomationTemplateProposal(input: $input)\n  }\n":
    types.RejectAutomationTemplateProposalDocument,
  "\n  mutation RejectDelegateTransaction($transactionId: TransactionId!) {\n    rejectDelegateTransaction(transactionId: $transactionId) {\n      transactionId\n    }\n  }\n":
    types.RejectDelegateTransactionDocument,
  "\n  query GetSafeIntent($id: String!) {\n    safeIntent(id: $id) {\n      ...FullSafeIntent\n    }\n  }\n":
    types.GetSafeIntentDocument,
  "\n  query GetSafeIntents($input: SafeIntentsInput!) {\n    safeIntents(input: $input) {\n      ...FullSafeIntent\n    }\n  }\n":
    types.GetSafeIntentsDocument,
  "\n  query GetSafeIntentGroup($id: String!) {\n    safeIntentGroup(id: $id) {\n      id\n      safeIntents {\n        ...FullSafeIntent\n      }\n    }\n  }\n":
    types.GetSafeIntentGroupDocument,
  "\n  mutation UpdateSafeIntent($input: UpdateSafeIntentInput!) {\n    updateSafeIntent(input: $input)\n  }\n":
    types.UpdateSafeIntentDocument,
  "\n  query getTransactionConfirmations($transactionId: TransactionId!) {\n    transaction(transactionId: $transactionId) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        createdAt\n        confirmationDetails {\n          confirmationsRequired\n          confirmations {\n            wallet {\n              __typename\n              walletId\n              address\n              name\n              ... on InternalWallet {\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                }\n              }\n            }\n            signerClassification\n            signature\n            createdAt\n          }\n        }\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        createdAt\n        confirmationDetails {\n          confirmationsRequired\n          confirmations {\n            wallet {\n              __typename\n              walletId\n              address\n              name\n              ... on InternalWallet {\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                }\n              }\n            }\n            signerClassification\n            signature\n            createdAt\n          }\n        }\n      }\n    }\n  }\n":
    types.GetTransactionConfirmationsDocument,
  "\n  query getTransaction($transactionId: TransactionId!) {\n    transaction(transactionId: $transactionId) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        nonce\n        safeTxHash\n        status\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        confirmationDetails {\n          confirmationsRequired\n          callerOwners\n          confirmations {\n            signature\n            signerClassification\n            createdAt\n            wallet {\n              __typename\n              walletId\n              address\n              name\n              ... on InternalWallet {\n                createdAt\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                  createdAt\n                }\n              }\n              ... on ExternalWallet {\n                createdAt\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                  orgName\n                  orgAddress\n                }\n              }\n            }\n          }\n        }\n        executionDetails {\n          executedAt\n          transactionHash\n        }\n        createdAt\n        safe {\n          ...CompactSafeFields\n          balances {\n            ...BalanceFragment\n          }\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n          createdAt\n        }\n\n        ... on OwnerSmartContractTransaction {\n          __typename\n        }\n\n        ... on OwnerBatchTransaction {\n          __typename\n        }\n\n        ... on OwnerTransfer {\n          __typename\n          transfer {\n            amount\n            toAddress\n            tokenAddress\n          }\n        }\n\n        ... on OwnerSwap {\n          ...OwnerSwapDetails\n        }\n\n        ... on SafeOwnershipUpdateTransaction {\n          __typename\n          ownersToAdd\n          ownersToRemove\n          newThreshold\n        }\n\n        ... on UpdatePolicyTransaction {\n          __typename\n          policyChanges {\n            __typename\n            groupId\n            ... on AddGroupPolicyAccess {\n              __typename\n              policies\n            }\n            ... on RemoveGroupPolicyAccess {\n              __typename\n              policies\n            }\n            ... on AddDelegatesToGroup {\n              __typename\n              delegates\n            }\n            ... on RemoveDelegatesFromGroup {\n              __typename\n              delegates\n            }\n            ... on AddDestinations {\n              __typename\n              token\n              destinations\n            }\n            ... on RemoveDestinations {\n              __typename\n              token\n              destinations\n            }\n            ... on AddSpendingLimits {\n              __typename\n              token\n              limits {\n                valueLimit\n                approvals\n                timePeriod\n              }\n            }\n\n            ... on SetContractAccess {\n              ...SetContractAccessFragment\n            }\n\n            ... on SetAccessList {\n              ...SetAccessListFragment\n            }\n\n            ... on AddSwapLimits {\n              ...AddSwapLimitsFragment\n            }\n          }\n        }\n      }\n\n      ... on StartAutomationTransaction {\n        __typename\n        type\n        taskId\n        name\n      }\n\n      ... on WalletConnectTransaction {\n        ...WalletConnectDetails\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        transactionIndex\n        delegateAddress\n        delegateTxHash\n        status\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        recommendedPolicy {\n          groupId\n        }\n        confirmationDetails {\n          confirmationsRequired\n          callerOwners\n          confirmations {\n            signature\n            signerClassification\n            createdAt\n            wallet {\n              __typename\n              walletId\n              address\n              name\n              ... on InternalWallet {\n                createdAt\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                  createdAt\n                }\n              }\n              ... on ExternalWallet {\n                createdAt\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                  orgName\n                  orgAddress\n                }\n              }\n            }\n          }\n        }\n        executionDetails {\n          executedAt\n          transactionHash\n        }\n        createdAt\n        safe {\n          ...CompactSafeFields\n          balances {\n            ...BalanceFragment\n          }\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n          createdAt\n        }\n\n        ... on DelegateTransfer {\n          __typename\n          transfer {\n            amount\n            toAddress\n            tokenAddress\n          }\n        }\n\n        ... on DelegateSwap {\n          __typename\n          ...DelegateSwapDetails\n        }\n\n        ... on DelegateSmartContractTransaction {\n          __typename\n        }\n\n        ... on DelegateBatchTransaction {\n          __typename\n        }\n      }\n    }\n  }\n":
    types.GetTransactionDocument,
  "\n  query getBuiltTransaction($id: String!) {\n    builtTransaction(id: $id) {\n      __typename\n\n      # ... on OwnerTransaction {\n      ... on StartAutomationTransaction {\n        __typename\n        transactionId\n        nonce\n        safeTxHash\n        status\n        txData {\n          to\n          value\n          data\n          operation\n        }\n\n        executionDetails {\n          executedAt\n          transactionHash\n        }\n        createdAt\n        safe {\n          ...CompactSafeFields\n          balances {\n            ...BalanceFragment\n          }\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n        }\n        type\n        taskId\n        name\n      }\n\n      ... on SafeIntent {\n        # __typename\n        ...FullSafeIntent\n      }\n    }\n  }\n":
    types.GetBuiltTransactionDocument,
  "\n  query getTransactions($input: TransactionsInput!) {\n    transactions(input: $input) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        nonce\n        status\n        safeTxHash\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        confirmationDetails {\n          callerOwners\n          confirmationsRequired\n          confirmations {\n            signerClassification\n            createdAt\n            wallet {\n              __typename\n              walletId\n              name\n              address\n              createdAt\n              ... on InternalWallet {\n                createdAt\n                contact {\n                  createdAt\n                  contactId\n                  email\n                  firstName\n                  lastName\n                  orgName\n                }\n              }\n            }\n          }\n        }\n        executionDetails {\n          executedAt\n          transactionHash\n        }\n        createdAt\n        safe {\n          safeId\n          name\n          safeAddress\n          approvalThreshold\n          chainId\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n        }\n\n        ... on OwnerTransfer {\n          __typename\n          transfer {\n            amount\n            toAddress\n            tokenAddress\n          }\n        }\n\n        ... on OwnerSwap {\n          __typename\n          ...OwnerSwapDetails\n        }\n\n        ... on OwnerSmartContractTransaction {\n          __typename\n        }\n\n        ... on OwnerBatchTransaction {\n          __typename\n        }\n\n        ... on SafeOwnershipUpdateTransaction {\n          __typename\n          ownersToAdd\n          ownersToRemove\n          newThreshold\n        }\n\n        ... on StartAutomationTransaction {\n          __typename\n          type\n          taskId\n        }\n\n        ... on UpdatePolicyTransaction {\n          __typename\n          policyChanges {\n            __typename\n            groupId\n            ... on AddGroupPolicyAccess {\n              __typename\n              policies\n            }\n            ... on RemoveGroupPolicyAccess {\n              __typename\n              policies\n            }\n            ... on AddDelegatesToGroup {\n              __typename\n              delegates\n            }\n            ... on RemoveDelegatesFromGroup {\n              __typename\n              delegates\n            }\n            ... on AddDestinations {\n              __typename\n              token\n              destinations\n            }\n            ... on RemoveDestinations {\n              __typename\n              token\n              destinations\n            }\n            ... on AddSpendingLimits {\n              __typename\n              token\n              limits {\n                valueLimit\n                approvals\n                timePeriod\n              }\n            }\n          }\n        }\n      }\n\n      ... on WalletConnectTransaction {\n        ...WalletConnectDetails\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        transactionIndex\n        delegateTxHash\n        status\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        confirmationDetails {\n          callerOwners\n          confirmationsRequired\n          confirmations {\n            signerClassification\n            createdAt\n            wallet {\n              __typename\n              walletId\n              name\n              address\n              createdAt\n              ... on InternalWallet {\n                createdAt\n                contact {\n                  createdAt\n                  contactId\n                  email\n                  firstName\n                  lastName\n                  orgName\n                }\n              }\n            }\n          }\n        }\n        executionDetails {\n          executedAt\n          transactionHash\n        }\n        createdAt\n        safe {\n          safeId\n          name\n          safeAddress\n          approvalThreshold\n          chainId\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n        }\n\n        ... on DelegateTransfer {\n          __typename\n          transfer {\n            amount\n            toAddress\n            tokenAddress\n          }\n        }\n\n        ... on DelegateSwap {\n          __typename\n          ...DelegateSwapDetails\n        }\n\n        ... on DelegateSmartContractTransaction {\n          __typename\n        }\n\n        ... on DelegateBatchTransaction {\n          __typename\n        }\n      }\n    }\n  }\n":
    types.GetTransactionsDocument,
  "\n  query getSafeTransactionsData(\n    $organizationId: OrganizationId!\n    $safeId: SafeId\n    $transactionTypes: [TransactionType!]\n  ) {\n    transactions(\n      input: {\n        organizationId: $organizationId\n        safeId: $safeId\n        transactionTypes: $transactionTypes\n      }\n    ) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        nonce\n        ... on OwnerTransfer {\n          transfer {\n            amount\n            tokenAddress\n          }\n        }\n      }\n      ... on DelegateTransaction {\n        transactionId\n      }\n    }\n  }\n":
    types.GetSafeTransactionsDataDocument,
  "\n  query getSafeTransactionsInfo(\n    $organizationId: OrganizationId!\n    $safeId: SafeId\n  ) {\n    transactions(input: { organizationId: $organizationId, safeId: $safeId }) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        nonce\n        createdBy {\n          firstName\n          lastName\n          email\n        }\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        transactionIndex\n        createdBy {\n          firstName\n          lastName\n          email\n        }\n      }\n      ... on StartAutomationTransaction {\n        __typename\n        type\n      }\n    }\n  }\n":
    types.GetSafeTransactionsInfoDocument,
  "\n  query SafeWithNonce($safeId: SafeId!) {\n    safe(input: { safeId: $safeId }) {\n      safeId\n      currentNonce\n      recommendedNonce\n    }\n  }\n":
    types.SafeWithNonceDocument,
  "\n  mutation submitConfirmation($input: SubmitConfirmationInput!) {\n    submitConfirmation(input: $input) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        safeTxHash\n        nonce\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        confirmationDetails {\n          confirmations {\n            wallet {\n              walletId\n            }\n            signature\n            createdAt\n          }\n        }\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        delegateTxHash\n        transactionIndex\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        recommendedPolicy {\n          groupId\n        }\n        confirmationDetails {\n          confirmations {\n            wallet {\n              walletId\n            }\n            signature\n            createdAt\n          }\n        }\n      }\n    }\n  }\n":
    types.SubmitConfirmationDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation CreateWalletGroup($input: CreateWalletGroupInput!) {\n    createWalletGroup(input: $input)\n  }\n",
): (typeof documents)["\n  mutation CreateWalletGroup($input: CreateWalletGroupInput!) {\n    createWalletGroup(input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation CreateContact($input: CreateContactInput!) {\n    createContact(input: $input) {\n      __typename\n      contactId\n      firstName\n      lastName\n      email\n    }\n  }\n",
): (typeof documents)["\n  mutation CreateContact($input: CreateContactInput!) {\n    createContact(input: $input) {\n      __typename\n      contactId\n      firstName\n      lastName\n      email\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation CreateWallet($input: CreateWalletInput!) {\n    createWallet(input: $input) {\n      __typename\n      walletId\n      name\n      address\n      chainIds\n      createdAt\n      ... on InternalWallet {\n        createdAt\n        contact {\n          createdAt\n          contactId\n          email\n          firstName\n          lastName\n          orgName\n        }\n      }\n      ... on ExternalWallet {\n        createdAt\n        contact {\n          createdAt\n          contactId\n          email\n          firstName\n          lastName\n          orgName\n        }\n      }\n    }\n  }\n",
): (typeof documents)["\n  mutation CreateWallet($input: CreateWalletInput!) {\n    createWallet(input: $input) {\n      __typename\n      walletId\n      name\n      address\n      chainIds\n      createdAt\n      ... on InternalWallet {\n        createdAt\n        contact {\n          createdAt\n          contactId\n          email\n          firstName\n          lastName\n          orgName\n        }\n      }\n      ... on ExternalWallet {\n        createdAt\n        contact {\n          createdAt\n          contactId\n          email\n          firstName\n          lastName\n          orgName\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query GetContact($id: ContactId!) {\n    contact(id: $id) {\n      __typename\n      contactId\n      firstName\n      lastName\n      email\n      orgName\n\n      ... on InternalContact {\n        wallets {\n          address\n          name\n          walletId\n          chainIds\n        }\n      }\n      ... on ExternalContact {\n        wallets {\n          address\n          name\n          walletId\n          chainIds\n        }\n      }\n    }\n  }\n",
): (typeof documents)["\n  query GetContact($id: ContactId!) {\n    contact(id: $id) {\n      __typename\n      contactId\n      firstName\n      lastName\n      email\n      orgName\n\n      ... on InternalContact {\n        wallets {\n          address\n          name\n          walletId\n          chainIds\n        }\n      }\n      ... on ExternalContact {\n        wallets {\n          address\n          name\n          walletId\n          chainIds\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query GetWallet($id: WalletId!) {\n    wallet(id: $id) {\n      walletId\n      name\n      address\n      chainIds\n      ... on InternalWallet {\n        contact {\n          contactId\n          firstName\n          lastName\n        }\n      }\n      ... on ExternalWallet {\n        contact {\n          contactId\n          firstName\n          lastName\n        }\n      }\n    }\n  }\n",
): (typeof documents)["\n  query GetWallet($id: WalletId!) {\n    wallet(id: $id) {\n      walletId\n      name\n      address\n      chainIds\n      ... on InternalWallet {\n        contact {\n          contactId\n          firstName\n          lastName\n        }\n      }\n      ... on ExternalWallet {\n        contact {\n          contactId\n          firstName\n          lastName\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query GetOrgContacts($organizationId: OrganizationId!) {\n    contacts(organizationId: $organizationId) {\n      __typename\n      contactId\n      firstName\n      lastName\n      email\n      orgName\n    }\n  }\n",
): (typeof documents)["\n  query GetOrgContacts($organizationId: OrganizationId!) {\n    contacts(organizationId: $organizationId) {\n      __typename\n      contactId\n      firstName\n      lastName\n      email\n      orgName\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query WalletGroups($organizationId: OrganizationId!) {\n    getWalletGroups(organizationId: $organizationId) {\n      id\n      name\n      wallets {\n        walletId\n        address\n        name\n        createdAt\n        chainIds\n\n        ... on InternalWallet {\n          contact {\n            __typename\n            contactId\n            firstName\n            lastName\n            email\n          }\n        }\n        ... on ExternalWallet {\n          contact {\n            __typename\n            contactId\n            firstName\n            lastName\n            email\n          }\n        }\n      }\n    }\n  }\n",
): (typeof documents)["\n  query WalletGroups($organizationId: OrganizationId!) {\n    getWalletGroups(organizationId: $organizationId) {\n      id\n      name\n      wallets {\n        walletId\n        address\n        name\n        createdAt\n        chainIds\n\n        ... on InternalWallet {\n          contact {\n            __typename\n            contactId\n            firstName\n            lastName\n            email\n          }\n        }\n        ... on ExternalWallet {\n          contact {\n            __typename\n            contactId\n            firstName\n            lastName\n            email\n          }\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query OrganizationWallets(\n    $orgId: OrganizationId!\n    $addressInput: [Address!]\n  ) {\n    organization(id: $orgId) {\n      id\n      wallets(addresses: $addressInput) {\n        __typename\n        walletId\n        name\n        address\n        createdAt\n        chainIds\n        ... on InternalWallet {\n          createdAt\n          contact {\n            contactId\n            createdAt\n            contactId\n            email\n            firstName\n            lastName\n            orgName\n          }\n        }\n        ... on ExternalWallet {\n          createdAt\n          contact {\n            contactId\n            createdAt\n            contactId\n            email\n            firstName\n            lastName\n            orgName\n          }\n        }\n      }\n    }\n  }\n",
): (typeof documents)["\n  query OrganizationWallets(\n    $orgId: OrganizationId!\n    $addressInput: [Address!]\n  ) {\n    organization(id: $orgId) {\n      id\n      wallets(addresses: $addressInput) {\n        __typename\n        walletId\n        name\n        address\n        createdAt\n        chainIds\n        ... on InternalWallet {\n          createdAt\n          contact {\n            contactId\n            createdAt\n            contactId\n            email\n            firstName\n            lastName\n            orgName\n          }\n        }\n        ... on ExternalWallet {\n          createdAt\n          contact {\n            contactId\n            createdAt\n            contactId\n            email\n            firstName\n            lastName\n            orgName\n          }\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation UpdateGroupAddresses($input: AddWalletsToGroupInput!) {\n    addWalletsToGroup(input: $input)\n  }\n",
): (typeof documents)["\n  mutation UpdateGroupAddresses($input: AddWalletsToGroupInput!) {\n    addWalletsToGroup(input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation GrantAccess($input: GrantAccessInput!) {\n    grantAccess(input: $input) {\n      email\n      firstName\n      lastName\n    }\n  }\n",
): (typeof documents)["\n  mutation GrantAccess($input: GrantAccessInput!) {\n    grantAccess(input: $input) {\n      email\n      firstName\n      lastName\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query AccessList {\n    accessList {\n      email\n      firstName\n      lastName\n    }\n  }\n",
): (typeof documents)["\n  query AccessList {\n    accessList {\n      email\n      firstName\n      lastName\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation ResendAccessEmail($email: Email!) {\n    resendAccessEmail(email: $email) {\n      email\n      firstName\n      lastName\n    }\n  }\n",
): (typeof documents)["\n  mutation ResendAccessEmail($email: Email!) {\n    resendAccessEmail(email: $email) {\n      email\n      firstName\n      lastName\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query AuthUser {\n    user {\n      id\n    }\n  }\n",
): (typeof documents)["\n  query AuthUser {\n    user {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query GetPriceByReserves(\n    $token0: Address!\n    $token1: Address!\n    $chainId: ChainId!\n    $mode: String\n  ) {\n    getPriceByReserves(\n      input: { token0: $token0, token1: $token1, chainId: $chainId, mode: $mode }\n    )\n  }\n",
): (typeof documents)["\n  query GetPriceByReserves(\n    $token0: Address!\n    $token1: Address!\n    $chainId: ChainId!\n    $mode: String\n  ) {\n    getPriceByReserves(\n      input: { token0: $token0, token1: $token1, chainId: $chainId, mode: $mode }\n    )\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation sendSomeCoin(\n    $token: Address!\n    $receiver: Address!\n    $chainId: ChainId!\n    $mode: String\n    $rawAmount: String!\n  ) {\n    sendSomeCoin(\n      input: { token: $token, receiver: $receiver, chainId: $chainId, mode: $mode, rawAmount: $rawAmount }\n    )\n  }\n",
): (typeof documents)["\n  mutation sendSomeCoin(\n    $token: Address!\n    $receiver: Address!\n    $chainId: ChainId!\n    $mode: String\n    $rawAmount: String!\n  ) {\n    sendSomeCoin(\n      input: { token: $token, receiver: $receiver, chainId: $chainId, mode: $mode, rawAmount: $rawAmount }\n    )\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation ProvideLiquidity(\n    $receiver: Address!\n    $token0: Address!\n    $token1: Address!\n    $chainId: ChainId!\n    $mode: String\n  ) {\n    delegateProvideLiquidity(\n      input: {\n        receiver: $receiver\n        token0: $token0\n        token1: $token1\n        chainId: $chainId\n        mode: $mode\n      }\n    )\n  }\n",
): (typeof documents)["\n  mutation ProvideLiquidity(\n    $receiver: Address!\n    $token0: Address!\n    $token1: Address!\n    $chainId: ChainId!\n    $mode: String\n  ) {\n    delegateProvideLiquidity(\n      input: {\n        receiver: $receiver\n        token0: $token0\n        token1: $token1\n        chainId: $chainId\n        mode: $mode\n      }\n    )\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation ChangePrice(\n    $token0: Address!\n    $token1: Address!\n    $chainId: ChainId!\n    $newPrice: Float!\n    $mode: String\n  ) {\n    changePrice(\n      input: {\n        token0: $token0\n        token1: $token1\n        chainId: $chainId\n        newPrice: $newPrice\n        mode: $mode\n      }\n    )\n  }\n",
): (typeof documents)["\n  mutation ChangePrice(\n    $token0: Address!\n    $token1: Address!\n    $chainId: ChainId!\n    $newPrice: Float!\n    $mode: String\n  ) {\n    changePrice(\n      input: {\n        token0: $token0\n        token1: $token1\n        chainId: $chainId\n        newPrice: $newPrice\n        mode: $mode\n      }\n    )\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query GetAutomationName($transactionId: TransactionId!) {\n    getAutomationTransaction(input: { transactionId: $transactionId }) {\n      transactionId\n      name\n    }\n  }\n",
): (typeof documents)["\n  query GetAutomationName($transactionId: TransactionId!) {\n    getAutomationTransaction(input: { transactionId: $transactionId }) {\n      transactionId\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query DebugTxBuilder(\n    $generateInput: GenerateTransactionInput\n    $type: AutomationType!\n    $triggersInput: String\n    $chainId: ChainId!\n  ) {\n    debugTransactionBuilder(\n      chainId: $chainId\n      type: $type\n      triggersInput: $triggersInput\n      generateInput: $generateInput\n    ) {\n      triggered\n      generatedTx {\n        to\n        value\n        data\n        operation\n      }\n    }\n  }\n",
): (typeof documents)["\n  query DebugTxBuilder(\n    $generateInput: GenerateTransactionInput\n    $type: AutomationType!\n    $triggersInput: String\n    $chainId: ChainId!\n  ) {\n    debugTransactionBuilder(\n      chainId: $chainId\n      type: $type\n      triggersInput: $triggersInput\n      generateInput: $generateInput\n    ) {\n      triggered\n      generatedTx {\n        to\n        value\n        data\n        operation\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation InsertSafeIntentDoc($input: ProposeSafeIntentInput!) {\n    proposeSafeIntent(input: $input)\n  }\n",
): (typeof documents)["\n  mutation InsertSafeIntentDoc($input: ProposeSafeIntentInput!) {\n    proposeSafeIntent(input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation InsertSafeIntentGroupDoc($input: ProposeSafeIntentGroupInput!) {\n    proposeSafeIntentGroup(input: $input)\n  }\n",
): (typeof documents)["\n  mutation InsertSafeIntentGroupDoc($input: ProposeSafeIntentGroupInput!) {\n    proposeSafeIntentGroup(input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation SignSafeIntentDoc($input: SignSafeIntentInput!) {\n    signSafeIntent(input: $input)\n  }\n",
): (typeof documents)["\n  mutation SignSafeIntentDoc($input: SignSafeIntentInput!) {\n    signSafeIntent(input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query GetExecution(\n    $txHash: String!\n    $safeAddress: Address!\n    $chainId: ChainId!\n  ) {\n    getAutomationExecutionDetails(\n      input: { txHash: $txHash, safeAddress: $safeAddress, chainId: $chainId }\n    ) {\n      ...AutomationExecutionDetails\n    }\n  }\n",
): (typeof documents)["\n  query GetExecution(\n    $txHash: String!\n    $safeAddress: Address!\n    $chainId: ChainId!\n  ) {\n    getAutomationExecutionDetails(\n      input: { txHash: $txHash, safeAddress: $safeAddress, chainId: $chainId }\n    ) {\n      ...AutomationExecutionDetails\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query GetIntentCompleted($safeIntentHash: String!, $chainId: ChainId!) {\n    getIntentCompletedDetails(\n      input: { safeIntentHash: $safeIntentHash, chainId: $chainId }\n    ) {\n      initialRemovalStats {\n        ...AutomationExecutionDetails\n      }\n      twapExecutionStats {\n        ...AutomationExecutionDetails\n      }\n    }\n  }\n",
): (typeof documents)["\n  query GetIntentCompleted($safeIntentHash: String!, $chainId: ChainId!) {\n    getIntentCompletedDetails(\n      input: { safeIntentHash: $safeIntentHash, chainId: $chainId }\n    ) {\n      initialRemovalStats {\n        ...AutomationExecutionDetails\n      }\n      twapExecutionStats {\n        ...AutomationExecutionDetails\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment FunctionAccessFragment on FunctionAccess {\n    sig\n    valueLimit\n  }\n",
): (typeof documents)["\n  fragment FunctionAccessFragment on FunctionAccess {\n    sig\n    valueLimit\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment AllowlistPolicyFragment on AllowlistPolicy {\n    target\n    policyHash\n    functionAccesses {\n      ...FunctionAccessFragment\n    }\n  }\n",
): (typeof documents)["\n  fragment AllowlistPolicyFragment on AllowlistPolicy {\n    target\n    policyHash\n    functionAccesses {\n      ...FunctionAccessFragment\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment SpendingLimitFragment on TransferControls {\n    tokenAddress\n    destinations\n    spendingLimits {\n      valueLimit\n      timePeriod\n      approvals\n    }\n  }\n",
): (typeof documents)["\n  fragment SpendingLimitFragment on TransferControls {\n    tokenAddress\n    destinations\n    spendingLimits {\n      valueLimit\n      timePeriod\n      approvals\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment SwapLimitFragment on SwapLimit {\n    inputTokenAmount\n    outputToken\n    timePeriod\n  }\n",
): (typeof documents)["\n  fragment SwapLimitFragment on SwapLimit {\n    inputTokenAmount\n    outputToken\n    timePeriod\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment SwapPolicyFragment on SwapPolicy {\n    inputToken\n    swapLimits {\n      ...SwapLimitFragment\n    }\n  }\n",
): (typeof documents)["\n  fragment SwapPolicyFragment on SwapPolicy {\n    inputToken\n    swapLimits {\n      ...SwapLimitFragment\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment SetContractAccessFragment on SetContractAccess {\n    __typename\n    groupId\n    target\n    allowed\n  }\n",
): (typeof documents)["\n  fragment SetContractAccessFragment on SetContractAccess {\n    __typename\n    groupId\n    target\n    allowed\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment SetAccessListFragment on SetAccessList {\n    __typename\n    groupId\n    target\n    functionAccesses {\n      ...FunctionAccessFragment\n    }\n  }\n",
): (typeof documents)["\n  fragment SetAccessListFragment on SetAccessList {\n    __typename\n    groupId\n    target\n    functionAccesses {\n      ...FunctionAccessFragment\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment AddSwapLimitsFragment on AddSwapLimits {\n    __typename\n    groupId\n    inputToken\n    limits {\n      ...SwapLimitFragment\n    }\n  }\n",
): (typeof documents)["\n  fragment AddSwapLimitsFragment on AddSwapLimits {\n    __typename\n    groupId\n    inputToken\n    limits {\n      ...SwapLimitFragment\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment CompactSafeFields on Safe {\n    __typename\n    safeId\n    organizationId\n    name\n    safeAddress\n    ownerAddresses\n    approvalThreshold\n    currentNonce\n    recommendedNonce\n    chainId\n    state\n  }\n",
): (typeof documents)["\n  fragment CompactSafeFields on Safe {\n    __typename\n    safeId\n    organizationId\n    name\n    safeAddress\n    ownerAddresses\n    approvalThreshold\n    currentNonce\n    recommendedNonce\n    chainId\n    state\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment BalanceFragment on Balance {\n    assetBalance\n    asset {\n      symbol\n      name\n      decimals\n      contractAddress\n      priceQuote {\n        price\n      }\n    }\n  }\n",
): (typeof documents)["\n  fragment BalanceFragment on Balance {\n    assetBalance\n    asset {\n      symbol\n      name\n      decimals\n      contractAddress\n      priceQuote {\n        price\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment PolicyFragment on PolicyRules {\n    groupId\n    delegates\n    transferControls {\n      ...SpendingLimitFragment\n    }\n    allowlistPolicies {\n      ...AllowlistPolicyFragment\n    }\n    swapPolicies {\n      ...SwapPolicyFragment\n    }\n  }\n",
): (typeof documents)["\n  fragment PolicyFragment on PolicyRules {\n    groupId\n    delegates\n    transferControls {\n      ...SpendingLimitFragment\n    }\n    allowlistPolicies {\n      ...AllowlistPolicyFragment\n    }\n    swapPolicies {\n      ...SwapPolicyFragment\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment OwnerSwapDetails on OwnerSwap {\n    swap {\n      sellToken\n      buyToken\n      sellAmount\n      buyAmount\n      recipient\n      type\n    }\n  }\n",
): (typeof documents)["\n  fragment OwnerSwapDetails on OwnerSwap {\n    swap {\n      sellToken\n      buyToken\n      sellAmount\n      buyAmount\n      recipient\n      type\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment DelegateSwapDetails on DelegateSwap {\n    swap {\n      sellToken\n      buyToken\n      sellAmount\n      buyAmount\n      recipient\n      type\n    }\n  }\n",
): (typeof documents)["\n  fragment DelegateSwapDetails on DelegateSwap {\n    swap {\n      sellToken\n      buyToken\n      sellAmount\n      buyAmount\n      recipient\n      type\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment AutomationExecutionDetails on AutomationExecutionDetailsRes {\n    __typename\n    gasFee\n    blockTimestamp\n    incomingTransfers {\n      from\n      to\n      value\n      tokenAddress\n    }\n    outgoingTransfers {\n      from\n      to\n      value\n      tokenAddress\n    }\n    removePositionStats {\n      totalLiquidityBefore\n      removedLiquidity\n      receivedTokens {\n        tokenAddress\n        amount\n        symbol\n        decimals\n      }\n    }\n    feeDetails {\n      slippage\n      gelatoFee\n    }\n  }\n",
): (typeof documents)["\n  fragment AutomationExecutionDetails on AutomationExecutionDetailsRes {\n    __typename\n    gasFee\n    blockTimestamp\n    incomingTransfers {\n      from\n      to\n      value\n      tokenAddress\n    }\n    outgoingTransfers {\n      from\n      to\n      value\n      tokenAddress\n    }\n    removePositionStats {\n      totalLiquidityBefore\n      removedLiquidity\n      receivedTokens {\n        tokenAddress\n        amount\n        symbol\n        decimals\n      }\n    }\n    feeDetails {\n      slippage\n      gelatoFee\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment FullSafeIntent on SafeIntent {\n    __typename\n    id\n    safe {\n      ...CompactSafeFields\n    }\n    signatures {\n      walletId\n      createdAt\n      walletName\n      walletAddress\n      userId\n    }\n    isForPlayground\n    signaturesRequired\n    transactionStatus\n    safeIntent\n    name\n    safeIntentHash\n    actionStatus\n    createdBy {\n      id\n      firstName\n      lastName\n    }\n    createdAt\n  }\n",
): (typeof documents)["\n  fragment FullSafeIntent on SafeIntent {\n    __typename\n    id\n    safe {\n      ...CompactSafeFields\n    }\n    signatures {\n      walletId\n      createdAt\n      walletName\n      walletAddress\n      userId\n    }\n    isForPlayground\n    signaturesRequired\n    transactionStatus\n    safeIntent\n    name\n    safeIntentHash\n    actionStatus\n    createdBy {\n      id\n      firstName\n      lastName\n    }\n    createdAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment WalletConnectDetails on WalletConnectTransaction {\n    __typename\n    pairingTopic\n    topic\n    eventId\n    sourceName\n    createdBy {\n      id\n      firstName\n      lastName\n      email\n    }\n    confirmationDetails {\n      ...ConfirmationDetails\n    }\n    executionDetails {\n      executedAt\n      transactionHash\n    }\n    createdAt\n\n    safe {\n      ...CompactSafeFields\n      balances {\n        ...BalanceFragment\n      }\n    }\n    sourceName\n    status\n    transactionId\n    txData {\n      to\n      value\n      data\n      operation\n    }\n  }\n",
): (typeof documents)["\n  fragment WalletConnectDetails on WalletConnectTransaction {\n    __typename\n    pairingTopic\n    topic\n    eventId\n    sourceName\n    createdBy {\n      id\n      firstName\n      lastName\n      email\n    }\n    confirmationDetails {\n      ...ConfirmationDetails\n    }\n    executionDetails {\n      executedAt\n      transactionHash\n    }\n    createdAt\n\n    safe {\n      ...CompactSafeFields\n      balances {\n        ...BalanceFragment\n      }\n    }\n    sourceName\n    status\n    transactionId\n    txData {\n      to\n      value\n      data\n      operation\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment ConfirmationDetails on TransactionConfirmationDetails {\n    confirmationsRequired\n    callerOwners\n    confirmations {\n      signature\n      signerClassification\n      createdAt\n      wallet {\n        __typename\n        walletId\n        address\n        name\n        ... on InternalWallet {\n          createdAt\n          contact {\n            __typename\n            contactId\n            firstName\n            lastName\n            createdAt\n          }\n        }\n        ... on ExternalWallet {\n          createdAt\n          contact {\n            __typename\n            contactId\n            firstName\n            lastName\n            orgName\n            orgAddress\n          }\n        }\n      }\n    }\n  }\n",
): (typeof documents)["\n  fragment ConfirmationDetails on TransactionConfirmationDetails {\n    confirmationsRequired\n    callerOwners\n    confirmations {\n      signature\n      signerClassification\n      createdAt\n      wallet {\n        __typename\n        walletId\n        address\n        name\n        ... on InternalWallet {\n          createdAt\n          contact {\n            __typename\n            contactId\n            firstName\n            lastName\n            createdAt\n          }\n        }\n        ... on ExternalWallet {\n          createdAt\n          contact {\n            __typename\n            contactId\n            firstName\n            lastName\n            orgName\n            orgAddress\n          }\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query OrgAutomationTransactions($input: TransactionsInput!) {\n    __typename\n    transactions(input: $input) {\n      ... on StartAutomationTransaction {\n        __typename\n        transactionId\n        taskId\n        name\n        safeInfo: safe {\n          safeId\n          safeAddress\n          chainId\n        }\n      }\n      # for some reason RejectTransaction must be included in the query\n      # otherwise there will be a keyFields error\n      ... on RejectTransaction {\n        __typename\n        transactionId\n      }\n      ... on OwnerTransfer {\n        __typename\n        transactionId\n      }\n    }\n  }\n",
): (typeof documents)["\n  query OrgAutomationTransactions($input: TransactionsInput!) {\n    __typename\n    transactions(input: $input) {\n      ... on StartAutomationTransaction {\n        __typename\n        transactionId\n        taskId\n        name\n        safeInfo: safe {\n          safeId\n          safeAddress\n          chainId\n        }\n      }\n      # for some reason RejectTransaction must be included in the query\n      # otherwise there will be a keyFields error\n      ... on RejectTransaction {\n        __typename\n        transactionId\n      }\n      ... on OwnerTransfer {\n        __typename\n        transactionId\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query getTemplates($organizationId: OrganizationId!) {\n    templates(organizationId: $organizationId) {\n      ...TemplateFields\n    }\n  }\n",
): (typeof documents)["\n  query getTemplates($organizationId: OrganizationId!) {\n    templates(organizationId: $organizationId) {\n      ...TemplateFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query PriceQuote($symbol: String!) {\n    getPriceQuote(symbol: $symbol) {\n      price\n      priceChange1H\n      priceChange24H\n      priceChange7D\n      priceChange30D\n      currency\n      updatedAt\n    }\n  }\n",
): (typeof documents)["\n  query PriceQuote($symbol: String!) {\n    getPriceQuote(symbol: $symbol) {\n      price\n      priceChange1H\n      priceChange24H\n      priceChange7D\n      priceChange30D\n      currency\n      updatedAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  fragment TemplateFields on Template {\n    id\n    chainId\n    to\n    value\n    data\n    operation\n    organizationId\n    name\n    createdAt\n    createdBy {\n      id\n      firstName\n      lastName\n      email\n    }\n  }\n",
): (typeof documents)["\n  fragment TemplateFields on Template {\n    id\n    chainId\n    to\n    value\n    data\n    operation\n    organizationId\n    name\n    createdAt\n    createdBy {\n      id\n      firstName\n      lastName\n      email\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query getTemplate($input: GetTemplateInput!) {\n    template(input: $input) {\n      ...TemplateFields\n    }\n  }\n",
): (typeof documents)["\n  query getTemplate($input: GetTemplateInput!) {\n    template(input: $input) {\n      ...TemplateFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query UserOrganizations {\n    userOrganizations {\n      id\n    }\n  }\n",
): (typeof documents)["\n  query UserOrganizations {\n    userOrganizations {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query GetAutomation(\n    $automationManagerAddress: Address!\n    $safeAddress: Address!\n    $automationNonce: BigInt!\n    $chainId: ChainId!\n  ) {\n    automation(\n      input: {\n        automationManagerAddress: $automationManagerAddress\n        safeAddress: $safeAddress\n        automationNonce: $automationNonce\n        chainId: $chainId\n      }\n    ) {\n      status\n    }\n  }\n",
): (typeof documents)["\n  query GetAutomation(\n    $automationManagerAddress: Address!\n    $safeAddress: Address!\n    $automationNonce: BigInt!\n    $chainId: ChainId!\n  ) {\n    automation(\n      input: {\n        automationManagerAddress: $automationManagerAddress\n        safeAddress: $safeAddress\n        automationNonce: $automationNonce\n        chainId: $chainId\n      }\n    ) {\n      status\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query GetGelatoChecks($taskId: TransactionHash!, $chainId: ChainId!) {\n    getGelatoChecks(input: { taskId: $taskId, chainId: $chainId }) {\n      eventName\n      taskId\n      canExec\n      errorMessage\n      blockTimestamp\n      automationManagerAddress\n    }\n  }\n",
): (typeof documents)["\n  query GetGelatoChecks($taskId: TransactionHash!, $chainId: ChainId!) {\n    getGelatoChecks(input: { taskId: $taskId, chainId: $chainId }) {\n      eventName\n      taskId\n      canExec\n      errorMessage\n      blockTimestamp\n      automationManagerAddress\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation InitiateSlackAuth($code: String!) {\n    initiateSlackAuth(code: $code)\n  }\n",
): (typeof documents)["\n  mutation InitiateSlackAuth($code: String!) {\n    initiateSlackAuth(code: $code)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation SendRedirectEmail($userId: String!) {\n    resendEmailVerification(userId: $userId)\n  }\n",
): (typeof documents)["\n  mutation SendRedirectEmail($userId: String!) {\n    resendEmailVerification(userId: $userId)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation AcceptInvitation($input: InviteAcceptInput!) {\n    acceptInvite(input: $input) {\n      id\n      email\n    }\n  }\n",
): (typeof documents)["\n  mutation AcceptInvitation($input: InviteAcceptInput!) {\n    acceptInvite(input: $input) {\n      id\n      email\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query EmailAccessList($email: Email!) {\n    emailAccess(email: $email) {\n      firstName\n      lastName\n      email\n    }\n  }\n",
): (typeof documents)["\n  query EmailAccessList($email: Email!) {\n    emailAccess(email: $email) {\n      firstName\n      lastName\n      email\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query UserPendingOrgInvitations($email: Email!) {\n    userPendingInvitations(email: $email) {\n      id\n      firstName\n      lastName\n      email\n      status\n      expiry\n      role {\n        name\n      }\n      organization {\n        name\n        id\n      }\n      invitedByUser {\n        email\n        firstName\n        lastName\n      }\n    }\n  }\n",
): (typeof documents)["\n  query UserPendingOrgInvitations($email: Email!) {\n    userPendingInvitations(email: $email) {\n      id\n      firstName\n      lastName\n      email\n      status\n      expiry\n      role {\n        name\n      }\n      organization {\n        name\n        id\n      }\n      invitedByUser {\n        email\n        firstName\n        lastName\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation CreateOrganization($name: String!) {\n    createOrganization(name: $name) {\n      name\n      id\n    }\n  }\n",
): (typeof documents)["\n  mutation CreateOrganization($name: String!) {\n    createOrganization(name: $name) {\n      name\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation Register($input: RegisterUserInput!) {\n    register(input: $input) {\n      firstName\n      id\n    }\n  }\n",
): (typeof documents)["\n  mutation Register($input: RegisterUserInput!) {\n    register(input: $input) {\n      firstName\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation InviteUsers(\n    $input: [InviteUserInput!]!\n    $organizationId: OrganizationId!\n  ) {\n    inviteUsers(input: $input, organizationId: $organizationId) {\n      email\n    }\n  }\n",
): (typeof documents)["\n  mutation InviteUsers(\n    $input: [InviteUserInput!]!\n    $organizationId: OrganizationId!\n  ) {\n    inviteUsers(input: $input, organizationId: $organizationId) {\n      email\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query OrganizationData($input: OrganizationId!) {\n    organization(id: $input) {\n      name\n      id\n      members {\n        user {\n          id\n          email\n          firstName\n          lastName\n        }\n        role {\n          name\n          permissions {\n            permission\n          }\n        }\n        status\n      }\n    }\n  }\n",
): (typeof documents)["\n  query OrganizationData($input: OrganizationId!) {\n    organization(id: $input) {\n      name\n      id\n      members {\n        user {\n          id\n          email\n          firstName\n          lastName\n        }\n        role {\n          name\n          permissions {\n            permission\n          }\n        }\n        status\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query PolicyTypes($input: PolicyTypesInput!) {\n    policyTypes(input: $input)\n  }\n",
): (typeof documents)["\n  query PolicyTypes($input: PolicyTypesInput!) {\n    policyTypes(input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation UpdateSafe($input: UpdateSafeInput!) {\n    updateSafe(input: $input)\n  }\n",
): (typeof documents)["\n  mutation UpdateSafe($input: UpdateSafeInput!) {\n    updateSafe(input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation ImportSafe($input: ImportSafeInput!) {\n    importSafe(input: $input) {\n      __typename\n      safeId\n      organizationId\n      name\n      safeAddress\n      ownerAddresses\n      approvalThreshold\n      currentNonce\n      recommendedNonce\n      chainId\n      balances {\n        assetBalance\n        asset {\n          symbol\n          name\n          decimals\n          contractAddress\n          priceQuote {\n            price\n            priceChange24H\n            priceChange1H\n          }\n        }\n      }\n      policy {\n        groupId\n        delegates\n        transferControls {\n          tokenAddress\n          destinations\n          spendingLimits {\n            valueLimit\n            timePeriod\n            approvals\n          }\n        }\n      }\n    }\n  }\n",
): (typeof documents)["\n  mutation ImportSafe($input: ImportSafeInput!) {\n    importSafe(input: $input) {\n      __typename\n      safeId\n      organizationId\n      name\n      safeAddress\n      ownerAddresses\n      approvalThreshold\n      currentNonce\n      recommendedNonce\n      chainId\n      balances {\n        assetBalance\n        asset {\n          symbol\n          name\n          decimals\n          contractAddress\n          priceQuote {\n            price\n            priceChange24H\n            priceChange1H\n          }\n        }\n      }\n      policy {\n        groupId\n        delegates\n        transferControls {\n          tokenAddress\n          destinations\n          spendingLimits {\n            valueLimit\n            timePeriod\n            approvals\n          }\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query CompactOrganizationSafesCompact(\n    $organizationId: OrganizationId!\n    $chainId: ChainId\n    $includeHidden: Boolean\n  ) {\n    safes(\n      organizationId: $organizationId\n      chainId: $chainId\n      includeHidden: $includeHidden\n    ) {\n      ...CompactSafeFields\n    }\n  }\n",
): (typeof documents)["\n  query CompactOrganizationSafesCompact(\n    $organizationId: OrganizationId!\n    $chainId: ChainId\n    $includeHidden: Boolean\n  ) {\n    safes(\n      organizationId: $organizationId\n      chainId: $chainId\n      includeHidden: $includeHidden\n    ) {\n      ...CompactSafeFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query OrganizationSafesWithBalances(\n    $organizationId: OrganizationId!\n    $chainId: ChainId\n  ) {\n    safes(organizationId: $organizationId, chainId: $chainId) {\n      ...CompactSafeFields\n      balances {\n        assetBalance\n        asset {\n          symbol\n          name\n          decimals\n          contractAddress\n          priceQuote {\n            price\n          }\n        }\n      }\n    }\n  }\n",
): (typeof documents)["\n  query OrganizationSafesWithBalances(\n    $organizationId: OrganizationId!\n    $chainId: ChainId\n  ) {\n    safes(organizationId: $organizationId, chainId: $chainId) {\n      ...CompactSafeFields\n      balances {\n        assetBalance\n        asset {\n          symbol\n          name\n          decimals\n          contractAddress\n          priceQuote {\n            price\n          }\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query OrganizationSafesWithDelegates(\n    $organizationId: OrganizationId!\n    $chainId: ChainId\n    $includeHidden: Boolean\n  ) {\n    organization(id: $organizationId) {\n      id\n      safes(chainId: $chainId, includeHidden: $includeHidden) {\n        ...CompactSafeFields\n        delegateAddresses\n      }\n    }\n  }\n",
): (typeof documents)["\n  query OrganizationSafesWithDelegates(\n    $organizationId: OrganizationId!\n    $chainId: ChainId\n    $includeHidden: Boolean\n  ) {\n    organization(id: $organizationId) {\n      id\n      safes(chainId: $chainId, includeHidden: $includeHidden) {\n        ...CompactSafeFields\n        delegateAddresses\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query SafeCompact($input: SafeQueryInput!) {\n    safe(input: $input) {\n      ...CompactSafeFields\n    }\n  }\n",
): (typeof documents)["\n  query SafeCompact($input: SafeQueryInput!) {\n    safe(input: $input) {\n      ...CompactSafeFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query SafeWithBalance($input: SafeQueryInput!) {\n    safe(input: $input) {\n      ...CompactSafeFields\n      balances {\n        ...BalanceFragment\n      }\n    }\n  }\n",
): (typeof documents)["\n  query SafeWithBalance($input: SafeQueryInput!) {\n    safe(input: $input) {\n      ...CompactSafeFields\n      balances {\n        ...BalanceFragment\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query SafeWithBalanceAndPolicies($input: SafeQueryInput!) {\n    safe(input: $input) {\n      ...CompactSafeFields\n      policy {\n        ...PolicyFragment\n      }\n      balances {\n        ...BalanceFragment\n      }\n    }\n  }\n",
): (typeof documents)["\n  query SafeWithBalanceAndPolicies($input: SafeQueryInput!) {\n    safe(input: $input) {\n      ...CompactSafeFields\n      policy {\n        ...PolicyFragment\n      }\n      balances {\n        ...BalanceFragment\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query SafeWithDelegates($input: SafeQueryInput!) {\n    safe(input: $input) {\n      ...CompactSafeFields\n      delegateAddresses\n    }\n  }\n",
): (typeof documents)["\n  query SafeWithDelegates($input: SafeQueryInput!) {\n    safe(input: $input) {\n      ...CompactSafeFields\n      delegateAddresses\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query SafeWithPolicies($input: SafeQueryInput!) {\n    safe(input: $input) {\n      ...CompactSafeFields\n      policy {\n        ...PolicyFragment\n      }\n    }\n  }\n",
): (typeof documents)["\n  query SafeWithPolicies($input: SafeQueryInput!) {\n    safe(input: $input) {\n      ...CompactSafeFields\n      policy {\n        ...PolicyFragment\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation UpdateOrg($input: UpdateOrganizationInput!) {\n    updateOrganization(input: $input)\n  }\n",
): (typeof documents)["\n  mutation UpdateOrg($input: UpdateOrganizationInput!) {\n    updateOrganization(input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query VerifySlackAuth($userId: UserId!) {\n    verifySlackAuth(userId: $userId)\n  }\n",
): (typeof documents)["\n  query VerifySlackAuth($userId: UserId!) {\n    verifySlackAuth(userId: $userId)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation UpdateUser($input: UpdateUserInput!) {\n    updateUser(input: $input) {\n      id\n    }\n  }\n",
): (typeof documents)["\n  mutation UpdateUser($input: UpdateUserInput!) {\n    updateUser(input: $input) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query GetApiKeys {\n    apiKeys {\n      id\n      name\n      key\n      lastUsed\n      createdAt\n    }\n  }\n",
): (typeof documents)["\n  query GetApiKeys {\n    apiKeys {\n      id\n      name\n      key\n      lastUsed\n      createdAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation CreateApiKey($input: CreateApiKeyInput!) {\n    createApiKey(input: $input) {\n      id\n      name\n      key\n      createdAt\n    }\n  }\n",
): (typeof documents)["\n  mutation CreateApiKey($input: CreateApiKeyInput!) {\n    createApiKey(input: $input) {\n      id\n      name\n      key\n      createdAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation UpdateApiKey($input: UpdateApiKeyInput!) {\n    updateApiKey(input: $input) {\n      id\n      name\n    }\n  }\n",
): (typeof documents)["\n  mutation UpdateApiKey($input: UpdateApiKeyInput!) {\n    updateApiKey(input: $input) {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation DeleteApiKey($id: ApiKeyId!) {\n    deleteApiKey(id: $id) {\n      id\n    }\n  }\n",
): (typeof documents)["\n  mutation DeleteApiKey($id: ApiKeyId!) {\n    deleteApiKey(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation InviteNewMember(\n    $input: [InviteUserInput!]!\n    $organizationId: OrganizationId!\n  ) {\n    inviteUsers(input: $input, organizationId: $organizationId) {\n      email\n    }\n  }\n",
): (typeof documents)["\n  mutation InviteNewMember(\n    $input: [InviteUserInput!]!\n    $organizationId: OrganizationId!\n  ) {\n    inviteUsers(input: $input, organizationId: $organizationId) {\n      email\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query PendingEmailInvitations($orgId: OrganizationId!) {\n    pendingInvitations(orgId: $orgId) {\n      invitations {\n        email\n      }\n    }\n  }\n",
): (typeof documents)["\n  query PendingEmailInvitations($orgId: OrganizationId!) {\n    pendingInvitations(orgId: $orgId) {\n      invitations {\n        email\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query InvitationById($id: InvitationId!) {\n    invitation(id: $id) {\n      firstName\n      lastName\n      email\n      role {\n        name\n      }\n      status\n    }\n  }\n",
): (typeof documents)["\n  query InvitationById($id: InvitationId!) {\n    invitation(id: $id) {\n      firstName\n      lastName\n      email\n      role {\n        name\n      }\n      status\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation DeleteInvite($id: InvitationId!) {\n    deleteInvite(id: $id)\n  }\n",
): (typeof documents)["\n  mutation DeleteInvite($id: InvitationId!) {\n    deleteInvite(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation ResendInvite($id: InvitationId!) {\n    resendInvite(id: $id)\n  }\n",
): (typeof documents)["\n  mutation ResendInvite($id: InvitationId!) {\n    resendInvite(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation DeactivateMember($input: UpdateMemberStatusInput!) {\n    deactivateMember(input: $input)\n  }\n",
): (typeof documents)["\n  mutation DeactivateMember($input: UpdateMemberStatusInput!) {\n    deactivateMember(input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation ActivateMember($input: UpdateMemberStatusInput!) {\n    activateMember(input: $input)\n  }\n",
): (typeof documents)["\n  mutation ActivateMember($input: UpdateMemberStatusInput!) {\n    activateMember(input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation UpdateMemberRole($input: UpdateMemberRoleInput!) {\n    updateMemberRole(input: $input)\n  }\n",
): (typeof documents)["\n  mutation UpdateMemberRole($input: UpdateMemberRoleInput!) {\n    updateMemberRole(input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query PendingInvitationsQuery($orgId: OrganizationId!) {\n    pendingInvitations(orgId: $orgId) {\n      invitations {\n        id\n        email\n        firstName\n        lastName\n        role {\n          name\n        }\n        status\n      }\n    }\n  }\n",
): (typeof documents)["\n  query PendingInvitationsQuery($orgId: OrganizationId!) {\n    pendingInvitations(orgId: $orgId) {\n      invitations {\n        id\n        email\n        firstName\n        lastName\n        role {\n          name\n        }\n        status\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query Member($organizationId: OrganizationId!, $userId: UserId!) {\n    member(organizationId: $organizationId, userId: $userId) {\n      role {\n        name\n      }\n      user {\n        id\n        firstName\n        lastName\n        email\n      }\n      joinedAt\n      status\n    }\n  }\n",
): (typeof documents)["\n  query Member($organizationId: OrganizationId!, $userId: UserId!) {\n    member(organizationId: $organizationId, userId: $userId) {\n      role {\n        name\n      }\n      user {\n        id\n        firstName\n        lastName\n        email\n      }\n      joinedAt\n      status\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query safeTransactions(\n    $organizationId: OrganizationId!\n    $safeId: SafeId\n    $transactionIds: [TransactionId!]\n  ) {\n    transactions(\n      input: {\n        organizationId: $organizationId\n        safeId: $safeId\n        transactionIds: $transactionIds\n      }\n    ) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        nonce\n        status\n        confirmationDetails {\n          confirmations {\n            createdAt\n            wallet {\n              walletId\n              address\n            }\n          }\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n          createdAt\n        }\n        txData {\n          to\n          value\n          data\n          operation\n        }\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        transactionIndex\n        status\n        confirmationDetails {\n          confirmations {\n            createdAt\n            wallet {\n              walletId\n              address\n            }\n          }\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n          createdAt\n        }\n        txData {\n          to\n          value\n          data\n          operation\n        }\n      }\n\n      ... on StartAutomationTransaction {\n        __typename\n        type\n      }\n    }\n  }\n",
): (typeof documents)["\n  query safeTransactions(\n    $organizationId: OrganizationId!\n    $safeId: SafeId\n    $transactionIds: [TransactionId!]\n  ) {\n    transactions(\n      input: {\n        organizationId: $organizationId\n        safeId: $safeId\n        transactionIds: $transactionIds\n      }\n    ) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        nonce\n        status\n        confirmationDetails {\n          confirmations {\n            createdAt\n            wallet {\n              walletId\n              address\n            }\n          }\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n          createdAt\n        }\n        txData {\n          to\n          value\n          data\n          operation\n        }\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        transactionIndex\n        status\n        confirmationDetails {\n          confirmations {\n            createdAt\n            wallet {\n              walletId\n              address\n            }\n          }\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n          createdAt\n        }\n        txData {\n          to\n          value\n          data\n          operation\n        }\n      }\n\n      ... on StartAutomationTransaction {\n        __typename\n        type\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query ZeroExSwapPrice($input: ZeroExSwapPriceInput!) {\n    getZeroExSwapPrice(input: $input) {\n      __typename\n      ... on ZeroExSwapPrice {\n        buyAmount\n        sellAmount\n      }\n      ... on ErrorResponse {\n        error {\n          code\n          reason\n          description\n        }\n      }\n    }\n  }\n",
): (typeof documents)["\n  query ZeroExSwapPrice($input: ZeroExSwapPriceInput!) {\n    getZeroExSwapPrice(input: $input) {\n      __typename\n      ... on ZeroExSwapPrice {\n        buyAmount\n        sellAmount\n      }\n      ... on ErrorResponse {\n        error {\n          code\n          reason\n          description\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation AddSecretsToTaskIdMutation($input: AddSecretsToTaskIdInput!) {\n    addSecretsToTaskIdMutation(input: $input)\n  }\n",
): (typeof documents)["\n  mutation AddSecretsToTaskIdMutation($input: AddSecretsToTaskIdInput!) {\n    addSecretsToTaskIdMutation(input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query AutomationTransaction($taskId: String!, $type: AutomationTxType!) {\n    getAutomationTransaction(input: { taskId: $taskId, type: $type }) {\n      transactionId\n    }\n  }\n",
): (typeof documents)["\n  query AutomationTransaction($taskId: String!, $type: AutomationTxType!) {\n    getAutomationTransaction(input: { taskId: $taskId, type: $type }) {\n      transactionId\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation CreateCustomAbi($input: CreateCustomAbiInput!) {\n    createCustomAbi(input: $input) {\n      contractAddress\n    }\n  }\n",
): (typeof documents)["\n  mutation CreateCustomAbi($input: CreateCustomAbiInput!) {\n    createCustomAbi(input: $input) {\n      contractAddress\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation CreateTemplate($input: CreateTemplateInput!) {\n    createTemplate(input: $input) {\n      id\n    }\n  }\n",
): (typeof documents)["\n  mutation CreateTemplate($input: CreateTemplateInput!) {\n    createTemplate(input: $input) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query SmartContractsAbis(\n    $chainId: ChainId!\n    $organizationId: OrganizationId!\n  ) {\n    customAbis(chainId: $chainId, organizationId: $organizationId) {\n      id\n      abi\n      chainId\n      contractAddress\n      name\n    }\n  }\n",
): (typeof documents)["\n  query SmartContractsAbis(\n    $chainId: ChainId!\n    $organizationId: OrganizationId!\n  ) {\n    customAbis(chainId: $chainId, organizationId: $organizationId) {\n      id\n      abi\n      chainId\n      contractAddress\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query GenerateTransactionFromArgs($input: GenerateTransactionInput!) {\n    generateTransactionFromArgs(input: $input) {\n      to\n      value\n      data\n      operation\n    }\n  }\n",
): (typeof documents)["\n  query GenerateTransactionFromArgs($input: GenerateTransactionInput!) {\n    generateTransactionFromArgs(input: $input) {\n      to\n      value\n      data\n      operation\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query RecommendedPolicyDelegateBatch($input: RecommendedDelegateBatchInput!) {\n    recommendedPolicyDelegateBatch(input: $input) {\n      policyRules {\n        groupId\n      }\n      nextTransactionIndex\n      approvalThreshold\n    }\n  }\n",
): (typeof documents)["\n  query RecommendedPolicyDelegateBatch($input: RecommendedDelegateBatchInput!) {\n    recommendedPolicyDelegateBatch(input: $input) {\n      policyRules {\n        groupId\n      }\n      nextTransactionIndex\n      approvalThreshold\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query RecommendedPolicyDelegateSmartContractTransaction(\n    $input: RecommendedDelegateSmartContractTxInput!\n  ) {\n    recommendedPolicyDelegateSmartContractTransaction(input: $input) {\n      policyRules {\n        groupId\n        allowlistPolicies {\n          policyHash\n          functionAccesses {\n            sig\n          }\n        }\n      }\n      nextTransactionIndex\n      approvalThreshold\n    }\n  }\n",
): (typeof documents)["\n  query RecommendedPolicyDelegateSmartContractTransaction(\n    $input: RecommendedDelegateSmartContractTxInput!\n  ) {\n    recommendedPolicyDelegateSmartContractTransaction(input: $input) {\n      policyRules {\n        groupId\n        allowlistPolicies {\n          policyHash\n          functionAccesses {\n            sig\n          }\n        }\n      }\n      nextTransactionIndex\n      approvalThreshold\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query RecommendedPolicyDelegateSwap($input: RecommendedDelegateSwapInput!) {\n    recommendedPolicyDelegateSwap(input: $input) {\n      policyRules {\n        groupId\n      }\n      nextTransactionIndex\n      approvalThreshold\n    }\n  }\n",
): (typeof documents)["\n  query RecommendedPolicyDelegateSwap($input: RecommendedDelegateSwapInput!) {\n    recommendedPolicyDelegateSwap(input: $input) {\n      policyRules {\n        groupId\n      }\n      nextTransactionIndex\n      approvalThreshold\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query RecommendedPolicyDelegateTransfer(\n    $input: CreateDelegateTransferInput!\n  ) {\n    recommendedPolicyDelegateTransfer(input: $input) {\n      policyRules {\n        groupId\n      }\n      nextTransactionIndex\n      approvalThreshold\n    }\n  }\n",
): (typeof documents)["\n  query RecommendedPolicyDelegateTransfer(\n    $input: CreateDelegateTransferInput!\n  ) {\n    recommendedPolicyDelegateTransfer(input: $input) {\n      policyRules {\n        groupId\n      }\n      nextTransactionIndex\n      approvalThreshold\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation ProposeDelegateTransaction(\n    $input: ProposeDelegateTransactionInput!\n  ) {\n    proposeDelegateTransaction(input: $input) {\n      transactionId\n    }\n  }\n",
): (typeof documents)["\n  mutation ProposeDelegateTransaction(\n    $input: ProposeDelegateTransactionInput!\n  ) {\n    proposeDelegateTransaction(input: $input) {\n      transactionId\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation ProposeOwnerTransaction($input: ProposeOwnerTransactionInput!) {\n    proposeOwnerTransaction(input: $input) {\n      transactionId\n    }\n  }\n",
): (typeof documents)["\n  mutation ProposeOwnerTransaction($input: ProposeOwnerTransactionInput!) {\n    proposeOwnerTransaction(input: $input) {\n      transactionId\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation ProposeUpdateAutomationTransaction(\n    $input: ProposeUpdateAutomationInput!\n  ) {\n    proposeUpdateAutomationTransaction(input: $input) {\n      transactionId\n    }\n  }\n",
): (typeof documents)["\n  mutation ProposeUpdateAutomationTransaction(\n    $input: ProposeUpdateAutomationInput!\n  ) {\n    proposeUpdateAutomationTransaction(input: $input) {\n      transactionId\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation RejectAutomationTemplateProposal(\n    $input: RejectAutomationTemplateProposalInput!\n  ) {\n    rejectAutomationTemplateProposal(input: $input)\n  }\n",
): (typeof documents)["\n  mutation RejectAutomationTemplateProposal(\n    $input: RejectAutomationTemplateProposalInput!\n  ) {\n    rejectAutomationTemplateProposal(input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation RejectDelegateTransaction($transactionId: TransactionId!) {\n    rejectDelegateTransaction(transactionId: $transactionId) {\n      transactionId\n    }\n  }\n",
): (typeof documents)["\n  mutation RejectDelegateTransaction($transactionId: TransactionId!) {\n    rejectDelegateTransaction(transactionId: $transactionId) {\n      transactionId\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query GetSafeIntent($id: String!) {\n    safeIntent(id: $id) {\n      ...FullSafeIntent\n    }\n  }\n",
): (typeof documents)["\n  query GetSafeIntent($id: String!) {\n    safeIntent(id: $id) {\n      ...FullSafeIntent\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query GetSafeIntents($input: SafeIntentsInput!) {\n    safeIntents(input: $input) {\n      ...FullSafeIntent\n    }\n  }\n",
): (typeof documents)["\n  query GetSafeIntents($input: SafeIntentsInput!) {\n    safeIntents(input: $input) {\n      ...FullSafeIntent\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query GetSafeIntentGroup($id: String!) {\n    safeIntentGroup(id: $id) {\n      id\n      safeIntents {\n        ...FullSafeIntent\n      }\n    }\n  }\n",
): (typeof documents)["\n  query GetSafeIntentGroup($id: String!) {\n    safeIntentGroup(id: $id) {\n      id\n      safeIntents {\n        ...FullSafeIntent\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation UpdateSafeIntent($input: UpdateSafeIntentInput!) {\n    updateSafeIntent(input: $input)\n  }\n",
): (typeof documents)["\n  mutation UpdateSafeIntent($input: UpdateSafeIntentInput!) {\n    updateSafeIntent(input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query getTransactionConfirmations($transactionId: TransactionId!) {\n    transaction(transactionId: $transactionId) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        createdAt\n        confirmationDetails {\n          confirmationsRequired\n          confirmations {\n            wallet {\n              __typename\n              walletId\n              address\n              name\n              ... on InternalWallet {\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                }\n              }\n            }\n            signerClassification\n            signature\n            createdAt\n          }\n        }\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        createdAt\n        confirmationDetails {\n          confirmationsRequired\n          confirmations {\n            wallet {\n              __typename\n              walletId\n              address\n              name\n              ... on InternalWallet {\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                }\n              }\n            }\n            signerClassification\n            signature\n            createdAt\n          }\n        }\n      }\n    }\n  }\n",
): (typeof documents)["\n  query getTransactionConfirmations($transactionId: TransactionId!) {\n    transaction(transactionId: $transactionId) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        createdAt\n        confirmationDetails {\n          confirmationsRequired\n          confirmations {\n            wallet {\n              __typename\n              walletId\n              address\n              name\n              ... on InternalWallet {\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                }\n              }\n            }\n            signerClassification\n            signature\n            createdAt\n          }\n        }\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        createdAt\n        confirmationDetails {\n          confirmationsRequired\n          confirmations {\n            wallet {\n              __typename\n              walletId\n              address\n              name\n              ... on InternalWallet {\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                }\n              }\n            }\n            signerClassification\n            signature\n            createdAt\n          }\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query getTransaction($transactionId: TransactionId!) {\n    transaction(transactionId: $transactionId) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        nonce\n        safeTxHash\n        status\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        confirmationDetails {\n          confirmationsRequired\n          callerOwners\n          confirmations {\n            signature\n            signerClassification\n            createdAt\n            wallet {\n              __typename\n              walletId\n              address\n              name\n              ... on InternalWallet {\n                createdAt\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                  createdAt\n                }\n              }\n              ... on ExternalWallet {\n                createdAt\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                  orgName\n                  orgAddress\n                }\n              }\n            }\n          }\n        }\n        executionDetails {\n          executedAt\n          transactionHash\n        }\n        createdAt\n        safe {\n          ...CompactSafeFields\n          balances {\n            ...BalanceFragment\n          }\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n          createdAt\n        }\n\n        ... on OwnerSmartContractTransaction {\n          __typename\n        }\n\n        ... on OwnerBatchTransaction {\n          __typename\n        }\n\n        ... on OwnerTransfer {\n          __typename\n          transfer {\n            amount\n            toAddress\n            tokenAddress\n          }\n        }\n\n        ... on OwnerSwap {\n          ...OwnerSwapDetails\n        }\n\n        ... on SafeOwnershipUpdateTransaction {\n          __typename\n          ownersToAdd\n          ownersToRemove\n          newThreshold\n        }\n\n        ... on UpdatePolicyTransaction {\n          __typename\n          policyChanges {\n            __typename\n            groupId\n            ... on AddGroupPolicyAccess {\n              __typename\n              policies\n            }\n            ... on RemoveGroupPolicyAccess {\n              __typename\n              policies\n            }\n            ... on AddDelegatesToGroup {\n              __typename\n              delegates\n            }\n            ... on RemoveDelegatesFromGroup {\n              __typename\n              delegates\n            }\n            ... on AddDestinations {\n              __typename\n              token\n              destinations\n            }\n            ... on RemoveDestinations {\n              __typename\n              token\n              destinations\n            }\n            ... on AddSpendingLimits {\n              __typename\n              token\n              limits {\n                valueLimit\n                approvals\n                timePeriod\n              }\n            }\n\n            ... on SetContractAccess {\n              ...SetContractAccessFragment\n            }\n\n            ... on SetAccessList {\n              ...SetAccessListFragment\n            }\n\n            ... on AddSwapLimits {\n              ...AddSwapLimitsFragment\n            }\n          }\n        }\n      }\n\n      ... on StartAutomationTransaction {\n        __typename\n        type\n        taskId\n        name\n      }\n\n      ... on WalletConnectTransaction {\n        ...WalletConnectDetails\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        transactionIndex\n        delegateAddress\n        delegateTxHash\n        status\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        recommendedPolicy {\n          groupId\n        }\n        confirmationDetails {\n          confirmationsRequired\n          callerOwners\n          confirmations {\n            signature\n            signerClassification\n            createdAt\n            wallet {\n              __typename\n              walletId\n              address\n              name\n              ... on InternalWallet {\n                createdAt\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                  createdAt\n                }\n              }\n              ... on ExternalWallet {\n                createdAt\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                  orgName\n                  orgAddress\n                }\n              }\n            }\n          }\n        }\n        executionDetails {\n          executedAt\n          transactionHash\n        }\n        createdAt\n        safe {\n          ...CompactSafeFields\n          balances {\n            ...BalanceFragment\n          }\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n          createdAt\n        }\n\n        ... on DelegateTransfer {\n          __typename\n          transfer {\n            amount\n            toAddress\n            tokenAddress\n          }\n        }\n\n        ... on DelegateSwap {\n          __typename\n          ...DelegateSwapDetails\n        }\n\n        ... on DelegateSmartContractTransaction {\n          __typename\n        }\n\n        ... on DelegateBatchTransaction {\n          __typename\n        }\n      }\n    }\n  }\n",
): (typeof documents)["\n  query getTransaction($transactionId: TransactionId!) {\n    transaction(transactionId: $transactionId) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        nonce\n        safeTxHash\n        status\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        confirmationDetails {\n          confirmationsRequired\n          callerOwners\n          confirmations {\n            signature\n            signerClassification\n            createdAt\n            wallet {\n              __typename\n              walletId\n              address\n              name\n              ... on InternalWallet {\n                createdAt\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                  createdAt\n                }\n              }\n              ... on ExternalWallet {\n                createdAt\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                  orgName\n                  orgAddress\n                }\n              }\n            }\n          }\n        }\n        executionDetails {\n          executedAt\n          transactionHash\n        }\n        createdAt\n        safe {\n          ...CompactSafeFields\n          balances {\n            ...BalanceFragment\n          }\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n          createdAt\n        }\n\n        ... on OwnerSmartContractTransaction {\n          __typename\n        }\n\n        ... on OwnerBatchTransaction {\n          __typename\n        }\n\n        ... on OwnerTransfer {\n          __typename\n          transfer {\n            amount\n            toAddress\n            tokenAddress\n          }\n        }\n\n        ... on OwnerSwap {\n          ...OwnerSwapDetails\n        }\n\n        ... on SafeOwnershipUpdateTransaction {\n          __typename\n          ownersToAdd\n          ownersToRemove\n          newThreshold\n        }\n\n        ... on UpdatePolicyTransaction {\n          __typename\n          policyChanges {\n            __typename\n            groupId\n            ... on AddGroupPolicyAccess {\n              __typename\n              policies\n            }\n            ... on RemoveGroupPolicyAccess {\n              __typename\n              policies\n            }\n            ... on AddDelegatesToGroup {\n              __typename\n              delegates\n            }\n            ... on RemoveDelegatesFromGroup {\n              __typename\n              delegates\n            }\n            ... on AddDestinations {\n              __typename\n              token\n              destinations\n            }\n            ... on RemoveDestinations {\n              __typename\n              token\n              destinations\n            }\n            ... on AddSpendingLimits {\n              __typename\n              token\n              limits {\n                valueLimit\n                approvals\n                timePeriod\n              }\n            }\n\n            ... on SetContractAccess {\n              ...SetContractAccessFragment\n            }\n\n            ... on SetAccessList {\n              ...SetAccessListFragment\n            }\n\n            ... on AddSwapLimits {\n              ...AddSwapLimitsFragment\n            }\n          }\n        }\n      }\n\n      ... on StartAutomationTransaction {\n        __typename\n        type\n        taskId\n        name\n      }\n\n      ... on WalletConnectTransaction {\n        ...WalletConnectDetails\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        transactionIndex\n        delegateAddress\n        delegateTxHash\n        status\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        recommendedPolicy {\n          groupId\n        }\n        confirmationDetails {\n          confirmationsRequired\n          callerOwners\n          confirmations {\n            signature\n            signerClassification\n            createdAt\n            wallet {\n              __typename\n              walletId\n              address\n              name\n              ... on InternalWallet {\n                createdAt\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                  createdAt\n                }\n              }\n              ... on ExternalWallet {\n                createdAt\n                contact {\n                  __typename\n                  contactId\n                  firstName\n                  lastName\n                  orgName\n                  orgAddress\n                }\n              }\n            }\n          }\n        }\n        executionDetails {\n          executedAt\n          transactionHash\n        }\n        createdAt\n        safe {\n          ...CompactSafeFields\n          balances {\n            ...BalanceFragment\n          }\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n          createdAt\n        }\n\n        ... on DelegateTransfer {\n          __typename\n          transfer {\n            amount\n            toAddress\n            tokenAddress\n          }\n        }\n\n        ... on DelegateSwap {\n          __typename\n          ...DelegateSwapDetails\n        }\n\n        ... on DelegateSmartContractTransaction {\n          __typename\n        }\n\n        ... on DelegateBatchTransaction {\n          __typename\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query getBuiltTransaction($id: String!) {\n    builtTransaction(id: $id) {\n      __typename\n\n      # ... on OwnerTransaction {\n      ... on StartAutomationTransaction {\n        __typename\n        transactionId\n        nonce\n        safeTxHash\n        status\n        txData {\n          to\n          value\n          data\n          operation\n        }\n\n        executionDetails {\n          executedAt\n          transactionHash\n        }\n        createdAt\n        safe {\n          ...CompactSafeFields\n          balances {\n            ...BalanceFragment\n          }\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n        }\n        type\n        taskId\n        name\n      }\n\n      ... on SafeIntent {\n        # __typename\n        ...FullSafeIntent\n      }\n    }\n  }\n",
): (typeof documents)["\n  query getBuiltTransaction($id: String!) {\n    builtTransaction(id: $id) {\n      __typename\n\n      # ... on OwnerTransaction {\n      ... on StartAutomationTransaction {\n        __typename\n        transactionId\n        nonce\n        safeTxHash\n        status\n        txData {\n          to\n          value\n          data\n          operation\n        }\n\n        executionDetails {\n          executedAt\n          transactionHash\n        }\n        createdAt\n        safe {\n          ...CompactSafeFields\n          balances {\n            ...BalanceFragment\n          }\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n        }\n        type\n        taskId\n        name\n      }\n\n      ... on SafeIntent {\n        # __typename\n        ...FullSafeIntent\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query getTransactions($input: TransactionsInput!) {\n    transactions(input: $input) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        nonce\n        status\n        safeTxHash\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        confirmationDetails {\n          callerOwners\n          confirmationsRequired\n          confirmations {\n            signerClassification\n            createdAt\n            wallet {\n              __typename\n              walletId\n              name\n              address\n              createdAt\n              ... on InternalWallet {\n                createdAt\n                contact {\n                  createdAt\n                  contactId\n                  email\n                  firstName\n                  lastName\n                  orgName\n                }\n              }\n            }\n          }\n        }\n        executionDetails {\n          executedAt\n          transactionHash\n        }\n        createdAt\n        safe {\n          safeId\n          name\n          safeAddress\n          approvalThreshold\n          chainId\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n        }\n\n        ... on OwnerTransfer {\n          __typename\n          transfer {\n            amount\n            toAddress\n            tokenAddress\n          }\n        }\n\n        ... on OwnerSwap {\n          __typename\n          ...OwnerSwapDetails\n        }\n\n        ... on OwnerSmartContractTransaction {\n          __typename\n        }\n\n        ... on OwnerBatchTransaction {\n          __typename\n        }\n\n        ... on SafeOwnershipUpdateTransaction {\n          __typename\n          ownersToAdd\n          ownersToRemove\n          newThreshold\n        }\n\n        ... on StartAutomationTransaction {\n          __typename\n          type\n          taskId\n        }\n\n        ... on UpdatePolicyTransaction {\n          __typename\n          policyChanges {\n            __typename\n            groupId\n            ... on AddGroupPolicyAccess {\n              __typename\n              policies\n            }\n            ... on RemoveGroupPolicyAccess {\n              __typename\n              policies\n            }\n            ... on AddDelegatesToGroup {\n              __typename\n              delegates\n            }\n            ... on RemoveDelegatesFromGroup {\n              __typename\n              delegates\n            }\n            ... on AddDestinations {\n              __typename\n              token\n              destinations\n            }\n            ... on RemoveDestinations {\n              __typename\n              token\n              destinations\n            }\n            ... on AddSpendingLimits {\n              __typename\n              token\n              limits {\n                valueLimit\n                approvals\n                timePeriod\n              }\n            }\n          }\n        }\n      }\n\n      ... on WalletConnectTransaction {\n        ...WalletConnectDetails\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        transactionIndex\n        delegateTxHash\n        status\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        confirmationDetails {\n          callerOwners\n          confirmationsRequired\n          confirmations {\n            signerClassification\n            createdAt\n            wallet {\n              __typename\n              walletId\n              name\n              address\n              createdAt\n              ... on InternalWallet {\n                createdAt\n                contact {\n                  createdAt\n                  contactId\n                  email\n                  firstName\n                  lastName\n                  orgName\n                }\n              }\n            }\n          }\n        }\n        executionDetails {\n          executedAt\n          transactionHash\n        }\n        createdAt\n        safe {\n          safeId\n          name\n          safeAddress\n          approvalThreshold\n          chainId\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n        }\n\n        ... on DelegateTransfer {\n          __typename\n          transfer {\n            amount\n            toAddress\n            tokenAddress\n          }\n        }\n\n        ... on DelegateSwap {\n          __typename\n          ...DelegateSwapDetails\n        }\n\n        ... on DelegateSmartContractTransaction {\n          __typename\n        }\n\n        ... on DelegateBatchTransaction {\n          __typename\n        }\n      }\n    }\n  }\n",
): (typeof documents)["\n  query getTransactions($input: TransactionsInput!) {\n    transactions(input: $input) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        nonce\n        status\n        safeTxHash\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        confirmationDetails {\n          callerOwners\n          confirmationsRequired\n          confirmations {\n            signerClassification\n            createdAt\n            wallet {\n              __typename\n              walletId\n              name\n              address\n              createdAt\n              ... on InternalWallet {\n                createdAt\n                contact {\n                  createdAt\n                  contactId\n                  email\n                  firstName\n                  lastName\n                  orgName\n                }\n              }\n            }\n          }\n        }\n        executionDetails {\n          executedAt\n          transactionHash\n        }\n        createdAt\n        safe {\n          safeId\n          name\n          safeAddress\n          approvalThreshold\n          chainId\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n        }\n\n        ... on OwnerTransfer {\n          __typename\n          transfer {\n            amount\n            toAddress\n            tokenAddress\n          }\n        }\n\n        ... on OwnerSwap {\n          __typename\n          ...OwnerSwapDetails\n        }\n\n        ... on OwnerSmartContractTransaction {\n          __typename\n        }\n\n        ... on OwnerBatchTransaction {\n          __typename\n        }\n\n        ... on SafeOwnershipUpdateTransaction {\n          __typename\n          ownersToAdd\n          ownersToRemove\n          newThreshold\n        }\n\n        ... on StartAutomationTransaction {\n          __typename\n          type\n          taskId\n        }\n\n        ... on UpdatePolicyTransaction {\n          __typename\n          policyChanges {\n            __typename\n            groupId\n            ... on AddGroupPolicyAccess {\n              __typename\n              policies\n            }\n            ... on RemoveGroupPolicyAccess {\n              __typename\n              policies\n            }\n            ... on AddDelegatesToGroup {\n              __typename\n              delegates\n            }\n            ... on RemoveDelegatesFromGroup {\n              __typename\n              delegates\n            }\n            ... on AddDestinations {\n              __typename\n              token\n              destinations\n            }\n            ... on RemoveDestinations {\n              __typename\n              token\n              destinations\n            }\n            ... on AddSpendingLimits {\n              __typename\n              token\n              limits {\n                valueLimit\n                approvals\n                timePeriod\n              }\n            }\n          }\n        }\n      }\n\n      ... on WalletConnectTransaction {\n        ...WalletConnectDetails\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        transactionIndex\n        delegateTxHash\n        status\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        confirmationDetails {\n          callerOwners\n          confirmationsRequired\n          confirmations {\n            signerClassification\n            createdAt\n            wallet {\n              __typename\n              walletId\n              name\n              address\n              createdAt\n              ... on InternalWallet {\n                createdAt\n                contact {\n                  createdAt\n                  contactId\n                  email\n                  firstName\n                  lastName\n                  orgName\n                }\n              }\n            }\n          }\n        }\n        executionDetails {\n          executedAt\n          transactionHash\n        }\n        createdAt\n        safe {\n          safeId\n          name\n          safeAddress\n          approvalThreshold\n          chainId\n        }\n        createdBy {\n          id\n          firstName\n          lastName\n          email\n        }\n\n        ... on DelegateTransfer {\n          __typename\n          transfer {\n            amount\n            toAddress\n            tokenAddress\n          }\n        }\n\n        ... on DelegateSwap {\n          __typename\n          ...DelegateSwapDetails\n        }\n\n        ... on DelegateSmartContractTransaction {\n          __typename\n        }\n\n        ... on DelegateBatchTransaction {\n          __typename\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query getSafeTransactionsData(\n    $organizationId: OrganizationId!\n    $safeId: SafeId\n    $transactionTypes: [TransactionType!]\n  ) {\n    transactions(\n      input: {\n        organizationId: $organizationId\n        safeId: $safeId\n        transactionTypes: $transactionTypes\n      }\n    ) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        nonce\n        ... on OwnerTransfer {\n          transfer {\n            amount\n            tokenAddress\n          }\n        }\n      }\n      ... on DelegateTransaction {\n        transactionId\n      }\n    }\n  }\n",
): (typeof documents)["\n  query getSafeTransactionsData(\n    $organizationId: OrganizationId!\n    $safeId: SafeId\n    $transactionTypes: [TransactionType!]\n  ) {\n    transactions(\n      input: {\n        organizationId: $organizationId\n        safeId: $safeId\n        transactionTypes: $transactionTypes\n      }\n    ) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        nonce\n        ... on OwnerTransfer {\n          transfer {\n            amount\n            tokenAddress\n          }\n        }\n      }\n      ... on DelegateTransaction {\n        transactionId\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query getSafeTransactionsInfo(\n    $organizationId: OrganizationId!\n    $safeId: SafeId\n  ) {\n    transactions(input: { organizationId: $organizationId, safeId: $safeId }) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        nonce\n        createdBy {\n          firstName\n          lastName\n          email\n        }\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        transactionIndex\n        createdBy {\n          firstName\n          lastName\n          email\n        }\n      }\n      ... on StartAutomationTransaction {\n        __typename\n        type\n      }\n    }\n  }\n",
): (typeof documents)["\n  query getSafeTransactionsInfo(\n    $organizationId: OrganizationId!\n    $safeId: SafeId\n  ) {\n    transactions(input: { organizationId: $organizationId, safeId: $safeId }) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        nonce\n        createdBy {\n          firstName\n          lastName\n          email\n        }\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        transactionIndex\n        createdBy {\n          firstName\n          lastName\n          email\n        }\n      }\n      ... on StartAutomationTransaction {\n        __typename\n        type\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  query SafeWithNonce($safeId: SafeId!) {\n    safe(input: { safeId: $safeId }) {\n      safeId\n      currentNonce\n      recommendedNonce\n    }\n  }\n",
): (typeof documents)["\n  query SafeWithNonce($safeId: SafeId!) {\n    safe(input: { safeId: $safeId }) {\n      safeId\n      currentNonce\n      recommendedNonce\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n  mutation submitConfirmation($input: SubmitConfirmationInput!) {\n    submitConfirmation(input: $input) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        safeTxHash\n        nonce\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        confirmationDetails {\n          confirmations {\n            wallet {\n              walletId\n            }\n            signature\n            createdAt\n          }\n        }\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        delegateTxHash\n        transactionIndex\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        recommendedPolicy {\n          groupId\n        }\n        confirmationDetails {\n          confirmations {\n            wallet {\n              walletId\n            }\n            signature\n            createdAt\n          }\n        }\n      }\n    }\n  }\n",
): (typeof documents)["\n  mutation submitConfirmation($input: SubmitConfirmationInput!) {\n    submitConfirmation(input: $input) {\n      __typename\n      ... on OwnerTransaction {\n        transactionId\n        safeTxHash\n        nonce\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        confirmationDetails {\n          confirmations {\n            wallet {\n              walletId\n            }\n            signature\n            createdAt\n          }\n        }\n      }\n\n      ... on DelegateTransaction {\n        transactionId\n        delegateTxHash\n        transactionIndex\n        txData {\n          to\n          value\n          data\n          operation\n        }\n        recommendedPolicy {\n          groupId\n        }\n        confirmationDetails {\n          confirmations {\n            wallet {\n              walletId\n            }\n            signature\n            createdAt\n          }\n        }\n      }\n    }\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> =
  TDocumentNode extends DocumentNode<infer TType, any> ? TType : never;

import { graphql } from "msw";

export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<
  T extends { [key: string]: unknown },
  K extends keyof T,
> = { [_ in K]?: never };
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
    };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  AbiId: { input: any; output: any };
  Address: { input: any; output: any };
  ApiKeyId: { input: any; output: any };
  BigInt: { input: any; output: any };
  ChainId: { input: any; output: any };
  ContactId: { input: any; output: any };
  DateTime: { input: any; output: any };
  Email: { input: any; output: any };
  InvitationId: { input: any; output: any };
  JSON: { input: any; output: any };
  Operation: { input: any; output: any };
  OrganizationId: { input: any; output: any };
  SafeId: { input: any; output: any };
  TemplateId: { input: any; output: any };
  TransactionHash: { input: any; output: any };
  TransactionId: { input: any; output: any };
  UserId: { input: any; output: any };
  WalletGroupId: { input: any; output: any };
  WalletId: { input: any; output: any };
};

export type AccessList = {
  __typename?: "AccessList";
  createdAt: Scalars["DateTime"]["output"];
  email: Scalars["Email"]["output"];
  firstName: Scalars["String"]["output"];
  lastName: Scalars["String"]["output"];
};

export type AddDelegatesToGroup = PolicyChange & {
  __typename?: "AddDelegatesToGroup";
  delegates: Array<Scalars["Address"]["output"]>;
  groupId: Scalars["String"]["output"];
};

export type AddDestinations = PolicyChange & {
  __typename?: "AddDestinations";
  destinations: Array<Scalars["Address"]["output"]>;
  groupId: Scalars["String"]["output"];
  token: Scalars["Address"]["output"];
};

export type AddGroupPolicyAccess = PolicyChange & {
  __typename?: "AddGroupPolicyAccess";
  groupId: Scalars["String"]["output"];
  policies: Array<Scalars["Address"]["output"]>;
};

export type AddGroupToSafe = PolicyChange & {
  __typename?: "AddGroupToSafe";
  groupId: Scalars["String"]["output"];
};

export type AddSecretsToTaskIdInput = {
  automationNonce?: InputMaybe<Scalars["Int"]["input"]>;
  chainId: Scalars["ChainId"]["input"];
  safeAddress?: InputMaybe<Scalars["Address"]["input"]>;
  taskId: Scalars["String"]["input"];
};

export type AddSpendingLimits = PolicyChange & {
  __typename?: "AddSpendingLimits";
  groupId: Scalars["String"]["output"];
  limits: Array<SpendingLimit>;
  token: Scalars["Address"]["output"];
};

export type AddSwapLimits = PolicyChange & {
  __typename?: "AddSwapLimits";
  groupId: Scalars["String"]["output"];
  inputToken: Scalars["Address"]["output"];
  limits: Array<SwapLimit>;
};

export type AddWalletsToGroupInput = {
  groupId: Scalars["WalletGroupId"]["input"];
  organizationId: Scalars["OrganizationId"]["input"];
  walletIds: Array<Scalars["WalletId"]["input"]>;
};

export type AllowlistPolicy = {
  __typename?: "AllowlistPolicy";
  functionAccesses: Array<FunctionAccess>;
  policyHash: Scalars["String"]["output"];
  target: Scalars["Address"]["output"];
};

export type AllowlistPolicyInput = {
  functionAccesses: Array<FunctionAccessInput>;
  policyHash: Scalars["String"]["input"];
  target: Scalars["Address"]["input"];
};

export type ApiKey = {
  __typename?: "ApiKey";
  createdAt: Scalars["DateTime"]["output"];
  id: Scalars["ApiKeyId"]["output"];
  key: Scalars["String"]["output"];
  lastUsed?: Maybe<Scalars["DateTime"]["output"]>;
  name: Scalars["String"]["output"];
};

export type Asset = {
  __typename?: "Asset";
  chainId: Scalars["ChainId"]["output"];
  contractAddress: Scalars["Address"]["output"];
  decimals: Scalars["Int"]["output"];
  name: Scalars["String"]["output"];
  priceQuote?: Maybe<PriceQuote>;
  symbol: Scalars["String"]["output"];
};

export type AutomationExecutionDetailsRes = {
  __typename?: "AutomationExecutionDetailsRes";
  blockNumber: Scalars["Int"]["output"];
  blockTimestamp?: Maybe<Scalars["Int"]["output"]>;
  chainId?: Maybe<Scalars["ChainId"]["output"]>;
  feeDetails?: Maybe<FeeDetails>;
  gasFee: Scalars["String"]["output"];
  incomingTransfers?: Maybe<Array<ExecutionDetailsTransfer>>;
  outgoingTransfers?: Maybe<Array<ExecutionDetailsTransfer>>;
  removePositionStats?: Maybe<RemovePositionStats>;
  safeAddress?: Maybe<Scalars["Address"]["output"]>;
  taskId?: Maybe<Scalars["String"]["output"]>;
  transactionHash: Scalars["String"]["output"];
};

export type AutomationTransactionInput = {
  taskId?: InputMaybe<Scalars["String"]["input"]>;
  transactionId?: InputMaybe<Scalars["TransactionId"]["input"]>;
  type?: InputMaybe<AutomationTxType>;
};

export enum AutomationTxType {
  Cancel = "cancel",
  Start = "start",
}

export enum AutomationType {
  Offchain = "offchain",
  Onchain = "onchain",
}

export type Balance = {
  __typename?: "Balance";
  asset: Asset;
  assetBalance: Scalars["String"]["output"];
};

export type BuiltTransaction = SafeIntent | StartAutomationTransaction;

export type ChangePriceInput = {
  chainId: Scalars["ChainId"]["input"];
  mode?: InputMaybe<Scalars["String"]["input"]>;
  newPrice: Scalars["Float"]["input"];
  token0: Scalars["Address"]["input"];
  token1: Scalars["Address"]["input"];
};

export type Confirmation = {
  __typename?: "Confirmation";
  /** The timestamp that this Signature was submitted to us. */
  createdAt: Scalars["DateTime"]["output"];
  /** The final signature as a string. */
  signature: Scalars["String"]["output"];
  /**
   * The classification of the signer of this confirmation -
   * i.e. whether or not they are acting as an owner or a delegate.
   */
  signerClassification: SignerClassification;
  /** The signing wallet. */
  wallet: Wallet;
};

export type Contact = {
  contactId: Scalars["ContactId"]["output"];
  createdAt: Scalars["DateTime"]["output"];
  email: Scalars["Email"]["output"];
  firstName: Scalars["String"]["output"];
  lastName: Scalars["String"]["output"];
  orgAddress?: Maybe<Scalars["String"]["output"]>;
  orgName?: Maybe<Scalars["String"]["output"]>;
};

export enum ContactType {
  External = "EXTERNAL",
  Internal = "INTERNAL",
}

export type CreateApiKeyInput = {
  name: Scalars["String"]["input"];
};

export type CreateContactInput = {
  contactType: ContactType;
  individualContactInput?: InputMaybe<IndividualContactInput>;
  organizationContactInput?: InputMaybe<OrganizationContactInput>;
  organizationId: Scalars["OrganizationId"]["input"];
};

export type CreateCustomAbiInput = {
  /** The custom ABI for the contract. */
  abi: Scalars["String"]["input"];
  /** The chain ID where the contract is deployed. */
  chainId: Scalars["ChainId"]["input"];
  /** The address of the contract. */
  contractAddress: Scalars["Address"]["input"];
  /** Name of the contract */
  name: Scalars["String"]["input"];
  /** Organization ID where is gonna be stored the ABI. */
  organizationId: Scalars["OrganizationId"]["input"];
};

export type CreateDelegateTransferInput = {
  /** The amount of tokens to transfer. */
  amount: Scalars["BigInt"]["input"];
  /**
   * The contract address of the token to transfer.
   * NATIVE_CURRENCY_ADDRESS is used for ETH or native asset
   */
  contractAddress: Scalars["Address"]["input"];
  /** The address of the delegate. */
  delegateAddress: Scalars["Address"]["input"];
  /** The internal Fountain ID for this Safe. */
  safeId: Scalars["SafeId"]["input"];
  /** The address of the recipient. */
  toAddress: Scalars["Address"]["input"];
};

export type CreateOwnerTransferInput = {
  /** The amount of tokens to transfer. */
  amount: Scalars["BigInt"]["input"];
  /**
   * The contract address of the token to transfer.
   * NATIVE_CURRENCY_ADDRESS is used for ETH or native asset
   */
  contractAddress: Scalars["Address"]["input"];
  /**
   * The nonce for this Safe transaction.
   * If nonce is not provided, the next recommended nonce will be used.
   */
  nonce?: InputMaybe<Scalars["Int"]["input"]>;
  /** The internal Fountain ID for this Safe. */
  safeId: Scalars["SafeId"]["input"];
  /** The address of the recipient. */
  toAddress: Scalars["Address"]["input"];
};

export type CreateSafeOwnershipUpdateTransactionInput = {
  /**
   * If specifed, sets the approval threshold of the safe to this value.
   *
   * This must be at least 1, and less than or equal to the current number of safe
   * owners.
   *
   * If adding owners, this cannot be greater than the number of current safe
   * owners + 1. This is due to a limitiation on the Safe contracts.
   */
  newThreshold?: InputMaybe<Scalars["Int"]["input"]>;
  /**
   * The nonce to use for this transaction.
   *
   * If unset, the next recommended nonce will be used.
   */
  nonce?: InputMaybe<Scalars["Int"]["input"]>;
  /**
   * If specified, will add these addresses as safe owners.
   *
   * None of these addresses must currently be safe owners.
   */
  ownersToAdd?: InputMaybe<Array<Scalars["Address"]["input"]>>;
  /**
   * If specified, will remove these addresses as safe owners.
   *
   * All of these addresses must currently be safe owners.
   */
  ownersToRemove?: InputMaybe<Array<Scalars["Address"]["input"]>>;
  /**
   * The ID of the safe to update ownership of.
   *
   * The chain in scope during this request is the chain that this safe is
   * deployed on.
   */
  safeId: Scalars["SafeId"]["input"];
};

export type CreateTemplateInput = {
  chainId: Scalars["ChainId"]["input"];
  data: Scalars["String"]["input"];
  name: Scalars["String"]["input"];
  operation: Scalars["Operation"]["input"];
  organizationId: Scalars["OrganizationId"]["input"];
  to: Scalars["Address"]["input"];
  value: Scalars["String"]["input"];
};

export type CreateUpdatePolicyTransactionInput = {
  /**
   * The nonce for this Safe transaction.
   * If nonce is not provided, the next recommended nonce will be used.
   */
  nonce?: InputMaybe<Scalars["Int"]["input"]>;
  /** The final desired state for the Safe's policy rules. */
  policyRules: Array<PolicyRulesInput>;
  /** The internal Fountain ID for this Safe. */
  safeId: Scalars["SafeId"]["input"];
};

export type CreateWalletGroupInput = {
  name: Scalars["String"]["input"];
  organizationId: Scalars["OrganizationId"]["input"];
  walletIds: Array<Scalars["WalletId"]["input"]>;
};

export type CreateWalletInput = {
  address: Scalars["Address"]["input"];
  chainIds: Array<Scalars["ChainId"]["input"]>;
  contactId: Scalars["ContactId"]["input"];
  groupIds?: InputMaybe<Array<Scalars["WalletGroupId"]["input"]>>;
  name: Scalars["String"]["input"];
  organizationId: Scalars["OrganizationId"]["input"];
};

export type CustomAbi = {
  __typename?: "CustomAbi";
  /** The custom ABI for the contract. */
  abi: Scalars["String"]["output"];
  /** The chain ID where the contract is deployed. */
  chainId: Scalars["ChainId"]["output"];
  /** The address of the contract. */
  contractAddress: Scalars["Address"]["output"];
  id?: Maybe<Scalars["AbiId"]["output"]>;
  /** Name of the contract */
  name: Scalars["String"]["output"];
};

export type DebugData = {
  __typename?: "DebugData";
  generatedTx?: Maybe<TransactionData>;
  triggered?: Maybe<Scalars["Boolean"]["output"]>;
};

export type DelegateBatchTransaction = DelegateTransaction & {
  __typename?: "DelegateBatchTransaction";
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars["DateTime"]["output"];
  createdBy: User;
  delegateAddress: Scalars["Address"]["output"];
  delegateTxHash: Scalars["String"]["output"];
  executionDetails?: Maybe<TransactionExecutionDetails>;
  recommendedPolicy: PolicyRules;
  safe: Safe;
  status: TransactionStatus;
  transactionId: Scalars["TransactionId"]["output"];
  transactionIndex: Scalars["Int"]["output"];
  txData: TransactionData;
};

export type DelegateInput = {
  /** The address of the delegate to lookup. */
  delegateAddress: Scalars["Address"]["input"];
  /** SafeId parameter that filters for a specific Safe. */
  safeId: Scalars["SafeId"]["input"];
  /** Optional tokenAddress parameter that filters for a specific Token. */
  tokenAddress?: InputMaybe<Scalars["Address"]["input"]>;
};

export type DelegateProvideLiquidity = {
  chainId: Scalars["ChainId"]["input"];
  mode?: InputMaybe<Scalars["String"]["input"]>;
  receiver: Scalars["Address"]["input"];
  token0: Scalars["Address"]["input"];
  token1: Scalars["Address"]["input"];
};

export type DelegateSmartContractTransaction = DelegateTransaction & {
  __typename?: "DelegateSmartContractTransaction";
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars["DateTime"]["output"];
  createdBy: User;
  delegateAddress: Scalars["Address"]["output"];
  delegateTxHash: Scalars["String"]["output"];
  executionDetails?: Maybe<TransactionExecutionDetails>;
  recommendedPolicy: PolicyRules;
  safe: Safe;
  status: TransactionStatus;
  transactionId: Scalars["TransactionId"]["output"];
  transactionIndex: Scalars["Int"]["output"];
  txData: TransactionData;
};

export type DelegateSpending = {
  __typename?: "DelegateSpending";
  dailySpent: Scalars["BigInt"]["output"];
  monthlySpent: Scalars["BigInt"]["output"];
  tokenAddress: Scalars["Address"]["output"];
  weeklySpent: Scalars["BigInt"]["output"];
};

export type DelegateSwap = DelegateTransaction & {
  __typename?: "DelegateSwap";
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars["DateTime"]["output"];
  createdBy: User;
  delegateAddress: Scalars["Address"]["output"];
  delegateTxHash: Scalars["String"]["output"];
  executionDetails?: Maybe<TransactionExecutionDetails>;
  recommendedPolicy: PolicyRules;
  safe: Safe;
  status: TransactionStatus;
  swap: SwapData;
  transactionId: Scalars["TransactionId"]["output"];
  transactionIndex: Scalars["Int"]["output"];
  txData: TransactionData;
};

export type DelegateTransaction = {
  confirmationDetails: TransactionConfirmationDetails;
  /** The timestamp that this Transaction was proposed. */
  createdAt: Scalars["DateTime"]["output"];
  /** The user that created this Transaction. */
  createdBy: User;
  /** The address of the delegate initiating this Transaction. */
  delegateAddress: Scalars["Address"]["output"];
  /** The hash of the safe tx data that needs to be signed. */
  delegateTxHash: Scalars["String"]["output"];
  executionDetails?: Maybe<TransactionExecutionDetails>;
  recommendedPolicy: PolicyRules;
  /** The Safe this Transaction belongs to. */
  safe: Safe;
  /** The status of this Transaction. */
  status: TransactionStatus;
  /** The internal Fountain ID for this Transaction. */
  transactionId: Scalars["TransactionId"]["output"];
  /** The Transaction index of the delegate transaction. */
  transactionIndex: Scalars["Int"]["output"];
  /** The data for this Transaction. */
  txData: TransactionData;
};

export enum DelegateTransactionType {
  /** The __typename for delegate transactions that execute a batch transaction. */
  DelegateBatchTransaction = "DelegateBatchTransaction",
  /** The __typename for delegate transactions that execute a smart contract function. */
  DelegateSmartContractTransaction = "DelegateSmartContractTransaction",
  /** The __typename for delegate transactions that swap tokens. */
  DelegateSwap = "DelegateSwap",
  /** The __typename for delegate transactions that transfer funds out of Safe. */
  DelegateTransfer = "DelegateTransfer",
}

export type DelegateTransfer = DelegateTransaction & {
  __typename?: "DelegateTransfer";
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars["DateTime"]["output"];
  createdBy: User;
  delegateAddress: Scalars["Address"]["output"];
  delegateTxHash: Scalars["String"]["output"];
  executionDetails?: Maybe<TransactionExecutionDetails>;
  recommendedPolicy: PolicyRules;
  safe: Safe;
  status: TransactionStatus;
  transactionId: Scalars["TransactionId"]["output"];
  transactionIndex: Scalars["Int"]["output"];
  transfer: TransferData;
  txData: TransactionData;
};

export type DeleteWalletGroupInput = {
  groupId: Scalars["WalletGroupId"]["input"];
  organizationId: Scalars["OrganizationId"]["input"];
};

export type DeleteWalletInput = {
  organizationId: Scalars["OrganizationId"]["input"];
  walletId: Scalars["WalletId"]["input"];
};

export type Error = {
  __typename?: "Error";
  code: Scalars["Int"]["output"];
  description?: Maybe<Scalars["String"]["output"]>;
  reason: Scalars["String"]["output"];
};

export type ErrorResponse = {
  __typename?: "ErrorResponse";
  error: Error;
};

export type ErrorWrappedZeroExSwapPrice = ErrorResponse | ZeroExSwapPrice;

export type ErrorWrappedZeroExSwapQuote = ErrorResponse | ZeroExSwapQuote;

export type ExecutionDetailsTransfer = {
  __typename?: "ExecutionDetailsTransfer";
  from: Scalars["Address"]["output"];
  to: Scalars["Address"]["output"];
  tokenAddress: Scalars["String"]["output"];
  value: Scalars["String"]["output"];
};

export type ExternalContact = Contact & {
  __typename?: "ExternalContact";
  contactId: Scalars["ContactId"]["output"];
  createdAt: Scalars["DateTime"]["output"];
  email: Scalars["Email"]["output"];
  firstName: Scalars["String"]["output"];
  lastName: Scalars["String"]["output"];
  orgAddress?: Maybe<Scalars["String"]["output"]>;
  orgName?: Maybe<Scalars["String"]["output"]>;
  wallets: Array<ExternalWallet>;
};

export type ExternalWallet = Wallet & {
  __typename?: "ExternalWallet";
  address: Scalars["Address"]["output"];
  chainIds: Array<Scalars["ChainId"]["output"]>;
  contact: ExternalContact;
  createdAt: Scalars["DateTime"]["output"];
  name: Scalars["String"]["output"];
  walletId: Scalars["WalletId"]["output"];
};

export type FeeDetails = {
  __typename?: "FeeDetails";
  gelatoFee?: Maybe<Scalars["String"]["output"]>;
  slippage?: Maybe<Scalars["String"]["output"]>;
};

export type FunctionAccess = {
  __typename?: "FunctionAccess";
  sig: Scalars["String"]["output"];
  valueLimit: Scalars["BigInt"]["output"];
};

export type FunctionAccessInput = {
  approvals: Scalars["BigInt"]["input"];
  operation: Scalars["Operation"]["input"];
  sig: Scalars["String"]["input"];
  valueLimit: Scalars["BigInt"]["input"];
};

export enum GelatoCheckEventName {
  FailedExecution = "FailedExecution",
  TriggerCheck = "TriggerCheck",
}

export type GelatoChecks = {
  __typename?: "GelatoChecks";
  automationManagerAddress?: Maybe<Scalars["Address"]["output"]>;
  blockTimestamp: Scalars["String"]["output"];
  canExec: Scalars["Boolean"]["output"];
  errorMessage?: Maybe<Scalars["String"]["output"]>;
  eventName: GelatoCheckEventName;
  taskId: Scalars["TransactionHash"]["output"];
};

export type GelatoChecksInput = {
  chainId: Scalars["ChainId"]["input"];
  taskId: Scalars["TransactionHash"]["input"];
};

export type GenerateTransactionInput = {
  args: Scalars["String"]["input"];
  chainId: Scalars["ChainId"]["input"];
  generator: Scalars["String"]["input"];
  safeAddress: Scalars["Address"]["input"];
};

export type GetAutomationExecDetailsInput = {
  chainId: Scalars["ChainId"]["input"];
  safeAddress: Scalars["Address"]["input"];
  txHash: Scalars["String"]["input"];
};

export type GetAutomationInput = {
  automationManagerAddress: Scalars["Address"]["input"];
  automationNonce: Scalars["BigInt"]["input"];
  chainId: Scalars["ChainId"]["input"];
  safeAddress: Scalars["Address"]["input"];
};

export type GetIntentCompletedDetailsInput = {
  chainId: Scalars["ChainId"]["input"];
  safeIntentHash: Scalars["String"]["input"];
};

export type GetPriceByReservesInput = {
  chainId: Scalars["ChainId"]["input"];
  mode?: InputMaybe<Scalars["String"]["input"]>;
  token0: Scalars["Address"]["input"];
  token1: Scalars["Address"]["input"];
};

export type GetTemplateInput = {
  organizationId: Scalars["OrganizationId"]["input"];
  templateId: Scalars["TemplateId"]["input"];
};

export type GrantAccessInput = {
  email: Scalars["Email"]["input"];
  firstName: Scalars["String"]["input"];
  lastName: Scalars["String"]["input"];
};

export type ImportSafeInput = {
  /** The address of the existing deployed SAFE. */
  address: Scalars["Address"]["input"];
  /** The Chain ID of the existing deployed safe. */
  chainId: Scalars["ChainId"]["input"];
  /** A name for the Safe to create. */
  name: Scalars["String"]["input"];
  /** The internal Fountain ID for the organization the Safe should be in. */
  organizationId: Scalars["OrganizationId"]["input"];
};

export type IndividualContactInput = {
  email: Scalars["Email"]["input"];
  firstName: Scalars["String"]["input"];
  lastName: Scalars["String"]["input"];
};

export type InitializeEditor = PolicyChange & {
  __typename?: "InitializeEditor";
  groupId: Scalars["String"]["output"];
};

export type IntentCompletedDetails = {
  __typename?: "IntentCompletedDetails";
  initialRemovalStats?: Maybe<AutomationExecutionDetailsRes>;
  twapExecutionStats?: Maybe<Array<AutomationExecutionDetailsRes>>;
};

export type InternalContact = Contact & {
  __typename?: "InternalContact";
  contactId: Scalars["ContactId"]["output"];
  createdAt: Scalars["DateTime"]["output"];
  email: Scalars["Email"]["output"];
  firstName: Scalars["String"]["output"];
  lastName: Scalars["String"]["output"];
  orgAddress?: Maybe<Scalars["String"]["output"]>;
  orgName?: Maybe<Scalars["String"]["output"]>;
  user?: Maybe<User>;
  wallets: Array<InternalWallet>;
};

export type InternalWallet = Wallet & {
  __typename?: "InternalWallet";
  address: Scalars["Address"]["output"];
  chainIds: Array<Scalars["ChainId"]["output"]>;
  contact: InternalContact;
  createdAt: Scalars["DateTime"]["output"];
  name: Scalars["String"]["output"];
  walletId: Scalars["WalletId"]["output"];
};

export type Invitation = {
  __typename?: "Invitation";
  createdAt: Scalars["DateTime"]["output"];
  email: Scalars["Email"]["output"];
  expiry: Scalars["DateTime"]["output"];
  firstName: Scalars["String"]["output"];
  id: Scalars["InvitationId"]["output"];
  invitedByUser: User;
  lastName: Scalars["String"]["output"];
  organization: Organization;
  role: Role;
  status: InvitationStatus;
  updatedAt: Scalars["DateTime"]["output"];
};

export enum InvitationStatus {
  Accepted = "ACCEPTED",
  Pending = "PENDING",
  Rejected = "REJECTED",
}

export type InviteAcceptInput = {
  firstName?: InputMaybe<Scalars["String"]["input"]>;
  id: Scalars["InvitationId"]["input"];
  lastName?: InputMaybe<Scalars["String"]["input"]>;
};

export type InviteUserInput = {
  email: Scalars["Email"]["input"];
  firstName: Scalars["String"]["input"];
  lastName: Scalars["String"]["input"];
  role: RoleType;
};

export type Member = {
  __typename?: "Member";
  joinedAt: Scalars["DateTime"]["output"];
  role: Role;
  status: MemberStatus;
  user: User;
};

export enum MemberStatus {
  Active = "ACTIVE",
  Deactivated = "DEACTIVATED",
}

export type Mutation = {
  __typename?: "Mutation";
  acceptInvite: User;
  activateMember: Scalars["UserId"]["output"];
  addSecretsToTaskIdMutation: Scalars["Boolean"]["output"];
  addWalletsToGroup: Scalars["WalletGroupId"]["output"];
  changePrice: Scalars["Boolean"]["output"];
  createApiKey: ApiKey;
  createContact: Contact;
  /** Create a custom ABI for a contract in a chain. */
  createCustomAbi: CustomAbi;
  /** Create a new DelegateTransfer. */
  createDelegateTransfer: DelegateTransfer;
  createOrganization: Organization;
  /** Create a new OwnerTransfer. */
  createOwnerTransfer: OwnerTransfer;
  /**
   * Create a new RejectTransaction to replace an existing Transaction.
   * The new transaction will have the same Safe+nonce as the existing transaction.
   * The new transaction data will be the appropriate calls to reject the existing transaction.
   */
  createRejectTransaction: RejectTransaction;
  /**
   * Creates and inserts a transaction to update ownership properties for a given
   * safe.
   */
  createSafeOwnershipUpdateTransaction: SafeOwnershipUpdateTransaction;
  createTemplate: Template;
  /** Create a new UpdatePolicyTransaction to add/edit a policy for a given safe. */
  createUpdatePolicyTransaction: UpdatePolicyTransaction;
  createWallet: Wallet;
  createWalletGroup: Scalars["WalletGroupId"]["output"];
  deactivateMember: Scalars["UserId"]["output"];
  delegateProvideLiquidity: Scalars["Boolean"]["output"];
  deleteApiKey: ApiKey;
  deleteInvite: Scalars["InvitationId"]["output"];
  deleteWallet: Scalars["WalletId"]["output"];
  deleteWalletGroup: Scalars["WalletGroupId"]["output"];
  /** Add a user to the access list. FOR INTERNAL USE ONLY. */
  grantAccess: AccessList;
  importSafe: Safe;
  initiateSlackAuth: Status;
  inviteUsers: Array<Invitation>;
  /** Propose a new Safe Delegate Transaction. Accepts transaction data and signature. */
  proposeDelegateTransaction: DelegateTransaction;
  /** Propose a new Safe Owner Transaction. Accepts transaction data and signature. */
  proposeOwnerTransaction: OwnerTransaction;
  proposeSafeIntent?: Maybe<Scalars["String"]["output"]>;
  proposeSafeIntentGroup?: Maybe<Scalars["String"]["output"]>;
  proposeUpdateAutomationTransaction: TransactionIdResponse;
  register: User;
  rejectAutomationTemplateProposal: Scalars["Boolean"]["output"];
  /** Reject a Delegate Transaction. */
  rejectDelegateTransaction: DelegateTransaction;
  rejectInvite: Scalars["InvitationId"]["output"];
  /** Resend access email to a user. FOR INTERNAL USE ONLY. */
  resendAccessEmail: AccessList;
  /** Resend email verification to a user using Auth0 API. */
  resendEmailVerification: Scalars["Boolean"]["output"];
  resendInvite: Scalars["InvitationId"]["output"];
  sendSomeCoin: Scalars["Boolean"]["output"];
  signSafeIntent: Scalars["Boolean"]["output"];
  /** Submit a confirmation for an existing Transaction. */
  submitConfirmation: Transaction;
  updateApiKey: ApiKey;
  updateMemberRole: Scalars["UserId"]["output"];
  updateOrganization: Scalars["OrganizationId"]["output"];
  updateSafe: Scalars["SafeId"]["output"];
  updateSafeIntent?: Maybe<Scalars["String"]["output"]>;
  updateUser: User;
  updateWalletGroup: Scalars["WalletGroupId"]["output"];
};

export type MutationAcceptInviteArgs = {
  input: InviteAcceptInput;
};

export type MutationActivateMemberArgs = {
  input: UpdateMemberStatusInput;
};

export type MutationAddSecretsToTaskIdMutationArgs = {
  input: AddSecretsToTaskIdInput;
};

export type MutationAddWalletsToGroupArgs = {
  input: AddWalletsToGroupInput;
};

export type MutationChangePriceArgs = {
  input: ChangePriceInput;
};

export type MutationCreateApiKeyArgs = {
  input: CreateApiKeyInput;
};

export type MutationCreateContactArgs = {
  input: CreateContactInput;
};

export type MutationCreateCustomAbiArgs = {
  input: CreateCustomAbiInput;
};

export type MutationCreateDelegateTransferArgs = {
  input: CreateDelegateTransferInput;
};

export type MutationCreateOrganizationArgs = {
  name: Scalars["String"]["input"];
};

export type MutationCreateOwnerTransferArgs = {
  input: CreateOwnerTransferInput;
};

export type MutationCreateRejectTransactionArgs = {
  transactionId: Scalars["TransactionId"]["input"];
};

export type MutationCreateSafeOwnershipUpdateTransactionArgs = {
  input: CreateSafeOwnershipUpdateTransactionInput;
};

export type MutationCreateTemplateArgs = {
  input: CreateTemplateInput;
};

export type MutationCreateUpdatePolicyTransactionArgs = {
  input: CreateUpdatePolicyTransactionInput;
};

export type MutationCreateWalletArgs = {
  input: CreateWalletInput;
};

export type MutationCreateWalletGroupArgs = {
  input: CreateWalletGroupInput;
};

export type MutationDeactivateMemberArgs = {
  input: UpdateMemberStatusInput;
};

export type MutationDelegateProvideLiquidityArgs = {
  input: DelegateProvideLiquidity;
};

export type MutationDeleteApiKeyArgs = {
  id: Scalars["ApiKeyId"]["input"];
};

export type MutationDeleteInviteArgs = {
  id: Scalars["InvitationId"]["input"];
};

export type MutationDeleteWalletArgs = {
  input: DeleteWalletInput;
};

export type MutationDeleteWalletGroupArgs = {
  input: DeleteWalletGroupInput;
};

export type MutationGrantAccessArgs = {
  input: GrantAccessInput;
};

export type MutationImportSafeArgs = {
  input: ImportSafeInput;
};

export type MutationInitiateSlackAuthArgs = {
  code: Scalars["String"]["input"];
};

export type MutationInviteUsersArgs = {
  input: Array<InviteUserInput>;
  organizationId: Scalars["OrganizationId"]["input"];
};

export type MutationProposeDelegateTransactionArgs = {
  input: ProposeDelegateTransactionInput;
};

export type MutationProposeOwnerTransactionArgs = {
  input: ProposeOwnerTransactionInput;
};

export type MutationProposeSafeIntentArgs = {
  input: ProposeSafeIntentInput;
};

export type MutationProposeSafeIntentGroupArgs = {
  input: ProposeSafeIntentGroupInput;
};

export type MutationProposeUpdateAutomationTransactionArgs = {
  input: ProposeUpdateAutomationInput;
};

export type MutationRegisterArgs = {
  input: RegisterUserInput;
};

export type MutationRejectAutomationTemplateProposalArgs = {
  input: RejectAutomationTemplateProposalInput;
};

export type MutationRejectDelegateTransactionArgs = {
  transactionId: Scalars["TransactionId"]["input"];
};

export type MutationRejectInviteArgs = {
  id: Scalars["InvitationId"]["input"];
};

export type MutationResendAccessEmailArgs = {
  email: Scalars["Email"]["input"];
};

export type MutationResendEmailVerificationArgs = {
  userId: Scalars["String"]["input"];
};

export type MutationResendInviteArgs = {
  id: Scalars["InvitationId"]["input"];
};

export type MutationSendSomeCoinArgs = {
  input: SendSomeCoinInput;
};

export type MutationSignSafeIntentArgs = {
  input: SignSafeIntentInput;
};

export type MutationSubmitConfirmationArgs = {
  input: SubmitConfirmationInput;
};

export type MutationUpdateApiKeyArgs = {
  input: UpdateApiKeyInput;
};

export type MutationUpdateMemberRoleArgs = {
  input: UpdateMemberRoleInput;
};

export type MutationUpdateOrganizationArgs = {
  input: UpdateOrganizationInput;
};

export type MutationUpdateSafeArgs = {
  input: UpdateSafeInput;
};

export type MutationUpdateSafeIntentArgs = {
  input: UpdateSafeIntentInput;
};

export type MutationUpdateUserArgs = {
  input: UpdateUserInput;
};

export type MutationUpdateWalletGroupArgs = {
  input: UpdateWalletGroupInput;
};

export type OrgWalletsInput = {
  addresses?: InputMaybe<Array<Scalars["Address"]["input"]>>;
  organizationId: Scalars["OrganizationId"]["input"];
};

export type Organization = {
  __typename?: "Organization";
  createdAt: Scalars["DateTime"]["output"];
  id: Scalars["OrganizationId"]["output"];
  members?: Maybe<Array<Member>>;
  name: Scalars["String"]["output"];
  safes?: Maybe<Array<Safe>>;
  users?: Maybe<Array<Maybe<User>>>;
  wallets?: Maybe<Array<Maybe<Wallet>>>;
};

export type OrganizationSafesArgs = {
  chainId?: InputMaybe<Scalars["ChainId"]["input"]>;
  includeHidden?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type OrganizationUsersArgs = {
  emails?: InputMaybe<Array<Scalars["Email"]["input"]>>;
};

export type OrganizationWalletsArgs = {
  addresses?: InputMaybe<Array<Scalars["Address"]["input"]>>;
};

export type OrganizationContactInput = {
  contactPersonEmail: Scalars["Email"]["input"];
  contactPersonFirstName: Scalars["String"]["input"];
  contactPersonLastName: Scalars["String"]["input"];
  orgAddress: Scalars["String"]["input"];
  orgName: Scalars["String"]["input"];
};

export type OwnerBatchTransaction = OwnerTransaction & {
  __typename?: "OwnerBatchTransaction";
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars["DateTime"]["output"];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  nonce: Scalars["Int"]["output"];
  safe: Safe;
  safeTxHash: Scalars["String"]["output"];
  status: TransactionStatus;
  transactionId: Scalars["TransactionId"]["output"];
  txData: TransactionData;
};

export type OwnerSmartContractTransaction = OwnerTransaction & {
  __typename?: "OwnerSmartContractTransaction";
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars["DateTime"]["output"];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  nonce: Scalars["Int"]["output"];
  safe: Safe;
  safeTxHash: Scalars["String"]["output"];
  status: TransactionStatus;
  transactionId: Scalars["TransactionId"]["output"];
  txData: TransactionData;
};

export type OwnerSwap = OwnerTransaction & {
  __typename?: "OwnerSwap";
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars["DateTime"]["output"];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  nonce: Scalars["Int"]["output"];
  safe: Safe;
  safeTxHash: Scalars["String"]["output"];
  status: TransactionStatus;
  swap: SwapData;
  transactionId: Scalars["TransactionId"]["output"];
  txData: TransactionData;
};

export type OwnerTransaction = {
  confirmationDetails: TransactionConfirmationDetails;
  /** The timestamp that this Transaction was proposed. */
  createdAt: Scalars["DateTime"]["output"];
  /** The user that created this Transaction. */
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  /**
   * The Transaction nonce within the Safe.
   * Only one transaction can be executed for each nonce within a Safe.
   */
  nonce: Scalars["Int"]["output"];
  /** The Safe this Transaction belongs to. */
  safe: Safe;
  /** The hash of the safe tx data that needs to be signed. */
  safeTxHash: Scalars["String"]["output"];
  /** The status of this Transaction. */
  status: TransactionStatus;
  /** The internal Fountain ID for this Transaction. */
  transactionId: Scalars["TransactionId"]["output"];
  /** The data for this Transaction. */
  txData: TransactionData;
};

export enum OwnerTransactionType {
  /** The __typename for owner transactions that execute a batch transaction. */
  OwnerBatchTransaction = "OwnerBatchTransaction",
  /** The __typename for owner transactions that execute a smart contract function. */
  OwnerSmartContractTransaction = "OwnerSmartContractTransaction",
  /** The __typename for owner transactions that swap tokens. */
  OwnerSwap = "OwnerSwap",
  /** The __typename for owner transactions that transfer funds out of Safe. */
  OwnerTransfer = "OwnerTransfer",
  /** The __typename for owner transactions that reject an existing transaction. */
  RejectTransaction = "RejectTransaction",
  /** The __typename for owner transactions that update the ownership and threshold of a Safe. */
  SafeOwnershipUpdateTransaction = "SafeOwnershipUpdateTransaction",
  /** The __typename for owner transactions that start a new automation. */
  StartAutomationTransaction = "StartAutomationTransaction",
  /** The __typename for owner transactions that update the policy rules for a Safe. */
  UpdatePolicyTransaction = "UpdatePolicyTransaction",
  WalletConnectTransaction = "WalletConnectTransaction",
}

export type OwnerTransfer = OwnerTransaction & {
  __typename?: "OwnerTransfer";
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars["DateTime"]["output"];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  nonce: Scalars["Int"]["output"];
  safe: Safe;
  safeTxHash: Scalars["String"]["output"];
  status: TransactionStatus;
  transactionId: Scalars["TransactionId"]["output"];
  transfer: TransferData;
  txData: TransactionData;
};

export type PendingInvitationsResponse = {
  __typename?: "PendingInvitationsResponse";
  invitations: Array<Invitation>;
};

export type PolicyChange = {
  groupId: Scalars["String"]["output"];
};

export type PolicyRules = {
  __typename?: "PolicyRules";
  allowlistPolicies: Array<AllowlistPolicy>;
  delegates: Array<Scalars["Address"]["output"]>;
  groupId: Scalars["String"]["output"];
  swapPolicies: Array<SwapPolicy>;
  transferControls: Array<TransferControls>;
};

export type PolicyRulesInput = {
  allowlistPolicies: Array<AllowlistPolicyInput>;
  delegates: Array<Scalars["Address"]["input"]>;
  /**
   * The ID of the group to modify.
   *
   * If the empty string is passed here, a new group will be created.
   */
  groupId: Scalars["String"]["input"];
  swapPolicies: Array<SwapPolicyInput>;
  transferControls: Array<TransferControlsInput>;
};

export enum PolicyType {
  Allowlist = "Allowlist",
  SpendingLimit = "SpendingLimit",
  SwapLimit = "SwapLimit",
}

export type PolicyTypesInput = {
  groupId: Scalars["String"]["input"];
  safeId: Scalars["SafeId"]["input"];
};

export type PriceQuote = {
  __typename?: "PriceQuote";
  currency: Scalars["String"]["output"];
  price: Scalars["Float"]["output"];
  priceChange1H: Scalars["Float"]["output"];
  priceChange7D: Scalars["Float"]["output"];
  priceChange24H: Scalars["Float"]["output"];
  priceChange30D: Scalars["Float"]["output"];
  updatedAt: Scalars["DateTime"]["output"];
};

export type ProposeDelegateTransactionInput = {
  /** The group ID of the delegate defined in the Safe's policy rules. */
  groupId: Scalars["String"]["input"];
  /** The metadata containing additional information for the transaction. */
  metadata?: InputMaybe<TransactionMetadata>;
  /** The internal Fountain ID for this Safe. */
  safeId: Scalars["SafeId"]["input"];
  /** The final signature as a string. */
  signature: Scalars["String"]["input"];
  /** The public address of the signing wallet. Must be a delegate of the Safe. */
  signerAddress: Scalars["Address"]["input"];
  /** The data for this Transaction. */
  txData: TransactionDataInput;
  /** The type of delegate transaction to create. */
  txType: DelegateTransactionType;
};

export type ProposeOwnerTransactionInput = {
  /** If starting or canceling an automation, must specify the type of automation. */
  automationType?: InputMaybe<AutomationTxType>;
  /** The metadata containing additional information for the transaction. */
  metadata?: InputMaybe<TransactionMetadata>;
  /** The nonce for this Transaction. */
  nonce: Scalars["Int"]["input"];
  /** The internal Fountain ID for this Safe. */
  safeId: Scalars["SafeId"]["input"];
  /** The final signature as a string. */
  signature: Scalars["String"]["input"];
  /** The public address of the signing wallet. Must be an owner of the Safe. */
  signerAddress: Scalars["Address"]["input"];
  /** The data for this Transaction. */
  txData: TransactionDataInput;
  /** The type of owner transaction to create. */
  txType: OwnerTransactionType;
};

export type ProposeSafeIntentGroupInput = {
  intentsWithNames: Array<SafeIntentWithName>;
  safeId: Scalars["SafeId"]["input"];
};

export type ProposeSafeIntentInput = {
  name?: InputMaybe<Scalars["String"]["input"]>;
  safeId: Scalars["SafeId"]["input"];
  safeIntent: Scalars["String"]["input"];
  /** The final signature as a string. */
  signature?: InputMaybe<Scalars["String"]["input"]>;
  /** The public address of the signing wallet. Must be an owner of the Safe. */
  signerAddress?: InputMaybe<Scalars["Address"]["input"]>;
};

export type ProposeUpdateAutomationInput = {
  name: Scalars["String"]["input"];
  nonce: Scalars["Int"]["input"];
  safeId: Scalars["SafeId"]["input"];
  taskId: Scalars["TransactionHash"]["input"];
  transactionId: Scalars["TransactionId"]["input"];
  txData: TransactionDataInput;
};

export type Query = {
  __typename?: "Query";
  /** Returns all users in the access list. FOR INTERNAL USE ONLY. */
  accessList: Array<AccessList>;
  apiKeys: Array<ApiKey>;
  automation: SimpleAutomationStruct;
  builtTransaction: BuiltTransaction;
  contact: Contact;
  contacts: Array<Contact>;
  /** Get the custom ABI for a contract in a chain. */
  customAbis: Array<CustomAbi>;
  debugTransactionBuilder: DebugData;
  delegate: Array<DelegateSpending>;
  /**
   * Check if signed in user's email is in the access list
   * Only users in the access list can register new organizations
   */
  emailAccess: AccessList;
  generateTransactionFromArgs: TransactionData;
  getAutomationExecutionDetails: AutomationExecutionDetailsRes;
  getAutomationTransaction?: Maybe<StartAutomationTransaction>;
  getGelatoChecks: Array<GelatoChecks>;
  getIntentCompletedDetails?: Maybe<IntentCompletedDetails>;
  getPriceByReserves: Scalars["String"]["output"];
  getPriceQuote: PriceQuote;
  getWalletGroups: Array<WalletGroup>;
  getZeroExSwapPrice: ErrorWrappedZeroExSwapPrice;
  getZeroExSwapQuote: ErrorWrappedZeroExSwapQuote;
  invitation: Invitation;
  member: Member;
  orgWallets: Array<Wallet>;
  organization: Organization;
  pendingInvitations: PendingInvitationsResponse;
  /**
   * Returns the types of policies that are present in the
   * given rule group.
   */
  policyTypes: Array<PolicyType>;
  recommendedPolicyDelegateBatch: RecommendedPolicyDelegateRules;
  recommendedPolicyDelegateSmartContractTransaction: RecommendedPolicyDelegateRules;
  recommendedPolicyDelegateSwap: RecommendedPolicyDelegateRules;
  recommendedPolicyDelegateTransfer: RecommendedPolicyDelegateRules;
  safe?: Maybe<Safe>;
  safeIntent: SafeIntent;
  safeIntentGroup?: Maybe<SafeIntentGroup>;
  safeIntents: Array<SafeIntent>;
  safes: Array<Safe>;
  template: Template;
  templates: Array<Template>;
  transaction: Transaction;
  transactions: Array<Transaction>;
  user?: Maybe<User>;
  userOrganizations: Array<Organization>;
  userPendingInvitations: Array<Invitation>;
  /** Queries for a set of users within an organization. */
  users: QueryUsersResponse;
  verifySlackAuth: Status;
  wallet: Wallet;
};

export type QueryAutomationArgs = {
  input: GetAutomationInput;
};

export type QueryBuiltTransactionArgs = {
  id: Scalars["String"]["input"];
};

export type QueryContactArgs = {
  id: Scalars["ContactId"]["input"];
};

export type QueryContactsArgs = {
  organizationId: Scalars["OrganizationId"]["input"];
};

export type QueryCustomAbisArgs = {
  chainId: Scalars["ChainId"]["input"];
  organizationId: Scalars["OrganizationId"]["input"];
};

export type QueryDebugTransactionBuilderArgs = {
  chainId: Scalars["ChainId"]["input"];
  generateInput?: InputMaybe<GenerateTransactionInput>;
  triggersInput?: InputMaybe<Scalars["String"]["input"]>;
  type: AutomationType;
};

export type QueryDelegateArgs = {
  input: DelegateInput;
};

export type QueryEmailAccessArgs = {
  email: Scalars["Email"]["input"];
};

export type QueryGenerateTransactionFromArgsArgs = {
  input: GenerateTransactionInput;
};

export type QueryGetAutomationExecutionDetailsArgs = {
  input: GetAutomationExecDetailsInput;
};

export type QueryGetAutomationTransactionArgs = {
  input: AutomationTransactionInput;
};

export type QueryGetGelatoChecksArgs = {
  input: GelatoChecksInput;
};

export type QueryGetIntentCompletedDetailsArgs = {
  input: GetIntentCompletedDetailsInput;
};

export type QueryGetPriceByReservesArgs = {
  input: GetPriceByReservesInput;
};

export type QueryGetPriceQuoteArgs = {
  symbol: Scalars["String"]["input"];
};

export type QueryGetWalletGroupsArgs = {
  organizationId: Scalars["OrganizationId"]["input"];
};

export type QueryGetZeroExSwapPriceArgs = {
  input: ZeroExSwapPriceInput;
};

export type QueryGetZeroExSwapQuoteArgs = {
  input: ZeroExSwapQuoteInput;
};

export type QueryInvitationArgs = {
  id: Scalars["InvitationId"]["input"];
};

export type QueryMemberArgs = {
  organizationId: Scalars["OrganizationId"]["input"];
  userId: Scalars["UserId"]["input"];
};

export type QueryOrgWalletsArgs = {
  input: OrgWalletsInput;
};

export type QueryOrganizationArgs = {
  id: Scalars["OrganizationId"]["input"];
};

export type QueryPendingInvitationsArgs = {
  orgId: Scalars["OrganizationId"]["input"];
};

export type QueryPolicyTypesArgs = {
  input: PolicyTypesInput;
};

export type QueryRecommendedPolicyDelegateBatchArgs = {
  input: RecommendedDelegateBatchInput;
};

export type QueryRecommendedPolicyDelegateSmartContractTransactionArgs = {
  input: RecommendedDelegateSmartContractTxInput;
};

export type QueryRecommendedPolicyDelegateSwapArgs = {
  input: RecommendedDelegateSwapInput;
};

export type QueryRecommendedPolicyDelegateTransferArgs = {
  input: CreateDelegateTransferInput;
};

export type QuerySafeArgs = {
  input: SafeQueryInput;
};

export type QuerySafeIntentArgs = {
  id: Scalars["String"]["input"];
};

export type QuerySafeIntentGroupArgs = {
  id: Scalars["String"]["input"];
};

export type QuerySafeIntentsArgs = {
  input: SafeIntentsInput;
};

export type QuerySafesArgs = {
  chainId?: InputMaybe<Scalars["ChainId"]["input"]>;
  includeHidden?: InputMaybe<Scalars["Boolean"]["input"]>;
  organizationId: Scalars["OrganizationId"]["input"];
};

export type QueryTemplateArgs = {
  input: GetTemplateInput;
};

export type QueryTemplatesArgs = {
  organizationId: Scalars["OrganizationId"]["input"];
};

export type QueryTransactionArgs = {
  transactionId: Scalars["TransactionId"]["input"];
};

export type QueryTransactionsArgs = {
  input: TransactionsInput;
};

export type QueryUserArgs = {
  id?: InputMaybe<Scalars["UserId"]["input"]>;
};

export type QueryUserPendingInvitationsArgs = {
  email: Scalars["Email"]["input"];
};

export type QueryUsersArgs = {
  request: QueryUsersRequest;
};

export type QueryVerifySlackAuthArgs = {
  userId: Scalars["UserId"]["input"];
};

export type QueryWalletArgs = {
  id: Scalars["WalletId"]["input"];
};

export type QueryUsersRequest = {
  /**
   * If specified, must not be empty. Filters for users with these email
   * addresses.
   *
   * If unset, results are not filtered by email address.
   */
  email?: InputMaybe<Array<Scalars["Email"]["input"]>>;
  /**
   * The organization to scope this request to. The caller must be active
   * within this organization.
   */
  organizationId: Scalars["OrganizationId"]["input"];
};

export type QueryUsersResponse = {
  __typename?: "QueryUsersResponse";
  /** The list of users returned by the query. */
  users: Array<User>;
};

export type RecommendedDelegateBatchInput = {
  safeId: Scalars["SafeId"]["input"];
  smartContracts?: InputMaybe<Array<RecommendedDelegateSmartContractTxInput>>;
  swaps?: InputMaybe<Array<RecommendedDelegateSwapInput>>;
  transfers?: InputMaybe<Array<CreateDelegateTransferInput>>;
};

export type RecommendedDelegateSmartContractTxInput = {
  data: Scalars["String"]["input"];
  delegateAddress: Scalars["Address"]["input"];
  safeId: Scalars["SafeId"]["input"];
  to: Scalars["Address"]["input"];
  value: Scalars["BigInt"]["input"];
};

export type RecommendedDelegateSwapInput = {
  buyAmount: Scalars["BigInt"]["input"];
  buyToken: Scalars["Address"]["input"];
  delegateAddress: Scalars["Address"]["input"];
  safeId: Scalars["SafeId"]["input"];
  sellAmount: Scalars["BigInt"]["input"];
  sellToken: Scalars["Address"]["input"];
};

export type RecommendedPolicyDelegateRules = {
  __typename?: "RecommendedPolicyDelegateRules";
  approvalThreshold: Scalars["BigInt"]["output"];
  nextTransactionIndex: Scalars["BigInt"]["output"];
  policyRules: PolicyRules;
};

export type RegisterUserInput = {
  firstName: Scalars["String"]["input"];
  lastName: Scalars["String"]["input"];
};

export type RejectAutomationTemplateProposalInput = {
  safeId: Scalars["SafeId"]["input"];
  transactionId: Scalars["TransactionId"]["input"];
};

export type RejectTransaction = OwnerTransaction & {
  __typename?: "RejectTransaction";
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars["DateTime"]["output"];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  nonce: Scalars["Int"]["output"];
  safe: Safe;
  safeTxHash: Scalars["String"]["output"];
  status: TransactionStatus;
  transactionId: Scalars["TransactionId"]["output"];
  txData: TransactionData;
};

export type RemoveDelegatesFromGroup = PolicyChange & {
  __typename?: "RemoveDelegatesFromGroup";
  delegates: Array<Scalars["Address"]["output"]>;
  groupId: Scalars["String"]["output"];
};

export type RemoveDestinations = PolicyChange & {
  __typename?: "RemoveDestinations";
  destinations: Array<Scalars["Address"]["output"]>;
  groupId: Scalars["String"]["output"];
  token: Scalars["Address"]["output"];
};

export type RemoveGroupFromSafe = PolicyChange & {
  __typename?: "RemoveGroupFromSafe";
  groupId: Scalars["String"]["output"];
};

export type RemoveGroupPolicyAccess = PolicyChange & {
  __typename?: "RemoveGroupPolicyAccess";
  groupId: Scalars["String"]["output"];
  policies: Array<Scalars["Address"]["output"]>;
};

export type RemovePositionStats = {
  __typename?: "RemovePositionStats";
  receivedTokens: Array<TokenDetails>;
  removedLiquidity: Scalars["String"]["output"];
  totalLiquidityBefore: Scalars["String"]["output"];
};

export type Role = {
  __typename?: "Role";
  name: RoleType;
  permissions?: Maybe<Array<RolePermission>>;
};

export type RolePermission = {
  __typename?: "RolePermission";
  adminApprovalRequired: Scalars["Boolean"]["output"];
  description?: Maybe<Scalars["String"]["output"]>;
  permission: RolePermissionType;
};

export enum RolePermissionType {
  ActivateDeactivateMember = "ACTIVATE_DEACTIVATE_MEMBER",
  AddRemoveOrgContact = "ADD_REMOVE_ORG_CONTACT",
  AddRemoveOrgWallet = "ADD_REMOVE_ORG_WALLET",
  AddRemoveSelfWallet = "ADD_REMOVE_SELF_WALLET",
  ApproveRejectWallet = "APPROVE_REJECT_WALLET",
  CreateSafe = "CREATE_SAFE",
  InviteUser = "INVITE_USER",
  ModifySelfContact = "MODIFY_SELF_CONTACT",
  RemoveUser = "REMOVE_USER",
  UpdateMemberRole = "UPDATE_MEMBER_ROLE",
  UpdateOrganizationName = "UPDATE_ORGANIZATION_NAME",
}

export enum RoleType {
  Admin = "ADMIN",
  Manager = "MANAGER",
  SuperAdmin = "SUPER_ADMIN",
  User = "USER",
}

export type Safe = {
  __typename?: "Safe";
  /** The number of owner approvals required to execute a safe transaction. */
  approvalThreshold: Scalars["Int"]["output"];
  /** Current balances of the Safe. */
  balances: Array<Balance>;
  /** The ID of the blockchain that this safe is deployed on. */
  chainId: Scalars["ChainId"]["output"];
  /** The current on chain nonce for the Safe. */
  currentNonce: Scalars["Int"]["output"];
  /** The wallet addresses that are assigned as delegates. */
  delegateAddresses: Array<Scalars["String"]["output"]>;
  /** The name of the Safe. */
  name: Scalars["String"]["output"];
  /** The internal Fountain ID of the Organization the safe belongs to. */
  organizationId: Scalars["OrganizationId"]["output"];
  /**
   * The wallet addresses that are assigned as owners.
   * These are the addresses that can update and approve policies.
   * Owners share a queue and can initiate any safe transaction.
   */
  ownerAddresses: Array<Scalars["String"]["output"]>;
  /** A set of rules that define the policy for the Safe. */
  policy: Array<PolicyRules>;
  /** The recommended nonce for the next safe transaction based on pending transactions. */
  recommendedNonce: Scalars["Int"]["output"];
  /**
   * The address of the deployed SAFE contract.
   * Currently just assumes the Sepolia testnet.
   */
  safeAddress: Scalars["Address"]["output"];
  /** The internal Fountain ID for this Safe. */
  safeId: Scalars["SafeId"]["output"];
  /** The state of the Safe. */
  state: SafeState;
};

export type SafeIntent = {
  __typename?: "SafeIntent";
  actionStatus: SafeIntentStatus;
  createdAt: Scalars["DateTime"]["output"];
  createdBy: User;
  id: Scalars["String"]["output"];
  isForPlayground: Scalars["Boolean"]["output"];
  name?: Maybe<Scalars["String"]["output"]>;
  safe: Safe;
  safeIntent: Scalars["String"]["output"];
  safeIntentHash: Scalars["String"]["output"];
  signatures: Array<SafeIntentSignature>;
  signaturesRequired: Scalars["Int"]["output"];
  transactionStatus: TransactionStatus;
};

export type SafeIntentGroup = {
  __typename?: "SafeIntentGroup";
  id: Scalars["String"]["output"];
  safeIntents: Array<SafeIntent>;
};

export type SafeIntentSignature = {
  __typename?: "SafeIntentSignature";
  createdAt?: Maybe<Scalars["DateTime"]["output"]>;
  signature: Scalars["String"]["output"];
  userId?: Maybe<Scalars["UserId"]["output"]>;
  walletAddress: Scalars["Address"]["output"];
  walletId: Scalars["String"]["output"];
  walletName?: Maybe<Scalars["String"]["output"]>;
};

export enum SafeIntentStatus {
  Active = "ACTIVE",
  Cancelled = "CANCELLED",
  Complete = "COMPLETE",
  Proposed = "PROPOSED",
}

export type SafeIntentWithName = {
  name: Scalars["String"]["input"];
  safeIntent: Scalars["String"]["input"];
};

export type SafeIntentsInput = {
  actionStatuses?: InputMaybe<Array<SafeIntentStatus>>;
  /** The organization ID to lookup transactions against. */
  organizationId: Scalars["OrganizationId"]["input"];
  safeIds?: InputMaybe<Array<Scalars["SafeId"]["input"]>>;
};

export type SafeOwnershipUpdateTransaction = OwnerTransaction & {
  __typename?: "SafeOwnershipUpdateTransaction";
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars["DateTime"]["output"];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  newThreshold?: Maybe<Scalars["Int"]["output"]>;
  nonce: Scalars["Int"]["output"];
  ownersToAdd?: Maybe<Array<Scalars["Address"]["output"]>>;
  ownersToRemove?: Maybe<Array<Scalars["Address"]["output"]>>;
  safe: Safe;
  safeTxHash: Scalars["String"]["output"];
  status: TransactionStatus;
  transactionId: Scalars["TransactionId"]["output"];
  txData: TransactionData;
};

export type SafeQueryInput = {
  chainId?: InputMaybe<Scalars["ChainId"]["input"]>;
  safeAddress?: InputMaybe<Scalars["Address"]["input"]>;
  /** Either a safeId or both safeAddress and chainId must be provided. */
  safeId?: InputMaybe<Scalars["SafeId"]["input"]>;
  /** By default we throw if the Safe is not found. */
  throwIfNotFound?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export enum SafeState {
  Active = "ACTIVE",
  Hidden = "HIDDEN",
}

export type SendSomeCoinInput = {
  chainId: Scalars["ChainId"]["input"];
  mode?: InputMaybe<Scalars["String"]["input"]>;
  rawAmount: Scalars["String"]["input"];
  receiver: Scalars["Address"]["input"];
  token: Scalars["Address"]["input"];
};

export type SetAccessList = PolicyChange & {
  __typename?: "SetAccessList";
  functionAccesses: Array<FunctionAccess>;
  groupId: Scalars["String"]["output"];
  target: Scalars["Address"]["output"];
};

export type SetContractAccess = PolicyChange & {
  __typename?: "SetContractAccess";
  allowed: Scalars["Boolean"]["output"];
  groupId: Scalars["String"]["output"];
  target: Scalars["Address"]["output"];
};

export type SignSafeIntentInput = {
  safeId: Scalars["SafeId"]["input"];
  safeIntentHash: Scalars["String"]["input"];
  signature: Scalars["String"]["input"];
  signerAddress: Scalars["Address"]["input"];
};

/** Classifies the type of signature collected for a confirmation. */
export enum SignerClassification {
  /** Classifies a Confirmation as safe delegate's signature. */
  Delegate = "Delegate",
  /** Classifies a Confirmation as a safe owner's signature. */
  Owner = "Owner",
  /**
   * Classifies a Confirmation as not belonging to either an owner or a delegate.
   *
   * This can occur when the confirmation was previously collected by a valid
   * owner, but the owner was removed from the safe.
   *
   * Note that this cannot be returned for a former safe delegate -- there isn't a
   * good way to determine former safe delegates at this time.
   */
  Stale = "Stale",
}

export type SimpleAutomationStruct = {
  __typename?: "SimpleAutomationStruct";
  approvalRequired: Scalars["Boolean"]["output"];
  automationHash: Scalars["String"]["output"];
  deadline: Scalars["BigInt"]["output"];
  maxExecutions: Scalars["BigInt"]["output"];
  status: Scalars["BigInt"]["output"];
  taskId: Scalars["String"]["output"];
  transactionIndex: Scalars["BigInt"]["output"];
};

export type SpendingLimit = {
  __typename?: "SpendingLimit";
  approvals: Scalars["BigInt"]["output"];
  timePeriod: TimePeriod;
  valueLimit: Scalars["BigInt"]["output"];
};

export type SpendingLimitInput = {
  approvals: Scalars["BigInt"]["input"];
  timePeriod: TimePeriod;
  valueLimit: Scalars["BigInt"]["input"];
};

export type StartAutomationTransaction = OwnerTransaction & {
  __typename?: "StartAutomationTransaction";
  chainId: Scalars["ChainId"]["output"];
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars["DateTime"]["output"];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  name?: Maybe<Scalars["String"]["output"]>;
  nonce: Scalars["Int"]["output"];
  safe: Safe;
  safeTxHash: Scalars["String"]["output"];
  status: TransactionStatus;
  taskId?: Maybe<Scalars["TransactionHash"]["output"]>;
  transactionId: Scalars["TransactionId"]["output"];
  txData: TransactionData;
  type?: Maybe<AutomationTxType>;
};

export enum Status {
  Error = "error",
  Success = "success",
}

export type SubmitConfirmationInput = {
  /** The final signature as a string. */
  signature: Scalars["String"]["input"];
  /** The public address of the signing wallet. Must be an owner of the Safe. */
  signerAddress: Scalars["Address"]["input"];
  /** The internal Fountain ID for this Transaction. */
  transactionId: Scalars["TransactionId"]["input"];
};

export type SwapData = {
  __typename?: "SwapData";
  buyAmount?: Maybe<Scalars["BigInt"]["output"]>;
  buyToken: Scalars["Address"]["output"];
  recipient: Scalars["Address"]["output"];
  sellAmount: Scalars["BigInt"]["output"];
  sellToken: Scalars["Address"]["output"];
  type: SwapType;
};

export type SwapDataInput = {
  buyAmount?: InputMaybe<Scalars["BigInt"]["input"]>;
  buyToken: Scalars["Address"]["input"];
  recipient: Scalars["Address"]["input"];
  sellAmount: Scalars["BigInt"]["input"];
  sellToken: Scalars["Address"]["input"];
  type: SwapType;
};

export type SwapLimit = {
  __typename?: "SwapLimit";
  inputTokenAmount: Scalars["BigInt"]["output"];
  outputToken: Scalars["Address"]["output"];
  timePeriod: TimePeriod;
};

export type SwapLimitInput = {
  inputTokenAmount: Scalars["BigInt"]["input"];
  outputToken: Scalars["Address"]["input"];
  timePeriod: TimePeriod;
};

export type SwapPolicy = {
  __typename?: "SwapPolicy";
  inputToken: Scalars["Address"]["output"];
  swapLimits: Array<SwapLimit>;
};

export type SwapPolicyInput = {
  inputToken: Scalars["Address"]["input"];
  swapLimits: Array<SwapLimitInput>;
};

export enum SwapType {
  LiFi = "LiFi",
  Uniswap = "Uniswap",
  ZeroEx = "ZeroEx",
}

export type Template = {
  __typename?: "Template";
  chainId: Scalars["ChainId"]["output"];
  createdAt: Scalars["DateTime"]["output"];
  createdBy: User;
  data: Scalars["String"]["output"];
  id: Scalars["TemplateId"]["output"];
  name: Scalars["String"]["output"];
  operation: Scalars["Operation"]["output"];
  organizationId: Scalars["OrganizationId"]["output"];
  to: Scalars["Address"]["output"];
  value: Scalars["String"]["output"];
};

export enum TimePeriod {
  Daily = "Daily",
  Monthly = "Monthly",
  Weekly = "Weekly",
}

export type TokenDetails = {
  __typename?: "TokenDetails";
  amount: Scalars["String"]["output"];
  decimals?: Maybe<Scalars["Int"]["output"]>;
  symbol?: Maybe<Scalars["String"]["output"]>;
  tokenAddress: Scalars["Address"]["output"];
};

export type Transaction =
  | DelegateBatchTransaction
  | DelegateSmartContractTransaction
  | DelegateSwap
  | DelegateTransfer
  | OwnerBatchTransaction
  | OwnerSmartContractTransaction
  | OwnerSwap
  | OwnerTransfer
  | RejectTransaction
  | SafeOwnershipUpdateTransaction
  | StartAutomationTransaction
  | UpdatePolicyTransaction
  | WalletConnectTransaction;

export type TransactionConfirmationDetails = {
  __typename?: "TransactionConfirmationDetails";
  /**
   * List of wallets which belong to the current user, which may be used to
   * provide additional owner approvals for this transaction.
   */
  callerOwners: Array<Scalars["Address"]["output"]>;
  confirmations: Array<Confirmation>;
  confirmationsRequired: Scalars["Int"]["output"];
  /** List of wallets which can provide owner approvals for this transaction. */
  otherRemainingOwners: Array<Scalars["Address"]["output"]>;
};

export type TransactionData = {
  __typename?: "TransactionData";
  /** The data to send with this Transaction. */
  data: Scalars["String"]["output"];
  /** The operation to perform with this Transaction. */
  operation: Scalars["Operation"]["output"];
  /** The destination address for this Transaction. */
  to: Scalars["Address"]["output"];
  /** The value to send with this Transaction. */
  value: Scalars["BigInt"]["output"];
};

export type TransactionDataInput = {
  /** The data to send with this Transaction. */
  data: Scalars["String"]["input"];
  /** The operation to perform with this Transaction. */
  operation: Scalars["Operation"]["input"];
  /** The destination address for this Transaction. */
  to: Scalars["Address"]["input"];
  /** The value to send with this Transaction. */
  value: Scalars["BigInt"]["input"];
};

export type TransactionExecutionDetails = {
  __typename?: "TransactionExecutionDetails";
  /** The timestamp when this Transaction was executed. */
  executedAt: Scalars["DateTime"]["output"];
  /** The status of the transaction execution. */
  isSuccessful: Scalars["Boolean"]["output"];
  /** The on chain transaction hash. */
  transactionHash: Scalars["String"]["output"];
};

export type TransactionIdResponse = {
  __typename?: "TransactionIdResponse";
  transactionId: Scalars["TransactionId"]["output"];
};

export type TransactionMetadata = {
  /** Automation name. Required for start automation transactions. */
  automationName?: InputMaybe<Scalars["String"]["input"]>;
  /** The metadata containing additional information for the transaction. */
  swap?: InputMaybe<SwapDataInput>;
  /** Automation task ID. Required for start automation transactions. */
  taskId?: InputMaybe<Scalars["String"]["input"]>;
  walletConnectDetails?: InputMaybe<WalletConnectDetailsInput>;
};

export enum TransactionStatus {
  /** This transaction has been successfully executed. */
  Executed = "Executed",
  /**
   * This transaction has been executed, but execution was unsuccessful for some
   * reason.
   */
  Failed = "Failed",
  /**
   * The transaction needs more approvals. See the corresponding ApprovalSummary
   * field for details about who can provide these approvals.
   */
  NeedsApprovals = "NeedsApprovals",
  /**
   * All required approvals for this transaction have been collected. It can now be
   * executed.
   */
  ReadyToExecute = "ReadyToExecute",
  /**
   * This owner transaction has all of its approvals, but its nonce is too high to
   * be executed now. It can be executed after the safe's nonce catches up.
   */
  ReadyToExecuteLater = "ReadyToExecuteLater",
  /** This transaction has been rejected. */
  Rejected = "Rejected",
  /**
   * This owner transaction's nonce is below the safe's nonce, and can no longer
   * be executed.
   */
  Replaced = "Replaced",
}

export enum TransactionType {
  /** The __typename for owner transactions that cancels an existing automation. */
  CancelAutomation = "CancelAutomation",
  /** The __typename for owner transactions that create a new automation. */
  CreateAutomation = "CreateAutomation",
  /** The __typename for delegate transactions that transfer funds out of Safe. */
  DelegateTransfer = "DelegateTransfer",
  /** The __typename for owner transactions that transfer funds out of Safe. */
  OwnerTransfer = "OwnerTransfer",
  /** The __typename for owner transactions that pauses an existing automation. */
  PauseAutomation = "PauseAutomation",
  /** The __typename for reject transactions that invalidate other owner transactions with same nonce. */
  RejectTransaction = "RejectTransaction",
  /** The __typename for owner transactions that update the ownership and threshold of a Safe. */
  SafeOwnershipUpdateTransaction = "SafeOwnershipUpdateTransaction",
  StartAutomationTransaction = "StartAutomationTransaction",
  /** The __typename for owner transactions that unpauses an existing automation. */
  UnpauseAutomation = "UnpauseAutomation",
  /** The __typename for owner transactions that update the policy rules for a Safe. */
  UpdatePolicyTransaction = "UpdatePolicyTransaction",
  WalletConnectTransaction = "WalletConnectTransaction",
}

export type TransactionsInput = {
  automationTxTypes?: InputMaybe<Array<AutomationTxType>>;
  /** Filters for transactions in a specific chain. */
  chainId?: InputMaybe<Scalars["ChainId"]["input"]>;
  minimumConfirmationsCollected?: InputMaybe<Scalars["Int"]["input"]>;
  /** The organization ID to lookup transactions against. */
  organizationId: Scalars["OrganizationId"]["input"];
  /** Optional SafeId parameter that filters for a specific Safe. */
  safeId?: InputMaybe<Scalars["SafeId"]["input"]>;
  transactionIds?: InputMaybe<Array<Scalars["TransactionId"]["input"]>>;
  /**
   * Filters for specific transactions based on the typenames included in this array.
   * If unset, does not filter for specific transaction types.
   * If set, must not be empty.
   */
  transactionTypes?: InputMaybe<Array<TransactionType>>;
};

export type TransferControls = {
  __typename?: "TransferControls";
  destinations: Array<Scalars["Address"]["output"]>;
  spendingLimits: Array<SpendingLimit>;
  tokenAddress: Scalars["Address"]["output"];
};

export type TransferControlsInput = {
  destinations: Array<Scalars["Address"]["input"]>;
  spendingLimits: Array<SpendingLimitInput>;
  tokenAddress: Scalars["Address"]["input"];
};

export type TransferData = {
  __typename?: "TransferData";
  amount: Scalars["BigInt"]["output"];
  toAddress: Scalars["Address"]["output"];
  tokenAddress: Scalars["Address"]["output"];
};

export type UpdateApiKeyInput = {
  id: Scalars["ApiKeyId"]["input"];
  name: Scalars["String"]["input"];
};

export type UpdateInternalWalletInput = {
  groupIds?: InputMaybe<Array<Scalars["WalletGroupId"]["input"]>>;
  name?: InputMaybe<Scalars["String"]["input"]>;
  organizationId: Scalars["OrganizationId"]["input"];
  userId?: InputMaybe<Scalars["UserId"]["input"]>;
  walletId: Scalars["WalletId"]["input"];
};

export type UpdateMemberRoleInput = {
  organizationId: Scalars["OrganizationId"]["input"];
  roleId: RoleType;
  userId: Scalars["UserId"]["input"];
};

export type UpdateMemberStatusInput = {
  organizationId: Scalars["OrganizationId"]["input"];
  userId: Scalars["UserId"]["input"];
};

export type UpdateOrganizationInput = {
  name: Scalars["String"]["input"];
  orgId: Scalars["OrganizationId"]["input"];
};

export type UpdatePolicyTransaction = OwnerTransaction & {
  __typename?: "UpdatePolicyTransaction";
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars["DateTime"]["output"];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  nonce: Scalars["Int"]["output"];
  policyChanges: Array<PolicyChange>;
  safe: Safe;
  safeTxHash: Scalars["String"]["output"];
  status: TransactionStatus;
  transactionId: Scalars["TransactionId"]["output"];
  txData: TransactionData;
};

export type UpdateSafeInput = {
  name?: InputMaybe<Scalars["String"]["input"]>;
  safeId: Scalars["SafeId"]["input"];
  state?: InputMaybe<SafeState>;
};

export type UpdateSafeIntentInput = {
  id: Scalars["String"]["input"];
  isForPlayground: Scalars["Boolean"]["input"];
};

export type UpdateUserInput = {
  firstName: Scalars["String"]["input"];
  lastName: Scalars["String"]["input"];
};

export type UpdateWalletGroupInput = {
  groupId: Scalars["WalletGroupId"]["input"];
  name: Scalars["String"]["input"];
  organizationId: Scalars["OrganizationId"]["input"];
};

export type User = {
  __typename?: "User";
  createdAt: Scalars["DateTime"]["output"];
  email: Scalars["Email"]["output"];
  firstName: Scalars["String"]["output"];
  id: Scalars["UserId"]["output"];
  lastName: Scalars["String"]["output"];
};

export type Wallet = {
  address: Scalars["Address"]["output"];
  chainIds: Array<Scalars["ChainId"]["output"]>;
  createdAt: Scalars["DateTime"]["output"];
  name: Scalars["String"]["output"];
  walletId: Scalars["WalletId"]["output"];
};

export type WalletConnectDetailsInput = {
  eventId?: InputMaybe<Scalars["String"]["input"]>;
  pairingTopic: Scalars["String"]["input"];
  requestPayload: Scalars["String"]["input"];
  sourceName: Scalars["String"]["input"];
  topic: Scalars["String"]["input"];
  userDescription: Scalars["String"]["input"];
  userTitle: Scalars["String"]["input"];
};

export type WalletConnectTransaction = OwnerTransaction & {
  __typename?: "WalletConnectTransaction";
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars["DateTime"]["output"];
  createdBy: User;
  eventId?: Maybe<Scalars["String"]["output"]>;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  nonce: Scalars["Int"]["output"];
  pairingTopic: Scalars["String"]["output"];
  safe: Safe;
  safeTxHash: Scalars["String"]["output"];
  sourceName: Scalars["String"]["output"];
  status: TransactionStatus;
  topic: Scalars["String"]["output"];
  transactionId: Scalars["TransactionId"]["output"];
  txData: TransactionData;
};

export type WalletGroup = {
  __typename?: "WalletGroup";
  id: Scalars["WalletGroupId"]["output"];
  name: Scalars["String"]["output"];
  wallets: Array<Wallet>;
};

export type ZeroExSwapPrice = {
  __typename?: "ZeroExSwapPrice";
  buyAmount: Scalars["BigInt"]["output"];
  buyTokenAddress: Scalars["Address"]["output"];
  sellAmount: Scalars["BigInt"]["output"];
  sellTokenAddress: Scalars["Address"]["output"];
};

export type ZeroExSwapPriceInput = {
  buyAmount?: InputMaybe<Scalars["BigInt"]["input"]>;
  buyToken: Scalars["Address"]["input"];
  chainId: Scalars["ChainId"]["input"];
  sellAmount?: InputMaybe<Scalars["BigInt"]["input"]>;
  sellToken: Scalars["Address"]["input"];
  slippagePercentage: Scalars["Float"]["input"];
};

export type ZeroExSwapQuote = {
  __typename?: "ZeroExSwapQuote";
  allowanceTarget: Scalars["Address"]["output"];
  data: Scalars["String"]["output"];
  to: Scalars["Address"]["output"];
  value: Scalars["BigInt"]["output"];
};

export type ZeroExSwapQuoteInput = {
  buyAmount?: InputMaybe<Scalars["BigInt"]["input"]>;
  buyToken: Scalars["Address"]["input"];
  safeId: Scalars["SafeId"]["input"];
  sellAmount?: InputMaybe<Scalars["BigInt"]["input"]>;
  sellToken: Scalars["Address"]["input"];
  slippagePercentage: Scalars["Float"]["input"];
};

export type CreateWalletGroupMutationVariables = Exact<{
  input: CreateWalletGroupInput;
}>;

export type CreateWalletGroupMutation = {
  __typename?: "Mutation";
  createWalletGroup: any;
};

export type CreateContactMutationVariables = Exact<{
  input: CreateContactInput;
}>;

export type CreateContactMutation = {
  __typename?: "Mutation";
  createContact:
    | {
        __typename: "ExternalContact";
        contactId: any;
        firstName: string;
        lastName: string;
        email: any;
      }
    | {
        __typename: "InternalContact";
        contactId: any;
        firstName: string;
        lastName: string;
        email: any;
      };
};

export type CreateWalletMutationVariables = Exact<{
  input: CreateWalletInput;
}>;

export type CreateWalletMutation = {
  __typename?: "Mutation";
  createWallet:
    | {
        __typename: "ExternalWallet";
        createdAt: any;
        walletId: any;
        name: string;
        address: any;
        chainIds: Array<any>;
        contact: {
          __typename?: "ExternalContact";
          createdAt: any;
          contactId: any;
          email: any;
          firstName: string;
          lastName: string;
          orgName?: string | null;
        };
      }
    | {
        __typename: "InternalWallet";
        createdAt: any;
        walletId: any;
        name: string;
        address: any;
        chainIds: Array<any>;
        contact: {
          __typename?: "InternalContact";
          createdAt: any;
          contactId: any;
          email: any;
          firstName: string;
          lastName: string;
          orgName?: string | null;
        };
      };
};

export type GetContactQueryVariables = Exact<{
  id: Scalars["ContactId"]["input"];
}>;

export type GetContactQuery = {
  __typename?: "Query";
  contact:
    | {
        __typename: "ExternalContact";
        contactId: any;
        firstName: string;
        lastName: string;
        email: any;
        orgName?: string | null;
        wallets: Array<{
          __typename?: "ExternalWallet";
          address: any;
          name: string;
          walletId: any;
          chainIds: Array<any>;
        }>;
      }
    | {
        __typename: "InternalContact";
        contactId: any;
        firstName: string;
        lastName: string;
        email: any;
        orgName?: string | null;
        wallets: Array<{
          __typename?: "InternalWallet";
          address: any;
          name: string;
          walletId: any;
          chainIds: Array<any>;
        }>;
      };
};

export type GetWalletQueryVariables = Exact<{
  id: Scalars["WalletId"]["input"];
}>;

export type GetWalletQuery = {
  __typename?: "Query";
  wallet:
    | {
        __typename?: "ExternalWallet";
        walletId: any;
        name: string;
        address: any;
        chainIds: Array<any>;
        contact: {
          __typename?: "ExternalContact";
          contactId: any;
          firstName: string;
          lastName: string;
        };
      }
    | {
        __typename?: "InternalWallet";
        walletId: any;
        name: string;
        address: any;
        chainIds: Array<any>;
        contact: {
          __typename?: "InternalContact";
          contactId: any;
          firstName: string;
          lastName: string;
        };
      };
};

export type GetOrgContactsQueryVariables = Exact<{
  organizationId: Scalars["OrganizationId"]["input"];
}>;

export type GetOrgContactsQuery = {
  __typename?: "Query";
  contacts: Array<
    | {
        __typename: "ExternalContact";
        contactId: any;
        firstName: string;
        lastName: string;
        email: any;
        orgName?: string | null;
      }
    | {
        __typename: "InternalContact";
        contactId: any;
        firstName: string;
        lastName: string;
        email: any;
        orgName?: string | null;
      }
  >;
};

export type WalletGroupsQueryVariables = Exact<{
  organizationId: Scalars["OrganizationId"]["input"];
}>;

export type WalletGroupsQuery = {
  __typename?: "Query";
  getWalletGroups: Array<{
    __typename?: "WalletGroup";
    id: any;
    name: string;
    wallets: Array<
      | {
          __typename?: "ExternalWallet";
          walletId: any;
          address: any;
          name: string;
          createdAt: any;
          chainIds: Array<any>;
          contact: {
            __typename: "ExternalContact";
            contactId: any;
            firstName: string;
            lastName: string;
            email: any;
          };
        }
      | {
          __typename?: "InternalWallet";
          walletId: any;
          address: any;
          name: string;
          createdAt: any;
          chainIds: Array<any>;
          contact: {
            __typename: "InternalContact";
            contactId: any;
            firstName: string;
            lastName: string;
            email: any;
          };
        }
    >;
  }>;
};

export type OrganizationWalletsQueryVariables = Exact<{
  orgId: Scalars["OrganizationId"]["input"];
  addressInput?: InputMaybe<
    Array<Scalars["Address"]["input"]> | Scalars["Address"]["input"]
  >;
}>;

export type OrganizationWalletsQuery = {
  __typename?: "Query";
  organization: {
    __typename?: "Organization";
    id: any;
    wallets?: Array<
      | {
          __typename: "ExternalWallet";
          createdAt: any;
          walletId: any;
          name: string;
          address: any;
          chainIds: Array<any>;
          contact: {
            __typename?: "ExternalContact";
            contactId: any;
            createdAt: any;
            email: any;
            firstName: string;
            lastName: string;
            orgName?: string | null;
          };
        }
      | {
          __typename: "InternalWallet";
          createdAt: any;
          walletId: any;
          name: string;
          address: any;
          chainIds: Array<any>;
          contact: {
            __typename?: "InternalContact";
            contactId: any;
            createdAt: any;
            email: any;
            firstName: string;
            lastName: string;
            orgName?: string | null;
          };
        }
      | null
    > | null;
  };
};

export type UpdateGroupAddressesMutationVariables = Exact<{
  input: AddWalletsToGroupInput;
}>;

export type UpdateGroupAddressesMutation = {
  __typename?: "Mutation";
  addWalletsToGroup: any;
};

export type GrantAccessMutationVariables = Exact<{
  input: GrantAccessInput;
}>;

export type GrantAccessMutation = {
  __typename?: "Mutation";
  grantAccess: {
    __typename?: "AccessList";
    email: any;
    firstName: string;
    lastName: string;
  };
};

export type AccessListQueryVariables = Exact<{ [key: string]: never }>;

export type AccessListQuery = {
  __typename?: "Query";
  accessList: Array<{
    __typename?: "AccessList";
    email: any;
    firstName: string;
    lastName: string;
  }>;
};

export type ResendAccessEmailMutationVariables = Exact<{
  email: Scalars["Email"]["input"];
}>;

export type ResendAccessEmailMutation = {
  __typename?: "Mutation";
  resendAccessEmail: {
    __typename?: "AccessList";
    email: any;
    firstName: string;
    lastName: string;
  };
};

export type AuthUserQueryVariables = Exact<{ [key: string]: never }>;

export type AuthUserQuery = {
  __typename?: "Query";
  user?: { __typename?: "User"; id: any } | null;
};

export type GetPriceByReservesQueryVariables = Exact<{
  token0: Scalars["Address"]["input"];
  token1: Scalars["Address"]["input"];
  chainId: Scalars["ChainId"]["input"];
  mode?: InputMaybe<Scalars["String"]["input"]>;
}>;

export type GetPriceByReservesQuery = {
  __typename?: "Query";
  getPriceByReserves: string;
};

export type SendSomeCoinMutationVariables = Exact<{
  token: Scalars["Address"]["input"];
  receiver: Scalars["Address"]["input"];
  chainId: Scalars["ChainId"]["input"];
  mode?: InputMaybe<Scalars["String"]["input"]>;
  rawAmount: Scalars["String"]["input"];
}>;

export type SendSomeCoinMutation = {
  __typename?: "Mutation";
  sendSomeCoin: boolean;
};

export type ProvideLiquidityMutationVariables = Exact<{
  receiver: Scalars["Address"]["input"];
  token0: Scalars["Address"]["input"];
  token1: Scalars["Address"]["input"];
  chainId: Scalars["ChainId"]["input"];
  mode?: InputMaybe<Scalars["String"]["input"]>;
}>;

export type ProvideLiquidityMutation = {
  __typename?: "Mutation";
  delegateProvideLiquidity: boolean;
};

export type ChangePriceMutationVariables = Exact<{
  token0: Scalars["Address"]["input"];
  token1: Scalars["Address"]["input"];
  chainId: Scalars["ChainId"]["input"];
  newPrice: Scalars["Float"]["input"];
  mode?: InputMaybe<Scalars["String"]["input"]>;
}>;

export type ChangePriceMutation = {
  __typename?: "Mutation";
  changePrice: boolean;
};

export type GetAutomationNameQueryVariables = Exact<{
  transactionId: Scalars["TransactionId"]["input"];
}>;

export type GetAutomationNameQuery = {
  __typename?: "Query";
  getAutomationTransaction?: {
    __typename?: "StartAutomationTransaction";
    transactionId: any;
    name?: string | null;
  } | null;
};

export type DebugTxBuilderQueryVariables = Exact<{
  generateInput?: InputMaybe<GenerateTransactionInput>;
  type: AutomationType;
  triggersInput?: InputMaybe<Scalars["String"]["input"]>;
  chainId: Scalars["ChainId"]["input"];
}>;

export type DebugTxBuilderQuery = {
  __typename?: "Query";
  debugTransactionBuilder: {
    __typename?: "DebugData";
    triggered?: boolean | null;
    generatedTx?: {
      __typename?: "TransactionData";
      to: any;
      value: any;
      data: string;
      operation: any;
    } | null;
  };
};

export type InsertSafeIntentDocMutationVariables = Exact<{
  input: ProposeSafeIntentInput;
}>;

export type InsertSafeIntentDocMutation = {
  __typename?: "Mutation";
  proposeSafeIntent?: string | null;
};

export type InsertSafeIntentGroupDocMutationVariables = Exact<{
  input: ProposeSafeIntentGroupInput;
}>;

export type InsertSafeIntentGroupDocMutation = {
  __typename?: "Mutation";
  proposeSafeIntentGroup?: string | null;
};

export type SignSafeIntentDocMutationVariables = Exact<{
  input: SignSafeIntentInput;
}>;

export type SignSafeIntentDocMutation = {
  __typename?: "Mutation";
  signSafeIntent: boolean;
};

export type GetExecutionQueryVariables = Exact<{
  txHash: Scalars["String"]["input"];
  safeAddress: Scalars["Address"]["input"];
  chainId: Scalars["ChainId"]["input"];
}>;

export type GetExecutionQuery = {
  __typename?: "Query";
  getAutomationExecutionDetails: {
    __typename: "AutomationExecutionDetailsRes";
    gasFee: string;
    blockTimestamp?: number | null;
    incomingTransfers?: Array<{
      __typename?: "ExecutionDetailsTransfer";
      from: any;
      to: any;
      value: string;
      tokenAddress: string;
    }> | null;
    outgoingTransfers?: Array<{
      __typename?: "ExecutionDetailsTransfer";
      from: any;
      to: any;
      value: string;
      tokenAddress: string;
    }> | null;
    removePositionStats?: {
      __typename?: "RemovePositionStats";
      totalLiquidityBefore: string;
      removedLiquidity: string;
      receivedTokens: Array<{
        __typename?: "TokenDetails";
        tokenAddress: any;
        amount: string;
        symbol?: string | null;
        decimals?: number | null;
      }>;
    } | null;
    feeDetails?: {
      __typename?: "FeeDetails";
      slippage?: string | null;
      gelatoFee?: string | null;
    } | null;
  };
};

export type GetIntentCompletedQueryVariables = Exact<{
  safeIntentHash: Scalars["String"]["input"];
  chainId: Scalars["ChainId"]["input"];
}>;

export type GetIntentCompletedQuery = {
  __typename?: "Query";
  getIntentCompletedDetails?: {
    __typename?: "IntentCompletedDetails";
    initialRemovalStats?: {
      __typename: "AutomationExecutionDetailsRes";
      gasFee: string;
      blockTimestamp?: number | null;
      incomingTransfers?: Array<{
        __typename?: "ExecutionDetailsTransfer";
        from: any;
        to: any;
        value: string;
        tokenAddress: string;
      }> | null;
      outgoingTransfers?: Array<{
        __typename?: "ExecutionDetailsTransfer";
        from: any;
        to: any;
        value: string;
        tokenAddress: string;
      }> | null;
      removePositionStats?: {
        __typename?: "RemovePositionStats";
        totalLiquidityBefore: string;
        removedLiquidity: string;
        receivedTokens: Array<{
          __typename?: "TokenDetails";
          tokenAddress: any;
          amount: string;
          symbol?: string | null;
          decimals?: number | null;
        }>;
      } | null;
      feeDetails?: {
        __typename?: "FeeDetails";
        slippage?: string | null;
        gelatoFee?: string | null;
      } | null;
    } | null;
    twapExecutionStats?: Array<{
      __typename: "AutomationExecutionDetailsRes";
      gasFee: string;
      blockTimestamp?: number | null;
      incomingTransfers?: Array<{
        __typename?: "ExecutionDetailsTransfer";
        from: any;
        to: any;
        value: string;
        tokenAddress: string;
      }> | null;
      outgoingTransfers?: Array<{
        __typename?: "ExecutionDetailsTransfer";
        from: any;
        to: any;
        value: string;
        tokenAddress: string;
      }> | null;
      removePositionStats?: {
        __typename?: "RemovePositionStats";
        totalLiquidityBefore: string;
        removedLiquidity: string;
        receivedTokens: Array<{
          __typename?: "TokenDetails";
          tokenAddress: any;
          amount: string;
          symbol?: string | null;
          decimals?: number | null;
        }>;
      } | null;
      feeDetails?: {
        __typename?: "FeeDetails";
        slippage?: string | null;
        gelatoFee?: string | null;
      } | null;
    }> | null;
  } | null;
};

export type FunctionAccessFragmentFragment = {
  __typename?: "FunctionAccess";
  sig: string;
  valueLimit: any;
};

export type AllowlistPolicyFragmentFragment = {
  __typename?: "AllowlistPolicy";
  target: any;
  policyHash: string;
  functionAccesses: Array<{
    __typename?: "FunctionAccess";
    sig: string;
    valueLimit: any;
  }>;
};

export type SpendingLimitFragmentFragment = {
  __typename?: "TransferControls";
  tokenAddress: any;
  destinations: Array<any>;
  spendingLimits: Array<{
    __typename?: "SpendingLimit";
    valueLimit: any;
    timePeriod: TimePeriod;
    approvals: any;
  }>;
};

export type SwapLimitFragmentFragment = {
  __typename?: "SwapLimit";
  inputTokenAmount: any;
  outputToken: any;
  timePeriod: TimePeriod;
};

export type SwapPolicyFragmentFragment = {
  __typename?: "SwapPolicy";
  inputToken: any;
  swapLimits: Array<{
    __typename?: "SwapLimit";
    inputTokenAmount: any;
    outputToken: any;
    timePeriod: TimePeriod;
  }>;
};

export type SetContractAccessFragmentFragment = {
  __typename: "SetContractAccess";
  groupId: string;
  target: any;
  allowed: boolean;
};

export type SetAccessListFragmentFragment = {
  __typename: "SetAccessList";
  groupId: string;
  target: any;
  functionAccesses: Array<{
    __typename?: "FunctionAccess";
    sig: string;
    valueLimit: any;
  }>;
};

export type AddSwapLimitsFragmentFragment = {
  __typename: "AddSwapLimits";
  groupId: string;
  inputToken: any;
  limits: Array<{
    __typename?: "SwapLimit";
    inputTokenAmount: any;
    outputToken: any;
    timePeriod: TimePeriod;
  }>;
};

export type CompactSafeFieldsFragment = {
  __typename: "Safe";
  safeId: any;
  organizationId: any;
  name: string;
  safeAddress: any;
  ownerAddresses: Array<string>;
  approvalThreshold: number;
  currentNonce: number;
  recommendedNonce: number;
  chainId: any;
  state: SafeState;
};

export type BalanceFragmentFragment = {
  __typename?: "Balance";
  assetBalance: string;
  asset: {
    __typename?: "Asset";
    symbol: string;
    name: string;
    decimals: number;
    contractAddress: any;
    priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
  };
};

export type PolicyFragmentFragment = {
  __typename?: "PolicyRules";
  groupId: string;
  delegates: Array<any>;
  transferControls: Array<{
    __typename?: "TransferControls";
    tokenAddress: any;
    destinations: Array<any>;
    spendingLimits: Array<{
      __typename?: "SpendingLimit";
      valueLimit: any;
      timePeriod: TimePeriod;
      approvals: any;
    }>;
  }>;
  allowlistPolicies: Array<{
    __typename?: "AllowlistPolicy";
    target: any;
    policyHash: string;
    functionAccesses: Array<{
      __typename?: "FunctionAccess";
      sig: string;
      valueLimit: any;
    }>;
  }>;
  swapPolicies: Array<{
    __typename?: "SwapPolicy";
    inputToken: any;
    swapLimits: Array<{
      __typename?: "SwapLimit";
      inputTokenAmount: any;
      outputToken: any;
      timePeriod: TimePeriod;
    }>;
  }>;
};

export type OwnerSwapDetailsFragment = {
  __typename?: "OwnerSwap";
  swap: {
    __typename?: "SwapData";
    sellToken: any;
    buyToken: any;
    sellAmount: any;
    buyAmount?: any | null;
    recipient: any;
    type: SwapType;
  };
};

export type DelegateSwapDetailsFragment = {
  __typename?: "DelegateSwap";
  swap: {
    __typename?: "SwapData";
    sellToken: any;
    buyToken: any;
    sellAmount: any;
    buyAmount?: any | null;
    recipient: any;
    type: SwapType;
  };
};

export type AutomationExecutionDetailsFragment = {
  __typename: "AutomationExecutionDetailsRes";
  gasFee: string;
  blockTimestamp?: number | null;
  incomingTransfers?: Array<{
    __typename?: "ExecutionDetailsTransfer";
    from: any;
    to: any;
    value: string;
    tokenAddress: string;
  }> | null;
  outgoingTransfers?: Array<{
    __typename?: "ExecutionDetailsTransfer";
    from: any;
    to: any;
    value: string;
    tokenAddress: string;
  }> | null;
  removePositionStats?: {
    __typename?: "RemovePositionStats";
    totalLiquidityBefore: string;
    removedLiquidity: string;
    receivedTokens: Array<{
      __typename?: "TokenDetails";
      tokenAddress: any;
      amount: string;
      symbol?: string | null;
      decimals?: number | null;
    }>;
  } | null;
  feeDetails?: {
    __typename?: "FeeDetails";
    slippage?: string | null;
    gelatoFee?: string | null;
  } | null;
};

export type FullSafeIntentFragment = {
  __typename: "SafeIntent";
  id: string;
  isForPlayground: boolean;
  signaturesRequired: number;
  transactionStatus: TransactionStatus;
  safeIntent: string;
  name?: string | null;
  safeIntentHash: string;
  actionStatus: SafeIntentStatus;
  createdAt: any;
  safe: {
    __typename: "Safe";
    safeId: any;
    organizationId: any;
    name: string;
    safeAddress: any;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: any;
    state: SafeState;
  };
  signatures: Array<{
    __typename?: "SafeIntentSignature";
    walletId: string;
    createdAt?: any | null;
    walletName?: string | null;
    walletAddress: any;
    userId?: any | null;
  }>;
  createdBy: {
    __typename?: "User";
    id: any;
    firstName: string;
    lastName: string;
  };
};

export type WalletConnectDetailsFragment = {
  __typename: "WalletConnectTransaction";
  pairingTopic: string;
  topic: string;
  eventId?: string | null;
  sourceName: string;
  createdAt: any;
  status: TransactionStatus;
  transactionId: any;
  createdBy: {
    __typename?: "User";
    id: any;
    firstName: string;
    lastName: string;
    email: any;
  };
  confirmationDetails: {
    __typename?: "TransactionConfirmationDetails";
    confirmationsRequired: number;
    callerOwners: Array<any>;
    confirmations: Array<{
      __typename?: "Confirmation";
      signature: string;
      signerClassification: SignerClassification;
      createdAt: any;
      wallet:
        | {
            __typename: "ExternalWallet";
            createdAt: any;
            walletId: any;
            address: any;
            name: string;
            contact: {
              __typename: "ExternalContact";
              contactId: any;
              firstName: string;
              lastName: string;
              orgName?: string | null;
              orgAddress?: string | null;
            };
          }
        | {
            __typename: "InternalWallet";
            createdAt: any;
            walletId: any;
            address: any;
            name: string;
            contact: {
              __typename: "InternalContact";
              contactId: any;
              firstName: string;
              lastName: string;
              createdAt: any;
            };
          };
    }>;
  };
  executionDetails?: {
    __typename?: "TransactionExecutionDetails";
    executedAt: any;
    transactionHash: string;
  } | null;
  safe: {
    __typename: "Safe";
    safeId: any;
    organizationId: any;
    name: string;
    safeAddress: any;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: any;
    state: SafeState;
    balances: Array<{
      __typename?: "Balance";
      assetBalance: string;
      asset: {
        __typename?: "Asset";
        symbol: string;
        name: string;
        decimals: number;
        contractAddress: any;
        priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
      };
    }>;
  };
  txData: {
    __typename?: "TransactionData";
    to: any;
    value: any;
    data: string;
    operation: any;
  };
};

export type ConfirmationDetailsFragment = {
  __typename?: "TransactionConfirmationDetails";
  confirmationsRequired: number;
  callerOwners: Array<any>;
  confirmations: Array<{
    __typename?: "Confirmation";
    signature: string;
    signerClassification: SignerClassification;
    createdAt: any;
    wallet:
      | {
          __typename: "ExternalWallet";
          createdAt: any;
          walletId: any;
          address: any;
          name: string;
          contact: {
            __typename: "ExternalContact";
            contactId: any;
            firstName: string;
            lastName: string;
            orgName?: string | null;
            orgAddress?: string | null;
          };
        }
      | {
          __typename: "InternalWallet";
          createdAt: any;
          walletId: any;
          address: any;
          name: string;
          contact: {
            __typename: "InternalContact";
            contactId: any;
            firstName: string;
            lastName: string;
            createdAt: any;
          };
        };
  }>;
};

export type OrgAutomationTransactionsQueryVariables = Exact<{
  input: TransactionsInput;
}>;

export type OrgAutomationTransactionsQuery = {
  __typename: "Query";
  transactions: Array<
    | { __typename?: "DelegateBatchTransaction" }
    | { __typename?: "DelegateSmartContractTransaction" }
    | { __typename?: "DelegateSwap" }
    | { __typename?: "DelegateTransfer" }
    | { __typename?: "OwnerBatchTransaction" }
    | { __typename?: "OwnerSmartContractTransaction" }
    | { __typename?: "OwnerSwap" }
    | { __typename: "OwnerTransfer"; transactionId: any }
    | { __typename: "RejectTransaction"; transactionId: any }
    | { __typename?: "SafeOwnershipUpdateTransaction" }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: any;
        taskId?: any | null;
        name?: string | null;
        safeInfo: {
          __typename?: "Safe";
          safeId: any;
          safeAddress: any;
          chainId: any;
        };
      }
    | { __typename?: "UpdatePolicyTransaction" }
    | { __typename?: "WalletConnectTransaction" }
  >;
};

export type GetTemplatesQueryVariables = Exact<{
  organizationId: Scalars["OrganizationId"]["input"];
}>;

export type GetTemplatesQuery = {
  __typename?: "Query";
  templates: Array<{
    __typename?: "Template";
    id: any;
    chainId: any;
    to: any;
    value: string;
    data: string;
    operation: any;
    organizationId: any;
    name: string;
    createdAt: any;
    createdBy: {
      __typename?: "User";
      id: any;
      firstName: string;
      lastName: string;
      email: any;
    };
  }>;
};

export type PriceQuoteQueryVariables = Exact<{
  symbol: Scalars["String"]["input"];
}>;

export type PriceQuoteQuery = {
  __typename?: "Query";
  getPriceQuote: {
    __typename?: "PriceQuote";
    price: number;
    priceChange1H: number;
    priceChange24H: number;
    priceChange7D: number;
    priceChange30D: number;
    currency: string;
    updatedAt: any;
  };
};

export type TemplateFieldsFragment = {
  __typename?: "Template";
  id: any;
  chainId: any;
  to: any;
  value: string;
  data: string;
  operation: any;
  organizationId: any;
  name: string;
  createdAt: any;
  createdBy: {
    __typename?: "User";
    id: any;
    firstName: string;
    lastName: string;
    email: any;
  };
};

export type GetTemplateQueryVariables = Exact<{
  input: GetTemplateInput;
}>;

export type GetTemplateQuery = {
  __typename?: "Query";
  template: {
    __typename?: "Template";
    id: any;
    chainId: any;
    to: any;
    value: string;
    data: string;
    operation: any;
    organizationId: any;
    name: string;
    createdAt: any;
    createdBy: {
      __typename?: "User";
      id: any;
      firstName: string;
      lastName: string;
      email: any;
    };
  };
};

export type UserOrganizationsQueryVariables = Exact<{ [key: string]: never }>;

export type UserOrganizationsQuery = {
  __typename?: "Query";
  userOrganizations: Array<{ __typename?: "Organization"; id: any }>;
};

export type GetAutomationQueryVariables = Exact<{
  automationManagerAddress: Scalars["Address"]["input"];
  safeAddress: Scalars["Address"]["input"];
  automationNonce: Scalars["BigInt"]["input"];
  chainId: Scalars["ChainId"]["input"];
}>;

export type GetAutomationQuery = {
  __typename?: "Query";
  automation: { __typename?: "SimpleAutomationStruct"; status: any };
};

export type GetGelatoChecksQueryVariables = Exact<{
  taskId: Scalars["TransactionHash"]["input"];
  chainId: Scalars["ChainId"]["input"];
}>;

export type GetGelatoChecksQuery = {
  __typename?: "Query";
  getGelatoChecks: Array<{
    __typename?: "GelatoChecks";
    eventName: GelatoCheckEventName;
    taskId: any;
    canExec: boolean;
    errorMessage?: string | null;
    blockTimestamp: string;
    automationManagerAddress?: any | null;
  }>;
};

export type InitiateSlackAuthMutationVariables = Exact<{
  code: Scalars["String"]["input"];
}>;

export type InitiateSlackAuthMutation = {
  __typename?: "Mutation";
  initiateSlackAuth: Status;
};

export type SendRedirectEmailMutationVariables = Exact<{
  userId: Scalars["String"]["input"];
}>;

export type SendRedirectEmailMutation = {
  __typename?: "Mutation";
  resendEmailVerification: boolean;
};

export type AcceptInvitationMutationVariables = Exact<{
  input: InviteAcceptInput;
}>;

export type AcceptInvitationMutation = {
  __typename?: "Mutation";
  acceptInvite: { __typename?: "User"; id: any; email: any };
};

export type EmailAccessListQueryVariables = Exact<{
  email: Scalars["Email"]["input"];
}>;

export type EmailAccessListQuery = {
  __typename?: "Query";
  emailAccess: {
    __typename?: "AccessList";
    firstName: string;
    lastName: string;
    email: any;
  };
};

export type UserPendingOrgInvitationsQueryVariables = Exact<{
  email: Scalars["Email"]["input"];
}>;

export type UserPendingOrgInvitationsQuery = {
  __typename?: "Query";
  userPendingInvitations: Array<{
    __typename?: "Invitation";
    id: any;
    firstName: string;
    lastName: string;
    email: any;
    status: InvitationStatus;
    expiry: any;
    role: { __typename?: "Role"; name: RoleType };
    organization: { __typename?: "Organization"; name: string; id: any };
    invitedByUser: {
      __typename?: "User";
      email: any;
      firstName: string;
      lastName: string;
    };
  }>;
};

export type CreateOrganizationMutationVariables = Exact<{
  name: Scalars["String"]["input"];
}>;

export type CreateOrganizationMutation = {
  __typename?: "Mutation";
  createOrganization: { __typename?: "Organization"; name: string; id: any };
};

export type RegisterMutationVariables = Exact<{
  input: RegisterUserInput;
}>;

export type RegisterMutation = {
  __typename?: "Mutation";
  register: { __typename?: "User"; firstName: string; id: any };
};

export type InviteUsersMutationVariables = Exact<{
  input: Array<InviteUserInput> | InviteUserInput;
  organizationId: Scalars["OrganizationId"]["input"];
}>;

export type InviteUsersMutation = {
  __typename?: "Mutation";
  inviteUsers: Array<{ __typename?: "Invitation"; email: any }>;
};

export type OrganizationDataQueryVariables = Exact<{
  input: Scalars["OrganizationId"]["input"];
}>;

export type OrganizationDataQuery = {
  __typename?: "Query";
  organization: {
    __typename?: "Organization";
    name: string;
    id: any;
    members?: Array<{
      __typename?: "Member";
      status: MemberStatus;
      user: {
        __typename?: "User";
        id: any;
        email: any;
        firstName: string;
        lastName: string;
      };
      role: {
        __typename?: "Role";
        name: RoleType;
        permissions?: Array<{
          __typename?: "RolePermission";
          permission: RolePermissionType;
        }> | null;
      };
    }> | null;
  };
};

export type PolicyTypesQueryVariables = Exact<{
  input: PolicyTypesInput;
}>;

export type PolicyTypesQuery = {
  __typename?: "Query";
  policyTypes: Array<PolicyType>;
};

export type UpdateSafeMutationVariables = Exact<{
  input: UpdateSafeInput;
}>;

export type UpdateSafeMutation = { __typename?: "Mutation"; updateSafe: any };

export type ImportSafeMutationVariables = Exact<{
  input: ImportSafeInput;
}>;

export type ImportSafeMutation = {
  __typename?: "Mutation";
  importSafe: {
    __typename: "Safe";
    safeId: any;
    organizationId: any;
    name: string;
    safeAddress: any;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: any;
    balances: Array<{
      __typename?: "Balance";
      assetBalance: string;
      asset: {
        __typename?: "Asset";
        symbol: string;
        name: string;
        decimals: number;
        contractAddress: any;
        priceQuote?: {
          __typename?: "PriceQuote";
          price: number;
          priceChange24H: number;
          priceChange1H: number;
        } | null;
      };
    }>;
    policy: Array<{
      __typename?: "PolicyRules";
      groupId: string;
      delegates: Array<any>;
      transferControls: Array<{
        __typename?: "TransferControls";
        tokenAddress: any;
        destinations: Array<any>;
        spendingLimits: Array<{
          __typename?: "SpendingLimit";
          valueLimit: any;
          timePeriod: TimePeriod;
          approvals: any;
        }>;
      }>;
    }>;
  };
};

export type CompactOrganizationSafesCompactQueryVariables = Exact<{
  organizationId: Scalars["OrganizationId"]["input"];
  chainId?: InputMaybe<Scalars["ChainId"]["input"]>;
  includeHidden?: InputMaybe<Scalars["Boolean"]["input"]>;
}>;

export type CompactOrganizationSafesCompactQuery = {
  __typename?: "Query";
  safes: Array<{
    __typename: "Safe";
    safeId: any;
    organizationId: any;
    name: string;
    safeAddress: any;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: any;
    state: SafeState;
  }>;
};

export type OrganizationSafesWithBalancesQueryVariables = Exact<{
  organizationId: Scalars["OrganizationId"]["input"];
  chainId?: InputMaybe<Scalars["ChainId"]["input"]>;
}>;

export type OrganizationSafesWithBalancesQuery = {
  __typename?: "Query";
  safes: Array<{
    __typename: "Safe";
    safeId: any;
    organizationId: any;
    name: string;
    safeAddress: any;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: any;
    state: SafeState;
    balances: Array<{
      __typename?: "Balance";
      assetBalance: string;
      asset: {
        __typename?: "Asset";
        symbol: string;
        name: string;
        decimals: number;
        contractAddress: any;
        priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
      };
    }>;
  }>;
};

export type OrganizationSafesWithDelegatesQueryVariables = Exact<{
  organizationId: Scalars["OrganizationId"]["input"];
  chainId?: InputMaybe<Scalars["ChainId"]["input"]>;
  includeHidden?: InputMaybe<Scalars["Boolean"]["input"]>;
}>;

export type OrganizationSafesWithDelegatesQuery = {
  __typename?: "Query";
  organization: {
    __typename?: "Organization";
    id: any;
    safes?: Array<{
      __typename: "Safe";
      delegateAddresses: Array<string>;
      safeId: any;
      organizationId: any;
      name: string;
      safeAddress: any;
      ownerAddresses: Array<string>;
      approvalThreshold: number;
      currentNonce: number;
      recommendedNonce: number;
      chainId: any;
      state: SafeState;
    }> | null;
  };
};

export type SafeCompactQueryVariables = Exact<{
  input: SafeQueryInput;
}>;

export type SafeCompactQuery = {
  __typename?: "Query";
  safe?: {
    __typename: "Safe";
    safeId: any;
    organizationId: any;
    name: string;
    safeAddress: any;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: any;
    state: SafeState;
  } | null;
};

export type SafeWithBalanceQueryVariables = Exact<{
  input: SafeQueryInput;
}>;

export type SafeWithBalanceQuery = {
  __typename?: "Query";
  safe?: {
    __typename: "Safe";
    safeId: any;
    organizationId: any;
    name: string;
    safeAddress: any;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: any;
    state: SafeState;
    balances: Array<{
      __typename?: "Balance";
      assetBalance: string;
      asset: {
        __typename?: "Asset";
        symbol: string;
        name: string;
        decimals: number;
        contractAddress: any;
        priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
      };
    }>;
  } | null;
};

export type SafeWithBalanceAndPoliciesQueryVariables = Exact<{
  input: SafeQueryInput;
}>;

export type SafeWithBalanceAndPoliciesQuery = {
  __typename?: "Query";
  safe?: {
    __typename: "Safe";
    safeId: any;
    organizationId: any;
    name: string;
    safeAddress: any;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: any;
    state: SafeState;
    policy: Array<{
      __typename?: "PolicyRules";
      groupId: string;
      delegates: Array<any>;
      transferControls: Array<{
        __typename?: "TransferControls";
        tokenAddress: any;
        destinations: Array<any>;
        spendingLimits: Array<{
          __typename?: "SpendingLimit";
          valueLimit: any;
          timePeriod: TimePeriod;
          approvals: any;
        }>;
      }>;
      allowlistPolicies: Array<{
        __typename?: "AllowlistPolicy";
        target: any;
        policyHash: string;
        functionAccesses: Array<{
          __typename?: "FunctionAccess";
          sig: string;
          valueLimit: any;
        }>;
      }>;
      swapPolicies: Array<{
        __typename?: "SwapPolicy";
        inputToken: any;
        swapLimits: Array<{
          __typename?: "SwapLimit";
          inputTokenAmount: any;
          outputToken: any;
          timePeriod: TimePeriod;
        }>;
      }>;
    }>;
    balances: Array<{
      __typename?: "Balance";
      assetBalance: string;
      asset: {
        __typename?: "Asset";
        symbol: string;
        name: string;
        decimals: number;
        contractAddress: any;
        priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
      };
    }>;
  } | null;
};

export type SafeWithDelegatesQueryVariables = Exact<{
  input: SafeQueryInput;
}>;

export type SafeWithDelegatesQuery = {
  __typename?: "Query";
  safe?: {
    __typename: "Safe";
    delegateAddresses: Array<string>;
    safeId: any;
    organizationId: any;
    name: string;
    safeAddress: any;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: any;
    state: SafeState;
  } | null;
};

export type SafeWithPoliciesQueryVariables = Exact<{
  input: SafeQueryInput;
}>;

export type SafeWithPoliciesQuery = {
  __typename?: "Query";
  safe?: {
    __typename: "Safe";
    safeId: any;
    organizationId: any;
    name: string;
    safeAddress: any;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: any;
    state: SafeState;
    policy: Array<{
      __typename?: "PolicyRules";
      groupId: string;
      delegates: Array<any>;
      transferControls: Array<{
        __typename?: "TransferControls";
        tokenAddress: any;
        destinations: Array<any>;
        spendingLimits: Array<{
          __typename?: "SpendingLimit";
          valueLimit: any;
          timePeriod: TimePeriod;
          approvals: any;
        }>;
      }>;
      allowlistPolicies: Array<{
        __typename?: "AllowlistPolicy";
        target: any;
        policyHash: string;
        functionAccesses: Array<{
          __typename?: "FunctionAccess";
          sig: string;
          valueLimit: any;
        }>;
      }>;
      swapPolicies: Array<{
        __typename?: "SwapPolicy";
        inputToken: any;
        swapLimits: Array<{
          __typename?: "SwapLimit";
          inputTokenAmount: any;
          outputToken: any;
          timePeriod: TimePeriod;
        }>;
      }>;
    }>;
  } | null;
};

export type UpdateOrgMutationVariables = Exact<{
  input: UpdateOrganizationInput;
}>;

export type UpdateOrgMutation = {
  __typename?: "Mutation";
  updateOrganization: any;
};

export type VerifySlackAuthQueryVariables = Exact<{
  userId: Scalars["UserId"]["input"];
}>;

export type VerifySlackAuthQuery = {
  __typename?: "Query";
  verifySlackAuth: Status;
};

export type UpdateUserMutationVariables = Exact<{
  input: UpdateUserInput;
}>;

export type UpdateUserMutation = {
  __typename?: "Mutation";
  updateUser: { __typename?: "User"; id: any };
};

export type GetApiKeysQueryVariables = Exact<{ [key: string]: never }>;

export type GetApiKeysQuery = {
  __typename?: "Query";
  apiKeys: Array<{
    __typename?: "ApiKey";
    id: any;
    name: string;
    key: string;
    lastUsed?: any | null;
    createdAt: any;
  }>;
};

export type CreateApiKeyMutationVariables = Exact<{
  input: CreateApiKeyInput;
}>;

export type CreateApiKeyMutation = {
  __typename?: "Mutation";
  createApiKey: {
    __typename?: "ApiKey";
    id: any;
    name: string;
    key: string;
    createdAt: any;
  };
};

export type UpdateApiKeyMutationVariables = Exact<{
  input: UpdateApiKeyInput;
}>;

export type UpdateApiKeyMutation = {
  __typename?: "Mutation";
  updateApiKey: { __typename?: "ApiKey"; id: any; name: string };
};

export type DeleteApiKeyMutationVariables = Exact<{
  id: Scalars["ApiKeyId"]["input"];
}>;

export type DeleteApiKeyMutation = {
  __typename?: "Mutation";
  deleteApiKey: { __typename?: "ApiKey"; id: any };
};

export type InviteNewMemberMutationVariables = Exact<{
  input: Array<InviteUserInput> | InviteUserInput;
  organizationId: Scalars["OrganizationId"]["input"];
}>;

export type InviteNewMemberMutation = {
  __typename?: "Mutation";
  inviteUsers: Array<{ __typename?: "Invitation"; email: any }>;
};

export type PendingEmailInvitationsQueryVariables = Exact<{
  orgId: Scalars["OrganizationId"]["input"];
}>;

export type PendingEmailInvitationsQuery = {
  __typename?: "Query";
  pendingInvitations: {
    __typename?: "PendingInvitationsResponse";
    invitations: Array<{ __typename?: "Invitation"; email: any }>;
  };
};

export type InvitationByIdQueryVariables = Exact<{
  id: Scalars["InvitationId"]["input"];
}>;

export type InvitationByIdQuery = {
  __typename?: "Query";
  invitation: {
    __typename?: "Invitation";
    firstName: string;
    lastName: string;
    email: any;
    status: InvitationStatus;
    role: { __typename?: "Role"; name: RoleType };
  };
};

export type DeleteInviteMutationVariables = Exact<{
  id: Scalars["InvitationId"]["input"];
}>;

export type DeleteInviteMutation = {
  __typename?: "Mutation";
  deleteInvite: any;
};

export type ResendInviteMutationVariables = Exact<{
  id: Scalars["InvitationId"]["input"];
}>;

export type ResendInviteMutation = {
  __typename?: "Mutation";
  resendInvite: any;
};

export type DeactivateMemberMutationVariables = Exact<{
  input: UpdateMemberStatusInput;
}>;

export type DeactivateMemberMutation = {
  __typename?: "Mutation";
  deactivateMember: any;
};

export type ActivateMemberMutationVariables = Exact<{
  input: UpdateMemberStatusInput;
}>;

export type ActivateMemberMutation = {
  __typename?: "Mutation";
  activateMember: any;
};

export type UpdateMemberRoleMutationVariables = Exact<{
  input: UpdateMemberRoleInput;
}>;

export type UpdateMemberRoleMutation = {
  __typename?: "Mutation";
  updateMemberRole: any;
};

export type PendingInvitationsQueryQueryVariables = Exact<{
  orgId: Scalars["OrganizationId"]["input"];
}>;

export type PendingInvitationsQueryQuery = {
  __typename?: "Query";
  pendingInvitations: {
    __typename?: "PendingInvitationsResponse";
    invitations: Array<{
      __typename?: "Invitation";
      id: any;
      email: any;
      firstName: string;
      lastName: string;
      status: InvitationStatus;
      role: { __typename?: "Role"; name: RoleType };
    }>;
  };
};

export type MemberQueryVariables = Exact<{
  organizationId: Scalars["OrganizationId"]["input"];
  userId: Scalars["UserId"]["input"];
}>;

export type MemberQuery = {
  __typename?: "Query";
  member: {
    __typename?: "Member";
    joinedAt: any;
    status: MemberStatus;
    role: { __typename?: "Role"; name: RoleType };
    user: {
      __typename?: "User";
      id: any;
      firstName: string;
      lastName: string;
      email: any;
    };
  };
};

export type SafeTransactionsQueryVariables = Exact<{
  organizationId: Scalars["OrganizationId"]["input"];
  safeId?: InputMaybe<Scalars["SafeId"]["input"]>;
  transactionIds?: InputMaybe<
    Array<Scalars["TransactionId"]["input"]> | Scalars["TransactionId"]["input"]
  >;
}>;

export type SafeTransactionsQuery = {
  __typename?: "Query";
  transactions: Array<
    | {
        __typename: "DelegateBatchTransaction";
        transactionId: any;
        transactionIndex: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any; address: any }
              | { __typename?: "InternalWallet"; walletId: any; address: any };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "DelegateSmartContractTransaction";
        transactionId: any;
        transactionIndex: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any; address: any }
              | { __typename?: "InternalWallet"; walletId: any; address: any };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "DelegateSwap";
        transactionId: any;
        transactionIndex: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any; address: any }
              | { __typename?: "InternalWallet"; walletId: any; address: any };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "DelegateTransfer";
        transactionId: any;
        transactionIndex: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any; address: any }
              | { __typename?: "InternalWallet"; walletId: any; address: any };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "OwnerBatchTransaction";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any; address: any }
              | { __typename?: "InternalWallet"; walletId: any; address: any };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "OwnerSmartContractTransaction";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any; address: any }
              | { __typename?: "InternalWallet"; walletId: any; address: any };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "OwnerSwap";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any; address: any }
              | { __typename?: "InternalWallet"; walletId: any; address: any };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "OwnerTransfer";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any; address: any }
              | { __typename?: "InternalWallet"; walletId: any; address: any };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "RejectTransaction";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any; address: any }
              | { __typename?: "InternalWallet"; walletId: any; address: any };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "SafeOwnershipUpdateTransaction";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any; address: any }
              | { __typename?: "InternalWallet"; walletId: any; address: any };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        type?: AutomationTxType | null;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any; address: any }
              | { __typename?: "InternalWallet"; walletId: any; address: any };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "UpdatePolicyTransaction";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any; address: any }
              | { __typename?: "InternalWallet"; walletId: any; address: any };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "WalletConnectTransaction";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any; address: any }
              | { __typename?: "InternalWallet"; walletId: any; address: any };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
      }
  >;
};

export type ZeroExSwapPriceQueryVariables = Exact<{
  input: ZeroExSwapPriceInput;
}>;

export type ZeroExSwapPriceQuery = {
  __typename?: "Query";
  getZeroExSwapPrice:
    | {
        __typename: "ErrorResponse";
        error: {
          __typename?: "Error";
          code: number;
          reason: string;
          description?: string | null;
        };
      }
    | { __typename: "ZeroExSwapPrice"; buyAmount: any; sellAmount: any };
};

export type AddSecretsToTaskIdMutationMutationVariables = Exact<{
  input: AddSecretsToTaskIdInput;
}>;

export type AddSecretsToTaskIdMutationMutation = {
  __typename?: "Mutation";
  addSecretsToTaskIdMutation: boolean;
};

export type AutomationTransactionQueryVariables = Exact<{
  taskId: Scalars["String"]["input"];
  type: AutomationTxType;
}>;

export type AutomationTransactionQuery = {
  __typename?: "Query";
  getAutomationTransaction?: {
    __typename?: "StartAutomationTransaction";
    transactionId: any;
  } | null;
};

export type CreateCustomAbiMutationVariables = Exact<{
  input: CreateCustomAbiInput;
}>;

export type CreateCustomAbiMutation = {
  __typename?: "Mutation";
  createCustomAbi: { __typename?: "CustomAbi"; contractAddress: any };
};

export type CreateTemplateMutationVariables = Exact<{
  input: CreateTemplateInput;
}>;

export type CreateTemplateMutation = {
  __typename?: "Mutation";
  createTemplate: { __typename?: "Template"; id: any };
};

export type SmartContractsAbisQueryVariables = Exact<{
  chainId: Scalars["ChainId"]["input"];
  organizationId: Scalars["OrganizationId"]["input"];
}>;

export type SmartContractsAbisQuery = {
  __typename?: "Query";
  customAbis: Array<{
    __typename?: "CustomAbi";
    id?: any | null;
    abi: string;
    chainId: any;
    contractAddress: any;
    name: string;
  }>;
};

export type GenerateTransactionFromArgsQueryVariables = Exact<{
  input: GenerateTransactionInput;
}>;

export type GenerateTransactionFromArgsQuery = {
  __typename?: "Query";
  generateTransactionFromArgs: {
    __typename?: "TransactionData";
    to: any;
    value: any;
    data: string;
    operation: any;
  };
};

export type RecommendedPolicyDelegateBatchQueryVariables = Exact<{
  input: RecommendedDelegateBatchInput;
}>;

export type RecommendedPolicyDelegateBatchQuery = {
  __typename?: "Query";
  recommendedPolicyDelegateBatch: {
    __typename?: "RecommendedPolicyDelegateRules";
    nextTransactionIndex: any;
    approvalThreshold: any;
    policyRules: { __typename?: "PolicyRules"; groupId: string };
  };
};

export type RecommendedPolicyDelegateSmartContractTransactionQueryVariables =
  Exact<{
    input: RecommendedDelegateSmartContractTxInput;
  }>;

export type RecommendedPolicyDelegateSmartContractTransactionQuery = {
  __typename?: "Query";
  recommendedPolicyDelegateSmartContractTransaction: {
    __typename?: "RecommendedPolicyDelegateRules";
    nextTransactionIndex: any;
    approvalThreshold: any;
    policyRules: {
      __typename?: "PolicyRules";
      groupId: string;
      allowlistPolicies: Array<{
        __typename?: "AllowlistPolicy";
        policyHash: string;
        functionAccesses: Array<{ __typename?: "FunctionAccess"; sig: string }>;
      }>;
    };
  };
};

export type RecommendedPolicyDelegateSwapQueryVariables = Exact<{
  input: RecommendedDelegateSwapInput;
}>;

export type RecommendedPolicyDelegateSwapQuery = {
  __typename?: "Query";
  recommendedPolicyDelegateSwap: {
    __typename?: "RecommendedPolicyDelegateRules";
    nextTransactionIndex: any;
    approvalThreshold: any;
    policyRules: { __typename?: "PolicyRules"; groupId: string };
  };
};

export type RecommendedPolicyDelegateTransferQueryVariables = Exact<{
  input: CreateDelegateTransferInput;
}>;

export type RecommendedPolicyDelegateTransferQuery = {
  __typename?: "Query";
  recommendedPolicyDelegateTransfer: {
    __typename?: "RecommendedPolicyDelegateRules";
    nextTransactionIndex: any;
    approvalThreshold: any;
    policyRules: { __typename?: "PolicyRules"; groupId: string };
  };
};

export type ProposeDelegateTransactionMutationVariables = Exact<{
  input: ProposeDelegateTransactionInput;
}>;

export type ProposeDelegateTransactionMutation = {
  __typename?: "Mutation";
  proposeDelegateTransaction:
    | { __typename?: "DelegateBatchTransaction"; transactionId: any }
    | { __typename?: "DelegateSmartContractTransaction"; transactionId: any }
    | { __typename?: "DelegateSwap"; transactionId: any }
    | { __typename?: "DelegateTransfer"; transactionId: any };
};

export type ProposeOwnerTransactionMutationVariables = Exact<{
  input: ProposeOwnerTransactionInput;
}>;

export type ProposeOwnerTransactionMutation = {
  __typename?: "Mutation";
  proposeOwnerTransaction:
    | { __typename?: "OwnerBatchTransaction"; transactionId: any }
    | { __typename?: "OwnerSmartContractTransaction"; transactionId: any }
    | { __typename?: "OwnerSwap"; transactionId: any }
    | { __typename?: "OwnerTransfer"; transactionId: any }
    | { __typename?: "RejectTransaction"; transactionId: any }
    | { __typename?: "SafeOwnershipUpdateTransaction"; transactionId: any }
    | { __typename?: "StartAutomationTransaction"; transactionId: any }
    | { __typename?: "UpdatePolicyTransaction"; transactionId: any }
    | { __typename?: "WalletConnectTransaction"; transactionId: any };
};

export type ProposeUpdateAutomationTransactionMutationVariables = Exact<{
  input: ProposeUpdateAutomationInput;
}>;

export type ProposeUpdateAutomationTransactionMutation = {
  __typename?: "Mutation";
  proposeUpdateAutomationTransaction: {
    __typename?: "TransactionIdResponse";
    transactionId: any;
  };
};

export type RejectAutomationTemplateProposalMutationVariables = Exact<{
  input: RejectAutomationTemplateProposalInput;
}>;

export type RejectAutomationTemplateProposalMutation = {
  __typename?: "Mutation";
  rejectAutomationTemplateProposal: boolean;
};

export type RejectDelegateTransactionMutationVariables = Exact<{
  transactionId: Scalars["TransactionId"]["input"];
}>;

export type RejectDelegateTransactionMutation = {
  __typename?: "Mutation";
  rejectDelegateTransaction:
    | { __typename?: "DelegateBatchTransaction"; transactionId: any }
    | { __typename?: "DelegateSmartContractTransaction"; transactionId: any }
    | { __typename?: "DelegateSwap"; transactionId: any }
    | { __typename?: "DelegateTransfer"; transactionId: any };
};

export type GetSafeIntentQueryVariables = Exact<{
  id: Scalars["String"]["input"];
}>;

export type GetSafeIntentQuery = {
  __typename?: "Query";
  safeIntent: {
    __typename: "SafeIntent";
    id: string;
    isForPlayground: boolean;
    signaturesRequired: number;
    transactionStatus: TransactionStatus;
    safeIntent: string;
    name?: string | null;
    safeIntentHash: string;
    actionStatus: SafeIntentStatus;
    createdAt: any;
    safe: {
      __typename: "Safe";
      safeId: any;
      organizationId: any;
      name: string;
      safeAddress: any;
      ownerAddresses: Array<string>;
      approvalThreshold: number;
      currentNonce: number;
      recommendedNonce: number;
      chainId: any;
      state: SafeState;
    };
    signatures: Array<{
      __typename?: "SafeIntentSignature";
      walletId: string;
      createdAt?: any | null;
      walletName?: string | null;
      walletAddress: any;
      userId?: any | null;
    }>;
    createdBy: {
      __typename?: "User";
      id: any;
      firstName: string;
      lastName: string;
    };
  };
};

export type GetSafeIntentsQueryVariables = Exact<{
  input: SafeIntentsInput;
}>;

export type GetSafeIntentsQuery = {
  __typename?: "Query";
  safeIntents: Array<{
    __typename: "SafeIntent";
    id: string;
    isForPlayground: boolean;
    signaturesRequired: number;
    transactionStatus: TransactionStatus;
    safeIntent: string;
    name?: string | null;
    safeIntentHash: string;
    actionStatus: SafeIntentStatus;
    createdAt: any;
    safe: {
      __typename: "Safe";
      safeId: any;
      organizationId: any;
      name: string;
      safeAddress: any;
      ownerAddresses: Array<string>;
      approvalThreshold: number;
      currentNonce: number;
      recommendedNonce: number;
      chainId: any;
      state: SafeState;
    };
    signatures: Array<{
      __typename?: "SafeIntentSignature";
      walletId: string;
      createdAt?: any | null;
      walletName?: string | null;
      walletAddress: any;
      userId?: any | null;
    }>;
    createdBy: {
      __typename?: "User";
      id: any;
      firstName: string;
      lastName: string;
    };
  }>;
};

export type GetSafeIntentGroupQueryVariables = Exact<{
  id: Scalars["String"]["input"];
}>;

export type GetSafeIntentGroupQuery = {
  __typename?: "Query";
  safeIntentGroup?: {
    __typename?: "SafeIntentGroup";
    id: string;
    safeIntents: Array<{
      __typename: "SafeIntent";
      id: string;
      isForPlayground: boolean;
      signaturesRequired: number;
      transactionStatus: TransactionStatus;
      safeIntent: string;
      name?: string | null;
      safeIntentHash: string;
      actionStatus: SafeIntentStatus;
      createdAt: any;
      safe: {
        __typename: "Safe";
        safeId: any;
        organizationId: any;
        name: string;
        safeAddress: any;
        ownerAddresses: Array<string>;
        approvalThreshold: number;
        currentNonce: number;
        recommendedNonce: number;
        chainId: any;
        state: SafeState;
      };
      signatures: Array<{
        __typename?: "SafeIntentSignature";
        walletId: string;
        createdAt?: any | null;
        walletName?: string | null;
        walletAddress: any;
        userId?: any | null;
      }>;
      createdBy: {
        __typename?: "User";
        id: any;
        firstName: string;
        lastName: string;
      };
    }>;
  } | null;
};

export type UpdateSafeIntentMutationVariables = Exact<{
  input: UpdateSafeIntentInput;
}>;

export type UpdateSafeIntentMutation = {
  __typename?: "Mutation";
  updateSafeIntent?: string | null;
};

export type GetTransactionConfirmationsQueryVariables = Exact<{
  transactionId: Scalars["TransactionId"]["input"];
}>;

export type GetTransactionConfirmationsQuery = {
  __typename?: "Query";
  transaction:
    | {
        __typename: "DelegateBatchTransaction";
        transactionId: any;
        createdAt: any;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "DelegateSmartContractTransaction";
        transactionId: any;
        createdAt: any;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "DelegateSwap";
        transactionId: any;
        createdAt: any;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "DelegateTransfer";
        transactionId: any;
        createdAt: any;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "OwnerBatchTransaction";
        transactionId: any;
        createdAt: any;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "OwnerSmartContractTransaction";
        transactionId: any;
        createdAt: any;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "OwnerSwap";
        transactionId: any;
        createdAt: any;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "OwnerTransfer";
        transactionId: any;
        createdAt: any;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "RejectTransaction";
        transactionId: any;
        createdAt: any;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "SafeOwnershipUpdateTransaction";
        transactionId: any;
        createdAt: any;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: any;
        createdAt: any;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "UpdatePolicyTransaction";
        transactionId: any;
        createdAt: any;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "WalletConnectTransaction";
        transactionId: any;
        createdAt: any;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      };
};

export type GetTransactionQueryVariables = Exact<{
  transactionId: Scalars["TransactionId"]["input"];
}>;

export type GetTransactionQuery = {
  __typename?: "Query";
  transaction:
    | {
        __typename: "DelegateBatchTransaction";
        transactionId: any;
        transactionIndex: number;
        delegateAddress: any;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<any>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    createdAt: any;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: any;
          organizationId: any;
          name: string;
          safeAddress: any;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: any;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: any;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
      }
    | {
        __typename: "DelegateSmartContractTransaction";
        transactionId: any;
        transactionIndex: number;
        delegateAddress: any;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<any>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    createdAt: any;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: any;
          organizationId: any;
          name: string;
          safeAddress: any;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: any;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: any;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
      }
    | {
        __typename: "DelegateSwap";
        transactionId: any;
        transactionIndex: number;
        delegateAddress: any;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<any>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    createdAt: any;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: any;
          organizationId: any;
          name: string;
          safeAddress: any;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: any;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: any;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
        swap: {
          __typename?: "SwapData";
          sellToken: any;
          buyToken: any;
          sellAmount: any;
          buyAmount?: any | null;
          recipient: any;
          type: SwapType;
        };
      }
    | {
        __typename: "DelegateTransfer";
        transactionId: any;
        transactionIndex: number;
        delegateAddress: any;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        transfer: {
          __typename?: "TransferData";
          amount: any;
          toAddress: any;
          tokenAddress: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<any>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    createdAt: any;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: any;
          organizationId: any;
          name: string;
          safeAddress: any;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: any;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: any;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
      }
    | {
        __typename: "OwnerBatchTransaction";
        transactionId: any;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<any>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    createdAt: any;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: any;
          organizationId: any;
          name: string;
          safeAddress: any;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: any;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: any;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
      }
    | {
        __typename: "OwnerSmartContractTransaction";
        transactionId: any;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<any>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    createdAt: any;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: any;
          organizationId: any;
          name: string;
          safeAddress: any;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: any;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: any;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
      }
    | {
        __typename: "OwnerSwap";
        transactionId: any;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<any>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    createdAt: any;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: any;
          organizationId: any;
          name: string;
          safeAddress: any;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: any;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: any;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
        swap: {
          __typename?: "SwapData";
          sellToken: any;
          buyToken: any;
          sellAmount: any;
          buyAmount?: any | null;
          recipient: any;
          type: SwapType;
        };
      }
    | {
        __typename: "OwnerTransfer";
        transactionId: any;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        transfer: {
          __typename?: "TransferData";
          amount: any;
          toAddress: any;
          tokenAddress: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<any>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    createdAt: any;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: any;
          organizationId: any;
          name: string;
          safeAddress: any;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: any;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: any;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
      }
    | {
        __typename: "RejectTransaction";
        transactionId: any;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<any>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    createdAt: any;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: any;
          organizationId: any;
          name: string;
          safeAddress: any;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: any;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: any;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
      }
    | {
        __typename: "SafeOwnershipUpdateTransaction";
        ownersToAdd?: Array<any> | null;
        ownersToRemove?: Array<any> | null;
        newThreshold?: number | null;
        transactionId: any;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<any>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    createdAt: any;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: any;
          organizationId: any;
          name: string;
          safeAddress: any;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: any;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: any;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
      }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: any;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        type?: AutomationTxType | null;
        taskId?: any | null;
        name?: string | null;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<any>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    createdAt: any;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: any;
          organizationId: any;
          name: string;
          safeAddress: any;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: any;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: any;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
      }
    | {
        __typename: "UpdatePolicyTransaction";
        transactionId: any;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        policyChanges: Array<
          | {
              __typename: "AddDelegatesToGroup";
              delegates: Array<any>;
              groupId: string;
            }
          | {
              __typename: "AddDestinations";
              token: any;
              destinations: Array<any>;
              groupId: string;
            }
          | {
              __typename: "AddGroupPolicyAccess";
              policies: Array<any>;
              groupId: string;
            }
          | { __typename: "AddGroupToSafe"; groupId: string }
          | {
              __typename: "AddSpendingLimits";
              token: any;
              groupId: string;
              limits: Array<{
                __typename?: "SpendingLimit";
                valueLimit: any;
                approvals: any;
                timePeriod: TimePeriod;
              }>;
            }
          | {
              __typename: "AddSwapLimits";
              groupId: string;
              inputToken: any;
              limits: Array<{
                __typename?: "SwapLimit";
                inputTokenAmount: any;
                outputToken: any;
                timePeriod: TimePeriod;
              }>;
            }
          | { __typename: "InitializeEditor"; groupId: string }
          | {
              __typename: "RemoveDelegatesFromGroup";
              delegates: Array<any>;
              groupId: string;
            }
          | {
              __typename: "RemoveDestinations";
              token: any;
              destinations: Array<any>;
              groupId: string;
            }
          | { __typename: "RemoveGroupFromSafe"; groupId: string }
          | {
              __typename: "RemoveGroupPolicyAccess";
              policies: Array<any>;
              groupId: string;
            }
          | {
              __typename: "SetAccessList";
              groupId: string;
              target: any;
              functionAccesses: Array<{
                __typename?: "FunctionAccess";
                sig: string;
                valueLimit: any;
              }>;
            }
          | {
              __typename: "SetContractAccess";
              groupId: string;
              target: any;
              allowed: boolean;
            }
        >;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<any>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    createdAt: any;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: any;
          organizationId: any;
          name: string;
          safeAddress: any;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: any;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: any;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
      }
    | {
        __typename: "WalletConnectTransaction";
        transactionId: any;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        pairingTopic: string;
        topic: string;
        eventId?: string | null;
        sourceName: string;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<any>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  address: any;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    createdAt: any;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: any;
          organizationId: any;
          name: string;
          safeAddress: any;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: any;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: any;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
          createdAt: any;
        };
      };
};

export type GetBuiltTransactionQueryVariables = Exact<{
  id: Scalars["String"]["input"];
}>;

export type GetBuiltTransactionQuery = {
  __typename?: "Query";
  builtTransaction:
    | {
        __typename: "SafeIntent";
        id: string;
        isForPlayground: boolean;
        signaturesRequired: number;
        transactionStatus: TransactionStatus;
        safeIntent: string;
        name?: string | null;
        safeIntentHash: string;
        actionStatus: SafeIntentStatus;
        createdAt: any;
        safe: {
          __typename: "Safe";
          safeId: any;
          organizationId: any;
          name: string;
          safeAddress: any;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: any;
          state: SafeState;
        };
        signatures: Array<{
          __typename?: "SafeIntentSignature";
          walletId: string;
          createdAt?: any | null;
          walletName?: string | null;
          walletAddress: any;
          userId?: any | null;
        }>;
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
        };
      }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: any;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        type?: AutomationTxType | null;
        taskId?: any | null;
        name?: string | null;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: any;
          organizationId: any;
          name: string;
          safeAddress: any;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: any;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: any;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
        };
      };
};

export type GetTransactionsQueryVariables = Exact<{
  input: TransactionsInput;
}>;

export type GetTransactionsQuery = {
  __typename?: "Query";
  transactions: Array<
    | {
        __typename: "DelegateBatchTransaction";
        transactionId: any;
        transactionIndex: number;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<any>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  name: string;
                  address: any;
                  createdAt: any;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  name: string;
                  address: any;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: any;
                    contactId: any;
                    email: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: any;
          name: string;
          safeAddress: any;
          approvalThreshold: number;
          chainId: any;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "DelegateSmartContractTransaction";
        transactionId: any;
        transactionIndex: number;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<any>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  name: string;
                  address: any;
                  createdAt: any;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  name: string;
                  address: any;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: any;
                    contactId: any;
                    email: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: any;
          name: string;
          safeAddress: any;
          approvalThreshold: number;
          chainId: any;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "DelegateSwap";
        transactionId: any;
        transactionIndex: number;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<any>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  name: string;
                  address: any;
                  createdAt: any;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  name: string;
                  address: any;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: any;
                    contactId: any;
                    email: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: any;
          name: string;
          safeAddress: any;
          approvalThreshold: number;
          chainId: any;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
        };
        swap: {
          __typename?: "SwapData";
          sellToken: any;
          buyToken: any;
          sellAmount: any;
          buyAmount?: any | null;
          recipient: any;
          type: SwapType;
        };
      }
    | {
        __typename: "DelegateTransfer";
        transactionId: any;
        transactionIndex: number;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: any;
        transfer: {
          __typename?: "TransferData";
          amount: any;
          toAddress: any;
          tokenAddress: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<any>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  name: string;
                  address: any;
                  createdAt: any;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  name: string;
                  address: any;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: any;
                    contactId: any;
                    email: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: any;
          name: string;
          safeAddress: any;
          approvalThreshold: number;
          chainId: any;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "OwnerBatchTransaction";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<any>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  name: string;
                  address: any;
                  createdAt: any;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  name: string;
                  address: any;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: any;
                    contactId: any;
                    email: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: any;
          name: string;
          safeAddress: any;
          approvalThreshold: number;
          chainId: any;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "OwnerSmartContractTransaction";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<any>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  name: string;
                  address: any;
                  createdAt: any;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  name: string;
                  address: any;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: any;
                    contactId: any;
                    email: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: any;
          name: string;
          safeAddress: any;
          approvalThreshold: number;
          chainId: any;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "OwnerSwap";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<any>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  name: string;
                  address: any;
                  createdAt: any;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  name: string;
                  address: any;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: any;
                    contactId: any;
                    email: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: any;
          name: string;
          safeAddress: any;
          approvalThreshold: number;
          chainId: any;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
        };
        swap: {
          __typename?: "SwapData";
          sellToken: any;
          buyToken: any;
          sellAmount: any;
          buyAmount?: any | null;
          recipient: any;
          type: SwapType;
        };
      }
    | {
        __typename: "OwnerTransfer";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: any;
        transfer: {
          __typename?: "TransferData";
          amount: any;
          toAddress: any;
          tokenAddress: any;
        };
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<any>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  name: string;
                  address: any;
                  createdAt: any;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  name: string;
                  address: any;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: any;
                    contactId: any;
                    email: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: any;
          name: string;
          safeAddress: any;
          approvalThreshold: number;
          chainId: any;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "RejectTransaction";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<any>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  name: string;
                  address: any;
                  createdAt: any;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  name: string;
                  address: any;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: any;
                    contactId: any;
                    email: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: any;
          name: string;
          safeAddress: any;
          approvalThreshold: number;
          chainId: any;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "SafeOwnershipUpdateTransaction";
        ownersToAdd?: Array<any> | null;
        ownersToRemove?: Array<any> | null;
        newThreshold?: number | null;
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<any>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  name: string;
                  address: any;
                  createdAt: any;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  name: string;
                  address: any;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: any;
                    contactId: any;
                    email: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: any;
          name: string;
          safeAddress: any;
          approvalThreshold: number;
          chainId: any;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "StartAutomationTransaction";
        type?: AutomationTxType | null;
        taskId?: any | null;
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: any;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<any>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  name: string;
                  address: any;
                  createdAt: any;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  name: string;
                  address: any;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: any;
                    contactId: any;
                    email: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: any;
          name: string;
          safeAddress: any;
          approvalThreshold: number;
          chainId: any;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "UpdatePolicyTransaction";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: any;
        policyChanges: Array<
          | {
              __typename: "AddDelegatesToGroup";
              delegates: Array<any>;
              groupId: string;
            }
          | {
              __typename: "AddDestinations";
              token: any;
              destinations: Array<any>;
              groupId: string;
            }
          | {
              __typename: "AddGroupPolicyAccess";
              policies: Array<any>;
              groupId: string;
            }
          | { __typename: "AddGroupToSafe"; groupId: string }
          | {
              __typename: "AddSpendingLimits";
              token: any;
              groupId: string;
              limits: Array<{
                __typename?: "SpendingLimit";
                valueLimit: any;
                approvals: any;
                timePeriod: TimePeriod;
              }>;
            }
          | { __typename: "AddSwapLimits"; groupId: string }
          | { __typename: "InitializeEditor"; groupId: string }
          | {
              __typename: "RemoveDelegatesFromGroup";
              delegates: Array<any>;
              groupId: string;
            }
          | {
              __typename: "RemoveDestinations";
              token: any;
              destinations: Array<any>;
              groupId: string;
            }
          | { __typename: "RemoveGroupFromSafe"; groupId: string }
          | {
              __typename: "RemoveGroupPolicyAccess";
              policies: Array<any>;
              groupId: string;
            }
          | { __typename: "SetAccessList"; groupId: string }
          | { __typename: "SetContractAccess"; groupId: string }
        >;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<any>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: any;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: any;
                  name: string;
                  address: any;
                  createdAt: any;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  name: string;
                  address: any;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: any;
                    contactId: any;
                    email: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: any;
          name: string;
          safeAddress: any;
          approvalThreshold: number;
          chainId: any;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "WalletConnectTransaction";
        transactionId: any;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: any;
        pairingTopic: string;
        topic: string;
        eventId?: string | null;
        sourceName: string;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<any>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: any;
            signature: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: any;
                  walletId: any;
                  name: string;
                  address: any;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: any;
                  walletId: any;
                  name: string;
                  address: any;
                  contact: {
                    __typename: "InternalContact";
                    createdAt: any;
                    contactId: any;
                    email: any;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: any;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: any;
          name: string;
          safeAddress: any;
          approvalThreshold: number;
          chainId: any;
          organizationId: any;
          ownerAddresses: Array<string>;
          currentNonce: number;
          recommendedNonce: number;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: any;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: any;
          firstName: string;
          lastName: string;
          email: any;
        };
      }
  >;
};

export type GetSafeTransactionsDataQueryVariables = Exact<{
  organizationId: Scalars["OrganizationId"]["input"];
  safeId?: InputMaybe<Scalars["SafeId"]["input"]>;
  transactionTypes?: InputMaybe<Array<TransactionType> | TransactionType>;
}>;

export type GetSafeTransactionsDataQuery = {
  __typename?: "Query";
  transactions: Array<
    | { __typename: "DelegateBatchTransaction"; transactionId: any }
    | { __typename: "DelegateSmartContractTransaction"; transactionId: any }
    | { __typename: "DelegateSwap"; transactionId: any }
    | { __typename: "DelegateTransfer"; transactionId: any }
    | { __typename: "OwnerBatchTransaction"; transactionId: any; nonce: number }
    | {
        __typename: "OwnerSmartContractTransaction";
        transactionId: any;
        nonce: number;
      }
    | { __typename: "OwnerSwap"; transactionId: any; nonce: number }
    | {
        __typename: "OwnerTransfer";
        transactionId: any;
        nonce: number;
        transfer: {
          __typename?: "TransferData";
          amount: any;
          tokenAddress: any;
        };
      }
    | { __typename: "RejectTransaction"; transactionId: any; nonce: number }
    | {
        __typename: "SafeOwnershipUpdateTransaction";
        transactionId: any;
        nonce: number;
      }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: any;
        nonce: number;
      }
    | {
        __typename: "UpdatePolicyTransaction";
        transactionId: any;
        nonce: number;
      }
    | {
        __typename: "WalletConnectTransaction";
        transactionId: any;
        nonce: number;
      }
  >;
};

export type GetSafeTransactionsInfoQueryVariables = Exact<{
  organizationId: Scalars["OrganizationId"]["input"];
  safeId?: InputMaybe<Scalars["SafeId"]["input"]>;
}>;

export type GetSafeTransactionsInfoQuery = {
  __typename?: "Query";
  transactions: Array<
    | {
        __typename: "DelegateBatchTransaction";
        transactionId: any;
        transactionIndex: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "DelegateSmartContractTransaction";
        transactionId: any;
        transactionIndex: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "DelegateSwap";
        transactionId: any;
        transactionIndex: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "DelegateTransfer";
        transactionId: any;
        transactionIndex: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "OwnerBatchTransaction";
        transactionId: any;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "OwnerSmartContractTransaction";
        transactionId: any;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "OwnerSwap";
        transactionId: any;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "OwnerTransfer";
        transactionId: any;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "RejectTransaction";
        transactionId: any;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "SafeOwnershipUpdateTransaction";
        transactionId: any;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: any;
        nonce: number;
        type?: AutomationTxType | null;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "UpdatePolicyTransaction";
        transactionId: any;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: any;
        };
      }
    | {
        __typename: "WalletConnectTransaction";
        transactionId: any;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: any;
        };
      }
  >;
};

export type SafeWithNonceQueryVariables = Exact<{
  safeId: Scalars["SafeId"]["input"];
}>;

export type SafeWithNonceQuery = {
  __typename?: "Query";
  safe?: {
    __typename?: "Safe";
    safeId: any;
    currentNonce: number;
    recommendedNonce: number;
  } | null;
};

export type SubmitConfirmationMutationVariables = Exact<{
  input: SubmitConfirmationInput;
}>;

export type SubmitConfirmationMutation = {
  __typename?: "Mutation";
  submitConfirmation:
    | {
        __typename: "DelegateBatchTransaction";
        transactionId: any;
        delegateTxHash: string;
        transactionIndex: number;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any }
              | { __typename?: "InternalWallet"; walletId: any };
          }>;
        };
      }
    | {
        __typename: "DelegateSmartContractTransaction";
        transactionId: any;
        delegateTxHash: string;
        transactionIndex: number;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any }
              | { __typename?: "InternalWallet"; walletId: any };
          }>;
        };
      }
    | {
        __typename: "DelegateSwap";
        transactionId: any;
        delegateTxHash: string;
        transactionIndex: number;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any }
              | { __typename?: "InternalWallet"; walletId: any };
          }>;
        };
      }
    | {
        __typename: "DelegateTransfer";
        transactionId: any;
        delegateTxHash: string;
        transactionIndex: number;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any }
              | { __typename?: "InternalWallet"; walletId: any };
          }>;
        };
      }
    | {
        __typename: "OwnerBatchTransaction";
        transactionId: any;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any }
              | { __typename?: "InternalWallet"; walletId: any };
          }>;
        };
      }
    | {
        __typename: "OwnerSmartContractTransaction";
        transactionId: any;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any }
              | { __typename?: "InternalWallet"; walletId: any };
          }>;
        };
      }
    | {
        __typename: "OwnerSwap";
        transactionId: any;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any }
              | { __typename?: "InternalWallet"; walletId: any };
          }>;
        };
      }
    | {
        __typename: "OwnerTransfer";
        transactionId: any;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any }
              | { __typename?: "InternalWallet"; walletId: any };
          }>;
        };
      }
    | {
        __typename: "RejectTransaction";
        transactionId: any;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any }
              | { __typename?: "InternalWallet"; walletId: any };
          }>;
        };
      }
    | {
        __typename: "SafeOwnershipUpdateTransaction";
        transactionId: any;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any }
              | { __typename?: "InternalWallet"; walletId: any };
          }>;
        };
      }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: any;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any }
              | { __typename?: "InternalWallet"; walletId: any };
          }>;
        };
      }
    | {
        __typename: "UpdatePolicyTransaction";
        transactionId: any;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any }
              | { __typename?: "InternalWallet"; walletId: any };
          }>;
        };
      }
    | {
        __typename: "WalletConnectTransaction";
        transactionId: any;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: any;
          value: any;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: any;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: any }
              | { __typename?: "InternalWallet"; walletId: any };
          }>;
        };
      };
};

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockCreateWalletGroupMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ createWalletGroup })
 *   )
 * })
 */
export const mockCreateWalletGroupMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      CreateWalletGroupMutation,
      CreateWalletGroupMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    CreateWalletGroupMutation,
    CreateWalletGroupMutationVariables
  >("CreateWalletGroup", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockCreateContactMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ createContact })
 *   )
 * })
 */
export const mockCreateContactMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      CreateContactMutation,
      CreateContactMutationVariables
    >
  >[1],
) =>
  graphql.mutation<CreateContactMutation, CreateContactMutationVariables>(
    "CreateContact",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockCreateWalletMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ createWallet })
 *   )
 * })
 */
export const mockCreateWalletMutation = (
  resolver: Parameters<
    typeof graphql.mutation<CreateWalletMutation, CreateWalletMutationVariables>
  >[1],
) =>
  graphql.mutation<CreateWalletMutation, CreateWalletMutationVariables>(
    "CreateWallet",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetContactQuery((req, res, ctx) => {
 *   const { id } = req.variables;
 *   return res(
 *     ctx.data({ contact })
 *   )
 * })
 */
export const mockGetContactQuery = (
  resolver: Parameters<
    typeof graphql.query<GetContactQuery, GetContactQueryVariables>
  >[1],
) =>
  graphql.query<GetContactQuery, GetContactQueryVariables>(
    "GetContact",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetWalletQuery((req, res, ctx) => {
 *   const { id } = req.variables;
 *   return res(
 *     ctx.data({ wallet })
 *   )
 * })
 */
export const mockGetWalletQuery = (
  resolver: Parameters<
    typeof graphql.query<GetWalletQuery, GetWalletQueryVariables>
  >[1],
) =>
  graphql.query<GetWalletQuery, GetWalletQueryVariables>("GetWallet", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetOrgContactsQuery((req, res, ctx) => {
 *   const { organizationId } = req.variables;
 *   return res(
 *     ctx.data({ contacts })
 *   )
 * })
 */
export const mockGetOrgContactsQuery = (
  resolver: Parameters<
    typeof graphql.query<GetOrgContactsQuery, GetOrgContactsQueryVariables>
  >[1],
) =>
  graphql.query<GetOrgContactsQuery, GetOrgContactsQueryVariables>(
    "GetOrgContacts",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockWalletGroupsQuery((req, res, ctx) => {
 *   const { organizationId } = req.variables;
 *   return res(
 *     ctx.data({ getWalletGroups })
 *   )
 * })
 */
export const mockWalletGroupsQuery = (
  resolver: Parameters<
    typeof graphql.query<WalletGroupsQuery, WalletGroupsQueryVariables>
  >[1],
) =>
  graphql.query<WalletGroupsQuery, WalletGroupsQueryVariables>(
    "WalletGroups",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockOrganizationWalletsQuery((req, res, ctx) => {
 *   const { orgId, addressInput } = req.variables;
 *   return res(
 *     ctx.data({ organization })
 *   )
 * })
 */
export const mockOrganizationWalletsQuery = (
  resolver: Parameters<
    typeof graphql.query<
      OrganizationWalletsQuery,
      OrganizationWalletsQueryVariables
    >
  >[1],
) =>
  graphql.query<OrganizationWalletsQuery, OrganizationWalletsQueryVariables>(
    "OrganizationWallets",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockUpdateGroupAddressesMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ addWalletsToGroup })
 *   )
 * })
 */
export const mockUpdateGroupAddressesMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      UpdateGroupAddressesMutation,
      UpdateGroupAddressesMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    UpdateGroupAddressesMutation,
    UpdateGroupAddressesMutationVariables
  >("UpdateGroupAddresses", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGrantAccessMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ grantAccess })
 *   )
 * })
 */
export const mockGrantAccessMutation = (
  resolver: Parameters<
    typeof graphql.mutation<GrantAccessMutation, GrantAccessMutationVariables>
  >[1],
) =>
  graphql.mutation<GrantAccessMutation, GrantAccessMutationVariables>(
    "GrantAccess",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockAccessListQuery((req, res, ctx) => {
 *   return res(
 *     ctx.data({ accessList })
 *   )
 * })
 */
export const mockAccessListQuery = (
  resolver: Parameters<
    typeof graphql.query<AccessListQuery, AccessListQueryVariables>
  >[1],
) =>
  graphql.query<AccessListQuery, AccessListQueryVariables>(
    "AccessList",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockResendAccessEmailMutation((req, res, ctx) => {
 *   const { email } = req.variables;
 *   return res(
 *     ctx.data({ resendAccessEmail })
 *   )
 * })
 */
export const mockResendAccessEmailMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      ResendAccessEmailMutation,
      ResendAccessEmailMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    ResendAccessEmailMutation,
    ResendAccessEmailMutationVariables
  >("ResendAccessEmail", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockAuthUserQuery((req, res, ctx) => {
 *   return res(
 *     ctx.data({ user })
 *   )
 * })
 */
export const mockAuthUserQuery = (
  resolver: Parameters<
    typeof graphql.query<AuthUserQuery, AuthUserQueryVariables>
  >[1],
) => graphql.query<AuthUserQuery, AuthUserQueryVariables>("AuthUser", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetPriceByReservesQuery((req, res, ctx) => {
 *   const { token0, token1, chainId, mode } = req.variables;
 *   return res(
 *     ctx.data({ getPriceByReserves })
 *   )
 * })
 */
export const mockGetPriceByReservesQuery = (
  resolver: Parameters<
    typeof graphql.query<
      GetPriceByReservesQuery,
      GetPriceByReservesQueryVariables
    >
  >[1],
) =>
  graphql.query<GetPriceByReservesQuery, GetPriceByReservesQueryVariables>(
    "GetPriceByReserves",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockSendSomeCoinMutation((req, res, ctx) => {
 *   const { token, receiver, chainId, mode, rawAmount } = req.variables;
 *   return res(
 *     ctx.data({ sendSomeCoin })
 *   )
 * })
 */
export const mockSendSomeCoinMutation = (
  resolver: Parameters<
    typeof graphql.mutation<SendSomeCoinMutation, SendSomeCoinMutationVariables>
  >[1],
) =>
  graphql.mutation<SendSomeCoinMutation, SendSomeCoinMutationVariables>(
    "sendSomeCoin",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockProvideLiquidityMutation((req, res, ctx) => {
 *   const { receiver, token0, token1, chainId, mode } = req.variables;
 *   return res(
 *     ctx.data({ delegateProvideLiquidity })
 *   )
 * })
 */
export const mockProvideLiquidityMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      ProvideLiquidityMutation,
      ProvideLiquidityMutationVariables
    >
  >[1],
) =>
  graphql.mutation<ProvideLiquidityMutation, ProvideLiquidityMutationVariables>(
    "ProvideLiquidity",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockChangePriceMutation((req, res, ctx) => {
 *   const { token0, token1, chainId, newPrice, mode } = req.variables;
 *   return res(
 *     ctx.data({ changePrice })
 *   )
 * })
 */
export const mockChangePriceMutation = (
  resolver: Parameters<
    typeof graphql.mutation<ChangePriceMutation, ChangePriceMutationVariables>
  >[1],
) =>
  graphql.mutation<ChangePriceMutation, ChangePriceMutationVariables>(
    "ChangePrice",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetAutomationNameQuery((req, res, ctx) => {
 *   const { transactionId } = req.variables;
 *   return res(
 *     ctx.data({ getAutomationTransaction })
 *   )
 * })
 */
export const mockGetAutomationNameQuery = (
  resolver: Parameters<
    typeof graphql.query<
      GetAutomationNameQuery,
      GetAutomationNameQueryVariables
    >
  >[1],
) =>
  graphql.query<GetAutomationNameQuery, GetAutomationNameQueryVariables>(
    "GetAutomationName",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockDebugTxBuilderQuery((req, res, ctx) => {
 *   const { generateInput, type, triggersInput, chainId } = req.variables;
 *   return res(
 *     ctx.data({ debugTransactionBuilder })
 *   )
 * })
 */
export const mockDebugTxBuilderQuery = (
  resolver: Parameters<
    typeof graphql.query<DebugTxBuilderQuery, DebugTxBuilderQueryVariables>
  >[1],
) =>
  graphql.query<DebugTxBuilderQuery, DebugTxBuilderQueryVariables>(
    "DebugTxBuilder",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockInsertSafeIntentDocMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ proposeSafeIntent })
 *   )
 * })
 */
export const mockInsertSafeIntentDocMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      InsertSafeIntentDocMutation,
      InsertSafeIntentDocMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    InsertSafeIntentDocMutation,
    InsertSafeIntentDocMutationVariables
  >("InsertSafeIntentDoc", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockInsertSafeIntentGroupDocMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ proposeSafeIntentGroup })
 *   )
 * })
 */
export const mockInsertSafeIntentGroupDocMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      InsertSafeIntentGroupDocMutation,
      InsertSafeIntentGroupDocMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    InsertSafeIntentGroupDocMutation,
    InsertSafeIntentGroupDocMutationVariables
  >("InsertSafeIntentGroupDoc", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockSignSafeIntentDocMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ signSafeIntent })
 *   )
 * })
 */
export const mockSignSafeIntentDocMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      SignSafeIntentDocMutation,
      SignSafeIntentDocMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    SignSafeIntentDocMutation,
    SignSafeIntentDocMutationVariables
  >("SignSafeIntentDoc", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetExecutionQuery((req, res, ctx) => {
 *   const { txHash, safeAddress, chainId } = req.variables;
 *   return res(
 *     ctx.data({ getAutomationExecutionDetails })
 *   )
 * })
 */
export const mockGetExecutionQuery = (
  resolver: Parameters<
    typeof graphql.query<GetExecutionQuery, GetExecutionQueryVariables>
  >[1],
) =>
  graphql.query<GetExecutionQuery, GetExecutionQueryVariables>(
    "GetExecution",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetIntentCompletedQuery((req, res, ctx) => {
 *   const { safeIntentHash, chainId } = req.variables;
 *   return res(
 *     ctx.data({ getIntentCompletedDetails })
 *   )
 * })
 */
export const mockGetIntentCompletedQuery = (
  resolver: Parameters<
    typeof graphql.query<
      GetIntentCompletedQuery,
      GetIntentCompletedQueryVariables
    >
  >[1],
) =>
  graphql.query<GetIntentCompletedQuery, GetIntentCompletedQueryVariables>(
    "GetIntentCompleted",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockOrgAutomationTransactionsQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ __typename, transactions })
 *   )
 * })
 */
export const mockOrgAutomationTransactionsQuery = (
  resolver: Parameters<
    typeof graphql.query<
      OrgAutomationTransactionsQuery,
      OrgAutomationTransactionsQueryVariables
    >
  >[1],
) =>
  graphql.query<
    OrgAutomationTransactionsQuery,
    OrgAutomationTransactionsQueryVariables
  >("OrgAutomationTransactions", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetTemplatesQuery((req, res, ctx) => {
 *   const { organizationId } = req.variables;
 *   return res(
 *     ctx.data({ templates })
 *   )
 * })
 */
export const mockGetTemplatesQuery = (
  resolver: Parameters<
    typeof graphql.query<GetTemplatesQuery, GetTemplatesQueryVariables>
  >[1],
) =>
  graphql.query<GetTemplatesQuery, GetTemplatesQueryVariables>(
    "getTemplates",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockPriceQuoteQuery((req, res, ctx) => {
 *   const { symbol } = req.variables;
 *   return res(
 *     ctx.data({ getPriceQuote })
 *   )
 * })
 */
export const mockPriceQuoteQuery = (
  resolver: Parameters<
    typeof graphql.query<PriceQuoteQuery, PriceQuoteQueryVariables>
  >[1],
) =>
  graphql.query<PriceQuoteQuery, PriceQuoteQueryVariables>(
    "PriceQuote",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetTemplateQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ template })
 *   )
 * })
 */
export const mockGetTemplateQuery = (
  resolver: Parameters<
    typeof graphql.query<GetTemplateQuery, GetTemplateQueryVariables>
  >[1],
) =>
  graphql.query<GetTemplateQuery, GetTemplateQueryVariables>(
    "getTemplate",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockUserOrganizationsQuery((req, res, ctx) => {
 *   return res(
 *     ctx.data({ userOrganizations })
 *   )
 * })
 */
export const mockUserOrganizationsQuery = (
  resolver: Parameters<
    typeof graphql.query<
      UserOrganizationsQuery,
      UserOrganizationsQueryVariables
    >
  >[1],
) =>
  graphql.query<UserOrganizationsQuery, UserOrganizationsQueryVariables>(
    "UserOrganizations",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetAutomationQuery((req, res, ctx) => {
 *   const { automationManagerAddress, safeAddress, automationNonce, chainId } = req.variables;
 *   return res(
 *     ctx.data({ automation })
 *   )
 * })
 */
export const mockGetAutomationQuery = (
  resolver: Parameters<
    typeof graphql.query<GetAutomationQuery, GetAutomationQueryVariables>
  >[1],
) =>
  graphql.query<GetAutomationQuery, GetAutomationQueryVariables>(
    "GetAutomation",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetGelatoChecksQuery((req, res, ctx) => {
 *   const { taskId, chainId } = req.variables;
 *   return res(
 *     ctx.data({ getGelatoChecks })
 *   )
 * })
 */
export const mockGetGelatoChecksQuery = (
  resolver: Parameters<
    typeof graphql.query<GetGelatoChecksQuery, GetGelatoChecksQueryVariables>
  >[1],
) =>
  graphql.query<GetGelatoChecksQuery, GetGelatoChecksQueryVariables>(
    "GetGelatoChecks",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockInitiateSlackAuthMutation((req, res, ctx) => {
 *   const { code } = req.variables;
 *   return res(
 *     ctx.data({ initiateSlackAuth })
 *   )
 * })
 */
export const mockInitiateSlackAuthMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      InitiateSlackAuthMutation,
      InitiateSlackAuthMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    InitiateSlackAuthMutation,
    InitiateSlackAuthMutationVariables
  >("InitiateSlackAuth", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockSendRedirectEmailMutation((req, res, ctx) => {
 *   const { userId } = req.variables;
 *   return res(
 *     ctx.data({ resendEmailVerification })
 *   )
 * })
 */
export const mockSendRedirectEmailMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      SendRedirectEmailMutation,
      SendRedirectEmailMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    SendRedirectEmailMutation,
    SendRedirectEmailMutationVariables
  >("SendRedirectEmail", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockAcceptInvitationMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ acceptInvite })
 *   )
 * })
 */
export const mockAcceptInvitationMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      AcceptInvitationMutation,
      AcceptInvitationMutationVariables
    >
  >[1],
) =>
  graphql.mutation<AcceptInvitationMutation, AcceptInvitationMutationVariables>(
    "AcceptInvitation",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockEmailAccessListQuery((req, res, ctx) => {
 *   const { email } = req.variables;
 *   return res(
 *     ctx.data({ emailAccess })
 *   )
 * })
 */
export const mockEmailAccessListQuery = (
  resolver: Parameters<
    typeof graphql.query<EmailAccessListQuery, EmailAccessListQueryVariables>
  >[1],
) =>
  graphql.query<EmailAccessListQuery, EmailAccessListQueryVariables>(
    "EmailAccessList",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockUserPendingOrgInvitationsQuery((req, res, ctx) => {
 *   const { email } = req.variables;
 *   return res(
 *     ctx.data({ userPendingInvitations })
 *   )
 * })
 */
export const mockUserPendingOrgInvitationsQuery = (
  resolver: Parameters<
    typeof graphql.query<
      UserPendingOrgInvitationsQuery,
      UserPendingOrgInvitationsQueryVariables
    >
  >[1],
) =>
  graphql.query<
    UserPendingOrgInvitationsQuery,
    UserPendingOrgInvitationsQueryVariables
  >("UserPendingOrgInvitations", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockCreateOrganizationMutation((req, res, ctx) => {
 *   const { name } = req.variables;
 *   return res(
 *     ctx.data({ createOrganization })
 *   )
 * })
 */
export const mockCreateOrganizationMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      CreateOrganizationMutation,
      CreateOrganizationMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    CreateOrganizationMutation,
    CreateOrganizationMutationVariables
  >("CreateOrganization", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockRegisterMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ register })
 *   )
 * })
 */
export const mockRegisterMutation = (
  resolver: Parameters<
    typeof graphql.mutation<RegisterMutation, RegisterMutationVariables>
  >[1],
) =>
  graphql.mutation<RegisterMutation, RegisterMutationVariables>(
    "Register",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockInviteUsersMutation((req, res, ctx) => {
 *   const { input, organizationId } = req.variables;
 *   return res(
 *     ctx.data({ inviteUsers })
 *   )
 * })
 */
export const mockInviteUsersMutation = (
  resolver: Parameters<
    typeof graphql.mutation<InviteUsersMutation, InviteUsersMutationVariables>
  >[1],
) =>
  graphql.mutation<InviteUsersMutation, InviteUsersMutationVariables>(
    "InviteUsers",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockOrganizationDataQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ organization })
 *   )
 * })
 */
export const mockOrganizationDataQuery = (
  resolver: Parameters<
    typeof graphql.query<OrganizationDataQuery, OrganizationDataQueryVariables>
  >[1],
) =>
  graphql.query<OrganizationDataQuery, OrganizationDataQueryVariables>(
    "OrganizationData",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockPolicyTypesQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ policyTypes })
 *   )
 * })
 */
export const mockPolicyTypesQuery = (
  resolver: Parameters<
    typeof graphql.query<PolicyTypesQuery, PolicyTypesQueryVariables>
  >[1],
) =>
  graphql.query<PolicyTypesQuery, PolicyTypesQueryVariables>(
    "PolicyTypes",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockUpdateSafeMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ updateSafe })
 *   )
 * })
 */
export const mockUpdateSafeMutation = (
  resolver: Parameters<
    typeof graphql.mutation<UpdateSafeMutation, UpdateSafeMutationVariables>
  >[1],
) =>
  graphql.mutation<UpdateSafeMutation, UpdateSafeMutationVariables>(
    "UpdateSafe",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockImportSafeMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ importSafe })
 *   )
 * })
 */
export const mockImportSafeMutation = (
  resolver: Parameters<
    typeof graphql.mutation<ImportSafeMutation, ImportSafeMutationVariables>
  >[1],
) =>
  graphql.mutation<ImportSafeMutation, ImportSafeMutationVariables>(
    "ImportSafe",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockCompactOrganizationSafesCompactQuery((req, res, ctx) => {
 *   const { organizationId, chainId, includeHidden } = req.variables;
 *   return res(
 *     ctx.data({ safes })
 *   )
 * })
 */
export const mockCompactOrganizationSafesCompactQuery = (
  resolver: Parameters<
    typeof graphql.query<
      CompactOrganizationSafesCompactQuery,
      CompactOrganizationSafesCompactQueryVariables
    >
  >[1],
) =>
  graphql.query<
    CompactOrganizationSafesCompactQuery,
    CompactOrganizationSafesCompactQueryVariables
  >("CompactOrganizationSafesCompact", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockOrganizationSafesWithBalancesQuery((req, res, ctx) => {
 *   const { organizationId, chainId } = req.variables;
 *   return res(
 *     ctx.data({ safes })
 *   )
 * })
 */
export const mockOrganizationSafesWithBalancesQuery = (
  resolver: Parameters<
    typeof graphql.query<
      OrganizationSafesWithBalancesQuery,
      OrganizationSafesWithBalancesQueryVariables
    >
  >[1],
) =>
  graphql.query<
    OrganizationSafesWithBalancesQuery,
    OrganizationSafesWithBalancesQueryVariables
  >("OrganizationSafesWithBalances", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockOrganizationSafesWithDelegatesQuery((req, res, ctx) => {
 *   const { organizationId, chainId, includeHidden } = req.variables;
 *   return res(
 *     ctx.data({ organization })
 *   )
 * })
 */
export const mockOrganizationSafesWithDelegatesQuery = (
  resolver: Parameters<
    typeof graphql.query<
      OrganizationSafesWithDelegatesQuery,
      OrganizationSafesWithDelegatesQueryVariables
    >
  >[1],
) =>
  graphql.query<
    OrganizationSafesWithDelegatesQuery,
    OrganizationSafesWithDelegatesQueryVariables
  >("OrganizationSafesWithDelegates", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockSafeCompactQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ safe })
 *   )
 * })
 */
export const mockSafeCompactQuery = (
  resolver: Parameters<
    typeof graphql.query<SafeCompactQuery, SafeCompactQueryVariables>
  >[1],
) =>
  graphql.query<SafeCompactQuery, SafeCompactQueryVariables>(
    "SafeCompact",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockSafeWithBalanceQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ safe })
 *   )
 * })
 */
export const mockSafeWithBalanceQuery = (
  resolver: Parameters<
    typeof graphql.query<SafeWithBalanceQuery, SafeWithBalanceQueryVariables>
  >[1],
) =>
  graphql.query<SafeWithBalanceQuery, SafeWithBalanceQueryVariables>(
    "SafeWithBalance",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockSafeWithBalanceAndPoliciesQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ safe })
 *   )
 * })
 */
export const mockSafeWithBalanceAndPoliciesQuery = (
  resolver: Parameters<
    typeof graphql.query<
      SafeWithBalanceAndPoliciesQuery,
      SafeWithBalanceAndPoliciesQueryVariables
    >
  >[1],
) =>
  graphql.query<
    SafeWithBalanceAndPoliciesQuery,
    SafeWithBalanceAndPoliciesQueryVariables
  >("SafeWithBalanceAndPolicies", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockSafeWithDelegatesQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ safe })
 *   )
 * })
 */
export const mockSafeWithDelegatesQuery = (
  resolver: Parameters<
    typeof graphql.query<
      SafeWithDelegatesQuery,
      SafeWithDelegatesQueryVariables
    >
  >[1],
) =>
  graphql.query<SafeWithDelegatesQuery, SafeWithDelegatesQueryVariables>(
    "SafeWithDelegates",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockSafeWithPoliciesQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ safe })
 *   )
 * })
 */
export const mockSafeWithPoliciesQuery = (
  resolver: Parameters<
    typeof graphql.query<SafeWithPoliciesQuery, SafeWithPoliciesQueryVariables>
  >[1],
) =>
  graphql.query<SafeWithPoliciesQuery, SafeWithPoliciesQueryVariables>(
    "SafeWithPolicies",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockUpdateOrgMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ updateOrganization })
 *   )
 * })
 */
export const mockUpdateOrgMutation = (
  resolver: Parameters<
    typeof graphql.mutation<UpdateOrgMutation, UpdateOrgMutationVariables>
  >[1],
) =>
  graphql.mutation<UpdateOrgMutation, UpdateOrgMutationVariables>(
    "UpdateOrg",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockVerifySlackAuthQuery((req, res, ctx) => {
 *   const { userId } = req.variables;
 *   return res(
 *     ctx.data({ verifySlackAuth })
 *   )
 * })
 */
export const mockVerifySlackAuthQuery = (
  resolver: Parameters<
    typeof graphql.query<VerifySlackAuthQuery, VerifySlackAuthQueryVariables>
  >[1],
) =>
  graphql.query<VerifySlackAuthQuery, VerifySlackAuthQueryVariables>(
    "VerifySlackAuth",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockUpdateUserMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ updateUser })
 *   )
 * })
 */
export const mockUpdateUserMutation = (
  resolver: Parameters<
    typeof graphql.mutation<UpdateUserMutation, UpdateUserMutationVariables>
  >[1],
) =>
  graphql.mutation<UpdateUserMutation, UpdateUserMutationVariables>(
    "UpdateUser",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetApiKeysQuery((req, res, ctx) => {
 *   return res(
 *     ctx.data({ apiKeys })
 *   )
 * })
 */
export const mockGetApiKeysQuery = (
  resolver: Parameters<
    typeof graphql.query<GetApiKeysQuery, GetApiKeysQueryVariables>
  >[1],
) =>
  graphql.query<GetApiKeysQuery, GetApiKeysQueryVariables>(
    "GetApiKeys",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockCreateApiKeyMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ createApiKey })
 *   )
 * })
 */
export const mockCreateApiKeyMutation = (
  resolver: Parameters<
    typeof graphql.mutation<CreateApiKeyMutation, CreateApiKeyMutationVariables>
  >[1],
) =>
  graphql.mutation<CreateApiKeyMutation, CreateApiKeyMutationVariables>(
    "CreateApiKey",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockUpdateApiKeyMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ updateApiKey })
 *   )
 * })
 */
export const mockUpdateApiKeyMutation = (
  resolver: Parameters<
    typeof graphql.mutation<UpdateApiKeyMutation, UpdateApiKeyMutationVariables>
  >[1],
) =>
  graphql.mutation<UpdateApiKeyMutation, UpdateApiKeyMutationVariables>(
    "UpdateApiKey",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockDeleteApiKeyMutation((req, res, ctx) => {
 *   const { id } = req.variables;
 *   return res(
 *     ctx.data({ deleteApiKey })
 *   )
 * })
 */
export const mockDeleteApiKeyMutation = (
  resolver: Parameters<
    typeof graphql.mutation<DeleteApiKeyMutation, DeleteApiKeyMutationVariables>
  >[1],
) =>
  graphql.mutation<DeleteApiKeyMutation, DeleteApiKeyMutationVariables>(
    "DeleteApiKey",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockInviteNewMemberMutation((req, res, ctx) => {
 *   const { input, organizationId } = req.variables;
 *   return res(
 *     ctx.data({ inviteUsers })
 *   )
 * })
 */
export const mockInviteNewMemberMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      InviteNewMemberMutation,
      InviteNewMemberMutationVariables
    >
  >[1],
) =>
  graphql.mutation<InviteNewMemberMutation, InviteNewMemberMutationVariables>(
    "InviteNewMember",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockPendingEmailInvitationsQuery((req, res, ctx) => {
 *   const { orgId } = req.variables;
 *   return res(
 *     ctx.data({ pendingInvitations })
 *   )
 * })
 */
export const mockPendingEmailInvitationsQuery = (
  resolver: Parameters<
    typeof graphql.query<
      PendingEmailInvitationsQuery,
      PendingEmailInvitationsQueryVariables
    >
  >[1],
) =>
  graphql.query<
    PendingEmailInvitationsQuery,
    PendingEmailInvitationsQueryVariables
  >("PendingEmailInvitations", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockInvitationByIdQuery((req, res, ctx) => {
 *   const { id } = req.variables;
 *   return res(
 *     ctx.data({ invitation })
 *   )
 * })
 */
export const mockInvitationByIdQuery = (
  resolver: Parameters<
    typeof graphql.query<InvitationByIdQuery, InvitationByIdQueryVariables>
  >[1],
) =>
  graphql.query<InvitationByIdQuery, InvitationByIdQueryVariables>(
    "InvitationById",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockDeleteInviteMutation((req, res, ctx) => {
 *   const { id } = req.variables;
 *   return res(
 *     ctx.data({ deleteInvite })
 *   )
 * })
 */
export const mockDeleteInviteMutation = (
  resolver: Parameters<
    typeof graphql.mutation<DeleteInviteMutation, DeleteInviteMutationVariables>
  >[1],
) =>
  graphql.mutation<DeleteInviteMutation, DeleteInviteMutationVariables>(
    "DeleteInvite",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockResendInviteMutation((req, res, ctx) => {
 *   const { id } = req.variables;
 *   return res(
 *     ctx.data({ resendInvite })
 *   )
 * })
 */
export const mockResendInviteMutation = (
  resolver: Parameters<
    typeof graphql.mutation<ResendInviteMutation, ResendInviteMutationVariables>
  >[1],
) =>
  graphql.mutation<ResendInviteMutation, ResendInviteMutationVariables>(
    "ResendInvite",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockDeactivateMemberMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ deactivateMember })
 *   )
 * })
 */
export const mockDeactivateMemberMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      DeactivateMemberMutation,
      DeactivateMemberMutationVariables
    >
  >[1],
) =>
  graphql.mutation<DeactivateMemberMutation, DeactivateMemberMutationVariables>(
    "DeactivateMember",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockActivateMemberMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ activateMember })
 *   )
 * })
 */
export const mockActivateMemberMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      ActivateMemberMutation,
      ActivateMemberMutationVariables
    >
  >[1],
) =>
  graphql.mutation<ActivateMemberMutation, ActivateMemberMutationVariables>(
    "ActivateMember",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockUpdateMemberRoleMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ updateMemberRole })
 *   )
 * })
 */
export const mockUpdateMemberRoleMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      UpdateMemberRoleMutation,
      UpdateMemberRoleMutationVariables
    >
  >[1],
) =>
  graphql.mutation<UpdateMemberRoleMutation, UpdateMemberRoleMutationVariables>(
    "UpdateMemberRole",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockPendingInvitationsQueryQuery((req, res, ctx) => {
 *   const { orgId } = req.variables;
 *   return res(
 *     ctx.data({ pendingInvitations })
 *   )
 * })
 */
export const mockPendingInvitationsQueryQuery = (
  resolver: Parameters<
    typeof graphql.query<
      PendingInvitationsQueryQuery,
      PendingInvitationsQueryQueryVariables
    >
  >[1],
) =>
  graphql.query<
    PendingInvitationsQueryQuery,
    PendingInvitationsQueryQueryVariables
  >("PendingInvitationsQuery", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockMemberQuery((req, res, ctx) => {
 *   const { organizationId, userId } = req.variables;
 *   return res(
 *     ctx.data({ member })
 *   )
 * })
 */
export const mockMemberQuery = (
  resolver: Parameters<
    typeof graphql.query<MemberQuery, MemberQueryVariables>
  >[1],
) => graphql.query<MemberQuery, MemberQueryVariables>("Member", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockSafeTransactionsQuery((req, res, ctx) => {
 *   const { organizationId, safeId, transactionIds } = req.variables;
 *   return res(
 *     ctx.data({ transactions })
 *   )
 * })
 */
export const mockSafeTransactionsQuery = (
  resolver: Parameters<
    typeof graphql.query<SafeTransactionsQuery, SafeTransactionsQueryVariables>
  >[1],
) =>
  graphql.query<SafeTransactionsQuery, SafeTransactionsQueryVariables>(
    "safeTransactions",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockZeroExSwapPriceQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ getZeroExSwapPrice })
 *   )
 * })
 */
export const mockZeroExSwapPriceQuery = (
  resolver: Parameters<
    typeof graphql.query<ZeroExSwapPriceQuery, ZeroExSwapPriceQueryVariables>
  >[1],
) =>
  graphql.query<ZeroExSwapPriceQuery, ZeroExSwapPriceQueryVariables>(
    "ZeroExSwapPrice",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockAddSecretsToTaskIdMutationMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ addSecretsToTaskIdMutation })
 *   )
 * })
 */
export const mockAddSecretsToTaskIdMutationMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      AddSecretsToTaskIdMutationMutation,
      AddSecretsToTaskIdMutationMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    AddSecretsToTaskIdMutationMutation,
    AddSecretsToTaskIdMutationMutationVariables
  >("AddSecretsToTaskIdMutation", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockAutomationTransactionQuery((req, res, ctx) => {
 *   const { taskId, type } = req.variables;
 *   return res(
 *     ctx.data({ getAutomationTransaction })
 *   )
 * })
 */
export const mockAutomationTransactionQuery = (
  resolver: Parameters<
    typeof graphql.query<
      AutomationTransactionQuery,
      AutomationTransactionQueryVariables
    >
  >[1],
) =>
  graphql.query<
    AutomationTransactionQuery,
    AutomationTransactionQueryVariables
  >("AutomationTransaction", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockCreateCustomAbiMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ createCustomAbi })
 *   )
 * })
 */
export const mockCreateCustomAbiMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      CreateCustomAbiMutation,
      CreateCustomAbiMutationVariables
    >
  >[1],
) =>
  graphql.mutation<CreateCustomAbiMutation, CreateCustomAbiMutationVariables>(
    "CreateCustomAbi",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockCreateTemplateMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ createTemplate })
 *   )
 * })
 */
export const mockCreateTemplateMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      CreateTemplateMutation,
      CreateTemplateMutationVariables
    >
  >[1],
) =>
  graphql.mutation<CreateTemplateMutation, CreateTemplateMutationVariables>(
    "CreateTemplate",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockSmartContractsAbisQuery((req, res, ctx) => {
 *   const { chainId, organizationId } = req.variables;
 *   return res(
 *     ctx.data({ customAbis })
 *   )
 * })
 */
export const mockSmartContractsAbisQuery = (
  resolver: Parameters<
    typeof graphql.query<
      SmartContractsAbisQuery,
      SmartContractsAbisQueryVariables
    >
  >[1],
) =>
  graphql.query<SmartContractsAbisQuery, SmartContractsAbisQueryVariables>(
    "SmartContractsAbis",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGenerateTransactionFromArgsQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ generateTransactionFromArgs })
 *   )
 * })
 */
export const mockGenerateTransactionFromArgsQuery = (
  resolver: Parameters<
    typeof graphql.query<
      GenerateTransactionFromArgsQuery,
      GenerateTransactionFromArgsQueryVariables
    >
  >[1],
) =>
  graphql.query<
    GenerateTransactionFromArgsQuery,
    GenerateTransactionFromArgsQueryVariables
  >("GenerateTransactionFromArgs", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockRecommendedPolicyDelegateBatchQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ recommendedPolicyDelegateBatch })
 *   )
 * })
 */
export const mockRecommendedPolicyDelegateBatchQuery = (
  resolver: Parameters<
    typeof graphql.query<
      RecommendedPolicyDelegateBatchQuery,
      RecommendedPolicyDelegateBatchQueryVariables
    >
  >[1],
) =>
  graphql.query<
    RecommendedPolicyDelegateBatchQuery,
    RecommendedPolicyDelegateBatchQueryVariables
  >("RecommendedPolicyDelegateBatch", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockRecommendedPolicyDelegateSmartContractTransactionQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ recommendedPolicyDelegateSmartContractTransaction })
 *   )
 * })
 */
export const mockRecommendedPolicyDelegateSmartContractTransactionQuery = (
  resolver: Parameters<
    typeof graphql.query<
      RecommendedPolicyDelegateSmartContractTransactionQuery,
      RecommendedPolicyDelegateSmartContractTransactionQueryVariables
    >
  >[1],
) =>
  graphql.query<
    RecommendedPolicyDelegateSmartContractTransactionQuery,
    RecommendedPolicyDelegateSmartContractTransactionQueryVariables
  >("RecommendedPolicyDelegateSmartContractTransaction", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockRecommendedPolicyDelegateSwapQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ recommendedPolicyDelegateSwap })
 *   )
 * })
 */
export const mockRecommendedPolicyDelegateSwapQuery = (
  resolver: Parameters<
    typeof graphql.query<
      RecommendedPolicyDelegateSwapQuery,
      RecommendedPolicyDelegateSwapQueryVariables
    >
  >[1],
) =>
  graphql.query<
    RecommendedPolicyDelegateSwapQuery,
    RecommendedPolicyDelegateSwapQueryVariables
  >("RecommendedPolicyDelegateSwap", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockRecommendedPolicyDelegateTransferQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ recommendedPolicyDelegateTransfer })
 *   )
 * })
 */
export const mockRecommendedPolicyDelegateTransferQuery = (
  resolver: Parameters<
    typeof graphql.query<
      RecommendedPolicyDelegateTransferQuery,
      RecommendedPolicyDelegateTransferQueryVariables
    >
  >[1],
) =>
  graphql.query<
    RecommendedPolicyDelegateTransferQuery,
    RecommendedPolicyDelegateTransferQueryVariables
  >("RecommendedPolicyDelegateTransfer", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockProposeDelegateTransactionMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ proposeDelegateTransaction })
 *   )
 * })
 */
export const mockProposeDelegateTransactionMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      ProposeDelegateTransactionMutation,
      ProposeDelegateTransactionMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    ProposeDelegateTransactionMutation,
    ProposeDelegateTransactionMutationVariables
  >("ProposeDelegateTransaction", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockProposeOwnerTransactionMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ proposeOwnerTransaction })
 *   )
 * })
 */
export const mockProposeOwnerTransactionMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      ProposeOwnerTransactionMutation,
      ProposeOwnerTransactionMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    ProposeOwnerTransactionMutation,
    ProposeOwnerTransactionMutationVariables
  >("ProposeOwnerTransaction", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockProposeUpdateAutomationTransactionMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ proposeUpdateAutomationTransaction })
 *   )
 * })
 */
export const mockProposeUpdateAutomationTransactionMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      ProposeUpdateAutomationTransactionMutation,
      ProposeUpdateAutomationTransactionMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    ProposeUpdateAutomationTransactionMutation,
    ProposeUpdateAutomationTransactionMutationVariables
  >("ProposeUpdateAutomationTransaction", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockRejectAutomationTemplateProposalMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ rejectAutomationTemplateProposal })
 *   )
 * })
 */
export const mockRejectAutomationTemplateProposalMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      RejectAutomationTemplateProposalMutation,
      RejectAutomationTemplateProposalMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    RejectAutomationTemplateProposalMutation,
    RejectAutomationTemplateProposalMutationVariables
  >("RejectAutomationTemplateProposal", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockRejectDelegateTransactionMutation((req, res, ctx) => {
 *   const { transactionId } = req.variables;
 *   return res(
 *     ctx.data({ rejectDelegateTransaction })
 *   )
 * })
 */
export const mockRejectDelegateTransactionMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      RejectDelegateTransactionMutation,
      RejectDelegateTransactionMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    RejectDelegateTransactionMutation,
    RejectDelegateTransactionMutationVariables
  >("RejectDelegateTransaction", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetSafeIntentQuery((req, res, ctx) => {
 *   const { id } = req.variables;
 *   return res(
 *     ctx.data({ safeIntent })
 *   )
 * })
 */
export const mockGetSafeIntentQuery = (
  resolver: Parameters<
    typeof graphql.query<GetSafeIntentQuery, GetSafeIntentQueryVariables>
  >[1],
) =>
  graphql.query<GetSafeIntentQuery, GetSafeIntentQueryVariables>(
    "GetSafeIntent",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetSafeIntentsQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ safeIntents })
 *   )
 * })
 */
export const mockGetSafeIntentsQuery = (
  resolver: Parameters<
    typeof graphql.query<GetSafeIntentsQuery, GetSafeIntentsQueryVariables>
  >[1],
) =>
  graphql.query<GetSafeIntentsQuery, GetSafeIntentsQueryVariables>(
    "GetSafeIntents",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetSafeIntentGroupQuery((req, res, ctx) => {
 *   const { id } = req.variables;
 *   return res(
 *     ctx.data({ safeIntentGroup })
 *   )
 * })
 */
export const mockGetSafeIntentGroupQuery = (
  resolver: Parameters<
    typeof graphql.query<
      GetSafeIntentGroupQuery,
      GetSafeIntentGroupQueryVariables
    >
  >[1],
) =>
  graphql.query<GetSafeIntentGroupQuery, GetSafeIntentGroupQueryVariables>(
    "GetSafeIntentGroup",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockUpdateSafeIntentMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ updateSafeIntent })
 *   )
 * })
 */
export const mockUpdateSafeIntentMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      UpdateSafeIntentMutation,
      UpdateSafeIntentMutationVariables
    >
  >[1],
) =>
  graphql.mutation<UpdateSafeIntentMutation, UpdateSafeIntentMutationVariables>(
    "UpdateSafeIntent",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetTransactionConfirmationsQuery((req, res, ctx) => {
 *   const { transactionId } = req.variables;
 *   return res(
 *     ctx.data({ transaction })
 *   )
 * })
 */
export const mockGetTransactionConfirmationsQuery = (
  resolver: Parameters<
    typeof graphql.query<
      GetTransactionConfirmationsQuery,
      GetTransactionConfirmationsQueryVariables
    >
  >[1],
) =>
  graphql.query<
    GetTransactionConfirmationsQuery,
    GetTransactionConfirmationsQueryVariables
  >("getTransactionConfirmations", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetTransactionQuery((req, res, ctx) => {
 *   const { transactionId } = req.variables;
 *   return res(
 *     ctx.data({ transaction })
 *   )
 * })
 */
export const mockGetTransactionQuery = (
  resolver: Parameters<
    typeof graphql.query<GetTransactionQuery, GetTransactionQueryVariables>
  >[1],
) =>
  graphql.query<GetTransactionQuery, GetTransactionQueryVariables>(
    "getTransaction",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetBuiltTransactionQuery((req, res, ctx) => {
 *   const { id } = req.variables;
 *   return res(
 *     ctx.data({ builtTransaction })
 *   )
 * })
 */
export const mockGetBuiltTransactionQuery = (
  resolver: Parameters<
    typeof graphql.query<
      GetBuiltTransactionQuery,
      GetBuiltTransactionQueryVariables
    >
  >[1],
) =>
  graphql.query<GetBuiltTransactionQuery, GetBuiltTransactionQueryVariables>(
    "getBuiltTransaction",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetTransactionsQuery((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ transactions })
 *   )
 * })
 */
export const mockGetTransactionsQuery = (
  resolver: Parameters<
    typeof graphql.query<GetTransactionsQuery, GetTransactionsQueryVariables>
  >[1],
) =>
  graphql.query<GetTransactionsQuery, GetTransactionsQueryVariables>(
    "getTransactions",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetSafeTransactionsDataQuery((req, res, ctx) => {
 *   const { organizationId, safeId, transactionTypes } = req.variables;
 *   return res(
 *     ctx.data({ transactions })
 *   )
 * })
 */
export const mockGetSafeTransactionsDataQuery = (
  resolver: Parameters<
    typeof graphql.query<
      GetSafeTransactionsDataQuery,
      GetSafeTransactionsDataQueryVariables
    >
  >[1],
) =>
  graphql.query<
    GetSafeTransactionsDataQuery,
    GetSafeTransactionsDataQueryVariables
  >("getSafeTransactionsData", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGetSafeTransactionsInfoQuery((req, res, ctx) => {
 *   const { organizationId, safeId } = req.variables;
 *   return res(
 *     ctx.data({ transactions })
 *   )
 * })
 */
export const mockGetSafeTransactionsInfoQuery = (
  resolver: Parameters<
    typeof graphql.query<
      GetSafeTransactionsInfoQuery,
      GetSafeTransactionsInfoQueryVariables
    >
  >[1],
) =>
  graphql.query<
    GetSafeTransactionsInfoQuery,
    GetSafeTransactionsInfoQueryVariables
  >("getSafeTransactionsInfo", resolver);

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockSafeWithNonceQuery((req, res, ctx) => {
 *   const { safeId } = req.variables;
 *   return res(
 *     ctx.data({ safe })
 *   )
 * })
 */
export const mockSafeWithNonceQuery = (
  resolver: Parameters<
    typeof graphql.query<SafeWithNonceQuery, SafeWithNonceQueryVariables>
  >[1],
) =>
  graphql.query<SafeWithNonceQuery, SafeWithNonceQueryVariables>(
    "SafeWithNonce",
    resolver,
  );

/**
 * @param resolver a function that accepts a captured request and may return a mocked response.
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockSubmitConfirmationMutation((req, res, ctx) => {
 *   const { input } = req.variables;
 *   return res(
 *     ctx.data({ submitConfirmation })
 *   )
 * })
 */
export const mockSubmitConfirmationMutation = (
  resolver: Parameters<
    typeof graphql.mutation<
      SubmitConfirmationMutation,
      SubmitConfirmationMutationVariables
    >
  >[1],
) =>
  graphql.mutation<
    SubmitConfirmationMutation,
    SubmitConfirmationMutationVariables
  >("submitConfirmation", resolver);

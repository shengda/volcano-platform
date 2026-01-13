/* eslint-disable */
import { Email } from "@fountain/common/src/Email";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import { TypedDocumentNode as DocumentNode } from "@graphql-typed-document-node/core";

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
  AbiId: { input: string; output: string };
  Address: { input: Address; output: Address };
  ApiKeyId: { input: any; output: any };
  BigInt: { input: bigint; output: bigint };
  ChainId: { input: ChainId; output: ChainId };
  ContactId: { input: string; output: string };
  DateTime: { input: string; output: string };
  Email: { input: Email; output: Email };
  InvitationId: { input: string; output: string };
  JSON: { input: any; output: any };
  Operation: { input: any; output: any };
  OrganizationId: { input: string; output: string };
  SafeId: { input: string; output: string };
  TemplateId: { input: any; output: any };
  TransactionHash: { input: TransactionHash; output: TransactionHash };
  TransactionId: { input: string; output: string };
  UserId: { input: string; output: string };
  WalletGroupId: { input: string; output: string };
  WalletId: { input: string; output: string };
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
  createWalletGroup: string;
};

export type CreateContactMutationVariables = Exact<{
  input: CreateContactInput;
}>;

export type CreateContactMutation = {
  __typename?: "Mutation";
  createContact:
    | {
        __typename: "ExternalContact";
        contactId: string;
        firstName: string;
        lastName: string;
        email: Email;
      }
    | {
        __typename: "InternalContact";
        contactId: string;
        firstName: string;
        lastName: string;
        email: Email;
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
        createdAt: string;
        walletId: string;
        name: string;
        address: Address;
        chainIds: Array<ChainId>;
        contact: {
          __typename?: "ExternalContact";
          createdAt: string;
          contactId: string;
          email: Email;
          firstName: string;
          lastName: string;
          orgName?: string | null;
        };
      }
    | {
        __typename: "InternalWallet";
        createdAt: string;
        walletId: string;
        name: string;
        address: Address;
        chainIds: Array<ChainId>;
        contact: {
          __typename?: "InternalContact";
          createdAt: string;
          contactId: string;
          email: Email;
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
        contactId: string;
        firstName: string;
        lastName: string;
        email: Email;
        orgName?: string | null;
        wallets: Array<{
          __typename?: "ExternalWallet";
          address: Address;
          name: string;
          walletId: string;
          chainIds: Array<ChainId>;
        }>;
      }
    | {
        __typename: "InternalContact";
        contactId: string;
        firstName: string;
        lastName: string;
        email: Email;
        orgName?: string | null;
        wallets: Array<{
          __typename?: "InternalWallet";
          address: Address;
          name: string;
          walletId: string;
          chainIds: Array<ChainId>;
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
        walletId: string;
        name: string;
        address: Address;
        chainIds: Array<ChainId>;
        contact: {
          __typename?: "ExternalContact";
          contactId: string;
          firstName: string;
          lastName: string;
        };
      }
    | {
        __typename?: "InternalWallet";
        walletId: string;
        name: string;
        address: Address;
        chainIds: Array<ChainId>;
        contact: {
          __typename?: "InternalContact";
          contactId: string;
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
        contactId: string;
        firstName: string;
        lastName: string;
        email: Email;
        orgName?: string | null;
      }
    | {
        __typename: "InternalContact";
        contactId: string;
        firstName: string;
        lastName: string;
        email: Email;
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
    id: string;
    name: string;
    wallets: Array<
      | {
          __typename?: "ExternalWallet";
          walletId: string;
          address: Address;
          name: string;
          createdAt: string;
          chainIds: Array<ChainId>;
          contact: {
            __typename: "ExternalContact";
            contactId: string;
            firstName: string;
            lastName: string;
            email: Email;
          };
        }
      | {
          __typename?: "InternalWallet";
          walletId: string;
          address: Address;
          name: string;
          createdAt: string;
          chainIds: Array<ChainId>;
          contact: {
            __typename: "InternalContact";
            contactId: string;
            firstName: string;
            lastName: string;
            email: Email;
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
    id: string;
    wallets?: Array<
      | {
          __typename: "ExternalWallet";
          createdAt: string;
          walletId: string;
          name: string;
          address: Address;
          chainIds: Array<ChainId>;
          contact: {
            __typename?: "ExternalContact";
            contactId: string;
            createdAt: string;
            email: Email;
            firstName: string;
            lastName: string;
            orgName?: string | null;
          };
        }
      | {
          __typename: "InternalWallet";
          createdAt: string;
          walletId: string;
          name: string;
          address: Address;
          chainIds: Array<ChainId>;
          contact: {
            __typename?: "InternalContact";
            contactId: string;
            createdAt: string;
            email: Email;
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
  addWalletsToGroup: string;
};

export type GrantAccessMutationVariables = Exact<{
  input: GrantAccessInput;
}>;

export type GrantAccessMutation = {
  __typename?: "Mutation";
  grantAccess: {
    __typename?: "AccessList";
    email: Email;
    firstName: string;
    lastName: string;
  };
};

export type AccessListQueryVariables = Exact<{ [key: string]: never }>;

export type AccessListQuery = {
  __typename?: "Query";
  accessList: Array<{
    __typename?: "AccessList";
    email: Email;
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
    email: Email;
    firstName: string;
    lastName: string;
  };
};

export type AuthUserQueryVariables = Exact<{ [key: string]: never }>;

export type AuthUserQuery = {
  __typename?: "Query";
  user?: { __typename?: "User"; id: string } | null;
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
    transactionId: string;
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
      to: Address;
      value: bigint;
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
      from: Address;
      to: Address;
      value: string;
      tokenAddress: string;
    }> | null;
    outgoingTransfers?: Array<{
      __typename?: "ExecutionDetailsTransfer";
      from: Address;
      to: Address;
      value: string;
      tokenAddress: string;
    }> | null;
    removePositionStats?: {
      __typename?: "RemovePositionStats";
      totalLiquidityBefore: string;
      removedLiquidity: string;
      receivedTokens: Array<{
        __typename?: "TokenDetails";
        tokenAddress: Address;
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
        from: Address;
        to: Address;
        value: string;
        tokenAddress: string;
      }> | null;
      outgoingTransfers?: Array<{
        __typename?: "ExecutionDetailsTransfer";
        from: Address;
        to: Address;
        value: string;
        tokenAddress: string;
      }> | null;
      removePositionStats?: {
        __typename?: "RemovePositionStats";
        totalLiquidityBefore: string;
        removedLiquidity: string;
        receivedTokens: Array<{
          __typename?: "TokenDetails";
          tokenAddress: Address;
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
        from: Address;
        to: Address;
        value: string;
        tokenAddress: string;
      }> | null;
      outgoingTransfers?: Array<{
        __typename?: "ExecutionDetailsTransfer";
        from: Address;
        to: Address;
        value: string;
        tokenAddress: string;
      }> | null;
      removePositionStats?: {
        __typename?: "RemovePositionStats";
        totalLiquidityBefore: string;
        removedLiquidity: string;
        receivedTokens: Array<{
          __typename?: "TokenDetails";
          tokenAddress: Address;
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
  valueLimit: bigint;
};

export type AllowlistPolicyFragmentFragment = {
  __typename?: "AllowlistPolicy";
  target: Address;
  policyHash: string;
  functionAccesses: Array<{
    __typename?: "FunctionAccess";
    sig: string;
    valueLimit: bigint;
  }>;
};

export type SpendingLimitFragmentFragment = {
  __typename?: "TransferControls";
  tokenAddress: Address;
  destinations: Array<Address>;
  spendingLimits: Array<{
    __typename?: "SpendingLimit";
    valueLimit: bigint;
    timePeriod: TimePeriod;
    approvals: bigint;
  }>;
};

export type SwapLimitFragmentFragment = {
  __typename?: "SwapLimit";
  inputTokenAmount: bigint;
  outputToken: Address;
  timePeriod: TimePeriod;
};

export type SwapPolicyFragmentFragment = {
  __typename?: "SwapPolicy";
  inputToken: Address;
  swapLimits: Array<{
    __typename?: "SwapLimit";
    inputTokenAmount: bigint;
    outputToken: Address;
    timePeriod: TimePeriod;
  }>;
};

export type SetContractAccessFragmentFragment = {
  __typename: "SetContractAccess";
  groupId: string;
  target: Address;
  allowed: boolean;
};

export type SetAccessListFragmentFragment = {
  __typename: "SetAccessList";
  groupId: string;
  target: Address;
  functionAccesses: Array<{
    __typename?: "FunctionAccess";
    sig: string;
    valueLimit: bigint;
  }>;
};

export type AddSwapLimitsFragmentFragment = {
  __typename: "AddSwapLimits";
  groupId: string;
  inputToken: Address;
  limits: Array<{
    __typename?: "SwapLimit";
    inputTokenAmount: bigint;
    outputToken: Address;
    timePeriod: TimePeriod;
  }>;
};

export type CompactSafeFieldsFragment = {
  __typename: "Safe";
  safeId: string;
  organizationId: string;
  name: string;
  safeAddress: Address;
  ownerAddresses: Array<string>;
  approvalThreshold: number;
  currentNonce: number;
  recommendedNonce: number;
  chainId: ChainId;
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
    contractAddress: Address;
    priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
  };
};

export type PolicyFragmentFragment = {
  __typename?: "PolicyRules";
  groupId: string;
  delegates: Array<Address>;
  transferControls: Array<{
    __typename?: "TransferControls";
    tokenAddress: Address;
    destinations: Array<Address>;
    spendingLimits: Array<{
      __typename?: "SpendingLimit";
      valueLimit: bigint;
      timePeriod: TimePeriod;
      approvals: bigint;
    }>;
  }>;
  allowlistPolicies: Array<{
    __typename?: "AllowlistPolicy";
    target: Address;
    policyHash: string;
    functionAccesses: Array<{
      __typename?: "FunctionAccess";
      sig: string;
      valueLimit: bigint;
    }>;
  }>;
  swapPolicies: Array<{
    __typename?: "SwapPolicy";
    inputToken: Address;
    swapLimits: Array<{
      __typename?: "SwapLimit";
      inputTokenAmount: bigint;
      outputToken: Address;
      timePeriod: TimePeriod;
    }>;
  }>;
};

export type OwnerSwapDetailsFragment = {
  __typename?: "OwnerSwap";
  swap: {
    __typename?: "SwapData";
    sellToken: Address;
    buyToken: Address;
    sellAmount: bigint;
    buyAmount?: bigint | null;
    recipient: Address;
    type: SwapType;
  };
};

export type DelegateSwapDetailsFragment = {
  __typename?: "DelegateSwap";
  swap: {
    __typename?: "SwapData";
    sellToken: Address;
    buyToken: Address;
    sellAmount: bigint;
    buyAmount?: bigint | null;
    recipient: Address;
    type: SwapType;
  };
};

export type AutomationExecutionDetailsFragment = {
  __typename: "AutomationExecutionDetailsRes";
  gasFee: string;
  blockTimestamp?: number | null;
  incomingTransfers?: Array<{
    __typename?: "ExecutionDetailsTransfer";
    from: Address;
    to: Address;
    value: string;
    tokenAddress: string;
  }> | null;
  outgoingTransfers?: Array<{
    __typename?: "ExecutionDetailsTransfer";
    from: Address;
    to: Address;
    value: string;
    tokenAddress: string;
  }> | null;
  removePositionStats?: {
    __typename?: "RemovePositionStats";
    totalLiquidityBefore: string;
    removedLiquidity: string;
    receivedTokens: Array<{
      __typename?: "TokenDetails";
      tokenAddress: Address;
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
  createdAt: string;
  safe: {
    __typename: "Safe";
    safeId: string;
    organizationId: string;
    name: string;
    safeAddress: Address;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: ChainId;
    state: SafeState;
  };
  signatures: Array<{
    __typename?: "SafeIntentSignature";
    walletId: string;
    createdAt?: string | null;
    walletName?: string | null;
    walletAddress: Address;
    userId?: string | null;
  }>;
  createdBy: {
    __typename?: "User";
    id: string;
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
  createdAt: string;
  status: TransactionStatus;
  transactionId: string;
  createdBy: {
    __typename?: "User";
    id: string;
    firstName: string;
    lastName: string;
    email: Email;
  };
  confirmationDetails: {
    __typename?: "TransactionConfirmationDetails";
    confirmationsRequired: number;
    callerOwners: Array<Address>;
    confirmations: Array<{
      __typename?: "Confirmation";
      signature: string;
      signerClassification: SignerClassification;
      createdAt: string;
      wallet:
        | {
            __typename: "ExternalWallet";
            createdAt: string;
            walletId: string;
            address: Address;
            name: string;
            contact: {
              __typename: "ExternalContact";
              contactId: string;
              firstName: string;
              lastName: string;
              orgName?: string | null;
              orgAddress?: string | null;
            };
          }
        | {
            __typename: "InternalWallet";
            createdAt: string;
            walletId: string;
            address: Address;
            name: string;
            contact: {
              __typename: "InternalContact";
              contactId: string;
              firstName: string;
              lastName: string;
              createdAt: string;
            };
          };
    }>;
  };
  executionDetails?: {
    __typename?: "TransactionExecutionDetails";
    executedAt: string;
    transactionHash: string;
  } | null;
  safe: {
    __typename: "Safe";
    safeId: string;
    organizationId: string;
    name: string;
    safeAddress: Address;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: ChainId;
    state: SafeState;
    balances: Array<{
      __typename?: "Balance";
      assetBalance: string;
      asset: {
        __typename?: "Asset";
        symbol: string;
        name: string;
        decimals: number;
        contractAddress: Address;
        priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
      };
    }>;
  };
  txData: {
    __typename?: "TransactionData";
    to: Address;
    value: bigint;
    data: string;
    operation: any;
  };
};

export type ConfirmationDetailsFragment = {
  __typename?: "TransactionConfirmationDetails";
  confirmationsRequired: number;
  callerOwners: Array<Address>;
  confirmations: Array<{
    __typename?: "Confirmation";
    signature: string;
    signerClassification: SignerClassification;
    createdAt: string;
    wallet:
      | {
          __typename: "ExternalWallet";
          createdAt: string;
          walletId: string;
          address: Address;
          name: string;
          contact: {
            __typename: "ExternalContact";
            contactId: string;
            firstName: string;
            lastName: string;
            orgName?: string | null;
            orgAddress?: string | null;
          };
        }
      | {
          __typename: "InternalWallet";
          createdAt: string;
          walletId: string;
          address: Address;
          name: string;
          contact: {
            __typename: "InternalContact";
            contactId: string;
            firstName: string;
            lastName: string;
            createdAt: string;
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
    | { __typename: "OwnerTransfer"; transactionId: string }
    | { __typename: "RejectTransaction"; transactionId: string }
    | { __typename?: "SafeOwnershipUpdateTransaction" }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: string;
        taskId?: TransactionHash | null;
        name?: string | null;
        safeInfo: {
          __typename?: "Safe";
          safeId: string;
          safeAddress: Address;
          chainId: ChainId;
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
    chainId: ChainId;
    to: Address;
    value: string;
    data: string;
    operation: any;
    organizationId: string;
    name: string;
    createdAt: string;
    createdBy: {
      __typename?: "User";
      id: string;
      firstName: string;
      lastName: string;
      email: Email;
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
    updatedAt: string;
  };
};

export type TemplateFieldsFragment = {
  __typename?: "Template";
  id: any;
  chainId: ChainId;
  to: Address;
  value: string;
  data: string;
  operation: any;
  organizationId: string;
  name: string;
  createdAt: string;
  createdBy: {
    __typename?: "User";
    id: string;
    firstName: string;
    lastName: string;
    email: Email;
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
    chainId: ChainId;
    to: Address;
    value: string;
    data: string;
    operation: any;
    organizationId: string;
    name: string;
    createdAt: string;
    createdBy: {
      __typename?: "User";
      id: string;
      firstName: string;
      lastName: string;
      email: Email;
    };
  };
};

export type UserOrganizationsQueryVariables = Exact<{ [key: string]: never }>;

export type UserOrganizationsQuery = {
  __typename?: "Query";
  userOrganizations: Array<{ __typename?: "Organization"; id: string }>;
};

export type GetAutomationQueryVariables = Exact<{
  automationManagerAddress: Scalars["Address"]["input"];
  safeAddress: Scalars["Address"]["input"];
  automationNonce: Scalars["BigInt"]["input"];
  chainId: Scalars["ChainId"]["input"];
}>;

export type GetAutomationQuery = {
  __typename?: "Query";
  automation: { __typename?: "SimpleAutomationStruct"; status: bigint };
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
    taskId: TransactionHash;
    canExec: boolean;
    errorMessage?: string | null;
    blockTimestamp: string;
    automationManagerAddress?: Address | null;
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
  acceptInvite: { __typename?: "User"; id: string; email: Email };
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
    email: Email;
  };
};

export type UserPendingOrgInvitationsQueryVariables = Exact<{
  email: Scalars["Email"]["input"];
}>;

export type UserPendingOrgInvitationsQuery = {
  __typename?: "Query";
  userPendingInvitations: Array<{
    __typename?: "Invitation";
    id: string;
    firstName: string;
    lastName: string;
    email: Email;
    status: InvitationStatus;
    expiry: string;
    role: { __typename?: "Role"; name: RoleType };
    organization: { __typename?: "Organization"; name: string; id: string };
    invitedByUser: {
      __typename?: "User";
      email: Email;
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
  createOrganization: { __typename?: "Organization"; name: string; id: string };
};

export type RegisterMutationVariables = Exact<{
  input: RegisterUserInput;
}>;

export type RegisterMutation = {
  __typename?: "Mutation";
  register: { __typename?: "User"; firstName: string; id: string };
};

export type InviteUsersMutationVariables = Exact<{
  input: Array<InviteUserInput> | InviteUserInput;
  organizationId: Scalars["OrganizationId"]["input"];
}>;

export type InviteUsersMutation = {
  __typename?: "Mutation";
  inviteUsers: Array<{ __typename?: "Invitation"; email: Email }>;
};

export type OrganizationDataQueryVariables = Exact<{
  input: Scalars["OrganizationId"]["input"];
}>;

export type OrganizationDataQuery = {
  __typename?: "Query";
  organization: {
    __typename?: "Organization";
    name: string;
    id: string;
    members?: Array<{
      __typename?: "Member";
      status: MemberStatus;
      user: {
        __typename?: "User";
        id: string;
        email: Email;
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

export type UpdateSafeMutation = {
  __typename?: "Mutation";
  updateSafe: string;
};

export type ImportSafeMutationVariables = Exact<{
  input: ImportSafeInput;
}>;

export type ImportSafeMutation = {
  __typename?: "Mutation";
  importSafe: {
    __typename: "Safe";
    safeId: string;
    organizationId: string;
    name: string;
    safeAddress: Address;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: ChainId;
    balances: Array<{
      __typename?: "Balance";
      assetBalance: string;
      asset: {
        __typename?: "Asset";
        symbol: string;
        name: string;
        decimals: number;
        contractAddress: Address;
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
      delegates: Array<Address>;
      transferControls: Array<{
        __typename?: "TransferControls";
        tokenAddress: Address;
        destinations: Array<Address>;
        spendingLimits: Array<{
          __typename?: "SpendingLimit";
          valueLimit: bigint;
          timePeriod: TimePeriod;
          approvals: bigint;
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
    safeId: string;
    organizationId: string;
    name: string;
    safeAddress: Address;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: ChainId;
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
    safeId: string;
    organizationId: string;
    name: string;
    safeAddress: Address;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: ChainId;
    state: SafeState;
    balances: Array<{
      __typename?: "Balance";
      assetBalance: string;
      asset: {
        __typename?: "Asset";
        symbol: string;
        name: string;
        decimals: number;
        contractAddress: Address;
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
    id: string;
    safes?: Array<{
      __typename: "Safe";
      delegateAddresses: Array<string>;
      safeId: string;
      organizationId: string;
      name: string;
      safeAddress: Address;
      ownerAddresses: Array<string>;
      approvalThreshold: number;
      currentNonce: number;
      recommendedNonce: number;
      chainId: ChainId;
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
    safeId: string;
    organizationId: string;
    name: string;
    safeAddress: Address;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: ChainId;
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
    safeId: string;
    organizationId: string;
    name: string;
    safeAddress: Address;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: ChainId;
    state: SafeState;
    balances: Array<{
      __typename?: "Balance";
      assetBalance: string;
      asset: {
        __typename?: "Asset";
        symbol: string;
        name: string;
        decimals: number;
        contractAddress: Address;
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
    safeId: string;
    organizationId: string;
    name: string;
    safeAddress: Address;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: ChainId;
    state: SafeState;
    policy: Array<{
      __typename?: "PolicyRules";
      groupId: string;
      delegates: Array<Address>;
      transferControls: Array<{
        __typename?: "TransferControls";
        tokenAddress: Address;
        destinations: Array<Address>;
        spendingLimits: Array<{
          __typename?: "SpendingLimit";
          valueLimit: bigint;
          timePeriod: TimePeriod;
          approvals: bigint;
        }>;
      }>;
      allowlistPolicies: Array<{
        __typename?: "AllowlistPolicy";
        target: Address;
        policyHash: string;
        functionAccesses: Array<{
          __typename?: "FunctionAccess";
          sig: string;
          valueLimit: bigint;
        }>;
      }>;
      swapPolicies: Array<{
        __typename?: "SwapPolicy";
        inputToken: Address;
        swapLimits: Array<{
          __typename?: "SwapLimit";
          inputTokenAmount: bigint;
          outputToken: Address;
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
        contractAddress: Address;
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
    safeId: string;
    organizationId: string;
    name: string;
    safeAddress: Address;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: ChainId;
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
    safeId: string;
    organizationId: string;
    name: string;
    safeAddress: Address;
    ownerAddresses: Array<string>;
    approvalThreshold: number;
    currentNonce: number;
    recommendedNonce: number;
    chainId: ChainId;
    state: SafeState;
    policy: Array<{
      __typename?: "PolicyRules";
      groupId: string;
      delegates: Array<Address>;
      transferControls: Array<{
        __typename?: "TransferControls";
        tokenAddress: Address;
        destinations: Array<Address>;
        spendingLimits: Array<{
          __typename?: "SpendingLimit";
          valueLimit: bigint;
          timePeriod: TimePeriod;
          approvals: bigint;
        }>;
      }>;
      allowlistPolicies: Array<{
        __typename?: "AllowlistPolicy";
        target: Address;
        policyHash: string;
        functionAccesses: Array<{
          __typename?: "FunctionAccess";
          sig: string;
          valueLimit: bigint;
        }>;
      }>;
      swapPolicies: Array<{
        __typename?: "SwapPolicy";
        inputToken: Address;
        swapLimits: Array<{
          __typename?: "SwapLimit";
          inputTokenAmount: bigint;
          outputToken: Address;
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
  updateOrganization: string;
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
  updateUser: { __typename?: "User"; id: string };
};

export type GetApiKeysQueryVariables = Exact<{ [key: string]: never }>;

export type GetApiKeysQuery = {
  __typename?: "Query";
  apiKeys: Array<{
    __typename?: "ApiKey";
    id: any;
    name: string;
    key: string;
    lastUsed?: string | null;
    createdAt: string;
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
    createdAt: string;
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
  inviteUsers: Array<{ __typename?: "Invitation"; email: Email }>;
};

export type PendingEmailInvitationsQueryVariables = Exact<{
  orgId: Scalars["OrganizationId"]["input"];
}>;

export type PendingEmailInvitationsQuery = {
  __typename?: "Query";
  pendingInvitations: {
    __typename?: "PendingInvitationsResponse";
    invitations: Array<{ __typename?: "Invitation"; email: Email }>;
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
    email: Email;
    status: InvitationStatus;
    role: { __typename?: "Role"; name: RoleType };
  };
};

export type DeleteInviteMutationVariables = Exact<{
  id: Scalars["InvitationId"]["input"];
}>;

export type DeleteInviteMutation = {
  __typename?: "Mutation";
  deleteInvite: string;
};

export type ResendInviteMutationVariables = Exact<{
  id: Scalars["InvitationId"]["input"];
}>;

export type ResendInviteMutation = {
  __typename?: "Mutation";
  resendInvite: string;
};

export type DeactivateMemberMutationVariables = Exact<{
  input: UpdateMemberStatusInput;
}>;

export type DeactivateMemberMutation = {
  __typename?: "Mutation";
  deactivateMember: string;
};

export type ActivateMemberMutationVariables = Exact<{
  input: UpdateMemberStatusInput;
}>;

export type ActivateMemberMutation = {
  __typename?: "Mutation";
  activateMember: string;
};

export type UpdateMemberRoleMutationVariables = Exact<{
  input: UpdateMemberRoleInput;
}>;

export type UpdateMemberRoleMutation = {
  __typename?: "Mutation";
  updateMemberRole: string;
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
      id: string;
      email: Email;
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
    joinedAt: string;
    status: MemberStatus;
    role: { __typename?: "Role"; name: RoleType };
    user: {
      __typename?: "User";
      id: string;
      firstName: string;
      lastName: string;
      email: Email;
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
        transactionId: string;
        transactionIndex: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: string;
            wallet:
              | {
                  __typename?: "ExternalWallet";
                  walletId: string;
                  address: Address;
                }
              | {
                  __typename?: "InternalWallet";
                  walletId: string;
                  address: Address;
                };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "DelegateSmartContractTransaction";
        transactionId: string;
        transactionIndex: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: string;
            wallet:
              | {
                  __typename?: "ExternalWallet";
                  walletId: string;
                  address: Address;
                }
              | {
                  __typename?: "InternalWallet";
                  walletId: string;
                  address: Address;
                };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "DelegateSwap";
        transactionId: string;
        transactionIndex: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: string;
            wallet:
              | {
                  __typename?: "ExternalWallet";
                  walletId: string;
                  address: Address;
                }
              | {
                  __typename?: "InternalWallet";
                  walletId: string;
                  address: Address;
                };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "DelegateTransfer";
        transactionId: string;
        transactionIndex: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: string;
            wallet:
              | {
                  __typename?: "ExternalWallet";
                  walletId: string;
                  address: Address;
                }
              | {
                  __typename?: "InternalWallet";
                  walletId: string;
                  address: Address;
                };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "OwnerBatchTransaction";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: string;
            wallet:
              | {
                  __typename?: "ExternalWallet";
                  walletId: string;
                  address: Address;
                }
              | {
                  __typename?: "InternalWallet";
                  walletId: string;
                  address: Address;
                };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "OwnerSmartContractTransaction";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: string;
            wallet:
              | {
                  __typename?: "ExternalWallet";
                  walletId: string;
                  address: Address;
                }
              | {
                  __typename?: "InternalWallet";
                  walletId: string;
                  address: Address;
                };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "OwnerSwap";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: string;
            wallet:
              | {
                  __typename?: "ExternalWallet";
                  walletId: string;
                  address: Address;
                }
              | {
                  __typename?: "InternalWallet";
                  walletId: string;
                  address: Address;
                };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "OwnerTransfer";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: string;
            wallet:
              | {
                  __typename?: "ExternalWallet";
                  walletId: string;
                  address: Address;
                }
              | {
                  __typename?: "InternalWallet";
                  walletId: string;
                  address: Address;
                };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "RejectTransaction";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: string;
            wallet:
              | {
                  __typename?: "ExternalWallet";
                  walletId: string;
                  address: Address;
                }
              | {
                  __typename?: "InternalWallet";
                  walletId: string;
                  address: Address;
                };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "SafeOwnershipUpdateTransaction";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: string;
            wallet:
              | {
                  __typename?: "ExternalWallet";
                  walletId: string;
                  address: Address;
                }
              | {
                  __typename?: "InternalWallet";
                  walletId: string;
                  address: Address;
                };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        type?: AutomationTxType | null;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: string;
            wallet:
              | {
                  __typename?: "ExternalWallet";
                  walletId: string;
                  address: Address;
                }
              | {
                  __typename?: "InternalWallet";
                  walletId: string;
                  address: Address;
                };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "UpdatePolicyTransaction";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: string;
            wallet:
              | {
                  __typename?: "ExternalWallet";
                  walletId: string;
                  address: Address;
                }
              | {
                  __typename?: "InternalWallet";
                  walletId: string;
                  address: Address;
                };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
      }
    | {
        __typename: "WalletConnectTransaction";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            createdAt: string;
            wallet:
              | {
                  __typename?: "ExternalWallet";
                  walletId: string;
                  address: Address;
                }
              | {
                  __typename?: "InternalWallet";
                  walletId: string;
                  address: Address;
                };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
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
    | { __typename: "ZeroExSwapPrice"; buyAmount: bigint; sellAmount: bigint };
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
    transactionId: string;
  } | null;
};

export type CreateCustomAbiMutationVariables = Exact<{
  input: CreateCustomAbiInput;
}>;

export type CreateCustomAbiMutation = {
  __typename?: "Mutation";
  createCustomAbi: { __typename?: "CustomAbi"; contractAddress: Address };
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
    id?: string | null;
    abi: string;
    chainId: ChainId;
    contractAddress: Address;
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
    to: Address;
    value: bigint;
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
    nextTransactionIndex: bigint;
    approvalThreshold: bigint;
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
    nextTransactionIndex: bigint;
    approvalThreshold: bigint;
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
    nextTransactionIndex: bigint;
    approvalThreshold: bigint;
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
    nextTransactionIndex: bigint;
    approvalThreshold: bigint;
    policyRules: { __typename?: "PolicyRules"; groupId: string };
  };
};

export type ProposeDelegateTransactionMutationVariables = Exact<{
  input: ProposeDelegateTransactionInput;
}>;

export type ProposeDelegateTransactionMutation = {
  __typename?: "Mutation";
  proposeDelegateTransaction:
    | { __typename?: "DelegateBatchTransaction"; transactionId: string }
    | { __typename?: "DelegateSmartContractTransaction"; transactionId: string }
    | { __typename?: "DelegateSwap"; transactionId: string }
    | { __typename?: "DelegateTransfer"; transactionId: string };
};

export type ProposeOwnerTransactionMutationVariables = Exact<{
  input: ProposeOwnerTransactionInput;
}>;

export type ProposeOwnerTransactionMutation = {
  __typename?: "Mutation";
  proposeOwnerTransaction:
    | { __typename?: "OwnerBatchTransaction"; transactionId: string }
    | { __typename?: "OwnerSmartContractTransaction"; transactionId: string }
    | { __typename?: "OwnerSwap"; transactionId: string }
    | { __typename?: "OwnerTransfer"; transactionId: string }
    | { __typename?: "RejectTransaction"; transactionId: string }
    | { __typename?: "SafeOwnershipUpdateTransaction"; transactionId: string }
    | { __typename?: "StartAutomationTransaction"; transactionId: string }
    | { __typename?: "UpdatePolicyTransaction"; transactionId: string }
    | { __typename?: "WalletConnectTransaction"; transactionId: string };
};

export type ProposeUpdateAutomationTransactionMutationVariables = Exact<{
  input: ProposeUpdateAutomationInput;
}>;

export type ProposeUpdateAutomationTransactionMutation = {
  __typename?: "Mutation";
  proposeUpdateAutomationTransaction: {
    __typename?: "TransactionIdResponse";
    transactionId: string;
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
    | { __typename?: "DelegateBatchTransaction"; transactionId: string }
    | { __typename?: "DelegateSmartContractTransaction"; transactionId: string }
    | { __typename?: "DelegateSwap"; transactionId: string }
    | { __typename?: "DelegateTransfer"; transactionId: string };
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
    createdAt: string;
    safe: {
      __typename: "Safe";
      safeId: string;
      organizationId: string;
      name: string;
      safeAddress: Address;
      ownerAddresses: Array<string>;
      approvalThreshold: number;
      currentNonce: number;
      recommendedNonce: number;
      chainId: ChainId;
      state: SafeState;
    };
    signatures: Array<{
      __typename?: "SafeIntentSignature";
      walletId: string;
      createdAt?: string | null;
      walletName?: string | null;
      walletAddress: Address;
      userId?: string | null;
    }>;
    createdBy: {
      __typename?: "User";
      id: string;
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
    createdAt: string;
    safe: {
      __typename: "Safe";
      safeId: string;
      organizationId: string;
      name: string;
      safeAddress: Address;
      ownerAddresses: Array<string>;
      approvalThreshold: number;
      currentNonce: number;
      recommendedNonce: number;
      chainId: ChainId;
      state: SafeState;
    };
    signatures: Array<{
      __typename?: "SafeIntentSignature";
      walletId: string;
      createdAt?: string | null;
      walletName?: string | null;
      walletAddress: Address;
      userId?: string | null;
    }>;
    createdBy: {
      __typename?: "User";
      id: string;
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
      createdAt: string;
      safe: {
        __typename: "Safe";
        safeId: string;
        organizationId: string;
        name: string;
        safeAddress: Address;
        ownerAddresses: Array<string>;
        approvalThreshold: number;
        currentNonce: number;
        recommendedNonce: number;
        chainId: ChainId;
        state: SafeState;
      };
      signatures: Array<{
        __typename?: "SafeIntentSignature";
        walletId: string;
        createdAt?: string | null;
        walletName?: string | null;
        walletAddress: Address;
        userId?: string | null;
      }>;
      createdBy: {
        __typename?: "User";
        id: string;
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
        transactionId: string;
        createdAt: string;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "DelegateSmartContractTransaction";
        transactionId: string;
        createdAt: string;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "DelegateSwap";
        transactionId: string;
        createdAt: string;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "DelegateTransfer";
        transactionId: string;
        createdAt: string;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "OwnerBatchTransaction";
        transactionId: string;
        createdAt: string;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "OwnerSmartContractTransaction";
        transactionId: string;
        createdAt: string;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "OwnerSwap";
        transactionId: string;
        createdAt: string;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "OwnerTransfer";
        transactionId: string;
        createdAt: string;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "RejectTransaction";
        transactionId: string;
        createdAt: string;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "SafeOwnershipUpdateTransaction";
        transactionId: string;
        createdAt: string;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: string;
        createdAt: string;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "UpdatePolicyTransaction";
        transactionId: string;
        createdAt: string;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                  };
                };
          }>;
        };
      }
    | {
        __typename: "WalletConnectTransaction";
        transactionId: string;
        createdAt: string;
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            signature: string;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                }
              | {
                  __typename: "InternalWallet";
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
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
        transactionId: string;
        transactionIndex: number;
        delegateAddress: Address;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<Address>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    createdAt: string;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: string;
          organizationId: string;
          name: string;
          safeAddress: Address;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: ChainId;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: Address;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
      }
    | {
        __typename: "DelegateSmartContractTransaction";
        transactionId: string;
        transactionIndex: number;
        delegateAddress: Address;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<Address>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    createdAt: string;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: string;
          organizationId: string;
          name: string;
          safeAddress: Address;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: ChainId;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: Address;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
      }
    | {
        __typename: "DelegateSwap";
        transactionId: string;
        transactionIndex: number;
        delegateAddress: Address;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<Address>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    createdAt: string;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: string;
          organizationId: string;
          name: string;
          safeAddress: Address;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: ChainId;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: Address;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
        swap: {
          __typename?: "SwapData";
          sellToken: Address;
          buyToken: Address;
          sellAmount: bigint;
          buyAmount?: bigint | null;
          recipient: Address;
          type: SwapType;
        };
      }
    | {
        __typename: "DelegateTransfer";
        transactionId: string;
        transactionIndex: number;
        delegateAddress: Address;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        transfer: {
          __typename?: "TransferData";
          amount: bigint;
          toAddress: Address;
          tokenAddress: Address;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<Address>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    createdAt: string;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: string;
          organizationId: string;
          name: string;
          safeAddress: Address;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: ChainId;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: Address;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
      }
    | {
        __typename: "OwnerBatchTransaction";
        transactionId: string;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<Address>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    createdAt: string;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: string;
          organizationId: string;
          name: string;
          safeAddress: Address;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: ChainId;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: Address;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
      }
    | {
        __typename: "OwnerSmartContractTransaction";
        transactionId: string;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<Address>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    createdAt: string;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: string;
          organizationId: string;
          name: string;
          safeAddress: Address;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: ChainId;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: Address;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
      }
    | {
        __typename: "OwnerSwap";
        transactionId: string;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<Address>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    createdAt: string;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: string;
          organizationId: string;
          name: string;
          safeAddress: Address;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: ChainId;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: Address;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
        swap: {
          __typename?: "SwapData";
          sellToken: Address;
          buyToken: Address;
          sellAmount: bigint;
          buyAmount?: bigint | null;
          recipient: Address;
          type: SwapType;
        };
      }
    | {
        __typename: "OwnerTransfer";
        transactionId: string;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        transfer: {
          __typename?: "TransferData";
          amount: bigint;
          toAddress: Address;
          tokenAddress: Address;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<Address>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    createdAt: string;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: string;
          organizationId: string;
          name: string;
          safeAddress: Address;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: ChainId;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: Address;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
      }
    | {
        __typename: "RejectTransaction";
        transactionId: string;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<Address>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    createdAt: string;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: string;
          organizationId: string;
          name: string;
          safeAddress: Address;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: ChainId;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: Address;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
      }
    | {
        __typename: "SafeOwnershipUpdateTransaction";
        ownersToAdd?: Array<Address> | null;
        ownersToRemove?: Array<Address> | null;
        newThreshold?: number | null;
        transactionId: string;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<Address>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    createdAt: string;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: string;
          organizationId: string;
          name: string;
          safeAddress: Address;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: ChainId;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: Address;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
      }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: string;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        type?: AutomationTxType | null;
        taskId?: TransactionHash | null;
        name?: string | null;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<Address>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    createdAt: string;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: string;
          organizationId: string;
          name: string;
          safeAddress: Address;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: ChainId;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: Address;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
      }
    | {
        __typename: "UpdatePolicyTransaction";
        transactionId: string;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        policyChanges: Array<
          | {
              __typename: "AddDelegatesToGroup";
              delegates: Array<Address>;
              groupId: string;
            }
          | {
              __typename: "AddDestinations";
              token: Address;
              destinations: Array<Address>;
              groupId: string;
            }
          | {
              __typename: "AddGroupPolicyAccess";
              policies: Array<Address>;
              groupId: string;
            }
          | { __typename: "AddGroupToSafe"; groupId: string }
          | {
              __typename: "AddSpendingLimits";
              token: Address;
              groupId: string;
              limits: Array<{
                __typename?: "SpendingLimit";
                valueLimit: bigint;
                approvals: bigint;
                timePeriod: TimePeriod;
              }>;
            }
          | {
              __typename: "AddSwapLimits";
              groupId: string;
              inputToken: Address;
              limits: Array<{
                __typename?: "SwapLimit";
                inputTokenAmount: bigint;
                outputToken: Address;
                timePeriod: TimePeriod;
              }>;
            }
          | { __typename: "InitializeEditor"; groupId: string }
          | {
              __typename: "RemoveDelegatesFromGroup";
              delegates: Array<Address>;
              groupId: string;
            }
          | {
              __typename: "RemoveDestinations";
              token: Address;
              destinations: Array<Address>;
              groupId: string;
            }
          | { __typename: "RemoveGroupFromSafe"; groupId: string }
          | {
              __typename: "RemoveGroupPolicyAccess";
              policies: Array<Address>;
              groupId: string;
            }
          | {
              __typename: "SetAccessList";
              groupId: string;
              target: Address;
              functionAccesses: Array<{
                __typename?: "FunctionAccess";
                sig: string;
                valueLimit: bigint;
              }>;
            }
          | {
              __typename: "SetContractAccess";
              groupId: string;
              target: Address;
              allowed: boolean;
            }
        >;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<Address>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    createdAt: string;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: string;
          organizationId: string;
          name: string;
          safeAddress: Address;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: ChainId;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: Address;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
        };
      }
    | {
        __typename: "WalletConnectTransaction";
        transactionId: string;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        pairingTopic: string;
        topic: string;
        eventId?: string | null;
        sourceName: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmationsRequired: number;
          callerOwners: Array<Address>;
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  address: Address;
                  name: string;
                  contact: {
                    __typename: "InternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    createdAt: string;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: string;
          organizationId: string;
          name: string;
          safeAddress: Address;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: ChainId;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: Address;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
          createdAt: string;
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
        createdAt: string;
        safe: {
          __typename: "Safe";
          safeId: string;
          organizationId: string;
          name: string;
          safeAddress: Address;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: ChainId;
          state: SafeState;
        };
        signatures: Array<{
          __typename?: "SafeIntentSignature";
          walletId: string;
          createdAt?: string | null;
          walletName?: string | null;
          walletAddress: Address;
          userId?: string | null;
        }>;
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
        };
      }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: string;
        nonce: number;
        safeTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        type?: AutomationTxType | null;
        taskId?: TransactionHash | null;
        name?: string | null;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: string;
          organizationId: string;
          name: string;
          safeAddress: Address;
          ownerAddresses: Array<string>;
          approvalThreshold: number;
          currentNonce: number;
          recommendedNonce: number;
          chainId: ChainId;
          state: SafeState;
          balances: Array<{
            __typename?: "Balance";
            assetBalance: string;
            asset: {
              __typename?: "Asset";
              symbol: string;
              name: string;
              decimals: number;
              contractAddress: Address;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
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
        transactionId: string;
        transactionIndex: number;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<Address>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  name: string;
                  address: Address;
                  createdAt: string;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  name: string;
                  address: Address;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: string;
                    contactId: string;
                    email: Email;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: string;
          name: string;
          safeAddress: Address;
          approvalThreshold: number;
          chainId: ChainId;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "DelegateSmartContractTransaction";
        transactionId: string;
        transactionIndex: number;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<Address>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  name: string;
                  address: Address;
                  createdAt: string;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  name: string;
                  address: Address;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: string;
                    contactId: string;
                    email: Email;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: string;
          name: string;
          safeAddress: Address;
          approvalThreshold: number;
          chainId: ChainId;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "DelegateSwap";
        transactionId: string;
        transactionIndex: number;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<Address>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  name: string;
                  address: Address;
                  createdAt: string;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  name: string;
                  address: Address;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: string;
                    contactId: string;
                    email: Email;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: string;
          name: string;
          safeAddress: Address;
          approvalThreshold: number;
          chainId: ChainId;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
        };
        swap: {
          __typename?: "SwapData";
          sellToken: Address;
          buyToken: Address;
          sellAmount: bigint;
          buyAmount?: bigint | null;
          recipient: Address;
          type: SwapType;
        };
      }
    | {
        __typename: "DelegateTransfer";
        transactionId: string;
        transactionIndex: number;
        delegateTxHash: string;
        status: TransactionStatus;
        createdAt: string;
        transfer: {
          __typename?: "TransferData";
          amount: bigint;
          toAddress: Address;
          tokenAddress: Address;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<Address>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  name: string;
                  address: Address;
                  createdAt: string;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  name: string;
                  address: Address;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: string;
                    contactId: string;
                    email: Email;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: string;
          name: string;
          safeAddress: Address;
          approvalThreshold: number;
          chainId: ChainId;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "OwnerBatchTransaction";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<Address>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  name: string;
                  address: Address;
                  createdAt: string;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  name: string;
                  address: Address;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: string;
                    contactId: string;
                    email: Email;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: string;
          name: string;
          safeAddress: Address;
          approvalThreshold: number;
          chainId: ChainId;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "OwnerSmartContractTransaction";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<Address>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  name: string;
                  address: Address;
                  createdAt: string;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  name: string;
                  address: Address;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: string;
                    contactId: string;
                    email: Email;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: string;
          name: string;
          safeAddress: Address;
          approvalThreshold: number;
          chainId: ChainId;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "OwnerSwap";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<Address>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  name: string;
                  address: Address;
                  createdAt: string;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  name: string;
                  address: Address;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: string;
                    contactId: string;
                    email: Email;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: string;
          name: string;
          safeAddress: Address;
          approvalThreshold: number;
          chainId: ChainId;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
        };
        swap: {
          __typename?: "SwapData";
          sellToken: Address;
          buyToken: Address;
          sellAmount: bigint;
          buyAmount?: bigint | null;
          recipient: Address;
          type: SwapType;
        };
      }
    | {
        __typename: "OwnerTransfer";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: string;
        transfer: {
          __typename?: "TransferData";
          amount: bigint;
          toAddress: Address;
          tokenAddress: Address;
        };
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<Address>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  name: string;
                  address: Address;
                  createdAt: string;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  name: string;
                  address: Address;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: string;
                    contactId: string;
                    email: Email;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: string;
          name: string;
          safeAddress: Address;
          approvalThreshold: number;
          chainId: ChainId;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "RejectTransaction";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<Address>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  name: string;
                  address: Address;
                  createdAt: string;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  name: string;
                  address: Address;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: string;
                    contactId: string;
                    email: Email;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: string;
          name: string;
          safeAddress: Address;
          approvalThreshold: number;
          chainId: ChainId;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "SafeOwnershipUpdateTransaction";
        ownersToAdd?: Array<Address> | null;
        ownersToRemove?: Array<Address> | null;
        newThreshold?: number | null;
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<Address>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  name: string;
                  address: Address;
                  createdAt: string;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  name: string;
                  address: Address;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: string;
                    contactId: string;
                    email: Email;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: string;
          name: string;
          safeAddress: Address;
          approvalThreshold: number;
          chainId: ChainId;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "StartAutomationTransaction";
        type?: AutomationTxType | null;
        taskId?: TransactionHash | null;
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<Address>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  name: string;
                  address: Address;
                  createdAt: string;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  name: string;
                  address: Address;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: string;
                    contactId: string;
                    email: Email;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: string;
          name: string;
          safeAddress: Address;
          approvalThreshold: number;
          chainId: ChainId;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "UpdatePolicyTransaction";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: string;
        policyChanges: Array<
          | {
              __typename: "AddDelegatesToGroup";
              delegates: Array<Address>;
              groupId: string;
            }
          | {
              __typename: "AddDestinations";
              token: Address;
              destinations: Array<Address>;
              groupId: string;
            }
          | {
              __typename: "AddGroupPolicyAccess";
              policies: Array<Address>;
              groupId: string;
            }
          | { __typename: "AddGroupToSafe"; groupId: string }
          | {
              __typename: "AddSpendingLimits";
              token: Address;
              groupId: string;
              limits: Array<{
                __typename?: "SpendingLimit";
                valueLimit: bigint;
                approvals: bigint;
                timePeriod: TimePeriod;
              }>;
            }
          | { __typename: "AddSwapLimits"; groupId: string }
          | { __typename: "InitializeEditor"; groupId: string }
          | {
              __typename: "RemoveDelegatesFromGroup";
              delegates: Array<Address>;
              groupId: string;
            }
          | {
              __typename: "RemoveDestinations";
              token: Address;
              destinations: Array<Address>;
              groupId: string;
            }
          | { __typename: "RemoveGroupFromSafe"; groupId: string }
          | {
              __typename: "RemoveGroupPolicyAccess";
              policies: Array<Address>;
              groupId: string;
            }
          | { __typename: "SetAccessList"; groupId: string }
          | { __typename: "SetContractAccess"; groupId: string }
        >;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<Address>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  walletId: string;
                  name: string;
                  address: Address;
                  createdAt: string;
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  name: string;
                  address: Address;
                  contact: {
                    __typename?: "InternalContact";
                    createdAt: string;
                    contactId: string;
                    email: Email;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename?: "Safe";
          safeId: string;
          name: string;
          safeAddress: Address;
          approvalThreshold: number;
          chainId: ChainId;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "WalletConnectTransaction";
        transactionId: string;
        nonce: number;
        status: TransactionStatus;
        safeTxHash: string;
        createdAt: string;
        pairingTopic: string;
        topic: string;
        eventId?: string | null;
        sourceName: string;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          callerOwners: Array<Address>;
          confirmationsRequired: number;
          confirmations: Array<{
            __typename?: "Confirmation";
            signerClassification: SignerClassification;
            createdAt: string;
            signature: string;
            wallet:
              | {
                  __typename: "ExternalWallet";
                  createdAt: string;
                  walletId: string;
                  name: string;
                  address: Address;
                  contact: {
                    __typename: "ExternalContact";
                    contactId: string;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                    orgAddress?: string | null;
                  };
                }
              | {
                  __typename: "InternalWallet";
                  createdAt: string;
                  walletId: string;
                  name: string;
                  address: Address;
                  contact: {
                    __typename: "InternalContact";
                    createdAt: string;
                    contactId: string;
                    email: Email;
                    firstName: string;
                    lastName: string;
                    orgName?: string | null;
                  };
                };
          }>;
        };
        executionDetails?: {
          __typename?: "TransactionExecutionDetails";
          executedAt: string;
          transactionHash: string;
        } | null;
        safe: {
          __typename: "Safe";
          safeId: string;
          name: string;
          safeAddress: Address;
          approvalThreshold: number;
          chainId: ChainId;
          organizationId: string;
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
              contractAddress: Address;
              priceQuote?: { __typename?: "PriceQuote"; price: number } | null;
            };
          }>;
        };
        createdBy: {
          __typename?: "User";
          id: string;
          firstName: string;
          lastName: string;
          email: Email;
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
    | { __typename: "DelegateBatchTransaction"; transactionId: string }
    | { __typename: "DelegateSmartContractTransaction"; transactionId: string }
    | { __typename: "DelegateSwap"; transactionId: string }
    | { __typename: "DelegateTransfer"; transactionId: string }
    | {
        __typename: "OwnerBatchTransaction";
        transactionId: string;
        nonce: number;
      }
    | {
        __typename: "OwnerSmartContractTransaction";
        transactionId: string;
        nonce: number;
      }
    | { __typename: "OwnerSwap"; transactionId: string; nonce: number }
    | {
        __typename: "OwnerTransfer";
        transactionId: string;
        nonce: number;
        transfer: {
          __typename?: "TransferData";
          amount: bigint;
          tokenAddress: Address;
        };
      }
    | { __typename: "RejectTransaction"; transactionId: string; nonce: number }
    | {
        __typename: "SafeOwnershipUpdateTransaction";
        transactionId: string;
        nonce: number;
      }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: string;
        nonce: number;
      }
    | {
        __typename: "UpdatePolicyTransaction";
        transactionId: string;
        nonce: number;
      }
    | {
        __typename: "WalletConnectTransaction";
        transactionId: string;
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
        transactionId: string;
        transactionIndex: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "DelegateSmartContractTransaction";
        transactionId: string;
        transactionIndex: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "DelegateSwap";
        transactionId: string;
        transactionIndex: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "DelegateTransfer";
        transactionId: string;
        transactionIndex: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "OwnerBatchTransaction";
        transactionId: string;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "OwnerSmartContractTransaction";
        transactionId: string;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "OwnerSwap";
        transactionId: string;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "OwnerTransfer";
        transactionId: string;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "RejectTransaction";
        transactionId: string;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "SafeOwnershipUpdateTransaction";
        transactionId: string;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: string;
        nonce: number;
        type?: AutomationTxType | null;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "UpdatePolicyTransaction";
        transactionId: string;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: Email;
        };
      }
    | {
        __typename: "WalletConnectTransaction";
        transactionId: string;
        nonce: number;
        createdBy: {
          __typename?: "User";
          firstName: string;
          lastName: string;
          email: Email;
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
    safeId: string;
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
        transactionId: string;
        delegateTxHash: string;
        transactionIndex: number;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: string;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: string }
              | { __typename?: "InternalWallet"; walletId: string };
          }>;
        };
      }
    | {
        __typename: "DelegateSmartContractTransaction";
        transactionId: string;
        delegateTxHash: string;
        transactionIndex: number;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: string;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: string }
              | { __typename?: "InternalWallet"; walletId: string };
          }>;
        };
      }
    | {
        __typename: "DelegateSwap";
        transactionId: string;
        delegateTxHash: string;
        transactionIndex: number;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: string;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: string }
              | { __typename?: "InternalWallet"; walletId: string };
          }>;
        };
      }
    | {
        __typename: "DelegateTransfer";
        transactionId: string;
        delegateTxHash: string;
        transactionIndex: number;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        recommendedPolicy: { __typename?: "PolicyRules"; groupId: string };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: string;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: string }
              | { __typename?: "InternalWallet"; walletId: string };
          }>;
        };
      }
    | {
        __typename: "OwnerBatchTransaction";
        transactionId: string;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: string;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: string }
              | { __typename?: "InternalWallet"; walletId: string };
          }>;
        };
      }
    | {
        __typename: "OwnerSmartContractTransaction";
        transactionId: string;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: string;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: string }
              | { __typename?: "InternalWallet"; walletId: string };
          }>;
        };
      }
    | {
        __typename: "OwnerSwap";
        transactionId: string;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: string;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: string }
              | { __typename?: "InternalWallet"; walletId: string };
          }>;
        };
      }
    | {
        __typename: "OwnerTransfer";
        transactionId: string;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: string;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: string }
              | { __typename?: "InternalWallet"; walletId: string };
          }>;
        };
      }
    | {
        __typename: "RejectTransaction";
        transactionId: string;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: string;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: string }
              | { __typename?: "InternalWallet"; walletId: string };
          }>;
        };
      }
    | {
        __typename: "SafeOwnershipUpdateTransaction";
        transactionId: string;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: string;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: string }
              | { __typename?: "InternalWallet"; walletId: string };
          }>;
        };
      }
    | {
        __typename: "StartAutomationTransaction";
        transactionId: string;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: string;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: string }
              | { __typename?: "InternalWallet"; walletId: string };
          }>;
        };
      }
    | {
        __typename: "UpdatePolicyTransaction";
        transactionId: string;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: string;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: string }
              | { __typename?: "InternalWallet"; walletId: string };
          }>;
        };
      }
    | {
        __typename: "WalletConnectTransaction";
        transactionId: string;
        safeTxHash: string;
        nonce: number;
        txData: {
          __typename?: "TransactionData";
          to: Address;
          value: bigint;
          data: string;
          operation: any;
        };
        confirmationDetails: {
          __typename?: "TransactionConfirmationDetails";
          confirmations: Array<{
            __typename?: "Confirmation";
            signature: string;
            createdAt: string;
            wallet:
              | { __typename?: "ExternalWallet"; walletId: string }
              | { __typename?: "InternalWallet"; walletId: string };
          }>;
        };
      };
};

export const SetContractAccessFragmentFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SetContractAccessFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SetContractAccess" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "groupId" } },
          { kind: "Field", name: { kind: "Name", value: "target" } },
          { kind: "Field", name: { kind: "Name", value: "allowed" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<SetContractAccessFragmentFragment, unknown>;
export const FunctionAccessFragmentFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FunctionAccessFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "FunctionAccess" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "sig" } },
          { kind: "Field", name: { kind: "Name", value: "valueLimit" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<FunctionAccessFragmentFragment, unknown>;
export const SetAccessListFragmentFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SetAccessListFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SetAccessList" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "groupId" } },
          { kind: "Field", name: { kind: "Name", value: "target" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "functionAccesses" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "FunctionAccessFragment" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FunctionAccessFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "FunctionAccess" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "sig" } },
          { kind: "Field", name: { kind: "Name", value: "valueLimit" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<SetAccessListFragmentFragment, unknown>;
export const SwapLimitFragmentFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SwapLimitFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SwapLimit" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "inputTokenAmount" } },
          { kind: "Field", name: { kind: "Name", value: "outputToken" } },
          { kind: "Field", name: { kind: "Name", value: "timePeriod" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<SwapLimitFragmentFragment, unknown>;
export const AddSwapLimitsFragmentFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AddSwapLimitsFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "AddSwapLimits" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "groupId" } },
          { kind: "Field", name: { kind: "Name", value: "inputToken" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "limits" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "SwapLimitFragment" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SwapLimitFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SwapLimit" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "inputTokenAmount" } },
          { kind: "Field", name: { kind: "Name", value: "outputToken" } },
          { kind: "Field", name: { kind: "Name", value: "timePeriod" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AddSwapLimitsFragmentFragment, unknown>;
export const SpendingLimitFragmentFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SpendingLimitFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "TransferControls" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "tokenAddress" } },
          { kind: "Field", name: { kind: "Name", value: "destinations" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "spendingLimits" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "valueLimit" } },
                { kind: "Field", name: { kind: "Name", value: "timePeriod" } },
                { kind: "Field", name: { kind: "Name", value: "approvals" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<SpendingLimitFragmentFragment, unknown>;
export const AllowlistPolicyFragmentFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AllowlistPolicyFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "AllowlistPolicy" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "target" } },
          { kind: "Field", name: { kind: "Name", value: "policyHash" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "functionAccesses" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "FunctionAccessFragment" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FunctionAccessFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "FunctionAccess" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "sig" } },
          { kind: "Field", name: { kind: "Name", value: "valueLimit" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AllowlistPolicyFragmentFragment, unknown>;
export const SwapPolicyFragmentFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SwapPolicyFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SwapPolicy" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "inputToken" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "swapLimits" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "SwapLimitFragment" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SwapLimitFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SwapLimit" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "inputTokenAmount" } },
          { kind: "Field", name: { kind: "Name", value: "outputToken" } },
          { kind: "Field", name: { kind: "Name", value: "timePeriod" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<SwapPolicyFragmentFragment, unknown>;
export const PolicyFragmentFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "PolicyFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "PolicyRules" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "groupId" } },
          { kind: "Field", name: { kind: "Name", value: "delegates" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "transferControls" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "SpendingLimitFragment" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "allowlistPolicies" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "AllowlistPolicyFragment" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "swapPolicies" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "SwapPolicyFragment" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FunctionAccessFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "FunctionAccess" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "sig" } },
          { kind: "Field", name: { kind: "Name", value: "valueLimit" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SwapLimitFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SwapLimit" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "inputTokenAmount" } },
          { kind: "Field", name: { kind: "Name", value: "outputToken" } },
          { kind: "Field", name: { kind: "Name", value: "timePeriod" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SpendingLimitFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "TransferControls" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "tokenAddress" } },
          { kind: "Field", name: { kind: "Name", value: "destinations" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "spendingLimits" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "valueLimit" } },
                { kind: "Field", name: { kind: "Name", value: "timePeriod" } },
                { kind: "Field", name: { kind: "Name", value: "approvals" } },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AllowlistPolicyFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "AllowlistPolicy" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "target" } },
          { kind: "Field", name: { kind: "Name", value: "policyHash" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "functionAccesses" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "FunctionAccessFragment" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SwapPolicyFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SwapPolicy" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "inputToken" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "swapLimits" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "SwapLimitFragment" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<PolicyFragmentFragment, unknown>;
export const OwnerSwapDetailsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "OwnerSwapDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "OwnerSwap" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "swap" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "sellToken" } },
                { kind: "Field", name: { kind: "Name", value: "buyToken" } },
                { kind: "Field", name: { kind: "Name", value: "sellAmount" } },
                { kind: "Field", name: { kind: "Name", value: "buyAmount" } },
                { kind: "Field", name: { kind: "Name", value: "recipient" } },
                { kind: "Field", name: { kind: "Name", value: "type" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<OwnerSwapDetailsFragment, unknown>;
export const DelegateSwapDetailsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "DelegateSwapDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "DelegateSwap" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "swap" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "sellToken" } },
                { kind: "Field", name: { kind: "Name", value: "buyToken" } },
                { kind: "Field", name: { kind: "Name", value: "sellAmount" } },
                { kind: "Field", name: { kind: "Name", value: "buyAmount" } },
                { kind: "Field", name: { kind: "Name", value: "recipient" } },
                { kind: "Field", name: { kind: "Name", value: "type" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<DelegateSwapDetailsFragment, unknown>;
export const AutomationExecutionDetailsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AutomationExecutionDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "AutomationExecutionDetailsRes" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "gasFee" } },
          { kind: "Field", name: { kind: "Name", value: "blockTimestamp" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "incomingTransfers" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "from" } },
                { kind: "Field", name: { kind: "Name", value: "to" } },
                { kind: "Field", name: { kind: "Name", value: "value" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "tokenAddress" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "outgoingTransfers" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "from" } },
                { kind: "Field", name: { kind: "Name", value: "to" } },
                { kind: "Field", name: { kind: "Name", value: "value" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "tokenAddress" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "removePositionStats" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "totalLiquidityBefore" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "removedLiquidity" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "receivedTokens" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "tokenAddress" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "amount" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "symbol" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "decimals" },
                      },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "feeDetails" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "slippage" } },
                { kind: "Field", name: { kind: "Name", value: "gelatoFee" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AutomationExecutionDetailsFragment, unknown>;
export const CompactSafeFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<CompactSafeFieldsFragment, unknown>;
export const FullSafeIntentFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FullSafeIntent" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SafeIntent" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "safe" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CompactSafeFields" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "signatures" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "walletId" } },
                { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                { kind: "Field", name: { kind: "Name", value: "walletName" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "walletAddress" },
                },
                { kind: "Field", name: { kind: "Name", value: "userId" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "isForPlayground" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "signaturesRequired" },
          },
          { kind: "Field", name: { kind: "Name", value: "transactionStatus" } },
          { kind: "Field", name: { kind: "Name", value: "safeIntent" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeIntentHash" } },
          { kind: "Field", name: { kind: "Name", value: "actionStatus" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "createdBy" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<FullSafeIntentFragment, unknown>;
export const ConfirmationDetailsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "ConfirmationDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "TransactionConfirmationDetails" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "confirmationsRequired" },
          },
          { kind: "Field", name: { kind: "Name", value: "callerOwners" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "confirmations" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "signature" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "signerClassification" },
                },
                { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "wallet" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "__typename" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "walletId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "address" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "InternalWallet" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contact" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "__typename" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "contactId" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "firstName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "lastName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "ExternalWallet" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contact" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "__typename" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "contactId" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "firstName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "lastName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "orgName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "orgAddress" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<ConfirmationDetailsFragment, unknown>;
export const BalanceFragmentFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "BalanceFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Balance" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "assetBalance" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "asset" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "symbol" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "decimals" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "contractAddress" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "priceQuote" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "price" } },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<BalanceFragmentFragment, unknown>;
export const WalletConnectDetailsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "WalletConnectDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "WalletConnectTransaction" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "pairingTopic" } },
          { kind: "Field", name: { kind: "Name", value: "topic" } },
          { kind: "Field", name: { kind: "Name", value: "eventId" } },
          { kind: "Field", name: { kind: "Name", value: "sourceName" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "createdBy" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
                { kind: "Field", name: { kind: "Name", value: "email" } },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "confirmationDetails" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "ConfirmationDetails" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "executionDetails" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "executedAt" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "transactionHash" },
                },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "safe" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CompactSafeFields" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "balances" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "BalanceFragment" },
                      },
                    ],
                  },
                },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "sourceName" } },
          { kind: "Field", name: { kind: "Name", value: "status" } },
          { kind: "Field", name: { kind: "Name", value: "transactionId" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "txData" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "to" } },
                { kind: "Field", name: { kind: "Name", value: "value" } },
                { kind: "Field", name: { kind: "Name", value: "data" } },
                { kind: "Field", name: { kind: "Name", value: "operation" } },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "ConfirmationDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "TransactionConfirmationDetails" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "confirmationsRequired" },
          },
          { kind: "Field", name: { kind: "Name", value: "callerOwners" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "confirmations" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "signature" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "signerClassification" },
                },
                { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "wallet" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "__typename" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "walletId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "address" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "InternalWallet" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contact" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "__typename" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "contactId" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "firstName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "lastName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "ExternalWallet" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contact" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "__typename" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "contactId" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "firstName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "lastName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "orgName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "orgAddress" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "BalanceFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Balance" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "assetBalance" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "asset" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "symbol" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "decimals" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "contractAddress" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "priceQuote" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "price" } },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<WalletConnectDetailsFragment, unknown>;
export const TemplateFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "TemplateFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Template" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "to" } },
          { kind: "Field", name: { kind: "Name", value: "value" } },
          { kind: "Field", name: { kind: "Name", value: "data" } },
          { kind: "Field", name: { kind: "Name", value: "operation" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "createdBy" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
                { kind: "Field", name: { kind: "Name", value: "email" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<TemplateFieldsFragment, unknown>;
export const CreateWalletGroupDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "CreateWalletGroup" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "CreateWalletGroupInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "createWalletGroup" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  CreateWalletGroupMutation,
  CreateWalletGroupMutationVariables
>;
export const CreateContactDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "CreateContact" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "CreateContactInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "createContact" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "__typename" } },
                { kind: "Field", name: { kind: "Name", value: "contactId" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
                { kind: "Field", name: { kind: "Name", value: "email" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  CreateContactMutation,
  CreateContactMutationVariables
>;
export const CreateWalletDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "CreateWallet" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "CreateWalletInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "createWallet" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "__typename" } },
                { kind: "Field", name: { kind: "Name", value: "walletId" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "address" } },
                { kind: "Field", name: { kind: "Name", value: "chainIds" } },
                { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "InternalWallet" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdAt" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "contact" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contactId" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "email" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "firstName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "lastName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "orgName" },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "ExternalWallet" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdAt" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "contact" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contactId" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "email" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "firstName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "lastName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "orgName" },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  CreateWalletMutation,
  CreateWalletMutationVariables
>;
export const GetContactDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "GetContact" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "id" } },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ContactId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "contact" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "id" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "id" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "__typename" } },
                { kind: "Field", name: { kind: "Name", value: "contactId" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
                { kind: "Field", name: { kind: "Name", value: "email" } },
                { kind: "Field", name: { kind: "Name", value: "orgName" } },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "InternalContact" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "wallets" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "address" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "name" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "walletId" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "chainIds" },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "ExternalContact" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "wallets" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "address" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "name" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "walletId" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "chainIds" },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetContactQuery, GetContactQueryVariables>;
export const GetWalletDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "GetWallet" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "id" } },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "WalletId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "wallet" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "id" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "id" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "walletId" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "address" } },
                { kind: "Field", name: { kind: "Name", value: "chainIds" } },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "InternalWallet" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "contact" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contactId" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "firstName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "lastName" },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "ExternalWallet" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "contact" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contactId" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "firstName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "lastName" },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetWalletQuery, GetWalletQueryVariables>;
export const GetOrgContactsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "GetOrgContacts" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "organizationId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "contacts" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "organizationId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "organizationId" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "__typename" } },
                { kind: "Field", name: { kind: "Name", value: "contactId" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
                { kind: "Field", name: { kind: "Name", value: "email" } },
                { kind: "Field", name: { kind: "Name", value: "orgName" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetOrgContactsQuery, GetOrgContactsQueryVariables>;
export const WalletGroupsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "WalletGroups" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "organizationId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "getWalletGroups" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "organizationId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "organizationId" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "wallets" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "walletId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "address" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdAt" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "chainIds" },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "InternalWallet" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contact" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "__typename" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "contactId" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "firstName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "lastName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "email" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "ExternalWallet" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contact" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "__typename" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "contactId" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "firstName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "lastName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "email" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<WalletGroupsQuery, WalletGroupsQueryVariables>;
export const OrganizationWalletsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "OrganizationWallets" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "orgId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "addressInput" },
          },
          type: {
            kind: "ListType",
            type: {
              kind: "NonNullType",
              type: {
                kind: "NamedType",
                name: { kind: "Name", value: "Address" },
              },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "organization" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "id" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "orgId" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "wallets" },
                  arguments: [
                    {
                      kind: "Argument",
                      name: { kind: "Name", value: "addresses" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "addressInput" },
                      },
                    },
                  ],
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "__typename" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "walletId" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "address" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdAt" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "chainIds" },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "InternalWallet" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contact" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "contactId" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "contactId" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "email" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "firstName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "lastName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "orgName" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "ExternalWallet" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contact" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "contactId" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "contactId" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "email" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "firstName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "lastName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "orgName" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  OrganizationWalletsQuery,
  OrganizationWalletsQueryVariables
>;
export const UpdateGroupAddressesDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "UpdateGroupAddresses" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "AddWalletsToGroupInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "addWalletsToGroup" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  UpdateGroupAddressesMutation,
  UpdateGroupAddressesMutationVariables
>;
export const GrantAccessDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "GrantAccess" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "GrantAccessInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "grantAccess" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "email" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GrantAccessMutation, GrantAccessMutationVariables>;
export const AccessListDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "AccessList" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "accessList" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "email" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AccessListQuery, AccessListQueryVariables>;
export const ResendAccessEmailDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "ResendAccessEmail" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "email" },
          },
          type: {
            kind: "NonNullType",
            type: { kind: "NamedType", name: { kind: "Name", value: "Email" } },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "resendAccessEmail" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "email" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "email" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "email" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  ResendAccessEmailMutation,
  ResendAccessEmailMutationVariables
>;
export const AuthUserDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "AuthUser" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "user" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AuthUserQuery, AuthUserQueryVariables>;
export const GetPriceByReservesDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "GetPriceByReserves" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "token0" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "Address" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "token1" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "Address" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "chainId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ChainId" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "mode" } },
          type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "getPriceByReserves" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "ObjectValue",
                  fields: [
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "token0" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "token0" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "token1" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "token1" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "chainId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "chainId" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "mode" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "mode" },
                      },
                    },
                  ],
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  GetPriceByReservesQuery,
  GetPriceByReservesQueryVariables
>;
export const SendSomeCoinDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "sendSomeCoin" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "token" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "Address" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "receiver" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "Address" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "chainId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ChainId" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "mode" } },
          type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "rawAmount" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "String" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "sendSomeCoin" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "ObjectValue",
                  fields: [
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "token" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "token" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "receiver" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "receiver" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "chainId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "chainId" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "mode" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "mode" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "rawAmount" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "rawAmount" },
                      },
                    },
                  ],
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  SendSomeCoinMutation,
  SendSomeCoinMutationVariables
>;
export const ProvideLiquidityDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "ProvideLiquidity" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "receiver" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "Address" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "token0" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "Address" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "token1" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "Address" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "chainId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ChainId" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "mode" } },
          type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "delegateProvideLiquidity" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "ObjectValue",
                  fields: [
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "receiver" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "receiver" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "token0" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "token0" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "token1" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "token1" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "chainId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "chainId" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "mode" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "mode" },
                      },
                    },
                  ],
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  ProvideLiquidityMutation,
  ProvideLiquidityMutationVariables
>;
export const ChangePriceDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "ChangePrice" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "token0" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "Address" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "token1" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "Address" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "chainId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ChainId" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "newPrice" },
          },
          type: {
            kind: "NonNullType",
            type: { kind: "NamedType", name: { kind: "Name", value: "Float" } },
          },
        },
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "mode" } },
          type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "changePrice" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "ObjectValue",
                  fields: [
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "token0" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "token0" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "token1" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "token1" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "chainId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "chainId" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "newPrice" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "newPrice" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "mode" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "mode" },
                      },
                    },
                  ],
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<ChangePriceMutation, ChangePriceMutationVariables>;
export const GetAutomationNameDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "GetAutomationName" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "transactionId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "TransactionId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "getAutomationTransaction" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "ObjectValue",
                  fields: [
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "transactionId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "transactionId" },
                      },
                    },
                  ],
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "transactionId" },
                },
                { kind: "Field", name: { kind: "Name", value: "name" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  GetAutomationNameQuery,
  GetAutomationNameQueryVariables
>;
export const DebugTxBuilderDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "DebugTxBuilder" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "generateInput" },
          },
          type: {
            kind: "NamedType",
            name: { kind: "Name", value: "GenerateTransactionInput" },
          },
        },
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "type" } },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "AutomationType" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "triggersInput" },
          },
          type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "chainId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ChainId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "debugTransactionBuilder" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "chainId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "chainId" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "type" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "type" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "triggersInput" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "triggersInput" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "generateInput" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "generateInput" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "triggered" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "generatedTx" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "to" } },
                      { kind: "Field", name: { kind: "Name", value: "value" } },
                      { kind: "Field", name: { kind: "Name", value: "data" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "operation" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<DebugTxBuilderQuery, DebugTxBuilderQueryVariables>;
export const InsertSafeIntentDocDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "InsertSafeIntentDoc" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ProposeSafeIntentInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "proposeSafeIntent" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  InsertSafeIntentDocMutation,
  InsertSafeIntentDocMutationVariables
>;
export const InsertSafeIntentGroupDocDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "InsertSafeIntentGroupDoc" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ProposeSafeIntentGroupInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "proposeSafeIntentGroup" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  InsertSafeIntentGroupDocMutation,
  InsertSafeIntentGroupDocMutationVariables
>;
export const SignSafeIntentDocDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "SignSafeIntentDoc" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "SignSafeIntentInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "signSafeIntent" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  SignSafeIntentDocMutation,
  SignSafeIntentDocMutationVariables
>;
export const GetExecutionDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "GetExecution" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "txHash" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "String" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "safeAddress" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "Address" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "chainId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ChainId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "getAutomationExecutionDetails" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "ObjectValue",
                  fields: [
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "txHash" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "txHash" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "safeAddress" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "safeAddress" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "chainId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "chainId" },
                      },
                    },
                  ],
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "AutomationExecutionDetails" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AutomationExecutionDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "AutomationExecutionDetailsRes" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "gasFee" } },
          { kind: "Field", name: { kind: "Name", value: "blockTimestamp" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "incomingTransfers" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "from" } },
                { kind: "Field", name: { kind: "Name", value: "to" } },
                { kind: "Field", name: { kind: "Name", value: "value" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "tokenAddress" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "outgoingTransfers" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "from" } },
                { kind: "Field", name: { kind: "Name", value: "to" } },
                { kind: "Field", name: { kind: "Name", value: "value" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "tokenAddress" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "removePositionStats" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "totalLiquidityBefore" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "removedLiquidity" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "receivedTokens" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "tokenAddress" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "amount" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "symbol" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "decimals" },
                      },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "feeDetails" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "slippage" } },
                { kind: "Field", name: { kind: "Name", value: "gelatoFee" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetExecutionQuery, GetExecutionQueryVariables>;
export const GetIntentCompletedDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "GetIntentCompleted" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "safeIntentHash" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "String" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "chainId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ChainId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "getIntentCompletedDetails" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "ObjectValue",
                  fields: [
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "safeIntentHash" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "safeIntentHash" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "chainId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "chainId" },
                      },
                    },
                  ],
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "initialRemovalStats" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: {
                          kind: "Name",
                          value: "AutomationExecutionDetails",
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "twapExecutionStats" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: {
                          kind: "Name",
                          value: "AutomationExecutionDetails",
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AutomationExecutionDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "AutomationExecutionDetailsRes" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "gasFee" } },
          { kind: "Field", name: { kind: "Name", value: "blockTimestamp" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "incomingTransfers" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "from" } },
                { kind: "Field", name: { kind: "Name", value: "to" } },
                { kind: "Field", name: { kind: "Name", value: "value" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "tokenAddress" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "outgoingTransfers" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "from" } },
                { kind: "Field", name: { kind: "Name", value: "to" } },
                { kind: "Field", name: { kind: "Name", value: "value" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "tokenAddress" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "removePositionStats" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "totalLiquidityBefore" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "removedLiquidity" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "receivedTokens" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "tokenAddress" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "amount" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "symbol" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "decimals" },
                      },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "feeDetails" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "slippage" } },
                { kind: "Field", name: { kind: "Name", value: "gelatoFee" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  GetIntentCompletedQuery,
  GetIntentCompletedQueryVariables
>;
export const OrgAutomationTransactionsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "OrgAutomationTransactions" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "TransactionsInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "transactions" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "StartAutomationTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "__typename" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "taskId" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                      {
                        kind: "Field",
                        alias: { kind: "Name", value: "safeInfo" },
                        name: { kind: "Name", value: "safe" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "safeId" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "safeAddress" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "chainId" },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "RejectTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "__typename" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "OwnerTransfer" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "__typename" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  OrgAutomationTransactionsQuery,
  OrgAutomationTransactionsQueryVariables
>;
export const GetTemplatesDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "getTemplates" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "organizationId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "templates" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "organizationId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "organizationId" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "TemplateFields" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "TemplateFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Template" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "to" } },
          { kind: "Field", name: { kind: "Name", value: "value" } },
          { kind: "Field", name: { kind: "Name", value: "data" } },
          { kind: "Field", name: { kind: "Name", value: "operation" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "createdBy" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
                { kind: "Field", name: { kind: "Name", value: "email" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetTemplatesQuery, GetTemplatesQueryVariables>;
export const PriceQuoteDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "PriceQuote" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "symbol" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "String" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "getPriceQuote" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "symbol" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "symbol" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "price" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "priceChange1H" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "priceChange24H" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "priceChange7D" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "priceChange30D" },
                },
                { kind: "Field", name: { kind: "Name", value: "currency" } },
                { kind: "Field", name: { kind: "Name", value: "updatedAt" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<PriceQuoteQuery, PriceQuoteQueryVariables>;
export const GetTemplateDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "getTemplate" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "GetTemplateInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "template" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "TemplateFields" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "TemplateFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Template" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "to" } },
          { kind: "Field", name: { kind: "Name", value: "value" } },
          { kind: "Field", name: { kind: "Name", value: "data" } },
          { kind: "Field", name: { kind: "Name", value: "operation" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "createdBy" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
                { kind: "Field", name: { kind: "Name", value: "email" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetTemplateQuery, GetTemplateQueryVariables>;
export const UserOrganizationsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "UserOrganizations" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "userOrganizations" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  UserOrganizationsQuery,
  UserOrganizationsQueryVariables
>;
export const GetAutomationDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "GetAutomation" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "automationManagerAddress" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "Address" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "safeAddress" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "Address" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "automationNonce" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "BigInt" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "chainId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ChainId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "automation" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "ObjectValue",
                  fields: [
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "automationManagerAddress" },
                      value: {
                        kind: "Variable",
                        name: {
                          kind: "Name",
                          value: "automationManagerAddress",
                        },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "safeAddress" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "safeAddress" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "automationNonce" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "automationNonce" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "chainId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "chainId" },
                      },
                    },
                  ],
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "status" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetAutomationQuery, GetAutomationQueryVariables>;
export const GetGelatoChecksDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "GetGelatoChecks" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "taskId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "TransactionHash" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "chainId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ChainId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "getGelatoChecks" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "ObjectValue",
                  fields: [
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "taskId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "taskId" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "chainId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "chainId" },
                      },
                    },
                  ],
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "eventName" } },
                { kind: "Field", name: { kind: "Name", value: "taskId" } },
                { kind: "Field", name: { kind: "Name", value: "canExec" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "errorMessage" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "blockTimestamp" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "automationManagerAddress" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  GetGelatoChecksQuery,
  GetGelatoChecksQueryVariables
>;
export const InitiateSlackAuthDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "InitiateSlackAuth" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "code" } },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "String" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "initiateSlackAuth" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "code" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "code" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  InitiateSlackAuthMutation,
  InitiateSlackAuthMutationVariables
>;
export const SendRedirectEmailDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "SendRedirectEmail" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "userId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "String" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "resendEmailVerification" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "userId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "userId" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  SendRedirectEmailMutation,
  SendRedirectEmailMutationVariables
>;
export const AcceptInvitationDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "AcceptInvitation" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "InviteAcceptInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "acceptInvite" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "email" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  AcceptInvitationMutation,
  AcceptInvitationMutationVariables
>;
export const EmailAccessListDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "EmailAccessList" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "email" },
          },
          type: {
            kind: "NonNullType",
            type: { kind: "NamedType", name: { kind: "Name", value: "Email" } },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "emailAccess" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "email" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "email" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
                { kind: "Field", name: { kind: "Name", value: "email" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  EmailAccessListQuery,
  EmailAccessListQueryVariables
>;
export const UserPendingOrgInvitationsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "UserPendingOrgInvitations" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "email" },
          },
          type: {
            kind: "NonNullType",
            type: { kind: "NamedType", name: { kind: "Name", value: "Email" } },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "userPendingInvitations" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "email" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "email" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
                { kind: "Field", name: { kind: "Name", value: "email" } },
                { kind: "Field", name: { kind: "Name", value: "status" } },
                { kind: "Field", name: { kind: "Name", value: "expiry" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "role" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "organization" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                      { kind: "Field", name: { kind: "Name", value: "id" } },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "invitedByUser" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "email" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "firstName" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "lastName" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  UserPendingOrgInvitationsQuery,
  UserPendingOrgInvitationsQueryVariables
>;
export const CreateOrganizationDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "CreateOrganization" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "name" } },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "String" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "createOrganization" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "name" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "name" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "id" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  CreateOrganizationMutation,
  CreateOrganizationMutationVariables
>;
export const RegisterDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "Register" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "RegisterUserInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "register" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "id" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<RegisterMutation, RegisterMutationVariables>;
export const InviteUsersDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "InviteUsers" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "ListType",
              type: {
                kind: "NonNullType",
                type: {
                  kind: "NamedType",
                  name: { kind: "Name", value: "InviteUserInput" },
                },
              },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "organizationId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "inviteUsers" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "organizationId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "organizationId" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "email" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<InviteUsersMutation, InviteUsersMutationVariables>;
export const OrganizationDataDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "OrganizationData" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "organization" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "id" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "id" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "members" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "user" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "id" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "email" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "firstName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "lastName" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "role" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "name" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "permissions" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "permission" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "status" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  OrganizationDataQuery,
  OrganizationDataQueryVariables
>;
export const PolicyTypesDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "PolicyTypes" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "PolicyTypesInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "policyTypes" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<PolicyTypesQuery, PolicyTypesQueryVariables>;
export const UpdateSafeDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "UpdateSafe" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "UpdateSafeInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "updateSafe" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<UpdateSafeMutation, UpdateSafeMutationVariables>;
export const ImportSafeDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "ImportSafe" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ImportSafeInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "importSafe" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "__typename" } },
                { kind: "Field", name: { kind: "Name", value: "safeId" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "organizationId" },
                },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "ownerAddresses" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "approvalThreshold" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "currentNonce" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "recommendedNonce" },
                },
                { kind: "Field", name: { kind: "Name", value: "chainId" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "balances" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "assetBalance" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "asset" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "symbol" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "name" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "decimals" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contractAddress" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "priceQuote" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "price" },
                                  },
                                  {
                                    kind: "Field",
                                    name: {
                                      kind: "Name",
                                      value: "priceChange24H",
                                    },
                                  },
                                  {
                                    kind: "Field",
                                    name: {
                                      kind: "Name",
                                      value: "priceChange1H",
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "policy" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "groupId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "delegates" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transferControls" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "tokenAddress" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "destinations" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "spendingLimits" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "valueLimit" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "timePeriod" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "approvals" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<ImportSafeMutation, ImportSafeMutationVariables>;
export const CompactOrganizationSafesCompactDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "CompactOrganizationSafesCompact" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "organizationId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "chainId" },
          },
          type: { kind: "NamedType", name: { kind: "Name", value: "ChainId" } },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "includeHidden" },
          },
          type: { kind: "NamedType", name: { kind: "Name", value: "Boolean" } },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "safes" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "organizationId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "organizationId" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "chainId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "chainId" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "includeHidden" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "includeHidden" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CompactSafeFields" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  CompactOrganizationSafesCompactQuery,
  CompactOrganizationSafesCompactQueryVariables
>;
export const OrganizationSafesWithBalancesDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "OrganizationSafesWithBalances" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "organizationId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "chainId" },
          },
          type: { kind: "NamedType", name: { kind: "Name", value: "ChainId" } },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "safes" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "organizationId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "organizationId" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "chainId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "chainId" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CompactSafeFields" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "balances" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "assetBalance" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "asset" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "symbol" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "name" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "decimals" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contractAddress" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "priceQuote" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "price" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  OrganizationSafesWithBalancesQuery,
  OrganizationSafesWithBalancesQueryVariables
>;
export const OrganizationSafesWithDelegatesDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "OrganizationSafesWithDelegates" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "organizationId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "chainId" },
          },
          type: { kind: "NamedType", name: { kind: "Name", value: "ChainId" } },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "includeHidden" },
          },
          type: { kind: "NamedType", name: { kind: "Name", value: "Boolean" } },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "organization" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "id" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "organizationId" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "safes" },
                  arguments: [
                    {
                      kind: "Argument",
                      name: { kind: "Name", value: "chainId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "chainId" },
                      },
                    },
                    {
                      kind: "Argument",
                      name: { kind: "Name", value: "includeHidden" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "includeHidden" },
                      },
                    },
                  ],
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "CompactSafeFields" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "delegateAddresses" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  OrganizationSafesWithDelegatesQuery,
  OrganizationSafesWithDelegatesQueryVariables
>;
export const SafeCompactDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "SafeCompact" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "SafeQueryInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "safe" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CompactSafeFields" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<SafeCompactQuery, SafeCompactQueryVariables>;
export const SafeWithBalanceDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "SafeWithBalance" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "SafeQueryInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "safe" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CompactSafeFields" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "balances" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "BalanceFragment" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "BalanceFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Balance" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "assetBalance" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "asset" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "symbol" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "decimals" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "contractAddress" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "priceQuote" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "price" } },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  SafeWithBalanceQuery,
  SafeWithBalanceQueryVariables
>;
export const SafeWithBalanceAndPoliciesDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "SafeWithBalanceAndPolicies" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "SafeQueryInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "safe" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CompactSafeFields" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "policy" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "PolicyFragment" },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "balances" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "BalanceFragment" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SpendingLimitFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "TransferControls" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "tokenAddress" } },
          { kind: "Field", name: { kind: "Name", value: "destinations" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "spendingLimits" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "valueLimit" } },
                { kind: "Field", name: { kind: "Name", value: "timePeriod" } },
                { kind: "Field", name: { kind: "Name", value: "approvals" } },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FunctionAccessFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "FunctionAccess" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "sig" } },
          { kind: "Field", name: { kind: "Name", value: "valueLimit" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AllowlistPolicyFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "AllowlistPolicy" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "target" } },
          { kind: "Field", name: { kind: "Name", value: "policyHash" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "functionAccesses" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "FunctionAccessFragment" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SwapLimitFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SwapLimit" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "inputTokenAmount" } },
          { kind: "Field", name: { kind: "Name", value: "outputToken" } },
          { kind: "Field", name: { kind: "Name", value: "timePeriod" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SwapPolicyFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SwapPolicy" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "inputToken" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "swapLimits" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "SwapLimitFragment" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "PolicyFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "PolicyRules" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "groupId" } },
          { kind: "Field", name: { kind: "Name", value: "delegates" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "transferControls" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "SpendingLimitFragment" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "allowlistPolicies" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "AllowlistPolicyFragment" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "swapPolicies" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "SwapPolicyFragment" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "BalanceFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Balance" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "assetBalance" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "asset" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "symbol" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "decimals" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "contractAddress" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "priceQuote" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "price" } },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  SafeWithBalanceAndPoliciesQuery,
  SafeWithBalanceAndPoliciesQueryVariables
>;
export const SafeWithDelegatesDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "SafeWithDelegates" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "SafeQueryInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "safe" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CompactSafeFields" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "delegateAddresses" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  SafeWithDelegatesQuery,
  SafeWithDelegatesQueryVariables
>;
export const SafeWithPoliciesDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "SafeWithPolicies" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "SafeQueryInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "safe" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CompactSafeFields" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "policy" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "PolicyFragment" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SpendingLimitFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "TransferControls" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "tokenAddress" } },
          { kind: "Field", name: { kind: "Name", value: "destinations" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "spendingLimits" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "valueLimit" } },
                { kind: "Field", name: { kind: "Name", value: "timePeriod" } },
                { kind: "Field", name: { kind: "Name", value: "approvals" } },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FunctionAccessFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "FunctionAccess" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "sig" } },
          { kind: "Field", name: { kind: "Name", value: "valueLimit" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AllowlistPolicyFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "AllowlistPolicy" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "target" } },
          { kind: "Field", name: { kind: "Name", value: "policyHash" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "functionAccesses" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "FunctionAccessFragment" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SwapLimitFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SwapLimit" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "inputTokenAmount" } },
          { kind: "Field", name: { kind: "Name", value: "outputToken" } },
          { kind: "Field", name: { kind: "Name", value: "timePeriod" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SwapPolicyFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SwapPolicy" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "inputToken" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "swapLimits" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "SwapLimitFragment" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "PolicyFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "PolicyRules" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "groupId" } },
          { kind: "Field", name: { kind: "Name", value: "delegates" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "transferControls" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "SpendingLimitFragment" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "allowlistPolicies" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "AllowlistPolicyFragment" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "swapPolicies" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "SwapPolicyFragment" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  SafeWithPoliciesQuery,
  SafeWithPoliciesQueryVariables
>;
export const UpdateOrgDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "UpdateOrg" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "UpdateOrganizationInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "updateOrganization" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<UpdateOrgMutation, UpdateOrgMutationVariables>;
export const VerifySlackAuthDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "VerifySlackAuth" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "userId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "UserId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "verifySlackAuth" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "userId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "userId" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  VerifySlackAuthQuery,
  VerifySlackAuthQueryVariables
>;
export const UpdateUserDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "UpdateUser" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "UpdateUserInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "updateUser" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<UpdateUserMutation, UpdateUserMutationVariables>;
export const GetApiKeysDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "GetApiKeys" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "apiKeys" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "key" } },
                { kind: "Field", name: { kind: "Name", value: "lastUsed" } },
                { kind: "Field", name: { kind: "Name", value: "createdAt" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetApiKeysQuery, GetApiKeysQueryVariables>;
export const CreateApiKeyDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "CreateApiKey" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "CreateApiKeyInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "createApiKey" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "key" } },
                { kind: "Field", name: { kind: "Name", value: "createdAt" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  CreateApiKeyMutation,
  CreateApiKeyMutationVariables
>;
export const UpdateApiKeyDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "UpdateApiKey" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "UpdateApiKeyInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "updateApiKey" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  UpdateApiKeyMutation,
  UpdateApiKeyMutationVariables
>;
export const DeleteApiKeyDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "DeleteApiKey" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "id" } },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ApiKeyId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "deleteApiKey" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "id" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "id" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  DeleteApiKeyMutation,
  DeleteApiKeyMutationVariables
>;
export const InviteNewMemberDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "InviteNewMember" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "ListType",
              type: {
                kind: "NonNullType",
                type: {
                  kind: "NamedType",
                  name: { kind: "Name", value: "InviteUserInput" },
                },
              },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "organizationId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "inviteUsers" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "organizationId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "organizationId" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "email" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  InviteNewMemberMutation,
  InviteNewMemberMutationVariables
>;
export const PendingEmailInvitationsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "PendingEmailInvitations" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "orgId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "pendingInvitations" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "orgId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "orgId" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "invitations" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "email" } },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  PendingEmailInvitationsQuery,
  PendingEmailInvitationsQueryVariables
>;
export const InvitationByIdDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "InvitationById" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "id" } },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "InvitationId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "invitation" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "id" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "id" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
                { kind: "Field", name: { kind: "Name", value: "email" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "role" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                    ],
                  },
                },
                { kind: "Field", name: { kind: "Name", value: "status" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<InvitationByIdQuery, InvitationByIdQueryVariables>;
export const DeleteInviteDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "DeleteInvite" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "id" } },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "InvitationId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "deleteInvite" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "id" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "id" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  DeleteInviteMutation,
  DeleteInviteMutationVariables
>;
export const ResendInviteDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "ResendInvite" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "id" } },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "InvitationId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "resendInvite" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "id" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "id" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  ResendInviteMutation,
  ResendInviteMutationVariables
>;
export const DeactivateMemberDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "DeactivateMember" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "UpdateMemberStatusInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "deactivateMember" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  DeactivateMemberMutation,
  DeactivateMemberMutationVariables
>;
export const ActivateMemberDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "ActivateMember" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "UpdateMemberStatusInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "activateMember" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  ActivateMemberMutation,
  ActivateMemberMutationVariables
>;
export const UpdateMemberRoleDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "UpdateMemberRole" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "UpdateMemberRoleInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "updateMemberRole" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  UpdateMemberRoleMutation,
  UpdateMemberRoleMutationVariables
>;
export const PendingInvitationsQueryDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "PendingInvitationsQuery" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "orgId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "pendingInvitations" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "orgId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "orgId" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "invitations" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "id" } },
                      { kind: "Field", name: { kind: "Name", value: "email" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "firstName" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "lastName" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "role" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "name" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "status" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  PendingInvitationsQueryQuery,
  PendingInvitationsQueryQueryVariables
>;
export const MemberDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "Member" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "organizationId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "userId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "UserId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "member" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "organizationId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "organizationId" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "userId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "userId" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "role" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "user" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "id" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "firstName" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "lastName" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "email" } },
                    ],
                  },
                },
                { kind: "Field", name: { kind: "Name", value: "joinedAt" } },
                { kind: "Field", name: { kind: "Name", value: "status" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MemberQuery, MemberQueryVariables>;
export const SafeTransactionsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "safeTransactions" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "organizationId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "safeId" },
          },
          type: { kind: "NamedType", name: { kind: "Name", value: "SafeId" } },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "transactionIds" },
          },
          type: {
            kind: "ListType",
            type: {
              kind: "NonNullType",
              type: {
                kind: "NamedType",
                name: { kind: "Name", value: "TransactionId" },
              },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "transactions" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "ObjectValue",
                  fields: [
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "organizationId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "organizationId" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "safeId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "safeId" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "transactionIds" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "transactionIds" },
                      },
                    },
                  ],
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "__typename" } },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "OwnerTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "nonce" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "status" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "confirmationDetails" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "confirmations" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "wallet" },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "walletId",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "address",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdBy" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "id" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "firstName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "lastName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "email" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "txData" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "to" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "value" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "data" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "operation" },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "DelegateTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionIndex" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "status" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "confirmationDetails" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "confirmations" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "wallet" },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "walletId",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "address",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdBy" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "id" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "firstName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "lastName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "email" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "txData" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "to" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "value" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "data" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "operation" },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "StartAutomationTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "__typename" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "type" } },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  SafeTransactionsQuery,
  SafeTransactionsQueryVariables
>;
export const ZeroExSwapPriceDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "ZeroExSwapPrice" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ZeroExSwapPriceInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "getZeroExSwapPrice" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "__typename" } },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "ZeroExSwapPrice" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "buyAmount" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "sellAmount" },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "ErrorResponse" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "error" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "code" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "reason" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "description" },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  ZeroExSwapPriceQuery,
  ZeroExSwapPriceQueryVariables
>;
export const AddSecretsToTaskIdMutationDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "AddSecretsToTaskIdMutation" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "AddSecretsToTaskIdInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "addSecretsToTaskIdMutation" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  AddSecretsToTaskIdMutationMutation,
  AddSecretsToTaskIdMutationMutationVariables
>;
export const AutomationTransactionDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "AutomationTransaction" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "taskId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "String" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "type" } },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "AutomationTxType" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "getAutomationTransaction" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "ObjectValue",
                  fields: [
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "taskId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "taskId" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "type" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "type" },
                      },
                    },
                  ],
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "transactionId" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  AutomationTransactionQuery,
  AutomationTransactionQueryVariables
>;
export const CreateCustomAbiDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "CreateCustomAbi" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "CreateCustomAbiInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "createCustomAbi" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "contractAddress" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  CreateCustomAbiMutation,
  CreateCustomAbiMutationVariables
>;
export const CreateTemplateDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "CreateTemplate" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "CreateTemplateInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "createTemplate" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  CreateTemplateMutation,
  CreateTemplateMutationVariables
>;
export const SmartContractsAbisDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "SmartContractsAbis" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "chainId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ChainId" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "organizationId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "customAbis" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "chainId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "chainId" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "organizationId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "organizationId" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "abi" } },
                { kind: "Field", name: { kind: "Name", value: "chainId" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "contractAddress" },
                },
                { kind: "Field", name: { kind: "Name", value: "name" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  SmartContractsAbisQuery,
  SmartContractsAbisQueryVariables
>;
export const GenerateTransactionFromArgsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "GenerateTransactionFromArgs" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "GenerateTransactionInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "generateTransactionFromArgs" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "to" } },
                { kind: "Field", name: { kind: "Name", value: "value" } },
                { kind: "Field", name: { kind: "Name", value: "data" } },
                { kind: "Field", name: { kind: "Name", value: "operation" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  GenerateTransactionFromArgsQuery,
  GenerateTransactionFromArgsQueryVariables
>;
export const RecommendedPolicyDelegateBatchDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "RecommendedPolicyDelegateBatch" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "RecommendedDelegateBatchInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "recommendedPolicyDelegateBatch" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "policyRules" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "groupId" },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "nextTransactionIndex" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "approvalThreshold" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  RecommendedPolicyDelegateBatchQuery,
  RecommendedPolicyDelegateBatchQueryVariables
>;
export const RecommendedPolicyDelegateSmartContractTransactionDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: {
        kind: "Name",
        value: "RecommendedPolicyDelegateSmartContractTransaction",
      },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: {
                kind: "Name",
                value: "RecommendedDelegateSmartContractTxInput",
              },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: {
              kind: "Name",
              value: "recommendedPolicyDelegateSmartContractTransaction",
            },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "policyRules" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "groupId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "allowlistPolicies" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "policyHash" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "functionAccesses" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "sig" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "nextTransactionIndex" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "approvalThreshold" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  RecommendedPolicyDelegateSmartContractTransactionQuery,
  RecommendedPolicyDelegateSmartContractTransactionQueryVariables
>;
export const RecommendedPolicyDelegateSwapDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "RecommendedPolicyDelegateSwap" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "RecommendedDelegateSwapInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "recommendedPolicyDelegateSwap" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "policyRules" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "groupId" },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "nextTransactionIndex" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "approvalThreshold" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  RecommendedPolicyDelegateSwapQuery,
  RecommendedPolicyDelegateSwapQueryVariables
>;
export const RecommendedPolicyDelegateTransferDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "RecommendedPolicyDelegateTransfer" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "CreateDelegateTransferInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "recommendedPolicyDelegateTransfer" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "policyRules" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "groupId" },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "nextTransactionIndex" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "approvalThreshold" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  RecommendedPolicyDelegateTransferQuery,
  RecommendedPolicyDelegateTransferQueryVariables
>;
export const ProposeDelegateTransactionDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "ProposeDelegateTransaction" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ProposeDelegateTransactionInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "proposeDelegateTransaction" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "transactionId" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  ProposeDelegateTransactionMutation,
  ProposeDelegateTransactionMutationVariables
>;
export const ProposeOwnerTransactionDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "ProposeOwnerTransaction" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ProposeOwnerTransactionInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "proposeOwnerTransaction" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "transactionId" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  ProposeOwnerTransactionMutation,
  ProposeOwnerTransactionMutationVariables
>;
export const ProposeUpdateAutomationTransactionDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "ProposeUpdateAutomationTransaction" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "ProposeUpdateAutomationInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "proposeUpdateAutomationTransaction" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "transactionId" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  ProposeUpdateAutomationTransactionMutation,
  ProposeUpdateAutomationTransactionMutationVariables
>;
export const RejectAutomationTemplateProposalDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "RejectAutomationTemplateProposal" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: {
                kind: "Name",
                value: "RejectAutomationTemplateProposalInput",
              },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "rejectAutomationTemplateProposal" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  RejectAutomationTemplateProposalMutation,
  RejectAutomationTemplateProposalMutationVariables
>;
export const RejectDelegateTransactionDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "RejectDelegateTransaction" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "transactionId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "TransactionId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "rejectDelegateTransaction" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "transactionId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "transactionId" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "transactionId" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  RejectDelegateTransactionMutation,
  RejectDelegateTransactionMutationVariables
>;
export const GetSafeIntentDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "GetSafeIntent" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "id" } },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "String" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "safeIntent" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "id" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "id" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "FullSafeIntent" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FullSafeIntent" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SafeIntent" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "safe" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CompactSafeFields" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "signatures" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "walletId" } },
                { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                { kind: "Field", name: { kind: "Name", value: "walletName" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "walletAddress" },
                },
                { kind: "Field", name: { kind: "Name", value: "userId" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "isForPlayground" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "signaturesRequired" },
          },
          { kind: "Field", name: { kind: "Name", value: "transactionStatus" } },
          { kind: "Field", name: { kind: "Name", value: "safeIntent" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeIntentHash" } },
          { kind: "Field", name: { kind: "Name", value: "actionStatus" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "createdBy" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetSafeIntentQuery, GetSafeIntentQueryVariables>;
export const GetSafeIntentsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "GetSafeIntents" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "SafeIntentsInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "safeIntents" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "FullSafeIntent" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FullSafeIntent" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SafeIntent" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "safe" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CompactSafeFields" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "signatures" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "walletId" } },
                { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                { kind: "Field", name: { kind: "Name", value: "walletName" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "walletAddress" },
                },
                { kind: "Field", name: { kind: "Name", value: "userId" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "isForPlayground" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "signaturesRequired" },
          },
          { kind: "Field", name: { kind: "Name", value: "transactionStatus" } },
          { kind: "Field", name: { kind: "Name", value: "safeIntent" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeIntentHash" } },
          { kind: "Field", name: { kind: "Name", value: "actionStatus" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "createdBy" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetSafeIntentsQuery, GetSafeIntentsQueryVariables>;
export const GetSafeIntentGroupDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "GetSafeIntentGroup" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "id" } },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "String" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "safeIntentGroup" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "id" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "id" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "safeIntents" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "FullSafeIntent" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FullSafeIntent" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SafeIntent" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "safe" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CompactSafeFields" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "signatures" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "walletId" } },
                { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                { kind: "Field", name: { kind: "Name", value: "walletName" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "walletAddress" },
                },
                { kind: "Field", name: { kind: "Name", value: "userId" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "isForPlayground" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "signaturesRequired" },
          },
          { kind: "Field", name: { kind: "Name", value: "transactionStatus" } },
          { kind: "Field", name: { kind: "Name", value: "safeIntent" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeIntentHash" } },
          { kind: "Field", name: { kind: "Name", value: "actionStatus" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "createdBy" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  GetSafeIntentGroupQuery,
  GetSafeIntentGroupQueryVariables
>;
export const UpdateSafeIntentDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "UpdateSafeIntent" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "UpdateSafeIntentInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "updateSafeIntent" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  UpdateSafeIntentMutation,
  UpdateSafeIntentMutationVariables
>;
export const GetTransactionConfirmationsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "getTransactionConfirmations" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "transactionId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "TransactionId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "transaction" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "transactionId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "transactionId" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "__typename" } },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "OwnerTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdAt" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "confirmationDetails" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: {
                                kind: "Name",
                                value: "confirmationsRequired",
                              },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "confirmations" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "wallet" },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "walletId",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "address",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: { kind: "Name", value: "name" },
                                        },
                                        {
                                          kind: "InlineFragment",
                                          typeCondition: {
                                            kind: "NamedType",
                                            name: {
                                              kind: "Name",
                                              value: "InternalWallet",
                                            },
                                          },
                                          selectionSet: {
                                            kind: "SelectionSet",
                                            selections: [
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "contact",
                                                },
                                                selectionSet: {
                                                  kind: "SelectionSet",
                                                  selections: [
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "__typename",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "contactId",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "firstName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "lastName",
                                                      },
                                                    },
                                                  ],
                                                },
                                              },
                                            ],
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "Field",
                                    name: {
                                      kind: "Name",
                                      value: "signerClassification",
                                    },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "signature" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "DelegateTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdAt" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "confirmationDetails" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: {
                                kind: "Name",
                                value: "confirmationsRequired",
                              },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "confirmations" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "wallet" },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "walletId",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "address",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: { kind: "Name", value: "name" },
                                        },
                                        {
                                          kind: "InlineFragment",
                                          typeCondition: {
                                            kind: "NamedType",
                                            name: {
                                              kind: "Name",
                                              value: "InternalWallet",
                                            },
                                          },
                                          selectionSet: {
                                            kind: "SelectionSet",
                                            selections: [
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "contact",
                                                },
                                                selectionSet: {
                                                  kind: "SelectionSet",
                                                  selections: [
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "__typename",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "contactId",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "firstName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "lastName",
                                                      },
                                                    },
                                                  ],
                                                },
                                              },
                                            ],
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "Field",
                                    name: {
                                      kind: "Name",
                                      value: "signerClassification",
                                    },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "signature" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  GetTransactionConfirmationsQuery,
  GetTransactionConfirmationsQueryVariables
>;
export const GetTransactionDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "getTransaction" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "transactionId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "TransactionId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "transaction" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "transactionId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "transactionId" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "__typename" } },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "OwnerTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "nonce" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "safeTxHash" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "status" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "txData" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "to" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "value" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "data" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "operation" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "confirmationDetails" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: {
                                kind: "Name",
                                value: "confirmationsRequired",
                              },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "callerOwners" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "confirmations" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "signature" },
                                  },
                                  {
                                    kind: "Field",
                                    name: {
                                      kind: "Name",
                                      value: "signerClassification",
                                    },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "wallet" },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "walletId",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "address",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: { kind: "Name", value: "name" },
                                        },
                                        {
                                          kind: "InlineFragment",
                                          typeCondition: {
                                            kind: "NamedType",
                                            name: {
                                              kind: "Name",
                                              value: "InternalWallet",
                                            },
                                          },
                                          selectionSet: {
                                            kind: "SelectionSet",
                                            selections: [
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "createdAt",
                                                },
                                              },
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "contact",
                                                },
                                                selectionSet: {
                                                  kind: "SelectionSet",
                                                  selections: [
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "__typename",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "contactId",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "firstName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "lastName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "createdAt",
                                                      },
                                                    },
                                                  ],
                                                },
                                              },
                                            ],
                                          },
                                        },
                                        {
                                          kind: "InlineFragment",
                                          typeCondition: {
                                            kind: "NamedType",
                                            name: {
                                              kind: "Name",
                                              value: "ExternalWallet",
                                            },
                                          },
                                          selectionSet: {
                                            kind: "SelectionSet",
                                            selections: [
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "createdAt",
                                                },
                                              },
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "contact",
                                                },
                                                selectionSet: {
                                                  kind: "SelectionSet",
                                                  selections: [
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "__typename",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "contactId",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "firstName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "lastName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "orgName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "orgAddress",
                                                      },
                                                    },
                                                  ],
                                                },
                                              },
                                            ],
                                          },
                                        },
                                      ],
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "executionDetails" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "executedAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "transactionHash" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdAt" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "safe" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "FragmentSpread",
                              name: {
                                kind: "Name",
                                value: "CompactSafeFields",
                              },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "balances" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "FragmentSpread",
                                    name: {
                                      kind: "Name",
                                      value: "BalanceFragment",
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdBy" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "id" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "firstName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "lastName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "email" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: {
                            kind: "Name",
                            value: "OwnerSmartContractTransaction",
                          },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: {
                            kind: "Name",
                            value: "OwnerBatchTransaction",
                          },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "OwnerTransfer" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "transfer" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "amount" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "toAddress" },
                                  },
                                  {
                                    kind: "Field",
                                    name: {
                                      kind: "Name",
                                      value: "tokenAddress",
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "OwnerSwap" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "FragmentSpread",
                              name: { kind: "Name", value: "OwnerSwapDetails" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: {
                            kind: "Name",
                            value: "SafeOwnershipUpdateTransaction",
                          },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "ownersToAdd" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "ownersToRemove" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "newThreshold" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: {
                            kind: "Name",
                            value: "UpdatePolicyTransaction",
                          },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "policyChanges" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "__typename" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "groupId" },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "AddGroupPolicyAccess",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "policies",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "RemoveGroupPolicyAccess",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "policies",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "AddDelegatesToGroup",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "delegates",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "RemoveDelegatesFromGroup",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "delegates",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "AddDestinations",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "token",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "destinations",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "RemoveDestinations",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "token",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "destinations",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "AddSpendingLimits",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "token",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "limits",
                                          },
                                          selectionSet: {
                                            kind: "SelectionSet",
                                            selections: [
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "valueLimit",
                                                },
                                              },
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "approvals",
                                                },
                                              },
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "timePeriod",
                                                },
                                              },
                                            ],
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "SetContractAccess",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "FragmentSpread",
                                          name: {
                                            kind: "Name",
                                            value: "SetContractAccessFragment",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "SetAccessList",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "FragmentSpread",
                                          name: {
                                            kind: "Name",
                                            value: "SetAccessListFragment",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "AddSwapLimits",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "FragmentSpread",
                                          name: {
                                            kind: "Name",
                                            value: "AddSwapLimitsFragment",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "StartAutomationTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "__typename" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "type" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "taskId" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "WalletConnectTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "WalletConnectDetails" },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "DelegateTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionIndex" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "delegateAddress" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "delegateTxHash" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "status" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "txData" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "to" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "value" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "data" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "operation" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "recommendedPolicy" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "groupId" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "confirmationDetails" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: {
                                kind: "Name",
                                value: "confirmationsRequired",
                              },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "callerOwners" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "confirmations" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "signature" },
                                  },
                                  {
                                    kind: "Field",
                                    name: {
                                      kind: "Name",
                                      value: "signerClassification",
                                    },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "wallet" },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "walletId",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "address",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: { kind: "Name", value: "name" },
                                        },
                                        {
                                          kind: "InlineFragment",
                                          typeCondition: {
                                            kind: "NamedType",
                                            name: {
                                              kind: "Name",
                                              value: "InternalWallet",
                                            },
                                          },
                                          selectionSet: {
                                            kind: "SelectionSet",
                                            selections: [
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "createdAt",
                                                },
                                              },
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "contact",
                                                },
                                                selectionSet: {
                                                  kind: "SelectionSet",
                                                  selections: [
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "__typename",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "contactId",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "firstName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "lastName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "createdAt",
                                                      },
                                                    },
                                                  ],
                                                },
                                              },
                                            ],
                                          },
                                        },
                                        {
                                          kind: "InlineFragment",
                                          typeCondition: {
                                            kind: "NamedType",
                                            name: {
                                              kind: "Name",
                                              value: "ExternalWallet",
                                            },
                                          },
                                          selectionSet: {
                                            kind: "SelectionSet",
                                            selections: [
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "createdAt",
                                                },
                                              },
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "contact",
                                                },
                                                selectionSet: {
                                                  kind: "SelectionSet",
                                                  selections: [
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "__typename",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "contactId",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "firstName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "lastName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "orgName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "orgAddress",
                                                      },
                                                    },
                                                  ],
                                                },
                                              },
                                            ],
                                          },
                                        },
                                      ],
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "executionDetails" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "executedAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "transactionHash" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdAt" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "safe" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "FragmentSpread",
                              name: {
                                kind: "Name",
                                value: "CompactSafeFields",
                              },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "balances" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "FragmentSpread",
                                    name: {
                                      kind: "Name",
                                      value: "BalanceFragment",
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdBy" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "id" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "firstName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "lastName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "email" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "DelegateTransfer" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "transfer" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "amount" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "toAddress" },
                                  },
                                  {
                                    kind: "Field",
                                    name: {
                                      kind: "Name",
                                      value: "tokenAddress",
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "DelegateSwap" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                            {
                              kind: "FragmentSpread",
                              name: {
                                kind: "Name",
                                value: "DelegateSwapDetails",
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: {
                            kind: "Name",
                            value: "DelegateSmartContractTransaction",
                          },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: {
                            kind: "Name",
                            value: "DelegateBatchTransaction",
                          },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FunctionAccessFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "FunctionAccess" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "sig" } },
          { kind: "Field", name: { kind: "Name", value: "valueLimit" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SwapLimitFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SwapLimit" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "inputTokenAmount" } },
          { kind: "Field", name: { kind: "Name", value: "outputToken" } },
          { kind: "Field", name: { kind: "Name", value: "timePeriod" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "ConfirmationDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "TransactionConfirmationDetails" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "confirmationsRequired" },
          },
          { kind: "Field", name: { kind: "Name", value: "callerOwners" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "confirmations" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "signature" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "signerClassification" },
                },
                { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "wallet" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "__typename" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "walletId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "address" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "InternalWallet" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contact" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "__typename" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "contactId" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "firstName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "lastName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "ExternalWallet" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contact" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "__typename" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "contactId" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "firstName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "lastName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "orgName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "orgAddress" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "BalanceFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Balance" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "assetBalance" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "asset" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "symbol" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "decimals" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "contractAddress" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "priceQuote" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "price" } },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "OwnerSwapDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "OwnerSwap" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "swap" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "sellToken" } },
                { kind: "Field", name: { kind: "Name", value: "buyToken" } },
                { kind: "Field", name: { kind: "Name", value: "sellAmount" } },
                { kind: "Field", name: { kind: "Name", value: "buyAmount" } },
                { kind: "Field", name: { kind: "Name", value: "recipient" } },
                { kind: "Field", name: { kind: "Name", value: "type" } },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SetContractAccessFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SetContractAccess" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "groupId" } },
          { kind: "Field", name: { kind: "Name", value: "target" } },
          { kind: "Field", name: { kind: "Name", value: "allowed" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SetAccessListFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SetAccessList" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "groupId" } },
          { kind: "Field", name: { kind: "Name", value: "target" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "functionAccesses" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "FunctionAccessFragment" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AddSwapLimitsFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "AddSwapLimits" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "groupId" } },
          { kind: "Field", name: { kind: "Name", value: "inputToken" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "limits" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "SwapLimitFragment" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "WalletConnectDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "WalletConnectTransaction" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "pairingTopic" } },
          { kind: "Field", name: { kind: "Name", value: "topic" } },
          { kind: "Field", name: { kind: "Name", value: "eventId" } },
          { kind: "Field", name: { kind: "Name", value: "sourceName" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "createdBy" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
                { kind: "Field", name: { kind: "Name", value: "email" } },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "confirmationDetails" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "ConfirmationDetails" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "executionDetails" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "executedAt" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "transactionHash" },
                },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "safe" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CompactSafeFields" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "balances" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "BalanceFragment" },
                      },
                    ],
                  },
                },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "sourceName" } },
          { kind: "Field", name: { kind: "Name", value: "status" } },
          { kind: "Field", name: { kind: "Name", value: "transactionId" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "txData" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "to" } },
                { kind: "Field", name: { kind: "Name", value: "value" } },
                { kind: "Field", name: { kind: "Name", value: "data" } },
                { kind: "Field", name: { kind: "Name", value: "operation" } },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "DelegateSwapDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "DelegateSwap" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "swap" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "sellToken" } },
                { kind: "Field", name: { kind: "Name", value: "buyToken" } },
                { kind: "Field", name: { kind: "Name", value: "sellAmount" } },
                { kind: "Field", name: { kind: "Name", value: "buyAmount" } },
                { kind: "Field", name: { kind: "Name", value: "recipient" } },
                { kind: "Field", name: { kind: "Name", value: "type" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetTransactionQuery, GetTransactionQueryVariables>;
export const GetBuiltTransactionDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "getBuiltTransaction" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "id" } },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "String" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "builtTransaction" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "id" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "id" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "__typename" } },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "StartAutomationTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "__typename" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "nonce" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "safeTxHash" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "status" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "txData" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "to" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "value" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "data" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "operation" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "executionDetails" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "executedAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "transactionHash" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdAt" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "safe" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "FragmentSpread",
                              name: {
                                kind: "Name",
                                value: "CompactSafeFields",
                              },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "balances" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "FragmentSpread",
                                    name: {
                                      kind: "Name",
                                      value: "BalanceFragment",
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdBy" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "id" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "firstName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "lastName" },
                            },
                          ],
                        },
                      },
                      { kind: "Field", name: { kind: "Name", value: "type" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "taskId" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "SafeIntent" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "FullSafeIntent" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "BalanceFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Balance" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "assetBalance" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "asset" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "symbol" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "decimals" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "contractAddress" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "priceQuote" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "price" } },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FullSafeIntent" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SafeIntent" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "safe" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CompactSafeFields" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "signatures" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "walletId" } },
                { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                { kind: "Field", name: { kind: "Name", value: "walletName" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "walletAddress" },
                },
                { kind: "Field", name: { kind: "Name", value: "userId" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "isForPlayground" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "signaturesRequired" },
          },
          { kind: "Field", name: { kind: "Name", value: "transactionStatus" } },
          { kind: "Field", name: { kind: "Name", value: "safeIntent" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeIntentHash" } },
          { kind: "Field", name: { kind: "Name", value: "actionStatus" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "createdBy" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  GetBuiltTransactionQuery,
  GetBuiltTransactionQueryVariables
>;
export const GetTransactionsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "getTransactions" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "TransactionsInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "transactions" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "__typename" } },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "OwnerTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "nonce" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "status" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "safeTxHash" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "txData" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "to" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "value" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "data" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "operation" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "confirmationDetails" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "callerOwners" },
                            },
                            {
                              kind: "Field",
                              name: {
                                kind: "Name",
                                value: "confirmationsRequired",
                              },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "confirmations" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: {
                                      kind: "Name",
                                      value: "signerClassification",
                                    },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "wallet" },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "walletId",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: { kind: "Name", value: "name" },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "address",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "createdAt",
                                          },
                                        },
                                        {
                                          kind: "InlineFragment",
                                          typeCondition: {
                                            kind: "NamedType",
                                            name: {
                                              kind: "Name",
                                              value: "InternalWallet",
                                            },
                                          },
                                          selectionSet: {
                                            kind: "SelectionSet",
                                            selections: [
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "createdAt",
                                                },
                                              },
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "contact",
                                                },
                                                selectionSet: {
                                                  kind: "SelectionSet",
                                                  selections: [
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "createdAt",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "contactId",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "email",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "firstName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "lastName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "orgName",
                                                      },
                                                    },
                                                  ],
                                                },
                                              },
                                            ],
                                          },
                                        },
                                      ],
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "executionDetails" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "executedAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "transactionHash" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdAt" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "safe" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "safeId" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "name" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "safeAddress" },
                            },
                            {
                              kind: "Field",
                              name: {
                                kind: "Name",
                                value: "approvalThreshold",
                              },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "chainId" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdBy" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "id" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "firstName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "lastName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "email" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "OwnerTransfer" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "transfer" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "amount" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "toAddress" },
                                  },
                                  {
                                    kind: "Field",
                                    name: {
                                      kind: "Name",
                                      value: "tokenAddress",
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "OwnerSwap" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                            {
                              kind: "FragmentSpread",
                              name: { kind: "Name", value: "OwnerSwapDetails" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: {
                            kind: "Name",
                            value: "OwnerSmartContractTransaction",
                          },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: {
                            kind: "Name",
                            value: "OwnerBatchTransaction",
                          },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: {
                            kind: "Name",
                            value: "SafeOwnershipUpdateTransaction",
                          },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "ownersToAdd" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "ownersToRemove" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "newThreshold" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: {
                            kind: "Name",
                            value: "StartAutomationTransaction",
                          },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "type" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "taskId" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: {
                            kind: "Name",
                            value: "UpdatePolicyTransaction",
                          },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "policyChanges" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "__typename" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "groupId" },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "AddGroupPolicyAccess",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "policies",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "RemoveGroupPolicyAccess",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "policies",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "AddDelegatesToGroup",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "delegates",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "RemoveDelegatesFromGroup",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "delegates",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "AddDestinations",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "token",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "destinations",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "RemoveDestinations",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "token",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "destinations",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "InlineFragment",
                                    typeCondition: {
                                      kind: "NamedType",
                                      name: {
                                        kind: "Name",
                                        value: "AddSpendingLimits",
                                      },
                                    },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "token",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "limits",
                                          },
                                          selectionSet: {
                                            kind: "SelectionSet",
                                            selections: [
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "valueLimit",
                                                },
                                              },
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "approvals",
                                                },
                                              },
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "timePeriod",
                                                },
                                              },
                                            ],
                                          },
                                        },
                                      ],
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "WalletConnectTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "WalletConnectDetails" },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "DelegateTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionIndex" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "delegateTxHash" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "status" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "txData" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "to" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "value" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "data" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "operation" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "confirmationDetails" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "callerOwners" },
                            },
                            {
                              kind: "Field",
                              name: {
                                kind: "Name",
                                value: "confirmationsRequired",
                              },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "confirmations" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: {
                                      kind: "Name",
                                      value: "signerClassification",
                                    },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "wallet" },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "__typename",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "walletId",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: { kind: "Name", value: "name" },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "address",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "createdAt",
                                          },
                                        },
                                        {
                                          kind: "InlineFragment",
                                          typeCondition: {
                                            kind: "NamedType",
                                            name: {
                                              kind: "Name",
                                              value: "InternalWallet",
                                            },
                                          },
                                          selectionSet: {
                                            kind: "SelectionSet",
                                            selections: [
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "createdAt",
                                                },
                                              },
                                              {
                                                kind: "Field",
                                                name: {
                                                  kind: "Name",
                                                  value: "contact",
                                                },
                                                selectionSet: {
                                                  kind: "SelectionSet",
                                                  selections: [
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "createdAt",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "contactId",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "email",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "firstName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "lastName",
                                                      },
                                                    },
                                                    {
                                                      kind: "Field",
                                                      name: {
                                                        kind: "Name",
                                                        value: "orgName",
                                                      },
                                                    },
                                                  ],
                                                },
                                              },
                                            ],
                                          },
                                        },
                                      ],
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "executionDetails" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "executedAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "transactionHash" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdAt" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "safe" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "safeId" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "name" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "safeAddress" },
                            },
                            {
                              kind: "Field",
                              name: {
                                kind: "Name",
                                value: "approvalThreshold",
                              },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "chainId" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdBy" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "id" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "firstName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "lastName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "email" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "DelegateTransfer" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "transfer" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "amount" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "toAddress" },
                                  },
                                  {
                                    kind: "Field",
                                    name: {
                                      kind: "Name",
                                      value: "tokenAddress",
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "DelegateSwap" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                            {
                              kind: "FragmentSpread",
                              name: {
                                kind: "Name",
                                value: "DelegateSwapDetails",
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: {
                            kind: "Name",
                            value: "DelegateSmartContractTransaction",
                          },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: {
                            kind: "Name",
                            value: "DelegateBatchTransaction",
                          },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "__typename" },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "ConfirmationDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "TransactionConfirmationDetails" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "confirmationsRequired" },
          },
          { kind: "Field", name: { kind: "Name", value: "callerOwners" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "confirmations" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "signature" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "signerClassification" },
                },
                { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "wallet" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "__typename" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "walletId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "address" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "InternalWallet" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contact" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "__typename" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "contactId" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "firstName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "lastName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "ExternalWallet" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "createdAt" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "contact" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "__typename" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "contactId" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "firstName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "lastName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "orgName" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "orgAddress" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CompactSafeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Safe" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "safeId" } },
          { kind: "Field", name: { kind: "Name", value: "organizationId" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "safeAddress" } },
          { kind: "Field", name: { kind: "Name", value: "ownerAddresses" } },
          { kind: "Field", name: { kind: "Name", value: "approvalThreshold" } },
          { kind: "Field", name: { kind: "Name", value: "currentNonce" } },
          { kind: "Field", name: { kind: "Name", value: "recommendedNonce" } },
          { kind: "Field", name: { kind: "Name", value: "chainId" } },
          { kind: "Field", name: { kind: "Name", value: "state" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "BalanceFragment" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Balance" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "assetBalance" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "asset" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "symbol" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "decimals" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "contractAddress" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "priceQuote" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "price" } },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "OwnerSwapDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "OwnerSwap" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "swap" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "sellToken" } },
                { kind: "Field", name: { kind: "Name", value: "buyToken" } },
                { kind: "Field", name: { kind: "Name", value: "sellAmount" } },
                { kind: "Field", name: { kind: "Name", value: "buyAmount" } },
                { kind: "Field", name: { kind: "Name", value: "recipient" } },
                { kind: "Field", name: { kind: "Name", value: "type" } },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "WalletConnectDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "WalletConnectTransaction" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "__typename" } },
          { kind: "Field", name: { kind: "Name", value: "pairingTopic" } },
          { kind: "Field", name: { kind: "Name", value: "topic" } },
          { kind: "Field", name: { kind: "Name", value: "eventId" } },
          { kind: "Field", name: { kind: "Name", value: "sourceName" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "createdBy" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "id" } },
                { kind: "Field", name: { kind: "Name", value: "firstName" } },
                { kind: "Field", name: { kind: "Name", value: "lastName" } },
                { kind: "Field", name: { kind: "Name", value: "email" } },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "confirmationDetails" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "ConfirmationDetails" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "executionDetails" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "executedAt" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "transactionHash" },
                },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "safe" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CompactSafeFields" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "balances" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "BalanceFragment" },
                      },
                    ],
                  },
                },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "sourceName" } },
          { kind: "Field", name: { kind: "Name", value: "status" } },
          { kind: "Field", name: { kind: "Name", value: "transactionId" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "txData" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "to" } },
                { kind: "Field", name: { kind: "Name", value: "value" } },
                { kind: "Field", name: { kind: "Name", value: "data" } },
                { kind: "Field", name: { kind: "Name", value: "operation" } },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "DelegateSwapDetails" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "DelegateSwap" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "swap" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "sellToken" } },
                { kind: "Field", name: { kind: "Name", value: "buyToken" } },
                { kind: "Field", name: { kind: "Name", value: "sellAmount" } },
                { kind: "Field", name: { kind: "Name", value: "buyAmount" } },
                { kind: "Field", name: { kind: "Name", value: "recipient" } },
                { kind: "Field", name: { kind: "Name", value: "type" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  GetTransactionsQuery,
  GetTransactionsQueryVariables
>;
export const GetSafeTransactionsDataDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "getSafeTransactionsData" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "organizationId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "safeId" },
          },
          type: { kind: "NamedType", name: { kind: "Name", value: "SafeId" } },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "transactionTypes" },
          },
          type: {
            kind: "ListType",
            type: {
              kind: "NonNullType",
              type: {
                kind: "NamedType",
                name: { kind: "Name", value: "TransactionType" },
              },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "transactions" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "ObjectValue",
                  fields: [
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "organizationId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "organizationId" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "safeId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "safeId" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "transactionTypes" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "transactionTypes" },
                      },
                    },
                  ],
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "__typename" } },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "OwnerTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "nonce" } },
                      {
                        kind: "InlineFragment",
                        typeCondition: {
                          kind: "NamedType",
                          name: { kind: "Name", value: "OwnerTransfer" },
                        },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "transfer" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "amount" },
                                  },
                                  {
                                    kind: "Field",
                                    name: {
                                      kind: "Name",
                                      value: "tokenAddress",
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "DelegateTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  GetSafeTransactionsDataQuery,
  GetSafeTransactionsDataQueryVariables
>;
export const GetSafeTransactionsInfoDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "getSafeTransactionsInfo" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "organizationId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "OrganizationId" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "safeId" },
          },
          type: { kind: "NamedType", name: { kind: "Name", value: "SafeId" } },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "transactions" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "ObjectValue",
                  fields: [
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "organizationId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "organizationId" },
                      },
                    },
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "safeId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "safeId" },
                      },
                    },
                  ],
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "__typename" } },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "OwnerTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "nonce" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdBy" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "firstName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "lastName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "email" },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "DelegateTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionIndex" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "createdBy" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "firstName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "lastName" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "email" },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "StartAutomationTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "__typename" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "type" } },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  GetSafeTransactionsInfoQuery,
  GetSafeTransactionsInfoQueryVariables
>;
export const SafeWithNonceDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "SafeWithNonce" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "safeId" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "SafeId" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "safe" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "ObjectValue",
                  fields: [
                    {
                      kind: "ObjectField",
                      name: { kind: "Name", value: "safeId" },
                      value: {
                        kind: "Variable",
                        name: { kind: "Name", value: "safeId" },
                      },
                    },
                  ],
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "safeId" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "currentNonce" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "recommendedNonce" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<SafeWithNonceQuery, SafeWithNonceQueryVariables>;
export const SubmitConfirmationDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "mutation",
      name: { kind: "Name", value: "submitConfirmation" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "SubmitConfirmationInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "submitConfirmation" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "__typename" } },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "OwnerTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "safeTxHash" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "nonce" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "txData" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "to" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "value" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "data" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "operation" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "confirmationDetails" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "confirmations" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "wallet" },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "walletId",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "signature" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "InlineFragment",
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "DelegateTransaction" },
                  },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionId" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "delegateTxHash" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "transactionIndex" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "txData" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "to" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "value" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "data" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "operation" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "recommendedPolicy" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "groupId" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "confirmationDetails" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "confirmations" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "wallet" },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "walletId",
                                          },
                                        },
                                      ],
                                    },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "signature" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "createdAt" },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  SubmitConfirmationMutation,
  SubmitConfirmationMutationVariables
>;

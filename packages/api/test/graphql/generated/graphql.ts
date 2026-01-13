/* eslint-disable */
import { Address } from '@fountain/protocol-sdk/src/types/Address';
import { ChainId } from '@fountain/protocol-sdk/src/types/ChainId';
import { Operation } from '@fountain/protocol-sdk/src/types/Operation';
import { Email } from '@fountain/common/src/Email';
import { AbiId, ContactId, InvitationId, OrganizationId, UserId, WalletId, WalletGroupId, SafeId,} from '@fountain/drizzle';
import { TransactionId } from '@fountain/drizzle/src/transaction/database/getTransactions';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  AbiId: { input: any; output: any; }
  Address: { input: Address; output: Address; }
  ApiKeyId: { input: any; output: any; }
  BigInt: { input: bigint; output: bigint; }
  ChainId: { input: ChainId; output: ChainId; }
  ContactId: { input: ContactId; output: ContactId; }
  DateTime: { input: any; output: any; }
  Email: { input: Email; output: Email; }
  InvitationId: { input: InvitationId; output: InvitationId; }
  JSON: { input: any; output: any; }
  Operation: { input: Operation; output: Operation; }
  OrganizationId: { input: OrganizationId; output: OrganizationId; }
  SafeId: { input: SafeId; output: SafeId; }
  TemplateId: { input: any; output: any; }
  TransactionHash: { input: any; output: any; }
  TransactionId: { input: TransactionId; output: TransactionId; }
  UserId: { input: UserId; output: UserId; }
  WalletGroupId: { input: WalletGroupId; output: WalletGroupId; }
  WalletId: { input: WalletId; output: WalletId; }
};

export type AccessList = {
  __typename?: 'AccessList';
  createdAt: Scalars['DateTime']['output'];
  email: Scalars['Email']['output'];
  firstName: Scalars['String']['output'];
  lastName: Scalars['String']['output'];
};

export type AddDelegatesToGroup = PolicyChange & {
  __typename?: 'AddDelegatesToGroup';
  delegates: Array<Scalars['Address']['output']>;
  groupId: Scalars['String']['output'];
};

export type AddDestinations = PolicyChange & {
  __typename?: 'AddDestinations';
  destinations: Array<Scalars['Address']['output']>;
  groupId: Scalars['String']['output'];
  token: Scalars['Address']['output'];
};

export type AddGroupPolicyAccess = PolicyChange & {
  __typename?: 'AddGroupPolicyAccess';
  groupId: Scalars['String']['output'];
  policies: Array<Scalars['Address']['output']>;
};

export type AddGroupToSafe = PolicyChange & {
  __typename?: 'AddGroupToSafe';
  groupId: Scalars['String']['output'];
};

export type AddSecretsToTaskIdInput = {
  automationNonce?: InputMaybe<Scalars['Int']['input']>;
  chainId: Scalars['ChainId']['input'];
  safeAddress?: InputMaybe<Scalars['Address']['input']>;
  taskId: Scalars['String']['input'];
};

export type AddSpendingLimits = PolicyChange & {
  __typename?: 'AddSpendingLimits';
  groupId: Scalars['String']['output'];
  limits: Array<SpendingLimit>;
  token: Scalars['Address']['output'];
};

export type AddSwapLimits = PolicyChange & {
  __typename?: 'AddSwapLimits';
  groupId: Scalars['String']['output'];
  inputToken: Scalars['Address']['output'];
  limits: Array<SwapLimit>;
};

export type AddWalletsToGroupInput = {
  groupId: Scalars['WalletGroupId']['input'];
  organizationId: Scalars['OrganizationId']['input'];
  walletIds: Array<Scalars['WalletId']['input']>;
};

export type AllowlistPolicy = {
  __typename?: 'AllowlistPolicy';
  functionAccesses: Array<FunctionAccess>;
  policyHash: Scalars['String']['output'];
  target: Scalars['Address']['output'];
};

export type AllowlistPolicyInput = {
  functionAccesses: Array<FunctionAccessInput>;
  policyHash: Scalars['String']['input'];
  target: Scalars['Address']['input'];
};

export type ApiKey = {
  __typename?: 'ApiKey';
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ApiKeyId']['output'];
  key: Scalars['String']['output'];
  lastUsed?: Maybe<Scalars['DateTime']['output']>;
  name: Scalars['String']['output'];
};

export type Asset = {
  __typename?: 'Asset';
  chainId: Scalars['ChainId']['output'];
  contractAddress: Scalars['Address']['output'];
  decimals: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  priceQuote?: Maybe<PriceQuote>;
  symbol: Scalars['String']['output'];
};

export type AutomationExecutionDetailsRes = {
  __typename?: 'AutomationExecutionDetailsRes';
  blockNumber: Scalars['Int']['output'];
  blockTimestamp?: Maybe<Scalars['Int']['output']>;
  chainId?: Maybe<Scalars['ChainId']['output']>;
  feeDetails?: Maybe<FeeDetails>;
  gasFee: Scalars['String']['output'];
  incomingTransfers?: Maybe<Array<ExecutionDetailsTransfer>>;
  outgoingTransfers?: Maybe<Array<ExecutionDetailsTransfer>>;
  removePositionStats?: Maybe<RemovePositionStats>;
  safeAddress?: Maybe<Scalars['Address']['output']>;
  taskId?: Maybe<Scalars['String']['output']>;
  transactionHash: Scalars['String']['output'];
};

export type AutomationTransactionInput = {
  taskId?: InputMaybe<Scalars['String']['input']>;
  transactionId?: InputMaybe<Scalars['TransactionId']['input']>;
  type?: InputMaybe<AutomationTxType>;
};

export enum AutomationTxType {
  Cancel = 'cancel',
  Start = 'start'
}

export enum AutomationType {
  Offchain = 'offchain',
  Onchain = 'onchain'
}

export type Balance = {
  __typename?: 'Balance';
  asset: Asset;
  assetBalance: Scalars['String']['output'];
};

export type BuiltTransaction = SafeIntent | StartAutomationTransaction;

export type ChangePriceInput = {
  chainId: Scalars['ChainId']['input'];
  mode?: InputMaybe<Scalars['String']['input']>;
  newPrice: Scalars['Float']['input'];
  token0: Scalars['Address']['input'];
  token1: Scalars['Address']['input'];
};

export type Confirmation = {
  __typename?: 'Confirmation';
  /** The timestamp that this Signature was submitted to us. */
  createdAt: Scalars['DateTime']['output'];
  /** The final signature as a string. */
  signature: Scalars['String']['output'];
  /**
   * The classification of the signer of this confirmation -
   * i.e. whether or not they are acting as an owner or a delegate.
   */
  signerClassification: SignerClassification;
  /** The signing wallet. */
  wallet: Wallet;
};

export type Contact = {
  contactId: Scalars['ContactId']['output'];
  createdAt: Scalars['DateTime']['output'];
  email: Scalars['Email']['output'];
  firstName: Scalars['String']['output'];
  lastName: Scalars['String']['output'];
  orgAddress?: Maybe<Scalars['String']['output']>;
  orgName?: Maybe<Scalars['String']['output']>;
};

export enum ContactType {
  External = 'EXTERNAL',
  Internal = 'INTERNAL'
}

export type CreateApiKeyInput = {
  name: Scalars['String']['input'];
};

export type CreateContactInput = {
  contactType: ContactType;
  individualContactInput?: InputMaybe<IndividualContactInput>;
  organizationContactInput?: InputMaybe<OrganizationContactInput>;
  organizationId: Scalars['OrganizationId']['input'];
};

export type CreateCustomAbiInput = {
  /** The custom ABI for the contract. */
  abi: Scalars['String']['input'];
  /** The chain ID where the contract is deployed. */
  chainId: Scalars['ChainId']['input'];
  /** The address of the contract. */
  contractAddress: Scalars['Address']['input'];
  /** Name of the contract */
  name: Scalars['String']['input'];
  /** Organization ID where is gonna be stored the ABI. */
  organizationId: Scalars['OrganizationId']['input'];
};

export type CreateDelegateTransferInput = {
  /** The amount of tokens to transfer. */
  amount: Scalars['BigInt']['input'];
  /**
   * The contract address of the token to transfer.
   * NATIVE_CURRENCY_ADDRESS is used for ETH or native asset
   */
  contractAddress: Scalars['Address']['input'];
  /** The address of the delegate. */
  delegateAddress: Scalars['Address']['input'];
  /** The internal Fountain ID for this Safe. */
  safeId: Scalars['SafeId']['input'];
  /** The address of the recipient. */
  toAddress: Scalars['Address']['input'];
};

export type CreateOwnerTransferInput = {
  /** The amount of tokens to transfer. */
  amount: Scalars['BigInt']['input'];
  /**
   * The contract address of the token to transfer.
   * NATIVE_CURRENCY_ADDRESS is used for ETH or native asset
   */
  contractAddress: Scalars['Address']['input'];
  /**
   * The nonce for this Safe transaction.
   * If nonce is not provided, the next recommended nonce will be used.
   */
  nonce?: InputMaybe<Scalars['Int']['input']>;
  /** The internal Fountain ID for this Safe. */
  safeId: Scalars['SafeId']['input'];
  /** The address of the recipient. */
  toAddress: Scalars['Address']['input'];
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
  newThreshold?: InputMaybe<Scalars['Int']['input']>;
  /**
   * The nonce to use for this transaction.
   *
   * If unset, the next recommended nonce will be used.
   */
  nonce?: InputMaybe<Scalars['Int']['input']>;
  /**
   * If specified, will add these addresses as safe owners.
   *
   * None of these addresses must currently be safe owners.
   */
  ownersToAdd?: InputMaybe<Array<Scalars['Address']['input']>>;
  /**
   * If specified, will remove these addresses as safe owners.
   *
   * All of these addresses must currently be safe owners.
   */
  ownersToRemove?: InputMaybe<Array<Scalars['Address']['input']>>;
  /**
   * The ID of the safe to update ownership of.
   *
   * The chain in scope during this request is the chain that this safe is
   * deployed on.
   */
  safeId: Scalars['SafeId']['input'];
};

export type CreateTemplateInput = {
  chainId: Scalars['ChainId']['input'];
  data: Scalars['String']['input'];
  name: Scalars['String']['input'];
  operation: Scalars['Operation']['input'];
  organizationId: Scalars['OrganizationId']['input'];
  to: Scalars['Address']['input'];
  value: Scalars['String']['input'];
};

export type CreateUpdatePolicyTransactionInput = {
  /**
   * The nonce for this Safe transaction.
   * If nonce is not provided, the next recommended nonce will be used.
   */
  nonce?: InputMaybe<Scalars['Int']['input']>;
  /** The final desired state for the Safe's policy rules. */
  policyRules: Array<PolicyRulesInput>;
  /** The internal Fountain ID for this Safe. */
  safeId: Scalars['SafeId']['input'];
};

export type CreateWalletGroupInput = {
  name: Scalars['String']['input'];
  organizationId: Scalars['OrganizationId']['input'];
  walletIds: Array<Scalars['WalletId']['input']>;
};

export type CreateWalletInput = {
  address: Scalars['Address']['input'];
  chainIds: Array<Scalars['ChainId']['input']>;
  contactId: Scalars['ContactId']['input'];
  groupIds?: InputMaybe<Array<Scalars['WalletGroupId']['input']>>;
  name: Scalars['String']['input'];
  organizationId: Scalars['OrganizationId']['input'];
};

export type CustomAbi = {
  __typename?: 'CustomAbi';
  /** The custom ABI for the contract. */
  abi: Scalars['String']['output'];
  /** The chain ID where the contract is deployed. */
  chainId: Scalars['ChainId']['output'];
  /** The address of the contract. */
  contractAddress: Scalars['Address']['output'];
  id?: Maybe<Scalars['AbiId']['output']>;
  /** Name of the contract */
  name: Scalars['String']['output'];
};

export type DebugData = {
  __typename?: 'DebugData';
  generatedTx?: Maybe<TransactionData>;
  triggered?: Maybe<Scalars['Boolean']['output']>;
};

export type DelegateBatchTransaction = DelegateTransaction & {
  __typename?: 'DelegateBatchTransaction';
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  delegateAddress: Scalars['Address']['output'];
  delegateTxHash: Scalars['String']['output'];
  executionDetails?: Maybe<TransactionExecutionDetails>;
  recommendedPolicy: PolicyRules;
  safe: Safe;
  status: TransactionStatus;
  transactionId: Scalars['TransactionId']['output'];
  transactionIndex: Scalars['Int']['output'];
  txData: TransactionData;
};

export type DelegateInput = {
  /** The address of the delegate to lookup. */
  delegateAddress: Scalars['Address']['input'];
  /** SafeId parameter that filters for a specific Safe. */
  safeId: Scalars['SafeId']['input'];
  /** Optional tokenAddress parameter that filters for a specific Token. */
  tokenAddress?: InputMaybe<Scalars['Address']['input']>;
};

export type DelegateProvideLiquidity = {
  chainId: Scalars['ChainId']['input'];
  mode?: InputMaybe<Scalars['String']['input']>;
  receiver: Scalars['Address']['input'];
  token0: Scalars['Address']['input'];
  token1: Scalars['Address']['input'];
};

export type DelegateSmartContractTransaction = DelegateTransaction & {
  __typename?: 'DelegateSmartContractTransaction';
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  delegateAddress: Scalars['Address']['output'];
  delegateTxHash: Scalars['String']['output'];
  executionDetails?: Maybe<TransactionExecutionDetails>;
  recommendedPolicy: PolicyRules;
  safe: Safe;
  status: TransactionStatus;
  transactionId: Scalars['TransactionId']['output'];
  transactionIndex: Scalars['Int']['output'];
  txData: TransactionData;
};

export type DelegateSpending = {
  __typename?: 'DelegateSpending';
  dailySpent: Scalars['BigInt']['output'];
  monthlySpent: Scalars['BigInt']['output'];
  tokenAddress: Scalars['Address']['output'];
  weeklySpent: Scalars['BigInt']['output'];
};

export type DelegateSwap = DelegateTransaction & {
  __typename?: 'DelegateSwap';
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  delegateAddress: Scalars['Address']['output'];
  delegateTxHash: Scalars['String']['output'];
  executionDetails?: Maybe<TransactionExecutionDetails>;
  recommendedPolicy: PolicyRules;
  safe: Safe;
  status: TransactionStatus;
  swap: SwapData;
  transactionId: Scalars['TransactionId']['output'];
  transactionIndex: Scalars['Int']['output'];
  txData: TransactionData;
};

export type DelegateTransaction = {
  confirmationDetails: TransactionConfirmationDetails;
  /** The timestamp that this Transaction was proposed. */
  createdAt: Scalars['DateTime']['output'];
  /** The user that created this Transaction. */
  createdBy: User;
  /** The address of the delegate initiating this Transaction. */
  delegateAddress: Scalars['Address']['output'];
  /** The hash of the safe tx data that needs to be signed. */
  delegateTxHash: Scalars['String']['output'];
  executionDetails?: Maybe<TransactionExecutionDetails>;
  recommendedPolicy: PolicyRules;
  /** The Safe this Transaction belongs to. */
  safe: Safe;
  /** The status of this Transaction. */
  status: TransactionStatus;
  /** The internal Fountain ID for this Transaction. */
  transactionId: Scalars['TransactionId']['output'];
  /** The Transaction index of the delegate transaction. */
  transactionIndex: Scalars['Int']['output'];
  /** The data for this Transaction. */
  txData: TransactionData;
};

export enum DelegateTransactionType {
  /** The __typename for delegate transactions that execute a batch transaction. */
  DelegateBatchTransaction = 'DelegateBatchTransaction',
  /** The __typename for delegate transactions that execute a smart contract function. */
  DelegateSmartContractTransaction = 'DelegateSmartContractTransaction',
  /** The __typename for delegate transactions that swap tokens. */
  DelegateSwap = 'DelegateSwap',
  /** The __typename for delegate transactions that transfer funds out of Safe. */
  DelegateTransfer = 'DelegateTransfer'
}

export type DelegateTransfer = DelegateTransaction & {
  __typename?: 'DelegateTransfer';
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  delegateAddress: Scalars['Address']['output'];
  delegateTxHash: Scalars['String']['output'];
  executionDetails?: Maybe<TransactionExecutionDetails>;
  recommendedPolicy: PolicyRules;
  safe: Safe;
  status: TransactionStatus;
  transactionId: Scalars['TransactionId']['output'];
  transactionIndex: Scalars['Int']['output'];
  transfer: TransferData;
  txData: TransactionData;
};

export type DeleteWalletGroupInput = {
  groupId: Scalars['WalletGroupId']['input'];
  organizationId: Scalars['OrganizationId']['input'];
};

export type DeleteWalletInput = {
  organizationId: Scalars['OrganizationId']['input'];
  walletId: Scalars['WalletId']['input'];
};

export type Error = {
  __typename?: 'Error';
  code: Scalars['Int']['output'];
  description?: Maybe<Scalars['String']['output']>;
  reason: Scalars['String']['output'];
};

export type ErrorResponse = {
  __typename?: 'ErrorResponse';
  error: Error;
};

export type ErrorWrappedZeroExSwapPrice = ErrorResponse | ZeroExSwapPrice;

export type ErrorWrappedZeroExSwapQuote = ErrorResponse | ZeroExSwapQuote;

export type ExecutionDetailsTransfer = {
  __typename?: 'ExecutionDetailsTransfer';
  from: Scalars['Address']['output'];
  to: Scalars['Address']['output'];
  tokenAddress: Scalars['String']['output'];
  value: Scalars['String']['output'];
};

export type ExternalContact = Contact & {
  __typename?: 'ExternalContact';
  contactId: Scalars['ContactId']['output'];
  createdAt: Scalars['DateTime']['output'];
  email: Scalars['Email']['output'];
  firstName: Scalars['String']['output'];
  lastName: Scalars['String']['output'];
  orgAddress?: Maybe<Scalars['String']['output']>;
  orgName?: Maybe<Scalars['String']['output']>;
  wallets: Array<ExternalWallet>;
};

export type ExternalWallet = Wallet & {
  __typename?: 'ExternalWallet';
  address: Scalars['Address']['output'];
  chainIds: Array<Scalars['ChainId']['output']>;
  contact: ExternalContact;
  createdAt: Scalars['DateTime']['output'];
  name: Scalars['String']['output'];
  walletId: Scalars['WalletId']['output'];
};

export type FeeDetails = {
  __typename?: 'FeeDetails';
  gelatoFee?: Maybe<Scalars['String']['output']>;
  slippage?: Maybe<Scalars['String']['output']>;
};

export type FunctionAccess = {
  __typename?: 'FunctionAccess';
  sig: Scalars['String']['output'];
  valueLimit: Scalars['BigInt']['output'];
};

export type FunctionAccessInput = {
  approvals: Scalars['BigInt']['input'];
  operation: Scalars['Operation']['input'];
  sig: Scalars['String']['input'];
  valueLimit: Scalars['BigInt']['input'];
};

export enum GelatoCheckEventName {
  FailedExecution = 'FailedExecution',
  TriggerCheck = 'TriggerCheck'
}

export type GelatoChecks = {
  __typename?: 'GelatoChecks';
  automationManagerAddress?: Maybe<Scalars['Address']['output']>;
  blockTimestamp: Scalars['String']['output'];
  canExec: Scalars['Boolean']['output'];
  errorMessage?: Maybe<Scalars['String']['output']>;
  eventName: GelatoCheckEventName;
  taskId: Scalars['TransactionHash']['output'];
};

export type GelatoChecksInput = {
  chainId: Scalars['ChainId']['input'];
  taskId: Scalars['TransactionHash']['input'];
};

export type GenerateTransactionInput = {
  args: Scalars['String']['input'];
  chainId: Scalars['ChainId']['input'];
  generator: Scalars['String']['input'];
  safeAddress: Scalars['Address']['input'];
};

export type GetAutomationExecDetailsInput = {
  chainId: Scalars['ChainId']['input'];
  safeAddress: Scalars['Address']['input'];
  txHash: Scalars['String']['input'];
};

export type GetAutomationInput = {
  automationManagerAddress: Scalars['Address']['input'];
  automationNonce: Scalars['BigInt']['input'];
  chainId: Scalars['ChainId']['input'];
  safeAddress: Scalars['Address']['input'];
};

export type GetIntentCompletedDetailsInput = {
  chainId: Scalars['ChainId']['input'];
  safeIntentHash: Scalars['String']['input'];
};

export type GetPriceByReservesInput = {
  chainId: Scalars['ChainId']['input'];
  mode?: InputMaybe<Scalars['String']['input']>;
  token0: Scalars['Address']['input'];
  token1: Scalars['Address']['input'];
};

export type GetTemplateInput = {
  organizationId: Scalars['OrganizationId']['input'];
  templateId: Scalars['TemplateId']['input'];
};

export type GrantAccessInput = {
  email: Scalars['Email']['input'];
  firstName: Scalars['String']['input'];
  lastName: Scalars['String']['input'];
};

export type ImportSafeInput = {
  /** The address of the existing deployed SAFE. */
  address: Scalars['Address']['input'];
  /** The Chain ID of the existing deployed safe. */
  chainId: Scalars['ChainId']['input'];
  /** A name for the Safe to create. */
  name: Scalars['String']['input'];
  /** The internal Fountain ID for the organization the Safe should be in. */
  organizationId: Scalars['OrganizationId']['input'];
};

export type IndividualContactInput = {
  email: Scalars['Email']['input'];
  firstName: Scalars['String']['input'];
  lastName: Scalars['String']['input'];
};

export type InitializeEditor = PolicyChange & {
  __typename?: 'InitializeEditor';
  groupId: Scalars['String']['output'];
};

export type IntentCompletedDetails = {
  __typename?: 'IntentCompletedDetails';
  initialRemovalStats?: Maybe<AutomationExecutionDetailsRes>;
  twapExecutionStats?: Maybe<Array<AutomationExecutionDetailsRes>>;
};

export type InternalContact = Contact & {
  __typename?: 'InternalContact';
  contactId: Scalars['ContactId']['output'];
  createdAt: Scalars['DateTime']['output'];
  email: Scalars['Email']['output'];
  firstName: Scalars['String']['output'];
  lastName: Scalars['String']['output'];
  orgAddress?: Maybe<Scalars['String']['output']>;
  orgName?: Maybe<Scalars['String']['output']>;
  user?: Maybe<User>;
  wallets: Array<InternalWallet>;
};

export type InternalWallet = Wallet & {
  __typename?: 'InternalWallet';
  address: Scalars['Address']['output'];
  chainIds: Array<Scalars['ChainId']['output']>;
  contact: InternalContact;
  createdAt: Scalars['DateTime']['output'];
  name: Scalars['String']['output'];
  walletId: Scalars['WalletId']['output'];
};

export type Invitation = {
  __typename?: 'Invitation';
  createdAt: Scalars['DateTime']['output'];
  email: Scalars['Email']['output'];
  expiry: Scalars['DateTime']['output'];
  firstName: Scalars['String']['output'];
  id: Scalars['InvitationId']['output'];
  invitedByUser: User;
  lastName: Scalars['String']['output'];
  organization: Organization;
  role: Role;
  status: InvitationStatus;
  updatedAt: Scalars['DateTime']['output'];
};

export enum InvitationStatus {
  Accepted = 'ACCEPTED',
  Pending = 'PENDING',
  Rejected = 'REJECTED'
}

export type InviteAcceptInput = {
  firstName?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['InvitationId']['input'];
  lastName?: InputMaybe<Scalars['String']['input']>;
};

export type InviteUserInput = {
  email: Scalars['Email']['input'];
  firstName: Scalars['String']['input'];
  lastName: Scalars['String']['input'];
  role: RoleType;
};

export type Member = {
  __typename?: 'Member';
  joinedAt: Scalars['DateTime']['output'];
  role: Role;
  status: MemberStatus;
  user: User;
};

export enum MemberStatus {
  Active = 'ACTIVE',
  Deactivated = 'DEACTIVATED'
}

export type Mutation = {
  __typename?: 'Mutation';
  acceptInvite: User;
  activateMember: Scalars['UserId']['output'];
  addSecretsToTaskIdMutation: Scalars['Boolean']['output'];
  addWalletsToGroup: Scalars['WalletGroupId']['output'];
  changePrice: Scalars['Boolean']['output'];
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
  createWalletGroup: Scalars['WalletGroupId']['output'];
  deactivateMember: Scalars['UserId']['output'];
  delegateProvideLiquidity: Scalars['Boolean']['output'];
  deleteApiKey: ApiKey;
  deleteInvite: Scalars['InvitationId']['output'];
  deleteWallet: Scalars['WalletId']['output'];
  deleteWalletGroup: Scalars['WalletGroupId']['output'];
  /** Add a user to the access list. FOR INTERNAL USE ONLY. */
  grantAccess: AccessList;
  importSafe: Safe;
  initiateSlackAuth: Status;
  inviteUsers: Array<Invitation>;
  /** Propose a new Safe Delegate Transaction. Accepts transaction data and signature. */
  proposeDelegateTransaction: DelegateTransaction;
  /** Propose a new Safe Owner Transaction. Accepts transaction data and signature. */
  proposeOwnerTransaction: OwnerTransaction;
  proposeSafeIntent?: Maybe<Scalars['String']['output']>;
  proposeSafeIntentGroup?: Maybe<Scalars['String']['output']>;
  proposeUpdateAutomationTransaction: TransactionIdResponse;
  register: User;
  rejectAutomationTemplateProposal: Scalars['Boolean']['output'];
  /** Reject a Delegate Transaction. */
  rejectDelegateTransaction: DelegateTransaction;
  rejectInvite: Scalars['InvitationId']['output'];
  /** Resend access email to a user. FOR INTERNAL USE ONLY. */
  resendAccessEmail: AccessList;
  /** Resend email verification to a user using Auth0 API. */
  resendEmailVerification: Scalars['Boolean']['output'];
  resendInvite: Scalars['InvitationId']['output'];
  sendSomeCoin: Scalars['Boolean']['output'];
  signSafeIntent: Scalars['Boolean']['output'];
  /** Submit a confirmation for an existing Transaction. */
  submitConfirmation: Transaction;
  updateApiKey: ApiKey;
  updateMemberRole: Scalars['UserId']['output'];
  updateOrganization: Scalars['OrganizationId']['output'];
  updateSafe: Scalars['SafeId']['output'];
  updateSafeIntent?: Maybe<Scalars['String']['output']>;
  updateUser: User;
  updateWalletGroup: Scalars['WalletGroupId']['output'];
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
  name: Scalars['String']['input'];
};


export type MutationCreateOwnerTransferArgs = {
  input: CreateOwnerTransferInput;
};


export type MutationCreateRejectTransactionArgs = {
  transactionId: Scalars['TransactionId']['input'];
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
  id: Scalars['ApiKeyId']['input'];
};


export type MutationDeleteInviteArgs = {
  id: Scalars['InvitationId']['input'];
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
  code: Scalars['String']['input'];
};


export type MutationInviteUsersArgs = {
  input: Array<InviteUserInput>;
  organizationId: Scalars['OrganizationId']['input'];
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
  transactionId: Scalars['TransactionId']['input'];
};


export type MutationRejectInviteArgs = {
  id: Scalars['InvitationId']['input'];
};


export type MutationResendAccessEmailArgs = {
  email: Scalars['Email']['input'];
};


export type MutationResendEmailVerificationArgs = {
  userId: Scalars['String']['input'];
};


export type MutationResendInviteArgs = {
  id: Scalars['InvitationId']['input'];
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
  addresses?: InputMaybe<Array<Scalars['Address']['input']>>;
  organizationId: Scalars['OrganizationId']['input'];
};

export type Organization = {
  __typename?: 'Organization';
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['OrganizationId']['output'];
  members?: Maybe<Array<Member>>;
  name: Scalars['String']['output'];
  safes?: Maybe<Array<Safe>>;
  users?: Maybe<Array<Maybe<User>>>;
  wallets?: Maybe<Array<Maybe<Wallet>>>;
};


export type OrganizationSafesArgs = {
  chainId?: InputMaybe<Scalars['ChainId']['input']>;
  includeHidden?: InputMaybe<Scalars['Boolean']['input']>;
};


export type OrganizationUsersArgs = {
  emails?: InputMaybe<Array<Scalars['Email']['input']>>;
};


export type OrganizationWalletsArgs = {
  addresses?: InputMaybe<Array<Scalars['Address']['input']>>;
};

export type OrganizationContactInput = {
  contactPersonEmail: Scalars['Email']['input'];
  contactPersonFirstName: Scalars['String']['input'];
  contactPersonLastName: Scalars['String']['input'];
  orgAddress: Scalars['String']['input'];
  orgName: Scalars['String']['input'];
};

export type OwnerBatchTransaction = OwnerTransaction & {
  __typename?: 'OwnerBatchTransaction';
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  nonce: Scalars['Int']['output'];
  safe: Safe;
  safeTxHash: Scalars['String']['output'];
  status: TransactionStatus;
  transactionId: Scalars['TransactionId']['output'];
  txData: TransactionData;
};

export type OwnerSmartContractTransaction = OwnerTransaction & {
  __typename?: 'OwnerSmartContractTransaction';
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  nonce: Scalars['Int']['output'];
  safe: Safe;
  safeTxHash: Scalars['String']['output'];
  status: TransactionStatus;
  transactionId: Scalars['TransactionId']['output'];
  txData: TransactionData;
};

export type OwnerSwap = OwnerTransaction & {
  __typename?: 'OwnerSwap';
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  nonce: Scalars['Int']['output'];
  safe: Safe;
  safeTxHash: Scalars['String']['output'];
  status: TransactionStatus;
  swap: SwapData;
  transactionId: Scalars['TransactionId']['output'];
  txData: TransactionData;
};

export type OwnerTransaction = {
  confirmationDetails: TransactionConfirmationDetails;
  /** The timestamp that this Transaction was proposed. */
  createdAt: Scalars['DateTime']['output'];
  /** The user that created this Transaction. */
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  /**
   * The Transaction nonce within the Safe.
   * Only one transaction can be executed for each nonce within a Safe.
   */
  nonce: Scalars['Int']['output'];
  /** The Safe this Transaction belongs to. */
  safe: Safe;
  /** The hash of the safe tx data that needs to be signed. */
  safeTxHash: Scalars['String']['output'];
  /** The status of this Transaction. */
  status: TransactionStatus;
  /** The internal Fountain ID for this Transaction. */
  transactionId: Scalars['TransactionId']['output'];
  /** The data for this Transaction. */
  txData: TransactionData;
};

export enum OwnerTransactionType {
  /** The __typename for owner transactions that execute a batch transaction. */
  OwnerBatchTransaction = 'OwnerBatchTransaction',
  /** The __typename for owner transactions that execute a smart contract function. */
  OwnerSmartContractTransaction = 'OwnerSmartContractTransaction',
  /** The __typename for owner transactions that swap tokens. */
  OwnerSwap = 'OwnerSwap',
  /** The __typename for owner transactions that transfer funds out of Safe. */
  OwnerTransfer = 'OwnerTransfer',
  /** The __typename for owner transactions that reject an existing transaction. */
  RejectTransaction = 'RejectTransaction',
  /** The __typename for owner transactions that update the ownership and threshold of a Safe. */
  SafeOwnershipUpdateTransaction = 'SafeOwnershipUpdateTransaction',
  /** The __typename for owner transactions that start a new automation. */
  StartAutomationTransaction = 'StartAutomationTransaction',
  /** The __typename for owner transactions that update the policy rules for a Safe. */
  UpdatePolicyTransaction = 'UpdatePolicyTransaction',
  WalletConnectTransaction = 'WalletConnectTransaction'
}

export type OwnerTransfer = OwnerTransaction & {
  __typename?: 'OwnerTransfer';
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  nonce: Scalars['Int']['output'];
  safe: Safe;
  safeTxHash: Scalars['String']['output'];
  status: TransactionStatus;
  transactionId: Scalars['TransactionId']['output'];
  transfer: TransferData;
  txData: TransactionData;
};

export type PendingInvitationsResponse = {
  __typename?: 'PendingInvitationsResponse';
  invitations: Array<Invitation>;
};

export type PolicyChange = {
  groupId: Scalars['String']['output'];
};

export type PolicyRules = {
  __typename?: 'PolicyRules';
  allowlistPolicies: Array<AllowlistPolicy>;
  delegates: Array<Scalars['Address']['output']>;
  groupId: Scalars['String']['output'];
  swapPolicies: Array<SwapPolicy>;
  transferControls: Array<TransferControls>;
};

export type PolicyRulesInput = {
  allowlistPolicies: Array<AllowlistPolicyInput>;
  delegates: Array<Scalars['Address']['input']>;
  /**
   * The ID of the group to modify.
   *
   * If the empty string is passed here, a new group will be created.
   */
  groupId: Scalars['String']['input'];
  swapPolicies: Array<SwapPolicyInput>;
  transferControls: Array<TransferControlsInput>;
};

export enum PolicyType {
  Allowlist = 'Allowlist',
  SpendingLimit = 'SpendingLimit',
  SwapLimit = 'SwapLimit'
}

export type PolicyTypesInput = {
  groupId: Scalars['String']['input'];
  safeId: Scalars['SafeId']['input'];
};

export type PriceQuote = {
  __typename?: 'PriceQuote';
  currency: Scalars['String']['output'];
  price: Scalars['Float']['output'];
  priceChange1H: Scalars['Float']['output'];
  priceChange7D: Scalars['Float']['output'];
  priceChange24H: Scalars['Float']['output'];
  priceChange30D: Scalars['Float']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

export type ProposeDelegateTransactionInput = {
  /** The group ID of the delegate defined in the Safe's policy rules. */
  groupId: Scalars['String']['input'];
  /** The metadata containing additional information for the transaction. */
  metadata?: InputMaybe<TransactionMetadata>;
  /** The internal Fountain ID for this Safe. */
  safeId: Scalars['SafeId']['input'];
  /** The final signature as a string. */
  signature: Scalars['String']['input'];
  /** The public address of the signing wallet. Must be a delegate of the Safe. */
  signerAddress: Scalars['Address']['input'];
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
  nonce: Scalars['Int']['input'];
  /** The internal Fountain ID for this Safe. */
  safeId: Scalars['SafeId']['input'];
  /** The final signature as a string. */
  signature: Scalars['String']['input'];
  /** The public address of the signing wallet. Must be an owner of the Safe. */
  signerAddress: Scalars['Address']['input'];
  /** The data for this Transaction. */
  txData: TransactionDataInput;
  /** The type of owner transaction to create. */
  txType: OwnerTransactionType;
};

export type ProposeSafeIntentGroupInput = {
  intentsWithNames: Array<SafeIntentWithName>;
  safeId: Scalars['SafeId']['input'];
};

export type ProposeSafeIntentInput = {
  name?: InputMaybe<Scalars['String']['input']>;
  safeId: Scalars['SafeId']['input'];
  safeIntent: Scalars['String']['input'];
  /** The final signature as a string. */
  signature?: InputMaybe<Scalars['String']['input']>;
  /** The public address of the signing wallet. Must be an owner of the Safe. */
  signerAddress?: InputMaybe<Scalars['Address']['input']>;
};

export type ProposeUpdateAutomationInput = {
  name: Scalars['String']['input'];
  nonce: Scalars['Int']['input'];
  safeId: Scalars['SafeId']['input'];
  taskId: Scalars['TransactionHash']['input'];
  transactionId: Scalars['TransactionId']['input'];
  txData: TransactionDataInput;
};

export type Query = {
  __typename?: 'Query';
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
  getPriceByReserves: Scalars['String']['output'];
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
  id: Scalars['String']['input'];
};


export type QueryContactArgs = {
  id: Scalars['ContactId']['input'];
};


export type QueryContactsArgs = {
  organizationId: Scalars['OrganizationId']['input'];
};


export type QueryCustomAbisArgs = {
  chainId: Scalars['ChainId']['input'];
  organizationId: Scalars['OrganizationId']['input'];
};


export type QueryDebugTransactionBuilderArgs = {
  chainId: Scalars['ChainId']['input'];
  generateInput?: InputMaybe<GenerateTransactionInput>;
  triggersInput?: InputMaybe<Scalars['String']['input']>;
  type: AutomationType;
};


export type QueryDelegateArgs = {
  input: DelegateInput;
};


export type QueryEmailAccessArgs = {
  email: Scalars['Email']['input'];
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
  symbol: Scalars['String']['input'];
};


export type QueryGetWalletGroupsArgs = {
  organizationId: Scalars['OrganizationId']['input'];
};


export type QueryGetZeroExSwapPriceArgs = {
  input: ZeroExSwapPriceInput;
};


export type QueryGetZeroExSwapQuoteArgs = {
  input: ZeroExSwapQuoteInput;
};


export type QueryInvitationArgs = {
  id: Scalars['InvitationId']['input'];
};


export type QueryMemberArgs = {
  organizationId: Scalars['OrganizationId']['input'];
  userId: Scalars['UserId']['input'];
};


export type QueryOrgWalletsArgs = {
  input: OrgWalletsInput;
};


export type QueryOrganizationArgs = {
  id: Scalars['OrganizationId']['input'];
};


export type QueryPendingInvitationsArgs = {
  orgId: Scalars['OrganizationId']['input'];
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
  id: Scalars['String']['input'];
};


export type QuerySafeIntentGroupArgs = {
  id: Scalars['String']['input'];
};


export type QuerySafeIntentsArgs = {
  input: SafeIntentsInput;
};


export type QuerySafesArgs = {
  chainId?: InputMaybe<Scalars['ChainId']['input']>;
  includeHidden?: InputMaybe<Scalars['Boolean']['input']>;
  organizationId: Scalars['OrganizationId']['input'];
};


export type QueryTemplateArgs = {
  input: GetTemplateInput;
};


export type QueryTemplatesArgs = {
  organizationId: Scalars['OrganizationId']['input'];
};


export type QueryTransactionArgs = {
  transactionId: Scalars['TransactionId']['input'];
};


export type QueryTransactionsArgs = {
  input: TransactionsInput;
};


export type QueryUserArgs = {
  id?: InputMaybe<Scalars['UserId']['input']>;
};


export type QueryUserPendingInvitationsArgs = {
  email: Scalars['Email']['input'];
};


export type QueryUsersArgs = {
  request: QueryUsersRequest;
};


export type QueryVerifySlackAuthArgs = {
  userId: Scalars['UserId']['input'];
};


export type QueryWalletArgs = {
  id: Scalars['WalletId']['input'];
};

export type QueryUsersRequest = {
  /**
   * If specified, must not be empty. Filters for users with these email
   * addresses.
   *
   * If unset, results are not filtered by email address.
   */
  email?: InputMaybe<Array<Scalars['Email']['input']>>;
  /**
   * The organization to scope this request to. The caller must be active
   * within this organization.
   */
  organizationId: Scalars['OrganizationId']['input'];
};

export type QueryUsersResponse = {
  __typename?: 'QueryUsersResponse';
  /** The list of users returned by the query. */
  users: Array<User>;
};

export type RecommendedDelegateBatchInput = {
  safeId: Scalars['SafeId']['input'];
  smartContracts?: InputMaybe<Array<RecommendedDelegateSmartContractTxInput>>;
  swaps?: InputMaybe<Array<RecommendedDelegateSwapInput>>;
  transfers?: InputMaybe<Array<CreateDelegateTransferInput>>;
};

export type RecommendedDelegateSmartContractTxInput = {
  data: Scalars['String']['input'];
  delegateAddress: Scalars['Address']['input'];
  safeId: Scalars['SafeId']['input'];
  to: Scalars['Address']['input'];
  value: Scalars['BigInt']['input'];
};

export type RecommendedDelegateSwapInput = {
  buyAmount: Scalars['BigInt']['input'];
  buyToken: Scalars['Address']['input'];
  delegateAddress: Scalars['Address']['input'];
  safeId: Scalars['SafeId']['input'];
  sellAmount: Scalars['BigInt']['input'];
  sellToken: Scalars['Address']['input'];
};

export type RecommendedPolicyDelegateRules = {
  __typename?: 'RecommendedPolicyDelegateRules';
  approvalThreshold: Scalars['BigInt']['output'];
  nextTransactionIndex: Scalars['BigInt']['output'];
  policyRules: PolicyRules;
};

export type RegisterUserInput = {
  firstName: Scalars['String']['input'];
  lastName: Scalars['String']['input'];
};

export type RejectAutomationTemplateProposalInput = {
  safeId: Scalars['SafeId']['input'];
  transactionId: Scalars['TransactionId']['input'];
};

export type RejectTransaction = OwnerTransaction & {
  __typename?: 'RejectTransaction';
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  nonce: Scalars['Int']['output'];
  safe: Safe;
  safeTxHash: Scalars['String']['output'];
  status: TransactionStatus;
  transactionId: Scalars['TransactionId']['output'];
  txData: TransactionData;
};

export type RemoveDelegatesFromGroup = PolicyChange & {
  __typename?: 'RemoveDelegatesFromGroup';
  delegates: Array<Scalars['Address']['output']>;
  groupId: Scalars['String']['output'];
};

export type RemoveDestinations = PolicyChange & {
  __typename?: 'RemoveDestinations';
  destinations: Array<Scalars['Address']['output']>;
  groupId: Scalars['String']['output'];
  token: Scalars['Address']['output'];
};

export type RemoveGroupFromSafe = PolicyChange & {
  __typename?: 'RemoveGroupFromSafe';
  groupId: Scalars['String']['output'];
};

export type RemoveGroupPolicyAccess = PolicyChange & {
  __typename?: 'RemoveGroupPolicyAccess';
  groupId: Scalars['String']['output'];
  policies: Array<Scalars['Address']['output']>;
};

export type RemovePositionStats = {
  __typename?: 'RemovePositionStats';
  receivedTokens: Array<TokenDetails>;
  removedLiquidity: Scalars['String']['output'];
  totalLiquidityBefore: Scalars['String']['output'];
};

export type Role = {
  __typename?: 'Role';
  name: RoleType;
  permissions?: Maybe<Array<RolePermission>>;
};

export type RolePermission = {
  __typename?: 'RolePermission';
  adminApprovalRequired: Scalars['Boolean']['output'];
  description?: Maybe<Scalars['String']['output']>;
  permission: RolePermissionType;
};

export enum RolePermissionType {
  ActivateDeactivateMember = 'ACTIVATE_DEACTIVATE_MEMBER',
  AddRemoveOrgContact = 'ADD_REMOVE_ORG_CONTACT',
  AddRemoveOrgWallet = 'ADD_REMOVE_ORG_WALLET',
  AddRemoveSelfWallet = 'ADD_REMOVE_SELF_WALLET',
  ApproveRejectWallet = 'APPROVE_REJECT_WALLET',
  CreateSafe = 'CREATE_SAFE',
  InviteUser = 'INVITE_USER',
  ModifySelfContact = 'MODIFY_SELF_CONTACT',
  RemoveUser = 'REMOVE_USER',
  UpdateMemberRole = 'UPDATE_MEMBER_ROLE',
  UpdateOrganizationName = 'UPDATE_ORGANIZATION_NAME'
}

export enum RoleType {
  Admin = 'ADMIN',
  Manager = 'MANAGER',
  SuperAdmin = 'SUPER_ADMIN',
  User = 'USER'
}

export type Safe = {
  __typename?: 'Safe';
  /** The number of owner approvals required to execute a safe transaction. */
  approvalThreshold: Scalars['Int']['output'];
  /** Current balances of the Safe. */
  balances: Array<Balance>;
  /** The ID of the blockchain that this safe is deployed on. */
  chainId: Scalars['ChainId']['output'];
  /** The current on chain nonce for the Safe. */
  currentNonce: Scalars['Int']['output'];
  /** The wallet addresses that are assigned as delegates. */
  delegateAddresses: Array<Scalars['String']['output']>;
  /** The name of the Safe. */
  name: Scalars['String']['output'];
  /** The internal Fountain ID of the Organization the safe belongs to. */
  organizationId: Scalars['OrganizationId']['output'];
  /**
   * The wallet addresses that are assigned as owners.
   * These are the addresses that can update and approve policies.
   * Owners share a queue and can initiate any safe transaction.
   */
  ownerAddresses: Array<Scalars['String']['output']>;
  /** A set of rules that define the policy for the Safe. */
  policy: Array<PolicyRules>;
  /** The recommended nonce for the next safe transaction based on pending transactions. */
  recommendedNonce: Scalars['Int']['output'];
  /**
   * The address of the deployed SAFE contract.
   * Currently just assumes the Sepolia testnet.
   */
  safeAddress: Scalars['Address']['output'];
  /** The internal Fountain ID for this Safe. */
  safeId: Scalars['SafeId']['output'];
  /** The state of the Safe. */
  state: SafeState;
};

export type SafeIntent = {
  __typename?: 'SafeIntent';
  actionStatus: SafeIntentStatus;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  id: Scalars['String']['output'];
  isForPlayground: Scalars['Boolean']['output'];
  name?: Maybe<Scalars['String']['output']>;
  safe: Safe;
  safeIntent: Scalars['String']['output'];
  safeIntentHash: Scalars['String']['output'];
  signatures: Array<SafeIntentSignature>;
  signaturesRequired: Scalars['Int']['output'];
  transactionStatus: TransactionStatus;
};

export type SafeIntentGroup = {
  __typename?: 'SafeIntentGroup';
  id: Scalars['String']['output'];
  safeIntents: Array<SafeIntent>;
};

export type SafeIntentSignature = {
  __typename?: 'SafeIntentSignature';
  createdAt?: Maybe<Scalars['DateTime']['output']>;
  signature: Scalars['String']['output'];
  userId?: Maybe<Scalars['UserId']['output']>;
  walletAddress: Scalars['Address']['output'];
  walletId: Scalars['String']['output'];
  walletName?: Maybe<Scalars['String']['output']>;
};

export enum SafeIntentStatus {
  Active = 'ACTIVE',
  Cancelled = 'CANCELLED',
  Complete = 'COMPLETE',
  Proposed = 'PROPOSED'
}

export type SafeIntentWithName = {
  name: Scalars['String']['input'];
  safeIntent: Scalars['String']['input'];
};

export type SafeIntentsInput = {
  actionStatuses?: InputMaybe<Array<SafeIntentStatus>>;
  /** The organization ID to lookup transactions against. */
  organizationId: Scalars['OrganizationId']['input'];
  safeIds?: InputMaybe<Array<Scalars['SafeId']['input']>>;
};

export type SafeOwnershipUpdateTransaction = OwnerTransaction & {
  __typename?: 'SafeOwnershipUpdateTransaction';
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  newThreshold?: Maybe<Scalars['Int']['output']>;
  nonce: Scalars['Int']['output'];
  ownersToAdd?: Maybe<Array<Scalars['Address']['output']>>;
  ownersToRemove?: Maybe<Array<Scalars['Address']['output']>>;
  safe: Safe;
  safeTxHash: Scalars['String']['output'];
  status: TransactionStatus;
  transactionId: Scalars['TransactionId']['output'];
  txData: TransactionData;
};

export type SafeQueryInput = {
  chainId?: InputMaybe<Scalars['ChainId']['input']>;
  safeAddress?: InputMaybe<Scalars['Address']['input']>;
  /** Either a safeId or both safeAddress and chainId must be provided. */
  safeId?: InputMaybe<Scalars['SafeId']['input']>;
  /** By default we throw if the Safe is not found. */
  throwIfNotFound?: InputMaybe<Scalars['Boolean']['input']>;
};

export enum SafeState {
  Active = 'ACTIVE',
  Hidden = 'HIDDEN'
}

export type SendSomeCoinInput = {
  chainId: Scalars['ChainId']['input'];
  mode?: InputMaybe<Scalars['String']['input']>;
  rawAmount: Scalars['String']['input'];
  receiver: Scalars['Address']['input'];
  token: Scalars['Address']['input'];
};

export type SetAccessList = PolicyChange & {
  __typename?: 'SetAccessList';
  functionAccesses: Array<FunctionAccess>;
  groupId: Scalars['String']['output'];
  target: Scalars['Address']['output'];
};

export type SetContractAccess = PolicyChange & {
  __typename?: 'SetContractAccess';
  allowed: Scalars['Boolean']['output'];
  groupId: Scalars['String']['output'];
  target: Scalars['Address']['output'];
};

export type SignSafeIntentInput = {
  safeId: Scalars['SafeId']['input'];
  safeIntentHash: Scalars['String']['input'];
  signature: Scalars['String']['input'];
  signerAddress: Scalars['Address']['input'];
};

/** Classifies the type of signature collected for a confirmation. */
export enum SignerClassification {
  /** Classifies a Confirmation as safe delegate's signature. */
  Delegate = 'Delegate',
  /** Classifies a Confirmation as a safe owner's signature. */
  Owner = 'Owner',
  /**
   * Classifies a Confirmation as not belonging to either an owner or a delegate.
   *
   * This can occur when the confirmation was previously collected by a valid
   * owner, but the owner was removed from the safe.
   *
   * Note that this cannot be returned for a former safe delegate -- there isn't a
   * good way to determine former safe delegates at this time.
   */
  Stale = 'Stale'
}

export type SimpleAutomationStruct = {
  __typename?: 'SimpleAutomationStruct';
  approvalRequired: Scalars['Boolean']['output'];
  automationHash: Scalars['String']['output'];
  deadline: Scalars['BigInt']['output'];
  maxExecutions: Scalars['BigInt']['output'];
  status: Scalars['BigInt']['output'];
  taskId: Scalars['String']['output'];
  transactionIndex: Scalars['BigInt']['output'];
};

export type SpendingLimit = {
  __typename?: 'SpendingLimit';
  approvals: Scalars['BigInt']['output'];
  timePeriod: TimePeriod;
  valueLimit: Scalars['BigInt']['output'];
};

export type SpendingLimitInput = {
  approvals: Scalars['BigInt']['input'];
  timePeriod: TimePeriod;
  valueLimit: Scalars['BigInt']['input'];
};

export type StartAutomationTransaction = OwnerTransaction & {
  __typename?: 'StartAutomationTransaction';
  chainId: Scalars['ChainId']['output'];
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  name?: Maybe<Scalars['String']['output']>;
  nonce: Scalars['Int']['output'];
  safe: Safe;
  safeTxHash: Scalars['String']['output'];
  status: TransactionStatus;
  taskId?: Maybe<Scalars['TransactionHash']['output']>;
  transactionId: Scalars['TransactionId']['output'];
  txData: TransactionData;
  type?: Maybe<AutomationTxType>;
};

export enum Status {
  Error = 'error',
  Success = 'success'
}

export type SubmitConfirmationInput = {
  /** The final signature as a string. */
  signature: Scalars['String']['input'];
  /** The public address of the signing wallet. Must be an owner of the Safe. */
  signerAddress: Scalars['Address']['input'];
  /** The internal Fountain ID for this Transaction. */
  transactionId: Scalars['TransactionId']['input'];
};

export type SwapData = {
  __typename?: 'SwapData';
  buyAmount?: Maybe<Scalars['BigInt']['output']>;
  buyToken: Scalars['Address']['output'];
  recipient: Scalars['Address']['output'];
  sellAmount: Scalars['BigInt']['output'];
  sellToken: Scalars['Address']['output'];
  type: SwapType;
};

export type SwapDataInput = {
  buyAmount?: InputMaybe<Scalars['BigInt']['input']>;
  buyToken: Scalars['Address']['input'];
  recipient: Scalars['Address']['input'];
  sellAmount: Scalars['BigInt']['input'];
  sellToken: Scalars['Address']['input'];
  type: SwapType;
};

export type SwapLimit = {
  __typename?: 'SwapLimit';
  inputTokenAmount: Scalars['BigInt']['output'];
  outputToken: Scalars['Address']['output'];
  timePeriod: TimePeriod;
};

export type SwapLimitInput = {
  inputTokenAmount: Scalars['BigInt']['input'];
  outputToken: Scalars['Address']['input'];
  timePeriod: TimePeriod;
};

export type SwapPolicy = {
  __typename?: 'SwapPolicy';
  inputToken: Scalars['Address']['output'];
  swapLimits: Array<SwapLimit>;
};

export type SwapPolicyInput = {
  inputToken: Scalars['Address']['input'];
  swapLimits: Array<SwapLimitInput>;
};

export enum SwapType {
  LiFi = 'LiFi',
  Uniswap = 'Uniswap',
  ZeroEx = 'ZeroEx'
}

export type Template = {
  __typename?: 'Template';
  chainId: Scalars['ChainId']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  data: Scalars['String']['output'];
  id: Scalars['TemplateId']['output'];
  name: Scalars['String']['output'];
  operation: Scalars['Operation']['output'];
  organizationId: Scalars['OrganizationId']['output'];
  to: Scalars['Address']['output'];
  value: Scalars['String']['output'];
};

export enum TimePeriod {
  Daily = 'Daily',
  Monthly = 'Monthly',
  Weekly = 'Weekly'
}

export type TokenDetails = {
  __typename?: 'TokenDetails';
  amount: Scalars['String']['output'];
  decimals?: Maybe<Scalars['Int']['output']>;
  symbol?: Maybe<Scalars['String']['output']>;
  tokenAddress: Scalars['Address']['output'];
};

export type Transaction = DelegateBatchTransaction | DelegateSmartContractTransaction | DelegateSwap | DelegateTransfer | OwnerBatchTransaction | OwnerSmartContractTransaction | OwnerSwap | OwnerTransfer | RejectTransaction | SafeOwnershipUpdateTransaction | StartAutomationTransaction | UpdatePolicyTransaction | WalletConnectTransaction;

export type TransactionConfirmationDetails = {
  __typename?: 'TransactionConfirmationDetails';
  /**
   * List of wallets which belong to the current user, which may be used to
   * provide additional owner approvals for this transaction.
   */
  callerOwners: Array<Scalars['Address']['output']>;
  confirmations: Array<Confirmation>;
  confirmationsRequired: Scalars['Int']['output'];
  /** List of wallets which can provide owner approvals for this transaction. */
  otherRemainingOwners: Array<Scalars['Address']['output']>;
};

export type TransactionData = {
  __typename?: 'TransactionData';
  /** The data to send with this Transaction. */
  data: Scalars['String']['output'];
  /** The operation to perform with this Transaction. */
  operation: Scalars['Operation']['output'];
  /** The destination address for this Transaction. */
  to: Scalars['Address']['output'];
  /** The value to send with this Transaction. */
  value: Scalars['BigInt']['output'];
};

export type TransactionDataInput = {
  /** The data to send with this Transaction. */
  data: Scalars['String']['input'];
  /** The operation to perform with this Transaction. */
  operation: Scalars['Operation']['input'];
  /** The destination address for this Transaction. */
  to: Scalars['Address']['input'];
  /** The value to send with this Transaction. */
  value: Scalars['BigInt']['input'];
};

export type TransactionExecutionDetails = {
  __typename?: 'TransactionExecutionDetails';
  /** The timestamp when this Transaction was executed. */
  executedAt: Scalars['DateTime']['output'];
  /** The status of the transaction execution. */
  isSuccessful: Scalars['Boolean']['output'];
  /** The on chain transaction hash. */
  transactionHash: Scalars['String']['output'];
};

export type TransactionIdResponse = {
  __typename?: 'TransactionIdResponse';
  transactionId: Scalars['TransactionId']['output'];
};

export type TransactionMetadata = {
  /** Automation name. Required for start automation transactions. */
  automationName?: InputMaybe<Scalars['String']['input']>;
  /** The metadata containing additional information for the transaction. */
  swap?: InputMaybe<SwapDataInput>;
  /** Automation task ID. Required for start automation transactions. */
  taskId?: InputMaybe<Scalars['String']['input']>;
  walletConnectDetails?: InputMaybe<WalletConnectDetailsInput>;
};

export enum TransactionStatus {
  /** This transaction has been successfully executed. */
  Executed = 'Executed',
  /**
   * This transaction has been executed, but execution was unsuccessful for some
   * reason.
   */
  Failed = 'Failed',
  /**
   * The transaction needs more approvals. See the corresponding ApprovalSummary
   * field for details about who can provide these approvals.
   */
  NeedsApprovals = 'NeedsApprovals',
  /**
   * All required approvals for this transaction have been collected. It can now be
   * executed.
   */
  ReadyToExecute = 'ReadyToExecute',
  /**
   * This owner transaction has all of its approvals, but its nonce is too high to
   * be executed now. It can be executed after the safe's nonce catches up.
   */
  ReadyToExecuteLater = 'ReadyToExecuteLater',
  /** This transaction has been rejected. */
  Rejected = 'Rejected',
  /**
   * This owner transaction's nonce is below the safe's nonce, and can no longer
   * be executed.
   */
  Replaced = 'Replaced'
}

export enum TransactionType {
  /** The __typename for owner transactions that cancels an existing automation. */
  CancelAutomation = 'CancelAutomation',
  /** The __typename for owner transactions that create a new automation. */
  CreateAutomation = 'CreateAutomation',
  /** The __typename for delegate transactions that transfer funds out of Safe. */
  DelegateTransfer = 'DelegateTransfer',
  /** The __typename for owner transactions that transfer funds out of Safe. */
  OwnerTransfer = 'OwnerTransfer',
  /** The __typename for owner transactions that pauses an existing automation. */
  PauseAutomation = 'PauseAutomation',
  /** The __typename for reject transactions that invalidate other owner transactions with same nonce. */
  RejectTransaction = 'RejectTransaction',
  /** The __typename for owner transactions that update the ownership and threshold of a Safe. */
  SafeOwnershipUpdateTransaction = 'SafeOwnershipUpdateTransaction',
  StartAutomationTransaction = 'StartAutomationTransaction',
  /** The __typename for owner transactions that unpauses an existing automation. */
  UnpauseAutomation = 'UnpauseAutomation',
  /** The __typename for owner transactions that update the policy rules for a Safe. */
  UpdatePolicyTransaction = 'UpdatePolicyTransaction',
  WalletConnectTransaction = 'WalletConnectTransaction'
}

export type TransactionsInput = {
  automationTxTypes?: InputMaybe<Array<AutomationTxType>>;
  /** Filters for transactions in a specific chain. */
  chainId?: InputMaybe<Scalars['ChainId']['input']>;
  minimumConfirmationsCollected?: InputMaybe<Scalars['Int']['input']>;
  /** The organization ID to lookup transactions against. */
  organizationId: Scalars['OrganizationId']['input'];
  /** Optional SafeId parameter that filters for a specific Safe. */
  safeId?: InputMaybe<Scalars['SafeId']['input']>;
  transactionIds?: InputMaybe<Array<Scalars['TransactionId']['input']>>;
  /**
   * Filters for specific transactions based on the typenames included in this array.
   * If unset, does not filter for specific transaction types.
   * If set, must not be empty.
   */
  transactionTypes?: InputMaybe<Array<TransactionType>>;
};

export type TransferControls = {
  __typename?: 'TransferControls';
  destinations: Array<Scalars['Address']['output']>;
  spendingLimits: Array<SpendingLimit>;
  tokenAddress: Scalars['Address']['output'];
};

export type TransferControlsInput = {
  destinations: Array<Scalars['Address']['input']>;
  spendingLimits: Array<SpendingLimitInput>;
  tokenAddress: Scalars['Address']['input'];
};

export type TransferData = {
  __typename?: 'TransferData';
  amount: Scalars['BigInt']['output'];
  toAddress: Scalars['Address']['output'];
  tokenAddress: Scalars['Address']['output'];
};

export type UpdateApiKeyInput = {
  id: Scalars['ApiKeyId']['input'];
  name: Scalars['String']['input'];
};

export type UpdateInternalWalletInput = {
  groupIds?: InputMaybe<Array<Scalars['WalletGroupId']['input']>>;
  name?: InputMaybe<Scalars['String']['input']>;
  organizationId: Scalars['OrganizationId']['input'];
  userId?: InputMaybe<Scalars['UserId']['input']>;
  walletId: Scalars['WalletId']['input'];
};

export type UpdateMemberRoleInput = {
  organizationId: Scalars['OrganizationId']['input'];
  roleId: RoleType;
  userId: Scalars['UserId']['input'];
};

export type UpdateMemberStatusInput = {
  organizationId: Scalars['OrganizationId']['input'];
  userId: Scalars['UserId']['input'];
};

export type UpdateOrganizationInput = {
  name: Scalars['String']['input'];
  orgId: Scalars['OrganizationId']['input'];
};

export type UpdatePolicyTransaction = OwnerTransaction & {
  __typename?: 'UpdatePolicyTransaction';
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  nonce: Scalars['Int']['output'];
  policyChanges: Array<PolicyChange>;
  safe: Safe;
  safeTxHash: Scalars['String']['output'];
  status: TransactionStatus;
  transactionId: Scalars['TransactionId']['output'];
  txData: TransactionData;
};

export type UpdateSafeInput = {
  name?: InputMaybe<Scalars['String']['input']>;
  safeId: Scalars['SafeId']['input'];
  state?: InputMaybe<SafeState>;
};

export type UpdateSafeIntentInput = {
  id: Scalars['String']['input'];
  isForPlayground: Scalars['Boolean']['input'];
};

export type UpdateUserInput = {
  firstName: Scalars['String']['input'];
  lastName: Scalars['String']['input'];
};

export type UpdateWalletGroupInput = {
  groupId: Scalars['WalletGroupId']['input'];
  name: Scalars['String']['input'];
  organizationId: Scalars['OrganizationId']['input'];
};

export type User = {
  __typename?: 'User';
  createdAt: Scalars['DateTime']['output'];
  email: Scalars['Email']['output'];
  firstName: Scalars['String']['output'];
  id: Scalars['UserId']['output'];
  lastName: Scalars['String']['output'];
};

export type Wallet = {
  address: Scalars['Address']['output'];
  chainIds: Array<Scalars['ChainId']['output']>;
  createdAt: Scalars['DateTime']['output'];
  name: Scalars['String']['output'];
  walletId: Scalars['WalletId']['output'];
};

export type WalletConnectDetailsInput = {
  eventId?: InputMaybe<Scalars['String']['input']>;
  pairingTopic: Scalars['String']['input'];
  requestPayload: Scalars['String']['input'];
  sourceName: Scalars['String']['input'];
  topic: Scalars['String']['input'];
  userDescription: Scalars['String']['input'];
  userTitle: Scalars['String']['input'];
};

export type WalletConnectTransaction = OwnerTransaction & {
  __typename?: 'WalletConnectTransaction';
  confirmationDetails: TransactionConfirmationDetails;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  eventId?: Maybe<Scalars['String']['output']>;
  executionDetails?: Maybe<TransactionExecutionDetails>;
  nonce: Scalars['Int']['output'];
  pairingTopic: Scalars['String']['output'];
  safe: Safe;
  safeTxHash: Scalars['String']['output'];
  sourceName: Scalars['String']['output'];
  status: TransactionStatus;
  topic: Scalars['String']['output'];
  transactionId: Scalars['TransactionId']['output'];
  txData: TransactionData;
};

export type WalletGroup = {
  __typename?: 'WalletGroup';
  id: Scalars['WalletGroupId']['output'];
  name: Scalars['String']['output'];
  wallets: Array<Wallet>;
};

export type ZeroExSwapPrice = {
  __typename?: 'ZeroExSwapPrice';
  buyAmount: Scalars['BigInt']['output'];
  buyTokenAddress: Scalars['Address']['output'];
  sellAmount: Scalars['BigInt']['output'];
  sellTokenAddress: Scalars['Address']['output'];
};

export type ZeroExSwapPriceInput = {
  buyAmount?: InputMaybe<Scalars['BigInt']['input']>;
  buyToken: Scalars['Address']['input'];
  chainId: Scalars['ChainId']['input'];
  sellAmount?: InputMaybe<Scalars['BigInt']['input']>;
  sellToken: Scalars['Address']['input'];
  slippagePercentage: Scalars['Float']['input'];
};

export type ZeroExSwapQuote = {
  __typename?: 'ZeroExSwapQuote';
  allowanceTarget: Scalars['Address']['output'];
  data: Scalars['String']['output'];
  to: Scalars['Address']['output'];
  value: Scalars['BigInt']['output'];
};

export type ZeroExSwapQuoteInput = {
  buyAmount?: InputMaybe<Scalars['BigInt']['input']>;
  buyToken: Scalars['Address']['input'];
  safeId: Scalars['SafeId']['input'];
  sellAmount?: InputMaybe<Scalars['BigInt']['input']>;
  sellToken: Scalars['Address']['input'];
  slippagePercentage: Scalars['Float']['input'];
};

export type EmailAccessQueryVariables = Exact<{
  email: Scalars['Email']['input'];
}>;


export type EmailAccessQuery = { __typename?: 'Query', emailAccess: { __typename?: 'AccessList', email: Email, firstName: string, lastName: string, createdAt: any } };

export type AccessListQueryVariables = Exact<{ [key: string]: never; }>;


export type AccessListQuery = { __typename?: 'Query', accessList: Array<{ __typename?: 'AccessList', email: Email, firstName: string, lastName: string }> };

export type GrantAccessMutationVariables = Exact<{
  input: GrantAccessInput;
}>;


export type GrantAccessMutation = { __typename?: 'Mutation', grantAccess: { __typename?: 'AccessList', email: Email, firstName: string, lastName: string } };

export type ApiKeysQueryVariables = Exact<{ [key: string]: never; }>;


export type ApiKeysQuery = { __typename?: 'Query', apiKeys: Array<{ __typename?: 'ApiKey', id: any, name: string, key: string }> };

export type CreateApiKeyMutationVariables = Exact<{
  input: CreateApiKeyInput;
}>;


export type CreateApiKeyMutation = { __typename?: 'Mutation', createApiKey: { __typename?: 'ApiKey', id: any, name: string, key: string } };

export type InitiateSlackAuthTestMutationVariables = Exact<{
  code: Scalars['String']['input'];
}>;


export type InitiateSlackAuthTestMutation = { __typename?: 'Mutation', initiateSlackAuth: Status };

export type InviteUsersMutationVariables = Exact<{
  input: Array<InviteUserInput> | InviteUserInput;
  organizationId: Scalars['OrganizationId']['input'];
}>;


export type InviteUsersMutation = { __typename?: 'Mutation', inviteUsers: Array<{ __typename?: 'Invitation', email: Email, expiry: any, firstName: string, id: InvitationId, lastName: string, status: InvitationStatus, invitedByUser: { __typename?: 'User', id: UserId }, organization: { __typename?: 'Organization', id: OrganizationId }, role: { __typename?: 'Role', name: RoleType } }> };

export type DeleteInviteMutationVariables = Exact<{
  id: Scalars['InvitationId']['input'];
}>;


export type DeleteInviteMutation = { __typename?: 'Mutation', deleteInvite: InvitationId };

export type GetInvitationQueryVariables = Exact<{
  id: Scalars['InvitationId']['input'];
}>;


export type GetInvitationQuery = { __typename?: 'Query', invitation: { __typename?: 'Invitation', id: InvitationId, firstName: string, lastName: string, email: Email, expiry: any, status: InvitationStatus, createdAt: any, updatedAt: any, invitedByUser: { __typename?: 'User', id: UserId }, organization: { __typename?: 'Organization', id: OrganizationId }, role: { __typename?: 'Role', name: RoleType } } };

export type AcceptInviteMutationVariables = Exact<{
  input: InviteAcceptInput;
}>;


export type AcceptInviteMutation = { __typename?: 'Mutation', acceptInvite: { __typename?: 'User', id: UserId, firstName: string, lastName: string, email: Email, createdAt: any } };

export type MemberQueryVariables = Exact<{
  organizationId: Scalars['OrganizationId']['input'];
  userId: Scalars['UserId']['input'];
}>;


export type MemberQuery = { __typename?: 'Query', member: { __typename?: 'Member', joinedAt: any, role: { __typename?: 'Role', name: RoleType }, user: { __typename?: 'User', id: UserId } } };

export type OrganizationQueryVariables = Exact<{
  input: Scalars['OrganizationId']['input'];
}>;


export type OrganizationQuery = { __typename?: 'Query', organization: { __typename?: 'Organization', name: string } };

export type CreateOrganizationMutationVariables = Exact<{
  name: Scalars['String']['input'];
}>;


export type CreateOrganizationMutation = { __typename?: 'Mutation', createOrganization: { __typename?: 'Organization', name: string, members?: Array<{ __typename?: 'Member', user: { __typename?: 'User', email: Email, firstName: string }, role: { __typename?: 'Role', name: RoleType } }> | null } };

export type UserOrganizationsQueryVariables = Exact<{ [key: string]: never; }>;


export type UserOrganizationsQuery = { __typename?: 'Query', userOrganizations: Array<{ __typename?: 'Organization', name: string, members?: Array<{ __typename?: 'Member', joinedAt: any, user: { __typename?: 'User', email: Email, firstName: string }, role: { __typename?: 'Role', name: RoleType } }> | null }> };

export type OrganizationWalletsQueryVariables = Exact<{
  input: Scalars['OrganizationId']['input'];
  addressInput?: InputMaybe<Array<Scalars['Address']['input']> | Scalars['Address']['input']>;
}>;


export type OrganizationWalletsQuery = { __typename?: 'Query', organization: { __typename?: 'Organization', name: string, wallets?: Array<{ __typename?: 'ExternalWallet', name: string, address: Address } | { __typename?: 'InternalWallet', name: string, address: Address } | null> | null } };

export type OrganizationSafesQueryVariables = Exact<{
  input: Scalars['OrganizationId']['input'];
  chainId?: InputMaybe<Scalars['ChainId']['input']>;
}>;


export type OrganizationSafesQuery = { __typename?: 'Query', organization: { __typename?: 'Organization', name: string, safes?: Array<{ __typename?: 'Safe', safeId: SafeId }> | null } };

export type OrganizationUsersQueryVariables = Exact<{
  input: Scalars['OrganizationId']['input'];
  emailsInput?: InputMaybe<Array<Scalars['Email']['input']> | Scalars['Email']['input']>;
}>;


export type OrganizationUsersQuery = { __typename?: 'Query', organization: { __typename?: 'Organization', name: string, users?: Array<{ __typename?: 'User', email: Email } | null> | null } };

export type UserOrgRolesQueryVariables = Exact<{ [key: string]: never; }>;


export type UserOrgRolesQuery = { __typename?: 'Query', userOrganizations: Array<{ __typename?: 'Organization', id: OrganizationId, members?: Array<{ __typename?: 'Member', user: { __typename?: 'User', email: Email, firstName: string }, role: { __typename?: 'Role', name: RoleType, permissions?: Array<{ __typename?: 'RolePermission', description?: string | null, permission: RolePermissionType, adminApprovalRequired: boolean }> | null } }> | null }> };

export type SafeQueryVariables = Exact<{
  safeId: Scalars['SafeId']['input'];
  organizationId: Scalars['OrganizationId']['input'];
}>;


export type SafeQuery = { __typename?: 'Query', safe?: { __typename?: 'Safe', name: string, safeAddress: Address } | null, safes: Array<{ __typename?: 'Safe', name: string, safeAddress: Address }> };

export type CreateCustomAbiMutationVariables = Exact<{
  input: CreateCustomAbiInput;
}>;


export type CreateCustomAbiMutation = { __typename?: 'Mutation', createCustomAbi: { __typename?: 'CustomAbi', abi: string, name: string, chainId: ChainId, contractAddress: Address } };

export type CustomAbisQueryVariables = Exact<{
  chainId: Scalars['ChainId']['input'];
  organizationId: Scalars['OrganizationId']['input'];
}>;


export type CustomAbisQuery = { __typename?: 'Query', customAbis: Array<{ __typename?: 'CustomAbi', abi: string, chainId: ChainId, contractAddress: Address, name: string }> };

export type GetAutomationNameQueryVariables = Exact<{
  transactionId: Scalars['TransactionId']['input'];
}>;


export type GetAutomationNameQuery = { __typename?: 'Query', getAutomationTransaction?: { __typename?: 'StartAutomationTransaction', name?: string | null } | null };

export type UserQueryVariables = Exact<{ [key: string]: never; }>;


export type UserQuery = { __typename?: 'Query', user?: { __typename?: 'User', firstName: string, email: Email } | null };

export type UserByIdQueryVariables = Exact<{
  input: Scalars['UserId']['input'];
}>;


export type UserByIdQuery = { __typename?: 'Query', user?: { __typename?: 'User', firstName: string, email: Email } | null };

export type RegisterMutationVariables = Exact<{
  input: RegisterUserInput;
}>;


export type RegisterMutation = { __typename?: 'Mutation', register: { __typename?: 'User', firstName: string, lastName: string, email: Email } };

export type CreateContactMutationVariables = Exact<{
  input: CreateContactInput;
}>;


export type CreateContactMutation = { __typename?: 'Mutation', createContact: { __typename: 'ExternalContact', contactId: ContactId, email: Email, firstName: string, lastName: string, orgName?: string | null, orgAddress?: string | null, createdAt: any } | { __typename: 'InternalContact', contactId: ContactId, email: Email, firstName: string, lastName: string, orgName?: string | null, orgAddress?: string | null, createdAt: any, user?: { __typename?: 'User', id: UserId, email: Email } | null } };

export type CreateWalletMutationVariables = Exact<{
  input: CreateWalletInput;
}>;


export type CreateWalletMutation = { __typename?: 'Mutation', createWallet: { __typename: 'ExternalWallet', walletId: WalletId, name: string, address: Address, createdAt: any, chainIds: Array<ChainId>, contact: { __typename: 'ExternalContact', contactId: ContactId, firstName: string, lastName: string, orgName?: string | null, orgAddress?: string | null } } | { __typename: 'InternalWallet', walletId: WalletId, name: string, address: Address, createdAt: any, chainIds: Array<ChainId>, contact: { __typename: 'InternalContact', contactId: ContactId, firstName: string, lastName: string, orgName?: string | null, orgAddress?: string | null, user?: { __typename?: 'User', id: UserId, email: Email } | null } } };

export type GetContactQueryVariables = Exact<{
  input: Scalars['ContactId']['input'];
}>;


export type GetContactQuery = { __typename?: 'Query', contact: { __typename: 'ExternalContact', contactId: ContactId, email: Email, firstName: string, lastName: string, orgAddress?: string | null, orgName?: string | null, createdAt: any, wallets: Array<{ __typename?: 'ExternalWallet', walletId: WalletId, name: string, address: Address, chainIds: Array<ChainId> }> } | { __typename: 'InternalContact', contactId: ContactId, email: Email, firstName: string, lastName: string, orgAddress?: string | null, orgName?: string | null, createdAt: any, user?: { __typename?: 'User', id: UserId, email: Email } | null, wallets: Array<{ __typename?: 'InternalWallet', walletId: WalletId, name: string, address: Address, chainIds: Array<ChainId> }> } };

export type OrgWalletsQueryVariables = Exact<{
  input: OrgWalletsInput;
}>;


export type OrgWalletsQuery = { __typename?: 'Query', orgWallets: Array<{ __typename: 'ExternalWallet', name: string, address: Address } | { __typename: 'InternalWallet', name: string, address: Address }> };

export type RecommendedPolicyDelegateTransferQueryVariables = Exact<{
  input: CreateDelegateTransferInput;
}>;


export type RecommendedPolicyDelegateTransferQuery = { __typename?: 'Query', recommendedPolicyDelegateTransfer: { __typename?: 'RecommendedPolicyDelegateRules', policyRules: { __typename: 'PolicyRules', groupId: string, delegates: Array<Address>, transferControls: Array<{ __typename?: 'TransferControls', tokenAddress: Address, destinations: Array<Address>, spendingLimits: Array<{ __typename?: 'SpendingLimit', valueLimit: bigint, timePeriod: TimePeriod, approvals: bigint }> }> } } };

export type RecommendedPolicyDelegateSwapQueryVariables = Exact<{
  input: RecommendedDelegateSwapInput;
}>;


export type RecommendedPolicyDelegateSwapQuery = { __typename?: 'Query', recommendedPolicyDelegateSwap: { __typename?: 'RecommendedPolicyDelegateRules', approvalThreshold: bigint, policyRules: { __typename?: 'PolicyRules', groupId: string, swapPolicies: Array<{ __typename?: 'SwapPolicy', inputToken: Address, swapLimits: Array<{ __typename?: 'SwapLimit', outputToken: Address, inputTokenAmount: bigint, timePeriod: TimePeriod }> }> } } };

export type RecommendedPolicyDelegateBatchQueryVariables = Exact<{
  input: RecommendedDelegateBatchInput;
}>;


export type RecommendedPolicyDelegateBatchQuery = { __typename?: 'Query', recommendedPolicyDelegateBatch: { __typename?: 'RecommendedPolicyDelegateRules', nextTransactionIndex: bigint, approvalThreshold: bigint, policyRules: { __typename?: 'PolicyRules', groupId: string } } };

export type Transaction_GetSignatures_Test_TsQueryVariables = Exact<{
  input: Scalars['TransactionId']['input'];
}>;


export type Transaction_GetSignatures_Test_TsQuery = { __typename?: 'Query', transaction: { __typename: 'DelegateBatchTransaction', confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification }> } } | { __typename: 'DelegateSmartContractTransaction', confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification }> } } | { __typename: 'DelegateSwap', confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification }> } } | { __typename: 'DelegateTransfer', confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification }> } } | { __typename: 'OwnerBatchTransaction', confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification }> } } | { __typename: 'OwnerSmartContractTransaction', confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification }> } } | { __typename: 'OwnerSwap', confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification }> } } | { __typename: 'OwnerTransfer', confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification }> } } | { __typename: 'RejectTransaction', confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification }> } } | { __typename: 'SafeOwnershipUpdateTransaction', confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification }> } } | { __typename: 'StartAutomationTransaction', confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification }> } } | { __typename: 'UpdatePolicyTransaction', confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification }> } } | { __typename: 'WalletConnectTransaction', confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification }> } } };

export type GetPriceByReservesQueryVariables = Exact<{
  token0: Scalars['Address']['input'];
  token1: Scalars['Address']['input'];
  chainId: Scalars['ChainId']['input'];
}>;


export type GetPriceByReservesQuery = { __typename?: 'Query', getPriceByReserves: string };

export type ProvideLiquidityMutationVariables = Exact<{
  receiver: Scalars['Address']['input'];
  token0: Scalars['Address']['input'];
  token1: Scalars['Address']['input'];
  chainId: Scalars['ChainId']['input'];
}>;


export type ProvideLiquidityMutation = { __typename?: 'Mutation', delegateProvideLiquidity: boolean };

export type ChangePriceMutationVariables = Exact<{
  token0: Scalars['Address']['input'];
  token1: Scalars['Address']['input'];
  chainId: Scalars['ChainId']['input'];
  newPrice: Scalars['Float']['input'];
}>;


export type ChangePriceMutation = { __typename?: 'Mutation', changePrice: boolean };

export type QueryUsersQueryQueryVariables = Exact<{
  request: QueryUsersRequest;
}>;


export type QueryUsersQueryQuery = { __typename?: 'Query', users: { __typename?: 'QueryUsersResponse', users: Array<{ __typename?: 'User', id: UserId, email: Email }> } };

export type Transaction_Transactions_Test_TsQueryVariables = Exact<{
  transactionId: Scalars['TransactionId']['input'];
}>;


export type Transaction_Transactions_Test_TsQuery = { __typename?: 'Query', transaction: { __typename: 'DelegateBatchTransaction', status: TransactionStatus, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, otherRemainingOwners: Array<Address>, callerOwners: Array<Address> } } | { __typename: 'DelegateSmartContractTransaction', status: TransactionStatus, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, otherRemainingOwners: Array<Address>, callerOwners: Array<Address> } } | { __typename: 'DelegateSwap', status: TransactionStatus, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, otherRemainingOwners: Array<Address>, callerOwners: Array<Address> } } | { __typename: 'DelegateTransfer', status: TransactionStatus, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, otherRemainingOwners: Array<Address>, callerOwners: Array<Address> } } | { __typename: 'OwnerBatchTransaction', status: TransactionStatus, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, otherRemainingOwners: Array<Address>, callerOwners: Array<Address> } } | { __typename: 'OwnerSmartContractTransaction', status: TransactionStatus, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, otherRemainingOwners: Array<Address>, callerOwners: Array<Address> } } | { __typename: 'OwnerSwap', status: TransactionStatus, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, otherRemainingOwners: Array<Address>, callerOwners: Array<Address> } } | { __typename: 'OwnerTransfer', status: TransactionStatus, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, otherRemainingOwners: Array<Address>, callerOwners: Array<Address> } } | { __typename: 'RejectTransaction', status: TransactionStatus, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, otherRemainingOwners: Array<Address>, callerOwners: Array<Address> } } | { __typename: 'SafeOwnershipUpdateTransaction', status: TransactionStatus, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, otherRemainingOwners: Array<Address>, callerOwners: Array<Address> } } | { __typename: 'StartAutomationTransaction', status: TransactionStatus, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, otherRemainingOwners: Array<Address>, callerOwners: Array<Address> } } | { __typename: 'UpdatePolicyTransaction', status: TransactionStatus, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, otherRemainingOwners: Array<Address>, callerOwners: Array<Address> } } | { __typename: 'WalletConnectTransaction', status: TransactionStatus, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, otherRemainingOwners: Array<Address>, callerOwners: Array<Address> } } };

export type Transactions_Transactions_Test_TsQueryVariables = Exact<{
  input: TransactionsInput;
}>;


export type Transactions_Transactions_Test_TsQuery = { __typename?: 'Query', transactions: Array<{ __typename: 'DelegateBatchTransaction', transactionId: TransactionId } | { __typename: 'DelegateSmartContractTransaction', transactionId: TransactionId } | { __typename: 'DelegateSwap', transactionId: TransactionId } | { __typename: 'DelegateTransfer', transactionId: TransactionId } | { __typename: 'OwnerBatchTransaction', transactionId: TransactionId } | { __typename: 'OwnerSmartContractTransaction', transactionId: TransactionId } | { __typename: 'OwnerSwap', transactionId: TransactionId } | { __typename: 'OwnerTransfer', transactionId: TransactionId } | { __typename: 'RejectTransaction', transactionId: TransactionId } | { __typename: 'SafeOwnershipUpdateTransaction', transactionId: TransactionId } | { __typename: 'StartAutomationTransaction', transactionId: TransactionId } | { __typename: 'UpdatePolicyTransaction', transactionId: TransactionId } | { __typename: 'WalletConnectTransaction', transactionId: TransactionId }> };

export type CreateDelegateTransfer_Util_CreateDelegateTransfer_TsMutationVariables = Exact<{
  input: CreateDelegateTransferInput;
}>;


export type CreateDelegateTransfer_Util_CreateDelegateTransfer_TsMutation = { __typename?: 'Mutation', createDelegateTransfer: { __typename: 'DelegateTransfer', transactionId: TransactionId, delegateAddress: Address, delegateTxHash: string, transactionIndex: number, status: TransactionStatus, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId, safeAddress: Address }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number }, executionDetails?: { __typename?: 'TransactionExecutionDetails', isSuccessful: boolean } | null, recommendedPolicy: { __typename?: 'PolicyRules', groupId: string }, transfer: { __typename?: 'TransferData', tokenAddress: Address, toAddress: Address, amount: bigint } } };

export type CreateOwnerTransferMutationVariables = Exact<{
  input: CreateOwnerTransferInput;
}>;


export type CreateOwnerTransferMutation = { __typename?: 'Mutation', createOwnerTransfer: { __typename: 'OwnerTransfer', transactionId: TransactionId, safeTxHash: string, nonce: number, status: TransactionStatus, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number }, transfer: { __typename?: 'TransferData', tokenAddress: Address, toAddress: Address, amount: bigint } } };

export type CreateRejectTransactionMutationVariables = Exact<{
  transactionId: Scalars['TransactionId']['input'];
}>;


export type CreateRejectTransactionMutation = { __typename?: 'Mutation', createRejectTransaction: { __typename: 'RejectTransaction', transactionId: TransactionId, safeTxHash: string, nonce: number, status: TransactionStatus, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation } } };

export type CreateSafeOwnershipUpdateTransactionMutationVariables = Exact<{
  input: CreateSafeOwnershipUpdateTransactionInput;
}>;


export type CreateSafeOwnershipUpdateTransactionMutation = { __typename?: 'Mutation', createSafeOwnershipUpdateTransaction: { __typename?: 'SafeOwnershipUpdateTransaction', transactionId: TransactionId, safeTxHash: string, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation } } };

export type CreateUpdatePolicyTransactionMutationVariables = Exact<{
  input: CreateUpdatePolicyTransactionInput;
}>;


export type CreateUpdatePolicyTransactionMutation = { __typename?: 'Mutation', createUpdatePolicyTransaction: { __typename: 'UpdatePolicyTransaction', transactionId: TransactionId, safeTxHash: string, nonce: number, status: TransactionStatus, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, policyChanges: Array<{ __typename: 'AddDelegatesToGroup', groupId: string } | { __typename: 'AddDestinations', token: Address, destinations: Array<Address>, groupId: string } | { __typename: 'AddGroupPolicyAccess', groupId: string } | { __typename: 'AddGroupToSafe', groupId: string } | { __typename: 'AddSpendingLimits', token: Address, groupId: string, limits: Array<{ __typename?: 'SpendingLimit', valueLimit: bigint, timePeriod: TimePeriod, approvals: bigint }> } | { __typename: 'AddSwapLimits', groupId: string } | { __typename: 'InitializeEditor', groupId: string } | { __typename: 'RemoveDelegatesFromGroup', groupId: string } | { __typename: 'RemoveDestinations', groupId: string } | { __typename: 'RemoveGroupFromSafe', groupId: string } | { __typename: 'RemoveGroupPolicyAccess', groupId: string } | { __typename: 'SetAccessList', groupId: string } | { __typename: 'SetContractAccess', groupId: string }> } };

export type GetTransactionQueryVariables = Exact<{
  transactionId: Scalars['TransactionId']['input'];
}>;


export type GetTransactionQuery = { __typename?: 'Query', transaction: { __typename: 'DelegateBatchTransaction', transactionId: TransactionId, status: TransactionStatus, delegateTxHash: string, delegateAddress: Address, transactionIndex: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId, safeAddress: Address }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number }, executionDetails?: { __typename?: 'TransactionExecutionDetails', isSuccessful: boolean, executedAt: any, transactionHash: string } | null, recommendedPolicy: { __typename?: 'PolicyRules', groupId: string, delegates: Array<Address>, transferControls: Array<{ __typename?: 'TransferControls', tokenAddress: Address, destinations: Array<Address>, spendingLimits: Array<{ __typename?: 'SpendingLimit', valueLimit: bigint, timePeriod: TimePeriod, approvals: bigint }> }> } } | { __typename: 'DelegateSmartContractTransaction', transactionId: TransactionId, status: TransactionStatus, delegateTxHash: string, delegateAddress: Address, transactionIndex: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId, safeAddress: Address }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number }, executionDetails?: { __typename?: 'TransactionExecutionDetails', isSuccessful: boolean, executedAt: any, transactionHash: string } | null, recommendedPolicy: { __typename?: 'PolicyRules', groupId: string, delegates: Array<Address>, transferControls: Array<{ __typename?: 'TransferControls', tokenAddress: Address, destinations: Array<Address>, spendingLimits: Array<{ __typename?: 'SpendingLimit', valueLimit: bigint, timePeriod: TimePeriod, approvals: bigint }> }> } } | { __typename: 'DelegateSwap', transactionId: TransactionId, status: TransactionStatus, delegateTxHash: string, delegateAddress: Address, transactionIndex: number, swap: { __typename?: 'SwapData', sellToken: Address, buyToken: Address, sellAmount: bigint, buyAmount?: bigint | null, recipient: Address, type: SwapType }, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId, safeAddress: Address }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number }, executionDetails?: { __typename?: 'TransactionExecutionDetails', isSuccessful: boolean, executedAt: any, transactionHash: string } | null, recommendedPolicy: { __typename?: 'PolicyRules', groupId: string, delegates: Array<Address>, transferControls: Array<{ __typename?: 'TransferControls', tokenAddress: Address, destinations: Array<Address>, spendingLimits: Array<{ __typename?: 'SpendingLimit', valueLimit: bigint, timePeriod: TimePeriod, approvals: bigint }> }> } } | { __typename: 'DelegateTransfer', transactionId: TransactionId, status: TransactionStatus, delegateTxHash: string, delegateAddress: Address, transactionIndex: number, transfer: { __typename?: 'TransferData', tokenAddress: Address, toAddress: Address, amount: bigint }, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId, safeAddress: Address }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number }, executionDetails?: { __typename?: 'TransactionExecutionDetails', isSuccessful: boolean, executedAt: any, transactionHash: string } | null, recommendedPolicy: { __typename?: 'PolicyRules', groupId: string, delegates: Array<Address>, transferControls: Array<{ __typename?: 'TransferControls', tokenAddress: Address, destinations: Array<Address>, spendingLimits: Array<{ __typename?: 'SpendingLimit', valueLimit: bigint, timePeriod: TimePeriod, approvals: bigint }> }> } } | { __typename: 'OwnerBatchTransaction', transactionId: TransactionId, status: TransactionStatus, safeTxHash: string, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number }, executionDetails?: { __typename?: 'TransactionExecutionDetails', isSuccessful: boolean, executedAt: any, transactionHash: string } | null } | { __typename: 'OwnerSmartContractTransaction', transactionId: TransactionId, status: TransactionStatus, safeTxHash: string, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number }, executionDetails?: { __typename?: 'TransactionExecutionDetails', isSuccessful: boolean, executedAt: any, transactionHash: string } | null } | { __typename: 'OwnerSwap', transactionId: TransactionId, status: TransactionStatus, safeTxHash: string, nonce: number, swap: { __typename?: 'SwapData', sellToken: Address, buyToken: Address, sellAmount: bigint, buyAmount?: bigint | null, recipient: Address, type: SwapType }, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number }, executionDetails?: { __typename?: 'TransactionExecutionDetails', isSuccessful: boolean, executedAt: any, transactionHash: string } | null } | { __typename: 'OwnerTransfer', transactionId: TransactionId, status: TransactionStatus, safeTxHash: string, nonce: number, transfer: { __typename?: 'TransferData', tokenAddress: Address, toAddress: Address, amount: bigint }, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number }, executionDetails?: { __typename?: 'TransactionExecutionDetails', isSuccessful: boolean, executedAt: any, transactionHash: string } | null } | { __typename: 'RejectTransaction', transactionId: TransactionId, status: TransactionStatus, safeTxHash: string, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number }, executionDetails?: { __typename?: 'TransactionExecutionDetails', isSuccessful: boolean, executedAt: any, transactionHash: string } | null } | { __typename: 'SafeOwnershipUpdateTransaction', transactionId: TransactionId, status: TransactionStatus, safeTxHash: string, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number }, executionDetails?: { __typename?: 'TransactionExecutionDetails', isSuccessful: boolean, executedAt: any, transactionHash: string } | null } | { __typename: 'StartAutomationTransaction', transactionId: TransactionId, status: TransactionStatus, safeTxHash: string, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number }, executionDetails?: { __typename?: 'TransactionExecutionDetails', isSuccessful: boolean, executedAt: any, transactionHash: string } | null } | { __typename: 'UpdatePolicyTransaction', transactionId: TransactionId, status: TransactionStatus, safeTxHash: string, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number }, executionDetails?: { __typename?: 'TransactionExecutionDetails', isSuccessful: boolean, executedAt: any, transactionHash: string } | null } | { __typename: 'WalletConnectTransaction', transactionId: TransactionId, status: TransactionStatus, safeTxHash: string, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number }, executionDetails?: { __typename?: 'TransactionExecutionDetails', isSuccessful: boolean, executedAt: any, transactionHash: string } | null } };

export type ImportSafeMutationVariables = Exact<{
  input: ImportSafeInput;
}>;


export type ImportSafeMutation = { __typename?: 'Mutation', importSafe: { __typename?: 'Safe', safeId: SafeId, organizationId: OrganizationId, name: string, safeAddress: Address, chainId: ChainId } };

export type ProposeDelegateTransactionMutationVariables = Exact<{
  input: ProposeDelegateTransactionInput;
}>;


export type ProposeDelegateTransactionMutation = { __typename?: 'Mutation', proposeDelegateTransaction: { __typename: 'DelegateBatchTransaction', transactionId: TransactionId, delegateTxHash: string, transactionIndex: number, status: TransactionStatus, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> }, recommendedPolicy: { __typename?: 'PolicyRules', groupId: string, delegates: Array<Address>, transferControls: Array<{ __typename?: 'TransferControls', tokenAddress: Address, destinations: Array<Address>, spendingLimits: Array<{ __typename?: 'SpendingLimit', valueLimit: bigint, timePeriod: TimePeriod, approvals: bigint }> }> } } | { __typename: 'DelegateSmartContractTransaction', transactionId: TransactionId, delegateTxHash: string, transactionIndex: number, status: TransactionStatus, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> }, recommendedPolicy: { __typename?: 'PolicyRules', groupId: string, delegates: Array<Address>, transferControls: Array<{ __typename?: 'TransferControls', tokenAddress: Address, destinations: Array<Address>, spendingLimits: Array<{ __typename?: 'SpendingLimit', valueLimit: bigint, timePeriod: TimePeriod, approvals: bigint }> }> } } | { __typename: 'DelegateSwap', transactionId: TransactionId, delegateTxHash: string, transactionIndex: number, status: TransactionStatus, swap: { __typename?: 'SwapData', sellToken: Address, buyToken: Address, sellAmount: bigint, buyAmount?: bigint | null, recipient: Address, type: SwapType }, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> }, recommendedPolicy: { __typename?: 'PolicyRules', groupId: string, delegates: Array<Address>, transferControls: Array<{ __typename?: 'TransferControls', tokenAddress: Address, destinations: Array<Address>, spendingLimits: Array<{ __typename?: 'SpendingLimit', valueLimit: bigint, timePeriod: TimePeriod, approvals: bigint }> }> } } | { __typename: 'DelegateTransfer', transactionId: TransactionId, delegateTxHash: string, transactionIndex: number, status: TransactionStatus, transfer: { __typename?: 'TransferData', tokenAddress: Address, toAddress: Address, amount: bigint }, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number, confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> }, recommendedPolicy: { __typename?: 'PolicyRules', groupId: string, delegates: Array<Address>, transferControls: Array<{ __typename?: 'TransferControls', tokenAddress: Address, destinations: Array<Address>, spendingLimits: Array<{ __typename?: 'SpendingLimit', valueLimit: bigint, timePeriod: TimePeriod, approvals: bigint }> }> } } };

export type ProposeOwnerTransactionMutationVariables = Exact<{
  input: ProposeOwnerTransactionInput;
}>;


export type ProposeOwnerTransactionMutation = { __typename?: 'Mutation', proposeOwnerTransaction: { __typename: 'OwnerBatchTransaction', transactionId: TransactionId, safeTxHash: string, nonce: number, status: TransactionStatus, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number } } | { __typename: 'OwnerSmartContractTransaction', transactionId: TransactionId, safeTxHash: string, nonce: number, status: TransactionStatus, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number } } | { __typename: 'OwnerSwap', transactionId: TransactionId, safeTxHash: string, nonce: number, status: TransactionStatus, swap: { __typename?: 'SwapData', sellToken: Address, buyToken: Address, sellAmount: bigint, buyAmount?: bigint | null, recipient: Address, type: SwapType }, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number } } | { __typename: 'OwnerTransfer', transactionId: TransactionId, safeTxHash: string, nonce: number, status: TransactionStatus, transfer: { __typename?: 'TransferData', tokenAddress: Address, toAddress: Address, amount: bigint }, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number } } | { __typename: 'RejectTransaction', transactionId: TransactionId, safeTxHash: string, nonce: number, status: TransactionStatus, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number } } | { __typename: 'SafeOwnershipUpdateTransaction', newThreshold?: number | null, ownersToAdd?: Array<Address> | null, ownersToRemove?: Array<Address> | null, transactionId: TransactionId, safeTxHash: string, nonce: number, status: TransactionStatus, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number } } | { __typename: 'StartAutomationTransaction', type?: AutomationTxType | null, transactionId: TransactionId, safeTxHash: string, nonce: number, status: TransactionStatus, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number } } | { __typename: 'UpdatePolicyTransaction', transactionId: TransactionId, safeTxHash: string, nonce: number, status: TransactionStatus, policyChanges: Array<{ __typename?: 'AddDelegatesToGroup', groupId: string } | { __typename?: 'AddDestinations', groupId: string } | { __typename?: 'AddGroupPolicyAccess', groupId: string } | { __typename?: 'AddGroupToSafe', groupId: string } | { __typename?: 'AddSpendingLimits', groupId: string } | { __typename?: 'AddSwapLimits', groupId: string } | { __typename?: 'InitializeEditor', groupId: string } | { __typename?: 'RemoveDelegatesFromGroup', groupId: string } | { __typename?: 'RemoveDestinations', groupId: string } | { __typename?: 'RemoveGroupFromSafe', groupId: string } | { __typename?: 'RemoveGroupPolicyAccess', groupId: string } | { __typename?: 'SetAccessList', groupId: string } | { __typename?: 'SetContractAccess', groupId: string }>, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number } } | { __typename: 'WalletConnectTransaction', transactionId: TransactionId, safeTxHash: string, nonce: number, status: TransactionStatus, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, safe: { __typename?: 'Safe', safeId: SafeId }, createdBy: { __typename?: 'User', id: UserId }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmationsRequired: number } } };

export type SubmitConfirmationMutationVariables = Exact<{
  input: SubmitConfirmationInput;
}>;


export type SubmitConfirmationMutation = { __typename?: 'Mutation', submitConfirmation: { __typename?: 'DelegateBatchTransaction', transactionId: TransactionId, delegateTxHash: string, status: TransactionStatus, transactionIndex: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, createdAt: any, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> } } | { __typename?: 'DelegateSmartContractTransaction', transactionId: TransactionId, delegateTxHash: string, status: TransactionStatus, transactionIndex: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, createdAt: any, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> } } | { __typename?: 'DelegateSwap', transactionId: TransactionId, delegateTxHash: string, status: TransactionStatus, transactionIndex: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, createdAt: any, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> } } | { __typename?: 'DelegateTransfer', transactionId: TransactionId, delegateTxHash: string, status: TransactionStatus, transactionIndex: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, createdAt: any, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> } } | { __typename?: 'OwnerBatchTransaction', transactionId: TransactionId, safeTxHash: string, status: TransactionStatus, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, createdAt: any, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> } } | { __typename?: 'OwnerSmartContractTransaction', transactionId: TransactionId, safeTxHash: string, status: TransactionStatus, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, createdAt: any, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> } } | { __typename?: 'OwnerSwap', transactionId: TransactionId, safeTxHash: string, status: TransactionStatus, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, createdAt: any, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> } } | { __typename?: 'OwnerTransfer', transactionId: TransactionId, safeTxHash: string, status: TransactionStatus, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, createdAt: any, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> } } | { __typename?: 'RejectTransaction', transactionId: TransactionId, safeTxHash: string, status: TransactionStatus, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, createdAt: any, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> } } | { __typename?: 'SafeOwnershipUpdateTransaction', transactionId: TransactionId, safeTxHash: string, status: TransactionStatus, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, createdAt: any, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> } } | { __typename?: 'StartAutomationTransaction', transactionId: TransactionId, safeTxHash: string, status: TransactionStatus, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, createdAt: any, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> } } | { __typename?: 'UpdatePolicyTransaction', transactionId: TransactionId, safeTxHash: string, status: TransactionStatus, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, createdAt: any, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> } } | { __typename?: 'WalletConnectTransaction', transactionId: TransactionId, safeTxHash: string, status: TransactionStatus, nonce: number, txData: { __typename?: 'TransactionData', to: Address, value: bigint, data: string, operation: Operation }, confirmationDetails: { __typename?: 'TransactionConfirmationDetails', confirmations: Array<{ __typename?: 'Confirmation', signerClassification: SignerClassification, signature: string, createdAt: any, wallet: { __typename?: 'ExternalWallet', walletId: WalletId, address: Address } | { __typename?: 'InternalWallet', walletId: WalletId, address: Address } }> } } };


export const EmailAccessDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"EmailAccess"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"email"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Email"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"emailAccess"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"email"},"value":{"kind":"Variable","name":{"kind":"Name","value":"email"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"firstName"}},{"kind":"Field","name":{"kind":"Name","value":"lastName"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<EmailAccessQuery, EmailAccessQueryVariables>;
export const AccessListDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AccessList"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accessList"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"firstName"}},{"kind":"Field","name":{"kind":"Name","value":"lastName"}}]}}]}}]} as unknown as DocumentNode<AccessListQuery, AccessListQueryVariables>;
export const GrantAccessDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"GrantAccess"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"GrantAccessInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"grantAccess"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"firstName"}},{"kind":"Field","name":{"kind":"Name","value":"lastName"}}]}}]}}]} as unknown as DocumentNode<GrantAccessMutation, GrantAccessMutationVariables>;
export const ApiKeysDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ApiKeys"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"apiKeys"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"key"}}]}}]}}]} as unknown as DocumentNode<ApiKeysQuery, ApiKeysQueryVariables>;
export const CreateApiKeyDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateApiKey"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateApiKeyInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createApiKey"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"key"}}]}}]}}]} as unknown as DocumentNode<CreateApiKeyMutation, CreateApiKeyMutationVariables>;
export const InitiateSlackAuthTestDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"InitiateSlackAuthTest"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"initiateSlackAuth"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}}]}]}}]} as unknown as DocumentNode<InitiateSlackAuthTestMutation, InitiateSlackAuthTestMutationVariables>;
export const InviteUsersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"InviteUsers"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"InviteUserInput"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrganizationId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"inviteUsers"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}},{"kind":"Argument","name":{"kind":"Name","value":"organizationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"expiry"}},{"kind":"Field","name":{"kind":"Name","value":"firstName"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"invitedByUser"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"lastName"}},{"kind":"Field","name":{"kind":"Name","value":"organization"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"role"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"status"}}]}}]}}]} as unknown as DocumentNode<InviteUsersMutation, InviteUsersMutationVariables>;
export const DeleteInviteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DeleteInvite"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"InvitationId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteInvite"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}]}}]} as unknown as DocumentNode<DeleteInviteMutation, DeleteInviteMutationVariables>;
export const GetInvitationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetInvitation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"InvitationId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"invitation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"firstName"}},{"kind":"Field","name":{"kind":"Name","value":"lastName"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"invitedByUser"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"organization"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"expiry"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"role"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]}}]} as unknown as DocumentNode<GetInvitationQuery, GetInvitationQueryVariables>;
export const AcceptInviteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AcceptInvite"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"InviteAcceptInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptInvite"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"firstName"}},{"kind":"Field","name":{"kind":"Name","value":"lastName"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<AcceptInviteMutation, AcceptInviteMutationVariables>;
export const MemberDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Member"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrganizationId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"member"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"organizationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}}},{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"role"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"joinedAt"}}]}}]}}]} as unknown as DocumentNode<MemberQuery, MemberQueryVariables>;
export const OrganizationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Organization"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrganizationId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"organization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]} as unknown as DocumentNode<OrganizationQuery, OrganizationQueryVariables>;
export const CreateOrganizationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateOrganization"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createOrganization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"members"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"firstName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"role"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CreateOrganizationMutation, CreateOrganizationMutationVariables>;
export const UserOrganizationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"UserOrganizations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userOrganizations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"members"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"firstName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"joinedAt"}},{"kind":"Field","name":{"kind":"Name","value":"role"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]}}]} as unknown as DocumentNode<UserOrganizationsQuery, UserOrganizationsQueryVariables>;
export const OrganizationWalletsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OrganizationWallets"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrganizationId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"addressInput"}},"type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Address"}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"organization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"wallets"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"addresses"},"value":{"kind":"Variable","name":{"kind":"Name","value":"addressInput"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"address"}}]}}]}}]}}]} as unknown as DocumentNode<OrganizationWalletsQuery, OrganizationWalletsQueryVariables>;
export const OrganizationSafesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OrganizationSafes"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrganizationId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"chainId"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ChainId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"organization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"safes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"chainId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"chainId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"safeId"}}]}}]}}]}}]} as unknown as DocumentNode<OrganizationSafesQuery, OrganizationSafesQueryVariables>;
export const OrganizationUsersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OrganizationUsers"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrganizationId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"emailsInput"}},"type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Email"}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"organization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"users"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"emails"},"value":{"kind":"Variable","name":{"kind":"Name","value":"emailsInput"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"email"}}]}}]}}]}}]} as unknown as DocumentNode<OrganizationUsersQuery, OrganizationUsersQueryVariables>;
export const UserOrgRolesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"UserOrgRoles"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userOrganizations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"members"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"firstName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"role"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"permissions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"permission"}},{"kind":"Field","name":{"kind":"Name","value":"adminApprovalRequired"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<UserOrgRolesQuery, UserOrgRolesQueryVariables>;
export const SafeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Safe"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"safeId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SafeId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrganizationId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"safe"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"safeId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"safeId"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"safeAddress"}}]}},{"kind":"Field","name":{"kind":"Name","value":"safes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"organizationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"safeAddress"}}]}}]}}]} as unknown as DocumentNode<SafeQuery, SafeQueryVariables>;
export const CreateCustomAbiDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateCustomAbi"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateCustomAbiInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createCustomAbi"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"abi"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"chainId"}},{"kind":"Field","name":{"kind":"Name","value":"contractAddress"}}]}}]}}]} as unknown as DocumentNode<CreateCustomAbiMutation, CreateCustomAbiMutationVariables>;
export const CustomAbisDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CustomAbis"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"chainId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ChainId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrganizationId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"customAbis"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"chainId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"chainId"}}},{"kind":"Argument","name":{"kind":"Name","value":"organizationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"abi"}},{"kind":"Field","name":{"kind":"Name","value":"chainId"}},{"kind":"Field","name":{"kind":"Name","value":"contractAddress"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]} as unknown as DocumentNode<CustomAbisQuery, CustomAbisQueryVariables>;
export const GetAutomationNameDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetAutomationName"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"transactionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"TransactionId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getAutomationTransaction"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"transactionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"transactionId"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]} as unknown as DocumentNode<GetAutomationNameQuery, GetAutomationNameQueryVariables>;
export const UserDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"User"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"firstName"}},{"kind":"Field","name":{"kind":"Name","value":"email"}}]}}]}}]} as unknown as DocumentNode<UserQuery, UserQueryVariables>;
export const UserByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"UserById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"firstName"}},{"kind":"Field","name":{"kind":"Name","value":"email"}}]}}]}}]} as unknown as DocumentNode<UserByIdQuery, UserByIdQueryVariables>;
export const RegisterDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"Register"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"RegisterUserInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"register"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"firstName"}},{"kind":"Field","name":{"kind":"Name","value":"lastName"}},{"kind":"Field","name":{"kind":"Name","value":"email"}}]}}]}}]} as unknown as DocumentNode<RegisterMutation, RegisterMutationVariables>;
export const CreateContactDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createContact"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateContactInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createContact"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"contactId"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"firstName"}},{"kind":"Field","name":{"kind":"Name","value":"lastName"}},{"kind":"Field","name":{"kind":"Name","value":"orgName"}},{"kind":"Field","name":{"kind":"Name","value":"orgAddress"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InternalContact"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"email"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CreateContactMutation, CreateContactMutationVariables>;
export const CreateWalletDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateWallet"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateWalletInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createWallet"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"walletId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"address"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"chainIds"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ExternalWallet"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contact"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"contactId"}},{"kind":"Field","name":{"kind":"Name","value":"firstName"}},{"kind":"Field","name":{"kind":"Name","value":"lastName"}},{"kind":"Field","name":{"kind":"Name","value":"orgName"}},{"kind":"Field","name":{"kind":"Name","value":"orgAddress"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InternalWallet"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contact"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"contactId"}},{"kind":"Field","name":{"kind":"Name","value":"firstName"}},{"kind":"Field","name":{"kind":"Name","value":"lastName"}},{"kind":"Field","name":{"kind":"Name","value":"orgName"}},{"kind":"Field","name":{"kind":"Name","value":"orgAddress"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"email"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CreateWalletMutation, CreateWalletMutationVariables>;
export const GetContactDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetContact"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ContactId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contact"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"contactId"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"firstName"}},{"kind":"Field","name":{"kind":"Name","value":"lastName"}},{"kind":"Field","name":{"kind":"Name","value":"orgAddress"}},{"kind":"Field","name":{"kind":"Name","value":"orgName"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"InternalContact"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"email"}}]}},{"kind":"Field","name":{"kind":"Name","value":"wallets"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"walletId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"address"}},{"kind":"Field","name":{"kind":"Name","value":"chainIds"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ExternalContact"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"wallets"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"walletId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"address"}},{"kind":"Field","name":{"kind":"Name","value":"chainIds"}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetContactQuery, GetContactQueryVariables>;
export const OrgWalletsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OrgWallets"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrgWalletsInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"orgWallets"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"address"}}]}}]}}]} as unknown as DocumentNode<OrgWalletsQuery, OrgWalletsQueryVariables>;
export const RecommendedPolicyDelegateTransferDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"recommendedPolicyDelegateTransfer"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateDelegateTransferInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"recommendedPolicyDelegateTransfer"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"policyRules"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"groupId"}},{"kind":"Field","name":{"kind":"Name","value":"delegates"}},{"kind":"Field","name":{"kind":"Name","value":"transferControls"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tokenAddress"}},{"kind":"Field","name":{"kind":"Name","value":"destinations"}},{"kind":"Field","name":{"kind":"Name","value":"spendingLimits"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"valueLimit"}},{"kind":"Field","name":{"kind":"Name","value":"timePeriod"}},{"kind":"Field","name":{"kind":"Name","value":"approvals"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<RecommendedPolicyDelegateTransferQuery, RecommendedPolicyDelegateTransferQueryVariables>;
export const RecommendedPolicyDelegateSwapDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"recommendedPolicyDelegateSwap"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"RecommendedDelegateSwapInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"recommendedPolicyDelegateSwap"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"approvalThreshold"}},{"kind":"Field","name":{"kind":"Name","value":"policyRules"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"groupId"}},{"kind":"Field","name":{"kind":"Name","value":"swapPolicies"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"inputToken"}},{"kind":"Field","name":{"kind":"Name","value":"swapLimits"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"outputToken"}},{"kind":"Field","name":{"kind":"Name","value":"inputTokenAmount"}},{"kind":"Field","name":{"kind":"Name","value":"timePeriod"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<RecommendedPolicyDelegateSwapQuery, RecommendedPolicyDelegateSwapQueryVariables>;
export const RecommendedPolicyDelegateBatchDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"RecommendedPolicyDelegateBatch"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"RecommendedDelegateBatchInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"recommendedPolicyDelegateBatch"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"policyRules"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"groupId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"nextTransactionIndex"}},{"kind":"Field","name":{"kind":"Name","value":"approvalThreshold"}}]}}]}}]} as unknown as DocumentNode<RecommendedPolicyDelegateBatchQuery, RecommendedPolicyDelegateBatchQueryVariables>;
export const Transaction_GetSignatures_Test_TsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Transaction_getSignatures_test_ts"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"TransactionId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transaction"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"transactionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OwnerTransaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmationDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"signerClassification"}}]}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DelegateTransaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmationDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"signerClassification"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<Transaction_GetSignatures_Test_TsQuery, Transaction_GetSignatures_Test_TsQueryVariables>;
export const GetPriceByReservesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetPriceByReserves"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"token0"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Address"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"token1"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Address"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"chainId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ChainId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPriceByReserves"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"token0"},"value":{"kind":"Variable","name":{"kind":"Name","value":"token0"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"token1"},"value":{"kind":"Variable","name":{"kind":"Name","value":"token1"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"chainId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"chainId"}}}]}}]}]}}]} as unknown as DocumentNode<GetPriceByReservesQuery, GetPriceByReservesQueryVariables>;
export const ProvideLiquidityDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ProvideLiquidity"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"receiver"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Address"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"token0"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Address"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"token1"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Address"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"chainId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ChainId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delegateProvideLiquidity"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"receiver"},"value":{"kind":"Variable","name":{"kind":"Name","value":"receiver"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"token0"},"value":{"kind":"Variable","name":{"kind":"Name","value":"token0"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"token1"},"value":{"kind":"Variable","name":{"kind":"Name","value":"token1"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"chainId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"chainId"}}}]}}]}]}}]} as unknown as DocumentNode<ProvideLiquidityMutation, ProvideLiquidityMutationVariables>;
export const ChangePriceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ChangePrice"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"token0"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Address"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"token1"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Address"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"chainId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ChainId"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"newPrice"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"changePrice"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"token0"},"value":{"kind":"Variable","name":{"kind":"Name","value":"token0"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"token1"},"value":{"kind":"Variable","name":{"kind":"Name","value":"token1"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"chainId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"chainId"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"newPrice"},"value":{"kind":"Variable","name":{"kind":"Name","value":"newPrice"}}}]}}]}]}}]} as unknown as DocumentNode<ChangePriceMutation, ChangePriceMutationVariables>;
export const QueryUsersQueryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"queryUsersQuery"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"request"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"QueryUsersRequest"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"request"},"value":{"kind":"Variable","name":{"kind":"Name","value":"request"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"email"}}]}}]}}]}}]} as unknown as DocumentNode<QueryUsersQueryQuery, QueryUsersQueryQueryVariables>;
export const Transaction_Transactions_Test_TsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Transaction_transactions_test_ts"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"transactionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"TransactionId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transaction"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"transactionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"transactionId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OwnerTransaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"confirmationDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmationsRequired"}},{"kind":"Field","name":{"kind":"Name","value":"otherRemainingOwners"}},{"kind":"Field","name":{"kind":"Name","value":"callerOwners"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DelegateTransaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"confirmationDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmationsRequired"}},{"kind":"Field","name":{"kind":"Name","value":"otherRemainingOwners"}},{"kind":"Field","name":{"kind":"Name","value":"callerOwners"}}]}}]}}]}}]}}]} as unknown as DocumentNode<Transaction_Transactions_Test_TsQuery, Transaction_Transactions_Test_TsQueryVariables>;
export const Transactions_Transactions_Test_TsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Transactions_transactions_test_ts"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"TransactionsInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transactions"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OwnerTransaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transactionId"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DelegateTransaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transactionId"}}]}}]}}]}}]} as unknown as DocumentNode<Transactions_Transactions_Test_TsQuery, Transactions_Transactions_Test_TsQueryVariables>;
export const CreateDelegateTransfer_Util_CreateDelegateTransfer_TsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createDelegateTransfer_util_createDelegateTransfer_ts"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateDelegateTransferInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createDelegateTransfer"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"transactionId"}},{"kind":"Field","name":{"kind":"Name","value":"delegateAddress"}},{"kind":"Field","name":{"kind":"Name","value":"delegateTxHash"}},{"kind":"Field","name":{"kind":"Name","value":"transactionIndex"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"txData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"to"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"data"}},{"kind":"Field","name":{"kind":"Name","value":"operation"}}]}},{"kind":"Field","name":{"kind":"Name","value":"safe"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"safeId"}},{"kind":"Field","name":{"kind":"Name","value":"safeAddress"}}]}},{"kind":"Field","name":{"kind":"Name","value":"createdBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"confirmationDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmationsRequired"}}]}},{"kind":"Field","name":{"kind":"Name","value":"executionDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"isSuccessful"}}]}},{"kind":"Field","name":{"kind":"Name","value":"recommendedPolicy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"groupId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"transfer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tokenAddress"}},{"kind":"Field","name":{"kind":"Name","value":"toAddress"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}}]}}]} as unknown as DocumentNode<CreateDelegateTransfer_Util_CreateDelegateTransfer_TsMutation, CreateDelegateTransfer_Util_CreateDelegateTransfer_TsMutationVariables>;
export const CreateOwnerTransferDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createOwnerTransfer"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateOwnerTransferInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createOwnerTransfer"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"transactionId"}},{"kind":"Field","name":{"kind":"Name","value":"safeTxHash"}},{"kind":"Field","name":{"kind":"Name","value":"nonce"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"txData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"to"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"data"}},{"kind":"Field","name":{"kind":"Name","value":"operation"}}]}},{"kind":"Field","name":{"kind":"Name","value":"safe"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"safeId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"createdBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"confirmationDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmationsRequired"}}]}},{"kind":"Field","name":{"kind":"Name","value":"transfer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tokenAddress"}},{"kind":"Field","name":{"kind":"Name","value":"toAddress"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}}]}}]} as unknown as DocumentNode<CreateOwnerTransferMutation, CreateOwnerTransferMutationVariables>;
export const CreateRejectTransactionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createRejectTransaction"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"transactionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"TransactionId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createRejectTransaction"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"transactionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"transactionId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"transactionId"}},{"kind":"Field","name":{"kind":"Name","value":"safeTxHash"}},{"kind":"Field","name":{"kind":"Name","value":"nonce"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"txData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"to"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"data"}},{"kind":"Field","name":{"kind":"Name","value":"operation"}}]}}]}}]}}]} as unknown as DocumentNode<CreateRejectTransactionMutation, CreateRejectTransactionMutationVariables>;
export const CreateSafeOwnershipUpdateTransactionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateSafeOwnershipUpdateTransaction"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateSafeOwnershipUpdateTransactionInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createSafeOwnershipUpdateTransaction"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transactionId"}},{"kind":"Field","name":{"kind":"Name","value":"txData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"to"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"data"}},{"kind":"Field","name":{"kind":"Name","value":"operation"}}]}},{"kind":"Field","name":{"kind":"Name","value":"safeTxHash"}},{"kind":"Field","name":{"kind":"Name","value":"nonce"}}]}}]}}]} as unknown as DocumentNode<CreateSafeOwnershipUpdateTransactionMutation, CreateSafeOwnershipUpdateTransactionMutationVariables>;
export const CreateUpdatePolicyTransactionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createUpdatePolicyTransaction"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateUpdatePolicyTransactionInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createUpdatePolicyTransaction"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"transactionId"}},{"kind":"Field","name":{"kind":"Name","value":"safeTxHash"}},{"kind":"Field","name":{"kind":"Name","value":"nonce"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"txData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"to"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"data"}},{"kind":"Field","name":{"kind":"Name","value":"operation"}}]}},{"kind":"Field","name":{"kind":"Name","value":"safe"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"safeId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"createdBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"policyChanges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"groupId"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AddSpendingLimits"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"token"}},{"kind":"Field","name":{"kind":"Name","value":"limits"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"valueLimit"}},{"kind":"Field","name":{"kind":"Name","value":"timePeriod"}},{"kind":"Field","name":{"kind":"Name","value":"approvals"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AddDestinations"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"token"}},{"kind":"Field","name":{"kind":"Name","value":"destinations"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CreateUpdatePolicyTransactionMutation, CreateUpdatePolicyTransactionMutationVariables>;
export const GetTransactionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getTransaction"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"transactionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"TransactionId"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transaction"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"transactionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"transactionId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OwnerTransaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transactionId"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"txData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"to"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"data"}},{"kind":"Field","name":{"kind":"Name","value":"operation"}}]}},{"kind":"Field","name":{"kind":"Name","value":"safeTxHash"}},{"kind":"Field","name":{"kind":"Name","value":"nonce"}},{"kind":"Field","name":{"kind":"Name","value":"safe"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"safeId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"createdBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"confirmationDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmationsRequired"}}]}},{"kind":"Field","name":{"kind":"Name","value":"executionDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"isSuccessful"}},{"kind":"Field","name":{"kind":"Name","value":"executedAt"}},{"kind":"Field","name":{"kind":"Name","value":"transactionHash"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OwnerTransfer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transfer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tokenAddress"}},{"kind":"Field","name":{"kind":"Name","value":"toAddress"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OwnerSwap"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"swap"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sellToken"}},{"kind":"Field","name":{"kind":"Name","value":"buyToken"}},{"kind":"Field","name":{"kind":"Name","value":"sellAmount"}},{"kind":"Field","name":{"kind":"Name","value":"buyAmount"}},{"kind":"Field","name":{"kind":"Name","value":"recipient"}},{"kind":"Field","name":{"kind":"Name","value":"type"}}]}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DelegateTransaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transactionId"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"txData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"to"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"data"}},{"kind":"Field","name":{"kind":"Name","value":"operation"}}]}},{"kind":"Field","name":{"kind":"Name","value":"delegateTxHash"}},{"kind":"Field","name":{"kind":"Name","value":"delegateAddress"}},{"kind":"Field","name":{"kind":"Name","value":"transactionIndex"}},{"kind":"Field","name":{"kind":"Name","value":"safe"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"safeId"}},{"kind":"Field","name":{"kind":"Name","value":"safeAddress"}}]}},{"kind":"Field","name":{"kind":"Name","value":"createdBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"confirmationDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmationsRequired"}}]}},{"kind":"Field","name":{"kind":"Name","value":"executionDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"isSuccessful"}},{"kind":"Field","name":{"kind":"Name","value":"executedAt"}},{"kind":"Field","name":{"kind":"Name","value":"transactionHash"}}]}},{"kind":"Field","name":{"kind":"Name","value":"recommendedPolicy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"groupId"}},{"kind":"Field","name":{"kind":"Name","value":"delegates"}},{"kind":"Field","name":{"kind":"Name","value":"transferControls"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tokenAddress"}},{"kind":"Field","name":{"kind":"Name","value":"destinations"}},{"kind":"Field","name":{"kind":"Name","value":"spendingLimits"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"valueLimit"}},{"kind":"Field","name":{"kind":"Name","value":"timePeriod"}},{"kind":"Field","name":{"kind":"Name","value":"approvals"}}]}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DelegateTransfer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transfer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tokenAddress"}},{"kind":"Field","name":{"kind":"Name","value":"toAddress"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DelegateSwap"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"swap"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sellToken"}},{"kind":"Field","name":{"kind":"Name","value":"buyToken"}},{"kind":"Field","name":{"kind":"Name","value":"sellAmount"}},{"kind":"Field","name":{"kind":"Name","value":"buyAmount"}},{"kind":"Field","name":{"kind":"Name","value":"recipient"}},{"kind":"Field","name":{"kind":"Name","value":"type"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetTransactionQuery, GetTransactionQueryVariables>;
export const ImportSafeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ImportSafe"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ImportSafeInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"importSafe"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"safeId"}},{"kind":"Field","name":{"kind":"Name","value":"organizationId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"safeAddress"}},{"kind":"Field","name":{"kind":"Name","value":"chainId"}}]}}]}}]} as unknown as DocumentNode<ImportSafeMutation, ImportSafeMutationVariables>;
export const ProposeDelegateTransactionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ProposeDelegateTransaction"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ProposeDelegateTransactionInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"proposeDelegateTransaction"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"transactionId"}},{"kind":"Field","name":{"kind":"Name","value":"delegateTxHash"}},{"kind":"Field","name":{"kind":"Name","value":"transactionIndex"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"txData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"to"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"data"}},{"kind":"Field","name":{"kind":"Name","value":"operation"}}]}},{"kind":"Field","name":{"kind":"Name","value":"safe"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"safeId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"createdBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"confirmationDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmationsRequired"}},{"kind":"Field","name":{"kind":"Name","value":"confirmations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"signerClassification"}},{"kind":"Field","name":{"kind":"Name","value":"signature"}},{"kind":"Field","name":{"kind":"Name","value":"wallet"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"walletId"}},{"kind":"Field","name":{"kind":"Name","value":"address"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"recommendedPolicy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"groupId"}},{"kind":"Field","name":{"kind":"Name","value":"delegates"}},{"kind":"Field","name":{"kind":"Name","value":"transferControls"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tokenAddress"}},{"kind":"Field","name":{"kind":"Name","value":"destinations"}},{"kind":"Field","name":{"kind":"Name","value":"spendingLimits"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"valueLimit"}},{"kind":"Field","name":{"kind":"Name","value":"timePeriod"}},{"kind":"Field","name":{"kind":"Name","value":"approvals"}}]}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DelegateTransfer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transfer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tokenAddress"}},{"kind":"Field","name":{"kind":"Name","value":"toAddress"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DelegateSwap"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"swap"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sellToken"}},{"kind":"Field","name":{"kind":"Name","value":"buyToken"}},{"kind":"Field","name":{"kind":"Name","value":"sellAmount"}},{"kind":"Field","name":{"kind":"Name","value":"buyAmount"}},{"kind":"Field","name":{"kind":"Name","value":"recipient"}},{"kind":"Field","name":{"kind":"Name","value":"type"}}]}}]}}]}}]}}]} as unknown as DocumentNode<ProposeDelegateTransactionMutation, ProposeDelegateTransactionMutationVariables>;
export const ProposeOwnerTransactionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ProposeOwnerTransaction"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ProposeOwnerTransactionInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"proposeOwnerTransaction"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"transactionId"}},{"kind":"Field","name":{"kind":"Name","value":"safeTxHash"}},{"kind":"Field","name":{"kind":"Name","value":"nonce"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"txData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"to"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"data"}},{"kind":"Field","name":{"kind":"Name","value":"operation"}}]}},{"kind":"Field","name":{"kind":"Name","value":"safe"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"safeId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"createdBy"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"confirmationDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmationsRequired"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OwnerTransfer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transfer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tokenAddress"}},{"kind":"Field","name":{"kind":"Name","value":"toAddress"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"StartAutomationTransaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"type"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OwnerSwap"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"swap"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sellToken"}},{"kind":"Field","name":{"kind":"Name","value":"buyToken"}},{"kind":"Field","name":{"kind":"Name","value":"sellAmount"}},{"kind":"Field","name":{"kind":"Name","value":"buyAmount"}},{"kind":"Field","name":{"kind":"Name","value":"recipient"}},{"kind":"Field","name":{"kind":"Name","value":"type"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"UpdatePolicyTransaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"policyChanges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"groupId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SafeOwnershipUpdateTransaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"newThreshold"}},{"kind":"Field","name":{"kind":"Name","value":"ownersToAdd"}},{"kind":"Field","name":{"kind":"Name","value":"ownersToRemove"}}]}}]}}]}}]} as unknown as DocumentNode<ProposeOwnerTransactionMutation, ProposeOwnerTransactionMutationVariables>;
export const SubmitConfirmationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SubmitConfirmation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SubmitConfirmationInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"submitConfirmation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"OwnerTransaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transactionId"}},{"kind":"Field","name":{"kind":"Name","value":"safeTxHash"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"nonce"}},{"kind":"Field","name":{"kind":"Name","value":"txData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"to"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"data"}},{"kind":"Field","name":{"kind":"Name","value":"operation"}}]}},{"kind":"Field","name":{"kind":"Name","value":"confirmationDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"wallet"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"walletId"}},{"kind":"Field","name":{"kind":"Name","value":"address"}}]}},{"kind":"Field","name":{"kind":"Name","value":"signerClassification"}},{"kind":"Field","name":{"kind":"Name","value":"signature"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DelegateTransaction"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transactionId"}},{"kind":"Field","name":{"kind":"Name","value":"delegateTxHash"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"transactionIndex"}},{"kind":"Field","name":{"kind":"Name","value":"txData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"to"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"data"}},{"kind":"Field","name":{"kind":"Name","value":"operation"}}]}},{"kind":"Field","name":{"kind":"Name","value":"confirmationDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"wallet"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"walletId"}},{"kind":"Field","name":{"kind":"Name","value":"address"}}]}},{"kind":"Field","name":{"kind":"Name","value":"signerClassification"}},{"kind":"Field","name":{"kind":"Name","value":"signature"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<SubmitConfirmationMutation, SubmitConfirmationMutationVariables>;
import { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
import { ConfirmationMapper, DelegateBatchTransactionMapper, DelegateSmartContractTransactionMapper, DelegateSwapMapper, DelegateTransferMapper, OwnerBatchTransactionMapper, OwnerSmartContractTransactionMapper, OwnerSwapMapper, OwnerTransferMapper, RejectTransactionMapper, SafeOwnershipUpdateTransactionMapper, StartAutomationTransactionMapper, UpdatePolicyTransactionMapper, WalletConnectTransactionMapper } from './../../transaction/schema.mappers';
import { ExternalContactMapper, ExternalWalletMapper, InternalContactMapper, InternalWalletMapper } from './../../wallet/schema.mappers';
import { SafeMapper } from './../../safe/schema.mappers';
import { GraphQLContext } from '..';
import { Address } from '@fountain/protocol-sdk/src/types/Address';
import { ChainId } from '@fountain/protocol-sdk/src/types/ChainId';
import { Operation } from '@fountain/protocol-sdk/src/types/Operation';
import { Email } from '@fountain/common/src/Email';
import { AbiId, ContactId, InvitationId, OrganizationId, UserId, WalletId, WalletGroupId, SafeId,} from '@fountain/drizzle';
import { TransactionId } from '@fountain/drizzle/src/transaction/database/getTransactions';
import { TemplateId } from '@fountain/drizzle/src/template/database/schema';
export type Maybe<T> = T | null | undefined;
export type InputMaybe<T> = T | null | undefined;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  AbiId: { input: AbiId; output: AbiId; }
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
  TemplateId: { input: TemplateId; output: TemplateId; }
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

export type AutomationTxType =
  | 'cancel'
  | 'start';

export type AutomationType =
  | 'offchain'
  | 'onchain';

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

export type ContactType =
  | 'EXTERNAL'
  | 'INTERNAL';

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

export type DelegateTransactionType =
  /** The __typename for delegate transactions that execute a batch transaction. */
  | 'DelegateBatchTransaction'
  /** The __typename for delegate transactions that execute a smart contract function. */
  | 'DelegateSmartContractTransaction'
  /** The __typename for delegate transactions that swap tokens. */
  | 'DelegateSwap'
  /** The __typename for delegate transactions that transfer funds out of Safe. */
  | 'DelegateTransfer';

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

export type GelatoCheckEventName =
  | 'FailedExecution'
  | 'TriggerCheck';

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

export type InvitationStatus =
  | 'ACCEPTED'
  | 'PENDING'
  | 'REJECTED';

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

export type MemberStatus =
  | 'ACTIVE'
  | 'DEACTIVATED';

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


export type MutationacceptInviteArgs = {
  input: InviteAcceptInput;
};


export type MutationactivateMemberArgs = {
  input: UpdateMemberStatusInput;
};


export type MutationaddSecretsToTaskIdMutationArgs = {
  input: AddSecretsToTaskIdInput;
};


export type MutationaddWalletsToGroupArgs = {
  input: AddWalletsToGroupInput;
};


export type MutationchangePriceArgs = {
  input: ChangePriceInput;
};


export type MutationcreateApiKeyArgs = {
  input: CreateApiKeyInput;
};


export type MutationcreateContactArgs = {
  input: CreateContactInput;
};


export type MutationcreateCustomAbiArgs = {
  input: CreateCustomAbiInput;
};


export type MutationcreateDelegateTransferArgs = {
  input: CreateDelegateTransferInput;
};


export type MutationcreateOrganizationArgs = {
  name: Scalars['String']['input'];
};


export type MutationcreateOwnerTransferArgs = {
  input: CreateOwnerTransferInput;
};


export type MutationcreateRejectTransactionArgs = {
  transactionId: Scalars['TransactionId']['input'];
};


export type MutationcreateSafeOwnershipUpdateTransactionArgs = {
  input: CreateSafeOwnershipUpdateTransactionInput;
};


export type MutationcreateTemplateArgs = {
  input: CreateTemplateInput;
};


export type MutationcreateUpdatePolicyTransactionArgs = {
  input: CreateUpdatePolicyTransactionInput;
};


export type MutationcreateWalletArgs = {
  input: CreateWalletInput;
};


export type MutationcreateWalletGroupArgs = {
  input: CreateWalletGroupInput;
};


export type MutationdeactivateMemberArgs = {
  input: UpdateMemberStatusInput;
};


export type MutationdelegateProvideLiquidityArgs = {
  input: DelegateProvideLiquidity;
};


export type MutationdeleteApiKeyArgs = {
  id: Scalars['ApiKeyId']['input'];
};


export type MutationdeleteInviteArgs = {
  id: Scalars['InvitationId']['input'];
};


export type MutationdeleteWalletArgs = {
  input: DeleteWalletInput;
};


export type MutationdeleteWalletGroupArgs = {
  input: DeleteWalletGroupInput;
};


export type MutationgrantAccessArgs = {
  input: GrantAccessInput;
};


export type MutationimportSafeArgs = {
  input: ImportSafeInput;
};


export type MutationinitiateSlackAuthArgs = {
  code: Scalars['String']['input'];
};


export type MutationinviteUsersArgs = {
  input: Array<InviteUserInput>;
  organizationId: Scalars['OrganizationId']['input'];
};


export type MutationproposeDelegateTransactionArgs = {
  input: ProposeDelegateTransactionInput;
};


export type MutationproposeOwnerTransactionArgs = {
  input: ProposeOwnerTransactionInput;
};


export type MutationproposeSafeIntentArgs = {
  input: ProposeSafeIntentInput;
};


export type MutationproposeSafeIntentGroupArgs = {
  input: ProposeSafeIntentGroupInput;
};


export type MutationproposeUpdateAutomationTransactionArgs = {
  input: ProposeUpdateAutomationInput;
};


export type MutationregisterArgs = {
  input: RegisterUserInput;
};


export type MutationrejectAutomationTemplateProposalArgs = {
  input: RejectAutomationTemplateProposalInput;
};


export type MutationrejectDelegateTransactionArgs = {
  transactionId: Scalars['TransactionId']['input'];
};


export type MutationrejectInviteArgs = {
  id: Scalars['InvitationId']['input'];
};


export type MutationresendAccessEmailArgs = {
  email: Scalars['Email']['input'];
};


export type MutationresendEmailVerificationArgs = {
  userId: Scalars['String']['input'];
};


export type MutationresendInviteArgs = {
  id: Scalars['InvitationId']['input'];
};


export type MutationsendSomeCoinArgs = {
  input: SendSomeCoinInput;
};


export type MutationsignSafeIntentArgs = {
  input: SignSafeIntentInput;
};


export type MutationsubmitConfirmationArgs = {
  input: SubmitConfirmationInput;
};


export type MutationupdateApiKeyArgs = {
  input: UpdateApiKeyInput;
};


export type MutationupdateMemberRoleArgs = {
  input: UpdateMemberRoleInput;
};


export type MutationupdateOrganizationArgs = {
  input: UpdateOrganizationInput;
};


export type MutationupdateSafeArgs = {
  input: UpdateSafeInput;
};


export type MutationupdateSafeIntentArgs = {
  input: UpdateSafeIntentInput;
};


export type MutationupdateUserArgs = {
  input: UpdateUserInput;
};


export type MutationupdateWalletGroupArgs = {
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


export type OrganizationsafesArgs = {
  chainId?: InputMaybe<Scalars['ChainId']['input']>;
  includeHidden?: InputMaybe<Scalars['Boolean']['input']>;
};


export type OrganizationusersArgs = {
  emails?: InputMaybe<Array<Scalars['Email']['input']>>;
};


export type OrganizationwalletsArgs = {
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

export type OwnerTransactionType =
  /** The __typename for owner transactions that execute a batch transaction. */
  | 'OwnerBatchTransaction'
  /** The __typename for owner transactions that execute a smart contract function. */
  | 'OwnerSmartContractTransaction'
  /** The __typename for owner transactions that swap tokens. */
  | 'OwnerSwap'
  /** The __typename for owner transactions that transfer funds out of Safe. */
  | 'OwnerTransfer'
  /** The __typename for owner transactions that reject an existing transaction. */
  | 'RejectTransaction'
  /** The __typename for owner transactions that update the ownership and threshold of a Safe. */
  | 'SafeOwnershipUpdateTransaction'
  /** The __typename for owner transactions that start a new automation. */
  | 'StartAutomationTransaction'
  /** The __typename for owner transactions that update the policy rules for a Safe. */
  | 'UpdatePolicyTransaction'
  | 'WalletConnectTransaction';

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

export type PolicyType =
  | 'Allowlist'
  | 'SpendingLimit'
  | 'SwapLimit';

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


export type QueryautomationArgs = {
  input: GetAutomationInput;
};


export type QuerybuiltTransactionArgs = {
  id: Scalars['String']['input'];
};


export type QuerycontactArgs = {
  id: Scalars['ContactId']['input'];
};


export type QuerycontactsArgs = {
  organizationId: Scalars['OrganizationId']['input'];
};


export type QuerycustomAbisArgs = {
  chainId: Scalars['ChainId']['input'];
  organizationId: Scalars['OrganizationId']['input'];
};


export type QuerydebugTransactionBuilderArgs = {
  chainId: Scalars['ChainId']['input'];
  generateInput?: InputMaybe<GenerateTransactionInput>;
  triggersInput?: InputMaybe<Scalars['String']['input']>;
  type: AutomationType;
};


export type QuerydelegateArgs = {
  input: DelegateInput;
};


export type QueryemailAccessArgs = {
  email: Scalars['Email']['input'];
};


export type QuerygenerateTransactionFromArgsArgs = {
  input: GenerateTransactionInput;
};


export type QuerygetAutomationExecutionDetailsArgs = {
  input: GetAutomationExecDetailsInput;
};


export type QuerygetAutomationTransactionArgs = {
  input: AutomationTransactionInput;
};


export type QuerygetGelatoChecksArgs = {
  input: GelatoChecksInput;
};


export type QuerygetIntentCompletedDetailsArgs = {
  input: GetIntentCompletedDetailsInput;
};


export type QuerygetPriceByReservesArgs = {
  input: GetPriceByReservesInput;
};


export type QuerygetPriceQuoteArgs = {
  symbol: Scalars['String']['input'];
};


export type QuerygetWalletGroupsArgs = {
  organizationId: Scalars['OrganizationId']['input'];
};


export type QuerygetZeroExSwapPriceArgs = {
  input: ZeroExSwapPriceInput;
};


export type QuerygetZeroExSwapQuoteArgs = {
  input: ZeroExSwapQuoteInput;
};


export type QueryinvitationArgs = {
  id: Scalars['InvitationId']['input'];
};


export type QuerymemberArgs = {
  organizationId: Scalars['OrganizationId']['input'];
  userId: Scalars['UserId']['input'];
};


export type QueryorgWalletsArgs = {
  input: OrgWalletsInput;
};


export type QueryorganizationArgs = {
  id: Scalars['OrganizationId']['input'];
};


export type QuerypendingInvitationsArgs = {
  orgId: Scalars['OrganizationId']['input'];
};


export type QuerypolicyTypesArgs = {
  input: PolicyTypesInput;
};


export type QueryrecommendedPolicyDelegateBatchArgs = {
  input: RecommendedDelegateBatchInput;
};


export type QueryrecommendedPolicyDelegateSmartContractTransactionArgs = {
  input: RecommendedDelegateSmartContractTxInput;
};


export type QueryrecommendedPolicyDelegateSwapArgs = {
  input: RecommendedDelegateSwapInput;
};


export type QueryrecommendedPolicyDelegateTransferArgs = {
  input: CreateDelegateTransferInput;
};


export type QuerysafeArgs = {
  input: SafeQueryInput;
};


export type QuerysafeIntentArgs = {
  id: Scalars['String']['input'];
};


export type QuerysafeIntentGroupArgs = {
  id: Scalars['String']['input'];
};


export type QuerysafeIntentsArgs = {
  input: SafeIntentsInput;
};


export type QuerysafesArgs = {
  chainId?: InputMaybe<Scalars['ChainId']['input']>;
  includeHidden?: InputMaybe<Scalars['Boolean']['input']>;
  organizationId: Scalars['OrganizationId']['input'];
};


export type QuerytemplateArgs = {
  input: GetTemplateInput;
};


export type QuerytemplatesArgs = {
  organizationId: Scalars['OrganizationId']['input'];
};


export type QuerytransactionArgs = {
  transactionId: Scalars['TransactionId']['input'];
};


export type QuerytransactionsArgs = {
  input: TransactionsInput;
};


export type QueryuserArgs = {
  id?: InputMaybe<Scalars['UserId']['input']>;
};


export type QueryuserPendingInvitationsArgs = {
  email: Scalars['Email']['input'];
};


export type QueryusersArgs = {
  request: QueryUsersRequest;
};


export type QueryverifySlackAuthArgs = {
  userId: Scalars['UserId']['input'];
};


export type QuerywalletArgs = {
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

export type RolePermissionType =
  | 'ACTIVATE_DEACTIVATE_MEMBER'
  | 'ADD_REMOVE_ORG_CONTACT'
  | 'ADD_REMOVE_ORG_WALLET'
  | 'ADD_REMOVE_SELF_WALLET'
  | 'APPROVE_REJECT_WALLET'
  | 'CREATE_SAFE'
  | 'INVITE_USER'
  | 'MODIFY_SELF_CONTACT'
  | 'REMOVE_USER'
  | 'UPDATE_MEMBER_ROLE'
  | 'UPDATE_ORGANIZATION_NAME';

export type RoleType =
  | 'ADMIN'
  | 'MANAGER'
  | 'SUPER_ADMIN'
  | 'USER';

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

export type SafeIntentStatus =
  | 'ACTIVE'
  | 'CANCELLED'
  | 'COMPLETE'
  | 'PROPOSED';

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

export type SafeState =
  | 'ACTIVE'
  | 'HIDDEN';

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
export type SignerClassification =
  /** Classifies a Confirmation as safe delegate's signature. */
  | 'Delegate'
  /** Classifies a Confirmation as a safe owner's signature. */
  | 'Owner'
  /**
   * Classifies a Confirmation as not belonging to either an owner or a delegate.
   *
   * This can occur when the confirmation was previously collected by a valid
   * owner, but the owner was removed from the safe.
   *
   * Note that this cannot be returned for a former safe delegate -- there isn't a
   * good way to determine former safe delegates at this time.
   */
  | 'Stale';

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

export type Status =
  | 'error'
  | 'success';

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

export type SwapType =
  | 'LiFi'
  | 'Uniswap'
  | 'ZeroEx';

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

export type TimePeriod =
  | 'Daily'
  | 'Monthly'
  | 'Weekly';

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

export type TransactionStatus =
  /** This transaction has been successfully executed. */
  | 'Executed'
  /**
   * This transaction has been executed, but execution was unsuccessful for some
   * reason.
   */
  | 'Failed'
  /**
   * The transaction needs more approvals. See the corresponding ApprovalSummary
   * field for details about who can provide these approvals.
   */
  | 'NeedsApprovals'
  /**
   * All required approvals for this transaction have been collected. It can now be
   * executed.
   */
  | 'ReadyToExecute'
  /**
   * This owner transaction has all of its approvals, but its nonce is too high to
   * be executed now. It can be executed after the safe's nonce catches up.
   */
  | 'ReadyToExecuteLater'
  /** This transaction has been rejected. */
  | 'Rejected'
  /**
   * This owner transaction's nonce is below the safe's nonce, and can no longer
   * be executed.
   */
  | 'Replaced';

export type TransactionType =
  /** The __typename for owner transactions that cancels an existing automation. */
  | 'CancelAutomation'
  /** The __typename for owner transactions that create a new automation. */
  | 'CreateAutomation'
  /** The __typename for delegate transactions that transfer funds out of Safe. */
  | 'DelegateTransfer'
  /** The __typename for owner transactions that transfer funds out of Safe. */
  | 'OwnerTransfer'
  /** The __typename for owner transactions that pauses an existing automation. */
  | 'PauseAutomation'
  /** The __typename for reject transactions that invalidate other owner transactions with same nonce. */
  | 'RejectTransaction'
  /** The __typename for owner transactions that update the ownership and threshold of a Safe. */
  | 'SafeOwnershipUpdateTransaction'
  | 'StartAutomationTransaction'
  /** The __typename for owner transactions that unpauses an existing automation. */
  | 'UnpauseAutomation'
  /** The __typename for owner transactions that update the policy rules for a Safe. */
  | 'UpdatePolicyTransaction'
  | 'WalletConnectTransaction';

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



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = {}, TContext = {}, TArgs = {}> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = {}, TContext = {}, TArgs = {}> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = {}, TContext = {}> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = {}, TContext = {}> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = {}, TParent = {}, TContext = {}, TArgs = {}> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

/** Mapping of union types */
export type ResolversUnionTypes<RefType extends Record<string, unknown>> = {
  BuiltTransaction: ( Omit<SafeIntent, 'safe'> & { safe: RefType['Safe'] } & { __typename: 'SafeIntent' } ) | ( StartAutomationTransactionMapper & { __typename: 'StartAutomationTransaction' } );
  ErrorWrappedZeroExSwapPrice: ( ErrorResponse & { __typename: 'ErrorResponse' } ) | ( ZeroExSwapPrice & { __typename: 'ZeroExSwapPrice' } );
  ErrorWrappedZeroExSwapQuote: ( ErrorResponse & { __typename: 'ErrorResponse' } ) | ( ZeroExSwapQuote & { __typename: 'ZeroExSwapQuote' } );
  Transaction: ( DelegateBatchTransactionMapper & { __typename: 'DelegateBatchTransaction' } ) | ( DelegateSmartContractTransactionMapper & { __typename: 'DelegateSmartContractTransaction' } ) | ( DelegateSwapMapper & { __typename: 'DelegateSwap' } ) | ( DelegateTransferMapper & { __typename: 'DelegateTransfer' } ) | ( OwnerBatchTransactionMapper & { __typename: 'OwnerBatchTransaction' } ) | ( OwnerSmartContractTransactionMapper & { __typename: 'OwnerSmartContractTransaction' } ) | ( OwnerSwapMapper & { __typename: 'OwnerSwap' } ) | ( OwnerTransferMapper & { __typename: 'OwnerTransfer' } ) | ( RejectTransactionMapper & { __typename: 'RejectTransaction' } ) | ( SafeOwnershipUpdateTransactionMapper & { __typename: 'SafeOwnershipUpdateTransaction' } ) | ( StartAutomationTransactionMapper & { __typename: 'StartAutomationTransaction' } ) | ( UpdatePolicyTransactionMapper & { __typename: 'UpdatePolicyTransaction' } ) | ( WalletConnectTransactionMapper & { __typename: 'WalletConnectTransaction' } );
};

/** Mapping of interface types */
export type ResolversInterfaceTypes<RefType extends Record<string, unknown>> = {
  Contact: ( ExternalContactMapper & { __typename: 'ExternalContact' } ) | ( InternalContactMapper & { __typename: 'InternalContact' } );
  DelegateTransaction: ( DelegateBatchTransactionMapper & { __typename: 'DelegateBatchTransaction' } ) | ( DelegateSmartContractTransactionMapper & { __typename: 'DelegateSmartContractTransaction' } ) | ( DelegateSwapMapper & { __typename: 'DelegateSwap' } ) | ( DelegateTransferMapper & { __typename: 'DelegateTransfer' } );
  OwnerTransaction: ( OwnerBatchTransactionMapper & { __typename: 'OwnerBatchTransaction' } ) | ( OwnerSmartContractTransactionMapper & { __typename: 'OwnerSmartContractTransaction' } ) | ( OwnerSwapMapper & { __typename: 'OwnerSwap' } ) | ( OwnerTransferMapper & { __typename: 'OwnerTransfer' } ) | ( RejectTransactionMapper & { __typename: 'RejectTransaction' } ) | ( SafeOwnershipUpdateTransactionMapper & { __typename: 'SafeOwnershipUpdateTransaction' } ) | ( StartAutomationTransactionMapper & { __typename: 'StartAutomationTransaction' } ) | ( UpdatePolicyTransactionMapper & { __typename: 'UpdatePolicyTransaction' } ) | ( WalletConnectTransactionMapper & { __typename: 'WalletConnectTransaction' } );
  PolicyChange: ( AddDelegatesToGroup & { __typename: 'AddDelegatesToGroup' } ) | ( AddDestinations & { __typename: 'AddDestinations' } ) | ( AddGroupPolicyAccess & { __typename: 'AddGroupPolicyAccess' } ) | ( AddGroupToSafe & { __typename: 'AddGroupToSafe' } ) | ( AddSpendingLimits & { __typename: 'AddSpendingLimits' } ) | ( AddSwapLimits & { __typename: 'AddSwapLimits' } ) | ( InitializeEditor & { __typename: 'InitializeEditor' } ) | ( RemoveDelegatesFromGroup & { __typename: 'RemoveDelegatesFromGroup' } ) | ( RemoveDestinations & { __typename: 'RemoveDestinations' } ) | ( RemoveGroupFromSafe & { __typename: 'RemoveGroupFromSafe' } ) | ( RemoveGroupPolicyAccess & { __typename: 'RemoveGroupPolicyAccess' } ) | ( SetAccessList & { __typename: 'SetAccessList' } ) | ( SetContractAccess & { __typename: 'SetContractAccess' } );
  Wallet: ( ExternalWalletMapper & { __typename: 'ExternalWallet' } ) | ( InternalWalletMapper & { __typename: 'InternalWallet' } );
};

/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  AbiId: ResolverTypeWrapper<Scalars['AbiId']['output']>;
  AccessList: ResolverTypeWrapper<AccessList>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  AddDelegatesToGroup: ResolverTypeWrapper<AddDelegatesToGroup>;
  AddDestinations: ResolverTypeWrapper<AddDestinations>;
  AddGroupPolicyAccess: ResolverTypeWrapper<AddGroupPolicyAccess>;
  AddGroupToSafe: ResolverTypeWrapper<AddGroupToSafe>;
  AddSecretsToTaskIdInput: AddSecretsToTaskIdInput;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  AddSpendingLimits: ResolverTypeWrapper<AddSpendingLimits>;
  AddSwapLimits: ResolverTypeWrapper<AddSwapLimits>;
  AddWalletsToGroupInput: AddWalletsToGroupInput;
  Address: ResolverTypeWrapper<Scalars['Address']['output']>;
  AllowlistPolicy: ResolverTypeWrapper<AllowlistPolicy>;
  AllowlistPolicyInput: AllowlistPolicyInput;
  ApiKey: ResolverTypeWrapper<ApiKey>;
  ApiKeyId: ResolverTypeWrapper<Scalars['ApiKeyId']['output']>;
  Asset: ResolverTypeWrapper<Asset>;
  AutomationExecutionDetailsRes: ResolverTypeWrapper<AutomationExecutionDetailsRes>;
  AutomationTransactionInput: AutomationTransactionInput;
  AutomationTxType: AutomationTxType;
  AutomationType: AutomationType;
  Balance: ResolverTypeWrapper<Balance>;
  BigInt: ResolverTypeWrapper<Scalars['BigInt']['output']>;
  BuiltTransaction: ResolverTypeWrapper<ResolversUnionTypes<ResolversTypes>['BuiltTransaction']>;
  ChainId: ResolverTypeWrapper<Scalars['ChainId']['output']>;
  ChangePriceInput: ChangePriceInput;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  Confirmation: ResolverTypeWrapper<ConfirmationMapper>;
  Contact: ResolverTypeWrapper<ResolversInterfaceTypes<ResolversTypes>['Contact']>;
  ContactId: ResolverTypeWrapper<Scalars['ContactId']['output']>;
  ContactType: ContactType;
  CreateApiKeyInput: CreateApiKeyInput;
  CreateContactInput: CreateContactInput;
  CreateCustomAbiInput: CreateCustomAbiInput;
  CreateDelegateTransferInput: CreateDelegateTransferInput;
  CreateOwnerTransferInput: CreateOwnerTransferInput;
  CreateSafeOwnershipUpdateTransactionInput: CreateSafeOwnershipUpdateTransactionInput;
  CreateTemplateInput: CreateTemplateInput;
  CreateUpdatePolicyTransactionInput: CreateUpdatePolicyTransactionInput;
  CreateWalletGroupInput: CreateWalletGroupInput;
  CreateWalletInput: CreateWalletInput;
  CustomAbi: ResolverTypeWrapper<CustomAbi>;
  DateTime: ResolverTypeWrapper<Scalars['DateTime']['output']>;
  DebugData: ResolverTypeWrapper<DebugData>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  DelegateBatchTransaction: ResolverTypeWrapper<DelegateBatchTransactionMapper>;
  DelegateInput: DelegateInput;
  DelegateProvideLiquidity: DelegateProvideLiquidity;
  DelegateSmartContractTransaction: ResolverTypeWrapper<DelegateSmartContractTransactionMapper>;
  DelegateSpending: ResolverTypeWrapper<DelegateSpending>;
  DelegateSwap: ResolverTypeWrapper<DelegateSwapMapper>;
  DelegateTransaction: ResolverTypeWrapper<ResolversInterfaceTypes<ResolversTypes>['DelegateTransaction']>;
  DelegateTransactionType: DelegateTransactionType;
  DelegateTransfer: ResolverTypeWrapper<DelegateTransferMapper>;
  DeleteWalletGroupInput: DeleteWalletGroupInput;
  DeleteWalletInput: DeleteWalletInput;
  Email: ResolverTypeWrapper<Scalars['Email']['output']>;
  Error: ResolverTypeWrapper<Error>;
  ErrorResponse: ResolverTypeWrapper<ErrorResponse>;
  ErrorWrappedZeroExSwapPrice: ResolverTypeWrapper<ResolversUnionTypes<ResolversTypes>['ErrorWrappedZeroExSwapPrice']>;
  ErrorWrappedZeroExSwapQuote: ResolverTypeWrapper<ResolversUnionTypes<ResolversTypes>['ErrorWrappedZeroExSwapQuote']>;
  ExecutionDetailsTransfer: ResolverTypeWrapper<ExecutionDetailsTransfer>;
  ExternalContact: ResolverTypeWrapper<ExternalContactMapper>;
  ExternalWallet: ResolverTypeWrapper<ExternalWalletMapper>;
  FeeDetails: ResolverTypeWrapper<FeeDetails>;
  FunctionAccess: ResolverTypeWrapper<FunctionAccess>;
  FunctionAccessInput: FunctionAccessInput;
  GelatoCheckEventName: GelatoCheckEventName;
  GelatoChecks: ResolverTypeWrapper<GelatoChecks>;
  GelatoChecksInput: GelatoChecksInput;
  GenerateTransactionInput: GenerateTransactionInput;
  GetAutomationExecDetailsInput: GetAutomationExecDetailsInput;
  GetAutomationInput: GetAutomationInput;
  GetIntentCompletedDetailsInput: GetIntentCompletedDetailsInput;
  GetPriceByReservesInput: GetPriceByReservesInput;
  GetTemplateInput: GetTemplateInput;
  GrantAccessInput: GrantAccessInput;
  ImportSafeInput: ImportSafeInput;
  IndividualContactInput: IndividualContactInput;
  InitializeEditor: ResolverTypeWrapper<InitializeEditor>;
  IntentCompletedDetails: ResolverTypeWrapper<IntentCompletedDetails>;
  InternalContact: ResolverTypeWrapper<InternalContactMapper>;
  InternalWallet: ResolverTypeWrapper<InternalWalletMapper>;
  Invitation: ResolverTypeWrapper<Omit<Invitation, 'organization'> & { organization: ResolversTypes['Organization'] }>;
  InvitationId: ResolverTypeWrapper<Scalars['InvitationId']['output']>;
  InvitationStatus: InvitationStatus;
  InviteAcceptInput: InviteAcceptInput;
  InviteUserInput: InviteUserInput;
  JSON: ResolverTypeWrapper<Scalars['JSON']['output']>;
  Member: ResolverTypeWrapper<Member>;
  MemberStatus: MemberStatus;
  Mutation: ResolverTypeWrapper<{}>;
  Operation: ResolverTypeWrapper<Scalars['Operation']['output']>;
  OrgWalletsInput: OrgWalletsInput;
  Organization: ResolverTypeWrapper<Omit<Organization, 'safes'> & { safes?: Maybe<Array<ResolversTypes['Safe']>> }>;
  OrganizationContactInput: OrganizationContactInput;
  OrganizationId: ResolverTypeWrapper<Scalars['OrganizationId']['output']>;
  OwnerBatchTransaction: ResolverTypeWrapper<OwnerBatchTransactionMapper>;
  OwnerSmartContractTransaction: ResolverTypeWrapper<OwnerSmartContractTransactionMapper>;
  OwnerSwap: ResolverTypeWrapper<OwnerSwapMapper>;
  OwnerTransaction: ResolverTypeWrapper<ResolversInterfaceTypes<ResolversTypes>['OwnerTransaction']>;
  OwnerTransactionType: OwnerTransactionType;
  OwnerTransfer: ResolverTypeWrapper<OwnerTransferMapper>;
  PendingInvitationsResponse: ResolverTypeWrapper<Omit<PendingInvitationsResponse, 'invitations'> & { invitations: Array<ResolversTypes['Invitation']> }>;
  PolicyChange: ResolverTypeWrapper<ResolversInterfaceTypes<ResolversTypes>['PolicyChange']>;
  PolicyRules: ResolverTypeWrapper<PolicyRules>;
  PolicyRulesInput: PolicyRulesInput;
  PolicyType: PolicyType;
  PolicyTypesInput: PolicyTypesInput;
  PriceQuote: ResolverTypeWrapper<PriceQuote>;
  ProposeDelegateTransactionInput: ProposeDelegateTransactionInput;
  ProposeOwnerTransactionInput: ProposeOwnerTransactionInput;
  ProposeSafeIntentGroupInput: ProposeSafeIntentGroupInput;
  ProposeSafeIntentInput: ProposeSafeIntentInput;
  ProposeUpdateAutomationInput: ProposeUpdateAutomationInput;
  Query: ResolverTypeWrapper<{}>;
  QueryUsersRequest: QueryUsersRequest;
  QueryUsersResponse: ResolverTypeWrapper<QueryUsersResponse>;
  RecommendedDelegateBatchInput: RecommendedDelegateBatchInput;
  RecommendedDelegateSmartContractTxInput: RecommendedDelegateSmartContractTxInput;
  RecommendedDelegateSwapInput: RecommendedDelegateSwapInput;
  RecommendedPolicyDelegateRules: ResolverTypeWrapper<RecommendedPolicyDelegateRules>;
  RegisterUserInput: RegisterUserInput;
  RejectAutomationTemplateProposalInput: RejectAutomationTemplateProposalInput;
  RejectTransaction: ResolverTypeWrapper<RejectTransactionMapper>;
  RemoveDelegatesFromGroup: ResolverTypeWrapper<RemoveDelegatesFromGroup>;
  RemoveDestinations: ResolverTypeWrapper<RemoveDestinations>;
  RemoveGroupFromSafe: ResolverTypeWrapper<RemoveGroupFromSafe>;
  RemoveGroupPolicyAccess: ResolverTypeWrapper<RemoveGroupPolicyAccess>;
  RemovePositionStats: ResolverTypeWrapper<RemovePositionStats>;
  Role: ResolverTypeWrapper<Role>;
  RolePermission: ResolverTypeWrapper<RolePermission>;
  RolePermissionType: RolePermissionType;
  RoleType: RoleType;
  Safe: ResolverTypeWrapper<SafeMapper>;
  SafeId: ResolverTypeWrapper<Scalars['SafeId']['output']>;
  SafeIntent: ResolverTypeWrapper<Omit<SafeIntent, 'safe'> & { safe: ResolversTypes['Safe'] }>;
  SafeIntentGroup: ResolverTypeWrapper<Omit<SafeIntentGroup, 'safeIntents'> & { safeIntents: Array<ResolversTypes['SafeIntent']> }>;
  SafeIntentSignature: ResolverTypeWrapper<SafeIntentSignature>;
  SafeIntentStatus: SafeIntentStatus;
  SafeIntentWithName: SafeIntentWithName;
  SafeIntentsInput: SafeIntentsInput;
  SafeOwnershipUpdateTransaction: ResolverTypeWrapper<SafeOwnershipUpdateTransactionMapper>;
  SafeQueryInput: SafeQueryInput;
  SafeState: SafeState;
  SendSomeCoinInput: SendSomeCoinInput;
  SetAccessList: ResolverTypeWrapper<SetAccessList>;
  SetContractAccess: ResolverTypeWrapper<SetContractAccess>;
  SignSafeIntentInput: SignSafeIntentInput;
  SignerClassification: SignerClassification;
  SimpleAutomationStruct: ResolverTypeWrapper<SimpleAutomationStruct>;
  SpendingLimit: ResolverTypeWrapper<SpendingLimit>;
  SpendingLimitInput: SpendingLimitInput;
  StartAutomationTransaction: ResolverTypeWrapper<StartAutomationTransactionMapper>;
  Status: Status;
  SubmitConfirmationInput: SubmitConfirmationInput;
  SwapData: ResolverTypeWrapper<SwapData>;
  SwapDataInput: SwapDataInput;
  SwapLimit: ResolverTypeWrapper<SwapLimit>;
  SwapLimitInput: SwapLimitInput;
  SwapPolicy: ResolverTypeWrapper<SwapPolicy>;
  SwapPolicyInput: SwapPolicyInput;
  SwapType: SwapType;
  Template: ResolverTypeWrapper<Template>;
  TemplateId: ResolverTypeWrapper<Scalars['TemplateId']['output']>;
  TimePeriod: TimePeriod;
  TokenDetails: ResolverTypeWrapper<TokenDetails>;
  Transaction: ResolverTypeWrapper<ResolversUnionTypes<ResolversTypes>['Transaction']>;
  TransactionConfirmationDetails: ResolverTypeWrapper<Omit<TransactionConfirmationDetails, 'confirmations'> & { confirmations: Array<ResolversTypes['Confirmation']> }>;
  TransactionData: ResolverTypeWrapper<TransactionData>;
  TransactionDataInput: TransactionDataInput;
  TransactionExecutionDetails: ResolverTypeWrapper<TransactionExecutionDetails>;
  TransactionHash: ResolverTypeWrapper<Scalars['TransactionHash']['output']>;
  TransactionId: ResolverTypeWrapper<Scalars['TransactionId']['output']>;
  TransactionIdResponse: ResolverTypeWrapper<TransactionIdResponse>;
  TransactionMetadata: TransactionMetadata;
  TransactionStatus: TransactionStatus;
  TransactionType: TransactionType;
  TransactionsInput: TransactionsInput;
  TransferControls: ResolverTypeWrapper<TransferControls>;
  TransferControlsInput: TransferControlsInput;
  TransferData: ResolverTypeWrapper<TransferData>;
  UpdateApiKeyInput: UpdateApiKeyInput;
  UpdateInternalWalletInput: UpdateInternalWalletInput;
  UpdateMemberRoleInput: UpdateMemberRoleInput;
  UpdateMemberStatusInput: UpdateMemberStatusInput;
  UpdateOrganizationInput: UpdateOrganizationInput;
  UpdatePolicyTransaction: ResolverTypeWrapper<UpdatePolicyTransactionMapper>;
  UpdateSafeInput: UpdateSafeInput;
  UpdateSafeIntentInput: UpdateSafeIntentInput;
  UpdateUserInput: UpdateUserInput;
  UpdateWalletGroupInput: UpdateWalletGroupInput;
  User: ResolverTypeWrapper<User>;
  UserId: ResolverTypeWrapper<Scalars['UserId']['output']>;
  Wallet: ResolverTypeWrapper<ResolversInterfaceTypes<ResolversTypes>['Wallet']>;
  WalletConnectDetailsInput: WalletConnectDetailsInput;
  WalletConnectTransaction: ResolverTypeWrapper<WalletConnectTransactionMapper>;
  WalletGroup: ResolverTypeWrapper<WalletGroup>;
  WalletGroupId: ResolverTypeWrapper<Scalars['WalletGroupId']['output']>;
  WalletId: ResolverTypeWrapper<Scalars['WalletId']['output']>;
  ZeroExSwapPrice: ResolverTypeWrapper<ZeroExSwapPrice>;
  ZeroExSwapPriceInput: ZeroExSwapPriceInput;
  ZeroExSwapQuote: ResolverTypeWrapper<ZeroExSwapQuote>;
  ZeroExSwapQuoteInput: ZeroExSwapQuoteInput;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  AbiId: Scalars['AbiId']['output'];
  AccessList: AccessList;
  String: Scalars['String']['output'];
  AddDelegatesToGroup: AddDelegatesToGroup;
  AddDestinations: AddDestinations;
  AddGroupPolicyAccess: AddGroupPolicyAccess;
  AddGroupToSafe: AddGroupToSafe;
  AddSecretsToTaskIdInput: AddSecretsToTaskIdInput;
  Int: Scalars['Int']['output'];
  AddSpendingLimits: AddSpendingLimits;
  AddSwapLimits: AddSwapLimits;
  AddWalletsToGroupInput: AddWalletsToGroupInput;
  Address: Scalars['Address']['output'];
  AllowlistPolicy: AllowlistPolicy;
  AllowlistPolicyInput: AllowlistPolicyInput;
  ApiKey: ApiKey;
  ApiKeyId: Scalars['ApiKeyId']['output'];
  Asset: Asset;
  AutomationExecutionDetailsRes: AutomationExecutionDetailsRes;
  AutomationTransactionInput: AutomationTransactionInput;
  Balance: Balance;
  BigInt: Scalars['BigInt']['output'];
  BuiltTransaction: ResolversUnionTypes<ResolversParentTypes>['BuiltTransaction'];
  ChainId: Scalars['ChainId']['output'];
  ChangePriceInput: ChangePriceInput;
  Float: Scalars['Float']['output'];
  Confirmation: ConfirmationMapper;
  Contact: ResolversInterfaceTypes<ResolversParentTypes>['Contact'];
  ContactId: Scalars['ContactId']['output'];
  CreateApiKeyInput: CreateApiKeyInput;
  CreateContactInput: CreateContactInput;
  CreateCustomAbiInput: CreateCustomAbiInput;
  CreateDelegateTransferInput: CreateDelegateTransferInput;
  CreateOwnerTransferInput: CreateOwnerTransferInput;
  CreateSafeOwnershipUpdateTransactionInput: CreateSafeOwnershipUpdateTransactionInput;
  CreateTemplateInput: CreateTemplateInput;
  CreateUpdatePolicyTransactionInput: CreateUpdatePolicyTransactionInput;
  CreateWalletGroupInput: CreateWalletGroupInput;
  CreateWalletInput: CreateWalletInput;
  CustomAbi: CustomAbi;
  DateTime: Scalars['DateTime']['output'];
  DebugData: DebugData;
  Boolean: Scalars['Boolean']['output'];
  DelegateBatchTransaction: DelegateBatchTransactionMapper;
  DelegateInput: DelegateInput;
  DelegateProvideLiquidity: DelegateProvideLiquidity;
  DelegateSmartContractTransaction: DelegateSmartContractTransactionMapper;
  DelegateSpending: DelegateSpending;
  DelegateSwap: DelegateSwapMapper;
  DelegateTransaction: ResolversInterfaceTypes<ResolversParentTypes>['DelegateTransaction'];
  DelegateTransfer: DelegateTransferMapper;
  DeleteWalletGroupInput: DeleteWalletGroupInput;
  DeleteWalletInput: DeleteWalletInput;
  Email: Scalars['Email']['output'];
  Error: Error;
  ErrorResponse: ErrorResponse;
  ErrorWrappedZeroExSwapPrice: ResolversUnionTypes<ResolversParentTypes>['ErrorWrappedZeroExSwapPrice'];
  ErrorWrappedZeroExSwapQuote: ResolversUnionTypes<ResolversParentTypes>['ErrorWrappedZeroExSwapQuote'];
  ExecutionDetailsTransfer: ExecutionDetailsTransfer;
  ExternalContact: ExternalContactMapper;
  ExternalWallet: ExternalWalletMapper;
  FeeDetails: FeeDetails;
  FunctionAccess: FunctionAccess;
  FunctionAccessInput: FunctionAccessInput;
  GelatoChecks: GelatoChecks;
  GelatoChecksInput: GelatoChecksInput;
  GenerateTransactionInput: GenerateTransactionInput;
  GetAutomationExecDetailsInput: GetAutomationExecDetailsInput;
  GetAutomationInput: GetAutomationInput;
  GetIntentCompletedDetailsInput: GetIntentCompletedDetailsInput;
  GetPriceByReservesInput: GetPriceByReservesInput;
  GetTemplateInput: GetTemplateInput;
  GrantAccessInput: GrantAccessInput;
  ImportSafeInput: ImportSafeInput;
  IndividualContactInput: IndividualContactInput;
  InitializeEditor: InitializeEditor;
  IntentCompletedDetails: IntentCompletedDetails;
  InternalContact: InternalContactMapper;
  InternalWallet: InternalWalletMapper;
  Invitation: Omit<Invitation, 'organization'> & { organization: ResolversParentTypes['Organization'] };
  InvitationId: Scalars['InvitationId']['output'];
  InviteAcceptInput: InviteAcceptInput;
  InviteUserInput: InviteUserInput;
  JSON: Scalars['JSON']['output'];
  Member: Member;
  Mutation: {};
  Operation: Scalars['Operation']['output'];
  OrgWalletsInput: OrgWalletsInput;
  Organization: Omit<Organization, 'safes'> & { safes?: Maybe<Array<ResolversParentTypes['Safe']>> };
  OrganizationContactInput: OrganizationContactInput;
  OrganizationId: Scalars['OrganizationId']['output'];
  OwnerBatchTransaction: OwnerBatchTransactionMapper;
  OwnerSmartContractTransaction: OwnerSmartContractTransactionMapper;
  OwnerSwap: OwnerSwapMapper;
  OwnerTransaction: ResolversInterfaceTypes<ResolversParentTypes>['OwnerTransaction'];
  OwnerTransfer: OwnerTransferMapper;
  PendingInvitationsResponse: Omit<PendingInvitationsResponse, 'invitations'> & { invitations: Array<ResolversParentTypes['Invitation']> };
  PolicyChange: ResolversInterfaceTypes<ResolversParentTypes>['PolicyChange'];
  PolicyRules: PolicyRules;
  PolicyRulesInput: PolicyRulesInput;
  PolicyTypesInput: PolicyTypesInput;
  PriceQuote: PriceQuote;
  ProposeDelegateTransactionInput: ProposeDelegateTransactionInput;
  ProposeOwnerTransactionInput: ProposeOwnerTransactionInput;
  ProposeSafeIntentGroupInput: ProposeSafeIntentGroupInput;
  ProposeSafeIntentInput: ProposeSafeIntentInput;
  ProposeUpdateAutomationInput: ProposeUpdateAutomationInput;
  Query: {};
  QueryUsersRequest: QueryUsersRequest;
  QueryUsersResponse: QueryUsersResponse;
  RecommendedDelegateBatchInput: RecommendedDelegateBatchInput;
  RecommendedDelegateSmartContractTxInput: RecommendedDelegateSmartContractTxInput;
  RecommendedDelegateSwapInput: RecommendedDelegateSwapInput;
  RecommendedPolicyDelegateRules: RecommendedPolicyDelegateRules;
  RegisterUserInput: RegisterUserInput;
  RejectAutomationTemplateProposalInput: RejectAutomationTemplateProposalInput;
  RejectTransaction: RejectTransactionMapper;
  RemoveDelegatesFromGroup: RemoveDelegatesFromGroup;
  RemoveDestinations: RemoveDestinations;
  RemoveGroupFromSafe: RemoveGroupFromSafe;
  RemoveGroupPolicyAccess: RemoveGroupPolicyAccess;
  RemovePositionStats: RemovePositionStats;
  Role: Role;
  RolePermission: RolePermission;
  Safe: SafeMapper;
  SafeId: Scalars['SafeId']['output'];
  SafeIntent: Omit<SafeIntent, 'safe'> & { safe: ResolversParentTypes['Safe'] };
  SafeIntentGroup: Omit<SafeIntentGroup, 'safeIntents'> & { safeIntents: Array<ResolversParentTypes['SafeIntent']> };
  SafeIntentSignature: SafeIntentSignature;
  SafeIntentWithName: SafeIntentWithName;
  SafeIntentsInput: SafeIntentsInput;
  SafeOwnershipUpdateTransaction: SafeOwnershipUpdateTransactionMapper;
  SafeQueryInput: SafeQueryInput;
  SendSomeCoinInput: SendSomeCoinInput;
  SetAccessList: SetAccessList;
  SetContractAccess: SetContractAccess;
  SignSafeIntentInput: SignSafeIntentInput;
  SimpleAutomationStruct: SimpleAutomationStruct;
  SpendingLimit: SpendingLimit;
  SpendingLimitInput: SpendingLimitInput;
  StartAutomationTransaction: StartAutomationTransactionMapper;
  SubmitConfirmationInput: SubmitConfirmationInput;
  SwapData: SwapData;
  SwapDataInput: SwapDataInput;
  SwapLimit: SwapLimit;
  SwapLimitInput: SwapLimitInput;
  SwapPolicy: SwapPolicy;
  SwapPolicyInput: SwapPolicyInput;
  Template: Template;
  TemplateId: Scalars['TemplateId']['output'];
  TokenDetails: TokenDetails;
  Transaction: ResolversUnionTypes<ResolversParentTypes>['Transaction'];
  TransactionConfirmationDetails: Omit<TransactionConfirmationDetails, 'confirmations'> & { confirmations: Array<ResolversParentTypes['Confirmation']> };
  TransactionData: TransactionData;
  TransactionDataInput: TransactionDataInput;
  TransactionExecutionDetails: TransactionExecutionDetails;
  TransactionHash: Scalars['TransactionHash']['output'];
  TransactionId: Scalars['TransactionId']['output'];
  TransactionIdResponse: TransactionIdResponse;
  TransactionMetadata: TransactionMetadata;
  TransactionsInput: TransactionsInput;
  TransferControls: TransferControls;
  TransferControlsInput: TransferControlsInput;
  TransferData: TransferData;
  UpdateApiKeyInput: UpdateApiKeyInput;
  UpdateInternalWalletInput: UpdateInternalWalletInput;
  UpdateMemberRoleInput: UpdateMemberRoleInput;
  UpdateMemberStatusInput: UpdateMemberStatusInput;
  UpdateOrganizationInput: UpdateOrganizationInput;
  UpdatePolicyTransaction: UpdatePolicyTransactionMapper;
  UpdateSafeInput: UpdateSafeInput;
  UpdateSafeIntentInput: UpdateSafeIntentInput;
  UpdateUserInput: UpdateUserInput;
  UpdateWalletGroupInput: UpdateWalletGroupInput;
  User: User;
  UserId: Scalars['UserId']['output'];
  Wallet: ResolversInterfaceTypes<ResolversParentTypes>['Wallet'];
  WalletConnectDetailsInput: WalletConnectDetailsInput;
  WalletConnectTransaction: WalletConnectTransactionMapper;
  WalletGroup: WalletGroup;
  WalletGroupId: Scalars['WalletGroupId']['output'];
  WalletId: Scalars['WalletId']['output'];
  ZeroExSwapPrice: ZeroExSwapPrice;
  ZeroExSwapPriceInput: ZeroExSwapPriceInput;
  ZeroExSwapQuote: ZeroExSwapQuote;
  ZeroExSwapQuoteInput: ZeroExSwapQuoteInput;
};

export interface AbiIdScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['AbiId'], any> {
  name: 'AbiId';
}

export type AccessListResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AccessList'] = ResolversParentTypes['AccessList']> = {
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  email?: Resolver<ResolversTypes['Email'], ParentType, ContextType>;
  firstName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  lastName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AddDelegatesToGroupResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AddDelegatesToGroup'] = ResolversParentTypes['AddDelegatesToGroup']> = {
  delegates?: Resolver<Array<ResolversTypes['Address']>, ParentType, ContextType>;
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AddDestinationsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AddDestinations'] = ResolversParentTypes['AddDestinations']> = {
  destinations?: Resolver<Array<ResolversTypes['Address']>, ParentType, ContextType>;
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  token?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AddGroupPolicyAccessResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AddGroupPolicyAccess'] = ResolversParentTypes['AddGroupPolicyAccess']> = {
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  policies?: Resolver<Array<ResolversTypes['Address']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AddGroupToSafeResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AddGroupToSafe'] = ResolversParentTypes['AddGroupToSafe']> = {
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AddSpendingLimitsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AddSpendingLimits'] = ResolversParentTypes['AddSpendingLimits']> = {
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  limits?: Resolver<Array<ResolversTypes['SpendingLimit']>, ParentType, ContextType>;
  token?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AddSwapLimitsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AddSwapLimits'] = ResolversParentTypes['AddSwapLimits']> = {
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  inputToken?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  limits?: Resolver<Array<ResolversTypes['SwapLimit']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface AddressScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Address'], any> {
  name: 'Address';
}

export type AllowlistPolicyResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AllowlistPolicy'] = ResolversParentTypes['AllowlistPolicy']> = {
  functionAccesses?: Resolver<Array<ResolversTypes['FunctionAccess']>, ParentType, ContextType>;
  policyHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  target?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ApiKeyResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ApiKey'] = ResolversParentTypes['ApiKey']> = {
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ApiKeyId'], ParentType, ContextType>;
  key?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  lastUsed?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface ApiKeyIdScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['ApiKeyId'], any> {
  name: 'ApiKeyId';
}

export type AssetResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Asset'] = ResolversParentTypes['Asset']> = {
  chainId?: Resolver<ResolversTypes['ChainId'], ParentType, ContextType>;
  contractAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  decimals?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  priceQuote?: Resolver<Maybe<ResolversTypes['PriceQuote']>, ParentType, ContextType>;
  symbol?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AutomationExecutionDetailsResResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AutomationExecutionDetailsRes'] = ResolversParentTypes['AutomationExecutionDetailsRes']> = {
  blockNumber?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  blockTimestamp?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  chainId?: Resolver<Maybe<ResolversTypes['ChainId']>, ParentType, ContextType>;
  feeDetails?: Resolver<Maybe<ResolversTypes['FeeDetails']>, ParentType, ContextType>;
  gasFee?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  incomingTransfers?: Resolver<Maybe<Array<ResolversTypes['ExecutionDetailsTransfer']>>, ParentType, ContextType>;
  outgoingTransfers?: Resolver<Maybe<Array<ResolversTypes['ExecutionDetailsTransfer']>>, ParentType, ContextType>;
  removePositionStats?: Resolver<Maybe<ResolversTypes['RemovePositionStats']>, ParentType, ContextType>;
  safeAddress?: Resolver<Maybe<ResolversTypes['Address']>, ParentType, ContextType>;
  taskId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  transactionHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type BalanceResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Balance'] = ResolversParentTypes['Balance']> = {
  asset?: Resolver<ResolversTypes['Asset'], ParentType, ContextType>;
  assetBalance?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface BigIntScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['BigInt'], any> {
  name: 'BigInt';
}

export type BuiltTransactionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['BuiltTransaction'] = ResolversParentTypes['BuiltTransaction']> = {
  __resolveType?: TypeResolveFn<'SafeIntent' | 'StartAutomationTransaction', ParentType, ContextType>;
};

export interface ChainIdScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['ChainId'], any> {
  name: 'ChainId';
}

export type ConfirmationResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Confirmation'] = ResolversParentTypes['Confirmation']> = {
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  signature?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  signerClassification?: Resolver<ResolversTypes['SignerClassification'], ParentType, ContextType>;
  wallet?: Resolver<ResolversTypes['Wallet'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ContactResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Contact'] = ResolversParentTypes['Contact']> = {
  __resolveType?: TypeResolveFn<'ExternalContact' | 'InternalContact', ParentType, ContextType>;
  contactId?: Resolver<ResolversTypes['ContactId'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  email?: Resolver<ResolversTypes['Email'], ParentType, ContextType>;
  firstName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  lastName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  orgAddress?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orgName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export interface ContactIdScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['ContactId'], any> {
  name: 'ContactId';
}

export type CustomAbiResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['CustomAbi'] = ResolversParentTypes['CustomAbi']> = {
  abi?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  chainId?: Resolver<ResolversTypes['ChainId'], ParentType, ContextType>;
  contractAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['AbiId']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface DateTimeScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['DateTime'], any> {
  name: 'DateTime';
}

export type DebugDataResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['DebugData'] = ResolversParentTypes['DebugData']> = {
  generatedTx?: Resolver<Maybe<ResolversTypes['TransactionData']>, ParentType, ContextType>;
  triggered?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type DelegateBatchTransactionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['DelegateBatchTransaction'] = ResolversParentTypes['DelegateBatchTransaction']> = {
  confirmationDetails?: Resolver<ResolversTypes['TransactionConfirmationDetails'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  delegateAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  delegateTxHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  executionDetails?: Resolver<Maybe<ResolversTypes['TransactionExecutionDetails']>, ParentType, ContextType>;
  recommendedPolicy?: Resolver<ResolversTypes['PolicyRules'], ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  transactionIndex?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  txData?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type DelegateSmartContractTransactionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['DelegateSmartContractTransaction'] = ResolversParentTypes['DelegateSmartContractTransaction']> = {
  confirmationDetails?: Resolver<ResolversTypes['TransactionConfirmationDetails'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  delegateAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  delegateTxHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  executionDetails?: Resolver<Maybe<ResolversTypes['TransactionExecutionDetails']>, ParentType, ContextType>;
  recommendedPolicy?: Resolver<ResolversTypes['PolicyRules'], ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  transactionIndex?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  txData?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type DelegateSpendingResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['DelegateSpending'] = ResolversParentTypes['DelegateSpending']> = {
  dailySpent?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  monthlySpent?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  tokenAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  weeklySpent?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type DelegateSwapResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['DelegateSwap'] = ResolversParentTypes['DelegateSwap']> = {
  confirmationDetails?: Resolver<ResolversTypes['TransactionConfirmationDetails'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  delegateAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  delegateTxHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  executionDetails?: Resolver<Maybe<ResolversTypes['TransactionExecutionDetails']>, ParentType, ContextType>;
  recommendedPolicy?: Resolver<ResolversTypes['PolicyRules'], ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  swap?: Resolver<ResolversTypes['SwapData'], ParentType, ContextType>;
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  transactionIndex?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  txData?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type DelegateTransactionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['DelegateTransaction'] = ResolversParentTypes['DelegateTransaction']> = {
  __resolveType?: TypeResolveFn<'DelegateBatchTransaction' | 'DelegateSmartContractTransaction' | 'DelegateSwap' | 'DelegateTransfer', ParentType, ContextType>;
  confirmationDetails?: Resolver<ResolversTypes['TransactionConfirmationDetails'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  delegateAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  delegateTxHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  executionDetails?: Resolver<Maybe<ResolversTypes['TransactionExecutionDetails']>, ParentType, ContextType>;
  recommendedPolicy?: Resolver<ResolversTypes['PolicyRules'], ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  transactionIndex?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  txData?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType>;
};

export type DelegateTransferResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['DelegateTransfer'] = ResolversParentTypes['DelegateTransfer']> = {
  confirmationDetails?: Resolver<ResolversTypes['TransactionConfirmationDetails'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  delegateAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  delegateTxHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  executionDetails?: Resolver<Maybe<ResolversTypes['TransactionExecutionDetails']>, ParentType, ContextType>;
  recommendedPolicy?: Resolver<ResolversTypes['PolicyRules'], ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  transactionIndex?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  transfer?: Resolver<ResolversTypes['TransferData'], ParentType, ContextType>;
  txData?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface EmailScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Email'], any> {
  name: 'Email';
}

export type ErrorResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Error'] = ResolversParentTypes['Error']> = {
  code?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reason?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ErrorResponseResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ErrorResponse'] = ResolversParentTypes['ErrorResponse']> = {
  error?: Resolver<ResolversTypes['Error'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ErrorWrappedZeroExSwapPriceResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ErrorWrappedZeroExSwapPrice'] = ResolversParentTypes['ErrorWrappedZeroExSwapPrice']> = {
  __resolveType?: TypeResolveFn<'ErrorResponse' | 'ZeroExSwapPrice', ParentType, ContextType>;
};

export type ErrorWrappedZeroExSwapQuoteResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ErrorWrappedZeroExSwapQuote'] = ResolversParentTypes['ErrorWrappedZeroExSwapQuote']> = {
  __resolveType?: TypeResolveFn<'ErrorResponse' | 'ZeroExSwapQuote', ParentType, ContextType>;
};

export type ExecutionDetailsTransferResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ExecutionDetailsTransfer'] = ResolversParentTypes['ExecutionDetailsTransfer']> = {
  from?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  to?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  tokenAddress?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ExternalContactResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ExternalContact'] = ResolversParentTypes['ExternalContact']> = {
  contactId?: Resolver<ResolversTypes['ContactId'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  email?: Resolver<ResolversTypes['Email'], ParentType, ContextType>;
  firstName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  lastName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  orgAddress?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orgName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  wallets?: Resolver<Array<ResolversTypes['ExternalWallet']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ExternalWalletResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ExternalWallet'] = ResolversParentTypes['ExternalWallet']> = {
  address?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  chainIds?: Resolver<Array<ResolversTypes['ChainId']>, ParentType, ContextType>;
  contact?: Resolver<ResolversTypes['ExternalContact'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  walletId?: Resolver<ResolversTypes['WalletId'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FeeDetailsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['FeeDetails'] = ResolversParentTypes['FeeDetails']> = {
  gelatoFee?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  slippage?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FunctionAccessResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['FunctionAccess'] = ResolversParentTypes['FunctionAccess']> = {
  sig?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  valueLimit?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type GelatoChecksResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['GelatoChecks'] = ResolversParentTypes['GelatoChecks']> = {
  automationManagerAddress?: Resolver<Maybe<ResolversTypes['Address']>, ParentType, ContextType>;
  blockTimestamp?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  canExec?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  errorMessage?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  eventName?: Resolver<ResolversTypes['GelatoCheckEventName'], ParentType, ContextType>;
  taskId?: Resolver<ResolversTypes['TransactionHash'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type InitializeEditorResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['InitializeEditor'] = ResolversParentTypes['InitializeEditor']> = {
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type IntentCompletedDetailsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['IntentCompletedDetails'] = ResolversParentTypes['IntentCompletedDetails']> = {
  initialRemovalStats?: Resolver<Maybe<ResolversTypes['AutomationExecutionDetailsRes']>, ParentType, ContextType>;
  twapExecutionStats?: Resolver<Maybe<Array<ResolversTypes['AutomationExecutionDetailsRes']>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type InternalContactResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['InternalContact'] = ResolversParentTypes['InternalContact']> = {
  contactId?: Resolver<ResolversTypes['ContactId'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  email?: Resolver<ResolversTypes['Email'], ParentType, ContextType>;
  firstName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  lastName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  orgAddress?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orgName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  wallets?: Resolver<Array<ResolversTypes['InternalWallet']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type InternalWalletResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['InternalWallet'] = ResolversParentTypes['InternalWallet']> = {
  address?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  chainIds?: Resolver<Array<ResolversTypes['ChainId']>, ParentType, ContextType>;
  contact?: Resolver<ResolversTypes['InternalContact'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  walletId?: Resolver<ResolversTypes['WalletId'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type InvitationResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Invitation'] = ResolversParentTypes['Invitation']> = {
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  email?: Resolver<ResolversTypes['Email'], ParentType, ContextType>;
  expiry?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  firstName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['InvitationId'], ParentType, ContextType>;
  invitedByUser?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  lastName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  organization?: Resolver<ResolversTypes['Organization'], ParentType, ContextType>;
  role?: Resolver<ResolversTypes['Role'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['InvitationStatus'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface InvitationIdScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['InvitationId'], any> {
  name: 'InvitationId';
}

export interface JSONScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['JSON'], any> {
  name: 'JSON';
}

export type MemberResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Member'] = ResolversParentTypes['Member']> = {
  joinedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  role?: Resolver<ResolversTypes['Role'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['MemberStatus'], ParentType, ContextType>;
  user?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type MutationResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  acceptInvite?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationacceptInviteArgs, 'input'>>;
  activateMember?: Resolver<ResolversTypes['UserId'], ParentType, ContextType, RequireFields<MutationactivateMemberArgs, 'input'>>;
  addSecretsToTaskIdMutation?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationaddSecretsToTaskIdMutationArgs, 'input'>>;
  addWalletsToGroup?: Resolver<ResolversTypes['WalletGroupId'], ParentType, ContextType, RequireFields<MutationaddWalletsToGroupArgs, 'input'>>;
  changePrice?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationchangePriceArgs, 'input'>>;
  createApiKey?: Resolver<ResolversTypes['ApiKey'], ParentType, ContextType, RequireFields<MutationcreateApiKeyArgs, 'input'>>;
  createContact?: Resolver<ResolversTypes['Contact'], ParentType, ContextType, RequireFields<MutationcreateContactArgs, 'input'>>;
  createCustomAbi?: Resolver<ResolversTypes['CustomAbi'], ParentType, ContextType, RequireFields<MutationcreateCustomAbiArgs, 'input'>>;
  createDelegateTransfer?: Resolver<ResolversTypes['DelegateTransfer'], ParentType, ContextType, RequireFields<MutationcreateDelegateTransferArgs, 'input'>>;
  createOrganization?: Resolver<ResolversTypes['Organization'], ParentType, ContextType, RequireFields<MutationcreateOrganizationArgs, 'name'>>;
  createOwnerTransfer?: Resolver<ResolversTypes['OwnerTransfer'], ParentType, ContextType, RequireFields<MutationcreateOwnerTransferArgs, 'input'>>;
  createRejectTransaction?: Resolver<ResolversTypes['RejectTransaction'], ParentType, ContextType, RequireFields<MutationcreateRejectTransactionArgs, 'transactionId'>>;
  createSafeOwnershipUpdateTransaction?: Resolver<ResolversTypes['SafeOwnershipUpdateTransaction'], ParentType, ContextType, RequireFields<MutationcreateSafeOwnershipUpdateTransactionArgs, 'input'>>;
  createTemplate?: Resolver<ResolversTypes['Template'], ParentType, ContextType, RequireFields<MutationcreateTemplateArgs, 'input'>>;
  createUpdatePolicyTransaction?: Resolver<ResolversTypes['UpdatePolicyTransaction'], ParentType, ContextType, RequireFields<MutationcreateUpdatePolicyTransactionArgs, 'input'>>;
  createWallet?: Resolver<ResolversTypes['Wallet'], ParentType, ContextType, RequireFields<MutationcreateWalletArgs, 'input'>>;
  createWalletGroup?: Resolver<ResolversTypes['WalletGroupId'], ParentType, ContextType, RequireFields<MutationcreateWalletGroupArgs, 'input'>>;
  deactivateMember?: Resolver<ResolversTypes['UserId'], ParentType, ContextType, RequireFields<MutationdeactivateMemberArgs, 'input'>>;
  delegateProvideLiquidity?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationdelegateProvideLiquidityArgs, 'input'>>;
  deleteApiKey?: Resolver<ResolversTypes['ApiKey'], ParentType, ContextType, RequireFields<MutationdeleteApiKeyArgs, 'id'>>;
  deleteInvite?: Resolver<ResolversTypes['InvitationId'], ParentType, ContextType, RequireFields<MutationdeleteInviteArgs, 'id'>>;
  deleteWallet?: Resolver<ResolversTypes['WalletId'], ParentType, ContextType, RequireFields<MutationdeleteWalletArgs, 'input'>>;
  deleteWalletGroup?: Resolver<ResolversTypes['WalletGroupId'], ParentType, ContextType, RequireFields<MutationdeleteWalletGroupArgs, 'input'>>;
  grantAccess?: Resolver<ResolversTypes['AccessList'], ParentType, ContextType, RequireFields<MutationgrantAccessArgs, 'input'>>;
  importSafe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType, RequireFields<MutationimportSafeArgs, 'input'>>;
  initiateSlackAuth?: Resolver<ResolversTypes['Status'], ParentType, ContextType, RequireFields<MutationinitiateSlackAuthArgs, 'code'>>;
  inviteUsers?: Resolver<Array<ResolversTypes['Invitation']>, ParentType, ContextType, RequireFields<MutationinviteUsersArgs, 'input' | 'organizationId'>>;
  proposeDelegateTransaction?: Resolver<ResolversTypes['DelegateTransaction'], ParentType, ContextType, RequireFields<MutationproposeDelegateTransactionArgs, 'input'>>;
  proposeOwnerTransaction?: Resolver<ResolversTypes['OwnerTransaction'], ParentType, ContextType, RequireFields<MutationproposeOwnerTransactionArgs, 'input'>>;
  proposeSafeIntent?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType, RequireFields<MutationproposeSafeIntentArgs, 'input'>>;
  proposeSafeIntentGroup?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType, RequireFields<MutationproposeSafeIntentGroupArgs, 'input'>>;
  proposeUpdateAutomationTransaction?: Resolver<ResolversTypes['TransactionIdResponse'], ParentType, ContextType, RequireFields<MutationproposeUpdateAutomationTransactionArgs, 'input'>>;
  register?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationregisterArgs, 'input'>>;
  rejectAutomationTemplateProposal?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationrejectAutomationTemplateProposalArgs, 'input'>>;
  rejectDelegateTransaction?: Resolver<ResolversTypes['DelegateTransaction'], ParentType, ContextType, RequireFields<MutationrejectDelegateTransactionArgs, 'transactionId'>>;
  rejectInvite?: Resolver<ResolversTypes['InvitationId'], ParentType, ContextType, RequireFields<MutationrejectInviteArgs, 'id'>>;
  resendAccessEmail?: Resolver<ResolversTypes['AccessList'], ParentType, ContextType, RequireFields<MutationresendAccessEmailArgs, 'email'>>;
  resendEmailVerification?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationresendEmailVerificationArgs, 'userId'>>;
  resendInvite?: Resolver<ResolversTypes['InvitationId'], ParentType, ContextType, RequireFields<MutationresendInviteArgs, 'id'>>;
  sendSomeCoin?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationsendSomeCoinArgs, 'input'>>;
  signSafeIntent?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationsignSafeIntentArgs, 'input'>>;
  submitConfirmation?: Resolver<ResolversTypes['Transaction'], ParentType, ContextType, RequireFields<MutationsubmitConfirmationArgs, 'input'>>;
  updateApiKey?: Resolver<ResolversTypes['ApiKey'], ParentType, ContextType, RequireFields<MutationupdateApiKeyArgs, 'input'>>;
  updateMemberRole?: Resolver<ResolversTypes['UserId'], ParentType, ContextType, RequireFields<MutationupdateMemberRoleArgs, 'input'>>;
  updateOrganization?: Resolver<ResolversTypes['OrganizationId'], ParentType, ContextType, RequireFields<MutationupdateOrganizationArgs, 'input'>>;
  updateSafe?: Resolver<ResolversTypes['SafeId'], ParentType, ContextType, RequireFields<MutationupdateSafeArgs, 'input'>>;
  updateSafeIntent?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType, RequireFields<MutationupdateSafeIntentArgs, 'input'>>;
  updateUser?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationupdateUserArgs, 'input'>>;
  updateWalletGroup?: Resolver<ResolversTypes['WalletGroupId'], ParentType, ContextType, RequireFields<MutationupdateWalletGroupArgs, 'input'>>;
};

export interface OperationScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Operation'], any> {
  name: 'Operation';
}

export type OrganizationResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Organization'] = ResolversParentTypes['Organization']> = {
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['OrganizationId'], ParentType, ContextType>;
  members?: Resolver<Maybe<Array<ResolversTypes['Member']>>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  safes?: Resolver<Maybe<Array<ResolversTypes['Safe']>>, ParentType, ContextType, Partial<OrganizationsafesArgs>>;
  users?: Resolver<Maybe<Array<Maybe<ResolversTypes['User']>>>, ParentType, ContextType, Partial<OrganizationusersArgs>>;
  wallets?: Resolver<Maybe<Array<Maybe<ResolversTypes['Wallet']>>>, ParentType, ContextType, Partial<OrganizationwalletsArgs>>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface OrganizationIdScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['OrganizationId'], any> {
  name: 'OrganizationId';
}

export type OwnerBatchTransactionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['OwnerBatchTransaction'] = ResolversParentTypes['OwnerBatchTransaction']> = {
  confirmationDetails?: Resolver<ResolversTypes['TransactionConfirmationDetails'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  executionDetails?: Resolver<Maybe<ResolversTypes['TransactionExecutionDetails']>, ParentType, ContextType>;
  nonce?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  safeTxHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  txData?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type OwnerSmartContractTransactionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['OwnerSmartContractTransaction'] = ResolversParentTypes['OwnerSmartContractTransaction']> = {
  confirmationDetails?: Resolver<ResolversTypes['TransactionConfirmationDetails'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  executionDetails?: Resolver<Maybe<ResolversTypes['TransactionExecutionDetails']>, ParentType, ContextType>;
  nonce?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  safeTxHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  txData?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type OwnerSwapResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['OwnerSwap'] = ResolversParentTypes['OwnerSwap']> = {
  confirmationDetails?: Resolver<ResolversTypes['TransactionConfirmationDetails'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  executionDetails?: Resolver<Maybe<ResolversTypes['TransactionExecutionDetails']>, ParentType, ContextType>;
  nonce?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  safeTxHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  swap?: Resolver<ResolversTypes['SwapData'], ParentType, ContextType>;
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  txData?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type OwnerTransactionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['OwnerTransaction'] = ResolversParentTypes['OwnerTransaction']> = {
  __resolveType?: TypeResolveFn<'OwnerBatchTransaction' | 'OwnerSmartContractTransaction' | 'OwnerSwap' | 'OwnerTransfer' | 'RejectTransaction' | 'SafeOwnershipUpdateTransaction' | 'StartAutomationTransaction' | 'UpdatePolicyTransaction' | 'WalletConnectTransaction', ParentType, ContextType>;
  confirmationDetails?: Resolver<ResolversTypes['TransactionConfirmationDetails'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  executionDetails?: Resolver<Maybe<ResolversTypes['TransactionExecutionDetails']>, ParentType, ContextType>;
  nonce?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  safeTxHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  txData?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType>;
};

export type OwnerTransferResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['OwnerTransfer'] = ResolversParentTypes['OwnerTransfer']> = {
  confirmationDetails?: Resolver<ResolversTypes['TransactionConfirmationDetails'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  executionDetails?: Resolver<Maybe<ResolversTypes['TransactionExecutionDetails']>, ParentType, ContextType>;
  nonce?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  safeTxHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  transfer?: Resolver<ResolversTypes['TransferData'], ParentType, ContextType>;
  txData?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PendingInvitationsResponseResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['PendingInvitationsResponse'] = ResolversParentTypes['PendingInvitationsResponse']> = {
  invitations?: Resolver<Array<ResolversTypes['Invitation']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PolicyChangeResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['PolicyChange'] = ResolversParentTypes['PolicyChange']> = {
  __resolveType?: TypeResolveFn<'AddDelegatesToGroup' | 'AddDestinations' | 'AddGroupPolicyAccess' | 'AddGroupToSafe' | 'AddSpendingLimits' | 'AddSwapLimits' | 'InitializeEditor' | 'RemoveDelegatesFromGroup' | 'RemoveDestinations' | 'RemoveGroupFromSafe' | 'RemoveGroupPolicyAccess' | 'SetAccessList' | 'SetContractAccess', ParentType, ContextType>;
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type PolicyRulesResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['PolicyRules'] = ResolversParentTypes['PolicyRules']> = {
  allowlistPolicies?: Resolver<Array<ResolversTypes['AllowlistPolicy']>, ParentType, ContextType>;
  delegates?: Resolver<Array<ResolversTypes['Address']>, ParentType, ContextType>;
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  swapPolicies?: Resolver<Array<ResolversTypes['SwapPolicy']>, ParentType, ContextType>;
  transferControls?: Resolver<Array<ResolversTypes['TransferControls']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PriceQuoteResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['PriceQuote'] = ResolversParentTypes['PriceQuote']> = {
  currency?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  price?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  priceChange1H?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  priceChange7D?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  priceChange24H?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  priceChange30D?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type QueryResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  accessList?: Resolver<Array<ResolversTypes['AccessList']>, ParentType, ContextType>;
  apiKeys?: Resolver<Array<ResolversTypes['ApiKey']>, ParentType, ContextType>;
  automation?: Resolver<ResolversTypes['SimpleAutomationStruct'], ParentType, ContextType, RequireFields<QueryautomationArgs, 'input'>>;
  builtTransaction?: Resolver<ResolversTypes['BuiltTransaction'], ParentType, ContextType, RequireFields<QuerybuiltTransactionArgs, 'id'>>;
  contact?: Resolver<ResolversTypes['Contact'], ParentType, ContextType, RequireFields<QuerycontactArgs, 'id'>>;
  contacts?: Resolver<Array<ResolversTypes['Contact']>, ParentType, ContextType, RequireFields<QuerycontactsArgs, 'organizationId'>>;
  customAbis?: Resolver<Array<ResolversTypes['CustomAbi']>, ParentType, ContextType, RequireFields<QuerycustomAbisArgs, 'chainId' | 'organizationId'>>;
  debugTransactionBuilder?: Resolver<ResolversTypes['DebugData'], ParentType, ContextType, RequireFields<QuerydebugTransactionBuilderArgs, 'chainId' | 'type'>>;
  delegate?: Resolver<Array<ResolversTypes['DelegateSpending']>, ParentType, ContextType, RequireFields<QuerydelegateArgs, 'input'>>;
  emailAccess?: Resolver<ResolversTypes['AccessList'], ParentType, ContextType, RequireFields<QueryemailAccessArgs, 'email'>>;
  generateTransactionFromArgs?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType, RequireFields<QuerygenerateTransactionFromArgsArgs, 'input'>>;
  getAutomationExecutionDetails?: Resolver<ResolversTypes['AutomationExecutionDetailsRes'], ParentType, ContextType, RequireFields<QuerygetAutomationExecutionDetailsArgs, 'input'>>;
  getAutomationTransaction?: Resolver<Maybe<ResolversTypes['StartAutomationTransaction']>, ParentType, ContextType, RequireFields<QuerygetAutomationTransactionArgs, 'input'>>;
  getGelatoChecks?: Resolver<Array<ResolversTypes['GelatoChecks']>, ParentType, ContextType, RequireFields<QuerygetGelatoChecksArgs, 'input'>>;
  getIntentCompletedDetails?: Resolver<Maybe<ResolversTypes['IntentCompletedDetails']>, ParentType, ContextType, RequireFields<QuerygetIntentCompletedDetailsArgs, 'input'>>;
  getPriceByReserves?: Resolver<ResolversTypes['String'], ParentType, ContextType, RequireFields<QuerygetPriceByReservesArgs, 'input'>>;
  getPriceQuote?: Resolver<ResolversTypes['PriceQuote'], ParentType, ContextType, RequireFields<QuerygetPriceQuoteArgs, 'symbol'>>;
  getWalletGroups?: Resolver<Array<ResolversTypes['WalletGroup']>, ParentType, ContextType, RequireFields<QuerygetWalletGroupsArgs, 'organizationId'>>;
  getZeroExSwapPrice?: Resolver<ResolversTypes['ErrorWrappedZeroExSwapPrice'], ParentType, ContextType, RequireFields<QuerygetZeroExSwapPriceArgs, 'input'>>;
  getZeroExSwapQuote?: Resolver<ResolversTypes['ErrorWrappedZeroExSwapQuote'], ParentType, ContextType, RequireFields<QuerygetZeroExSwapQuoteArgs, 'input'>>;
  invitation?: Resolver<ResolversTypes['Invitation'], ParentType, ContextType, RequireFields<QueryinvitationArgs, 'id'>>;
  member?: Resolver<ResolversTypes['Member'], ParentType, ContextType, RequireFields<QuerymemberArgs, 'organizationId' | 'userId'>>;
  orgWallets?: Resolver<Array<ResolversTypes['Wallet']>, ParentType, ContextType, RequireFields<QueryorgWalletsArgs, 'input'>>;
  organization?: Resolver<ResolversTypes['Organization'], ParentType, ContextType, RequireFields<QueryorganizationArgs, 'id'>>;
  pendingInvitations?: Resolver<ResolversTypes['PendingInvitationsResponse'], ParentType, ContextType, RequireFields<QuerypendingInvitationsArgs, 'orgId'>>;
  policyTypes?: Resolver<Array<ResolversTypes['PolicyType']>, ParentType, ContextType, RequireFields<QuerypolicyTypesArgs, 'input'>>;
  recommendedPolicyDelegateBatch?: Resolver<ResolversTypes['RecommendedPolicyDelegateRules'], ParentType, ContextType, RequireFields<QueryrecommendedPolicyDelegateBatchArgs, 'input'>>;
  recommendedPolicyDelegateSmartContractTransaction?: Resolver<ResolversTypes['RecommendedPolicyDelegateRules'], ParentType, ContextType, RequireFields<QueryrecommendedPolicyDelegateSmartContractTransactionArgs, 'input'>>;
  recommendedPolicyDelegateSwap?: Resolver<ResolversTypes['RecommendedPolicyDelegateRules'], ParentType, ContextType, RequireFields<QueryrecommendedPolicyDelegateSwapArgs, 'input'>>;
  recommendedPolicyDelegateTransfer?: Resolver<ResolversTypes['RecommendedPolicyDelegateRules'], ParentType, ContextType, RequireFields<QueryrecommendedPolicyDelegateTransferArgs, 'input'>>;
  safe?: Resolver<Maybe<ResolversTypes['Safe']>, ParentType, ContextType, RequireFields<QuerysafeArgs, 'input'>>;
  safeIntent?: Resolver<ResolversTypes['SafeIntent'], ParentType, ContextType, RequireFields<QuerysafeIntentArgs, 'id'>>;
  safeIntentGroup?: Resolver<Maybe<ResolversTypes['SafeIntentGroup']>, ParentType, ContextType, RequireFields<QuerysafeIntentGroupArgs, 'id'>>;
  safeIntents?: Resolver<Array<ResolversTypes['SafeIntent']>, ParentType, ContextType, RequireFields<QuerysafeIntentsArgs, 'input'>>;
  safes?: Resolver<Array<ResolversTypes['Safe']>, ParentType, ContextType, RequireFields<QuerysafesArgs, 'organizationId'>>;
  template?: Resolver<ResolversTypes['Template'], ParentType, ContextType, RequireFields<QuerytemplateArgs, 'input'>>;
  templates?: Resolver<Array<ResolversTypes['Template']>, ParentType, ContextType, RequireFields<QuerytemplatesArgs, 'organizationId'>>;
  transaction?: Resolver<ResolversTypes['Transaction'], ParentType, ContextType, RequireFields<QuerytransactionArgs, 'transactionId'>>;
  transactions?: Resolver<Array<ResolversTypes['Transaction']>, ParentType, ContextType, RequireFields<QuerytransactionsArgs, 'input'>>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, Partial<QueryuserArgs>>;
  userOrganizations?: Resolver<Array<ResolversTypes['Organization']>, ParentType, ContextType>;
  userPendingInvitations?: Resolver<Array<ResolversTypes['Invitation']>, ParentType, ContextType, RequireFields<QueryuserPendingInvitationsArgs, 'email'>>;
  users?: Resolver<ResolversTypes['QueryUsersResponse'], ParentType, ContextType, RequireFields<QueryusersArgs, 'request'>>;
  verifySlackAuth?: Resolver<ResolversTypes['Status'], ParentType, ContextType, RequireFields<QueryverifySlackAuthArgs, 'userId'>>;
  wallet?: Resolver<ResolversTypes['Wallet'], ParentType, ContextType, RequireFields<QuerywalletArgs, 'id'>>;
};

export type QueryUsersResponseResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['QueryUsersResponse'] = ResolversParentTypes['QueryUsersResponse']> = {
  users?: Resolver<Array<ResolversTypes['User']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type RecommendedPolicyDelegateRulesResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['RecommendedPolicyDelegateRules'] = ResolversParentTypes['RecommendedPolicyDelegateRules']> = {
  approvalThreshold?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  nextTransactionIndex?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  policyRules?: Resolver<ResolversTypes['PolicyRules'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type RejectTransactionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['RejectTransaction'] = ResolversParentTypes['RejectTransaction']> = {
  confirmationDetails?: Resolver<ResolversTypes['TransactionConfirmationDetails'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  executionDetails?: Resolver<Maybe<ResolversTypes['TransactionExecutionDetails']>, ParentType, ContextType>;
  nonce?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  safeTxHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  txData?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type RemoveDelegatesFromGroupResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['RemoveDelegatesFromGroup'] = ResolversParentTypes['RemoveDelegatesFromGroup']> = {
  delegates?: Resolver<Array<ResolversTypes['Address']>, ParentType, ContextType>;
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type RemoveDestinationsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['RemoveDestinations'] = ResolversParentTypes['RemoveDestinations']> = {
  destinations?: Resolver<Array<ResolversTypes['Address']>, ParentType, ContextType>;
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  token?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type RemoveGroupFromSafeResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['RemoveGroupFromSafe'] = ResolversParentTypes['RemoveGroupFromSafe']> = {
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type RemoveGroupPolicyAccessResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['RemoveGroupPolicyAccess'] = ResolversParentTypes['RemoveGroupPolicyAccess']> = {
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  policies?: Resolver<Array<ResolversTypes['Address']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type RemovePositionStatsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['RemovePositionStats'] = ResolversParentTypes['RemovePositionStats']> = {
  receivedTokens?: Resolver<Array<ResolversTypes['TokenDetails']>, ParentType, ContextType>;
  removedLiquidity?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  totalLiquidityBefore?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type RoleResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Role'] = ResolversParentTypes['Role']> = {
  name?: Resolver<ResolversTypes['RoleType'], ParentType, ContextType>;
  permissions?: Resolver<Maybe<Array<ResolversTypes['RolePermission']>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type RolePermissionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['RolePermission'] = ResolversParentTypes['RolePermission']> = {
  adminApprovalRequired?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  permission?: Resolver<ResolversTypes['RolePermissionType'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SafeResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Safe'] = ResolversParentTypes['Safe']> = {
  approvalThreshold?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  balances?: Resolver<Array<ResolversTypes['Balance']>, ParentType, ContextType>;
  chainId?: Resolver<ResolversTypes['ChainId'], ParentType, ContextType>;
  currentNonce?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  delegateAddresses?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  organizationId?: Resolver<ResolversTypes['OrganizationId'], ParentType, ContextType>;
  ownerAddresses?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  policy?: Resolver<Array<ResolversTypes['PolicyRules']>, ParentType, ContextType>;
  recommendedNonce?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  safeAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  safeId?: Resolver<ResolversTypes['SafeId'], ParentType, ContextType>;
  state?: Resolver<ResolversTypes['SafeState'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface SafeIdScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['SafeId'], any> {
  name: 'SafeId';
}

export type SafeIntentResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['SafeIntent'] = ResolversParentTypes['SafeIntent']> = {
  actionStatus?: Resolver<ResolversTypes['SafeIntentStatus'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  isForPlayground?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  safeIntent?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  safeIntentHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  signatures?: Resolver<Array<ResolversTypes['SafeIntentSignature']>, ParentType, ContextType>;
  signaturesRequired?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  transactionStatus?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SafeIntentGroupResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['SafeIntentGroup'] = ResolversParentTypes['SafeIntentGroup']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  safeIntents?: Resolver<Array<ResolversTypes['SafeIntent']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SafeIntentSignatureResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['SafeIntentSignature'] = ResolversParentTypes['SafeIntentSignature']> = {
  createdAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  signature?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  userId?: Resolver<Maybe<ResolversTypes['UserId']>, ParentType, ContextType>;
  walletAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  walletId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  walletName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SafeOwnershipUpdateTransactionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['SafeOwnershipUpdateTransaction'] = ResolversParentTypes['SafeOwnershipUpdateTransaction']> = {
  confirmationDetails?: Resolver<ResolversTypes['TransactionConfirmationDetails'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  executionDetails?: Resolver<Maybe<ResolversTypes['TransactionExecutionDetails']>, ParentType, ContextType>;
  newThreshold?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  nonce?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  ownersToAdd?: Resolver<Maybe<Array<ResolversTypes['Address']>>, ParentType, ContextType>;
  ownersToRemove?: Resolver<Maybe<Array<ResolversTypes['Address']>>, ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  safeTxHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  txData?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SetAccessListResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['SetAccessList'] = ResolversParentTypes['SetAccessList']> = {
  functionAccesses?: Resolver<Array<ResolversTypes['FunctionAccess']>, ParentType, ContextType>;
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  target?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SetContractAccessResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['SetContractAccess'] = ResolversParentTypes['SetContractAccess']> = {
  allowed?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  groupId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  target?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SimpleAutomationStructResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['SimpleAutomationStruct'] = ResolversParentTypes['SimpleAutomationStruct']> = {
  approvalRequired?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  automationHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  deadline?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  maxExecutions?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  taskId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  transactionIndex?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SpendingLimitResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['SpendingLimit'] = ResolversParentTypes['SpendingLimit']> = {
  approvals?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  timePeriod?: Resolver<ResolversTypes['TimePeriod'], ParentType, ContextType>;
  valueLimit?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type StartAutomationTransactionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['StartAutomationTransaction'] = ResolversParentTypes['StartAutomationTransaction']> = {
  chainId?: Resolver<ResolversTypes['ChainId'], ParentType, ContextType>;
  confirmationDetails?: Resolver<ResolversTypes['TransactionConfirmationDetails'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  executionDetails?: Resolver<Maybe<ResolversTypes['TransactionExecutionDetails']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  nonce?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  safeTxHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  taskId?: Resolver<Maybe<ResolversTypes['TransactionHash']>, ParentType, ContextType>;
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  txData?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType>;
  type?: Resolver<Maybe<ResolversTypes['AutomationTxType']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SwapDataResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['SwapData'] = ResolversParentTypes['SwapData']> = {
  buyAmount?: Resolver<Maybe<ResolversTypes['BigInt']>, ParentType, ContextType>;
  buyToken?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  recipient?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  sellAmount?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  sellToken?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['SwapType'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SwapLimitResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['SwapLimit'] = ResolversParentTypes['SwapLimit']> = {
  inputTokenAmount?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  outputToken?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  timePeriod?: Resolver<ResolversTypes['TimePeriod'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SwapPolicyResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['SwapPolicy'] = ResolversParentTypes['SwapPolicy']> = {
  inputToken?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  swapLimits?: Resolver<Array<ResolversTypes['SwapLimit']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TemplateResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Template'] = ResolversParentTypes['Template']> = {
  chainId?: Resolver<ResolversTypes['ChainId'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  data?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['TemplateId'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  operation?: Resolver<ResolversTypes['Operation'], ParentType, ContextType>;
  organizationId?: Resolver<ResolversTypes['OrganizationId'], ParentType, ContextType>;
  to?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface TemplateIdScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['TemplateId'], any> {
  name: 'TemplateId';
}

export type TokenDetailsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['TokenDetails'] = ResolversParentTypes['TokenDetails']> = {
  amount?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  decimals?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  symbol?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tokenAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TransactionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Transaction'] = ResolversParentTypes['Transaction']> = {
  __resolveType?: TypeResolveFn<'DelegateBatchTransaction' | 'DelegateSmartContractTransaction' | 'DelegateSwap' | 'DelegateTransfer' | 'OwnerBatchTransaction' | 'OwnerSmartContractTransaction' | 'OwnerSwap' | 'OwnerTransfer' | 'RejectTransaction' | 'SafeOwnershipUpdateTransaction' | 'StartAutomationTransaction' | 'UpdatePolicyTransaction' | 'WalletConnectTransaction', ParentType, ContextType>;
};

export type TransactionConfirmationDetailsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['TransactionConfirmationDetails'] = ResolversParentTypes['TransactionConfirmationDetails']> = {
  callerOwners?: Resolver<Array<ResolversTypes['Address']>, ParentType, ContextType>;
  confirmations?: Resolver<Array<ResolversTypes['Confirmation']>, ParentType, ContextType>;
  confirmationsRequired?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  otherRemainingOwners?: Resolver<Array<ResolversTypes['Address']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TransactionDataResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['TransactionData'] = ResolversParentTypes['TransactionData']> = {
  data?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  operation?: Resolver<ResolversTypes['Operation'], ParentType, ContextType>;
  to?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TransactionExecutionDetailsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['TransactionExecutionDetails'] = ResolversParentTypes['TransactionExecutionDetails']> = {
  executedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  isSuccessful?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  transactionHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface TransactionHashScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['TransactionHash'], any> {
  name: 'TransactionHash';
}

export interface TransactionIdScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['TransactionId'], any> {
  name: 'TransactionId';
}

export type TransactionIdResponseResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['TransactionIdResponse'] = ResolversParentTypes['TransactionIdResponse']> = {
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TransferControlsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['TransferControls'] = ResolversParentTypes['TransferControls']> = {
  destinations?: Resolver<Array<ResolversTypes['Address']>, ParentType, ContextType>;
  spendingLimits?: Resolver<Array<ResolversTypes['SpendingLimit']>, ParentType, ContextType>;
  tokenAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TransferDataResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['TransferData'] = ResolversParentTypes['TransferData']> = {
  amount?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  toAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  tokenAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type UpdatePolicyTransactionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['UpdatePolicyTransaction'] = ResolversParentTypes['UpdatePolicyTransaction']> = {
  confirmationDetails?: Resolver<ResolversTypes['TransactionConfirmationDetails'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  executionDetails?: Resolver<Maybe<ResolversTypes['TransactionExecutionDetails']>, ParentType, ContextType>;
  nonce?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  policyChanges?: Resolver<Array<ResolversTypes['PolicyChange']>, ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  safeTxHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  txData?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type UserResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['User'] = ResolversParentTypes['User']> = {
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  email?: Resolver<ResolversTypes['Email'], ParentType, ContextType>;
  firstName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['UserId'], ParentType, ContextType>;
  lastName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface UserIdScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['UserId'], any> {
  name: 'UserId';
}

export type WalletResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Wallet'] = ResolversParentTypes['Wallet']> = {
  __resolveType?: TypeResolveFn<'ExternalWallet' | 'InternalWallet', ParentType, ContextType>;
  address?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  chainIds?: Resolver<Array<ResolversTypes['ChainId']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  walletId?: Resolver<ResolversTypes['WalletId'], ParentType, ContextType>;
};

export type WalletConnectTransactionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['WalletConnectTransaction'] = ResolversParentTypes['WalletConnectTransaction']> = {
  confirmationDetails?: Resolver<ResolversTypes['TransactionConfirmationDetails'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  eventId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  executionDetails?: Resolver<Maybe<ResolversTypes['TransactionExecutionDetails']>, ParentType, ContextType>;
  nonce?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  pairingTopic?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  safe?: Resolver<ResolversTypes['Safe'], ParentType, ContextType>;
  safeTxHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  sourceName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TransactionStatus'], ParentType, ContextType>;
  topic?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  transactionId?: Resolver<ResolversTypes['TransactionId'], ParentType, ContextType>;
  txData?: Resolver<ResolversTypes['TransactionData'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type WalletGroupResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['WalletGroup'] = ResolversParentTypes['WalletGroup']> = {
  id?: Resolver<ResolversTypes['WalletGroupId'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  wallets?: Resolver<Array<ResolversTypes['Wallet']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface WalletGroupIdScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['WalletGroupId'], any> {
  name: 'WalletGroupId';
}

export interface WalletIdScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['WalletId'], any> {
  name: 'WalletId';
}

export type ZeroExSwapPriceResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ZeroExSwapPrice'] = ResolversParentTypes['ZeroExSwapPrice']> = {
  buyAmount?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  buyTokenAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  sellAmount?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  sellTokenAddress?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ZeroExSwapQuoteResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ZeroExSwapQuote'] = ResolversParentTypes['ZeroExSwapQuote']> = {
  allowanceTarget?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  data?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  to?: Resolver<ResolversTypes['Address'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['BigInt'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type Resolvers<ContextType = GraphQLContext> = {
  AbiId?: GraphQLScalarType;
  AccessList?: AccessListResolvers<ContextType>;
  AddDelegatesToGroup?: AddDelegatesToGroupResolvers<ContextType>;
  AddDestinations?: AddDestinationsResolvers<ContextType>;
  AddGroupPolicyAccess?: AddGroupPolicyAccessResolvers<ContextType>;
  AddGroupToSafe?: AddGroupToSafeResolvers<ContextType>;
  AddSpendingLimits?: AddSpendingLimitsResolvers<ContextType>;
  AddSwapLimits?: AddSwapLimitsResolvers<ContextType>;
  Address?: GraphQLScalarType;
  AllowlistPolicy?: AllowlistPolicyResolvers<ContextType>;
  ApiKey?: ApiKeyResolvers<ContextType>;
  ApiKeyId?: GraphQLScalarType;
  Asset?: AssetResolvers<ContextType>;
  AutomationExecutionDetailsRes?: AutomationExecutionDetailsResResolvers<ContextType>;
  Balance?: BalanceResolvers<ContextType>;
  BigInt?: GraphQLScalarType;
  BuiltTransaction?: BuiltTransactionResolvers<ContextType>;
  ChainId?: GraphQLScalarType;
  Confirmation?: ConfirmationResolvers<ContextType>;
  Contact?: ContactResolvers<ContextType>;
  ContactId?: GraphQLScalarType;
  CustomAbi?: CustomAbiResolvers<ContextType>;
  DateTime?: GraphQLScalarType;
  DebugData?: DebugDataResolvers<ContextType>;
  DelegateBatchTransaction?: DelegateBatchTransactionResolvers<ContextType>;
  DelegateSmartContractTransaction?: DelegateSmartContractTransactionResolvers<ContextType>;
  DelegateSpending?: DelegateSpendingResolvers<ContextType>;
  DelegateSwap?: DelegateSwapResolvers<ContextType>;
  DelegateTransaction?: DelegateTransactionResolvers<ContextType>;
  DelegateTransfer?: DelegateTransferResolvers<ContextType>;
  Email?: GraphQLScalarType;
  Error?: ErrorResolvers<ContextType>;
  ErrorResponse?: ErrorResponseResolvers<ContextType>;
  ErrorWrappedZeroExSwapPrice?: ErrorWrappedZeroExSwapPriceResolvers<ContextType>;
  ErrorWrappedZeroExSwapQuote?: ErrorWrappedZeroExSwapQuoteResolvers<ContextType>;
  ExecutionDetailsTransfer?: ExecutionDetailsTransferResolvers<ContextType>;
  ExternalContact?: ExternalContactResolvers<ContextType>;
  ExternalWallet?: ExternalWalletResolvers<ContextType>;
  FeeDetails?: FeeDetailsResolvers<ContextType>;
  FunctionAccess?: FunctionAccessResolvers<ContextType>;
  GelatoChecks?: GelatoChecksResolvers<ContextType>;
  InitializeEditor?: InitializeEditorResolvers<ContextType>;
  IntentCompletedDetails?: IntentCompletedDetailsResolvers<ContextType>;
  InternalContact?: InternalContactResolvers<ContextType>;
  InternalWallet?: InternalWalletResolvers<ContextType>;
  Invitation?: InvitationResolvers<ContextType>;
  InvitationId?: GraphQLScalarType;
  JSON?: GraphQLScalarType;
  Member?: MemberResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  Operation?: GraphQLScalarType;
  Organization?: OrganizationResolvers<ContextType>;
  OrganizationId?: GraphQLScalarType;
  OwnerBatchTransaction?: OwnerBatchTransactionResolvers<ContextType>;
  OwnerSmartContractTransaction?: OwnerSmartContractTransactionResolvers<ContextType>;
  OwnerSwap?: OwnerSwapResolvers<ContextType>;
  OwnerTransaction?: OwnerTransactionResolvers<ContextType>;
  OwnerTransfer?: OwnerTransferResolvers<ContextType>;
  PendingInvitationsResponse?: PendingInvitationsResponseResolvers<ContextType>;
  PolicyChange?: PolicyChangeResolvers<ContextType>;
  PolicyRules?: PolicyRulesResolvers<ContextType>;
  PriceQuote?: PriceQuoteResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  QueryUsersResponse?: QueryUsersResponseResolvers<ContextType>;
  RecommendedPolicyDelegateRules?: RecommendedPolicyDelegateRulesResolvers<ContextType>;
  RejectTransaction?: RejectTransactionResolvers<ContextType>;
  RemoveDelegatesFromGroup?: RemoveDelegatesFromGroupResolvers<ContextType>;
  RemoveDestinations?: RemoveDestinationsResolvers<ContextType>;
  RemoveGroupFromSafe?: RemoveGroupFromSafeResolvers<ContextType>;
  RemoveGroupPolicyAccess?: RemoveGroupPolicyAccessResolvers<ContextType>;
  RemovePositionStats?: RemovePositionStatsResolvers<ContextType>;
  Role?: RoleResolvers<ContextType>;
  RolePermission?: RolePermissionResolvers<ContextType>;
  Safe?: SafeResolvers<ContextType>;
  SafeId?: GraphQLScalarType;
  SafeIntent?: SafeIntentResolvers<ContextType>;
  SafeIntentGroup?: SafeIntentGroupResolvers<ContextType>;
  SafeIntentSignature?: SafeIntentSignatureResolvers<ContextType>;
  SafeOwnershipUpdateTransaction?: SafeOwnershipUpdateTransactionResolvers<ContextType>;
  SetAccessList?: SetAccessListResolvers<ContextType>;
  SetContractAccess?: SetContractAccessResolvers<ContextType>;
  SimpleAutomationStruct?: SimpleAutomationStructResolvers<ContextType>;
  SpendingLimit?: SpendingLimitResolvers<ContextType>;
  StartAutomationTransaction?: StartAutomationTransactionResolvers<ContextType>;
  SwapData?: SwapDataResolvers<ContextType>;
  SwapLimit?: SwapLimitResolvers<ContextType>;
  SwapPolicy?: SwapPolicyResolvers<ContextType>;
  Template?: TemplateResolvers<ContextType>;
  TemplateId?: GraphQLScalarType;
  TokenDetails?: TokenDetailsResolvers<ContextType>;
  Transaction?: TransactionResolvers<ContextType>;
  TransactionConfirmationDetails?: TransactionConfirmationDetailsResolvers<ContextType>;
  TransactionData?: TransactionDataResolvers<ContextType>;
  TransactionExecutionDetails?: TransactionExecutionDetailsResolvers<ContextType>;
  TransactionHash?: GraphQLScalarType;
  TransactionId?: GraphQLScalarType;
  TransactionIdResponse?: TransactionIdResponseResolvers<ContextType>;
  TransferControls?: TransferControlsResolvers<ContextType>;
  TransferData?: TransferDataResolvers<ContextType>;
  UpdatePolicyTransaction?: UpdatePolicyTransactionResolvers<ContextType>;
  User?: UserResolvers<ContextType>;
  UserId?: GraphQLScalarType;
  Wallet?: WalletResolvers<ContextType>;
  WalletConnectTransaction?: WalletConnectTransactionResolvers<ContextType>;
  WalletGroup?: WalletGroupResolvers<ContextType>;
  WalletGroupId?: GraphQLScalarType;
  WalletId?: GraphQLScalarType;
  ZeroExSwapPrice?: ZeroExSwapPriceResolvers<ContextType>;
  ZeroExSwapQuote?: ZeroExSwapQuoteResolvers<ContextType>;
};


/* This file was automatically generated. DO NOT UPDATE MANUALLY. */
    import type   { Resolvers } from './types.generated';
    import    { AbiId } from './../../smart-contracts-abis/resolvers/AbiId';
import    { AccessList } from './../../access-list/resolvers/AccessList';
import    { AddDelegatesToGroup } from './../../policy/resolvers/AddDelegatesToGroup';
import    { AddDestinations } from './../../policy/resolvers/AddDestinations';
import    { AddGroupPolicyAccess } from './../../policy/resolvers/AddGroupPolicyAccess';
import    { AddGroupToSafe } from './../../policy/resolvers/AddGroupToSafe';
import    { AddSpendingLimits } from './../../policy/resolvers/AddSpendingLimits';
import    { AddSwapLimits } from './../../policy/resolvers/AddSwapLimits';
import    { Address } from './../resolvers/Address';
import    { AllowlistPolicy } from './../../policy/resolvers/AllowlistPolicy';
import    { ApiKey } from './../../api-key/resolvers/ApiKey';
import    { ApiKeyId } from './../../api-key/resolvers/ApiKeyId';
import    { Asset } from './../../asset/resolvers/Asset';
import    { AutomationExecutionDetailsRes } from './../../policy/resolvers/AutomationExecutionDetailsRes';
import    { Balance } from './../../asset/resolvers/Balance';
import    { BigInt } from './../resolvers/BigInt';
import    { ChainId } from './../resolvers/ChainId';
import    { Confirmation } from './../../transaction/resolvers/Confirmation';
import    { ContactId } from './../../wallet/resolvers/ContactId';
import    { CustomAbi } from './../../smart-contracts-abis/resolvers/CustomAbi';
import    { DateTime } from './../resolvers/DateTime';
import    { DebugData } from './../../transaction/resolvers/DebugData';
import    { DelegateBatchTransaction } from './../../transaction/resolvers/DelegateBatchTransaction';
import    { DelegateSmartContractTransaction } from './../../transaction/resolvers/DelegateSmartContractTransaction';
import    { DelegateSpending } from './../../policy/resolvers/DelegateSpending';
import    { DelegateSwap } from './../../transaction/resolvers/DelegateSwap';
import    { DelegateTransfer } from './../../transaction/resolvers/DelegateTransfer';
import    { Email } from './../resolvers/Email';
import    { Error } from './../../swap/resolvers/Error';
import    { ErrorResponse } from './../../swap/resolvers/ErrorResponse';
import    { ExecutionDetailsTransfer } from './../../policy/resolvers/ExecutionDetailsTransfer';
import    { ExternalContact } from './../../wallet/resolvers/ExternalContact';
import    { ExternalWallet } from './../../wallet/resolvers/ExternalWallet';
import    { FeeDetails } from './../../policy/resolvers/FeeDetails';
import    { FunctionAccess } from './../../policy/resolvers/FunctionAccess';
import    { GelatoChecks } from './../../transaction/resolvers/GelatoChecks';
import    { InitializeEditor } from './../../policy/resolvers/InitializeEditor';
import    { IntentCompletedDetails } from './../../policy/resolvers/IntentCompletedDetails';
import    { InternalContact } from './../../wallet/resolvers/InternalContact';
import    { InternalWallet } from './../../wallet/resolvers/InternalWallet';
import    { Invitation } from './../../invitation/resolvers/Invitation';
import    { InvitationId } from './../../invitation/resolvers/InvitationId';
import    { JSON } from './../resolvers/JSON';
import    { Member } from './../../organization/resolvers/Member';
import    { acceptInvite as Mutation_acceptInvite } from './../../invitation/resolvers/Mutation/acceptInvite';
import    { activateMember as Mutation_activateMember } from './../../organization/resolvers/Mutation/activateMember';
import    { addSecretsToTaskIdMutation as Mutation_addSecretsToTaskIdMutation } from './../../transaction/resolvers/Mutation/addSecretsToTaskIdMutation';
import    { addWalletsToGroup as Mutation_addWalletsToGroup } from './../../wallet/resolvers/Mutation/addWalletsToGroup';
import    { changePrice as Mutation_changePrice } from './../../playground/resolvers/Mutation/changePrice';
import    { createApiKey as Mutation_createApiKey } from './../../api-key/resolvers/Mutation/createApiKey';
import    { createContact as Mutation_createContact } from './../../wallet/resolvers/Mutation/createContact';
import    { createCustomAbi as Mutation_createCustomAbi } from './../../smart-contracts-abis/resolvers/Mutation/createCustomAbi';
import    { createDelegateTransfer as Mutation_createDelegateTransfer } from './../../transaction/resolvers/Mutation/createDelegateTransfer';
import    { createOrganization as Mutation_createOrganization } from './../../organization/resolvers/Mutation/createOrganization';
import    { createOwnerTransfer as Mutation_createOwnerTransfer } from './../../transaction/resolvers/Mutation/createOwnerTransfer';
import    { createRejectTransaction as Mutation_createRejectTransaction } from './../../transaction/resolvers/Mutation/createRejectTransaction';
import    { createSafeOwnershipUpdateTransaction as Mutation_createSafeOwnershipUpdateTransaction } from './../../transaction/resolvers/Mutation/createSafeOwnershipUpdateTransaction';
import    { createTemplate as Mutation_createTemplate } from './../../template/resolvers/Mutation/createTemplate';
import    { createUpdatePolicyTransaction as Mutation_createUpdatePolicyTransaction } from './../../transaction/resolvers/Mutation/createUpdatePolicyTransaction';
import    { createWallet as Mutation_createWallet } from './../../wallet/resolvers/Mutation/createWallet';
import    { createWalletGroup as Mutation_createWalletGroup } from './../../wallet/resolvers/Mutation/createWalletGroup';
import    { deactivateMember as Mutation_deactivateMember } from './../../organization/resolvers/Mutation/deactivateMember';
import    { delegateProvideLiquidity as Mutation_delegateProvideLiquidity } from './../../playground/resolvers/Mutation/delegateProvideLiquidity';
import    { deleteApiKey as Mutation_deleteApiKey } from './../../api-key/resolvers/Mutation/deleteApiKey';
import    { deleteInvite as Mutation_deleteInvite } from './../../invitation/resolvers/Mutation/deleteInvite';
import    { deleteWallet as Mutation_deleteWallet } from './../../wallet/resolvers/Mutation/deleteWallet';
import    { deleteWalletGroup as Mutation_deleteWalletGroup } from './../../wallet/resolvers/Mutation/deleteWalletGroup';
import    { grantAccess as Mutation_grantAccess } from './../../access-list/resolvers/Mutation/grantAccess';
import    { importSafe as Mutation_importSafe } from './../../safe/resolvers/Mutation/importSafe';
import    { initiateSlackAuth as Mutation_initiateSlackAuth } from './../../integrations/resolvers/Mutation/initiateSlackAuth';
import    { inviteUsers as Mutation_inviteUsers } from './../../invitation/resolvers/Mutation/inviteUsers';
import    { proposeDelegateTransaction as Mutation_proposeDelegateTransaction } from './../../transaction/resolvers/Mutation/proposeDelegateTransaction';
import    { proposeOwnerTransaction as Mutation_proposeOwnerTransaction } from './../../transaction/resolvers/Mutation/proposeOwnerTransaction';
import    { proposeSafeIntent as Mutation_proposeSafeIntent } from './../../transaction/resolvers/Mutation/proposeSafeIntent';
import    { proposeSafeIntentGroup as Mutation_proposeSafeIntentGroup } from './../../transaction/resolvers/Mutation/proposeSafeIntentGroup';
import    { proposeUpdateAutomationTransaction as Mutation_proposeUpdateAutomationTransaction } from './../../transaction/resolvers/Mutation/proposeUpdateAutomationTransaction';
import    { register as Mutation_register } from './../../user/resolvers/Mutation/register';
import    { rejectAutomationTemplateProposal as Mutation_rejectAutomationTemplateProposal } from './../../transaction/resolvers/Mutation/rejectAutomationTemplateProposal';
import    { rejectDelegateTransaction as Mutation_rejectDelegateTransaction } from './../../transaction/resolvers/Mutation/rejectDelegateTransaction';
import    { rejectInvite as Mutation_rejectInvite } from './../../invitation/resolvers/Mutation/rejectInvite';
import    { resendAccessEmail as Mutation_resendAccessEmail } from './../../access-list/resolvers/Mutation/resendAccessEmail';
import    { resendEmailVerification as Mutation_resendEmailVerification } from './../../user/resolvers/Mutation/resendEmailVerification';
import    { resendInvite as Mutation_resendInvite } from './../../invitation/resolvers/Mutation/resendInvite';
import    { sendSomeCoin as Mutation_sendSomeCoin } from './../../playground/resolvers/Mutation/sendSomeCoin';
import    { signSafeIntent as Mutation_signSafeIntent } from './../../transaction/resolvers/Mutation/signSafeIntent';
import    { submitConfirmation as Mutation_submitConfirmation } from './../../transaction/resolvers/Mutation/submitConfirmation';
import    { updateApiKey as Mutation_updateApiKey } from './../../api-key/resolvers/Mutation/updateApiKey';
import    { updateMemberRole as Mutation_updateMemberRole } from './../../organization/resolvers/Mutation/updateMemberRole';
import    { updateOrganization as Mutation_updateOrganization } from './../../organization/resolvers/Mutation/updateOrganization';
import    { updateSafe as Mutation_updateSafe } from './../../safe/resolvers/Mutation/updateSafe';
import    { updateSafeIntent as Mutation_updateSafeIntent } from './../../transaction/resolvers/Mutation/updateSafeIntent';
import    { updateUser as Mutation_updateUser } from './../../user/resolvers/Mutation/updateUser';
import    { updateWalletGroup as Mutation_updateWalletGroup } from './../../wallet/resolvers/Mutation/updateWalletGroup';
import    { Operation } from './../../transaction/resolvers/Operation';
import    { Organization } from './../../organization/resolvers/Organization';
import    { OrganizationId } from './../../organization/resolvers/OrganizationId';
import    { OwnerBatchTransaction } from './../../transaction/resolvers/OwnerBatchTransaction';
import    { OwnerSmartContractTransaction } from './../../transaction/resolvers/OwnerSmartContractTransaction';
import    { OwnerSwap } from './../../transaction/resolvers/OwnerSwap';
import    { OwnerTransfer } from './../../transaction/resolvers/OwnerTransfer';
import    { PendingInvitationsResponse } from './../../invitation/resolvers/PendingInvitationsResponse';
import    { PolicyRules } from './../../policy/resolvers/PolicyRules';
import    { PriceQuote } from './../../asset/resolvers/PriceQuote';
import    { accessList as Query_accessList } from './../../access-list/resolvers/Query/accessList';
import    { apiKeys as Query_apiKeys } from './../../api-key/resolvers/Query/apiKeys';
import    { automation as Query_automation } from './../../policy/resolvers/Query/automation';
import    { builtTransaction as Query_builtTransaction } from './../../transaction/resolvers/Query/builtTransaction';
import    { contact as Query_contact } from './../../wallet/resolvers/Query/contact';
import    { contacts as Query_contacts } from './../../wallet/resolvers/Query/contacts';
import    { customAbis as Query_customAbis } from './../../smart-contracts-abis/resolvers/Query/customAbis';
import    { debugTransactionBuilder as Query_debugTransactionBuilder } from './../../transaction/resolvers/Query/debugTransactionBuilder';
import    { delegate as Query_delegate } from './../../policy/resolvers/Query/delegate';
import    { emailAccess as Query_emailAccess } from './../../access-list/resolvers/Query/emailAccess';
import    { generateTransactionFromArgs as Query_generateTransactionFromArgs } from './../../transaction/resolvers/Query/generateTransactionFromArgs';
import    { getAutomationExecutionDetails as Query_getAutomationExecutionDetails } from './../../policy/resolvers/Query/getAutomationExecutionDetails';
import    { getAutomationTransaction as Query_getAutomationTransaction } from './../../transaction/resolvers/Query/getAutomationTransaction';
import    { getGelatoChecks as Query_getGelatoChecks } from './../../transaction/resolvers/Query/getGelatoChecks';
import    { getIntentCompletedDetails as Query_getIntentCompletedDetails } from './../../policy/resolvers/Query/getIntentCompletedDetails';
import    { getPriceByReserves as Query_getPriceByReserves } from './../../playground/resolvers/Query/getPriceByReserves';
import    { getPriceQuote as Query_getPriceQuote } from './../../asset/resolvers/Query/getPriceQuote';
import    { getWalletGroups as Query_getWalletGroups } from './../../wallet/resolvers/Query/getWalletGroups';
import    { getZeroExSwapPrice as Query_getZeroExSwapPrice } from './../../swap/resolvers/Query/getZeroExSwapPrice';
import    { getZeroExSwapQuote as Query_getZeroExSwapQuote } from './../../swap/resolvers/Query/getZeroExSwapQuote';
import    { invitation as Query_invitation } from './../../invitation/resolvers/Query/invitation';
import    { member as Query_member } from './../../organization/resolvers/Query/member';
import    { orgWallets as Query_orgWallets } from './../../wallet/resolvers/Query/orgWallets';
import    { organization as Query_organization } from './../../organization/resolvers/Query/organization';
import    { pendingInvitations as Query_pendingInvitations } from './../../invitation/resolvers/Query/pendingInvitations';
import    { policyTypes as Query_policyTypes } from './../../policy/resolvers/Query/policyTypes';
import    { recommendedPolicyDelegateBatch as Query_recommendedPolicyDelegateBatch } from './../../policy/resolvers/Query/recommendedPolicyDelegateBatch';
import    { recommendedPolicyDelegateSmartContractTransaction as Query_recommendedPolicyDelegateSmartContractTransaction } from './../../policy/resolvers/Query/recommendedPolicyDelegateSmartContractTransaction';
import    { recommendedPolicyDelegateSwap as Query_recommendedPolicyDelegateSwap } from './../../policy/resolvers/Query/recommendedPolicyDelegateSwap';
import    { recommendedPolicyDelegateTransfer as Query_recommendedPolicyDelegateTransfer } from './../../policy/resolvers/Query/recommendedPolicyDelegateTransfer';
import    { safe as Query_safe } from './../../safe/resolvers/Query/safe';
import    { safeIntent as Query_safeIntent } from './../../transaction/resolvers/Query/safeIntent';
import    { safeIntentGroup as Query_safeIntentGroup } from './../../transaction/resolvers/Query/safeIntentGroup';
import    { safeIntents as Query_safeIntents } from './../../transaction/resolvers/Query/safeIntents';
import    { safes as Query_safes } from './../../safe/resolvers/Query/safes';
import    { template as Query_template } from './../../template/resolvers/Query/template';
import    { templates as Query_templates } from './../../template/resolvers/Query/templates';
import    { transaction as Query_transaction } from './../../transaction/resolvers/Query/transaction';
import    { transactions as Query_transactions } from './../../transaction/resolvers/Query/transactions';
import    { user as Query_user } from './../../user/resolvers/Query/user';
import    { userOrganizations as Query_userOrganizations } from './../../organization/resolvers/Query/userOrganizations';
import    { userPendingInvitations as Query_userPendingInvitations } from './../../invitation/resolvers/Query/userPendingInvitations';
import    { users as Query_users } from './../../user/resolvers/Query/users';
import    { verifySlackAuth as Query_verifySlackAuth } from './../../integrations/resolvers/Query/verifySlackAuth';
import    { wallet as Query_wallet } from './../../wallet/resolvers/Query/wallet';
import    { QueryUsersResponse } from './../../user/resolvers/QueryUsersResponse';
import    { RecommendedPolicyDelegateRules } from './../../policy/resolvers/RecommendedPolicyDelegateRules';
import    { RejectTransaction } from './../../transaction/resolvers/RejectTransaction';
import    { RemoveDelegatesFromGroup } from './../../policy/resolvers/RemoveDelegatesFromGroup';
import    { RemoveDestinations } from './../../policy/resolvers/RemoveDestinations';
import    { RemoveGroupFromSafe } from './../../policy/resolvers/RemoveGroupFromSafe';
import    { RemoveGroupPolicyAccess } from './../../policy/resolvers/RemoveGroupPolicyAccess';
import    { RemovePositionStats } from './../../policy/resolvers/RemovePositionStats';
import    { Role } from './../../role/resolvers/Role';
import    { RolePermission } from './../../role/resolvers/RolePermission';
import    { Safe } from './../../safe/resolvers/Safe';
import    { SafeId } from './../../safe/resolvers/SafeId';
import    { SafeIntent } from './../../transaction/resolvers/SafeIntent';
import    { SafeIntentGroup } from './../../transaction/resolvers/SafeIntentGroup';
import    { SafeIntentSignature } from './../../transaction/resolvers/SafeIntentSignature';
import    { SafeOwnershipUpdateTransaction } from './../../transaction/resolvers/SafeOwnershipUpdateTransaction';
import    { SetAccessList } from './../../policy/resolvers/SetAccessList';
import    { SetContractAccess } from './../../policy/resolvers/SetContractAccess';
import    { SimpleAutomationStruct } from './../../policy/resolvers/SimpleAutomationStruct';
import    { SpendingLimit } from './../../policy/resolvers/SpendingLimit';
import    { StartAutomationTransaction } from './../../transaction/resolvers/StartAutomationTransaction';
import    { SwapData } from './../../transaction/resolvers/SwapData';
import    { SwapLimit } from './../../policy/resolvers/SwapLimit';
import    { SwapPolicy } from './../../policy/resolvers/SwapPolicy';
import    { Template } from './../../template/resolvers/Template';
import    { TemplateId } from './../../template/resolvers/TemplateId';
import    { TokenDetails } from './../../policy/resolvers/TokenDetails';
import    { TransactionConfirmationDetails } from './../../transaction/resolvers/TransactionConfirmationDetails';
import    { TransactionData } from './../../transaction/resolvers/TransactionData';
import    { TransactionExecutionDetails } from './../../transaction/resolvers/TransactionExecutionDetails';
import    { TransactionHash } from './../resolvers/TransactionHash';
import    { TransactionId } from './../../transaction/resolvers/TransactionId';
import    { TransactionIdResponse } from './../../transaction/resolvers/TransactionIdResponse';
import    { TransferControls } from './../../policy/resolvers/TransferControls';
import    { TransferData } from './../../transaction/resolvers/TransferData';
import    { UpdatePolicyTransaction } from './../../transaction/resolvers/UpdatePolicyTransaction';
import    { User } from './../../user/resolvers/User';
import    { UserId } from './../../user/resolvers/UserId';
import    { WalletConnectTransaction } from './../../transaction/resolvers/WalletConnectTransaction';
import    { WalletGroup } from './../../wallet/resolvers/WalletGroup';
import    { WalletGroupId } from './../../wallet/resolvers/WalletGroupId';
import    { WalletId } from './../../wallet/resolvers/WalletId';
import    { ZeroExSwapPrice } from './../../swap/resolvers/ZeroExSwapPrice';
import    { ZeroExSwapQuote } from './../../swap/resolvers/ZeroExSwapQuote';
    export const resolvers: Resolvers = {
      Query: { accessList: Query_accessList,apiKeys: Query_apiKeys,automation: Query_automation,builtTransaction: Query_builtTransaction,contact: Query_contact,contacts: Query_contacts,customAbis: Query_customAbis,debugTransactionBuilder: Query_debugTransactionBuilder,delegate: Query_delegate,emailAccess: Query_emailAccess,generateTransactionFromArgs: Query_generateTransactionFromArgs,getAutomationExecutionDetails: Query_getAutomationExecutionDetails,getAutomationTransaction: Query_getAutomationTransaction,getGelatoChecks: Query_getGelatoChecks,getIntentCompletedDetails: Query_getIntentCompletedDetails,getPriceByReserves: Query_getPriceByReserves,getPriceQuote: Query_getPriceQuote,getWalletGroups: Query_getWalletGroups,getZeroExSwapPrice: Query_getZeroExSwapPrice,getZeroExSwapQuote: Query_getZeroExSwapQuote,invitation: Query_invitation,member: Query_member,orgWallets: Query_orgWallets,organization: Query_organization,pendingInvitations: Query_pendingInvitations,policyTypes: Query_policyTypes,recommendedPolicyDelegateBatch: Query_recommendedPolicyDelegateBatch,recommendedPolicyDelegateSmartContractTransaction: Query_recommendedPolicyDelegateSmartContractTransaction,recommendedPolicyDelegateSwap: Query_recommendedPolicyDelegateSwap,recommendedPolicyDelegateTransfer: Query_recommendedPolicyDelegateTransfer,safe: Query_safe,safeIntent: Query_safeIntent,safeIntentGroup: Query_safeIntentGroup,safeIntents: Query_safeIntents,safes: Query_safes,template: Query_template,templates: Query_templates,transaction: Query_transaction,transactions: Query_transactions,user: Query_user,userOrganizations: Query_userOrganizations,userPendingInvitations: Query_userPendingInvitations,users: Query_users,verifySlackAuth: Query_verifySlackAuth,wallet: Query_wallet },
      Mutation: { acceptInvite: Mutation_acceptInvite,activateMember: Mutation_activateMember,addSecretsToTaskIdMutation: Mutation_addSecretsToTaskIdMutation,addWalletsToGroup: Mutation_addWalletsToGroup,changePrice: Mutation_changePrice,createApiKey: Mutation_createApiKey,createContact: Mutation_createContact,createCustomAbi: Mutation_createCustomAbi,createDelegateTransfer: Mutation_createDelegateTransfer,createOrganization: Mutation_createOrganization,createOwnerTransfer: Mutation_createOwnerTransfer,createRejectTransaction: Mutation_createRejectTransaction,createSafeOwnershipUpdateTransaction: Mutation_createSafeOwnershipUpdateTransaction,createTemplate: Mutation_createTemplate,createUpdatePolicyTransaction: Mutation_createUpdatePolicyTransaction,createWallet: Mutation_createWallet,createWalletGroup: Mutation_createWalletGroup,deactivateMember: Mutation_deactivateMember,delegateProvideLiquidity: Mutation_delegateProvideLiquidity,deleteApiKey: Mutation_deleteApiKey,deleteInvite: Mutation_deleteInvite,deleteWallet: Mutation_deleteWallet,deleteWalletGroup: Mutation_deleteWalletGroup,grantAccess: Mutation_grantAccess,importSafe: Mutation_importSafe,initiateSlackAuth: Mutation_initiateSlackAuth,inviteUsers: Mutation_inviteUsers,proposeDelegateTransaction: Mutation_proposeDelegateTransaction,proposeOwnerTransaction: Mutation_proposeOwnerTransaction,proposeSafeIntent: Mutation_proposeSafeIntent,proposeSafeIntentGroup: Mutation_proposeSafeIntentGroup,proposeUpdateAutomationTransaction: Mutation_proposeUpdateAutomationTransaction,register: Mutation_register,rejectAutomationTemplateProposal: Mutation_rejectAutomationTemplateProposal,rejectDelegateTransaction: Mutation_rejectDelegateTransaction,rejectInvite: Mutation_rejectInvite,resendAccessEmail: Mutation_resendAccessEmail,resendEmailVerification: Mutation_resendEmailVerification,resendInvite: Mutation_resendInvite,sendSomeCoin: Mutation_sendSomeCoin,signSafeIntent: Mutation_signSafeIntent,submitConfirmation: Mutation_submitConfirmation,updateApiKey: Mutation_updateApiKey,updateMemberRole: Mutation_updateMemberRole,updateOrganization: Mutation_updateOrganization,updateSafe: Mutation_updateSafe,updateSafeIntent: Mutation_updateSafeIntent,updateUser: Mutation_updateUser,updateWalletGroup: Mutation_updateWalletGroup },
      
      AbiId: AbiId,
AccessList: AccessList,
AddDelegatesToGroup: AddDelegatesToGroup,
AddDestinations: AddDestinations,
AddGroupPolicyAccess: AddGroupPolicyAccess,
AddGroupToSafe: AddGroupToSafe,
AddSpendingLimits: AddSpendingLimits,
AddSwapLimits: AddSwapLimits,
Address: Address,
AllowlistPolicy: AllowlistPolicy,
ApiKey: ApiKey,
ApiKeyId: ApiKeyId,
Asset: Asset,
AutomationExecutionDetailsRes: AutomationExecutionDetailsRes,
Balance: Balance,
BigInt: BigInt,
ChainId: ChainId,
Confirmation: Confirmation,
ContactId: ContactId,
CustomAbi: CustomAbi,
DateTime: DateTime,
DebugData: DebugData,
DelegateBatchTransaction: DelegateBatchTransaction,
DelegateSmartContractTransaction: DelegateSmartContractTransaction,
DelegateSpending: DelegateSpending,
DelegateSwap: DelegateSwap,
DelegateTransfer: DelegateTransfer,
Email: Email,
Error: Error,
ErrorResponse: ErrorResponse,
ExecutionDetailsTransfer: ExecutionDetailsTransfer,
ExternalContact: ExternalContact,
ExternalWallet: ExternalWallet,
FeeDetails: FeeDetails,
FunctionAccess: FunctionAccess,
GelatoChecks: GelatoChecks,
InitializeEditor: InitializeEditor,
IntentCompletedDetails: IntentCompletedDetails,
InternalContact: InternalContact,
InternalWallet: InternalWallet,
Invitation: Invitation,
InvitationId: InvitationId,
JSON: JSON,
Member: Member,
Operation: Operation,
Organization: Organization,
OrganizationId: OrganizationId,
OwnerBatchTransaction: OwnerBatchTransaction,
OwnerSmartContractTransaction: OwnerSmartContractTransaction,
OwnerSwap: OwnerSwap,
OwnerTransfer: OwnerTransfer,
PendingInvitationsResponse: PendingInvitationsResponse,
PolicyRules: PolicyRules,
PriceQuote: PriceQuote,
QueryUsersResponse: QueryUsersResponse,
RecommendedPolicyDelegateRules: RecommendedPolicyDelegateRules,
RejectTransaction: RejectTransaction,
RemoveDelegatesFromGroup: RemoveDelegatesFromGroup,
RemoveDestinations: RemoveDestinations,
RemoveGroupFromSafe: RemoveGroupFromSafe,
RemoveGroupPolicyAccess: RemoveGroupPolicyAccess,
RemovePositionStats: RemovePositionStats,
Role: Role,
RolePermission: RolePermission,
Safe: Safe,
SafeId: SafeId,
SafeIntent: SafeIntent,
SafeIntentGroup: SafeIntentGroup,
SafeIntentSignature: SafeIntentSignature,
SafeOwnershipUpdateTransaction: SafeOwnershipUpdateTransaction,
SetAccessList: SetAccessList,
SetContractAccess: SetContractAccess,
SimpleAutomationStruct: SimpleAutomationStruct,
SpendingLimit: SpendingLimit,
StartAutomationTransaction: StartAutomationTransaction,
SwapData: SwapData,
SwapLimit: SwapLimit,
SwapPolicy: SwapPolicy,
Template: Template,
TemplateId: TemplateId,
TokenDetails: TokenDetails,
TransactionConfirmationDetails: TransactionConfirmationDetails,
TransactionData: TransactionData,
TransactionExecutionDetails: TransactionExecutionDetails,
TransactionHash: TransactionHash,
TransactionId: TransactionId,
TransactionIdResponse: TransactionIdResponse,
TransferControls: TransferControls,
TransferData: TransferData,
UpdatePolicyTransaction: UpdatePolicyTransaction,
User: User,
UserId: UserId,
WalletConnectTransaction: WalletConnectTransaction,
WalletGroup: WalletGroup,
WalletGroupId: WalletGroupId,
WalletId: WalletId,
ZeroExSwapPrice: ZeroExSwapPrice,
ZeroExSwapQuote: ZeroExSwapQuote
    }
import { SignerClassification } from "../graphql/generated/types.generated";
import {
  ExternalWalletMapper,
  InternalWalletMapper,
} from "../wallet/schema.mappers";

export type { OwnerTransferMapper } from "./mapping/mapOwnerTransfer";
export type { OwnerSwapMapper } from "./mapping/mapOwnerSwap";
export type { OwnerSmartContractTransactionMapper } from "./mapping/mapOwnerSmartContractTransaction";
export type { OwnerBatchTransactionMapper } from "./mapping/mapOwnerBatchTransaction";
export type { DelegateTransferMapper } from "./mapping/mapDelegateTransfer";
export type { DelegateSwapMapper } from "./mapping/mapDelegateSwap";
export type { DelegateSmartContractTransactionMapper } from "./mapping/mapDelegateSmartContractTransaction";
export type { DelegateBatchTransactionMapper } from "./mapping/mapDelegateBatchTransaction";
export type { RejectTransactionMapper } from "./mapping/mapRejectTransaction";
export type { UpdatePolicyTransactionMapper } from "./mapping/mapUpdatePolicyTransaction";
export type { SafeOwnershipUpdateTransactionMapper } from "./mapping/mapSafeOwnershipUpdateTransaction";
export type { StartAutomationTransactionMapper } from "./mapping/mapStartAutomationTransaction";
export type { WalletConnectTransactionMapper } from "./mapping/mapWalletConnectTransaction";

export type ConfirmationMapper = {
  wallet: InternalWalletMapper | ExternalWalletMapper;
  signature: string;
  createdAt: string | Date;
  signerClassification: SignerClassification;
};

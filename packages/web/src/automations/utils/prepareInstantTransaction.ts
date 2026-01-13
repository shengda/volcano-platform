import {
  CompactSafeFieldsFragment,
  CustomAbi,
  DelegateTransactionType,
  OwnerTransactionType,
  ProposeOwnerTransactionInput,
  RecommendedPolicyDelegateBatchQuery,
} from "../../gql/generated/graphql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { useNavigateOrg } from "../../organization";
import { useCreateCustomAbi } from "../../transactions/hooks/useCreateCustomAbi";
import { useGetLazyRecommendedPolicyDelegateBatch } from "../../transactions/hooks/useGetRecommendedPolicyDelegateBatch";
import { useProposeDelegateTransaction } from "../../transactions/hooks/useProposeDelegateTransaction";
import { useProposeOwnerTransaction } from "../../transactions/hooks/useProposeOwnerTransaction";
import {
  canTasksBeExecutedAsDelegate,
  isSwapTask,
  TransactionBuilderSmartContractTask,
  TransactionBuilderSwapTask,
  TransactionBuilderTask,
  TransactionBuilderTaskType,
  TransactionBuilderTransferTask,
} from "../transaction-builder/tasks-editor/tasks.types";
import { TBuilderTxType } from "../types";
import {
  prepareSwapTaskMetadata,
  prepSmartContractTask,
  prepSwapTask,
  prepTransferTask,
} from "./taskEncoders";
import {
  createSafeTx,
  NO_SAFE_AT_ADDRESS,
  Operation,
  OperationType,
  SafeCache,
  signDelegateTx,
  Tx,
  UserSafeRoleType,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { JsonRpcSigner } from "ethers";

export const usePrepareInstantTransaction = () => {
  const { invalidateCustomAbis } = useInvalidateQueries();
  const { proposeOwnerTransaction } = useProposeOwnerTransaction();
  const { proposeDelegateTransaction } = useProposeDelegateTransaction();
  const [loadRecommendedDelegatePolicyBatch] =
    useGetLazyRecommendedPolicyDelegateBatch();
  const [createAbi] = useCreateCustomAbi();
  const navigate = useNavigateOrg();
  const fn = async ({
    nonce,
    chainId,
    instantTransaction,
    safe,
    tasks,
    userSafeRoles,
    signerAddress,
    walletSigner,
    txType,
    newCustomAbis,
  }: {
    nonce: number;
    chainId: ChainId;
    instantTransaction: Tx;
    safe: CompactSafeFieldsFragment;
    tasks: TransactionBuilderTask[];
    userSafeRoles: UserSafeRoleType[];
    signerAddress: Address;
    walletSigner: JsonRpcSigner | undefined;
    newCustomAbis: Record<Address, CustomAbi>;
    txType: TBuilderTxType;
  }) => {
    const transaction = await createSafeTx(
      chainId,
      Address.ofStringOrThrow(safe.safeAddress),
      {
        nonce,
        operation:
          instantTransaction.operation === Operation.DelegateCall
            ? OperationType.DelegateCall
            : OperationType.Call,
        to: Address.ofStringOrThrow(instantTransaction.to),
        value: instantTransaction.value.toString(),
        data: instantTransaction.data,
      },
    );

    const safeTx = transaction.safeTx;

    if (!safeTx) throw new Error("Missing safe transaction");

    const canExecuteAsDelegate =
      userSafeRoles?.includes("delegate") &&
      canTasksBeExecutedAsDelegate(tasks);

    let recommendedPolicy:
      | RecommendedPolicyDelegateBatchQuery["recommendedPolicyDelegateBatch"]
      | undefined;

    if (canExecuteAsDelegate) {
      const { data } = await loadRecommendedDelegatePolicyBatch({
        variables: {
          input: {
            swaps: tasks
              .map((task) => {
                if (isSwapTask(task)) {
                  return prepSwapTask({
                    task: task as TransactionBuilderSwapTask,
                    delegateAddress: signerAddress,
                    safeId: safe.safeId,
                  });
                }
                return null;
              })
              .filter((result) => !!result)
              .map((result) => result!),
            transfers: tasks
              .map((task) => {
                if (task.type === TransactionBuilderTaskType.Transfer) {
                  return prepTransferTask({
                    task: task as TransactionBuilderTransferTask,
                    delegateAddress: signerAddress,
                    safeId: safe.safeId,
                  });
                }
                return null;
              })
              .filter((result) => !!result)
              .map((result) => result!),
            smartContracts: tasks
              .map((task) => {
                if (task.type === TransactionBuilderTaskType.SmartContract) {
                  return prepSmartContractTask({
                    task: task as TransactionBuilderSmartContractTask,
                    delegateAddress: signerAddress,
                    safeId: safe.safeId,
                  });
                }
                return null;
              })
              .filter((result) => !!result)
              .map((result) => result!),
            safeId: safe?.safeId,
          },
        },
      });

      recommendedPolicy = data?.recommendedPolicyDelegateBatch;
    }

    const thresholdAsOwner = userSafeRoles?.includes("owner")
      ? BigInt(safe.approvalThreshold)
      : undefined;

    const thresholdAsDelegate = recommendedPolicy?.approvalThreshold;

    if (thresholdAsOwner === undefined && thresholdAsDelegate === undefined) {
      throw new Error("Could not determine approval threshold");
    }

    const executeAsDelegate =
      thresholdAsOwner === undefined ||
      (thresholdAsDelegate !== undefined &&
        thresholdAsDelegate < thresholdAsOwner);

    const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
      safe.chainId,
      safe.safeAddress,
    );

    if (safeSdk === NO_SAFE_AT_ADDRESS) {
      throw new Error("No safe found at address");
    }

    let res;
    // execute as owner
    if (!executeAsDelegate) {
      const signed = await safeSdk.signTypedData(safeTx, "v4");
      let argTxType;

      if (["batch", "smartcontract"].includes(txType)) {
        argTxType = OwnerTransactionType.OwnerSmartContractTransaction;
      } else if (txType === "transfer") {
        argTxType = OwnerTransactionType.OwnerTransfer;
      } else if (txType === "swap") {
        argTxType = OwnerTransactionType.OwnerSwap;
      }

      const transactionMetadata = await prepareSwapTaskMetadata({
        tasks,
        safeAddress: safe.safeAddress,
        chainId,
      });

      const input: ProposeOwnerTransactionInput = {
        txType: argTxType,
        safeId: safe.safeId,
        nonce,
        signature: signed.data,
        signerAddress: signerAddress,
        txData: {
          data: safeTx.data.data,
          operation: safeTx.data.operation,
          to: Address.ofStringOrThrow(safeTx.data.to),
          value: BigInt(safeTx.data.value), // add metadata.automation here to determine if it is offchain or onchain
        },
        metadata: transactionMetadata,
      };
      res = await proposeOwnerTransaction({
        variables: { input },
      });
    } else {
      if (!recommendedPolicy) {
        throw new Error("No recommended policy found");
      }

      const delegateSig = await signDelegateTx({
        chainId,
        signer: walletSigner!,
        delegateTx: {
          delegate: signerAddress,
          safe: safe.safeAddress,
          to: safeTx.data.to,
          value: safeTx.data.value,
          data: safeTx.data.data,
          operation: safeTx.data.operation,
          transactionIndex: recommendedPolicy.nextTransactionIndex.toString(),
          groupId: recommendedPolicy.policyRules.groupId,
        },
      });

      let argTxType;
      if (["batch", "smartcontract"].includes(txType)) {
        argTxType = DelegateTransactionType.DelegateSmartContractTransaction;
      } else if (txType === "transfer") {
        argTxType = DelegateTransactionType.DelegateTransfer;
      } else if (txType === "swap") {
        argTxType = DelegateTransactionType.DelegateSwap;
      }

      const transactionMetadata = await prepareSwapTaskMetadata({
        tasks,
        safeAddress: safe.safeAddress,
        chainId,
      });

      res = await proposeDelegateTransaction({
        variables: {
          input: {
            groupId: recommendedPolicy.policyRules.groupId,
            safeId: safe.safeId,
            signature: delegateSig,
            signerAddress: Address.ofStringOrThrow(signerAddress),
            txData: {
              to: Address.ofStringOrThrow(safeTx.data.to),
              data: safeTx.data.data,
              operation: safeTx.data.operation,
              value: BigInt(safeTx.data.value),
            },
            txType: argTxType,
            metadata: transactionMetadata,
          },
        },
      });
    }

    // Save new custom abis
    for (const [, newAbi] of Object.entries(newCustomAbis)) {
      await createAbi({
        variables: {
          input: {
            ...newAbi,
            organizationId: safe.organizationId,
          },
        },
      });
    }

    invalidateCustomAbis();

    if (res.data?.proposeOwnerTransaction) {
      navigate(
        `/transaction/${res.data.proposeOwnerTransaction.transactionId}`,
      );
      return;
    } else if (res.data?.proposeDelegateTransaction) {
      navigate(
        `/transaction/${res.data.proposeDelegateTransaction.transactionId}`,
      );
      return;
    }

    throw new Error(
      res.errors?.[0]?.message ?? "Unknown error, this is likely a bug.",
    );
  };
  return [fn] as const;
};

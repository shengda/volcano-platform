import { debugTransactionBuilder } from "../../automations/utils/debugTransactionBuilder";
import {
  AutomationTxType,
  CompactSafeFieldsFragment,
  CustomAbi,
  OwnerTransactionType,
  ProposeOwnerTransactionInput,
} from "../../gql/generated/graphql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { useNavigateOrg } from "../../organization";
import { useCreateCustomAbi } from "../../transactions/hooks/useCreateCustomAbi";
import { useProposeOwnerTransaction } from "../../transactions/hooks/useProposeOwnerTransaction";
import { CreateAutomationRequest } from "../types";
import { usePrecomputeAndUploadTaskId } from "./usePrecomputeAndUploadTaskId";
import { useApolloClient } from "@apollo/client";
import { NO_SAFE_AT_ADDRESS, SafeCache } from "@fountain/protocol-sdk";
import {
  createStartOffchainAutomationTx,
  createStartOnchainAutomationTx,
} from "@fountain/protocol-sdk/src/automations";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const usePrepareAutomationTransaction = () => {
  const { invalidateCustomAbis } = useInvalidateQueries();
  const { proposeOwnerTransaction } = useProposeOwnerTransaction();

  const precomputeAndUploadTaskId = usePrecomputeAndUploadTaskId();
  const client = useApolloClient();
  const [createAbi] = useCreateCustomAbi();
  const navigate = useNavigateOrg();
  const fn = async ({
    nonce,
    chainId,
    automationRequest,
    safe,
    signerAddress,
    newCustomAbis,
    automationName,
    isDryrun,
  }: {
    nonce: number;
    chainId: ChainId;
    automationRequest: CreateAutomationRequest;
    safe: CompactSafeFieldsFragment;
    signerAddress: Address;
    newCustomAbis: Record<Address, CustomAbi>;
    automationName: string;
    isDryrun: boolean;
  }) => {
    const transaction =
      automationRequest.type === "onchain"
        ? await createStartOnchainAutomationTx({
            chainId,
            nonce: BigInt(nonce),
            request: automationRequest.data,
            safeAddress: Address.ofStringOrThrow(safe.safeAddress),
          })
        : await createStartOffchainAutomationTx({
            chainId,
            nonce: BigInt(nonce),
            request: automationRequest.data,
            safeAddress: Address.ofStringOrThrow(safe.safeAddress),
          });

    if (isDryrun) {
      if (!automationRequest) {
        throw new Error("Dryrun is only supported for automation requests");
      }
      return debugTransactionBuilder({
        safeAddress: safe.safeAddress,
        automationRequest,
        chainId,
        client,
      });
    }

    const safeTx = transaction.safeTx;

    if (!safeTx) throw new Error("Missing safe transaction");

    const taskId = await precomputeAndUploadTaskId({
      automationRequest,
      safeAddress: safe.safeAddress,
      chainId,
    });

    // execute as owner
    const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
      chainId,
      safe.safeAddress,
    );

    if (safeSdk === NO_SAFE_AT_ADDRESS) {
      throw new Error("No safe found at address");
    }

    const signed = await safeSdk.signTypedData(safeTx, "v4");
    const argTxType = OwnerTransactionType.StartAutomationTransaction;
    const transactionMetadata = {
      automationName,
      taskId,
    };
    const input: ProposeOwnerTransactionInput = {
      txType: argTxType,
      safeId: safe.safeId,
      nonce,
      signature: signed.data,
      signerAddress,
      automationType: AutomationTxType.Start,
      txData: {
        data: safeTx.data.data,
        operation: safeTx.data.operation,
        to: Address.ofStringOrThrow(safeTx.data.to),
        value: BigInt(safeTx.data.value), // add metadata.automation here to determine if it is offchain or onchain
      },
      metadata: transactionMetadata,
    };
    const res = await proposeOwnerTransaction({
      variables: { input },
    });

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
    }
    // TODO deal with failure
    return;
  };
  return [fn] as const;
};

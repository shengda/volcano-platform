import { Button } from "../components/ui/Button";
import {
  AutomationTxType,
  OwnerTransactionType,
  ProposeOwnerTransactionInput,
} from "../gql/generated/graphql";
import { useNavigateOrg } from "../organization/hooks/useNavigateOrg";
import { useSafeCompact } from "../safes/hooks/useSafeCompact";
import { ReviewTransactionModal } from "../transactions/components/ReviewTransactionModal";
import { useAutomationTransactionFromTaskId } from "../transactions/hooks/useAutomationTransactionFromTaskId";
import { useProposeOwnerTransaction } from "../transactions/hooks/useProposeOwnerTransaction";
import { Tooltip } from "../ui/components/Tooltip";
import { getAutomationLogKey } from "./utils/automation";
import {
  getAutomationCancelledLogs,
  NO_SAFE_AT_ADDRESS,
  SafeCache,
} from "@fountain/protocol-sdk";
import { createCancelAutomationTx } from "@fountain/protocol-sdk/src/automations";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import { XMarkIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useQuery } from "@tanstack/react-query";
import * as React from "react";
import { useAccount, useWalletClient } from "wagmi";

export const CancelAutomationView: React.FC<{
  safeAddress: `0x${string}`;
  automationNonce: bigint;
  taskId: `0x${string}`;
  chainId: number;
  isOwner?: boolean;
  disabled?: boolean;
}> = ({ chainId, safeAddress, taskId, automationNonce, disabled }) => {
  const navigate = useNavigateOrg();

  const [openReviewResetModal, setOpenReviewResetModal] = React.useState(false);
  const [nonce, setNonce] = React.useState<number | undefined>(undefined);

  const { data: walletClient } = useWalletClient();
  const { isConnected } = useAccount();
  const { proposeOwnerTransaction } = useProposeOwnerTransaction();

  const { safe } = useSafeCompact({
    safeAddress: Address.ofString(safeAddress),
    chainId: ChainId.ofInt(BigInt(chainId)),
  });

  const {
    data: automationTxQuery,
    loading: isLoadingCancelTx,
    refetch: refetchAutomationTx,
  } = useAutomationTransactionFromTaskId({
    taskId,
    type: AutomationTxType.Cancel,
  });

  const { data: automationCancelledLogs } = useQuery({
    queryKey: getAutomationLogKey("cancelled", safeAddress, taskId),
    queryFn: async () =>
      await getAutomationCancelledLogs({
        chainId,
        safeAddress: Address.ofStringOrThrow(safeAddress),
        taskIds: [TransactionHash.ofStringOrThrow(taskId)],
      }),
  });

  const onCancelAutomation = async () => {
    const castedChainId = ChainId.ofIntOrThrow(BigInt(chainId));
    const castedSafeAddress = Address.ofStringOrThrow(safeAddress);
    const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
      castedChainId,
      castedSafeAddress,
    );

    if (!walletClient) {
      throw new Error("No wallet client found");
    }
    if (safe === undefined) {
      throw new Error("No safe found");
    }
    if (safeSdk === NO_SAFE_AT_ADDRESS) {
      throw new Error("No safe found at address");
    }

    if (nonce === undefined) {
      throw new Error("No nonce provided");
    }

    const transaction = await createCancelAutomationTx({
      chainId: castedChainId,
      safeAddress: castedSafeAddress,
      nonce: BigInt(nonce),
      automationNonce,
      taskId,
    });

    const safeTx = transaction.safeTx;
    if (!safeTx) throw new Error("Missing safe transaction");
    const signed = await safeSdk.signTypedData(safeTx, "v4");
    const input: ProposeOwnerTransactionInput = {
      txType: OwnerTransactionType.StartAutomationTransaction,
      safeId: safe.safeId,
      nonce,
      signature: signed.data,
      signerAddress: Address.ofStringOrThrow(walletClient.account.address),
      txData: {
        data: safeTx.data.data,
        operation: safeTx.data.operation,
        to: Address.ofStringOrThrow(safeTx.data.to),
        value: BigInt(safeTx.data.value), // add metadata.automation here to determine if it is offchain or onchain
      },
      automationType: AutomationTxType.Cancel,
    };
    const res = await proposeOwnerTransaction({
      variables: { input },
    });

    await refetchAutomationTx();

    if (res.data?.proposeOwnerTransaction) {
      navigate(
        `/transaction/${res.data.proposeOwnerTransaction.transactionId}`,
      );
      return;
    }
  };

  const handleCancelClick = async () => {
    if (automationTxQuery?.getAutomationTransaction) {
      navigate(
        `/transaction/${automationTxQuery.getAutomationTransaction.transactionId}`,
      );
      return;
    }

    setOpenReviewResetModal(true);
  };

  const isCancelled = !!automationCancelledLogs?.length;

  const tooltipTitle = (() => {
    if (isCancelled) {
      return "Automation already cancelled";
    }
    if (!isConnected) {
      return "Connect your wallet first";
    }
    if (disabled) {
      return "Only owners can perform this action";
    }
    return undefined;
  })();

  return (
    <>
      <Tooltip description={tooltipTitle} className="w-full">
        <Button
          onClick={handleCancelClick}
          variant="destructive"
          className="w-full"
          disabled={
            !isConnected || disabled || isCancelled || isLoadingCancelTx
          }
          loading={isLoadingCancelTx}
        >
          {automationTxQuery?.getAutomationTransaction ? (
            <>
              <MagnifyingGlassIcon className="mr-3 h-4 w-4" />
              View Cancel
            </>
          ) : (
            <>
              {!isLoadingCancelTx && <XMarkIcon className="mr-3 h-4 w-4" />}
              Cancel
            </>
          )}
        </Button>
      </Tooltip>
      <ReviewTransactionModal
        isOpen={openReviewResetModal}
        safeId={safe?.safeId}
        showNonceStep
        onSubmit={onCancelAutomation}
        nonce={nonce}
        onChangeNonce={setNonce}
        ReviewStep={<></>}
        onClose={() => setOpenReviewResetModal(false)}
        isLoading={false}
      />
    </>
  );
};

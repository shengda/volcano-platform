import { useOrganizationWallets } from "../address-book/hooks/useOrganizationWallets";
import { TransactionBuilderTask } from "../automations/transaction-builder/tasks-editor/tasks.types";
import { decodeOnchainTaskFromGenerator } from "../automations/utils/taskDecoders";
import { decodeOnchainTriggers } from "../automations/utils/triggerDecoders";
import { useOrganizationSafesCompact } from "../safes/hooks/useOrganizationSafesCompact";
import {
  AddressType,
  createUnknownExternalAddress,
  getAddressFromAddressType,
} from "../utils/addresses";
import { DecodeAutomationArgs } from "./types";
import { useDecodeCreateAutomationRequest } from "./useDecodeCreateAutomationRequest";
import { useTokensByChainId } from "./useTokensByChainId";
import {
  GELATO_MODULES,
  decodeTrigger,
} from "@fountain/protocol-sdk/src/automations";
import { getIsBatchTransaction } from "@fountain/protocol-sdk/src/transactions/utils";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { decodeMulti } from "ethers-multisend";
import { useMemo } from "react";

export const useDecodeStartOnchainAutomationTransaction = ({
  skip,
  chainId,
  calldata,
}: DecodeAutomationArgs) => {
  const { safes: allSafes, loading: areSafesLoading } =
    useOrganizationSafesCompact();
  const { wallets: orgWallets, loading: areWalletsLoading } =
    useOrganizationWallets();
  const tokens = useTokensByChainId(chainId);

  const loading = areSafesLoading || areWalletsLoading || !!skip;

  const allWallets = useMemo(
    () => [...allSafes, ...(orgWallets as AddressType[])],
    [allSafes, orgWallets],
  );

  const decodedAutomationManagerTx = useDecodeCreateAutomationRequest(
    calldata as `0x${string}`,
  );

  // 1. decode tasks
  const tasks = useMemo(() => {
    if (loading || !decodedAutomationManagerTx.automationRequest)
      return { tasks: null };

    // collect all txs as raw tx data for decoding later
    // TODO
    let txs: {
      to: string;
      data: string;
      value: bigint | number | string;
      operation?: number | string;
    }[] = [];

    // if root task is multisend, we try to decode the call data as a list of tx in MultiSend

    const _chainId = ChainId.ofInt(BigInt(chainId));

    const transaction =
      decodedAutomationManagerTx.automationRequest.transaction;
    if (
      _chainId &&
      getIsBatchTransaction({
        chainId: _chainId,
        toAddress: Address.ofStringOrThrow(transaction.to),
      })
    ) {
      txs = decodeMulti(transaction.data);
    } else {
      txs = [transaction];
    }

    return {
      tasks: txs
        .map((tx) =>
          decodeOnchainTaskFromGenerator(
            {
              to: Address.ofStringOrThrow(tx.to),
              data: tx.data as `0x${string}`,
              value: BigInt(tx.value),
              operation: (tx.operation ?? 0) as 0 | 1,
            },
            tokens,
            allWallets,
          ),
        )
        .filter((t) => t !== null) as Required<TransactionBuilderTask>[],
    };
  }, [
    allWallets,
    loading,
    chainId,
    decodedAutomationManagerTx.automationRequest,
    tokens,
  ]);

  // 2. decode triggers (resolvers)
  const triggers = useMemo(() => {
    let count = 0;
    if (loading || !decodedAutomationManagerTx.automationRequest)
      return { triggers: null, count: 0 };

    const allNodes =
      decodedAutomationManagerTx.automationRequest.triggerResolverTree;

    if (allNodes.length === 0) return { triggers: null, count };
    count = allNodes.length;

    try {
      const triggers = decodeOnchainTriggers({
        nodes: allNodes,
        current: allNodes[0]!,
        chainId,
        tokens,
        walletsAndSafes: allWallets,
      });
      return { triggers, count };
    } catch (e) {
      console.error(e);
      const error = e as Error;
      return { error: error.message ?? "Unknown error" };
    }
  }, [
    allWallets,
    chainId,
    decodedAutomationManagerTx.automationRequest,
    loading,
    tokens,
  ]);

  const isSingleExec = useMemo(
    () =>
      decodedAutomationManagerTx.automationRequest?.moduleData.modules.some(
        (m) => m === GELATO_MODULES.indexOf("SingleExec"),
      ),
    [decodedAutomationManagerTx.automationRequest?.moduleData.modules],
  );

  // 3. decode schedule (Trigger: Time or Cron)
  const schedule = useMemo(() => {
    if (loading || !decodedAutomationManagerTx.automationRequest)
      return { schedule: null };
    const triggerModuleIndex =
      decodedAutomationManagerTx.automationRequest.moduleData.modules.findIndex(
        (m) => m === GELATO_MODULES.indexOf("Trigger"),
      );
    // no trigger set
    if (triggerModuleIndex === -1) return { schedule: null };
    try {
      const triggerModuleArgs =
        decodedAutomationManagerTx.automationRequest.moduleData.args[
          triggerModuleIndex
        ];
      if (!triggerModuleArgs) throw new Error("Invalid trigger module args");

      return { schedule: decodeTrigger(triggerModuleArgs) };
    } catch (e) {
      console.error(e);
      const error = e as Error;
      return { error: error.message ?? "Unknown error" };
    }
  }, [decodedAutomationManagerTx.automationRequest, loading]);

  // 4. inject wallets into signers list
  const approvers = useMemo(() => {
    if (loading || !decodedAutomationManagerTx.automationRequest)
      return { approvers: null };
    const { approvers } = decodedAutomationManagerTx.automationRequest;
    return {
      approvers: approvers.map(
        (a) =>
          allWallets.find(
            (w) =>
              getAddressFromAddressType(w)?.toLowerCase() === a.toLowerCase(),
          ) ?? createUnknownExternalAddress(a),
      ),
    };
  }, [allWallets, decodedAutomationManagerTx.automationRequest, loading]);

  return {
    data: {
      decodedAutomationManagerTx,
      tasks,
      triggers,
      approvers,
      schedule,
      isSingleExec,
      maxExecutions:
        decodedAutomationManagerTx.automationRequest?.maxExecutions,
      deadline: decodedAutomationManagerTx.automationRequest?.deadline,
    },
    loading,
  };
};

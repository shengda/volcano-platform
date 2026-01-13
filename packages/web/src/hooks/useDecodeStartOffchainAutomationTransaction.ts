import { useOrganizationWallets } from "../address-book/hooks/useOrganizationWallets";
import { decodeOffchainTasksFromGenerators } from "../automations/utils/taskDecoders";
import { decodeOffchainTriggers } from "../automations/utils/triggerDecoders";
import { useOrganizationSafesCompact } from "../safes/hooks/useOrganizationSafesCompact";
import {
  AddressType,
  createUnknownExternalAddress,
  getAddressFromAddressType,
} from "../utils/addresses";
import { DecodeAutomationArgs } from "./types";
import { useDecodeCreateOffchainAutomationRequest } from "./useDecodeCreateOffchainAutomationRequest";
import { useTokensByChainId } from "./useTokensByChainId";
import {
  GELATO_MODULES,
  OffchainResolverTreeSchema,
  decodeTrigger,
} from "@fountain/protocol-sdk/src/automations";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useMemo } from "react";

export const useDecodeStartOffchainAutomationTransaction = ({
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

  const allWalletsAndSafes = useMemo(
    () => [...allSafes, ...(orgWallets as AddressType[])],
    [allSafes, orgWallets],
  );

  const decodedAutomationManagerTx = useDecodeCreateOffchainAutomationRequest(
    calldata as `0x${string}` | undefined,
  );

  // 1. decode tasks
  const tasks = useMemo(() => {
    if (loading || !decodedAutomationManagerTx.automationRequest)
      return { tasks: null };

    try {
      return {
        tasks: decodeOffchainTasksFromGenerators(
          {
            generator:
              decodedAutomationManagerTx.automationRequest.transactionGenerator,
            transactionArgs:
              decodedAutomationManagerTx.automationRequest.transactionArgs,
          },
          tokens,
          allWalletsAndSafes,
          typeof chainId === "string"
            ? ChainId.ofStringOrThrow(chainId)
            : ChainId.ofIntOrThrow(BigInt(chainId)),
        ),
      };
    } catch (e) {
      console.error(e);
      const error = e as Error;
      return { error: error.message ?? "Unknown error" };
    }
  }, [
    allWalletsAndSafes,
    chainId,
    decodedAutomationManagerTx.automationRequest,
    tokens,
    loading,
  ]);

  // 2. decode triggers (resolvers)
  const triggers = useMemo(() => {
    let count = 0;
    if (loading || !decodedAutomationManagerTx.automationRequest)
      return { triggers: null, count: 0 };

    const allNodes = OffchainResolverTreeSchema.parse(
      JSON.parse(decodedAutomationManagerTx.automationRequest.resolverTreeArgs),
    );

    if (allNodes.length === 0) return { triggers: null, count };
    count = allNodes.length;

    try {
      const triggers = decodeOffchainTriggers({
        nodes: allNodes,
        current: allNodes[0]!,
        chainId,
        tokens,
        walletsAndSafes: allWalletsAndSafes,
      });
      return { triggers, count };
    } catch (e) {
      console.error(e);
      const error = e as Error;
      return { error: error.message ?? "Unknown error" };
    }
  }, [
    allWalletsAndSafes,
    loading,
    chainId,
    decodedAutomationManagerTx.automationRequest,
    tokens,
  ]);

  // TODO: Extract the stuff below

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
          allWalletsAndSafes.find(
            (w) =>
              getAddressFromAddressType(w)?.toLowerCase() === a.toLowerCase(),
          ) ?? createUnknownExternalAddress(a),
      ),
    };
  }, [
    allWalletsAndSafes,
    decodedAutomationManagerTx.automationRequest,
    loading,
  ]);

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

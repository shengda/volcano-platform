/* eslint-disable no-console */
import hre from "hardhat";
import { ChainId } from "../src/types/ChainId";
import {
  getAutomationCancelledLogs,
  getAutomationCreatedLogsOnchain,
} from "../src";

async function main() {
  const chainId = ChainId.ofIntOrThrow(BigInt(hre.network.config.chainId ?? 1));

  // get all created automations
  const createdAutomations = await getAutomationCreatedLogsOnchain({
    chainId: Number(chainId),
    isOnchain: false, // offchain automations
  });
  const cancelledAutomations = await getAutomationCancelledLogs({
    chainId: Number(chainId),
  });
  const activeAutomations = createdAutomations.filter(
    (automation) =>
      !cancelledAutomations.some(
        (cancelled) => cancelled.taskId === automation.taskId,
      ),
  );
  console.log("activeAutomations", activeAutomations);
}

main();

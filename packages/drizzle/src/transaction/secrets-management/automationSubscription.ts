import { sendTransactionExecutionEmail } from "../../notification/email/sendTransactionExecutionEmail";
import { sendTransactionExecutionSlackMsg } from "../../notification/slack/sendTransactionExecutionSlackMsg";
import { NotifyingFor } from "../../notification/types";
// import { addSecretsToTaskId } from "./addSecretsToTaskId";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { getAlchemy, getContractAddress } from "@fountain/protocol-sdk";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import { AbiCoder, ethers } from "ethers";

const abiCoder = AbiCoder.defaultAbiCoder();

export const setupSubByChainId = (chainId: ChainId) => {
  const alchemy = requireNotNullish(getAlchemy(chainId));

  const automationManager = getContractAddress(chainId, "automationManager");

  // This filter could also be generated with the Contract or
  // Interface API. If address is not specified, any address
  // matches and if topics is not specified, any log matches
  // const automationCreateFilter = {
  //   address: automationManager,
  //   topics: [ethers.id("AutomationCreated(address,bytes32,bool,uint256)")],
  // };

  const automationExecuteFilter = {
    address: automationManager,
    topics: [ethers.id("AutomationExecuted(address,bytes32,uint256,uint256)")],
  };

  const intentActionManagerAddress = getContractAddress(
    chainId,
    "intentActionManager",
  );
  const intentActionManagerActionFilter = {
    address: intentActionManagerAddress,
    topics: [ethers.id("IntentActionComplete(address,bytes32)")],
  };

  // Turning this off because we shouldnt upload secrets to all created automations right now
  // alchemy.ws.on(automationCreateFilter, (result) => {
  //   LOG.info("AutomationCreated event", result.topics);
  //   const topics = result.topics;
  //   const safeAddress = abiCoder.decode(["address"], topics[1])[0];
  //   const taskId = abiCoder.decode(["bytes32"], topics[2])[0];
  //   const automationNonce = abiCoder.decode(["uint256"], result.data)[0];
  //   const isOnchainBytes = topics[3];
  //   const isOnchain = BigInt(isOnchainBytes);
  //   if (isOnchain) {
  //     return;
  //   }

  //   // add it first to this particular task, this is to make the "race condition" of the task
  //   // being created and ran before we give it secrets less likely to occur
  //   addSecretsToTaskId({
  //     chainId,
  //     taskId: TransactionHash.ofStringOrThrow(taskId),
  //     automationNonce,
  //     safeAddress,
  //     includeBESecrets: false, // since anybody can hit this by creating an Automation, we don't want to leak our secrets
  //     // so rely on checking that the automations hash is current one
  //   });
  // });

  const fireNotifs = async (
    result: { transactionHash: TransactionHash; topics: string[] },
    type: NotifyingFor,
  ) => {
    LOG.info("AutomationExecuted event", result.topics);
    const txHash = result.transactionHash;
    const topics = result.topics;
    if (topics.length < 3) {
      LOG.error("Invalid topics", topics);
      return;
    }
    const safeAddress = abiCoder.decode(["address"], topics[1]!)[0];

    const uniqueId = abiCoder.decode(["bytes32"], topics[2]!)[0]; // this could be taskId or safeIntentHash depending on the type

    try {
      await sendTransactionExecutionEmail({
        chainId,
        type,
        uniqueId: TransactionHash.ofStringOrThrow(uniqueId),
        txHash: TransactionHash.ofStringOrThrow(txHash),
        safeAddress: Address.ofStringOrThrow(safeAddress),
      });
    } catch (e) {
      LOG.error("Error sending transaction email notification", e);
    }
    try {
      await sendTransactionExecutionSlackMsg({
        chainId,
        type,
        uniqueId: TransactionHash.ofStringOrThrow(uniqueId),
        txHash: TransactionHash.ofStringOrThrow(txHash),
        safeAddress: Address.ofStringOrThrow(safeAddress),
      });
    } catch (e) {
      LOG.error("Error sending transaction slack notification", e);
    }
  };

  alchemy.ws.on(automationExecuteFilter, (result) =>
    fireNotifs(result, "automation"),
  );
  alchemy.ws.on(intentActionManagerActionFilter, (result) =>
    fireNotifs(result, "intentAction"),
  );
};

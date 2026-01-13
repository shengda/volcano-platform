import { StaticJsonRpcProvider } from "@ethersproject/providers";
import { generateLifiTransaction } from "./lifi-generator";
import { generateSimpleTransaction } from "./simple-generator";
import {
  Tx,
  LIFI_TRANSACTION_GENERATOR,
  SIMPLE_TRANSACTION_GENERATOR,
  ZERO_EX_TRANSACTION_GENERATOR,
  BATCH_TRANSACTION_GENERATOR,
  LP_REMOVER_TRANSACTION_GENERATOR,
  PERCENTAGE_ZERO_EX_TRANSACTION_GENERATOR,
  COLLATERAL_MANAGEMENT_TRANSACTION_GENERATOR,
  COLLATERAL_MANAGEMENT_REMOVE_POSITION_TRANSACTION_GENERATOR,
} from "./types";
import { generateZeroExTransaction } from "./zero-ex-generator";
import { generateBatchTransaction } from "./batch-generator";
import { ethers, JsonRpcProvider, Provider, AbiCoder, getBytes } from "ethers";
import { GelatoSecrets } from "../types";
import { AUTOMATION_MANAGER_ABI } from "../constants";
import { generateLpRemoverTransaction } from "./lp-remover-generator";
import { generatePercentageZeroExTransaction } from "./percentage-zero-ex-gen";
import {
  generateHealthFactorTransaction,
  removePositionForHealthFactor,
} from "./health-factor";

export const generateTransaction = async ({
  automationManagerAddress,
  transactionGenerator,
  safeAddress,
  transactionArgs,
  provider,
  chainId,
  secrets,
  taskId,
}: {
  automationManagerAddress: string;
  transactionGenerator: string;
  transactionArgs: string;
  safeAddress: string;
  provider: StaticJsonRpcProvider | Provider;
  chainId: number;
  secrets?: GelatoSecrets;
  taskId?: string; // required for generating lp remover transaction
}): Promise<Tx> => {
  switch (transactionGenerator) {
    case SIMPLE_TRANSACTION_GENERATOR:
      return await generateSimpleTransaction(transactionArgs);
    case BATCH_TRANSACTION_GENERATOR:
      return await generateBatchTransaction({
        automationManagerAddress,
        transactionArgs,
        safeAddress,
        provider,
        secrets,
        chainId,
      });
    case LP_REMOVER_TRANSACTION_GENERATOR:
      if (!taskId) {
        throw new Error("Task ID required for lp remover transaction");
      }
      return await generateLpRemoverTransaction({
        automationManagerAddress,
        taskId,
        safeAddress,
        transactionArgs,
        provider,
        secrets,
      });
    case LIFI_TRANSACTION_GENERATOR:
      return await generateLifiTransaction(transactionArgs, secrets);
    case ZERO_EX_TRANSACTION_GENERATOR:
      return await generateZeroExTransaction({
        transactionArgs,
        automationManagerAddress,
        provider,
        secrets,
      });
    case COLLATERAL_MANAGEMENT_TRANSACTION_GENERATOR:
      return await generateHealthFactorTransaction({
        transactionArgs,
        safeAddress,
        provider,
        chainId,
      });
    case COLLATERAL_MANAGEMENT_REMOVE_POSITION_TRANSACTION_GENERATOR:
      return await removePositionForHealthFactor({
        transactionArgs,
        safeAddress,
        provider,
        chainId,
      });
    case PERCENTAGE_ZERO_EX_TRANSACTION_GENERATOR:
      return await generatePercentageZeroExTransaction({
        transactionArgs,
        safeAddress,
        automationManagerAddress,
        provider,
        secrets,
      });
    default:
      throw new Error(`Unknown generator: ${transactionGenerator}`);
  }
};

export const prepCallData = async ({
  transactionGenerator,
  taskId,
  transactionArgs,
  safeAddress,
  automationNonce,
  automationHash,
  automationManagerAddress,
  provider,
  secrets,
  chainId,
}: {
  transactionGenerator: string;
  taskId: string | undefined;
  transactionArgs: string;
  safeAddress: string;
  automationNonce: number;
  automationHash: string;
  automationManagerAddress: string;
  provider: JsonRpcProvider;
  secrets?: GelatoSecrets;
  chainId: number;
}) => {
  const tx = await generateTransaction({
    automationManagerAddress,
    transactionGenerator,
    safeAddress,
    transactionArgs,
    taskId,
    provider,
    chainId,
    secrets,
  });

  const automationManager = new ethers.Contract(
    automationManagerAddress,
    AUTOMATION_MANAGER_ABI,
    provider as any,
  );

  const signature = await generateSignature({
    automationHash,
    transaction: tx,
    secrets,
  });

  return [
    {
      to: automationManagerAddress,
      data: automationManager.interface.encodeFunctionData(
        "executeOffchainAutomation",
        [
          safeAddress,
          automationNonce,
          automationHash,
          [tx.to, tx.data, tx.value, tx.operation],
          signature,
        ],
      ),
    },
  ];
};

const generateSignature = async ({
  automationHash,
  transaction,
  secrets,
}: {
  automationHash: string;
  transaction: Tx;
  secrets?: GelatoSecrets;
}) => {
  const message = ethers.keccak256(
    AbiCoder.defaultAbiCoder().encode(
      ["bytes32", "tuple(address, bytes, uint256, uint8)"],
      [
        automationHash,
        [
          transaction.to,
          transaction.data,
          transaction.value,
          transaction.operation,
        ],
      ],
    ),
  );

  const signer = await secrets?.get("AUTOMATION_SIGNER_KEY");
  if (!signer) throw new Error("Missing automation signer key");

  const wallet = new ethers.Wallet(signer);
  const sig = await wallet.signMessage(getBytes(message));
  const newVValue = (BigInt("0x" + sig.substring(130, 132)) + 4n).toString(16);

  return sig.substring(0, 130) + newVValue;
};

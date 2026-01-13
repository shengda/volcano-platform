/* eslint-disable no-console */
import { ethers } from "hardhat";
import {
  createSafeTx,
  getContractAddress,
  NATIVE_CURRENCY_ADDRESS,
  NULL_ADDRESS,
  setAdapter,
  setProvider,
  signSafeTransaction,
} from "../src";
import { Address } from "../src/types/Address";
import { OffchainResolverTree } from "../src/automations";
import { ChainId } from "../src/types/ChainId";
import { deploySafeWithAutomation } from "../test/utils/deploy";
import {
  AutomationManager__factory,
  Module,
  TriggerType,
} from "@fountain/solidity";
import { MaxUint256, parseEther } from "ethers";
import {
  GREATER_THAN,
  OPERAND,
  RESOLVER_NODE_ZERO_EX_PRICE_TAG,
  SEPOLIA_CHAIN_ID,
} from "@fountain/web3-functions/web3-functions/automation-manager/resolvers/types";
import { AUTOMATION_MANAGER_FUNCTION_HASH } from "../src/networks";

const defaultAbiCoder = ethers.AbiCoder.defaultAbiCoder();

async function main() {
  const network = await ethers.provider.getNetwork();
  const chainId = ChainId.ofIntOrThrow(network.chainId);
  const signers = await ethers.getSigners();
  const ownerKeys = signers.slice(0, 3);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const owners = ownerKeys.map((wallet: any) => wallet.address);
  const threshold = 1;
  const targetAddress = ownerKeys[1].address;
  setProvider(chainId, ethers.provider);
  setAdapter(chainId, ownerKeys[0]);

  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );
  const automationManager = AutomationManager__factory.connect(
    automationManagerAddress,
    ownerKeys[0],
  );
  const safeAccount = await deploySafeWithAutomation({
    chainId,
    owners,
    threshold,
    automationManagerAddress,
  });
  const safeAddress = Address.ofStringOrThrow(await safeAccount.getAddress());
  console.log("Automation manager: " + automationManagerAddress);
  console.log("Safe account: " + safeAddress);

  const fundTx = await ownerKeys[0].sendTransaction({
    to: safeAddress,
    value: parseEther("0.05"),
  });
  console.log(`Funded safe account: ${fundTx.hash}`);

  const automationNonce = await automationManager.automationNonces(safeAddress);
  console.log("Automation nonce: " + automationNonce);
  console.log("Target address: " + targetAddress);

  const zeroExGeneratorArgs = {
    chainId: SEPOLIA_CHAIN_ID,
    apiParams: {
      sellToken: NATIVE_CURRENCY_ADDRESS, // ETH
      buyToken: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238", // Test USDC
      sellAmount: "10000000000000000", // 0.01 ETH
    },
  };

  const nonce = BigInt(await safeAccount.getNonce());
  const resolverTree: OffchainResolverTree = [
    {
      logicType: OPERAND,
      operand: {
        resolver: RESOLVER_NODE_ZERO_EX_PRICE_TAG,
        resolverArgs: JSON.stringify({
          triggerPrice: "0",
          condition: GREATER_THAN,
          outputDecimals: 6,
          apiWrapperParams: {
            chainId: SEPOLIA_CHAIN_ID,
            apiParams: {
              sellToken: NATIVE_CURRENCY_ADDRESS, // ETH
              buyToken: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238", // Test USDC
              sellAmount: "10000000000000000", // 0.01 ETH
            },
          },
        }),
      },
      childrenIndexes: [],
    },
  ];
  const triggerArgs = defaultAbiCoder.encode(["bytes"], ["0x"]);
  const blockTriggerArgs = defaultAbiCoder.encode(
    ["uint8", "bytes"],
    [TriggerType.BLOCK, triggerArgs],
  );
  const moduleData = {
    modules: [Module.PROXY, Module.WEB3_FUNCTION, Module.TRIGGER],
    args: ["0x", "0x", blockTriggerArgs],
  };
  const taskData = automationManager.interface.encodeFunctionData(
    "createOffchainAutomation",
    [
      {
        offchainFunctionHash: AUTOMATION_MANAGER_FUNCTION_HASH,
        transactionGenerator: "zero_ex",
        transactionArgs: JSON.stringify(zeroExGeneratorArgs),
        resolverTreeArgs: JSON.stringify(resolverTree),
        moduleData,
        maxExecutions: 2n,
        deadline: MaxUint256,
        approvers: [],
        feeToken: NATIVE_CURRENCY_ADDRESS,
      },
    ],
  );
  const tx = await createSafeTx(chainId, safeAddress, {
    to: automationManagerAddress,
    value: "0",
    data: taskData,
    operation: 0,
    safeTxGas: "0",
    baseGas: "0",
    gasPrice: "0",
    gasToken: NULL_ADDRESS,
    refundReceiver: NULL_ADDRESS,
    nonce: Number(nonce),
  });

  const signedTx = await signSafeTransaction({
    chainId,
    safeAddress,
    tx: tx.safeTx,
    ethers,
    signers: [ownerKeys[0]],
  });
  const executedTx = await safeAccount.executeTransaction(signedTx, {
    gasLimit: 10000000,
  });
  console.log(`Automation started: ${executedTx.hash}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

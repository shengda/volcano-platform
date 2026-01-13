/* eslint-disable no-console */
import { ethers } from "hardhat";
import {
  NATIVE_CURRENCY_ADDRESS,
  Transfer,
  getContractAddress,
  setAdapter,
  setContractAddress,
  setProvider,
  signSafeTransaction,
} from "../src";
import { Address } from "../src/types/Address";
import {
  BalanceResolver,
  BalanceResolverNode,
  BlockTrigger,
  TRIGGER_TYPE_BLOCK,
  createAutomatedTransferTx,
} from "../src/automations";
import { ChainId } from "../src/types/ChainId";
import { deploySafeWithAutomation } from "../test/utils/deploy";
import { AutomationManager__factory } from "@fountain/solidity";
import { parseEther } from "ethers";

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
  const balanceTriggerResolverAddress = getContractAddress(
    chainId,
    "balanceTriggerResolver",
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
  setContractAddress(chainId, "automationManager", automationManagerAddress);
  setContractAddress(
    chainId,
    "balanceTriggerResolver",
    balanceTriggerResolverAddress,
  );

  const automationNonce = await automationManager.automationNonces(safeAddress);
  console.log("Automation nonce: " + automationNonce);
  console.log("Target address: " + targetAddress);

  const fundTx = await ownerKeys[0].sendTransaction({
    to: safeAddress,
    value: parseEther("0.01"),
  });
  console.log(`Funded safe account: ${fundTx.hash}`);
  const transfer: Transfer = {
    toAddress: Address.ofStringOrThrow(targetAddress),
    tokenAddress: NATIVE_CURRENCY_ADDRESS,
    amount: 100000n,
  };
  const trigger: BlockTrigger = {
    type: TRIGGER_TYPE_BLOCK,
  };
  const nonce = BigInt(await safeAccount.getNonce());
  const balanceResolver: BalanceResolver = {
    target: safeAddress,
    token: NATIVE_CURRENCY_ADDRESS,
    threshold: 1000000n,
    condition: "GreaterThan",
  };
  const balanceResolverNode: BalanceResolverNode = {
    type: "balance_resolver_node",
    resolvers: [balanceResolver],
  };
  const tx = await createAutomatedTransferTx({
    chainId,
    safeAddress: Address.ofStringOrThrow(safeAddress),
    nonce,
    transfer,
    resolverNodes: [balanceResolverNode],
    singleExec: true,
    trigger,
    approvers: [],
    feeToken: NATIVE_CURRENCY_ADDRESS,
  });

  const signedTx = await signSafeTransaction({
    chainId,
    safeAddress,
    tx: tx.safeTx,
    ethers,
    signers: [ownerKeys[0]],
  });
  const executedTx = await safeAccount.executeTransaction(signedTx);
  console.log(`Automation started: ${executedTx.hash}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

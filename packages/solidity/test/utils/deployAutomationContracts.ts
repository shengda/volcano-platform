import { Provider, Signer } from "ethers";
import {
  IAutomate,
  AutomationManager,
  BalanceTriggerResolver,
  GnosisSafe,
  GnosisSafe__factory,
  GasPriceTriggerResolver,
  PriceTriggerResolver,
} from "../../typechain-types";
import { ethers } from "hardhat";
import hre from "hardhat";
import { setAddressBalance } from "./balances";
import { deploySafeFactoryAndSingleton } from "./deploy";
import { assert } from "chai";
import { NULL_ADDRESS } from "../../constants";

export type AutomationContractsContext = {
  automationManager: AutomationManager;
  balanceTriggerResolver: BalanceTriggerResolver;
  gasPriceTriggerResolver: GasPriceTriggerResolver;
  priceTriggerResolver: PriceTriggerResolver;
  safeAccount: GnosisSafe;
  automate: IAutomate;
  signers: Signer[];
  ownerKeys: Signer[];
  executor: Signer;
  provider: Provider;
};

const AUTOMATE_ADDRESS = "0x2A6C106ae13B558BB9E2Ec64Bd2f1f7BEFF3A5E0";
const threshold = 1;

export async function deployAndSetupAutomationContracts(): Promise<AutomationContractsContext> {
  const signers = await ethers.getSigners();
  const ownerKeys = signers.slice(0, 3);
  const owners = ownerKeys.map((wallet: any) => wallet.address);

  const automationManager = await ethers
    .getContractFactory("AutomationManager")
    .then((contractFactory) =>
      contractFactory.deploy(
        AUTOMATE_ADDRESS,
        process.env.AUTOMATION_MANAGER_SECRETS_SIGNER ||
          "0x53c50ba3De44A7030D8071c89ebe174f87ff6997",
        process.env.AUTOMATION_MANAGER_AUTOMATION_SIGNER ||
          "0x53c50ba3De44A7030D8071c89ebe174f87ff6997",
        process.env.AUTOMATION_MANAGER_OWNER ||
          "0x53c50ba3De44A7030D8071c89ebe174f87ff6997",
      ),
    );

  const automationManagerAddress = await automationManager.getAddress();

  const automate = await ethers.getContractAt("IAutomate", AUTOMATE_ADDRESS);
  const gelatoAddress = await automate.gelato();

  await hre.network.provider.request({
    method: "hardhat_impersonateAccount",
    params: [gelatoAddress],
  });
  const executor = await ethers.provider.getSigner(gelatoAddress);
  await setAddressBalance(gelatoAddress, "10");

  const balanceTriggerResolver = await ethers
    .getContractFactory("BalanceTriggerResolver")
    .then((contractFactory) => contractFactory.deploy());

  const gasPriceTriggerResolver = await ethers
    .getContractFactory("GasPriceTriggerResolver")
    .then((contractFactory) => contractFactory.deploy());

  const priceTriggerResolver = await ethers
    .getContractFactory("PriceTriggerResolver")
    .then((contractFactory) => contractFactory.deploy());

  const { safeSingleton, safeProxyFactory } =
    await deploySafeFactoryAndSingleton();

  const enableTxData = automationManager.interface.encodeFunctionData("enable");
  const setupTxData = safeSingleton.interface.encodeFunctionData("setup", [
    owners,
    threshold,
    automationManagerAddress,
    enableTxData,
    NULL_ADDRESS,
    NULL_ADDRESS,
    0,
    NULL_ADDRESS,
  ]);
  const singletonAddress = await safeSingleton.getAddress();
  const safeProxyTx = await safeProxyFactory.createProxyWithNonce(
    singletonAddress,
    setupTxData,
    "123",
  );

  const receipt = await safeProxyTx.wait();
  const safeAddress = receipt?.logs[0]?.address!;
  const safeAccount = GnosisSafe__factory.connect(safeAddress, ownerKeys[0]);
  await setAddressBalance(safeAddress, "1");

  await hre.network.provider.request({
    method: "hardhat_impersonateAccount",
    params: [safeAddress],
  });

  assert(
    await safeAccount.isModuleEnabled(automationManagerAddress),
    "Fountain Module is not enabled",
  );
  return {
    automationManager,
    balanceTriggerResolver,
    gasPriceTriggerResolver,
    priceTriggerResolver,
    safeAccount,
    automate,
    signers,
    ownerKeys,
    executor,
    provider: hre.ethers.provider,
  };
}

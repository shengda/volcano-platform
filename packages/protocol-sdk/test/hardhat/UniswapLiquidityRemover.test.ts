import { assert, expect } from "chai";
import hre from "hardhat";
import { Address } from "../../src/types/Address";
import { upgrades, ethers } from "hardhat";

import { parseEther, parseUnits } from "ethers";

import { StaticIntentSafeIntent } from "../../src/transactions";
import { SafeTransaction } from "@gnosis.pm/safe-contracts";
import {
  IntentActionManager__factory,
  TestERC20ChangeDecimal,
  execSafeTx,
  GnosisSafe__factory,
  signAndExecSafeTransaction,
  UniswapLiquidityRemover__factory,
} from "@fountain/solidity";

import {
  getContractAddress,
  getCreateOffchainAutomationArgs,
  NATIVE_CURRENCY_ADDRESS,
  OffchainAutomationRequest,
  setContractAddress,
  signSafeIntent,
} from "../../src";
import {
  LP_REMOVER_TRANSACTION_GENERATOR,
  LpRemover,
} from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/types";
import { ChainId } from "../../src/types/ChainId";
import { setupLiquidityPool } from "../utils/deploy";

const abiCoder = new ethers.AbiCoder();
const AUTOMATE_ADDRESS = "0x2A6C106ae13B558BB9E2Ec64Bd2f1f7BEFF3A5E0";

async function deployAndSetupAutomationContracts() {
  const signers = await ethers.getSigners();
  const ownerKeys = signers.slice(0, 3);
  const owners = ownerKeys.map((wallet) => wallet.address);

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

  const safeSingleton = await ethers
    .getContractFactory("GnosisSafe")
    .then((contractFactory) => contractFactory.deploy());

  const safeProxyFactory = await ethers
    .getContractFactory("GnosisSafeProxyFactory")
    .then((contractFactory) => contractFactory.deploy());

  const enableTxData = automationManager.interface.encodeFunctionData("enable");
  const setupTxData = safeSingleton.interface.encodeFunctionData("setup", [
    owners,
    1,
    automationManagerAddress,
    enableTxData,
    Address.ZERO,
    Address.ZERO,
    0,
    Address.ZERO,
  ]);
  const singletonAddress = await safeSingleton.getAddress();
  const safeProxyTx = await safeProxyFactory.createProxyWithNonce(
    singletonAddress,
    setupTxData,
    "123",
  );

  const receipt = await safeProxyTx.wait();
  const safeAddress = receipt.logs[0].address;
  const safeAccount = GnosisSafe__factory.connect(safeAddress, ownerKeys[0]);

  await hre.network.provider.request({
    method: "hardhat_impersonateAccount",
    params: [safeAddress],
  });

  assert(
    await safeAccount.isModuleEnabled(automationManagerAddress),
    "Fountain Module is not enabled",
  );

  return { safeAccount, automationManager, ownerKeys };
}

const compileRemovePositionTask = async ({
  safeAddress,
  tokenToSell,
  tokenToBuy,
}: {
  safeAddress: Address;
  tokenToSell: Address;
  tokenToBuy: Address;
}): Promise<StaticIntentSafeIntent> => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chainId = hre.network.config.chainId! as any;

  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );

  const removeTaskFromSwap: LpRemover = {
    swapArgs: {
      chainId,
      apiParams: {
        sellToken: tokenToSell,
        buyToken: tokenToBuy,
        sellAmount: undefined,
        slippagePercentage: "0.05",
      },
    },
    fromBlock: 0,
  };
  const swapTaskThroughRemove = {
    generator: LP_REMOVER_TRANSACTION_GENERATOR,
    transactionArgs: JSON.stringify(removeTaskFromSwap),
  };

  // TODO validate that this is the right format
  const automationRequest: OffchainAutomationRequest = {
    offchainFunctionHash: "QmcjPvvuG8bZwMSKixBZgHJbXsiNtYxWw7RGW1oHENRVnH",
    transactionGenerator: swapTaskThroughRemove.generator,
    transactionArgs: swapTaskThroughRemove.transactionArgs,
    resolverTreeArgs: [],
    moduleData: {
      modules: ["Proxy", "Web3Function", "Trigger"],
      args: [
        "0x",
        "0x",
        "0x000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000040000000000000000000000000000000000000000000000000000001923b550a1a000000000000000000000000000000000000000000000000000000000000ea60",
      ],
    },
    approvers: [],
    feeToken: Address.ofStringOrThrow(
      "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE",
    ),
    maxExecutions: 1n,
    deadline: 11579208923731619542357098500868790785326998466564056403n,
  };
  const formattedAutomationRequest =
    getCreateOffchainAutomationArgs(automationRequest);

  const uniswapLiquidityRemoverInterface =
    UniswapLiquidityRemover__factory.createInterface();
  const data = uniswapLiquidityRemoverInterface.encodeFunctionData(
    "immediateRemovalThenOffchainAutomation",
    [
      abiCoder.encode(
        ["address", "address", "address", "uint16"],
        [
          tokenToSell,
          tokenToBuy,
          getContractAddress(chainId, "uniswapV2Router"),
          10000,
        ],
      ),
      automationManagerAddress,
      formattedAutomationRequest,
    ],
  );
  const to = getContractAddress(chainId, "uniswapLiquidityRemover");

  return {
    to,
    value: "0",
    data,
    operation: 1,
    safe: safeAddress,
    nonce: ethers.keccak256(ethers.toUtf8Bytes("8")),
    deadline: BigInt(Math.floor((new Date().getTime() * 2) / 1000)).toString(),
    maxExecutions: "1",
  };
};

describe("UniswapLiquidityRemover", function () {
  it("UniswapLiquidityRemover low level call", async () => {
    const context = await deployAndSetupAutomationContracts();
    const { safeAccount, automationManager, ownerKeys } = context;
    const ownerZero = await ownerKeys[0].getAddress();

    const safeAddress = await safeAccount.getAddress();
    await ethers.provider.send("hardhat_setBalance", [
      safeAddress,
      "0x" + parseEther("10").toString(16),
    ]);

    const automationManagerAddress = await automationManager.getAddress();
    const chainId = ChainId.ofIntOrThrow(BigInt(hre.network.config.chainId!));
    setContractAddress(
      chainId,
      "automationManager",
      Address.ofStringOrThrow(automationManagerAddress),
    );

    const [coinOwner] = await ethers.getSigners();
    const safeOwner = ownerKeys[0];

    // Set up our liquidity pool
    const { mockUSDC, mockUSDT, uniswapV2Router } =
      await setupLiquidityPool(coinOwner);
    setContractAddress(
      chainId,
      "uniswapV2Router",
      Address.ofStringOrThrow(uniswapV2Router.target.toString()),
    );

    // owner can transfer some USDC and USDT to our safe
    const safeBalanceAmount = parseUnits("40000", 6);
    await mockUSDC.connect(coinOwner).transfer(safeAddress, safeBalanceAmount);
    await mockUSDT.connect(coinOwner).transfer(safeAddress, safeBalanceAmount);

    // approve so we can add liquidity
    const safeLiquidityProvisionAmount = parseUnits("20000", 6); // half of the amount they own
    const approveTransfer = async (
      token: TestERC20ChangeDecimal,
      provisionAmount: bigint,
    ) => {
      await hre.network.provider.request({
        method: "hardhat_impersonateAccount",
        params: [safeAddress],
      });

      expect(
        await execSafeTx(
          safeAccount,
          [safeOwner],
          token.target.toString(),
          0,
          token.interface.encodeFunctionData("approve", [
            uniswapV2Router.target,
            provisionAmount,
          ]),
        ),
      ).to.not.be.reverted;
    };

    await approveTransfer(mockUSDT, safeLiquidityProvisionAmount);
    await approveTransfer(mockUSDC, safeLiquidityProvisionAmount);

    // then use those approvals to add liquidity to the pool (on the safes behalf)
    expect(
      await execSafeTx(
        safeAccount,
        [safeOwner],
        uniswapV2Router.target.toString(),
        0,
        uniswapV2Router.interface.encodeFunctionData("addLiquidity", [
          mockUSDC.target, // tokenA
          mockUSDT.target, // tokenB
          safeLiquidityProvisionAmount, // amountADesired
          safeLiquidityProvisionAmount, // amountBDesired
          0, // amountAMin
          0, // amountBMin
          safeAddress, // to
          new Date().getTime() + 1000, // deadline
        ]),
      ),
    ).to.not.be.reverted;

    let nonce = Number(await safeAccount.nonce());

    // ensure we've enabled the module
    const contractFactory = await ethers.getContractFactory(
      "IntentActionManager",
    );
    const { deployProxy } = upgrades;
    const intentActionManagerContract = (await deployProxy(
      contractFactory,
      [ownerZero],
      {
        initializer: "initialize",
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    )) as unknown as any;
    await intentActionManagerContract.waitForDeployment();
    const implAddress = await upgrades.erc1967.getImplementationAddress(
      intentActionManagerContract.target.toString(),
    );

    setContractAddress(
      chainId,
      "intentActionManager",
      Address.ofStringOrThrow(intentActionManagerContract.target.toString()),
    );

    await ethers.provider.send("hardhat_setBalance", [
      safeAddress,
      "0x" + parseEther("100").toString(16),
    ]);
    const enableTxData =
      IntentActionManager__factory.createInterface().encodeFunctionData(
        "enable",
        [intentActionManagerContract.target],
      );
    const enableModule: SafeTransaction = {
      to: implAddress,
      data: enableTxData,
      operation: 1,
      value: "0",
      safeTxGas: 10_000_000,
      baseGas: 1,
      gasPrice: 1,
      gasToken: NATIVE_CURRENCY_ADDRESS,
      refundReceiver: safeAddress,
      nonce,
    };

    await signAndExecSafeTransaction(safeAccount, ownerKeys, enableModule);
    nonce += 1;

    // ensure we start with a clean slate

    const automationAtNonceForSafe = await automationManager.automations(
      safeAddress,
      0,
    );

    expect(
      automationAtNonceForSafe[automationAtNonceForSafe.length - 1],
    ).to.equal(
      // because solidity starts with everything 0
      "0x0000000000000000000000000000000000000000000000000000000000000000",
    );

    // GREAT, so now we have liquidity in the curve pool
    const uniswapLiquidityRemover = await ethers
      .getContractFactory("UniswapLiquidityRemover")
      .then(async (contractFactory) => {
        return await contractFactory.deploy();
      });
    setContractAddress(
      chainId,
      "uniswapLiquidityRemover",
      Address.ofStringOrThrow(uniswapLiquidityRemover.target.toString()),
    );

    const userAction = await compileRemovePositionTask({
      safeAddress: Address.ofStringOrThrow(safeAddress),
      tokenToSell: Address.ofStringOrThrow(mockUSDC.target.toString()),
      tokenToBuy: Address.ofStringOrThrow(mockUSDT.target.toString()),
    });

    const ownerSig = await signSafeIntent({
      chainId,
      signer: ownerKeys[0],
      safeIntent: userAction,
    });

    const intentActionManagerInterface = new ethers.Interface([
      {
        inputs: [
          {
            internalType: "tuple",
            name: "safeIntent",
            components: [
              { internalType: "address", name: "to", type: "address" },
              { internalType: "uint256", name: "value", type: "uint256" },
              { internalType: "bytes", name: "data", type: "bytes" },
              { internalType: "uint8", name: "operation", type: "uint8" },
              { internalType: "address", name: "safe", type: "address" },
              { internalType: "bytes32", name: "nonce", type: "bytes32" },
              { internalType: "uint256", name: "deadline", type: "uint256" },
              { internalType: "uint16", name: "maxExecutions", type: "uint16" },
            ],
            type: "tuple",
          },
          { internalType: "bytes", name: "ownerSignatures", type: "bytes" },
        ],
        name: "trigger",
        stateMutability: "nonpayable",
        type: "function",
      },
    ]);

    const preparedData = intentActionManagerInterface.encodeFunctionData(
      "trigger",
      [userAction, ownerSig],
    );

    await expect(
      ownerKeys[0].sendTransaction({
        to: intentActionManagerContract.target,
        data: preparedData,
      }),
    ).to.emit(intentActionManagerContract, "IntentActionComplete");

    const createdAutomation = await automationManager.automations(
      safeAddress,
      0,
    );

    expect(createdAutomation[createdAutomation.length - 1]).to.not.equal(
      // because solidity starts with everything 0
      "0x0000000000000000000000000000000000000000000000000000000000000000",
    );

    const topics = [ethers.id("CalculatedSellAmount(bytes32,uint256,address)")];

    const logs = await ethers.provider.getLogs({
      address: safeAddress,
      topics,
      fromBlock: 0,
    });

    const sellAmountPerStep = abiCoder.decode(
      ["uint256"],
      logs[0].topics[2],
    )[0];

    expect(sellAmountPerStep).to.be.gt(0);
  });
});

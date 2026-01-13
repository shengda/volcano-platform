import { expect } from "chai";
import hre from "hardhat";

import { ethers } from "hardhat";
import { prepareOwnerSig } from "../automations/IntentActionManager.test";
import { deployAndSetupAutomationContracts } from "../utils/deployAutomationContracts";
import { setupLiquidityPool } from "../utils/automationUtils";
import { parseEther, parseUnits } from "ethers";
import { execSafeTx, signAndExecSafeTransaction } from "../utils";

import {
  IntentActionManager,
  IntentActionManager__factory,
  TestERC20ChangeDecimal,
} from "../../typechain-types";
import { NATIVE_CURRENCY_ADDRESS } from "../../constants";
import { SafeTransaction } from "@gnosis.pm/safe-contracts";
import { encodeTimeArgs, Module, TriggerType } from "../utils/gelatoUtils";

const abiCoder = new ethers.AbiCoder();

describe("UniswapLiquidityRemover", function () {
  it("UniswapLiquidityRemover simple run", async () => {
    const context = await deployAndSetupAutomationContracts();
    const { safeAccount, automationManager, ownerKeys } = context;
    const ownerZero = await ownerKeys[0].getAddress();

    const safeAddress = await safeAccount.getAddress();
    await ethers.provider.send("hardhat_setBalance", [
      safeAddress,
      "0x" + parseEther("10").toString(16),
    ]);

    const automationManagerAddress = await automationManager.getAddress();

    const [coinOwner] = await ethers.getSigners();
    const safeOwner = ownerKeys[0];

    // Set up our liquidity pool
    const {
      mockUSDC,
      mockUSDT,
      uniswapV2PriceOracle,
      uniswapV2Pair,
      uniswapV2Router,
    } = await setupLiquidityPool(coinOwner);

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
    const intentActionManagerContract = await ethers.getContractFactory(
      "IntentActionManager",
    );
    const intentActionManager = await intentActionManagerContract.deploy();
    await intentActionManager.initialize(ownerZero);
    const intentActionManagerAddress = intentActionManager.target.toString();

    await ethers.provider.send("hardhat_setBalance", [
      safeAddress,
      "0x" + parseEther("100").toString(16),
    ]);
    const enableModule: SafeTransaction = {
      to: intentActionManagerAddress,
      data: IntentActionManager__factory.createInterface().encodeFunctionData(
        "enable",
        [intentActionManagerAddress],
      ),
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

    const triggerArgs = encodeTimeArgs(0, 60000);
    const timeTriggerArgs = abiCoder.encode(
      ["uint8", "bytes"],
      [TriggerType.TIME, triggerArgs],
    );

    const data = uniswapLiquidityRemover.interface.encodeFunctionData(
      "immediateRemovalThenOffchainAutomation",
      [
        abiCoder.encode(
          ["address", "address", "address", "uint16"],
          [
            mockUSDC.target,
            mockUSDT.target,
            uniswapV2Router.target.toString(),
            10000,
          ],
        ),
        automationManagerAddress,
        {
          offchainFunctionHash:
            "QmcjPvvuG8bZwMSKixBZgHJbXsiNtYxWw7RGW1oHENRVnH",
          transactionGenerator: "lifi",
          transactionArgs: "",
          resolverTreeArgs: "",
          moduleData: {
            modules: [Module.PROXY, Module.WEB3_FUNCTION, Module.TRIGGER],
            args: ["0x", "0x", timeTriggerArgs],
          },
          maxExecutions: "2",
          deadline: "11579208923731619542357098500868790785326998466564056403",
          approvers: [],
          feeToken: NATIVE_CURRENCY_ADDRESS,
        },
      ],
    );

    // prepare and sign the intent
    const userAction = {
      to: uniswapLiquidityRemover.target.toString(),
      value: "0",
      data: data,
      operation: 1,
      safe: safeAddress,
      nonce: ethers.keccak256(ethers.toUtf8Bytes("8")),
      deadline: Math.floor((new Date().getTime() + 10000000) / 1000),
      maxExecutions: 1n,
    };

    const [userActionHash, ownerSig] = await prepareOwnerSig(
      intentActionManager,
      ownerKeys[0],
      userAction,
    );

    await expect(
      await intentActionManager
        .connect(ownerKeys[0])
        .trigger(userAction, ownerSig),
    )
      .to.emit(intentActionManager, "IntentActionComplete")
      .withArgs(safeAddress, userActionHash);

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

    const sellAmountPerStep = abiCoder.decode(["uint256"], logs[0].topics[2]);
    expect(sellAmountPerStep[0]).to.be.gt(0);

    await expect(
      intentActionManager.connect(ownerKeys[0]).trigger(userAction, ownerSig),
    ).to.be.revertedWithCustomError(
      intentActionManager,
      "ActionAlreadyCompleted",
    );
  });
});

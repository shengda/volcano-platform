import { expect } from "chai";
import hre from "hardhat";

import { ethers } from "hardhat";
import { deployAndSetupAutomationContracts } from "../utils/deployAutomationContracts";
import { createAutomation, setupLiquidityPool } from "../utils/automationUtils";
import { MaxUint256, parseEther, parseUnits } from "ethers";
import { execSafeTx } from "../utils";
import { Condition, encodeResolverArgs, Module } from "../utils/gelatoUtils";
import { NATIVE_CURRENCY_ADDRESS } from "../../constants";
import { setAddressBalance } from "../utils/balances";

describe("SplitterLibra", function () {
  const setupSplitterFlow = async () => {
    const context = await deployAndSetupAutomationContracts();
    const { safeAccount, automationManager } = context;
    const automationManagerAddress = automationManager.target;

    const safeAddress = await safeAccount.getAddress();
    await ethers.provider.send("hardhat_setBalance", [
      safeAddress,
      "0x" + parseEther("10").toString(16),
    ]);

    const [owner] = await ethers.getSigners();

    // Set up our liquidity pool
    const {
      mockUSDC,
      mockUSDT: mockXAI, // lazily call it XAI
      uniswapV2Router,
    } = await setupLiquidityPool(owner);

    const splitterContract = await ethers
      .getContractFactory("SplitterLibra")
      .then((f) => f.deploy(uniswapV2Router.target));

    const simpleReceivers = [0, 1].map(() => ethers.Wallet.createRandom());
    const complexReceivers = [0, 1].map(() => ethers.Wallet.createRandom());

    const safeBalanceAmount = parseUnits("40000", 6);
    console.log("Safe address before is", safeAddress);
    console.log("automationManagerAddress before is", automationManagerAddress);
    await mockXAI.connect(owner).transfer(safeAddress, safeBalanceAmount);
    return {
      context,
      mockXAI,
      mockUSDC,
      splitterContract,
      simpleReceivers,
      complexReceivers,
      owner,
    };
  };

  it("Simple execution test", async () => {
    const {
      context,
      mockXAI,
      mockUSDC,
      splitterContract,
      simpleReceivers,
      complexReceivers,
      owner,
    } = await setupSplitterFlow();

    const { safeAccount } = context;

    const promise = execSafeTx(
      safeAccount,
      [owner],
      splitterContract.target.toString(),
      0,
      splitterContract.interface.encodeFunctionData("split", [
        simpleReceivers.map((r) => r.address),
        complexReceivers.map((r) => r.address),
        mockXAI.target,
        mockUSDC.target,
      ]),
      1,
    );
    await (await promise).wait(1);

    for (const receiver of simpleReceivers) {
      expect(await mockUSDC.balanceOf(receiver.address)).to.equal(0);
      expect(await mockXAI.balanceOf(receiver.address)).to.be.greaterThan(0);
    }
    for (const receiver of complexReceivers) {
      expect(await mockUSDC.balanceOf(receiver.address)).to.be.greaterThan(0);
      expect(await mockXAI.balanceOf(receiver.address)).to.equal(0);
    }
  });

  it("automation set up", async () => {
    const {
      context,
      mockXAI,
      mockUSDC,
      splitterContract,
      simpleReceivers,
      complexReceivers,
    } = await setupSplitterFlow();

    const { automate, automationManager, safeAccount, executor } = context;

    const safeAddress = safeAccount.target.toString();
    const automationManagerAddress = automationManager.target.toString();

    const splitterTxData = await splitterContract.interface.encodeFunctionData(
      "split",
      [
        simpleReceivers.map((r) => r.address),
        complexReceivers.map((r) => r.address),
        mockXAI.target,
        mockUSDC.target,
      ],
    );

    const splitterTx = {
      to: splitterContract.target.toString(),
      data: splitterTxData,
      value: 0n,
      operation: 1, // TODO will this be what we have
    };

    const { tx, automationNonce, triggerResolverTree } = await createAutomation(
      context,
      splitterTx,
      NATIVE_CURRENCY_ADDRESS,
      NATIVE_CURRENCY_ADDRESS,
      1n,
      MaxUint256,
      [],
      Condition.GreaterThan,
    );
    expect(tx).to.not.be.reverted;

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, splitterTx, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // set it to over 1.5
    await setAddressBalance(safeAddress, "1.51");

    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      splitterTx,
      triggerResolverTree,
    );

    expect(canExec).to.be.true;

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });
    const fee = ethers.parseEther("0.1");

    // give it just enough eth for the fee
    await setAddressBalance(safeAddress, "0.11");

    // then it shouldn't revert
    await expect(
      automate
        .connect(executor)
        .exec(
          automationManagerAddress,
          automationManagerAddress,
          execData,
          moduleData,
          fee,
          NATIVE_CURRENCY_ADDRESS,
          true,
          {
            gasLimit: 10_000_000,
          },
        ),
    ).to.not.be.reverted;
    for (const receiver of simpleReceivers) {
      expect(await mockUSDC.balanceOf(receiver.address)).to.equal(0);
      expect(await mockXAI.balanceOf(receiver.address)).to.be.greaterThan(0);
    }
    for (const receiver of complexReceivers) {
      expect(await mockUSDC.balanceOf(receiver.address)).to.be.greaterThan(0);
      expect(await mockXAI.balanceOf(receiver.address)).to.equal(0);
    }
  });
});

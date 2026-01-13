import { expect } from "chai";
import { provideLiquidityToStableSwap } from "../utils/addLiquidityToCurve";
import { ethers } from "hardhat";
import { deployAndSetupAutomationContracts } from "../utils/deployAutomationContracts";
import {
  AbiCoder,
  parseEther,
  NonceManager,
  Interface,
  parseUnits,
} from "ethers";
import { signAndExecSafeTransaction } from "../utils";
import {
  IStableSwap__factory,
  ERC20__factory,
  IStableSwap,
  ERC20,
} from "../../typechain-types";
import { NATIVE_CURRENCY_ADDRESS } from "../../constants";
import { SafeTransaction } from "@gnosis.pm/safe-contracts";
import { randomAddress, randomBytes32 } from "../utils/random";
import { encodeTimeArgs, Module, TriggerType } from "../utils/gelatoUtils";
import { IntentActionManager__factory } from "../../typechain-types/factories/contracts/automations";
import { prepareOwnerSig } from "../automations/IntentActionManager.test";
import { IntentActionManager } from "../../typechain-types/contracts/automations";

const STABLE_SWAP_POOL_ADDRESS = "0x5f6c431ac417f0f430b84a666a563fabe681da94";

const STABLE_SWAP_ABI = [
  "function calc_token_amount(uint256[] memory _amounts, bool _is_deposit) external view returns (uint256)",
  "function remove_liquidity_one_coin(uint256 _token_amount,int128 i,uint256 _min_amount) external returns (uint256)",
];

const abiCoder = AbiCoder.defaultAbiCoder();
let SNAPSHOT_ID: string;

describe("CurveLiquidityRemover", function () {
  let nonce!: number;
  let stableSwap: IStableSwap;
  let tokenAAddy: `0x${string}`;
  let tokenBAddy: `0x${string}`;
  let tokenA: ERC20;
  let tokenB: ERC20;
  before(async () => {
    SNAPSHOT_ID = await ethers.provider.send("evm_snapshot");
    stableSwap = IStableSwap__factory.connect(
      STABLE_SWAP_POOL_ADDRESS,
      ethers.provider,
    );
    tokenAAddy = (await stableSwap.coins(0)) as `0x${string}`;
    tokenBAddy = (await stableSwap.coins(1)) as `0x${string}`;
    tokenA = await ERC20__factory.connect(tokenAAddy, ethers.provider);
    tokenB = await ERC20__factory.connect(tokenBAddy, ethers.provider);
  });
  beforeEach(() => {
    nonce = 0;
  });
  afterEach(async () => {
    await ethers.provider.send("evm_revert", [SNAPSHOT_ID]);
  });
  it("ensure immediateRemoval with 100% removes all", async () => {
    const context = await deployAndSetupAutomationContracts();
    const { safeAccount, ownerKeys } = context;

    const safeAddress = await safeAccount.getAddress();
    await ethers.provider.send("hardhat_setBalance", [
      safeAddress,
      "0x" + parseEther("100").toString(16),
    ]);

    nonce = await provideLiquidityToStableSwap({
      nonce,
      tokenAAddy,
      tokenBAddy,
      tokenA,
      tokenB,
      ownerKeys,
      stableSwap,
      safeAddress,
      safeAccount,
    });

    const liquidity = await stableSwap.balanceOf(safeAddress);
    console.log("LIQUIDITY", liquidity.toString());
    const iface = new Interface(STABLE_SWAP_ABI);
    const targetTokenBBalance = parseUnits("3", 6);
    const calcTokenAmountData = iface.encodeFunctionData("calc_token_amount", [
      [0, targetTokenBBalance],
      true, // if we deposit this amount
    ]);
    const calcedToken = await ethers.provider.call({
      to: STABLE_SWAP_POOL_ADDRESS,
      data: calcTokenAmountData,
    });
    const expectedAmountOfLp = abiCoder.decode(["uint256"], calcedToken)[0];
    console.log("expectedAmountOfLp", expectedAmountOfLp.toString());

    console.log("tokenBBalance", await tokenB.balanceOf(safeAddress));

    const data = iface.encodeFunctionData("remove_liquidity_one_coin", [
      expectedAmountOfLp.toString(),
      1,
      0,
    ]);

    // const liquidity = await stableSwap.balanceOf(safeAddress);
    // expect(liquidity).to.be.gt(0);
    // // GREAT, so now we have liquidity in the curve pool
    // const curveLiquidityRemover = await ethers
    //   .getContractFactory("CurveLiquidityRemover")
    //   .then(async (contractFactory) => {
    //     return await contractFactory.deploy();
    //   });
    // const data = curveLiquidityRemover.interface.encodeFunctionData(
    //   "immediateRemoval",
    //   [STABLE_SWAP_POOL_ADDRESS, 10000, [1, 1]], // 10000 basis points = 100%
    // );

    const tx: SafeTransaction = {
      to: STABLE_SWAP_POOL_ADDRESS,
      value: "0",
      data,
      operation: 0,
      safeTxGas: 10_000_000,
      baseGas: 1,
      gasPrice: 1,
      gasToken: NATIVE_CURRENCY_ADDRESS,
      refundReceiver: safeAddress,
      nonce,
    };
    nonce += 1;
    await (
      await signAndExecSafeTransaction(safeAccount, ownerKeys, tx)
    ).wait(1);
    console.log("FINAL BALANCE", await tokenB.balanceOf(safeAddress));
  });

  it("ensure immediateRemovalThenOffchainAutomation removes all and successfully starts automation", async () => {
    const context = await deployAndSetupAutomationContracts();
    const { safeAccount, automationManager, ownerKeys } = context;

    const safeAddress = await safeAccount.getAddress();
    await ethers.provider.send("hardhat_setBalance", [
      safeAddress,
      "0x" + parseEther("100").toString(16),
    ]);

    const automationManagerAddress = await automationManager.getAddress();

    nonce = await provideLiquidityToStableSwap({
      nonce,
      tokenAAddy,
      tokenBAddy,
      tokenA,
      tokenB,
      ownerKeys,
      stableSwap,
      safeAddress,
      safeAccount,
    });

    const liquidity = await stableSwap.balanceOf(safeAddress);
    expect(liquidity).to.be.gt(0);
    // GREAT, so now we have liquidity in the curve pool
    const curveLiquidityRemover = await ethers
      .getContractFactory("CurveLiquidityRemover")
      .then(async (contractFactory) => {
        return await contractFactory.deploy();
      });

    const triggerArgs = encodeTimeArgs(0, 60000);
    const timeTriggerArgs = abiCoder.encode(
      ["uint8", "bytes"],
      [TriggerType.TIME, triggerArgs],
    );

    const removalArgs = abiCoder.encode(
      ["tuple(address,address,uint16,uint256[])"],
      [[STABLE_SWAP_POOL_ADDRESS, tokenAAddy, 10000, [1n, 1n]]], // 10000 basis points = 100%
    );

    const data = curveLiquidityRemover.interface.encodeFunctionData(
      "immediateRemovalThenOffchainAutomation",
      [
        removalArgs,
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

    const tx: SafeTransaction = {
      to: curveLiquidityRemover.target.toString(),
      value: "0",
      data,
      operation: 1,
      safeTxGas: 10_000_000,
      baseGas: 1,
      gasPrice: 1,
      gasToken: NATIVE_CURRENCY_ADDRESS,
      refundReceiver: safeAddress,
      nonce,
    };
    nonce += 1;

    const executor = new NonceManager(ownerKeys[0]);
    await signAndExecSafeTransaction(safeAccount, ownerKeys, tx, executor);

    const createdAutomation = await automationManager.automations(
      safeAddress,
      0,
    );

    const topics = [ethers.id("CalculatedSellAmount(bytes32,uint256,address)")];

    const logs = await ethers.provider.getLogs({
      address: safeAddress,
      topics,
      fromBlock: 0,
    });

    const sellAmountPerStep = abiCoder.decode(["uint256"], logs[0].topics[2]);
    expect(sellAmountPerStep[0]).to.be.gt(110000000000000000000n);

    expect(createdAutomation[createdAutomation.length - 1]).to.not.equal(
      // because solidity starts with everything 0
      "0x0000000000000000000000000000000000000000000000000000000000000000",
    );

    const liquidityAfterRemoval = await stableSwap.balanceOf(safeAddress);
    expect(liquidityAfterRemoval).to.equal(0);
  });

  it("immediateRemovalThenOffchainAutomation through static contract", async () => {
    const context = await deployAndSetupAutomationContracts();
    const { safeAccount, automationManager, ownerKeys } = context;
    const ownerZero = await ownerKeys[0].getAddress();
    const intentActionManagerContract = await ethers.getContractFactory(
      "IntentActionManager",
    );
    const intentActionManager = await intentActionManagerContract.deploy();
    await intentActionManager.initialize(ownerZero);
    const intentActionManagerAddress = intentActionManager.target.toString();

    const safeAddress = await safeAccount.getAddress();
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

    nonce += 1;
    await signAndExecSafeTransaction(safeAccount, ownerKeys, enableModule);

    const automationManagerAddress = await automationManager.getAddress();

    nonce = await provideLiquidityToStableSwap({
      nonce,
      tokenAAddy,
      tokenBAddy,
      tokenA,
      tokenB,
      ownerKeys,
      stableSwap,
      safeAddress,
      safeAccount,
    });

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

    const liquidity = await stableSwap.balanceOf(safeAddress);
    expect(liquidity).to.be.gt(0);
    // GREAT, so now we have liquidity in the curve pool
    const curveLiquidityRemover = await ethers
      .getContractFactory("CurveLiquidityRemover")
      .then(async (contractFactory) => {
        return await contractFactory.deploy();
      });

    const triggerArgs = encodeTimeArgs(0, 60000);
    const timeTriggerArgs = abiCoder.encode(
      ["uint8", "bytes"],
      [TriggerType.TIME, triggerArgs],
    );

    const data = curveLiquidityRemover.interface.encodeFunctionData(
      "immediateRemovalThenOffchainAutomation",
      [
        abiCoder.encode(
          ["tuple(address,address,uint16,uint256[])"],
          [[STABLE_SWAP_POOL_ADDRESS, tokenAAddy, 10000, [1n, 1n]]], // 10000 basis points = 100%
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
      to: curveLiquidityRemover.target.toString(),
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

    const liquidityAfterRemoval = await stableSwap.balanceOf(safeAddress);
    expect(liquidityAfterRemoval).to.equal(0);

    const topics = [ethers.id("CalculatedSellAmount(bytes32,uint256,address)")];

    const logs = await ethers.provider.getLogs({
      address: safeAddress,
      topics,
      fromBlock: 0,
    });

    const sellAmountPerStep = abiCoder.decode(["uint256"], logs[0].topics[2]);
    expect(sellAmountPerStep[0]).to.be.gt(110000000000000000000n);

    await expect(
      intentActionManager.connect(ownerKeys[0]).trigger(userAction, ownerSig),
    ).to.be.revertedWithCustomError(
      intentActionManager,
      "ActionAlreadyCompleted",
    );
  });
});

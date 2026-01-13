import hre, { upgrades } from "hardhat";

import { ethers } from "hardhat";
import { expect } from "chai";

import {
  GnosisSafe,
  GnosisSafe__factory,
  IntentActionManager,
  IntentActionManager__factory,
} from "../../typechain-types";
import { buildSignatureBytes } from "@gnosis.pm/safe-contracts";
import { randomAddress } from "../utils/random";
import { deploySafeFactoryAndSingleton } from "../utils/deploy";
import { NULL_ADDRESS } from "../../constants";
import { setAddressBalance } from "../utils/balances";
import { getBytes, parseEther, Signer } from "ethers";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";

export const prepareOwnerSig = async (
  intentActionManagerContract: IntentActionManager,
  owner: Signer,
  userAction: any,
) => {
  const userActionHash =
    await intentActionManagerContract.generateSafeIntentHash(userAction);

  const ownerSignature = await owner.signMessage(getBytes(userActionHash));
  const newVValue = (
    BigInt("0x" + ownerSignature.substring(130, 132)) + 4n
  ).toString(16);
  return [userActionHash, ownerSignature.substring(0, 130) + newVValue];
};

describe("IntentActionManager", function () {
  let intentActionManagerContract: IntentActionManager;

  let safeAddress: string;
  let safeAccount: GnosisSafe;
  let owners!: HardhatEthersSigner[];
  let PROVIDER: HardhatEthersProvider;
  let SNAPSHOT_ID: unknown;

  let ownerAddy: string;

  before(async () => {
    PROVIDER = ethers.provider;
    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");
    const contractFactory = await ethers.getContractFactory(
      "IntentActionManager",
    );

    const signers = await ethers.getSigners();
    owners = signers.slice(0, 3);
    ownerAddy = await owners[0].getAddress();

    const { deployProxy } = upgrades;
    intentActionManagerContract = (await deployProxy(
      contractFactory,
      [ownerAddy],
      {
        initializer: "initialize",
      },
    )) as unknown as any;
    await intentActionManagerContract.waitForDeployment();
    const implAddress = await upgrades.erc1967.getImplementationAddress(
      intentActionManagerContract.target.toString(),
    );
    const implContract = IntentActionManager__factory.connect(
      implAddress,
      owners[0],
    );

    const { safeSingleton, safeProxyFactory } =
      await deploySafeFactoryAndSingleton();

    const enableTxData = implContract.interface.encodeFunctionData("enable", [
      intentActionManagerContract.target,
    ]);

    const ownerKeys = owners.map((wallet: any) => wallet.address);

    const setupTxData = safeSingleton.interface.encodeFunctionData("setup", [
      ownerKeys,
      1,
      implAddress,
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
      "12345",
    );

    const receipt = await safeProxyTx.wait();
    safeAddress = receipt?.logs[0]?.address!;
    safeAccount = GnosisSafe__factory.connect(safeAddress, ownerKeys[0]);

    expect(
      await safeAccount
        .connect(ethers.provider)
        .isModuleEnabled(intentActionManagerContract.target),
    ).to.be.true;

    await setAddressBalance(safeAddress, "1");
  });

  after(async () => {
    await PROVIDER.send("evm_revert", [SNAPSHOT_ID]);
    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");
  });

  it("test good initial deployment", async function () {
    expect(await intentActionManagerContract.owner()).to.equal(ownerAddy);
  });

  const prepareOwnerSig = async (safeIntent: any) => {
    const safeIntentHash =
      await intentActionManagerContract.generateSafeIntentHash(safeIntent);

    const ownerSignature = await owners[0].signMessage(
      getBytes(safeIntentHash),
    );
    const newVValue = (
      BigInt("0x" + ownerSignature.substring(130, 132)) + 4n
    ).toString(16);
    return [safeIntentHash, ownerSignature.substring(0, 130) + newVValue];
  };

  it("trigger happy path and cannot exceed max executions", async function () {
    const receiverAddy = randomAddress();

    const safeIntent = {
      to: receiverAddy,
      value: parseEther("0.001"),
      data: "0x",
      operation: 0,
      safe: safeAddress,
      nonce: ethers.keccak256(ethers.toUtf8Bytes("1")),
      deadline: Math.floor((new Date().getTime() + 10000000) / 1000),
      maxExecutions: 1n,
    };

    const [safeIntentHash, ownerSig] = await prepareOwnerSig(safeIntent);

    await expect(
      await intentActionManagerContract
        .connect(owners[0])
        .trigger(safeIntent, ownerSig),
    )
      .to.emit(intentActionManagerContract, "IntentActionComplete")
      .withArgs(safeAddress, safeIntentHash);

    // if we do it again though, we should error due to already completed
    await expect(
      intentActionManagerContract
        .connect(owners[0])
        .trigger(safeIntent, ownerSig),
    ).to.be.revertedWithCustomError(
      intentActionManagerContract,
      "ActionAlreadyCompleted",
    );
  });
  it("test upgradability", async function () {
    const receiverAddy = randomAddress();

    const safeIntent = {
      to: receiverAddy,
      value: parseEther("0.001"),
      data: "0x",
      operation: 0,
      safe: safeAddress,
      nonce: ethers.keccak256(ethers.toUtf8Bytes("1")),
      deadline: Math.floor((new Date().getTime() + 10000000) / 1000),
      maxExecutions: 2n,
    };

    const [safeIntentHash, ownerSig] = await prepareOwnerSig(safeIntent);

    await expect(
      await intentActionManagerContract
        .connect(owners[0])
        .trigger(safeIntent, ownerSig),
    )
      .to.emit(intentActionManagerContract, "IntentActionComplete")
      .withArgs(safeAddress, safeIntentHash);

    // then upgrade to v2
    const IntentActionManagerV2 = await ethers.getContractFactory(
      "TestIntentActionManagerV2",
    );
    console.log(
      "intentActionManagerContract",
      intentActionManagerContract.target,
    );
    const upgradedContract = (await upgrades.upgradeProxy(
      await intentActionManagerContract.getAddress(),
      IntentActionManagerV2,
    )) as unknown as any;

    // Try to trigger again - should fail with ActionAlreadyCompleted,
    // proving the executionCounts storage was maintained
    await expect(
      upgradedContract.connect(owners[0]).triggerWrapper(safeIntent, ownerSig),
    )
      .to.emit(upgradedContract, "IntentActionCompleteV2")
      .withArgs(safeAddress, safeIntentHash, 2n);
    // but finally if we do it again, we should error due to already completed
    await expect(
      upgradedContract.connect(owners[0]).triggerWrapper(safeIntent, ownerSig),
    ).to.be.revertedWithCustomError(upgradedContract, "ActionAlreadyCompleted");
  });

  it("test non-owner calling function", async function () {
    const receiverAddy = randomAddress();

    const safeIntent = {
      to: receiverAddy,
      value: parseEther("0.001"),
      data: "0x",
      operation: 0,
      safe: safeAddress,
      nonce: ethers.keccak256(ethers.toUtf8Bytes("1")),
      deadline: Math.floor((new Date().getTime() + 10000000) / 1000),
      maxExecutions: 2n,
    };

    const [safeIntentHash, ownerSig] = await prepareOwnerSig(safeIntent);

    // do it not as an owner - should revert
    await expect(
      intentActionManagerContract
        .connect(owners[1])
        .trigger(safeIntent, ownerSig),
    ).to.be.revertedWithCustomError(
      intentActionManagerContract,
      "OwnableUnauthorizedAccount",
    );
  });

  it("test higher max execs", async function () {
    const receiverAddy = randomAddress();

    const safeIntent = {
      to: receiverAddy,
      value: parseEther("0.001"),
      data: "0x",
      operation: 0,
      safe: safeAddress,
      nonce: ethers.keccak256(ethers.toUtf8Bytes("1")),
      deadline: Math.floor((new Date().getTime() + 10000000) / 1000),
      maxExecutions: 2n,
    };

    const [safeIntentHash, ownerSig] = await prepareOwnerSig(safeIntent);

    // do it first time - ok
    await expect(
      await intentActionManagerContract
        .connect(owners[0])
        .trigger(safeIntent, ownerSig),
    )
      .to.emit(intentActionManagerContract, "IntentActionComplete")
      .withArgs(safeAddress, safeIntentHash);
    // do it second time - ok
    await expect(
      await intentActionManagerContract
        .connect(owners[0])
        .trigger(safeIntent, ownerSig),
    )
      .to.emit(intentActionManagerContract, "IntentActionComplete")
      .withArgs(safeAddress, safeIntentHash);

    // do it third time - not ok
    await expect(
      intentActionManagerContract
        .connect(owners[0])
        .trigger(safeIntent, ownerSig),
    ).to.be.revertedWithCustomError(
      intentActionManagerContract,
      "ActionAlreadyCompleted",
    );
  });

  it("test low level call", async function () {
    const receiverAddy = randomAddress();

    const safeIntent = {
      to: receiverAddy,
      value: parseEther("0.001"),
      data: "0x",
      operation: 0,
      safe: safeAddress,
      nonce: ethers.keccak256(ethers.toUtf8Bytes("1")),
      deadline: Math.floor((new Date().getTime() + 10000000) / 1000),
      maxExecutions: 1n,
    };

    const [safeIntentHash, ownerSig] = await prepareOwnerSig(safeIntent);

    const signature = buildSignatureBytes([
      { signer: ownerAddy, data: ownerSig },
    ]);

    // NOTE this test exists for the firebase standalone function which can't import from pnpm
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
      [safeIntent, signature],
    );

    await expect(
      owners[0].sendTransaction({
        to: intentActionManagerContract.target,
        data: preparedData,
      }),
    )
      .to.emit(intentActionManagerContract, "IntentActionComplete")
      .withArgs(safeAddress, safeIntentHash);
  });

  it("test deadline", async function () {
    const receiverAddy = randomAddress();

    const safeIntent = {
      to: receiverAddy,
      value: parseEther("0.001"),
      data: "0x",
      operation: 0,
      safe: safeAddress,
      nonce: ethers.keccak256(ethers.toUtf8Bytes("1")),
      deadline: 1712542098n,
      maxExecutions: 2n,
    };

    const [, ownerSig] = await prepareOwnerSig(safeIntent);

    await expect(
      intentActionManagerContract
        .connect(owners[0])
        .trigger(safeIntent, ownerSig),
    ).to.be.revertedWithCustomError(
      intentActionManagerContract,
      "DeadlineExceeded",
    );
  });

  it("wrong nonce execution", async function () {
    const receiverAddy = randomAddress();

    const safeIntent = {
      to: receiverAddy,
      value: parseEther("0.001"),
      data: "0x",
      operation: 0,
      safe: safeAddress,
      nonce: ethers.keccak256(ethers.toUtf8Bytes("1")),
      deadline: Math.floor((new Date().getTime() + 10000000) / 1000),
      maxExecutions: 1n,
    };

    const [, ownerSig] = await prepareOwnerSig({
      ...safeIntent,
      nonce: ethers.keccak256(ethers.toUtf8Bytes("2")), // wrong nonce
    });

    await expect(
      intentActionManagerContract
        .connect(owners[0])
        .trigger(safeIntent, ownerSig),
    ).to.be.revertedWith("SignatureValidator: Signature invalid");
  });
});

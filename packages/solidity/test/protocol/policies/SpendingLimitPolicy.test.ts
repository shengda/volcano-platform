import {
  ContractContext,
  deployContracts,
  deployErc20Contract,
  deployExposedSpendingLimitPolicy,
} from "../../utils/deploy";
import {
  SpendingLimitStruct,
  PolicyTypes,
} from "../../../typechain-types/contracts/core/policies/SpendingLimitPolicy";
import { AbiCoder, HDNodeWallet, Wallet, getBytes, parseEther } from "ethers";
import { ethers, upgrades } from "hardhat";
import { expect } from "chai";
import { setSignerBalance } from "../../utils/balances";
import { fastForwardTime } from "../../utils/time";
import { randomAddress, randomBytes32 } from "../../utils/random";
import { CALL, execSafeTx, signAndCompressHash } from "../../utils/safe";
import { setupPolicyAndSafe } from "../../utils/policy";
import { encodeMulti, MetaTransaction, OperationType } from "ethers-multisend";
import { updateSpendingLimits } from "../../utils/spendingLimitUtils";
import {
  DeactivatedValue,
  EmptyExistenceValue,
  OneAddressValue,
} from "../../utils/types";
import { NATIVE_CURRENCY_ADDRESS } from "../../../constants";

const defaultAbiCoder = AbiCoder.defaultAbiCoder();
let context: ContractContext;

const SECONDS_PER_HOUR = 3600;
const SECONDS_PER_DAY = 86400;
const SECONDS_PER_WEEK = 604800;
const SECONDS_PER_MONTH = 2592000;

const spendingLimits: SpendingLimitStruct[] = [
  {
    valueLimit: 9,
    timePeriod: 0, // hourly
    approvals: 0,
  },
  {
    valueLimit: 10,
    timePeriod: 1, // daily
    approvals: 1,
  },
  {
    valueLimit: 11,
    timePeriod: 2, // weekly
    approvals: 2,
  },
  {
    valueLimit: 12,
    timePeriod: 3, // monthly
    approvals: 3,
  },
];

describe("SpendingLimitPolicy", function () {
  let owner: HDNodeWallet;
  // just deploy once, as the snapshot takes care of reverting back to clean slate.
  before(async () => {
    owner = Wallet.createRandom(ethers.provider);
    await ethers.provider.send("hardhat_setBalance", [
      owner.address,
      "0x" + parseEther("10").toString(16),
    ]);
    context = await deployContracts(undefined, owner.address);
  });
  beforeEach(async () => {
    const snapshotId = await ethers.provider.send("evm_snapshot", []);
    return async () => {
      await ethers.provider.send("evm_revert", [snapshotId]);
    };
  });

  it("should successfully handle getApprovalsNumber for all types of limits", async () => {
    const executor = Wallet.createRandom(ethers.provider);

    const { spendingLimitPolicy } = context;

    await setSignerBalance(executor, "10");
    const allTimePeriodsSpent = {
      hourlySpent: 9,
      dailySpent: 10,
      weeklySpent: 11,
      monthlySpent: 12,
    };

    // no limits

    expect(
      await spendingLimitPolicy.getApprovalsNumber([], allTimePeriodsSpent),
    ).to.equal(0);

    // limit, but equals/below
    const limitsEqual: SpendingLimitStruct[] = [
      {
        valueLimit: 9,
        timePeriod: 0,
        approvals: 1,
      },
      {
        valueLimit: 10,
        timePeriod: 1,
        approvals: 2,
      },
      {
        valueLimit: 11,
        timePeriod: 2,
        approvals: 3,
      },
      {
        valueLimit: 12,
        timePeriod: 3,
        approvals: 4,
      },
    ];
    expect(
      await spendingLimitPolicy.getApprovalsNumber(
        limitsEqual,
        allTimePeriodsSpent,
      ),
    ).to.equal(0);

    // reached daily limit
    const dailyLimitMet: SpendingLimitStruct[] = [
      {
        valueLimit: 9,
        timePeriod: 1,
        approvals: 1,
      },
      {
        valueLimit: 11,
        timePeriod: 2,
        approvals: 2,
      },
      {
        valueLimit: 12,
        timePeriod: 3,
        approvals: 3,
      },
    ];

    expect(
      await spendingLimitPolicy.getApprovalsNumber(
        dailyLimitMet,
        allTimePeriodsSpent,
      ),
    ).to.equal(1);

    // reached monthly, but also daily
    const monthlyLimitMet: SpendingLimitStruct[] = [
      {
        valueLimit: 9,
        timePeriod: 1,
        approvals: 1,
      },
      {
        valueLimit: 10,
        timePeriod: 2,
        approvals: 2,
      },
      {
        valueLimit: 12,
        timePeriod: 3,
        approvals: 3,
      },
    ];

    expect(
      await spendingLimitPolicy.getApprovalsNumber(
        monthlyLimitMet,
        allTimePeriodsSpent,
      ),
    ).to.equal(2);

    const yearlyLimitMet: SpendingLimitStruct[] = [
      {
        valueLimit: 9,
        timePeriod: 1,
        approvals: 1,
      },
      {
        valueLimit: 10,
        timePeriod: 2,
        approvals: 2,
      },
      {
        valueLimit: 11,
        timePeriod: 3,
        approvals: 3,
      },
    ];

    expect(
      await spendingLimitPolicy.getApprovalsNumber(
        yearlyLimitMet,
        allTimePeriodsSpent,
      ),
    ).to.equal(3);

    // it should support even if approvals goes down
    const yearlyLimitMet2: SpendingLimitStruct[] = [
      {
        valueLimit: 9,
        timePeriod: 1,
        approvals: 1,
      },
      {
        valueLimit: 10,
        timePeriod: 2,
        approvals: 0,
      },
    ];
    expect(
      await spendingLimitPolicy.getApprovalsNumber(
        yearlyLimitMet2,
        allTimePeriodsSpent,
      ),
    ).to.equal(1);
  });

  it("should correctly update _getAndUpdateSpentPerTimePeriod state", async () => {
    const executor = Wallet.createRandom(ethers.provider);

    const policyManagerAddress = await context.policyManager.getAddress();
    const deployedContract =
      await deployExposedSpendingLimitPolicy(policyManagerAddress);

    const safeAddress = await context.safeSingleton.getAddress();
    const delegateAddress = executor.address;
    const tokenAddress = NATIVE_CURRENCY_ADDRESS;

    const value = 100;

    await deployedContract.getAndUpdateSpentPerTimePeriod(
      safeAddress,
      delegateAddress,
      tokenAddress,
      value,
    );
    const allSpent1 = await deployedContract.spentPerTimePeriod(
      safeAddress,
      delegateAddress,
      tokenAddress,
    );

    expect(allSpent1[0].toString()).to.eql(value.toString());
    expect(allSpent1[1].toString()).to.eql(value.toString());
    expect(allSpent1[2].toString()).to.eql(value.toString());
    expect(allSpent1[3].toString()).to.eql(value.toString());

    // Let's test the hourly time limit now.
    await fastForwardTime(SECONDS_PER_HOUR + 1);

    const value2 = 50;
    await deployedContract.getAndUpdateSpentPerTimePeriod(
      safeAddress,
      delegateAddress,
      tokenAddress,
      value2,
    );
    const allSpent2 = await deployedContract.spentPerTimePeriod(
      safeAddress,
      delegateAddress,
      tokenAddress,
    );

    expect(allSpent2[0].toString()).to.eql(value2.toString());
    expect(allSpent2[1].toString()).to.eql((value2 + value).toString());
    expect(allSpent2[2].toString()).to.eql((value2 + value).toString());
    expect(allSpent2[3].toString()).to.eql((value2 + value).toString());

    // Let's test the daily time limit now.
    await fastForwardTime(SECONDS_PER_DAY + 1);

    const value3 = 10;
    await deployedContract.getAndUpdateSpentPerTimePeriod(
      safeAddress,
      delegateAddress,
      tokenAddress,
      value3,
    );
    const allSpent3 = await deployedContract.spentPerTimePeriod(
      safeAddress,
      delegateAddress,
      tokenAddress,
    );

    expect(allSpent3[0].toString()).to.eql(value3.toString());
    expect(allSpent3[1].toString()).to.eql(value3.toString());
    expect(allSpent3[2].toString()).to.eql(
      (value3 + value2 + value).toString(),
    );
    expect(allSpent3[3].toString()).to.eql(
      (value3 + value2 + value).toString(),
    );

    // let's test the weekly daily time limit
    await fastForwardTime(SECONDS_PER_WEEK + 1);

    const value4 = 5;
    await deployedContract.getAndUpdateSpentPerTimePeriod(
      safeAddress,
      delegateAddress,
      tokenAddress,
      value4,
    );
    const allSpent4 = await deployedContract.spentPerTimePeriod(
      safeAddress,
      delegateAddress,
      tokenAddress,
    );

    expect(allSpent4[0].toString()).to.eql(value4.toString());
    expect(allSpent4[1].toString()).to.eql(value4.toString());
    expect(allSpent4[2].toString()).to.eql(value4.toString());
    expect(allSpent4[3].toString()).to.eql(
      (value4 + value3 + value2 + value).toString(),
    );

    // let's test the monthly daily time limit
    await fastForwardTime(SECONDS_PER_MONTH + 1);

    const value5 = 1;
    await deployedContract.getAndUpdateSpentPerTimePeriod(
      safeAddress,
      delegateAddress,
      tokenAddress,
      value5,
    );
    const allSpent5 = await deployedContract.spentPerTimePeriod(
      safeAddress,
      delegateAddress,
      tokenAddress,
    );

    expect(allSpent5[0].toString()).to.eql(value5.toString());
    expect(allSpent5[1].toString()).to.eql(value5.toString());
    expect(allSpent5[2].toString()).to.eql(value5.toString());
    expect(allSpent5[3].toString()).to.eql(value5.toString());

    const value6 = 100;
    await deployedContract.getAndUpdateSpentPerTimePeriod(
      safeAddress,
      delegateAddress,
      tokenAddress,
      value6,
    );
    const allSpent6 = await deployedContract.spentPerTimePeriod(
      safeAddress,
      delegateAddress,
      tokenAddress,
    );

    expect(allSpent6[0].toString()).to.eql((value5 + value6).toString());
    expect(allSpent6[1].toString()).to.eql((value5 + value6).toString());
    expect(allSpent6[2].toString()).to.eql((value5 + value6).toString());
    expect(allSpent6[3].toString()).to.eql((value5 + value6).toString());
  });
  it("should validate a policy transaction for an ether transfer successfully without any approvals", async () => {
    const { spendingLimitPolicy, policyManager } = context;
    const token = NATIVE_CURRENCY_ADDRESS;
    const target = randomAddress();
    const setup = await setupPolicyAndSafe(context);
    await updateSpendingLimits(
      setup,
      token,
      spendingLimits,
      [OneAddressValue],
      context,
    );
    const safeAddress = await setup.safe.getAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 10;

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: target,
        value: 10, // daily limit
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };
    const policyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    const delegateHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate,
      setup.groupId,
      action,
    );

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x01",
      }),
    )
      .to.emit(policyManager, "DelegateTxExecutionSuccess")
      .withArgs(safeAddress, setup.delegate, delegateHash);

    const targetBalance = await ethers.provider.getBalance(target);
    expect(targetBalance).to.equal(targetSendAmount);

    // correctly returns delegate spending and resets over time
    let spentByDelegate = await spendingLimitPolicy.getSpentPerTimePeriod(
      safeAddress,
      setup.delegate,
      token,
    );
    expect(spentByDelegate[0]).to.equal(targetSendAmount);
    expect(spentByDelegate[1]).to.equal(targetSendAmount);
    expect(spentByDelegate[2]).to.equal(targetSendAmount);
    expect(spentByDelegate[3]).to.equal(targetSendAmount);

    await fastForwardTime(SECONDS_PER_HOUR + 1);
    spentByDelegate = await spendingLimitPolicy.getSpentPerTimePeriod(
      safeAddress,
      setup.delegate,
      token,
    );

    expect(spentByDelegate[0]).to.equal(0);
    expect(spentByDelegate[1]).to.equal(targetSendAmount);
    expect(spentByDelegate[2]).to.equal(targetSendAmount);
    expect(spentByDelegate[3]).to.equal(targetSendAmount);

    await fastForwardTime(SECONDS_PER_DAY + 1);
    spentByDelegate = await spendingLimitPolicy.getSpentPerTimePeriod(
      safeAddress,
      setup.delegate,
      token,
    );

    expect(spentByDelegate[0]).to.equal(0);
    expect(spentByDelegate[1]).to.equal(0);
    expect(spentByDelegate[2]).to.equal(targetSendAmount);
    expect(spentByDelegate[3]).to.equal(targetSendAmount);

    await fastForwardTime(SECONDS_PER_WEEK + 1);
    spentByDelegate = await spendingLimitPolicy.getSpentPerTimePeriod(
      safeAddress,
      setup.delegate,
      token,
    );

    expect(spentByDelegate[0]).to.equal(0);
    expect(spentByDelegate[1]).to.equal(0);
    expect(spentByDelegate[2]).to.equal(0);
    expect(spentByDelegate[3]).to.equal(targetSendAmount);

    await fastForwardTime(SECONDS_PER_MONTH + 1);
    spentByDelegate = await spendingLimitPolicy.getSpentPerTimePeriod(
      safeAddress,
      setup.delegate,
      token,
    );

    expect(spentByDelegate[0]).to.equal(0);
    expect(spentByDelegate[1]).to.equal(0);
    expect(spentByDelegate[2]).to.equal(0);
    expect(spentByDelegate[3]).to.equal(0);
  });

  it("should validate a policy transaction for a token transfer successfully without any approvals", async () => {
    const { spendingLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(context);
    const safeAddress = await setup.safe.getAddress();
    const tokenContract = await deployErc20Contract([safeAddress], [1000n]);
    const token = await tokenContract.getAddress();
    const target = randomAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 10;

    const transferData = tokenContract.interface.encodeFunctionData(
      "transfer",
      [target, targetSendAmount],
    );

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: token,
        value: 0, // daily limit
        data: transferData,
        operation: CALL,
      },
      transactionIndex: 0,
    };
    const policyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    const delegateHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate,
      setup.groupId,
      action,
    );

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x01",
      }),
    )
      .to.emit(policyManager, "DelegateTxExecutionSuccess")
      .withArgs(safeAddress, setup.delegate, delegateHash);

    const targetBalance = await tokenContract.balanceOf(target);
    expect(targetBalance).to.equal(targetSendAmount);

    const spentByDelegate = await spendingLimitPolicy.getSpentPerTimePeriod(
      safeAddress,
      setup.delegate,
      token,
    );
    expect(spentByDelegate[0]).to.equal(targetSendAmount);
    expect(spentByDelegate[1]).to.equal(targetSendAmount);
    expect(spentByDelegate[2]).to.equal(targetSendAmount);
  });

  it("should revert when submitting the same transaction twice", async () => {
    const { spendingLimitPolicy, policyManager } = context;
    const token = NATIVE_CURRENCY_ADDRESS;
    const target = randomAddress();
    const setup = await setupPolicyAndSafe(context);
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);
    const safeAddress = await setup.safe.getAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 10;

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: target,
        value: 10, // daily limit
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };
    const policyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    const delegateHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate,
      setup.groupId,
      action,
    );

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x01",
      }),
    )
      .to.emit(policyManager, "DelegateTxExecutionSuccess")
      .withArgs(safeAddress, setup.delegate, delegateHash);

    const targetBalance = await ethers.provider.getBalance(target);

    expect(targetBalance).to.equal(targetSendAmount);

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x01",
      }),
    ).to.be.revertedWithCustomError(manager, "DuplicateTransactionDetected");
  });

  it("should not validate a policy transaction for an ether transfer without the necessary signatures and revert", async () => {
    const { spendingLimitPolicy, policyManager } = context;
    const token = NATIVE_CURRENCY_ADDRESS;
    const target = randomAddress();
    const setup = await setupPolicyAndSafe(context);
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);
    const safeAddress = await setup.safe.getAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 11;

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: target,
        value: targetSendAmount, // daily limit
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };
    const policyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x01",
      }),
    ).to.be.reverted;
  });

  it("validate a policy transaction for an ether transfer due to correct approval", async () => {
    const { spendingLimitPolicy, policyManager } = context;
    const token = NATIVE_CURRENCY_ADDRESS;
    const target = randomAddress();
    const setup = await setupPolicyAndSafe(context);
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);
    const safeAddress = await setup.safe.getAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 11;

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: target,
        value: targetSendAmount, // daily limit
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };
    const delegateTxHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate.address,
      setup.groupId,
      action,
    );
    console.log(
      `Computed Transfer Hash: ${delegateTxHash} and about to sign with owner address as: ${setup.owners[0].address}`,
    );
    const stdSig = await setup.owners[0].signMessage(getBytes(delegateTxHash));
    const newVValue = (BigInt("0x" + stdSig.substring(130, 132)) + 4n).toString(
      16,
    );
    const adjustedSignedMessage = stdSig.substring(0, 130) + newVValue;

    const policyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    const delegateHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate,
      setup.groupId,
      action,
    );

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: adjustedSignedMessage,
      }),
    )
      .to.emit(policyManager, "DelegateTxExecutionSuccess")
      .withArgs(safeAddress, setup.delegate, delegateHash);

    const targetBalance = await ethers.provider.getBalance(target);

    expect(targetBalance).to.equal(targetSendAmount);
  });

  it("not validate a policy transaction for an ether transfer due to incorrect owner approval", async () => {
    const { spendingLimitPolicy, policyManager } = context;
    const token = NATIVE_CURRENCY_ADDRESS;
    const target = randomAddress();
    const setup = await setupPolicyAndSafe(context);
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);
    const safeAddress = await setup.safe.getAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 11;

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: target,
        value: targetSendAmount, // daily limit
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };
    const delegateTxHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate.address,
      setup.groupId,
      action,
    );
    console.log(
      `Computed Transfer Hash: ${delegateTxHash} and about to sign with owner address as: ${setup.owners[0].address}`,
    );
    const stdSig = await Wallet.createRandom(ethers.provider).signMessage(
      getBytes(delegateTxHash),
    );
    const newVValue = (BigInt("0x" + stdSig.substring(130, 132)) + 4n).toString(
      16,
    );
    const adjustedSignedMessage = stdSig.substring(0, 130) + newVValue;

    const policyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: adjustedSignedMessage,
      }),
    ).to.be.revertedWith("SignatureValidator: Signature invalid");
  });

  it("validate a policy transaction for an ether transfer with multiple approvals", async () => {
    const { spendingLimitPolicy, policyManager } = context;
    const token = NATIVE_CURRENCY_ADDRESS;
    const target = randomAddress();
    const setup = await setupPolicyAndSafe(context);
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);
    const safeAddress = await setup.safe.getAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 12;

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: target,
        value: targetSendAmount, // weekly limit
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };
    console.log(`Generating delegate txn hash: ${setup.policyHash}`);
    const delegateTxHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate.address,
      setup.groupId,
      action,
    );
    console.log(
      `Computed Transfer Hash: ${delegateTxHash} and about to sign with owner address as: ${setup.owners[0].address}`,
    );

    const signers = [setup.owners[0], setup.owners[1]];

    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const policyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    const delegateHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate,
      setup.groupId,
      action,
    );

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: signatures,
      }),
    )
      .to.emit(policyManager, "DelegateTxExecutionSuccess")
      .withArgs(safeAddress, setup.delegate, delegateHash);

    const targetBalance = await ethers.provider.getBalance(target);

    expect(targetBalance).to.equal(targetSendAmount);
  });

  it("validate a policy transaction for a token transfer with multiple approvals", async () => {
    const { spendingLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(context);
    const safeAddress = await setup.safe.getAddress();
    const tokenContract = await deployErc20Contract([safeAddress], [1000n]);
    const token = await tokenContract.getAddress();
    const target = randomAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 12;
    const transferData = tokenContract.interface.encodeFunctionData(
      "transfer",
      [target, targetSendAmount],
    );

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: token,
        value: 0,
        data: transferData, // weekly limit
        operation: CALL,
      },
      transactionIndex: 0,
    };
    const delegateTxHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate.address,
      setup.groupId,
      action,
    );
    console.log(
      `Computed Transfer Hash: ${delegateTxHash} and about to sign with owner address as: ${setup.owners[0].address}`,
    );

    const signers = [setup.owners[0], setup.owners[1]];

    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const policyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    const delegateHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate,
      setup.groupId,
      action,
    );

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: signatures,
      }),
    )
      .to.emit(policyManager, "DelegateTxExecutionSuccess")
      .withArgs(safeAddress, setup.delegate, delegateHash);

    const targetBalance = await tokenContract.balanceOf(target);

    expect(targetBalance).to.equal(targetSendAmount);
  });

  it("not validate a policy transaction for an ether transfer with multiple approvals but same approval used", async () => {
    const { spendingLimitPolicy, policyManager } = context;
    const token = NATIVE_CURRENCY_ADDRESS;
    const target = randomAddress();
    const setup = await setupPolicyAndSafe(context);
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);
    const safeAddress = await setup.safe.getAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 12;

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: target,
        value: targetSendAmount, // weekly limit
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };
    const delegateTxHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate.address,
      setup.groupId,
      action,
    );
    console.log(
      `Computed Transfer Hash: ${delegateTxHash} and about to sign with owner address as: ${setup.owners[0].address}`,
    );

    const signers = [setup.owners[0], setup.owners[0]];

    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const policyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: signatures,
      }),
    ).to.be.revertedWith("SignatureValidator: Signature invalid");
  });

  it("not validate a policy transaction for an ether transfer with multiple approvals but only one approval provided", async () => {
    const { spendingLimitPolicy, policyManager } = context;
    const token = NATIVE_CURRENCY_ADDRESS;
    const target = randomAddress();
    const setup = await setupPolicyAndSafe(context);
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);
    const safeAddress = await setup.safe.getAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 12;

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: target,
        value: targetSendAmount, // weekly limit
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };
    const delegateTxHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate.address,
      setup.groupId,
      action,
    );
    console.log(
      `Computed Transfer Hash: ${delegateTxHash} and about to sign with owner address as: ${setup.owners[0].address}`,
    );

    const signers = [setup.owners[0]];

    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const policyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: signatures,
      }),
    ).to.be.revertedWith(
      "SignatureValidator: signatures.length >= approvalThreshold * 65",
    );
  });

  it("multisend: validate a policy transaction for a single token transfer with multiple transfers via a multi send with multiple approvals", async () => {
    if (!context) {
      // this allows to run with it.only if needed.
      context = await deployContracts();
    }
    const { spendingLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(context);
    const safeAddress = await setup.safe.getAddress();
    const tokenContract = await deployErc20Contract([safeAddress], [1000n]);

    const token = await tokenContract.getAddress();
    const target = randomAddress();
    const target2 = randomAddress();
    const target3 = randomAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();
    await updateSpendingLimits(
      setup,
      token,
      spendingLimits,
      [target, target2, target3],
      context,
    );

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount1 = 5;
    const targetSendAmount2 = 4;
    const targetSendAmount3 = 6;

    const transferData1 = tokenContract.interface.encodeFunctionData(
      "transfer",
      [target, targetSendAmount1],
    );
    const transferData2 = tokenContract.interface.encodeFunctionData(
      "transfer",
      [target2, targetSendAmount2],
    );
    const transferData3 = tokenContract.interface.encodeFunctionData(
      "transfer",
      [target3, targetSendAmount3],
    );

    const transaction1: MetaTransaction = {
      to: token,
      value: "0x00",
      data: transferData1,
      operation: OperationType.Call,
    };
    const transaction2: MetaTransaction = {
      to: token,
      value: "0x00",
      data: transferData2,
      operation: OperationType.Call,
    };
    const transaction3: MetaTransaction = {
      to: token,
      value: "0x00",
      data: transferData3,
      operation: OperationType.Call,
    };

    const encodeMultiData = encodeMulti([
      transaction1,
      transaction2,
      transaction3,
    ]);
    const signers = [setup.owners[0], setup.owners[1], setup.owners[2]];

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        operation: encodeMultiData.operation!,
        to: encodeMultiData.to,
        data: encodeMultiData.data,
        value: encodeMultiData.value,
      },
      transactionIndex: 0,
    };
    console.log(`data: ${encodeMultiData.data}`);
    const delegateTxHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate.address,
      setup.groupId,
      action,
    );

    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const spendingLimitAbi =
      "tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]";
    const spendingProof = defaultAbiCoder.encode(
      [spendingLimitAbi],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[][]"],
      [[[spendingProof], [spendingProof], [spendingProof]]],
    );
    const response = await manager.executeDelegateTx(
      {
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: signatures,
      },
      {
        gasLimit: 1000000, // This is very important without this the transaction reverts.
      },
    );

    await response.wait(1);

    const balanceOfSafe = await tokenContract.balanceOf(safeAddress);
    console.log(
      `Balance of safe: ${safeAddress} is ${balanceOfSafe} for token: ${token}`,
    );

    const targetBalance = await tokenContract.balanceOf(target);
    const targetBalance2 = await tokenContract.balanceOf(target2);
    const targetBalance3 = await tokenContract.balanceOf(target3);
    console.log(
      `targetBalance: ${targetBalance} for token contract: ${await tokenContract.getAddress()}} for target: ${target}`,
    );
    expect(targetBalance).to.equal(targetSendAmount1);
    expect(targetBalance2).to.equal(targetSendAmount2);
    expect(targetBalance3).to.equal(targetSendAmount3);
  });
  it("multisend: validate a policy transaction for an ether and token transfer with multiple transfers via a multi send with multiple approvals", async () => {
    if (!context) {
      // this allows to run with it.only if needed.
      context = await deployContracts();
    }
    const { spendingLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(context);
    const safeAddress = await setup.safe.getAddress();
    const tokenContract = await deployErc20Contract([safeAddress], [1000n]);

    const token = await tokenContract.getAddress();
    const target = randomAddress();
    const target2 = randomAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();
    // Update for ethers token
    await updateSpendingLimits(
      setup,
      NATIVE_CURRENCY_ADDRESS,
      spendingLimits,
      [target],
      context,
    );
    // update for regular non ethers token
    await updateSpendingLimits(
      setup,
      token,
      spendingLimits,
      [target2],
      context,
    );

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount1 = 1;
    const targetSendAmount2 = 4;

    const transferData2 = tokenContract.interface.encodeFunctionData(
      "transfer",
      [target2, targetSendAmount2],
    );

    const transaction1: MetaTransaction = {
      to: target,
      value: targetSendAmount1.toString(16),
      data: "0x",
      operation: OperationType.Call, // delegate call because this operation is what's called by the multi send contract
    };
    const transaction2: MetaTransaction = {
      to: token,
      value: "0x00",
      data: transferData2,
      operation: OperationType.Call, // delegate call
    };

    const encodeMultiData = encodeMulti([transaction1, transaction2]);
    const signers = [setup.owners[0], setup.owners[1], setup.owners[2]];

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        operation: encodeMultiData.operation!,
        to: encodeMultiData.to,
        data: encodeMultiData.data,
        value: encodeMultiData.value,
      },
      transactionIndex: 0,
    };
    const delegateTxHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate.address,
      setup.groupId,
      action,
    );

    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const spendingLimitAbi =
      "tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]";
    const spendingProof = defaultAbiCoder.encode(
      [spendingLimitAbi],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[][]"],
      [[[spendingProof], [spendingProof]]],
    );
    const response = await manager.executeDelegateTx(
      {
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: signatures,
      },
      {
        gasLimit: 1000000, // This is very important without this the transaction reverts.
      },
    );

    await response.wait(1);

    const targetBalance2 = await tokenContract.balanceOf(target2);
    expect(targetBalance2).to.equal(targetSendAmount2);
    const targetBalance = await ethers.provider.getBalance(target);

    expect(targetBalance).to.equal(targetSendAmount1);
  });
  it("multisend: error when sending the incorrect data length for transfer", async () => {
    if (!context) {
      // this allows to run with it.only if needed.
      context = await deployContracts();
    }
    const { spendingLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(context);
    const safeAddress = await setup.safe.getAddress();
    const tokenContract = await deployErc20Contract([safeAddress], [1000n]);

    const token = await tokenContract.getAddress();
    const target = randomAddress();
    const target2 = randomAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();
    // Update for ethers token
    await updateSpendingLimits(
      setup,
      NATIVE_CURRENCY_ADDRESS,
      spendingLimits,
      [target],
      context,
    );
    // update for regular non ethers token
    await updateSpendingLimits(
      setup,
      token,
      spendingLimits,
      [target2],
      context,
    );

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount1 = 1;
    const targetSendAmount2 = 4;

    const transaction1: MetaTransaction = {
      to: target,
      value: targetSendAmount1.toString(16),
      data: "0x",
      operation: OperationType.Call, // delegate call because this operation is what's called by the multi send contract
    };
    const transaction2: MetaTransaction = {
      to: token,
      value: "0x00",
      data: "0x01", // non 68 length data field
      operation: OperationType.Call, // delegate call
    };

    const encodeMultiData = encodeMulti([transaction1, transaction2]);
    const signers = [setup.owners[0], setup.owners[1], setup.owners[2]];

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        operation: encodeMultiData.operation!,
        to: encodeMultiData.to,
        data: encodeMultiData.data,
        value: encodeMultiData.value,
      },
      transactionIndex: 0,
    };
    const delegateTxHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate.address,
      setup.groupId,
      action,
    );

    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const spendingLimitAbi =
      "tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]";
    const spendingProof = defaultAbiCoder.encode(
      [spendingLimitAbi],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[][]"],
      [[[spendingProof], [spendingProof]]],
    );

    await expect(
      manager.executeDelegateTx(
        {
          safe: safeAddress,
          delegate: setup.delegate,
          groupId: setup.groupId,
          policies: [policyAddress],
          policyProof: policyProofData,
          action: action,
          delegateSignature: "0x",
          ownerSignatures: signatures,
        },
        {
          gasLimit: 1000000, // This is very important without this the transaction reverts.
        },
      ),
    ).to.be.revertedWithCustomError(manager, "PolicyTxRejected");
  });
  it("multisend: error when sending the correct data length, but a non transfer function", async () => {
    if (!context) {
      // this allows to run with it.only if needed.
      context = await deployContracts();
    }
    const { spendingLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(context);
    const safeAddress = await setup.safe.getAddress();
    const tokenContract = await deployErc20Contract([safeAddress], [1000n]);

    const token = await tokenContract.getAddress();
    const target = randomAddress();
    const target2 = randomAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();
    // Update for ethers token
    await updateSpendingLimits(
      setup,
      NATIVE_CURRENCY_ADDRESS,
      spendingLimits,
      [target],
      context,
    );
    // update for regular non ethers token
    await updateSpendingLimits(
      setup,
      token,
      spendingLimits,
      [target2],
      context,
    );

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount1 = 1;
    const targetSendAmount2 = 4;

    const transferData2 = tokenContract.interface.encodeFunctionData(
      "approve",
      [randomAddress(), randomAddress()],
    );

    const transaction1: MetaTransaction = {
      to: target,
      value: targetSendAmount1.toString(16),
      data: "0x",
      operation: OperationType.Call, // delegate call because this operation is what's called by the multi send contract
    };
    const transaction2: MetaTransaction = {
      to: token,
      value: "0x00",
      data: transferData2, // non transfer data length
      operation: OperationType.Call, // delegate call
    };

    const encodeMultiData = encodeMulti([transaction1, transaction2]);
    const signers = [setup.owners[0], setup.owners[1], setup.owners[2]];

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        operation: encodeMultiData.operation!,
        to: encodeMultiData.to,
        data: encodeMultiData.data,
        value: encodeMultiData.value,
      },
      transactionIndex: 0,
    };
    const delegateTxHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate.address,
      setup.groupId,
      action,
    );

    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const spendingLimitAbi =
      "tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]";
    const spendingProof = defaultAbiCoder.encode(
      [spendingLimitAbi],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[][]"],
      [[[spendingProof], [spendingProof]]],
    );
    await expect(
      manager.executeDelegateTx(
        {
          safe: safeAddress,
          delegate: setup.delegate,
          groupId: setup.groupId,
          policies: [policyAddress],
          policyProof: policyProofData,
          action: action,
          delegateSignature: "0x",
          ownerSignatures: signatures,
        },
        {
          gasLimit: 1000000, // This is very important without this the transaction reverts.
        },
      ),
    ).to.be.revertedWithCustomError(manager, "PolicyTxRejected");
  });
  it("successfully allow any one to submit the transaction as long as it was signed by the delegate", async () => {
    const { spendingLimitPolicy, policyManager } = context;
    const token = NATIVE_CURRENCY_ADDRESS;
    const target = randomAddress();
    const setup = await setupPolicyAndSafe(context);
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);
    const safeAddress = await setup.safe.getAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();
    // Connect as manager
    const manager = policyManager.connect(setup.owners[0]);
    const targetSendAmount = 11;

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: target,
        value: targetSendAmount, // daily limit
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };
    const delegateTxHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate.address,
      setup.groupId,
      action,
    );
    console.log(
      `Computed Transfer Hash: ${delegateTxHash} and about to sign with owner address as: ${setup.owners[0].address}`,
    );
    const stdSig = await setup.owners[0].signMessage(getBytes(delegateTxHash));
    const newVValue = (BigInt("0x" + stdSig.substring(130, 132)) + 4n).toString(
      16,
    );
    const adjustedSignedMessage = stdSig.substring(0, 130) + newVValue;

    const policyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );

    const delegateSigned = await setup.delegate.signMessage(
      getBytes(delegateTxHash),
    );
    const newVValue2 = (
      BigInt("0x" + delegateSigned.substring(130, 132)) + 4n
    ).toString(16);
    const adjustedSignedMessage2 =
      delegateSigned.substring(0, 130) + newVValue2;

    const delegateHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate,
      setup.groupId,
      action,
    );

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: adjustedSignedMessage2,
        ownerSignatures: adjustedSignedMessage,
      }),
    )
      .to.emit(policyManager, "DelegateTxExecutionSuccess")
      .withArgs(safeAddress, setup.delegate, delegateHash);

    const targetBalance = await ethers.provider.getBalance(target);

    expect(targetBalance).to.equal(targetSendAmount);
  });
  it("fail submitting the transaction when sent via a non-delegate without a signature", async () => {
    const { spendingLimitPolicy, policyManager } = context;
    const token = NATIVE_CURRENCY_ADDRESS;
    const target = randomAddress();
    const setup = await setupPolicyAndSafe(context);
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);
    const safeAddress = await setup.safe.getAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();
    // Connect as manager
    const manager = policyManager.connect(setup.owners[0]);
    const targetSendAmount = 11;

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: target,
        value: targetSendAmount, // daily limit
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };
    const delegateTxHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate.address,
      setup.groupId,
      action,
    );
    console.log(
      `Computed Transfer Hash: ${delegateTxHash} and about to sign with owner address as: ${setup.owners[0].address}`,
    );
    const stdSig = await setup.owners[0].signMessage(getBytes(delegateTxHash));
    const newVValue = (BigInt("0x" + stdSig.substring(130, 132)) + 4n).toString(
      16,
    );
    const adjustedSignedMessage = stdSig.substring(0, 130) + newVValue;

    const policyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    const delegateSigned = await setup.owners[0].signMessage(
      getBytes(delegateTxHash),
    );
    const newVValue2 = (
      BigInt("0x" + delegateSigned.substring(130, 132)) + 4n
    ).toString(16);
    const adjustedSignedMessage2 =
      delegateSigned.substring(0, 130) + newVValue2;

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: adjustedSignedMessage2,
        ownerSignatures: adjustedSignedMessage,
      }),
    ).to.be.revertedWith("SignatureValidator: Invalid signature");
  });
  it("should fail if the policy manager does not call validate", async () => {
    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: randomAddress(),
        value: 0, // daily limit
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };
    const validatePolicyTx: PolicyTypes.ValidatePolicyTxStruct = {
      safe: randomAddress(),
      delegate: randomAddress(),
      groupId: randomBytes32(),
      action: action,
      policyProof: "0x01",
    };
    await expect(
      context.spendingLimitPolicy.validatePolicyTx(validatePolicyTx),
    ).to.be.revertedWith("Caller is not the manager");
  });
  it("not validate a policy transaction for an ether transfer because the destinations were removed", async () => {
    const { spendingLimitPolicy, policyManager } = context;
    const token = NATIVE_CURRENCY_ADDRESS;
    const target = randomAddress();
    const setup = await setupPolicyAndSafe(context);
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);
    const safeAddress = await setup.safe.getAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 12;

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: target,
        value: targetSendAmount, // weekly limit
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };
    console.log(`Generating delegate txn hash: ${setup.policyHash}`);
    const delegateTxHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate.address,
      setup.groupId,
      action,
    );
    console.log(
      `Computed Transfer Hash: ${delegateTxHash} and about to sign with owner address as: ${setup.owners[0].address}`,
    );

    const signers = [setup.owners[0], setup.owners[1]];

    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const policyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );

    // Remove the destination
    const functionDataAddDestination =
      spendingLimitPolicy.interface.encodeFunctionData("removeDestinations", [
        setup.groupId,
        token,
        [target],
      ]);
    await expect(
      execSafeTx(
        setup.safe,
        setup.owners,
        policyAddress,
        0,
        functionDataAddDestination,
      ),
    )
      .to.emit(spendingLimitPolicy, "DestinationRemoved")
      .withArgs(setup.groupId, token, target);

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: signatures,
      }),
    ).to.be.revertedWithCustomError(
      spendingLimitPolicy,
      "SpendingLimitInvalidDestination",
    );
  });
  it("should validate isSpendingLimitSorted works, and indeed sorts", async () => {
    const { spendingLimitPolicy } = context;

    // it should return true if only one spending limit
    const response1 = await spendingLimitPolicy.isSpendingLimitSorted([
      spendingLimits[0],
    ]);
    await expect(response1).to.equal(true);

    // it should return false if it is not sorted by time period
    // cannot mutate the array
    const unsortedSpendingLimits = spendingLimits.slice().reverse();
    const response2 = await spendingLimitPolicy.isSpendingLimitSorted(
      unsortedSpendingLimits,
    );
    await expect(response2).to.equal(false);

    // it should return false if it is not sorted by value if time period is same

    const unsortedSpendingLimitsByValue = [
      {
        valueLimit: 10,
        timePeriod: 0, // daily
        approvals: 1,
      },
      {
        valueLimit: 9, // this value limit is lower than previous one
        timePeriod: 0, // daily
        approvals: 1,
      },
    ];

    const response3 = await spendingLimitPolicy.isSpendingLimitSorted(
      unsortedSpendingLimitsByValue,
    );
    await expect(response3).to.equal(false);

    // it should pass even if time period is equal, but it is sorted by value
    const sortedSpendingLimitsByValue = [
      {
        valueLimit: 9,
        timePeriod: 0, // daily
        approvals: 1,
      },
      {
        valueLimit: 10, // this value limit is lower than previous one
        timePeriod: 0, // daily
        approvals: 1,
      },
    ];

    const response4 = await spendingLimitPolicy.isSpendingLimitSorted(
      sortedSpendingLimitsByValue,
    );
    await expect(response4).to.equal(true);
  });
  it("addSpendingLimits: should set to deactivated when no limits have been set", async () => {
    const { spendingLimitPolicy } = context;
    const token = NATIVE_CURRENCY_ADDRESS;
    const setup = await setupPolicyAndSafe(context);
    const policyAddress = await spendingLimitPolicy.getAddress();
    const functionDataAddSpendingLimits =
      context.spendingLimitPolicy.interface.encodeFunctionData(
        "addSpendingLimits",
        [setup.groupId, token, []],
      );
    // Executing spending limits
    await expect(
      execSafeTx(
        setup.safe,
        setup.owners,
        policyAddress,
        0,
        functionDataAddSpendingLimits,
      ),
    )
      .to.emit(spendingLimitPolicy, "SpendingLimitsSet")
      .withArgs(setup.groupId, token, DeactivatedValue, []);
  });
  it("addSpendingLimits: should lead to an execution failure when you pass unsorted spending limits", async () => {
    const { spendingLimitPolicy } = context;
    const token = NATIVE_CURRENCY_ADDRESS;
    const setup = await setupPolicyAndSafe(context);
    const policyAddress = await spendingLimitPolicy.getAddress();
    // cannot mutate it
    const unsortedSpendingLimits = spendingLimits.slice().reverse();
    const functionDataAddSpendingLimits =
      context.spendingLimitPolicy.interface.encodeFunctionData(
        "addSpendingLimits",
        [setup.groupId, token, unsortedSpendingLimits],
      );
    // Executing spending limits
    await expect(
      execSafeTx(
        setup.safe,
        setup.owners,
        policyAddress,
        0,
        functionDataAddSpendingLimits,
      ),
    ).to.not.emit(spendingLimitPolicy, "SpendingLimitsSet");
  });
  it("should successfully test _verifyActiveSpendingLimits", async () => {
    // revert if DEACTIVATED_VALUE
    const { policyManager } = context;
    const policyManagerAddress = await policyManager.getAddress();
    const exposedSpendingLimitPolicy =
      await deployExposedSpendingLimitPolicy(policyManagerAddress);
    await expect(
      exposedSpendingLimitPolicy.verifyActiveSpendingLimits(
        randomBytes32(),
        randomAddress(),
        DeactivatedValue,
        spendingLimits,
      ),
    ).to.be.revertedWithCustomError(
      exposedSpendingLimitPolicy,
      "SpendingLimitEmpty",
    );

    // revert if empty value
    await expect(
      exposedSpendingLimitPolicy.verifyActiveSpendingLimits(
        randomBytes32(),
        randomAddress(),
        EmptyExistenceValue,
        spendingLimits,
      ),
    ).to.be.revertedWithCustomError(
      exposedSpendingLimitPolicy,
      "SpendingLimitEmpty",
    );
    const randomLimitAccessList = randomBytes32();
    // revert if it doesn't match.
    await expect(
      exposedSpendingLimitPolicy.verifyActiveSpendingLimits(
        randomBytes32(),
        randomAddress(),
        randomLimitAccessList,
        spendingLimits,
      ),
    ).to.be.revertedWithCustomError(
      exposedSpendingLimitPolicy,
      "SpendingLimitInvalidProof",
    );
  });

  it("go dummy for me", async () => {
    const { spendingLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(context);
    const safeAddress = await setup.safe.getAddress();
    const tokenContract = await deployErc20Contract([safeAddress], [1000n]);
    const token = await tokenContract.getAddress();
    const target = randomAddress();
    const policyAddress = await spendingLimitPolicy.getAddress();
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 10;

    const transferData = tokenContract.interface.encodeFunctionData(
      "transfer",
      [target, targetSendAmount],
    );

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: token,
        value: 0, // daily limit
        data: transferData,
        operation: CALL,
      },
      transactionIndex: 0,
    };
    const policyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    const delegateHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate,
      setup.groupId,
      action,
    );

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x01",
      }),
    )
      .to.emit(policyManager, "DelegateTxExecutionSuccess")
      .withArgs(safeAddress, setup.delegate, delegateHash);

    const targetBalance = await tokenContract.balanceOf(target);
    expect(targetBalance).to.equal(targetSendAmount);

    let spentByDelegate = await spendingLimitPolicy.getSpentPerTimePeriod(
      safeAddress,
      setup.delegate,
      token,
    );
    expect(spentByDelegate[0]).to.equal(targetSendAmount);
    expect(spentByDelegate[1]).to.equal(targetSendAmount);
    expect(spentByDelegate[2]).to.equal(targetSendAmount);

    // then pause the contract
    await policyManager.connect(owner).pause();

    const PolicyManagerV2 = await ethers.getContractFactory(
      "TestPolicyManagerV2",
    );
    const upgradedContract = (await upgrades.upgradeProxy(
      await policyManager.getAddress(),
      PolicyManagerV2,
    )) as unknown as any;

    // ensure we're pointed to the new contract
    expect(await upgradedContract.addition()).to.equal(true);

    // ensure we didn't destroy spending limit state
    spentByDelegate = await spendingLimitPolicy.getSpentPerTimePeriod(
      safeAddress,
      setup.delegate,
      token,
    );
    expect(spentByDelegate[0]).to.equal(targetSendAmount);
    expect(spentByDelegate[1]).to.equal(targetSendAmount);
    expect(spentByDelegate[2]).to.equal(targetSendAmount);

    await fastForwardTime(SECONDS_PER_DAY + 1);
    spentByDelegate = await spendingLimitPolicy.getSpentPerTimePeriod(
      safeAddress,
      setup.delegate,
      token,
    );

    expect(spentByDelegate[0]).to.equal(0);
    expect(spentByDelegate[1]).to.equal(0);
    expect(spentByDelegate[2]).to.equal(targetSendAmount);
    expect(spentByDelegate[3]).to.equal(targetSendAmount);

    const managerUpgraded = upgradedContract.connect(setup.delegate);
    // const managerUpgraded = policyManager.connect(setup.delegate);

    const actionUpgraded: PolicyTypes.ActionStruct = {
      transaction: {
        to: token,
        value: 0, // daily limit
        data: transferData,
        operation: CALL,
      },
      transactionIndex: 1,
    };
    await expect(
      managerUpgraded.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: actionUpgraded,
        delegateSignature: "0x",
        ownerSignatures: "0x01",
      }),
    ).to.be.revertedWithCustomError(managerUpgraded, "EnforcedPause");

    // then we unpause
    await managerUpgraded.connect(owner).unpause();
    await fastForwardTime(SECONDS_PER_DAY * 32 + 1);
    await expect(
      managerUpgraded.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: policyProofData,
        action: actionUpgraded,
        delegateSignature: "0x",
        ownerSignatures: "0x01",
      }),
    ).to.emit(managerUpgraded, "DelegateTxExecutionSuccess");

    spentByDelegate = await spendingLimitPolicy.getSpentPerTimePeriod(
      safeAddress,
      setup.delegate,
      token,
    );
    expect(spentByDelegate[0]).to.equal(targetSendAmount);
    expect(spentByDelegate[1]).to.equal(targetSendAmount);
    expect(spentByDelegate[2]).to.equal(targetSendAmount);
  });
});

import {
  ContractContext,
  deployContracts,
  deployErc20Contract,
} from "../../utils/deploy";
import { encodeMulti } from "ethers-multisend";

import {
  SpendingLimitStruct,
  PolicyTypes,
} from "../../../typechain-types/contracts/core/policies/SpendingLimitPolicy";
import { AbiCoder } from "ethers";
import { ethers } from "hardhat";
import { expect } from "chai";
import { randomAddress } from "../../utils/random";
import { CALL, execSafeTx, signAndCompressHash } from "../../utils/safe";
import {
  setupPolicyAndSafe,
  sortPolicyAddressesAndProofs,
  sortPolicyAddressesAndProofsForMultiSend,
} from "../../utils/policy";
import {
  AddWhichPolicies,
  FunctionAccess,
  FunctionAccessTupleType,
} from "../../utils/types";
import { updateSpendingLimits } from "../../utils/spendingLimitUtils";

const defaultAbiCoder = AbiCoder.defaultAbiCoder();
let context: ContractContext;

const spendingLimits: SpendingLimitStruct[] = [
  {
    valueLimit: 10,
    timePeriod: 0, // daily
    approvals: 1,
  },
  {
    valueLimit: 11,
    timePeriod: 1, // weekly
    approvals: 2,
  },
  {
    valueLimit: 12,
    timePeriod: 2, // monthly
    approvals: 3,
  },
];

describe("Multiple Policies", function () {
  before(async () => {
    context = await deployContracts();
  });
  beforeEach(async () => {
    const snapshotId = await ethers.provider.send("evm_snapshot", []);
    return async () => {
      await ethers.provider.send("evm_revert", [snapshotId]);
    };
  });

  it("spending limit passes and allowlist policy skips - overall should pass", async () => {
    const { spendingLimitPolicy, policyManager, allowlistPolicy } = context;
    const allowlistPolicyAddress = await allowlistPolicy.getAddress();
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SpendingAndCall,
    );
    const safeAddress = await setup.safe.getAddress();

    const tokenForSpendingContract = await deployErc20Contract(
      [safeAddress],
      [1000n],
    );
    const tokenForSpending = await tokenForSpendingContract.getAddress();
    const target = randomAddress();
    const spendingLimitPolicyAddress = await spendingLimitPolicy.getAddress();
    await updateSpendingLimits(
      setup,
      tokenForSpending,
      spendingLimits,
      [target],
      context,
    );

    const tokenForCallContract = await deployErc20Contract(
      [safeAddress],
      [1000n],
    );
    const tokenForCall = await tokenForCallContract.getAddress();

    const functionSelectorForErc20Transfer =
      tokenForCallContract.interface.getFunction("transfer").selector;
    const functionAccessList: FunctionAccess[] = [
      {
        sig: functionSelectorForErc20Transfer,
        valueLimit: 0n,
        approvals: 0n,
        operation: 0,
      },
    ];

    const setAccessListData = allowlistPolicy.interface.encodeFunctionData(
      "setAccessList",
      [setup.groupId, tokenForCall, functionAccessList], // the token is essentially the "who"
    );

    const policyProofCall = defaultAbiCoder.encode(
      [`${FunctionAccessTupleType}[]`],
      [functionAccessList],
    );
    await execSafeTx(
      setup.safe,
      setup.owners,
      allowlistPolicyAddress,
      0,
      setAccessListData,
    );

    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 12;
    const transferData = tokenForSpendingContract.interface.encodeFunctionData(
      "transfer",
      [target, targetSendAmount],
    );

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: tokenForSpending,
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

    const sorted = sortPolicyAddressesAndProofs(
      [spendingLimitPolicyAddress, allowlistPolicyAddress],
      [policyProof, policyProofCall],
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
        policies: sorted.policies,
        policyProof: sorted.proofs,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: signatures,
      }),
    )
      .to.emit(policyManager, "DelegateTxExecutionSuccess")
      .withArgs(safeAddress, setup.delegate, delegateHash);

    const targetBalance = await tokenForSpendingContract.balanceOf(target);

    expect(targetBalance).to.equal(targetSendAmount);
  });

  it("allowlist policy passes and spending policy skips - overall should pass", async () => {
    const { spendingLimitPolicy, policyManager, allowlistPolicy } = context;
    const allowlistPolicyAddress = await allowlistPolicy.getAddress();
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SpendingAndCall,
    );
    const safeAddress = await setup.safe.getAddress();

    // first set up our spending limit
    const tokenForSpendingContract = await deployErc20Contract(
      [safeAddress],
      [1000n],
    );
    const tokenForSpending = await tokenForSpendingContract.getAddress();
    const target = randomAddress();
    const spendingLimitPolicyAddress = await spendingLimitPolicy.getAddress();
    await updateSpendingLimits(
      setup,
      tokenForSpending,
      spendingLimits,
      [target],
      context,
    );

    const spendingPolicyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );

    // then set up our allowlist policy
    const functionAccessList: FunctionAccess[] = [
      {
        sig: "0x00000000",
        valueLimit: 1000n,
        approvals: 0n,
        operation: 0,
      },
      {
        sig: "0x00000001",
        valueLimit: 1000n,
        approvals: 0n,
        operation: 0,
      },
    ];

    const setAccessListData = allowlistPolicy.interface.encodeFunctionData(
      "setAccessList",
      [setup.groupId, target, functionAccessList],
    );

    const allowlistPolicyProof = defaultAbiCoder.encode(
      [`${FunctionAccessTupleType}[]`],
      [functionAccessList],
    );

    await execSafeTx(
      setup.safe,
      setup.owners,
      allowlistPolicyAddress,
      0,
      setAccessListData,
    );

    // finally make the call which should skip spending limits and then pass allowlistpolicy
    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 12;

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: target,
        value: targetSendAmount,
        data: "0x00000001",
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

    const signers = [setup.owners[0], setup.owners[1]];

    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const sorted = sortPolicyAddressesAndProofs(
      [spendingLimitPolicyAddress, allowlistPolicyAddress],
      [spendingPolicyProof, allowlistPolicyProof],
    );

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: sorted.policies,
        policyProof: sorted.proofs,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: signatures,
      }),
    )
      .to.emit(policyManager, "DelegateTxExecutionSuccess")
      .withArgs(safeAddress, setup.delegate, delegateTxHash);
  });

  it("both allowlistpolicy and spendinglimit skip -- should revert", async () => {
    const { spendingLimitPolicy, policyManager, allowlistPolicy } = context;
    const allowlistPolicyAddress = await allowlistPolicy.getAddress();
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SpendingAndCall,
    );
    const safeAddress = await setup.safe.getAddress();

    // first set up our spending limit
    const tokenForSpendingContract = await deployErc20Contract(
      [safeAddress],
      [1000n],
    );
    const tokenForSpending = await tokenForSpendingContract.getAddress();
    const target = randomAddress();
    const spendingLimitPolicyAddress = await spendingLimitPolicy.getAddress();
    await updateSpendingLimits(
      setup,
      tokenForSpending,
      spendingLimits,
      [target],
      context,
    );

    const spendingPolicyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );

    // then set up our allowlist policy
    const functionAccessList: FunctionAccess[] = [
      {
        sig: "0x00000000",
        valueLimit: 1000n,
        approvals: 0n,
        operation: 0,
      },
      {
        sig: "0x00000001",
        valueLimit: 1000n,
        approvals: 0n,
        operation: 0,
      },
    ];

    const setAccessListData = allowlistPolicy.interface.encodeFunctionData(
      "setAccessList",
      [setup.groupId, target, functionAccessList],
    );

    const allowlistPolicyProof = defaultAbiCoder.encode(
      [`${FunctionAccessTupleType}[]`],
      [functionAccessList],
    );

    await execSafeTx(
      setup.safe,
      setup.owners,
      allowlistPolicyAddress,
      0,
      setAccessListData,
    );

    // finally make the call which should skip spending limits and then pass allowlistpolicy
    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 12;

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: randomAddress(), // SEND IT TO A RANDOM ADDRESS, SHOULD SKIP BOTH ALLOWLIST AND SPENDING
        value: targetSendAmount,
        data: "0x00000001",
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

    const signers = [setup.owners[0], setup.owners[1]];

    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const sorted = sortPolicyAddressesAndProofs(
      [spendingLimitPolicyAddress, allowlistPolicyAddress],
      [spendingPolicyProof, allowlistPolicyProof],
    );

    await expect(
      manager.executeDelegateTx({
        safe: await setup.safe.getAddress(),
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: sorted.policies,
        policyProof: sorted.proofs,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: signatures,
      }),
    ).to.be.revertedWithCustomError(policyManager, "PolicyTxRejected");
  });

  it("allowlistpolicy passes and spendinglimit rejects -- should revert", async () => {
    const { spendingLimitPolicy, policyManager, allowlistPolicy } = context;
    const allowlistPolicyAddress = await allowlistPolicy.getAddress();
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SpendingAndCall,
    );
    const safeAddress = await setup.safe.getAddress();

    const tokenForSpendingContract = await deployErc20Contract(
      [safeAddress],
      [1000n],
    );
    const tokenForSpending = await tokenForSpendingContract.getAddress();
    console.log("token for spending", tokenForSpending);

    // Set up our allowlist policy - allow all functions
    const setContractAccessData = allowlistPolicy.interface.encodeFunctionData(
      "setContractAccess",
      [setup.groupId, tokenForSpending, true],
    );

    const allowlistPolicyProof = defaultAbiCoder.encode(
      [`${FunctionAccessTupleType}[]`],
      [[]],
    );

    await execSafeTx(
      setup.safe,
      setup.owners,
      allowlistPolicyAddress,
      0,
      setContractAccessData,
    );

    // set up our spending limit
    const target = randomAddress();
    console.log("The target is", target);
    const spendingLimitPolicyAddress = await spendingLimitPolicy.getAddress();
    await updateSpendingLimits(
      setup,
      tokenForSpending,
      spendingLimits,
      [target],
      context,
    );

    const spendingPolicyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );

    // finally make the call which should skip spending limits and then pass allowlistpolicy
    const manager = policyManager.connect(setup.delegate);
    const targetSendAmount = 12;

    const transferData = tokenForSpendingContract.interface.encodeFunctionData(
      "transfer",
      [target, targetSendAmount],
    );
    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: tokenForSpending,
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

    const signers = [setup.owners[0]];

    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const sorted = sortPolicyAddressesAndProofs(
      [allowlistPolicyAddress, spendingLimitPolicyAddress],
      [allowlistPolicyProof, spendingPolicyProof],
    );

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: sorted.policies,
        policyProof: sorted.proofs,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: signatures,
      }),
    ).to.be.revertedWith(
      "SignatureValidator: signatures.length >= approvalThreshold * 65",
    );
  });

  it("smart contract call and transfer in same batch call - both should succeed", async () => {
    const { spendingLimitPolicy, policyManager, allowlistPolicy, multiSend } =
      context;
    const allowlistPolicyAddress = await allowlistPolicy.getAddress();
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SpendingAndCall,
    );
    const safeAddress = await setup.safe.getAddress();

    // first set up our spending limit
    const tokenForSpendingContract = await deployErc20Contract(
      [safeAddress],
      [1000n],
    );
    const tokenForSpending = await tokenForSpendingContract.getAddress();

    const target = randomAddress();

    const spendingLimitPolicyAddress = await spendingLimitPolicy.getAddress();
    await updateSpendingLimits(
      setup,
      tokenForSpending,
      spendingLimits,
      [target],
      context,
    );

    const spendingPolicyProof = defaultAbiCoder.encode(
      ["tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)[]"],
      [spendingLimits],
    );

    // then set up our allowlist policy
    const tokenForCallContract = await deployErc20Contract(
      [safeAddress],
      [1000n],
    );
    const tokenForCall = await tokenForCallContract.getAddress();
    const balanceOfCallData = tokenForCallContract.interface.encodeFunctionData(
      "balanceOf",
      [target],
    );
    const functionAccessList: FunctionAccess[] = [
      {
        sig: balanceOfCallData.slice(0, 10),
        valueLimit: 1000n,
        approvals: 0n,
        operation: 0,
      },
    ];

    const setAccessListData = allowlistPolicy.interface.encodeFunctionData(
      "setAccessList",
      [setup.groupId, tokenForCall, functionAccessList],
    );

    await execSafeTx(
      setup.safe,
      setup.owners,
      allowlistPolicyAddress,
      0,
      setAccessListData,
    );

    const allowlistPolicyProof = defaultAbiCoder.encode(
      [`${FunctionAccessTupleType}[]`],
      [functionAccessList],
    );

    const targetSendAmount = 12;
    const transferData = tokenForSpendingContract.interface.encodeFunctionData(
      "transfer",
      [target, targetSendAmount],
    );

    // set up a transfer first
    const transferActionTransaction = {
      to: tokenForSpending,
      value: "0x00",
      data: transferData,
      operation: CALL,
    };

    // and also a smart contract call
    const actionSmartContractTransaction = {
      to: tokenForCall,
      value: "0x00",
      // value: "0x" + parseEther("0.001").toString(16),
      data: balanceOfCallData,
      operation: CALL,
    };

    const encodeMultiData = encodeMulti([
      transferActionTransaction,
      actionSmartContractTransaction,
    ]);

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

    const signers = [setup.owners[0], setup.owners[1], setup.owners[2]];
    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const sorted = sortPolicyAddressesAndProofsForMultiSend(
      [spendingLimitPolicyAddress, allowlistPolicyAddress],
      [
        [spendingPolicyProof, allowlistPolicyProof],
        [spendingPolicyProof, allowlistPolicyProof],
      ],
    );

    const manager = policyManager.connect(setup.delegate);
    await expect(
      manager.executeDelegateTx(
        {
          safe: safeAddress,
          delegate: setup.delegate,
          groupId: setup.groupId,
          policies: sorted.policies,
          policyProof: sorted.proofs,
          action: action,
          delegateSignature: "0x",
          ownerSignatures: signatures,
        },
        {
          gasLimit: 2000000, // This is very important without this the transaction reverts.
        },
      ),
    ).to.emit(policyManager, "DelegateTxExecutionSuccess");

    const targetBalance = await tokenForSpendingContract.balanceOf(target);

    expect(targetBalance).to.equal(targetSendAmount);
  });

  it("should successfully execute for both spending limit and allowlist policy", async () => {
    const { spendingLimitPolicy, policyManager, allowlistPolicy } = context;
    const allowlistPolicyAddress = await allowlistPolicy.getAddress();
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SpendingAndCall,
    );
    const safeAddress = await setup.safe.getAddress();
    const tokenContract = await deployErc20Contract([safeAddress], [1000n]);
    const token = await tokenContract.getAddress();
    const target = randomAddress();
    const spendingLimitPolicyAddress = await spendingLimitPolicy.getAddress();
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);

    const functionSelectorForErc20Transfer =
      tokenContract.interface.getFunction("transfer").selector;
    const functionAccessList: FunctionAccess[] = [
      {
        sig: functionSelectorForErc20Transfer,
        valueLimit: 0n,
        approvals: 0n,
        operation: 0,
      },
    ];

    const setAccessListData = allowlistPolicy.interface.encodeFunctionData(
      "setAccessList",
      [setup.groupId, token, functionAccessList], // the token is essentially the "who"
    );

    const policyProofCall = defaultAbiCoder.encode(
      [`${FunctionAccessTupleType}[]`],
      [functionAccessList],
    );
    await execSafeTx(
      setup.safe,
      setup.owners,
      allowlistPolicyAddress,
      0,
      setAccessListData,
    );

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

    const sorted = sortPolicyAddressesAndProofs(
      [spendingLimitPolicyAddress, allowlistPolicyAddress],
      [policyProof, policyProofCall],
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
        policies: sorted.policies,
        policyProof: sorted.proofs,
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
  it("should fail if you don't setup both policies and try to use it", async () => {
    const { spendingLimitPolicy, policyManager, allowlistPolicy } = context;
    const allowlistPolicyAddress = await allowlistPolicy.getAddress();
    // This is effectively the difference
    const setup = await setupPolicyAndSafe(context, AddWhichPolicies.CallOnly);
    const safeAddress = await setup.safe.getAddress();
    const tokenContract = await deployErc20Contract([safeAddress], [1000n]);
    const token = await tokenContract.getAddress();
    const target = randomAddress();
    const spendingLimitPolicyAddress = await spendingLimitPolicy.getAddress();
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);

    const functionSelectorForErc20Transfer =
      tokenContract.interface.getFunction("transfer").selector;
    const functionAccessList: FunctionAccess[] = [
      {
        sig: functionSelectorForErc20Transfer,
        valueLimit: 0n,
        approvals: 0n,
        operation: 0,
      },
    ];

    const setAccessListData = allowlistPolicy.interface.encodeFunctionData(
      "setAccessList",
      [setup.groupId, token, functionAccessList], // the token is essentially the "who"
    );

    const policyProofCall = defaultAbiCoder.encode(
      [`${FunctionAccessTupleType}[]`],
      [functionAccessList],
    );
    await execSafeTx(
      setup.safe,
      setup.owners,
      allowlistPolicyAddress,
      0,
      setAccessListData,
    );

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

    const sorted = sortPolicyAddressesAndProofs(
      [spendingLimitPolicyAddress, allowlistPolicyAddress],
      [policyProof, policyProofCall],
    );

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: sorted.policies,
        policyProof: sorted.proofs,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: signatures,
      }),
    ).to.be.revertedWithCustomError(policyManager, "InvalidGroupPolicyAccess");
  });
  it("should fail if one of the policies fails", async () => {
    const { spendingLimitPolicy, policyManager, allowlistPolicy } = context;
    const allowlistPolicyAddress = await allowlistPolicy.getAddress();
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SpendingAndCall,
    );
    const safeAddress = await setup.safe.getAddress();
    const tokenContract = await deployErc20Contract([safeAddress], [1000n]);
    const token = await tokenContract.getAddress();
    const target = randomAddress();
    const spendingLimitPolicyAddress = await spendingLimitPolicy.getAddress();
    await updateSpendingLimits(setup, token, spendingLimits, [target], context);

    // Using allowance selector and then doing a transfer, this should fail.
    const functionSelectorForErc20Transfer =
      tokenContract.interface.getFunction("allowance").selector;
    const functionAccessList: FunctionAccess[] = [
      {
        sig: functionSelectorForErc20Transfer,
        valueLimit: 0n,
        approvals: 0n,
        operation: 0,
      },
    ];

    const setAccessListData = allowlistPolicy.interface.encodeFunctionData(
      "setAccessList",
      [setup.groupId, token, functionAccessList], // the token is essentially the "who"
    );

    const policyProofCall = defaultAbiCoder.encode(
      [`${FunctionAccessTupleType}[]`],
      [functionAccessList],
    );
    await execSafeTx(
      setup.safe,
      setup.owners,
      allowlistPolicyAddress,
      0,
      setAccessListData,
    );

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

    const sorted = sortPolicyAddressesAndProofs(
      [spendingLimitPolicyAddress, allowlistPolicyAddress],
      [policyProof, policyProofCall],
    );

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: sorted.policies,
        policyProof: sorted.proofs,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: signatures,
      }),
    ).to.be.revertedWithCustomError(allowlistPolicy, "AllowlistPolicyNotMatch");
  });
});

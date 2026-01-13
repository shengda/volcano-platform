import {
  ContractContext,
  deployContracts,
  deployErc20Contract,
} from "../../utils/deploy";

import { ethers } from "hardhat";
import { setupPolicyAndSafe } from "../../utils/policy";
import {
  PolicyTypes,
  SwapLimitStruct,
} from "../../../typechain-types/contracts/core/policies/SwapLimitPolicy";
import { updateSwapLimits } from "../../utils/swapLimitUtils";
import { MetaTransaction, OperationType, encodeMulti } from "ethers-multisend";
import { CALL, execSafeTx, signAndCompressHash } from "../../utils/safe";
import { AbiCoder } from "ethers";
import { expect } from "chai";
import { AddWhichPolicies } from "../../utils/types";
import { randomAddress } from "../../utils/random";

const defaultAbiCoder = AbiCoder.defaultAbiCoder();
let context: ContractContext;

const MULTISEND_SWAP_LIMIT_PROOF_ABI =
  "tuple(uint256 inputTokenAmount,uint256 outputToken,uint8 timePeriod)[]";

describe("SwapLimitPolicy", () => {
  before(async () => {
    context = await deployContracts();
  });

  beforeEach(async () => {
    const snapshotId = await ethers.provider.send("evm_snapshot", []);
    return async () => {
      await ethers.provider.send("evm_revert", [snapshotId]);
    };
  });

  it("should do an approval and single swap in batch", async () => {
    const { swapLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SwapLimitOnly,
    );
    const safeAddress = await setup.safe.getAddress();
    const swapRouterAddress = await context.swapRouter.getAddress();
    const swapLimitPolicyAddress = await swapLimitPolicy.getAddress();
    const inputToken = await deployErc20Contract([safeAddress], [1000n]);
    const inputTokenAddress = await inputToken.getAddress();
    // Need to award buy token to Test Swap Router
    const outputToken = await deployErc20Contract([swapRouterAddress], [1000n]);
    const outputTokenAddress = await outputToken.getAddress();

    // Set up swap limits with single limit
    const swapLimits: SwapLimitStruct[] = [
      {
        outputToken: outputTokenAddress,
        inputTokenAmount: 1000n,
        timePeriod: 0, // hourly
      },
    ];

    const swapLimitResponse = await updateSwapLimits(
      setup,
      inputTokenAddress,
      swapLimits,
      context,
    );

    expect(swapLimitResponse).to.emit(swapLimitPolicy, "SwapLimitsSet");

    // Set up approval data. Allow Swap Router to transfer on behalf of inputToken
    const approveData = inputToken.interface.encodeFunctionData("approve", [
      swapRouterAddress,
      1000n,
    ]);

    const swapData = context.swapRouter.interface.encodeFunctionData(
      "sellToUniswap",
      [[inputTokenAddress, outputTokenAddress], 1000n, 1000n, false],
    );

    // First transaction is approval
    const transaction1: MetaTransaction = {
      to: inputTokenAddress,
      value: "0x00",
      data: approveData,
      operation: OperationType.Call,
    };
    // Second transaction is the actual calling swap
    const transaction2: MetaTransaction = {
      to: swapRouterAddress,
      value: "0x00",
      data: swapData,
      operation: OperationType.Call,
    };

    const encodeMultiData = encodeMulti([transaction1, transaction2]);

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

    const signers = [setup.owners[0], setup.owners[1], setup.owners[2]];
    const signatures = await signAndCompressHash(signers, delegateTxHash);

    // Setup policy proof for swap limit

    const policyProof = defaultAbiCoder.encode(
      [MULTISEND_SWAP_LIMIT_PROOF_ABI],
      [swapLimits],
    );

    // NOTE: This doesn't work if there is multiple tx that use the same policy
    // const sorted = sortPolicyAddressesAndProofsForMultiSend(
    //   [swapLimitPolicyAddress],
    //   [[policyProof, policyProof]],
    // );

    const proofsData = defaultAbiCoder.encode(
      ["bytes[][]"],
      [[["0x"], [policyProof]]],
    );

    const manager = policyManager.connect(setup.delegate);
    const response = await manager.executeDelegateTx(
      {
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [swapLimitPolicyAddress],
        policyProof: proofsData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: signatures,
      },
      {
        gasLimit: 1000000, // This is very important without this the transaction reverts.
      },
    );

    await response.wait(1);

    const balanceOfSafe = await outputToken.balanceOf(safeAddress);
    console.log(
      `Balance of safe: ${safeAddress} is ${balanceOfSafe} for buy token: ${outputTokenAddress}`,
    );

    const balanceOfSafeSellToken = await inputToken.balanceOf(safeAddress);

    expect(balanceOfSafe).to.equal(1000n);
    expect(balanceOfSafeSellToken).to.equal(0n);
  });
  it("should do an approval and multiple swaps in batch", async () => {
    const { swapLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SwapLimitOnly,
    );
    const safeAddress = await setup.safe.getAddress();
    const swapRouterAddress = await context.swapRouter.getAddress();
    const inputToken = await deployErc20Contract([safeAddress], [2000n]);
    const inputTokenAddress = await inputToken.getAddress();
    // Need to award buy token to Test Swap Router
    const outputToken1 = await deployErc20Contract(
      [swapRouterAddress],
      [1000n],
    );
    const outputToken1Address = await outputToken1.getAddress();
    const outputToken2 = await deployErc20Contract(
      [swapRouterAddress],
      [1000n],
    );
    const outputToken2Address = await outputToken2.getAddress();

    // Set up swap limits with multiple limits, sorted
    const swapLimits: SwapLimitStruct[] = [
      {
        outputToken: outputToken1Address,
        inputTokenAmount: 1000n,
        timePeriod: 1, // daily
      },
      {
        outputToken: outputToken2Address,
        inputTokenAmount: 1000n,
        timePeriod: 1, // daily
      },
    ].sort((a, b) => {
      const intA = BigInt(a.outputToken);
      const intB = BigInt(b.outputToken);
      return intA < intB ? -1 : intA > intB ? 1 : 0;
    });

    const swapLimitResponse = await updateSwapLimits(
      setup,
      inputTokenAddress,
      swapLimits,
      context,
    );

    expect(swapLimitResponse).to.emit(swapLimitPolicy, "SwapLimitsSet");

    // Set up approval data for outputToken, amount for both swaps
    const approveData = inputToken.interface.encodeFunctionData("approve", [
      swapRouterAddress,
      2000n,
    ]);

    const swap1Data = context.swapRouter.interface.encodeFunctionData(
      "sellToUniswap",
      [[inputTokenAddress, outputToken1Address], 1000n, 1000n, false],
    );

    const swap2Data = context.swapRouter.interface.encodeFunctionData(
      "sellToUniswap",
      [[inputTokenAddress, outputToken2Address], 1000n, 1000n, false],
    );

    // First transaction is approval
    const transaction1: MetaTransaction = {
      to: inputTokenAddress,
      value: "0x00",
      data: approveData,
      operation: OperationType.Call,
    };
    // Second transaction is the first swap
    const transaction2: MetaTransaction = {
      to: swapRouterAddress,
      value: "0x00",
      data: swap1Data,
      operation: OperationType.Call,
    };
    // Third transaction is the second swap
    const transaction3: MetaTransaction = {
      to: swapRouterAddress,
      value: "0x00",
      data: swap2Data,
      operation: OperationType.Call,
    };

    const encodeMultiData = encodeMulti([
      transaction1,
      transaction2,
      transaction3,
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

    const policyProof = defaultAbiCoder.encode(
      [MULTISEND_SWAP_LIMIT_PROOF_ABI],
      [swapLimits],
    );
    const proofsData = defaultAbiCoder.encode(
      ["bytes[][]"],
      [[["0x"], [policyProof], [policyProof]]],
    );
    const policyAddress = await context.swapLimitPolicy.getAddress();

    const manager = policyManager.connect(setup.delegate);
    const response = await manager.executeDelegateTx(
      {
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: proofsData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: signatures,
      },
      {
        gasLimit: 2000000, // This is very important without this the transaction reverts.
      },
    );

    await response.wait(1);

    const balanceOfSafeInputToken1 = await outputToken1.balanceOf(safeAddress);
    console.log(
      `Balance of safe: ${safeAddress} is ${balanceOfSafeInputToken1} for inputToken1: ${outputToken1Address}`,
    );
    const balanceOfSafeInputToken2 = await outputToken2.balanceOf(safeAddress);
    console.log(
      `Balance of safe: ${safeAddress} is ${balanceOfSafeInputToken1} for inputToken1: ${outputToken1Address}`,
    );

    const balanceOfSafeInputToken = await inputToken.balanceOf(safeAddress);

    expect(balanceOfSafeInputToken1).to.equal(1000n);
    expect(balanceOfSafeInputToken2).to.equal(1000n);
    expect(balanceOfSafeInputToken).to.equal(0n);
  });
  it("should an approval and swap in separate tx", async () => {
    const { swapLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SwapLimitOnly,
    );
    const safeAddress = await setup.safe.getAddress();
    const swapRouterAddress = await context.swapRouter.getAddress();
    const inputToken = await deployErc20Contract([safeAddress], [1000n]);
    const inputTokenAddress = await inputToken.getAddress();
    // Need to award buy token to Test Swap Router
    const outputToken = await deployErc20Contract([swapRouterAddress], [1000n]);
    const outputTokenAddress = await outputToken.getAddress();

    const swapLimits: SwapLimitStruct[] = [
      {
        outputToken: outputTokenAddress,
        inputTokenAmount: 1000n,
        timePeriod: 0, // hourly
      },
    ];

    const swapLimitResponse = await updateSwapLimits(
      setup,
      inputTokenAddress,
      swapLimits,
      context,
    );

    expect(swapLimitResponse).to.emit(swapLimitPolicy, "SwapLimitsSet");

    // First approve in single tx
    const approveData = inputToken.interface.encodeFunctionData("approve", [
      swapRouterAddress,
      1000n,
    ]);

    const approveAction: PolicyTypes.ActionStruct = {
      transaction: {
        to: inputTokenAddress,
        value: 0,
        data: approveData,
        operation: CALL,
      },
      transactionIndex: 0,
    };

    const approveDelegateTxHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate.address,
      setup.groupId,
      approveAction,
    );

    const signers = [setup.owners[0], setup.owners[1], setup.owners[2]];
    const approveSignatures = await signAndCompressHash(
      signers,
      approveDelegateTxHash,
    );

    const approveProofData = defaultAbiCoder.encode(["bytes[]"], [["0x"]]);
    const policyAddress = await context.swapLimitPolicy.getAddress();

    const manager = policyManager.connect(setup.delegate);
    await manager.executeDelegateTx(
      {
        safe: safeAddress,
        delegate: setup.delegate,
        groupId: setup.groupId,
        policies: [policyAddress],
        policyProof: approveProofData,
        action: approveAction,
        delegateSignature: "0x",
        ownerSignatures: approveSignatures,
      },
      {
        gasLimit: 1000000, // This is very important without this the transaction reverts.
      },
    );

    // Now swap in single tx
    const swapData = context.swapRouter.interface.encodeFunctionData(
      "sellToUniswap",
      [[inputTokenAddress, outputTokenAddress], 1000n, 1000n, false],
    );

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: swapRouterAddress,
        value: 0,
        data: swapData,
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

    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const policyProof = defaultAbiCoder.encode(
      [MULTISEND_SWAP_LIMIT_PROOF_ABI],
      [swapLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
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

    const balanceOfSafe = await outputToken.balanceOf(safeAddress);
    console.log(
      `Balance of safe: ${safeAddress} is ${balanceOfSafe} for buy token: ${outputTokenAddress}`,
    );

    const balanceOfSafeInputToken = await inputToken.balanceOf(safeAddress);

    expect(balanceOfSafe).to.equal(1000n);
    expect(balanceOfSafeInputToken).to.equal(0n);
  });
  it("should fail if attempting to swap to different address than exchange proxy", async () => {
    const { swapLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SwapLimitOnly,
    );
    const safeAddress = await setup.safe.getAddress();
    const swapRouterAddress = await context.swapRouter.getAddress();
    const inputToken = await deployErc20Contract([safeAddress], [1000n]);
    const inputTokenAddress = await inputToken.getAddress();
    // Need to award buy token to Test Swap Router
    const outputToken = await deployErc20Contract([swapRouterAddress], [1000n]);
    const outputTokenAddress = await outputToken.getAddress();

    const swapLimits: SwapLimitStruct[] = [
      {
        outputToken: outputTokenAddress,
        inputTokenAmount: 1000n,
        timePeriod: 0, // hourly
      },
    ];

    const swapLimitResponse = await updateSwapLimits(
      setup,
      inputTokenAddress,
      swapLimits,
      context,
    );

    expect(swapLimitResponse).to.emit(swapLimitPolicy, "SwapLimitsSet");

    const swapData = context.swapRouter.interface.encodeFunctionData(
      "sellToUniswap",
      [[inputTokenAddress, outputTokenAddress], 1000n, 1000n, false],
    );

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: randomAddress(),
        value: 0,
        data: swapData,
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

    const signers = [setup.owners[0], setup.owners[1], setup.owners[2]];
    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const policyProof = defaultAbiCoder.encode(
      [MULTISEND_SWAP_LIMIT_PROOF_ABI],
      [swapLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    const policyAddress = await context.swapLimitPolicy.getAddress();

    const manager = policyManager.connect(setup.delegate);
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
    ).to.be.revertedWithCustomError(swapLimitPolicy, "SwapLimitsInvalidProxy");
  });
  it("should fail if swap exceeds limit", async () => {
    const { swapLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SwapLimitOnly,
    );
    const safeAddress = await setup.safe.getAddress();
    const swapRouterAddress = await context.swapRouter.getAddress();
    const inputToken = await deployErc20Contract([safeAddress], [1000n]);
    const inputTokenAddress = await inputToken.getAddress();
    // Need to award buy token to Test Swap Router
    const outputToken = await deployErc20Contract([swapRouterAddress], [1000n]);
    const outputTokenAddress = await outputToken.getAddress();

    const swapLimits: SwapLimitStruct[] = [
      {
        outputToken: outputTokenAddress,
        inputTokenAmount: 1000n,
        timePeriod: 0, // hourly
      },
    ];

    const swapLimitResponse = await updateSwapLimits(
      setup,
      inputTokenAddress,
      swapLimits,
      context,
    );

    expect(swapLimitResponse).to.emit(swapLimitPolicy, "SwapLimitsSet");

    const swapData = context.swapRouter.interface.encodeFunctionData(
      "sellToUniswap",
      [[inputTokenAddress, outputTokenAddress], 1001n, 1000n, false],
    );

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: swapRouterAddress,
        value: 0,
        data: swapData,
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

    const signers = [setup.owners[0], setup.owners[1], setup.owners[2]];
    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const policyProof = defaultAbiCoder.encode(
      [MULTISEND_SWAP_LIMIT_PROOF_ABI],
      [swapLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    const policyAddress = await context.swapLimitPolicy.getAddress();

    const manager = policyManager.connect(setup.delegate);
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
    ).to.be.revertedWithCustomError(swapLimitPolicy, "SwapLimitsExceeded");
  });
  it("should fail due to attempting to approve address thats not exchange proxy", async () => {
    const { swapLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SwapLimitOnly,
    );
    const safeAddress = await setup.safe.getAddress();
    const swapRouterAddress = await context.swapRouter.getAddress();
    const inputToken = await deployErc20Contract([safeAddress], [1000n]);
    const inputTokenAddress = await inputToken.getAddress();
    const outputToken = await deployErc20Contract([swapRouterAddress], [1000n]);
    const outputTokenAddress = await outputToken.getAddress();

    const swapLimits: SwapLimitStruct[] = [
      {
        outputToken: outputTokenAddress,
        inputTokenAmount: 1000n,
        timePeriod: 0, // hourly
      },
    ];

    const swapLimitResponse = await updateSwapLimits(
      setup,
      inputTokenAddress,
      swapLimits,
      context,
    );

    expect(swapLimitResponse).to.emit(swapLimitPolicy, "SwapLimitsSet");

    const approveData = inputToken.interface.encodeFunctionData("approve", [
      randomAddress(),
      1000n,
    ]);

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: inputTokenAddress,
        value: 0,
        data: approveData,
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

    const signers = [setup.owners[0], setup.owners[1], setup.owners[2]];
    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const proofsData = defaultAbiCoder.encode(["bytes[]"], [["0x"]]);
    const policyAddress = await context.swapLimitPolicy.getAddress();

    const manager = policyManager.connect(setup.delegate);
    await expect(
      manager.executeDelegateTx(
        {
          safe: safeAddress,
          delegate: setup.delegate,
          groupId: setup.groupId,
          policies: [policyAddress],
          policyProof: proofsData,
          action: action,
          delegateSignature: "0x",
          ownerSignatures: signatures,
        },
        {
          gasLimit: 1000000, // This is very important without this the transaction reverts.
        },
      ),
    ).to.be.revertedWithCustomError(policyManager, "PolicyTxRejected");
  });
  it("should fail due to attempting to approve token that does not have limits set", async () => {
    const { policyManager } = context;
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SwapLimitOnly,
    );
    const safeAddress = await setup.safe.getAddress();
    const inputToken = await deployErc20Contract([safeAddress], [1000n]);
    const inputTokenAddress = await inputToken.getAddress();
    const swapRouterAddress = await context.swapRouter.getAddress();

    const approveData = inputToken.interface.encodeFunctionData("approve", [
      swapRouterAddress,
      1000n,
    ]);

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: inputTokenAddress,
        value: 0,
        data: approveData,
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

    const signers = [setup.owners[0], setup.owners[1], setup.owners[2]];
    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const proofsData = defaultAbiCoder.encode(["bytes[]"], [["0x"]]);
    const policyAddress = await context.swapLimitPolicy.getAddress();

    const manager = policyManager.connect(setup.delegate);
    await expect(
      manager.executeDelegateTx(
        {
          safe: safeAddress,
          delegate: setup.delegate,
          groupId: setup.groupId,
          policies: [policyAddress],
          policyProof: proofsData,
          action: action,
          delegateSignature: "0x",
          ownerSignatures: signatures,
        },
        {
          gasLimit: 1000000, // This is very important without this the transaction reverts.
        },
      ),
    ).to.be.revertedWithCustomError(policyManager, "PolicyTxRejected");
  });
  it("should fail due to a deactivated policy type", async () => {
    const { swapLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SwapLimitOnly,
    );
    const safeAddress = await setup.safe.getAddress();
    const swapRouterAddress = await context.swapRouter.getAddress();
    const inputToken = await deployErc20Contract([safeAddress], [1000n]);
    const inputTokenAddress = await inputToken.getAddress();
    // Need to award buy token to Test Swap Router
    const outputToken = await deployErc20Contract([swapRouterAddress], [1000n]);
    const outputTokenAddress = await outputToken.getAddress();

    // Set up approval data. Allow Swap Router to transfer on behalf of sellToken against the safe
    const approveData = inputToken.interface.encodeFunctionData("approve", [
      swapRouterAddress,
      1000n,
    ]);

    await execSafeTx(
      setup.safe,
      setup.owners,
      inputTokenAddress,
      0,
      approveData,
    );

    const swapData = context.swapRouter.interface.encodeFunctionData(
      "sellToUniswap",
      [[inputTokenAddress, outputTokenAddress], 1000n, 1000n, false],
    );
    // Remove the swap limit
    const swapLimitResponse = await updateSwapLimits(
      setup,
      inputTokenAddress,
      [],
      context,
    );
    expect(swapLimitResponse).to.emit(swapLimitPolicy, "SwapLimitsSet");

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: swapRouterAddress,
        value: 0,
        data: swapData,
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

    const signers = [setup.owners[0], setup.owners[1], setup.owners[2]];
    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const policyProof = defaultAbiCoder.encode(
      [MULTISEND_SWAP_LIMIT_PROOF_ABI],
      [[]],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    const policyAddress = await context.swapLimitPolicy.getAddress();
    const manager = policyManager.connect(setup.delegate);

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
    ).to.be.revertedWithCustomError(swapLimitPolicy, "SwapLimitsDeactivated");
  });
  it("should fail due to not having a swap limit set", async () => {
    const { swapLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SwapLimitOnly,
    );
    const safeAddress = await setup.safe.getAddress();
    const swapRouterAddress = await context.swapRouter.getAddress();
    const inputToken = await deployErc20Contract([safeAddress], [1000n]);
    const inputTokenAddress = await inputToken.getAddress();
    // Need to award buy token to Test Swap Router
    const outputToken = await deployErc20Contract([swapRouterAddress], [1000n]);
    const outputTokenAddress = await outputToken.getAddress();

    const swapLimits: SwapLimitStruct[] = [
      {
        outputToken: outputTokenAddress,
        inputTokenAmount: 1000n,
        timePeriod: 0, // hourly
      },
    ];

    const swapData = context.swapRouter.interface.encodeFunctionData(
      "sellToUniswap",
      [[inputTokenAddress, outputTokenAddress], 1000n, 1000n, false],
    );

    const manager = policyManager.connect(setup.delegate);

    const signers = [setup.owners[0], setup.owners[1], setup.owners[2]];

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: swapRouterAddress,
        value: 0, // weekly limit
        data: swapData,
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

    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const policyProof = defaultAbiCoder.encode(
      [MULTISEND_SWAP_LIMIT_PROOF_ABI],
      [swapLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    const policyAddress = await context.swapLimitPolicy.getAddress();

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
    ).to.be.revertedWithCustomError(swapLimitPolicy, "SwapLimitsEmpty");
  });
  it("should fail due to sending an incorrect policy proof", async () => {
    const { swapLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SwapLimitOnly,
    );
    const safeAddress = await setup.safe.getAddress();
    const swapRouterAddress = await context.swapRouter.getAddress();
    const inputToken = await deployErc20Contract([safeAddress], [1000n]);
    const inputTokenAddress = await inputToken.getAddress();
    // Need to award buy token to Test Swap Router
    const outputToken = await deployErc20Contract([swapRouterAddress], [1000n]);
    const outputTokenAddress = await outputToken.getAddress();

    const swapData = context.swapRouter.interface.encodeFunctionData(
      "sellToUniswap",
      [[inputTokenAddress, outputTokenAddress], 1000n, 1000n, false],
    );

    const swapLimits: SwapLimitStruct[] = [
      {
        outputToken: outputTokenAddress,
        inputTokenAmount: 1000n,
        timePeriod: 0, // hourly
      },
    ];

    const swapLimitResponse = await updateSwapLimits(
      setup,
      inputTokenAddress,
      swapLimits,
      context,
    );
    expect(swapLimitResponse).to.emit(swapLimitPolicy, "SwapLimitsSet");

    const manager = policyManager.connect(setup.delegate);

    const signers = [setup.owners[0], setup.owners[1], setup.owners[2]];

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: swapRouterAddress,
        value: 0, // weekly limit
        data: swapData,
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

    const signatures = await signAndCompressHash(signers, delegateTxHash);
    const invalidSwapLimits: SwapLimitStruct[] = [
      {
        outputToken: outputTokenAddress,
        inputTokenAmount: 1001n,
        timePeriod: 0, // hourly
      },
    ];

    const policyProof = defaultAbiCoder.encode(
      [MULTISEND_SWAP_LIMIT_PROOF_ABI],
      [invalidSwapLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    const policyAddress = await context.swapLimitPolicy.getAddress();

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
    ).to.be.revertedWithCustomError(swapLimitPolicy, "SwapLimitsInvalidProof");
  });

  it("should fail due to an incorrect trading pair provided", async () => {
    const { swapLimitPolicy, policyManager } = context;
    const setup = await setupPolicyAndSafe(
      context,
      AddWhichPolicies.SwapLimitOnly,
    );
    const safeAddress = await setup.safe.getAddress();
    const swapRouterAddress = await context.swapRouter.getAddress();
    const inputToken = await deployErc20Contract([safeAddress], [1000n]);
    const inputTokenAddress = await inputToken.getAddress();
    // Need to award buy token to Test Swap Router
    const outputToken = await deployErc20Contract([swapRouterAddress], [1000n]);
    const outputTokenAddress = await outputToken.getAddress();

    const swapLimits: SwapLimitStruct[] = [
      {
        outputToken: outputTokenAddress,
        inputTokenAmount: 1000n,
        timePeriod: 0, // hourly
      },
    ];

    const swapData = context.swapRouter.interface.encodeFunctionData(
      "sellToUniswap",
      [[inputTokenAddress, randomAddress()], 1000n, 1000n, false],
    );

    const swapLimitResponse = await updateSwapLimits(
      setup,
      inputTokenAddress,
      swapLimits,
      context,
    );

    expect(swapLimitResponse).to.emit(swapLimitPolicy, "SwapLimitsSet");

    const manager = policyManager.connect(setup.delegate);

    const signers = [setup.owners[0], setup.owners[1], setup.owners[2]];

    const action: PolicyTypes.ActionStruct = {
      transaction: {
        to: swapRouterAddress,
        value: 0,
        data: swapData,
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

    const signatures = await signAndCompressHash(signers, delegateTxHash);

    const policyProof = defaultAbiCoder.encode(
      [MULTISEND_SWAP_LIMIT_PROOF_ABI],
      [swapLimits],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    const policyAddress = await context.swapLimitPolicy.getAddress();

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
    ).to.be.revertedWithCustomError(swapLimitPolicy, "SwapLimitsInvalidPair");
  });
});

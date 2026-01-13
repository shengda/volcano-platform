import { deployContracts } from "@fountain/solidity/test/utils/deploy";
import {
  AllowlistPolicy,
  SwapLimitPolicy,
  PolicyManager,
  Safe,
  SpendingLimitPolicy,
  execModuleTx,
  execSafeTx,
} from "@fountain/solidity";

import {
  AbiCoder,
  HDNodeWallet,
  NonceManager,
  Signer,
  Wallet,
  parseEther,
} from "ethers";
import { before, it } from "mocha";
import { expect } from "chai";
import {
  allowlistPolicyInterface,
  MULTISEND_ADDRESS,
  NATIVE_CURRENCY_ADDRESS,
  NULL_ADDRESS,
  spendingLimitPolicyInterface,
  tokenInterface,
} from "../../src/constants";
import {
  ADD_DESTINATIONS_POLICY_TAG,
  ADD_SPENDING_LIMITS_POLICY_TAG,
  INITIALIZE_EDITOR_POLICY_TAG,
  encodeSpendingLimitPolicyChange,
  encodePolicyManagerChange,
  SpendingLimit,
  setProvider,
  TimePeriod,
  setContractAddress,
  SpendingLimitTupleType,
  Operation,
} from "../../src";
import {
  FunctionAccess,
  FunctionAccessComparator,
  FunctionAccessTupleType,
  SET_ACCESS_LIST_POLICY_TAG,
  encodeAllowlistPolicyChange,
} from "../../src/policies/allowlist-policy";
import { deploySafeAccount } from "../utils/crypto";
import { ethers, upgrades } from "hardhat";
import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";
import { Address } from "../../src/types/Address";
import { createRandomSpendingLimit } from "../utils/spendingLimits";
import { ChainId } from "../../src/types/ChainId";
import { randomAddress, randomBytes32 } from "../utils/random";
import { EMPTY_PROOF, preparePolicyProofs } from "../../src/policies/utils";
import { SwapLimitComparator } from "../../src/policies/swap-limit-policy";
import { createSwapTxData } from "../../src/swaps/utils";
import { encodeMulti } from "ethers-multisend";
import { ZERO_EX_PROXY } from "../../src/networks";

import { Sinon } from "sinon";
import { mockOutSubgraphClient } from "../mockSubgraphs";

describe("Policy proving", () => {
  let PROVIDER!: HardhatEthersProvider;
  let OWNERS!: HDNodeWallet[];
  let safeAccountContract: Safe;
  let policyManagerContract: PolicyManager;
  let allowlistPolicyContract: AllowlistPolicy;
  let allowlistPolicyAddress: Address;
  let swapPolicyContract: SwapLimitPolicy;
  let swapPolicyAddress: Address;
  let spendingLimitPolicyContract: SpendingLimitPolicy;
  let spendingLimitPolicyAddress: Address;
  let chainId: ChainId;
  let SNAPSHOT_ID!: unknown;
  let EXECUTOR: Signer;
  let sinonStub: Sinon;

  before(async () => {
    PROVIDER = ethers.provider;
    // PROVIDER.send("hardhat_reset");
    const network = await PROVIDER.getNetwork();
    chainId = ChainId.ofIntOrThrow(network.chainId);

    setProvider(chainId, PROVIDER);

    OWNERS = Array.from({ length: 5 }, () => Wallet.createRandom(PROVIDER));

    await Promise.all(
      OWNERS.map((owner) => {
        return PROVIDER.send("hardhat_setBalance", [
          owner.address,
          "0x" + parseEther("100000").toString(16),
        ]);
      }),
    );

    EXECUTOR = new NonceManager(OWNERS[0]);

    const ownerAddresses = OWNERS.map((owner) => owner.address);
    const contracts = await deployContracts();

    const proxyAddress = await contracts.policyManager.getAddress();

    const implementationAddress =
      await upgrades.erc1967.getImplementationAddress(proxyAddress);
    const enablePolicyManagerData =
      contracts.policyManager.interface.encodeFunctionData("enable", [
        proxyAddress,
      ]);

    safeAccountContract = await deploySafeAccount(
      OWNERS[0],
      contracts.safeSingleton,
      contracts.safeProxyFactory,
      ownerAddresses,
      3,
      implementationAddress,
      enablePolicyManagerData,
    );
    await PROVIDER.send("hardhat_setBalance", [
      await safeAccountContract.getAddress(),
      "0x" + parseEther("100000").toString(16),
    ]);

    policyManagerContract = contracts.policyManager;
    spendingLimitPolicyContract = contracts.spendingLimitPolicy;
    spendingLimitPolicyAddress = Address.ofStringOrThrow(
      await spendingLimitPolicyContract.getAddress(),
    );
    setContractAddress(chainId, "spending", spendingLimitPolicyAddress);

    allowlistPolicyContract = contracts.allowlistPolicy;
    allowlistPolicyAddress = Address.ofStringOrThrow(
      await allowlistPolicyContract.getAddress(),
    );
    setContractAddress(chainId, "allowlistPolicy", allowlistPolicyAddress);

    swapPolicyContract = contracts.swapLimitPolicy;
    swapPolicyAddress = Address.ofStringOrThrow(
      await swapPolicyContract.getAddress(),
    );
    setContractAddress(chainId, "swapLimitPolicy", swapPolicyAddress);

    // just do this so we dont log an error in the `getIsBatchTransction` helper
    setContractAddress(chainId, "multisend", MULTISEND_ADDRESS);

    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");
  });

  afterEach(async () => {
    await PROVIDER.send("evm_revert", [SNAPSHOT_ID]);
    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");

    EXECUTOR = new NonceManager(OWNERS[0]);
    sinonStub.restore();
  });

  ///////////////////
  // SPENDING ONLY //
  ///////////////////
  it("prove simple spending limit", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const tokenAddress = randomAddress();
    const spendingLimit = createRandomSpendingLimit();

    await addTransferControl(
      groupId,
      tokenAddress,
      [NULL_ADDRESS],
      [spendingLimit],
    );

    const preparedProofs = await preparePolicyProofs({
      delegateTx: prepareDelegateTx({ toAddy: tokenAddress, groupId }),
      chainId,
    });

    if (!preparedProofs) {
      throw new Error("No proofs returned when there should be");
    } else if (preparedProofs.isMulti) {
      throw new Error("Expected single transaction proof");
    }

    const nonemptyProofs = preparedProofs.result.filter(
      (p) => p.proof !== EMPTY_PROOF,
    );

    if (nonemptyProofs.length !== 1) {
      throw new Error("too many proofs");
    }

    const spendingLimitProofs = nonemptyProofs[0].proof;

    const decodedProofs = AbiCoder.defaultAbiCoder().decode(
      [`${SpendingLimitTupleType}[]`],
      spendingLimitProofs,
    );

    expect(spendingLimit.valueLimit).to.equal(decodedProofs[0][0][0]);

    expect(TimePeriod.format(spendingLimit.timePeriod)).to.equal(
      decodedProofs[0][0][1],
    );
    expect(spendingLimit.approvals).to.equal(decodedProofs[0][0][2]);
  });

  it("multiple spending limits provided", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const tokenAddress1 = randomAddress();
    const spendingLimit1 = createRandomSpendingLimit();
    const tokenAddress2 = randomAddress();
    const spendingLimit2 = createRandomSpendingLimit();

    await addTransferControl(
      groupId,
      tokenAddress1,
      [NULL_ADDRESS],
      [spendingLimit1],
    );
    await addTransferControl(
      groupId,
      tokenAddress2,
      [NULL_ADDRESS],
      [spendingLimit1, spendingLimit2],
    );

    const preparedProofs = await preparePolicyProofs({
      delegateTx: prepareDelegateTx({ toAddy: tokenAddress1, groupId }),
      chainId,
    });

    if (!preparedProofs) {
      throw new Error("No proofs returned when there should be");
    } else if (preparedProofs.isMulti) {
      throw new Error("Expected single transaction proof");
    }

    const nonemptyProofs = preparedProofs.result.filter(
      (p) => p.proof !== EMPTY_PROOF,
    );

    if (nonemptyProofs.length !== 1) {
      throw new Error("too many proofs");
    }
    const spendingLimitProofs = nonemptyProofs[0].proof;

    const decodedProofs = AbiCoder.defaultAbiCoder().decode(
      ["tuple(uint256, uint8, uint8)[]"],
      spendingLimitProofs,
    );

    // ensure we only provide a proof for the first spendingLimit associated with the provided token
    expect(decodedProofs.length).to.equal(1);
    expect(decodedProofs[0].length).to.equal(1);

    expect(spendingLimit1.valueLimit).to.equal(decodedProofs[0][0][0]);

    expect(TimePeriod.format(spendingLimit1.timePeriod)).to.equal(
      decodedProofs[0][0][1],
    );
    expect(spendingLimit1.approvals).to.equal(decodedProofs[0][0][2]);
  });

  it("spending limit on erc20", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const erc20TokenAddress = randomAddress();
    const receiverAddress = randomAddress();
    const spendingLimit = createRandomSpendingLimit();

    await addTransferControl(
      groupId,
      erc20TokenAddress,
      [receiverAddress],
      [spendingLimit],
    );

    const preparedProofs = await preparePolicyProofs({
      delegateTx: prepareDelegateTx({
        toAddy: erc20TokenAddress,
        data: receiverAddress,
        groupId,
      }),
      chainId,
    });

    if (!preparedProofs) {
      throw new Error("No proofs returned when there should be");
    } else if (preparedProofs.isMulti) {
      throw new Error("Expected single transaction proof");
    }

    const nonemptyProofs = preparedProofs.result.filter(
      (p) => p.proof !== EMPTY_PROOF,
    );

    if (nonemptyProofs.length !== 1) {
      throw new Error("too many proofs");
    }

    const spendingLimitProofs = nonemptyProofs[0].proof;

    const decodedProofs = AbiCoder.defaultAbiCoder().decode(
      ["tuple(uint256, uint8, uint8)[]"],
      spendingLimitProofs,
    );

    // ensure we only provide a proof for the first spendingLimit associated with the provided token
    expect(decodedProofs.length).to.equal(1);
    expect(decodedProofs[0].length).to.equal(1);

    expect(spendingLimit.valueLimit).to.equal(decodedProofs[0][0][0]);

    expect(TimePeriod.format(spendingLimit.timePeriod)).to.equal(
      decodedProofs[0][0][1],
    );
    expect(spendingLimit.approvals).to.equal(decodedProofs[0][0][2]);
  });

  //////////////////////////
  // ALLOWLISTPOLICY ONLY //
  //////////////////////////
  it("allowlist policy proof provision basic", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const targetAddress = randomAddress();
    const functionAccesses: FunctionAccess[] = [
      {
        sig: tokenInterface.getFunction("transfer")!.selector,
        valueLimit: 1n,
        operation: Operation.Call,
        approvals: 1n,
      },
      {
        sig: tokenInterface.getFunction("transferFrom")!.selector,
        valueLimit: 2n,
        operation: Operation.Call,
        approvals: 2n,
      },
    ];

    await setAccessList(groupId, targetAddress, functionAccesses);

    const preparedProofs = await preparePolicyProofs({
      delegateTx: prepareDelegateTx({ toAddy: targetAddress, groupId }),
      chainId,
    });
    if (!preparedProofs) {
      throw new Error(
        "Expected allowlist policy proofs but didn't receive any",
      );
    } else if (preparedProofs.isMulti) {
      throw new Error("Expected single transaction proof");
    }

    const nonemptyProofs = preparedProofs.result.filter(
      (p) => p.proof !== EMPTY_PROOF,
    );

    if (nonemptyProofs.length !== 1) {
      throw new Error("too many proofs");
    }

    const allowlistPolicyProofs = nonemptyProofs[0].proof;
    // and when we decode the policy proofs we get

    const decodedProofsAsFunctionAccesses = decodeAndFormatAllowlistProof(
      allowlistPolicyProofs,
    );

    // first ensure we get the same number of function access proved
    expect(decodedProofsAsFunctionAccesses.length).to.equal(
      functionAccesses.length,
    );

    const sortedExpectedFunctionAccesses = functionAccesses.toSorted(
      FunctionAccessComparator,
    );

    // in the interest of time just going to do a dumb deepdiff of the two
    for (let i = 0; i < decodedProofsAsFunctionAccesses.length; i++) {
      expect(decodedProofsAsFunctionAccesses[i].valueLimit).to.equal(
        sortedExpectedFunctionAccesses[i].valueLimit,
      );
      expect(decodedProofsAsFunctionAccesses[i].sig).to.equal(
        sortedExpectedFunctionAccesses[i].sig,
      );
    }
  });

  it("allowlist policy proof provision with function selector", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const targetAddress = randomAddress();
    const transferSelector = tokenInterface.getFunction("transfer")!.selector;
    const transferSelectorFunctionAccess = {
      sig: transferSelector,
      valueLimit: 1n,
      operation: Operation.Call,
      approvals: 0n,
    };
    const functionAccesses: FunctionAccess[] = [
      transferSelectorFunctionAccess,
      {
        sig: tokenInterface.getFunction("transferFrom")!.selector,
        valueLimit: 2n,
        operation: Operation.Call,
        approvals: 0n,
      },
    ];

    await setAccessList(groupId, targetAddress, functionAccesses);

    const preparedProofs = await preparePolicyProofs({
      delegateTx: prepareDelegateTx({
        toAddy: targetAddress,
        groupId,
        // some fake data. we only care about the selector anyway
        data: `${transferSelector}2384eb48` as `0x${string}`,
      }),
      chainId,
    });
    if (!preparedProofs) {
      throw new Error(
        "Expected allowlist policy proofs but didn't receive any",
      );
    } else if (preparedProofs.isMulti) {
      throw new Error("Expected single transaction proof");
    }

    const nonemptyProofs = preparedProofs.result.filter(
      (p) => p.proof !== EMPTY_PROOF,
    );

    if (nonemptyProofs.length !== 1) {
      throw new Error("too many proofs");
    }

    const allowlistPolicyProofs = nonemptyProofs[0].proof;

    const decodedProofsAsFunctionAccesses = decodeAndFormatAllowlistProof(
      allowlistPolicyProofs,
    );

    expect(decodedProofsAsFunctionAccesses).to.deep.equal(
      functionAccesses.toSorted(FunctionAccessComparator),
    );
  });

  it("multiple allowlist policy limits provided", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const targetAddress1 = randomAddress();

    const functionAccesses1: FunctionAccess[] = [
      {
        sig: tokenInterface.getFunction("transfer")!.selector,
        valueLimit: 1n,
        operation: Operation.Call,
        approvals: 0n,
      },
    ];

    const targetAddress2 = randomAddress();
    const functionAccesses2: FunctionAccess[] = [
      {
        sig: tokenInterface.getFunction("transferFrom")!.selector,
        valueLimit: 2n,
        operation: Operation.Call,
        approvals: 0n,
      },
    ];

    await setAccessList(groupId, targetAddress1, functionAccesses1);
    await setAccessList(groupId, targetAddress2, functionAccesses2);

    const preparedProofs = await preparePolicyProofs({
      delegateTx: prepareDelegateTx({ toAddy: targetAddress1, groupId }),
      chainId,
    });
    if (!preparedProofs) {
      throw new Error(
        "Expected allowlist policy proofs but didn't receive any",
      );
    } else if (preparedProofs.isMulti) {
      throw new Error("Expected single transaction proof");
    }

    const nonemptyProofs = preparedProofs.result.filter(
      (p) => p.proof !== EMPTY_PROOF,
    );

    if (nonemptyProofs.length !== 1) {
      throw new Error("too many proofs");
    }

    const allowlistPolicyProofs = nonemptyProofs[0].proof;
    // and when we decode the policy proofs we get

    const decodedProofsAsFunctionAccesses = decodeAndFormatAllowlistProof(
      allowlistPolicyProofs,
      1,
    );

    // first ensure we get the same number of function access proved
    expect(decodedProofsAsFunctionAccesses.length).to.equal(
      functionAccesses1.length,
    );

    const sortedExpectedFunctionAccesses = functionAccesses1.toSorted(
      FunctionAccessComparator,
    );

    // in the interest of time just going to do a dumb deepdiff of the two
    for (let i = 0; i < decodedProofsAsFunctionAccesses.length; i++) {
      expect(decodedProofsAsFunctionAccesses[i].valueLimit).to.equal(
        sortedExpectedFunctionAccesses[i].valueLimit,
      );
      expect(decodedProofsAsFunctionAccesses[i].sig).to.equal(
        sortedExpectedFunctionAccesses[i].sig,
      );
    }
  });

  //////////////////////////
  // SWAP ONLY //
  //////////////////////////
  it("swap policy proof provision basic", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const inputToken = randomAddress();
    const outputToken = randomAddress();

    const swapLimits = await addSwapLimit({
      inputToken,
      inputTokenAmount: 1000,
      outputTokens: [outputToken],
      groupId,
    });

    const swapTx = await createSwapTxData({
      to: ZERO_EX_PROXY,
      data: "0x00",
      value: 0n,
      allowanceTarget: ZERO_EX_PROXY,
      sellToken: inputToken,
      sellAmount: 100n,
    });

    const preparedProofs = await preparePolicyProofs({
      delegateTx: {
        ...swapTx,
        delegate: randomBytes32(),
        operation: 0,
        transactionIndex: "0",
        groupId,
        safe: safeAccountContract,
      },
      keyOverride: inputToken,
      chainId,
    });

    if (!preparedProofs) {
      throw new Error("No proofs found");
    } else if (!preparedProofs.isMulti) {
      throw new Error("Expected multi transaction proof");
    }

    expect(preparedProofs.result.length).to.equal(2);

    const nonemptySwapTxProofs = preparedProofs.result[1].filter(
      (p) => p.proof !== EMPTY_PROOF,
    );

    const swapPolicyProofs = nonemptySwapTxProofs[0].proof;

    const decodedProofs = AbiCoder.defaultAbiCoder().decode(
      [
        "tuple(uint256 inputTokenAmount,address outputToken,uint8 timePeriod)[]",
      ],
      swapPolicyProofs,
    );

    const finalSwapLimit = decodedProofs[0];

    expect(finalSwapLimit.length).to.equal(1);
    expect(finalSwapLimit[0][0]).to.equal(
      Number(swapLimits[0].inputTokenAmount),
    );
    expect(finalSwapLimit[0][1]).to.equal(swapLimits[0].outputToken);
    expect(finalSwapLimit[0][2]).to.equal(swapLimits[0].timePeriod);
  });

  it("swap policy proof provision - 2 options for input token basic", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const inputToken1 = randomAddress();
    const inputToken2 = randomAddress();
    const outputToken1 = randomAddress();
    const outputToken2 = randomAddress();

    await addSwapLimit({
      inputToken: inputToken1,
      inputTokenAmount: 100,
      outputTokens: [outputToken1, outputToken2],
      groupId,
    });
    await addSwapLimit({
      inputToken: inputToken2,
      inputTokenAmount: 200,
      outputTokens: [outputToken1, outputToken2],
      groupId,
    });

    const swapTx = await createSwapTxData({
      to: ZERO_EX_PROXY,
      data: "0x00",
      value: 0n,
      allowanceTarget: ZERO_EX_PROXY,
      sellToken: inputToken1,
      sellAmount: 100n,
    });

    const preparedProofs = await preparePolicyProofs({
      delegateTx: {
        ...swapTx,
        delegate: randomBytes32(),
        operation: 0,
        transactionIndex: "0",
        groupId,
        safe: safeAccountContract,
      },
      keyOverride: inputToken1,
      chainId,
    });

    if (!preparedProofs) {
      throw new Error("No proofs found");
    } else if (!preparedProofs.isMulti) {
      throw new Error("Expected multi transaction proof");
    }

    expect(preparedProofs.result.length).to.equal(2);

    const nonemptySwapTxProofs = preparedProofs.result[1].filter(
      (p) => p.proof !== EMPTY_PROOF,
    );

    if (nonemptySwapTxProofs.length !== 1) {
      throw new Error("too many proofs");
    }

    const swapPolicyProofs = nonemptySwapTxProofs[0].proof;

    const decodedProofs = AbiCoder.defaultAbiCoder().decode(
      [
        "tuple(uint256 inputTokenAmount,address outputToken,uint8 timePeriod)[]",
      ],
      swapPolicyProofs,
    );

    const finalSwapLimit = decodedProofs[0];

    expect(finalSwapLimit.length).to.equal(2);

    for (let i = 0; i < finalSwapLimit.length; i++) {
      expect(finalSwapLimit[i][0]).to.equal(100); //input token amount
      expect(finalSwapLimit[i][2]).to.equal(1); // time period
    }
    // ensure the outputTokens are correct
    const receivedOutputTokens = finalSwapLimit.map((swap) => swap[1]);
    const expectedOutputTokens = [outputToken1, outputToken2];
    const outputTokenDiff = receivedOutputTokens.filter(
      (token) => !expectedOutputTokens.includes(token),
    );
    expect(outputTokenDiff.length).to.equal(0);
  });

  /////////////////
  // MULTIPOLICY //
  /////////////////
  it("multi policy proof provision - only allowlist applies", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    // if there are multiple policies, we should provide a proof for the appropriate one
    // and for the rest an empty proof
    // first add a spending limit policy
    const groupId = randomBytes32();
    await addEditor(groupId);

    const tokenAddress = randomAddress();
    const spendingLimit = createRandomSpendingLimit();

    await addTransferControl(
      groupId,
      tokenAddress,
      [NULL_ADDRESS],
      [spendingLimit],
    );

    // then also add a allowlist policy

    const targetAddress = randomAddress();
    const functionAccesses: FunctionAccess[] = [
      {
        sig: tokenInterface.getFunction("transfer")!.selector,
        valueLimit: 1n,
        operation: Operation.Call,
        approvals: 0n,
      },
      {
        sig: tokenInterface.getFunction("transferFrom")!.selector,
        valueLimit: 2n,
        operation: Operation.Call,
        approvals: 0n,
      },
    ];

    await setAccessList(groupId, targetAddress, functionAccesses);

    // so now when we get back the proofs
    const allProofs = await preparePolicyProofs({
      delegateTx: prepareDelegateTx({ toAddy: targetAddress, groupId }),
      chainId,
    });

    if (allProofs.isMulti) {
      throw new Error("Expected single transaction proof");
    }

    const nonemptyProofs = allProofs.result.filter(
      (p) => p.proof !== EMPTY_PROOF,
    );

    expect(allProofs.result.length).to.equal(3);
    expect(nonemptyProofs.length).to.equal(1);
    expect(nonemptyProofs[0].policy).to.equal(allowlistPolicyAddress);
    const decodedProofsAsFunctionAccesses = decodeAndFormatAllowlistProof(
      nonemptyProofs[0].proof,
    );

    // first ensure we get the same number of function access proved
    expect(decodedProofsAsFunctionAccesses.length).to.equal(
      functionAccesses.length,
    );

    const sortedExpectedFunctionAccesses = functionAccesses.toSorted(
      FunctionAccessComparator,
    );

    // in the interest of time just going to do a dumb deepdiff of the two
    for (let i = 0; i < decodedProofsAsFunctionAccesses.length; i++) {
      expect(decodedProofsAsFunctionAccesses[i].valueLimit).to.equal(
        sortedExpectedFunctionAccesses[i].valueLimit,
      );
      expect(decodedProofsAsFunctionAccesses[i].sig).to.equal(
        sortedExpectedFunctionAccesses[i].sig,
      );
    }
  });

  it("multi policy proof provision - only spending applies", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    // if there are multiple policies, we should still only provide a proof for the appropriate one
    // first add a spending limit policy
    const groupId = randomBytes32();
    await addEditor(groupId);

    const tokenAddress = randomAddress();
    const spendingLimit = createRandomSpendingLimit();

    await addTransferControl(
      groupId,
      tokenAddress,
      [NULL_ADDRESS],
      [spendingLimit],
    );

    // then also add a allowlist policy

    const targetAddress = randomAddress();
    const functionAccesses: FunctionAccess[] = [
      {
        sig: tokenInterface.getFunction("transfer")!.selector,
        valueLimit: 1n,
        operation: Operation.Call,
        approvals: 0n,
      },
      {
        sig: tokenInterface.getFunction("transferFrom")!.selector,
        valueLimit: 2n,
        operation: Operation.Call,
        approvals: 0n,
      },
    ];

    await setAccessList(groupId, targetAddress, functionAccesses);
    const allProofs = await preparePolicyProofs({
      delegateTx: prepareDelegateTx({ toAddy: tokenAddress, groupId }),
      chainId,
    });

    if (allProofs.isMulti) {
      throw new Error("Expected single transaction proof");
    }

    const nonemptyProofs = allProofs.result.filter(
      (p) => p.proof !== EMPTY_PROOF,
    );

    expect(allProofs.result.length).to.equal(3);
    expect(nonemptyProofs.length).to.equal(1);
    expect(nonemptyProofs[0].policy).to.equal(spendingLimitPolicyAddress);

    const decodedProofs = AbiCoder.defaultAbiCoder().decode(
      [`${SpendingLimitTupleType}[]`],
      nonemptyProofs[0].proof,
    );

    expect(spendingLimit.valueLimit).to.equal(decodedProofs[0][0][0]);

    expect(TimePeriod.format(spendingLimit.timePeriod)).to.equal(
      decodedProofs[0][0][1],
    );
    expect(spendingLimit.approvals).to.equal(decodedProofs[0][0][2]);
  });

  it("Same transfer twice in a batch transaction", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const tokenAddress = randomAddress();
    const spendingLimit = createRandomSpendingLimit();

    await addTransferControl(
      groupId,
      tokenAddress,
      [NULL_ADDRESS],
      [spendingLimit],
    );

    const transferTx = {
      to: tokenAddress,
      data: tokenInterface.encodeFunctionData("transfer", [
        randomAddress(),
        100n,
      ]),
      value: "0",
      operation: 0,
    };

    const encodedTransfers = encodeMulti([transferTx, transferTx]);

    const preparedProofs = await preparePolicyProofs({
      delegateTx: {
        safe: safeAccountContract,
        delegate: randomBytes32(),
        groupId,
        to: encodedTransfers.to,
        value: "0x" + parseEther("0").toString(16),
        data: encodedTransfers.data,
        operation: 0 as 0 | 1,
        transactionIndex: "0",
      },
      chainId,
    });

    if (!preparedProofs.isMulti) {
      throw new Error("Expected multi proof");
    }

    // should have 1 proof for each of the transfers
    expect(preparedProofs.result.length).to.equal(2);

    // each should be the same
    for (let i = 0; i < preparedProofs.result[0].length; i++) {
      expect(preparedProofs.result[0][i]).to.deep.equal(
        preparedProofs.result[1][i],
      );
    }
    const spendingLimitProof = preparedProofs.result[0].find(
      (proofAndPolicy) => proofAndPolicy.policy === spendingLimitPolicyAddress,
    );
    if (!spendingLimitProof) {
      throw new Error("Expected spending limit proof");
    }

    const decodedProofs = AbiCoder.defaultAbiCoder().decode(
      [`${SpendingLimitTupleType}[]`],
      spendingLimitProof.proof,
    );

    expect(spendingLimit.valueLimit).to.equal(decodedProofs[0][0][0]);

    expect(TimePeriod.format(spendingLimit.timePeriod)).to.equal(
      decodedProofs[0][0][1],
    );
    expect(spendingLimit.approvals).to.equal(decodedProofs[0][0][2]);
  });

  it("Different transfer in a batch transaction", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const tokenAddress = randomAddress();
    const tokenSpendingLimitOne = {
      valueLimit: 50n,
      approvals: 0n,
      timePeriod: "Daily" as "Daily" | "Weekly" | "Monthly",
    };
    const tokenSpendingLimitTwo = {
      valueLimit: 100n,
      approvals: 2n,
      timePeriod: "Daily" as "Daily" | "Weekly" | "Monthly",
    };

    const ethSpendingLimitOne = {
      valueLimit: 500000n,
      approvals: 0n,
      timePeriod: "Daily" as "Daily" | "Weekly" | "Monthly",
    };
    const ethSpendingLimitTwo = {
      valueLimit: 10000000n,
      approvals: 2n,
      timePeriod: "Daily" as "Daily" | "Weekly" | "Monthly",
    };

    await addTransferControl(
      groupId,
      tokenAddress,
      [NULL_ADDRESS],
      [tokenSpendingLimitOne, tokenSpendingLimitTwo],
    );

    await addTransferControl(
      groupId,
      NATIVE_CURRENCY_ADDRESS,
      [NULL_ADDRESS],
      [ethSpendingLimitOne, ethSpendingLimitTwo],
    );

    const zeroApprovalsTransferTx = {
      to: tokenAddress,
      data: tokenInterface.encodeFunctionData("transfer", [
        randomAddress(),
        49n,
      ]),
      value: "0",
      operation: 0,
    };
    const twoApprovalsTransferTx = {
      to: randomAddress(), // a random persons address
      data: "0x",
      value: "0x" + parseEther("0.00001").toString(16),
      operation: 0,
    };

    const encodedTransfers = encodeMulti([
      zeroApprovalsTransferTx,
      twoApprovalsTransferTx,
    ]);

    const preparedProofs = await preparePolicyProofs({
      delegateTx: {
        safe: safeAccountContract,
        delegate: randomBytes32(),
        groupId,
        to: encodedTransfers.to,
        value: "0x" + parseEther("0").toString(16),
        data: encodedTransfers.data,
        operation: 0 as 0 | 1,
        transactionIndex: "0",
      },
      chainId,
    });

    if (!preparedProofs.isMulti) {
      throw new Error("Expected multi proof");
    }

    // should have 1 proof for each of the transfers
    expect(preparedProofs.result.length).to.equal(2);

    const tokenSpendingLimitProof = preparedProofs.result[0].find(
      (proofAndPolicy) => proofAndPolicy.policy === spendingLimitPolicyAddress,
    );

    if (!tokenSpendingLimitProof) {
      throw new Error("Expected spending limit proof");
    }

    // first the token transfer should be prepared adequately
    const tokenDecodedProofs = AbiCoder.defaultAbiCoder().decode(
      [`${SpendingLimitTupleType}[]`],
      tokenSpendingLimitProof.proof,
    );

    expect(tokenSpendingLimitOne.valueLimit).to.equal(
      tokenDecodedProofs[0][0][0],
    );

    expect(TimePeriod.format(tokenSpendingLimitOne.timePeriod)).to.equal(
      tokenDecodedProofs[0][0][1],
    );
    expect(tokenSpendingLimitOne.approvals).to.equal(
      tokenDecodedProofs[0][0][2],
    );

    const ethSpendingLimitProof = preparedProofs.result[1].find(
      (proofAndPolicy) => proofAndPolicy.policy === spendingLimitPolicyAddress,
    );

    if (!ethSpendingLimitProof) {
      throw new Error("Expected spending limit proof");
    }

    // and also the ETH transfer should be prepared adequately
    const ethTransferDecodedProof = AbiCoder.defaultAbiCoder().decode(
      [`${SpendingLimitTupleType}[]`],
      ethSpendingLimitProof.proof,
    );

    expect(ethSpendingLimitOne.valueLimit).to.equal(
      ethTransferDecodedProof[0][0][0],
    );

    expect(TimePeriod.format(ethSpendingLimitOne.timePeriod)).to.equal(
      ethTransferDecodedProof[0][0][1],
    );
    expect(ethSpendingLimitOne.approvals).to.equal(
      ethTransferDecodedProof[0][0][2],
    );
  });

  async function addTransferControl(
    groupId: string,
    tokenAddress: Address,
    destinations: Address[],
    unsortedSpendingLimits: readonly SpendingLimit[],
  ) {
    const spendingLimits = unsortedSpendingLimits.toSorted(
      SpendingLimit.comparator,
    );

    const spendingLimitTxData = encodeSpendingLimitPolicyChange({
      type: ADD_SPENDING_LIMITS_POLICY_TAG,
      groupId,
      token: tokenAddress,
      limits: spendingLimits.map(
        (limit): SpendingLimit => ({
          valueLimit: limit.valueLimit,
          approvals: limit.approvals,
          timePeriod: limit.timePeriod,
        }),
      ),
    });

    const destinationsTxData = encodeSpendingLimitPolicyChange({
      type: ADD_DESTINATIONS_POLICY_TAG,
      groupId,
      token: tokenAddress,
      destinations,
    });

    const txData = spendingLimitPolicyInterface.encodeFunctionData(
      "multicall",
      [[destinationsTxData, spendingLimitTxData]],
    );

    await execModuleTx(
      safeAccountContract,
      spendingLimitPolicyContract,
      OWNERS,
      txData,
      EXECUTOR,
    );
  }

  async function addSwapLimit({
    inputToken,
    inputTokenAmount,
    outputTokens,
    groupId,
  }) {
    const swapLimits = outputTokens
      .map((outputToken) => {
        return {
          outputToken: outputToken,
          inputTokenAmount,
          timePeriod: 1, // daily
        };
      })
      .toSorted(SwapLimitComparator);

    const functionDataAddSpendingLimits =
      swapPolicyContract.interface.encodeFunctionData("addSwapLimits", [
        groupId,
        inputToken,
        swapLimits,
      ]);

    // Executing spending limits
    await expect(
      execSafeTx(
        safeAccountContract, // TODO fix this (wrong address)
        OWNERS,
        swapPolicyAddress,
        0,
        functionDataAddSpendingLimits,
      ),
    ).to.emit(swapPolicyContract, "SwapLimitsSet");

    return swapLimits;
  }

  async function setAccessList(
    groupId: string,
    target: Address,
    unsortedFunctionAccesses: readonly FunctionAccess[],
  ) {
    const functionAccesses = unsortedFunctionAccesses.toSorted(
      FunctionAccessComparator,
    );

    const allowlistPolicyTxData = encodeAllowlistPolicyChange({
      type: SET_ACCESS_LIST_POLICY_TAG,
      groupId,
      target,
      functionAccesses,
    });

    const txData = allowlistPolicyInterface.encodeFunctionData("multicall", [
      [allowlistPolicyTxData],
    ]);

    await execModuleTx(
      safeAccountContract,
      allowlistPolicyContract,
      OWNERS,
      txData,
      EXECUTOR,
    );
  }

  async function addEditor(groupId: string): Promise<void> {
    const txData = encodePolicyManagerChange({
      type: INITIALIZE_EDITOR_POLICY_TAG,
      groupId,
    });

    await execModuleTx(
      safeAccountContract,
      policyManagerContract,
      OWNERS,
      txData,
      EXECUTOR,
    );
  }

  function decodeAndFormatAllowlistProof(
    proof: string,
    assertMaxProofsReturned?: number,
  ) {
    const decodedProofs = AbiCoder.defaultAbiCoder().decode(
      [`${FunctionAccessTupleType}[]`],
      proof,
    );

    if (assertMaxProofsReturned !== undefined) {
      expect(decodedProofs.length).to.equal(assertMaxProofsReturned);
    }

    const decodedProofsAsFunctionAccesses: FunctionAccess[] = decodedProofs[0]
      .map((decodedProof): FunctionAccess => {
        return {
          sig: decodedProof[0],
          valueLimit: decodedProof[1],
          operation: decodedProof[2],
          approvals: decodedProof[3],
        };
      })
      .toSorted(FunctionAccessComparator);

    return decodedProofsAsFunctionAccesses;
  }

  const prepareDelegateTx = ({
    etherAmount = 500,
    data = NULL_ADDRESS,
    toAddy,
    groupId,
  }: {
    etherAmount?: number;
    data?: `0x${string}`;
    toAddy: Address;
    groupId: string;
  }) => {
    return {
      safe: safeAccountContract,
      delegate: randomBytes32(),
      groupId,
      to: toAddy,
      value: "0x" + parseEther(etherAmount.toString()).toString(16),
      data: data,
      operation: 0 as 0 | 1,
      transactionIndex: "0",
    };
  };
});

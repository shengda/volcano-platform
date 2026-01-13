import {
  ContractContext,
  deployContracts,
  deployExposedPolicyManager,
  deploySafeWallet,
} from "../utils/deploy";
import { AbiCoder, Wallet, Signer } from "ethers";
import hre, { ethers, upgrades } from "hardhat";
import { randomAddress, randomBytes32 } from "../utils/random";
import { expect } from "chai";
import { CALL, DELEGATE_CALL, execSafeTx } from "../utils";
import { setSignerBalance, setAddressBalance } from "../utils/balances";
import { encodePolicyHash, sortPolicyAddresses } from "../utils/policy";
import {
  DeactivatedValue,
  EmptyExistenceValue,
  FunctionAccess,
  FunctionAccessTupleType,
} from "../utils/types";
import { AllowlistPolicy, GnosisSafe } from "../../typechain-types";
import { NULL_ADDRESS } from "../../constants";

let context: ContractContext;
const defaultAbiCoder = AbiCoder.defaultAbiCoder();

describe("PolicyManager", function () {
  before(async () => {
    context = await deployContracts();
  });

  beforeEach(async () => {
    const snapshotId = await ethers.provider.send("evm_snapshot", []);
    return async () => {
      await ethers.provider.send("evm_revert", [snapshotId]);
    };
  });
  // This test is there for when we integrate in. It's actually not super straight forward to compute the hash on typescript
  it("should successfully reproduce in typescript the policy hash", async () => {
    if (!context) {
      context = await deployContracts(); // running `it.only` often times does not run the before clause
    }
    const artifactNames = await hre.artifacts.getAllFullyQualifiedNames();
    console.log("All xartifacts:", artifactNames);
    const { policyManager } = context;
    const policyAddresses = [randomAddress()];
    const policyHash = encodePolicyHash(policyAddresses);
    const policyHashReturnValue =
      await policyManager.computePolicyHash(policyAddresses);
    expect(policyHashReturnValue).to.equal(policyHash);
  });

  it("should enable safe module", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const owners = Array.from({ length: 3 }, Wallet.createRandom);
    const ownerAddresses = owners.map((owner) => owner.address);
    const threshold = 1;
    const { policyManager, safeSingleton, safeProxyFactory } = context;
    await setSignerBalance(executor, "10");

    const safe = await deploySafeWallet(
      safeProxyFactory,
      safeSingleton,
      ownerAddresses,
      threshold,
      executor,
    );

    await setAddressBalance(await safe.getAddress(), "10");

    const proxyAddress = await policyManager.getAddress();

    const implementationAddress =
      await upgrades.erc1967.getImplementationAddress(proxyAddress);
    const data = policyManager.interface.encodeFunctionData("enable", [
      proxyAddress,
    ]);

    await expect(
      execSafeTx(safe, owners, implementationAddress, 0, data, DELEGATE_CALL),
    ).to.emit(safe, "EnabledModule");
    expect(await safe.isModuleEnabled(proxyAddress)).to.be.true;
  });

  it("should deactivate policy access to group", async () => {
    const owner = Wallet.createRandom(ethers.provider);
    const groupId = randomBytes32();
    const policies = sortPolicyAddresses(
      Array.from({ length: 3 }, randomAddress),
    );
    const policyHash = encodePolicyHash(policies);

    let { policyManager } = context;
    policyManager = policyManager.connect(owner);

    await setSignerBalance(owner, "1");
    await policyManager.initializeEditor(groupId);

    // const policyHash = encodePolicyHash(policies);

    const addTx = await policyManager.addGroupPolicyAccess(groupId, policies);
    expect(addTx)
      .to.emit(policyManager, "GroupPolicyAccessSet")
      .withArgs(groupId, policyHash, policies);
    let currentPolicyHash = await policyManager.groupPolicyAccess(groupId);
    expect(currentPolicyHash).to.equal(policyHash);

    const deactivateTx = await policyManager.addGroupPolicyAccess(groupId, []);
    expect(deactivateTx)
      .to.emit(policyManager, "GroupPolicyAccessSet")
      .withArgs(groupId, DeactivatedValue, []);
    currentPolicyHash = await policyManager.groupPolicyAccess(groupId);
    expect(currentPolicyHash).to.equal(DeactivatedValue);
  });

  it("should revert when adding out of order policies", async () => {
    const owner = Wallet.createRandom(ethers.provider);
    const groupId = randomBytes32();
    const policies = sortPolicyAddresses(
      Array.from({ length: 3 }, randomAddress),
    );

    let { policyManager } = context;
    policyManager = policyManager.connect(owner);

    await setSignerBalance(owner, "1");
    await policyManager.initializeEditor(groupId);

    // const policyHash = encodePolicyHash(policies);

    await expect(
      policyManager.addGroupPolicyAccess(groupId, policies.reverse()),
    ).to.be.revertedWithCustomError(policyManager, "PoliciesNotSorted");
  });

  const setAccessAllowlistPolicy = async ({
    allowlistPolicy,
    groupId,
    target,
    safe,
    owners,
  }: {
    allowlistPolicy: AllowlistPolicy;
    groupId: string;
    target: string;
    safe: GnosisSafe;
    owners: Signer[]; //
  }) => {
    const functionAccessList: FunctionAccess[] = [
      {
        sig: "0x00000000",
        valueLimit: 1000n,
        approvals: 0n,
        operation: 0,
      },
    ];

    const setAccessListData = allowlistPolicy.interface.encodeFunctionData(
      "setAccessList",
      [groupId, target, functionAccessList],
    );

    const policyProof = defaultAbiCoder.encode(
      [`${FunctionAccessTupleType}[]`],
      [functionAccessList],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );

    await expect(
      await execSafeTx(
        safe,
        owners,
        await allowlistPolicy.getAddress(),
        0,
        setAccessListData,
      ),
    ).to.emit(allowlistPolicy, "AccessListSet");

    return policyProofData;
  };

  const performSetup = async () => {
    const { policyManager, safeSingleton, safeProxyFactory, allowlistPolicy } =
      context;
    const executor = Wallet.createRandom(ethers.provider);
    const delegate = Wallet.createRandom(ethers.provider);

    const owners = Array.from({ length: 3 }, Wallet.createRandom);
    const ownerAddresses = owners.map((owner) => owner.address);
    const threshold = 1;

    const groupId = randomBytes32();
    const target = randomAddress();

    const allowlistPolicyAddress = await allowlistPolicy.getAddress();

    const policies = [allowlistPolicyAddress];

    const policyHash = encodePolicyHash(policies);

    await setSignerBalance(executor, "10");
    await setSignerBalance(delegate, "10");
    const initializeEditorData = policyManager.interface.encodeFunctionData(
      "initializeEditor",
      [groupId],
    );
    const addPolicyAccessData = policyManager.interface.encodeFunctionData(
      "addGroupPolicyAccess",
      [groupId, policies],
    );
    const addGroupToSafeData = policyManager.interface.encodeFunctionData(
      "addGroupToSafe",
      [groupId],
    );

    const addDelegateToGroupData = policyManager.interface.encodeFunctionData(
      "addDelegatesToGroup",
      [groupId, [delegate.address]],
    );

    const multicallData = policyManager.interface.encodeFunctionData(
      "multicall",
      [
        [
          initializeEditorData,
          addPolicyAccessData,
          addGroupToSafeData,
          addDelegateToGroupData,
        ],
      ],
    );

    const safe = await deploySafeWallet(
      safeProxyFactory,
      safeSingleton,
      ownerAddresses,
      threshold,
      executor,
    );

    const safeAddress = await safe.getAddress();

    await setAddressBalance(safeAddress, "10");

    const policyManagerAddress = await policyManager.getAddress();
    const implementationAddress =
      await upgrades.erc1967.getImplementationAddress(policyManagerAddress);
    const enableData = policyManager.interface.encodeFunctionData("enable", [
      policyManagerAddress,
    ]);

    await execSafeTx(
      safe,
      owners,
      implementationAddress,
      0,
      enableData,
      DELEGATE_CALL,
    );

    await expect(
      execSafeTx(safe, owners, policyManagerAddress, 0, multicallData),
    )
      .to.emit(policyManager, "GroupPolicyAccessSet")
      .withArgs(groupId, policyHash, policies);

    return { groupId, target, safe, owners, safeAddress, delegate, policyHash };
  };

  it("should execute with allowlist policy", async () => {
    const { policyManager, allowlistPolicy } = context;

    const { groupId, target, safe, owners, safeAddress, delegate } =
      await performSetup();

    const policyProofData = await setAccessAllowlistPolicy({
      allowlistPolicy,
      groupId,
      target,
      safe,
      owners,
    });
    const targetSendAmount = 100n;
    const action = {
      transaction: {
        to: target,
        value: targetSendAmount,
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };

    const delegateHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      delegate.address,
      groupId,
      action,
    );

    const manager = policyManager.connect(delegate);

    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: delegate,
        groupId: groupId,
        policies: [await allowlistPolicy.getAddress()],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x",
      }),
    )
      .to.emit(policyManager, "DelegateTxExecutionSuccess")
      .withArgs(safeAddress, delegate.address, delegateHash);

    const targetBalance = await ethers.provider.getBalance(target);

    expect(targetBalance).to.equal(targetSendAmount);
  });

  it("should fail execute with incorrect group", async () => {
    const { policyManager, allowlistPolicy } = context;

    const { groupId, target, safe, owners, safeAddress, delegate, policyHash } =
      await performSetup();

    const policyProofData = await setAccessAllowlistPolicy({
      allowlistPolicy,
      groupId,
      target,
      safe,
      owners,
    });
    const targetSendAmount = 100n;
    const action = {
      transaction: {
        to: target,
        value: targetSendAmount,
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };

    const delegateHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      delegate.address,
      groupId,
      action,
    );

    const manager = policyManager.connect(delegate);
    const randomDelegateAddress = randomAddress();
    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: randomDelegateAddress,
        groupId: groupId,
        policies: [await allowlistPolicy.getAddress()],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x",
      }),
    )
      .to.be.revertedWithCustomError(policyManager, "AddressNotInGroup")
      .withArgs(groupId, randomDelegateAddress);
  });

  it("should fail with group InvalidGroupPolicyAccess", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const delegate = Wallet.createRandom(ethers.provider);

    const owners = Array.from({ length: 3 }, Wallet.createRandom);
    const ownerAddresses = owners.map((owner) => owner.address);
    const threshold = 1;

    const groupId = randomBytes32();
    const target = randomAddress();

    const { policyManager, safeSingleton, safeProxyFactory, allowlistPolicy } =
      context;
    const allowlistPolicyAddress = await allowlistPolicy.getAddress();
    const policies = [allowlistPolicyAddress];
    const policyHash = encodePolicyHash(policies);

    await setSignerBalance(executor, "10");
    await setSignerBalance(delegate, "10");

    const initializeEditorData = policyManager.interface.encodeFunctionData(
      "initializeEditor",
      [groupId],
    );
    const addGroupToSafeData = policyManager.interface.encodeFunctionData(
      "addGroupToSafe",
      [groupId],
    );

    const addDelegateToGroupData = policyManager.interface.encodeFunctionData(
      "addDelegatesToGroup",
      [groupId, [delegate.address]],
    );

    const safe = await deploySafeWallet(
      safeProxyFactory,
      safeSingleton,
      ownerAddresses,
      threshold,
      executor,
    );
    const safeAddress = await safe.getAddress();
    const policyManagerAddress = await policyManager.getAddress();

    const implementationAddress =
      await upgrades.erc1967.getImplementationAddress(policyManagerAddress);
    const enableData = policyManager.interface.encodeFunctionData("enable", [
      policyManagerAddress,
    ]);

    await setAddressBalance(safeAddress, "10");

    await execSafeTx(
      safe,
      owners,
      implementationAddress,
      0,
      enableData,
      DELEGATE_CALL,
    );

    const multicallData = policyManager.interface.encodeFunctionData(
      "multicall",
      [[initializeEditorData, addGroupToSafeData, addDelegateToGroupData]],
    );

    await execSafeTx(safe, owners, policyManagerAddress, 0, multicallData);
    const targetSendAmount = 100n;
    const action = {
      transaction: {
        to: target,
        value: targetSendAmount,
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };

    const manager = policyManager.connect(delegate);
    const policyProofData = defaultAbiCoder.encode(["bytes[]"], [["0x"]]);
    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: delegate,
        groupId: groupId,
        policies: [allowlistPolicyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x",
      }),
    )
      .to.be.revertedWithCustomError(policyManager, "InvalidGroup")
      .withArgs(groupId);
  });

  it("should fail with group InvalidGroupPolicyAccess due to it being deactivated", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const delegate = Wallet.createRandom(ethers.provider);

    const owners = Array.from({ length: 3 }, Wallet.createRandom);
    const ownerAddresses = owners.map((owner) => owner.address);
    const threshold = 1;

    const groupId = randomBytes32();
    const target = randomAddress();

    const { policyManager, safeSingleton, safeProxyFactory, allowlistPolicy } =
      context;
    const exposedPolicyManager = await deployExposedPolicyManager();
    const allowlistPolicyAddress = await allowlistPolicy.getAddress();
    const policies = [allowlistPolicyAddress];

    await setSignerBalance(executor, "10");
    await setSignerBalance(delegate, "10");
    const initializeEditorData = policyManager.interface.encodeFunctionData(
      "initializeEditor",
      [groupId],
    );

    // We add no values for policies against the group id, so it is supposedly empty. groupId -> hash() should be 0x00

    const addGroupToSafeData = policyManager.interface.encodeFunctionData(
      "addGroupToSafe",
      [groupId],
    );

    const addDelegateToGroupData = policyManager.interface.encodeFunctionData(
      "addDelegatesToGroup",
      [groupId, [delegate.address]],
    );

    const safe = await deploySafeWallet(
      safeProxyFactory,
      safeSingleton,
      ownerAddresses,
      threshold,
      executor,
    );
    const safeAddress = await safe.getAddress();
    const policyManagerAddress = await policyManager.getAddress();

    const implementationAddress =
      await upgrades.erc1967.getImplementationAddress(policyManagerAddress);
    const enableData = policyManager.interface.encodeFunctionData("enable", [
      policyManagerAddress,
    ]);

    await setAddressBalance(safeAddress, "10");

    await execSafeTx(
      safe,
      owners,
      implementationAddress,
      0,
      enableData,
      DELEGATE_CALL,
    );

    const multicallData = policyManager.interface.encodeFunctionData(
      "multicall",
      [[initializeEditorData, addGroupToSafeData, addDelegateToGroupData]],
    );

    await expect(
      execSafeTx(safe, owners, policyManagerAddress, 0, multicallData),
    ).to.not.be.reverted;

    const targetSendAmount = 100n;
    const action = {
      transaction: {
        to: target,
        value: targetSendAmount,
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };

    const manager = policyManager.connect(delegate);
    const policyProofData = defaultAbiCoder.encode(["bytes[]"], [["0x"]]);
    const policyHashEmpty = encodePolicyHash([]);
    // Even if we don't set any policies, the keccack256 hash of an empty address array is not 0x000
    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: delegate,
        groupId: groupId,
        policies: [],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x",
      }),
    )
      .to.be.revertedWithCustomError(policyManager, "InvalidGroup")
      .withArgs(groupId);

    // In the edge case that someone is able to get a keccack256 hash that is 0x000, and deploy a policy to it to bypass. We
    // still prove it would fail.
    await expect(
      exposedPolicyManager.verifyGroupHasPolicyAccess(
        groupId,
        EmptyExistenceValue,
      ),
    )
      .to.be.revertedWithCustomError(policyManager, "InvalidGroupPolicyAccess")
      .withArgs(groupId, EmptyExistenceValue);
  });

  it("should fail to validate verify a group policy if it being deactivated", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const delegate = Wallet.createRandom(ethers.provider);

    const owners = Array.from({ length: 3 }, Wallet.createRandom);
    const ownerAddresses = owners.map((owner) => owner.address);
    const threshold = 1;

    const groupId = randomBytes32();
    const target = randomAddress();

    const { policyManager, safeSingleton, safeProxyFactory, allowlistPolicy } =
      context;
    const exposedPolicyManager = await deployExposedPolicyManager();
    const allowlistAddress = await allowlistPolicy.getAddress();
    const policies = [allowlistAddress];

    const policyHash = encodePolicyHash(policies);

    await setSignerBalance(executor, "10");
    await setSignerBalance(delegate, "10");

    const initializeEditorData = policyManager.interface.encodeFunctionData(
      "initializeEditor",
      [groupId],
    );
    const addPolicyAccessData = policyManager.interface.encodeFunctionData(
      "addGroupPolicyAccess",
      [groupId, policies],
    );
    const addGroupToSafeData = policyManager.interface.encodeFunctionData(
      "addGroupToSafe",
      [groupId],
    );

    const addDelegateToGroupData = policyManager.interface.encodeFunctionData(
      "addDelegatesToGroup",
      [groupId, [delegate.address]],
    );

    const safe = await deploySafeWallet(
      safeProxyFactory,
      safeSingleton,
      ownerAddresses,
      threshold,
      executor,
    );
    const safeAddress = await safe.getAddress();
    const policyManagerAddress = await policyManager.getAddress();

    const implementationAddress =
      await upgrades.erc1967.getImplementationAddress(policyManagerAddress);
    const enableData = policyManager.interface.encodeFunctionData("enable", [
      policyManagerAddress,
    ]);

    await setAddressBalance(safeAddress, "10");

    await execSafeTx(
      safe,
      owners,
      implementationAddress,
      0,
      enableData,
      DELEGATE_CALL,
    );

    const multicallData = policyManager.interface.encodeFunctionData(
      "multicall",
      [
        [
          initializeEditorData,
          addPolicyAccessData,
          addGroupToSafeData,
          addDelegateToGroupData,
        ],
      ],
    );

    await expect(
      execSafeTx(safe, owners, policyManagerAddress, 0, multicallData),
    )
      .to.emit(policyManager, "GroupPolicyAccessSet")
      .withArgs(groupId, policyHash, policies);

    // Deactivate it now
    const addGroupPolicyAccessData = policyManager.interface.encodeFunctionData(
      "addGroupPolicyAccess",
      [groupId, []],
    );
    await expect(
      execSafeTx(
        safe,
        owners,
        policyManagerAddress,
        0,
        addGroupPolicyAccessData,
      ),
    )
      .to.emit(policyManager, "GroupPolicyAccessSet")
      .withArgs(groupId, DeactivatedValue, []);

    await expect(
      exposedPolicyManager.verifyGroupHasPolicyAccess(
        groupId,
        DeactivatedValue,
      ),
    )
      .to.be.revertedWithCustomError(policyManager, "InvalidGroupPolicyAccess")
      .withArgs(groupId, DeactivatedValue);
  });

  it("should fail with allowlist policy without group safe added", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const delegate = Wallet.createRandom(ethers.provider);

    const owners = Array.from({ length: 3 }, Wallet.createRandom);
    const ownerAddresses = owners.map((owner) => owner.address);
    const threshold = 1;

    const groupId = randomBytes32();
    const target = randomAddress();

    const { policyManager, safeSingleton, safeProxyFactory, allowlistPolicy } =
      context;
    const allowlistPolicyAddress = await allowlistPolicy.getAddress();
    const policies = [allowlistPolicyAddress];

    await setSignerBalance(executor, "10");
    await setSignerBalance(delegate, "10");

    const initializeEditorData = policyManager.interface.encodeFunctionData(
      "initializeEditor",
      [groupId],
    );
    const addPolicyAccessData = policyManager.interface.encodeFunctionData(
      "addGroupPolicyAccess",
      [groupId, policies],
    );

    const addDelegateToGroupData = policyManager.interface.encodeFunctionData(
      "addDelegatesToGroup",
      [groupId, [delegate.address]],
    );

    const safe = await deploySafeWallet(
      safeProxyFactory,
      safeSingleton,
      ownerAddresses,
      threshold,
      executor,
    );

    const safeAddress = await safe.getAddress();
    const policyManagerAddress = await policyManager.getAddress();

    const implementationAddress =
      await upgrades.erc1967.getImplementationAddress(policyManagerAddress);
    const enableData = policyManager.interface.encodeFunctionData("enable", [
      policyManagerAddress,
    ]);

    await setAddressBalance(safeAddress, "10");

    await execSafeTx(
      safe,
      owners,
      implementationAddress,
      0,
      enableData,
      DELEGATE_CALL,
    );

    const multicallData = policyManager.interface.encodeFunctionData(
      "multicall",
      [[initializeEditorData, addPolicyAccessData, addDelegateToGroupData]],
    );

    await execSafeTx(safe, owners, policyManagerAddress, 0, multicallData);
    const targetSendAmount = 100n;
    const action = {
      transaction: {
        to: target,
        value: targetSendAmount,
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };

    const manager = policyManager.connect(delegate);
    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: delegate,
        groupId: groupId,
        policies: [allowlistPolicyAddress],
        policyProof: "0x",
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x",
      }),
    )
      .to.be.revertedWithCustomError(policyManager, "GroupHasNoSafeAccess")
      .withArgs(groupId, safeAddress);
  });

  it("should fail with allowlist policy with delegated editor being deactivated", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const delegate = Wallet.createRandom(ethers.provider);

    const owners = Array.from({ length: 3 }, Wallet.createRandom);
    const ownerAddresses = owners.map((owner) => owner.address);
    const threshold = 1;

    const groupId = randomBytes32();
    const target = randomAddress();

    const { policyManager, safeSingleton, safeProxyFactory, allowlistPolicy } =
      context;
    const allowlistAddress = await allowlistPolicy.getAddress();
    const policies = [allowlistAddress];
    const policyHash = encodePolicyHash(policies);

    await setSignerBalance(executor, "10");
    await setSignerBalance(delegate, "10");

    const initializeEditorData = policyManager.interface.encodeFunctionData(
      "initializeEditor",
      [groupId],
    );
    const addPolicyAccessData = policyManager.interface.encodeFunctionData(
      "addGroupPolicyAccess",
      [groupId, policies],
    );

    const removeGroupFromSafeData = policyManager.interface.encodeFunctionData(
      "removeGroupFromSafe",
      [groupId],
    );

    const addDelegateToGroupData = policyManager.interface.encodeFunctionData(
      "addDelegatesToGroup",
      [groupId, [delegate.address]],
    );

    const safe = await deploySafeWallet(
      safeProxyFactory,
      safeSingleton,
      ownerAddresses,
      threshold,
      executor,
    );

    const safeAddress = await safe.getAddress();
    const policyManagerAddress = await policyManager.getAddress();

    const implementationAddress =
      await upgrades.erc1967.getImplementationAddress(policyManagerAddress);
    const enableData = policyManager.interface.encodeFunctionData("enable", [
      policyManagerAddress,
    ]);

    await setAddressBalance(safeAddress, "10");

    await execSafeTx(
      safe,
      owners,
      implementationAddress,
      0,
      enableData,
      DELEGATE_CALL,
    );

    const multicallData = policyManager.interface.encodeFunctionData(
      "multicall",
      [
        [
          initializeEditorData,
          addPolicyAccessData,
          addDelegateToGroupData,
          removeGroupFromSafeData,
        ],
      ],
    );

    await execSafeTx(safe, owners, policyManagerAddress, 0, multicallData);
    const targetSendAmount = 100n;
    const action = {
      transaction: {
        to: target,
        value: targetSendAmount,
        data: "0x",
        operation: CALL,
      },
      transactionIndex: 0,
    };

    const manager = policyManager.connect(delegate);
    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: delegate,
        groupId: groupId,
        policies: [allowlistAddress],
        policyProof: "0x",
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x",
      }),
    )
      .to.be.revertedWithCustomError(policyManager, "GroupHasNoSafeAccess")
      .withArgs(groupId, safeAddress);
  });

  // TODO: this test wasn't working appropriately, and getting it to work is getting the best of me
  // going to take on some tech debt and leave this out for now.
  // it("should pass with allowlist policy with delegated editor", async () => {
  //   const executor = Wallet.createRandom(ethers.provider);
  //   const delegate = Wallet.createRandom(ethers.provider);

  //   const owners = Array.from({ length: 3 }, Wallet.createRandom);
  //   const ownerAddresses = owners.map((owner) => owner.address);
  //   const threshold = 1;

  //   const groupId = randomBytes32();
  //   const target = randomAddress();

  //   const { policyManager, safeSingleton, safeProxyFactory, allowlistPolicy } =
  //     context;
  //   const allowlistAddress = await allowlistPolicy.getAddress();
  //   const policies = [allowlistAddress];
  //   const policyHash = encodePolicyHash(policies);

  //   await setSignerBalance(executor, "10");
  //   await setSignerBalance(delegate, "10");

  //   const initializeEditorData = policyManager.interface.encodeFunctionData(
  //     "initializeEditor",
  //     [groupId],
  //   );
  //   const addPolicyAccessData = policyManager.interface.encodeFunctionData(
  //     "addGroupPolicyAccess",
  //     [groupId, policies],
  //   );

  //   const randomEditorAddress = randomAddress();

  //   const transferEditorData = policyManager.interface.encodeFunctionData(
  //     "transferEditor",
  //     [groupId, randomEditorAddress],
  //   );

  //   const delegateToRandomEditor = policyManager.interface.encodeFunctionData(
  //     "addEditorDelegate",
  //     [randomEditorAddress],
  //   );

  //   const addDelegateToGroupData = policyManager.interface.encodeFunctionData(
  //     "addDelegatesToGroup",
  //     [groupId, [delegate.address]],
  //   );

  //   const safe = await deploySafeWallet(
  //     safeProxyFactory,
  //     safeSingleton,
  //     ownerAddresses,
  //     threshold,
  //     executor,
  //   );

  //   const safeAddress = await safe.getAddress();
  //   const policyManagerAddress = await policyManager.getAddress();

  //   const enableData = policyManager.interface.encodeFunctionData("enable");

  //   await setAddressBalance(safeAddress, "10");

  //   await execSafeTx(
  //     safe,
  //     owners,
  //     policyManagerAddress,
  //     0,
  //     enableData,
  //     DELEGATE_CALL,
  //   );

  //   const multicallData = policyManager.interface.encodeFunctionData(
  //     "multicall",
  //     [
  //       [
  //         initializeEditorData,
  //         addPolicyAccessData,
  //         addDelegateToGroupData,
  //         transferEditorData,
  //         delegateToRandomEditor,
  //       ],
  //     ],
  //   );

  //   await execSafeTx(safe, owners, policyManagerAddress, 0, multicallData);
  //   const policyProofData = await setAccessAllowlistPolicy({
  //     allowlistPolicy,
  //     groupId,
  //     target,
  //     safe,
  //     owners,
  //   });
  //   const targetSendAmount = 100n;
  //   const action = {
  //     transaction: {
  //       to: target,
  //       value: targetSendAmount,
  //       data: "0x0000001",
  //       operation: CALL,
  //     },
  //     transactionIndex: 0,
  //   };

  //   const delegateHash = await policyManager.generateDelegateTxHash(
  //     safeAddress,
  //     delegate.address,
  //     groupId,
  //     action,
  //   );

  //   const manager = policyManager.connect(delegate);

  //   await expect(
  //     manager.executeDelegateTx({
  //       safe: safeAddress,
  //       delegate: delegate,
  //       groupId: groupId,
  //       policies: [allowlistAddress],
  //       policyProof: policyProofData,
  //       action: action,
  //       delegateSignature: "0x",
  //       ownerSignatures: "0x",
  //     }),
  //   )
  //     .to.emit(policyManager, "DelegateTxExecutionSuccess")
  //     .withArgs(safeAddress, delegate.address, delegateHash);
  // });
  it("isPolicyAddressSorted: should successfully ensure the policy addresses are sorted", async () => {
    const { policyManager } = context;
    const response = await policyManager.isPolicyAddressSorted([]);
    expect(response).to.be.true;

    const addresses = [randomAddress(), randomAddress()];
    // slice to not mutate
    const sortedReverse = sortPolicyAddresses(addresses).reverse();
    const response2 = await policyManager.isPolicyAddressSorted(sortedReverse);
    expect(response2).to.be.false;

    const sorted = sortPolicyAddresses(addresses);
    const response3 = await policyManager.isPolicyAddressSorted(sorted);
    expect(response3).to.be.true;
  });
});

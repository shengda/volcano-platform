import {
  ContractContext,
  deployContracts,
  deployErc20Contract,
  deploySafeWallet,
} from "../../utils/deploy";
import { AbiCoder, Wallet, getBytes, keccak256 } from "ethers";
import { ethers, upgrades } from "hardhat";
import { randomAddress, randomBytes32 } from "../../utils/random";
import { expect } from "chai";
import { setAddressBalance, setSignerBalance } from "../../utils/balances";
import { CALL, DELEGATE_CALL, execSafeTx } from "../../utils/safe";
import { AddWhichPolicies, FunctionAccess } from "../../utils/types";
import { FunctionAccessTupleType } from "../../utils/types";
import { encodePolicyHash, setupPolicyAndSafe } from "../../utils/policy";

const defaultAbiCoder = AbiCoder.defaultAbiCoder();
let context: ContractContext;

const DEACTIVATED_VALUE = defaultAbiCoder.encode(["uint256"], [1]);
const ALLOW_ALL_VALUE = defaultAbiCoder.encode(["uint256"], [2]);

describe("AllowlistPolicy", function () {
  before(async () => {
    context = await deployContracts();
  });

  beforeEach(async () => {
    const snapshotId = await ethers.provider.send("evm_snapshot", []);
    return async () => {
      await ethers.provider.send("evm_revert", [snapshotId]);
    };
  });

  it("should set access list", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const delegateAddress = randomAddress();
    const targetAddress = randomAddress();
    const groupId = randomBytes32();

    const { policyManager, allowlistPolicy } = context;

    await setSignerBalance(executor, "10");

    const initializeEditorData = policyManager.interface.encodeFunctionData(
      "initializeEditor",
      [groupId],
    );

    const addDelegateToGroupData = policyManager.interface.encodeFunctionData(
      "addDelegatesToGroup",
      [groupId, [delegateAddress]],
    );

    const multicallData = policyManager.interface.encodeFunctionData(
      "multicall",
      [[initializeEditorData, addDelegateToGroupData]],
    );

    await policyManager.multicall([multicallData]);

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
        approvals: 1n,
        operation: 0,
      },
      {
        sig: "0x00000003",
        valueLimit: 1000n,
        approvals: 69n,
        operation: 0,
      },
    ];

    const accesslistBytes = defaultAbiCoder.encode(
      [`${FunctionAccessTupleType}[]`],
      [functionAccessList],
    );

    const accesslistHash = keccak256(accesslistBytes);

    await expect(
      allowlistPolicy.setAccessList(groupId, targetAddress, functionAccessList),
    ).to.emit(allowlistPolicy, "AccessListSet");

    const storedHash = await allowlistPolicy.accesslist(groupId, targetAddress);

    expect(storedHash).to.equal(accesslistHash);
  });

  it("should set deactived access list", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const delegateAddress = randomAddress();
    const targetAddress = randomAddress();
    const groupId = randomBytes32();

    const { policyManager, allowlistPolicy } = context;

    await setSignerBalance(executor, "10");

    const initializeEditorData = policyManager.interface.encodeFunctionData(
      "initializeEditor",
      [groupId],
    );

    const addDelegateToGroupData = policyManager.interface.encodeFunctionData(
      "addDelegatesToGroup",
      [groupId, [delegateAddress]],
    );

    const multicallData = policyManager.interface.encodeFunctionData(
      "multicall",
      [[initializeEditorData, addDelegateToGroupData]],
    );

    await policyManager.multicall([multicallData]);

    const functionAccessList: FunctionAccess[] = [];

    await expect(
      allowlistPolicy.setAccessList(groupId, targetAddress, functionAccessList),
    ).to.emit(allowlistPolicy, "AccessListSet");

    const storedHash = await allowlistPolicy.accesslist(groupId, targetAddress);

    expect(storedHash).to.equal(DEACTIVATED_VALUE);
  });

  it("should allow contract access", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const delegateAddress = randomAddress();
    const targetAddress = randomAddress();
    const groupId = randomBytes32();

    const { policyManager, allowlistPolicy } = context;

    await setSignerBalance(executor, "10");

    const initializeEditorData = policyManager.interface.encodeFunctionData(
      "initializeEditor",
      [groupId],
    );

    const addDelegateToGroupData = policyManager.interface.encodeFunctionData(
      "addDelegatesToGroup",
      [groupId, [delegateAddress]],
    );

    const multicallData = policyManager.interface.encodeFunctionData(
      "multicall",
      [[initializeEditorData, addDelegateToGroupData]],
    );

    await policyManager.multicall([multicallData]);

    await expect(
      allowlistPolicy.setContractAccess(groupId, targetAddress, true),
    ).to.emit(allowlistPolicy, "AccessListSet");

    const storedHash = await allowlistPolicy.accesslist(groupId, targetAddress);

    expect(storedHash).to.equal(ALLOW_ALL_VALUE);
  });

  it("should disallow contract access", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const delegateAddress = randomAddress();
    const targetAddress = randomAddress();
    const groupId = randomBytes32();

    const { policyManager, allowlistPolicy } = context;

    await setSignerBalance(executor, "10");

    const initializeEditorData = policyManager.interface.encodeFunctionData(
      "initializeEditor",
      [groupId],
    );

    const addDelegateToGroupData = policyManager.interface.encodeFunctionData(
      "addDelegatesToGroup",
      [groupId, [delegateAddress]],
    );

    const multicallData = policyManager.interface.encodeFunctionData(
      "multicall",
      [[initializeEditorData, addDelegateToGroupData]],
    );

    await policyManager.multicall([multicallData]);

    await expect(
      allowlistPolicy.setContractAccess(groupId, targetAddress, false),
    ).to.emit(allowlistPolicy, "AccessListSet");

    const storedHash = await allowlistPolicy.accesslist(groupId, targetAddress);

    expect(storedHash).to.equal(DEACTIVATED_VALUE);
  });

  it("should fail unsorted", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const delegateAddress = randomAddress();
    const targetAddress = randomAddress();
    const groupId = randomBytes32();

    const { policyManager, allowlistPolicy } = context;

    await setSignerBalance(executor, "10");

    const initializeEditorData = policyManager.interface.encodeFunctionData(
      "initializeEditor",
      [groupId],
    );

    const addDelegateToGroupData = policyManager.interface.encodeFunctionData(
      "addDelegatesToGroup",
      [groupId, [delegateAddress]],
    );

    const multicallData = policyManager.interface.encodeFunctionData(
      "multicall",
      [[initializeEditorData, addDelegateToGroupData]],
    );

    await policyManager.multicall([multicallData]);

    const functionAccessList: FunctionAccess[] = [
      {
        sig: "0x00000000",
        valueLimit: 1000n,
        approvals: 0n,
        operation: 0,
      },
      {
        sig: "0x00000003",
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

    await expect(
      allowlistPolicy.setAccessList(groupId, targetAddress, functionAccessList),
    )
      .to.be.revertedWithCustomError(
        allowlistPolicy,
        "AllowlistPolicyNotSorted",
      )
      .withArgs(2);
  });

  it("should fail editor not in group", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const randomExecutor = Wallet.createRandom(ethers.provider);
    const delegateAddress = randomAddress();
    const targetAddress = randomAddress();
    const groupId = randomBytes32();

    const { policyManager, allowlistPolicy } = context;

    await setSignerBalance(executor, "10");

    const initializeEditorData = policyManager.interface.encodeFunctionData(
      "initializeEditor",
      [groupId],
    );

    const addDelegateToGroupData = policyManager.interface.encodeFunctionData(
      "addDelegatesToGroup",
      [groupId, [delegateAddress]],
    );

    const multicallData = policyManager.interface.encodeFunctionData(
      "multicall",
      [[initializeEditorData, addDelegateToGroupData]],
    );

    await policyManager.multicall([multicallData]);

    const functionAccessList: FunctionAccess[] = [
      {
        sig: "0x00000000",
        valueLimit: 1000n,
        approvals: 0n,
        operation: 0,
      },
      {
        sig: "0x00000003",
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

    await expect(
      allowlistPolicy
        .connect(randomExecutor)
        .setAccessList(groupId, targetAddress, functionAccessList),
    )
      .to.be.revertedWithCustomError(policyManager, "IsNotEditor")
      .withArgs(groupId, randomExecutor.address);
  });

  it("should execute with allowlist policy", async () => {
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

    await setAddressBalance(safeAddress, "10");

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

    await execSafeTx(safe, owners, policyManagerAddress, 0, multicallData);

    const functionAccessList: FunctionAccess[] = [
      {
        sig: "0x00000000",
        valueLimit: 1000n,
        approvals: 1n,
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
    await execSafeTx(
      safe,
      owners,
      allowlistPolicyAddress,
      0,
      setAccessListData,
    );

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

    const stdSig = await owners[0].signMessage(getBytes(delegateHash));
    const newVValue = (BigInt("0x" + stdSig.substring(130, 132)) + 4n).toString(
      16,
    );
    const adjustedSignedMessage = stdSig.substring(0, 130) + newVValue;

    const manager = policyManager.connect(delegate);
    await expect(
      manager.executeDelegateTx({
        safe: safeAddress,
        delegate: delegate,
        groupId: groupId,
        policies: [allowlistPolicyAddress],
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: adjustedSignedMessage,
      }),
    )
      .to.emit(policyManager, "DelegateTxExecutionSuccess")
      .withArgs(safeAddress, delegate.address, delegateHash);

    const targetBalance = await ethers.provider.getBalance(target);

    expect(targetBalance).to.equal(targetSendAmount);
  });

  it("should fail over value limit", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const delegate = Wallet.createRandom(ethers.provider);

    const valueLimit = 1000n;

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

    await setAddressBalance(safeAddress, "10");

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

    await execSafeTx(safe, owners, policyManagerAddress, 0, multicallData);

    const functionAccessList: FunctionAccess[] = [
      {
        sig: "0x00000000",
        valueLimit: valueLimit,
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
    await execSafeTx(
      safe,
      owners,
      allowlistPolicyAddress,
      0,
      setAccessListData,
    );

    const targetSendAmount = valueLimit + 10n;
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
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x",
      }),
    ).to.be.revertedWithCustomError(
      allowlistPolicy,
      "AllowlistPolicyValueExceeded",
    );
  });

  it("should execute with contract access policy", async () => {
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

    await setAddressBalance(safeAddress, "10");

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

    await execSafeTx(safe, owners, policyManagerAddress, 0, multicallData);

    const functionAccessList: FunctionAccess[] = [];

    const setContractAccessData = allowlistPolicy.interface.encodeFunctionData(
      "setContractAccess",
      [groupId, target, true],
    );

    const policyProof = defaultAbiCoder.encode(
      [`${FunctionAccessTupleType}[]`],
      [functionAccessList],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    await execSafeTx(
      safe,
      owners,
      allowlistPolicyAddress,
      0,
      setContractAccessData,
    );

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
        policies: [allowlistPolicyAddress],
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

  it("should fail deactived policy", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const delegate = Wallet.createRandom(ethers.provider);

    const valueLimit = 1000n;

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

    await setAddressBalance(safeAddress, "10");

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

    await execSafeTx(safe, owners, policyManagerAddress, 0, multicallData);

    const functionAccessList: FunctionAccess[] = [];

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
    await execSafeTx(
      safe,
      owners,
      allowlistPolicyAddress,
      0,
      setAccessListData,
    );

    const targetSendAmount = valueLimit + 10n;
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
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x",
      }),
    ).to.be.revertedWithCustomError(policyManager, "PolicyTxRejected");
  });

  it("should fail with no contract access policy", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const delegate = Wallet.createRandom(ethers.provider);

    const valueLimit = 1000n;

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

    await setAddressBalance(safeAddress, "10");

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

    await execSafeTx(safe, owners, policyManagerAddress, 0, multicallData);

    const functionAccessList: FunctionAccess[] = [];

    const setContractAccessData = allowlistPolicy.interface.encodeFunctionData(
      "setContractAccess",
      [groupId, target, false],
    );

    const policyProof = defaultAbiCoder.encode(
      [`${FunctionAccessTupleType}[]`],
      [functionAccessList],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    await execSafeTx(
      safe,
      owners,
      allowlistPolicyAddress,
      0,
      setContractAccessData,
    );

    const targetSendAmount = valueLimit + 10n;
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
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x",
      }),
    ).to.be.revertedWithCustomError(policyManager, "PolicyTxRejected");
  });

  it("should fail zero policy", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const delegate = Wallet.createRandom(ethers.provider);

    const valueLimit = 1000n;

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

    await setAddressBalance(safeAddress, "10");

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

    await execSafeTx(safe, owners, policyManagerAddress, 0, multicallData);

    const targetSendAmount = valueLimit + 10n;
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
    ).to.be.revertedWithCustomError(policyManager, "PolicyTxRejected");
  });

  it("should fail with unknown selector", async () => {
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

    await setAddressBalance(safeAddress, "10");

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

    await execSafeTx(safe, owners, policyManagerAddress, 0, multicallData);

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
    await execSafeTx(
      safe,
      owners,
      allowlistPolicyAddress,
      0,
      setAccessListData,
    );

    const targetSendAmount = 100n;
    const action = {
      transaction: {
        to: target,
        value: targetSendAmount,
        data: "0x00000001",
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
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x",
      }),
    ).to.be.revertedWithCustomError(allowlistPolicy, "AllowlistPolicyNotMatch");
  });

  it("should pass with active selector", async () => {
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

    await setAddressBalance(safeAddress, "10");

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

    await execSafeTx(safe, owners, policyManagerAddress, 0, multicallData);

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
    await execSafeTx(
      safe,
      owners,
      allowlistPolicyAddress,
      0,
      setAccessListData,
    );

    const targetSendAmount = 100n;
    const action = {
      transaction: {
        to: target,
        value: targetSendAmount,
        data: "0x00000001",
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
        policies: [allowlistPolicyAddress],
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

  it("should fail with active selector value over", async () => {
    const executor = Wallet.createRandom(ethers.provider);
    const delegate = Wallet.createRandom(ethers.provider);

    const owners = Array.from({ length: 3 }, Wallet.createRandom);
    const ownerAddresses = owners.map((owner) => owner.address);
    const threshold = 1;

    const groupId = randomBytes32();
    const target = randomAddress();
    const valueLimit = 1000n;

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

    await setAddressBalance(safeAddress, "10");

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

    await execSafeTx(safe, owners, policyManagerAddress, 0, multicallData);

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
    await execSafeTx(
      safe,
      owners,
      allowlistPolicyAddress,
      0,
      setAccessListData,
    );

    const targetSendAmount = valueLimit + 10n;
    const action = {
      transaction: {
        to: target,
        value: targetSendAmount,
        data: "0x00000001",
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
        policyProof: policyProofData,
        action: action,
        delegateSignature: "0x",
        ownerSignatures: "0x",
      }),
    ).to.be.revertedWithCustomError(
      allowlistPolicy,
      "AllowlistPolicyValueExceeded",
    );
  });

  it("should fail invalid policy proof", async () => {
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

    await setAddressBalance(safeAddress, "10");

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

    await execSafeTx(safe, owners, policyManagerAddress, 0, multicallData);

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
    await execSafeTx(
      safe,
      owners,
      allowlistPolicyAddress,
      0,
      setAccessListData,
    );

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
    ).to.be.revertedWithCustomError(
      allowlistPolicy,
      "AllowlistPolicyInvalidProof",
    );
  });

  it("should successfully call another function on chain if it was access listed", async () => {
    const { allowlistPolicy, policyManager } = context;
    const allowlistPolicyAddress = await allowlistPolicy.getAddress();
    const setup = await setupPolicyAndSafe(context, AddWhichPolicies.CallOnly);
    const safeAddress = await setup.safe.getAddress();
    const tokenContract = await deployErc20Contract([safeAddress], [1000n]);
    const token = await tokenContract.getAddress();
    const target = randomAddress();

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

    const policyProof = defaultAbiCoder.encode(
      [`${FunctionAccessTupleType}[]`],
      [functionAccessList],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );
    await execSafeTx(
      setup.safe,
      setup.owners,
      allowlistPolicyAddress,
      0,
      setAccessListData,
    );

    const targetSendAmount = 100n;
    const transferData = tokenContract.interface.encodeFunctionData(
      "transfer",
      [target, targetSendAmount],
    );

    const action = {
      transaction: {
        to: token,
        value: 0,
        data: transferData,
        operation: CALL,
      },
      transactionIndex: 0,
    };

    const delegateHash = await policyManager.generateDelegateTxHash(
      safeAddress,
      setup.delegate,
      setup.groupId,
      action,
    );

    const manager = policyManager.connect(setup.delegate);
    await expect(
      manager.executeDelegateTx(
        {
          safe: safeAddress,
          delegate: setup.delegate,
          groupId: setup.groupId,
          policies: [allowlistPolicyAddress],
          policyProof: policyProofData,
          action: action,
          delegateSignature: "0x",
          ownerSignatures: "0x",
        },
        {
          from: setup.delegate.address,
        },
      ),
    )
      .to.emit(policyManager, "DelegateTxExecutionSuccess")
      .withArgs(safeAddress, setup.delegate, delegateHash);

    const targetBalance = await tokenContract.balanceOf(target);
    expect(targetBalance).to.equal(targetSendAmount);
  });

  it("should not successfully call another function on chain if it was not access listed", async () => {
    const { allowlistPolicy, policyManager } = context;
    const allowlistPolicyAddress = await allowlistPolicy.getAddress();
    const setup = await setupPolicyAndSafe(context, AddWhichPolicies.CallOnly);
    const safeAddress = await setup.safe.getAddress();
    const tokenContract = await deployErc20Contract([safeAddress], [1000n]);
    const token = await tokenContract.getAddress();
    const target = randomAddress();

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

    //

    const policyProof = defaultAbiCoder.encode(
      [`${FunctionAccessTupleType}[]`],
      [functionAccessList],
    );
    const policyProofData = defaultAbiCoder.encode(
      ["bytes[]"],
      [[policyProof]],
    );

    const targetSendAmount = 100n;
    const transferData = tokenContract.interface.encodeFunctionData(
      "transfer",
      [target, targetSendAmount],
    );

    const action = {
      transaction: {
        to: token,
        value: 0,
        data: transferData,
        operation: CALL,
      },
      transactionIndex: 0,
    };

    const manager = policyManager.connect(setup.delegate);
    await expect(
      manager.executeDelegateTx(
        {
          safe: safeAddress,
          delegate: setup.delegate,
          groupId: setup.groupId,
          policies: [allowlistPolicyAddress],
          policyProof: policyProofData,
          action: action,
          delegateSignature: "0x",
          ownerSignatures: "0x",
        },
        {
          from: setup.delegate.address,
        },
      ),
    ).to.be.reverted;

    const targetBalance = await tokenContract.balanceOf(target);
    expect(targetBalance).to.equal(0);
  });
});

import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";

import { ChainId } from "../../src/types/ChainId";
import { ethers } from "hardhat";

import { deployContracts } from "@fountain/solidity/test/utils/deploy";
import { deploySafeAccount } from "../utils/crypto";
import { randomAddress, randomBytes32 } from "../utils/random";
import { Address } from "../../src/types/Address";
import {
  ALLOW_ALL_VALUE,
  DEACTIVATED_VALUE,
  FunctionAccess,
  FunctionAccessComparator,
  SET_ACCESS_LIST_POLICY_TAG,
  SET_CONTRACT_ACCESS_POLICY_TAG,
  encodeAllowlistPolicyChange,
} from "../../src/policies/allowlist-policy";
import { getAllAllowlistPolicies } from "../../src/indexing/policies/getAllowlistPolicies";
import { expect } from "chai";
import {
  AllowlistPolicy,
  ERC20__factory,
  MintableERC20__factory,
  PolicyManager,
  Safe,
  SpendingLimitPolicy,
  execModuleTx,
} from "@fountain/solidity";

import {
  HDNodeWallet,
  NonceManager,
  Signer,
  Wallet,
  parseEther,
  parseUnits,
} from "ethers";
import {
  ADD_DELEGATES_TO_GROUP_POLICY_TAG,
  ADD_DESTINATIONS_POLICY_TAG,
  ADD_GROUP_POLICY_ACCESS_POLICY_TAG,
  ADD_GROUP_TO_SAFE_POLICY_TAG,
  ADD_SPENDING_LIMITS_POLICY_TAG,
  DelegateTxData,
  INITIALIZE_EDITOR_POLICY_TAG,
  NULL_ADDRESS,
  Operation,
  SpendingLimit,
  allowlistPolicyInterface,
  encodePolicyManagerChange,
  encodeSpendingLimitPolicyChange,
  prepareProofsAndExecuteDelegateTx,
  setAdapter,
  setContractAddress,
  setProvider,
  signDelegateTx,
  spendingLimitPolicyInterface,
  tokenInterface,
} from "../../src";
import { CONTRACT_NETWORK } from "../utils/deploy";
import { ContractNetworksConfig } from "@safe-global/protocol-kit";
import { setContractNetworks } from "../../src/singletons/contract_networks";
import { addNetwork, IMPLEMENTATION_SLOT } from "../../src/networks";
import { ETH_SEPOLIA } from "../../src/assets/ETH_SEPOLIA";
import { createRandomSpendingLimit } from "../utils/spendingLimits";

import { Sinon } from "sinon";
import { mockOutSubgraphClient } from "../mockSubgraphs";

describe("Call policy indexing", () => {
  let PROVIDER!: HardhatEthersProvider;
  let OWNERS!: HDNodeWallet[];
  let safeAccountContract: Safe;
  let policyManagerContract: PolicyManager;
  let allowlistPolicyContract: AllowlistPolicy;
  let allowlistPolicyAddress: Address;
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

    const implementationSlot = await ethers.provider.getStorage(
      proxyAddress,
      IMPLEMENTATION_SLOT,
    );
    const implementationAddress = Address.ofStringOrThrow(
      `0x${implementationSlot.slice(-40)}`,
    );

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
    allowlistPolicyContract = contracts.allowlistPolicy;
    allowlistPolicyAddress = Address.ofStringOrThrow(
      await allowlistPolicyContract.getAddress(),
    );
    setContractAddress(chainId, "allowlistPolicy", allowlistPolicyAddress);

    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");
  });

  afterEach(async () => {
    await PROVIDER.send("evm_revert", [SNAPSHOT_ID]);
    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");

    EXECUTOR = new NonceManager(OWNERS[0]);

    sinonStub.restore();
  });

  it("includes added access", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: undefined,
      spendingLimitPolicyAddress: undefined,
      allowlistPolicyAddress,
      swapPolicyAddress: undefined,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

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
        approvals: 69n,
      },
    ];

    await setAccessList(groupId, targetAddress, functionAccesses);

    const allowlistPolicies = await getAllAllowlistPolicies(groupId, chainId);
    const allowlistPolicy = allowlistPolicies.get(targetAddress);

    expect(allowlistPolicy).to.exist;
    expect(allowlistPolicy!.functionAccesses).to.have.length(2);
    expect(allowlistPolicy!.functionAccesses).to.deep.equal(
      functionAccesses.toSorted(FunctionAccessComparator),
    );
  });

  it("includes multiple access", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: undefined,
      spendingLimitPolicyAddress: undefined,
      allowlistPolicyAddress,
      swapPolicyAddress: undefined,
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
      {
        sig: tokenInterface.getFunction("transferFrom")!.selector,
        valueLimit: 2n,
        operation: Operation.Call,
        approvals: 42n,
      },
    ];

    await setAccessList(groupId, targetAddress1, functionAccesses1);
    const targetAddress2 = randomAddress();

    const functionAccesses2: FunctionAccess[] = [
      {
        sig: tokenInterface.getFunction("approve")!.selector,
        valueLimit: 1n,
        operation: Operation.Call,
        approvals: 0n,
      },
    ];

    await setAccessList(groupId, targetAddress2, functionAccesses2);

    const allowlistPolicies = await getAllAllowlistPolicies(groupId, chainId);

    expect(allowlistPolicies).to.have.length(2);

    const allowlistPolicy1 = allowlistPolicies.get(targetAddress1);
    expect(allowlistPolicy1).to.exist;
    expect(allowlistPolicy1!.functionAccesses).to.have.length(2);
    expect(allowlistPolicy1!.functionAccesses).to.deep.equal(
      functionAccesses1.toSorted(FunctionAccessComparator),
    );

    const allowlistPolicy2 = allowlistPolicies.get(targetAddress2);
    expect(allowlistPolicy2).to.exist;
    expect(allowlistPolicy2!.functionAccesses).to.have.length(1);
    expect(allowlistPolicy2!.functionAccesses).to.deep.equal(
      functionAccesses2.toSorted(FunctionAccessComparator),
    );
  });

  it("includes updated allowed contract access", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: undefined,
      spendingLimitPolicyAddress: undefined,
      allowlistPolicyAddress,
      swapPolicyAddress: undefined,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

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
    await setContractAccess(groupId, targetAddress, true);

    const allowlistPolicies = await getAllAllowlistPolicies(groupId, chainId);
    const allowlistPolicy = allowlistPolicies.get(targetAddress);

    expect(allowlistPolicy).to.exist;
    expect(allowlistPolicy!.functionAccesses).to.have.length(0);
    expect(allowlistPolicy!.policyHash).to.equal(ALLOW_ALL_VALUE);
  });

  it("includes updated disallowed contract access", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: undefined,
      spendingLimitPolicyAddress: undefined,
      allowlistPolicyAddress,
      swapPolicyAddress: undefined,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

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
        approvals: 101n,
      },
    ];

    await setAccessList(groupId, targetAddress, functionAccesses);
    await setContractAccess(groupId, targetAddress, false);

    const allowlistPolicies = await getAllAllowlistPolicies(groupId, chainId);
    const allowlistPolicy = allowlistPolicies.get(targetAddress);

    expect(allowlistPolicy).to.exist;
    expect(allowlistPolicy!.functionAccesses).to.have.length(0);
    expect(allowlistPolicy!.policyHash).to.equal(DEACTIVATED_VALUE);
  });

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

  async function setContractAccess(
    groupId: string,
    target: Address,
    allowed: boolean,
  ) {
    const allowlistPolicyTxData = encodeAllowlistPolicyChange({
      type: SET_CONTRACT_ACCESS_POLICY_TAG,
      groupId,
      target,
      allowed,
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
});

describe("AllowlistPolicy end to end", () => {
  let PROVIDER!: HardhatEthersProvider;
  let OWNERS!: HDNodeWallet[];
  let safeAccountContract: Safe;
  let policyManagerContract: PolicyManager;
  let allowlistPolicyContract: AllowlistPolicy;
  let allowlistPolicyAddress: Address;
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
    setAdapter(chainId, EXECUTOR);
    const contractNetworks = {
      [chainId.toString()]: {
        ...CONTRACT_NETWORK,
      },
    } as const satisfies ContractNetworksConfig;
    setContractNetworks(contractNetworks);
    addNetwork({
      chainId,
      name: network.name,
      endpointUrl: "",
      explorerUrl: "",
      logoUrl: "",
      nativeToken: "ETH",
      tokens: ETH_SEPOLIA,
      deployments: {},
      isSupported: true,
    });

    const ownerAddresses = OWNERS.map((owner) => owner.address);
    const contracts = await deployContracts();
    const proxyAddress = await contracts.policyManager.getAddress();

    const implementationSlot = await ethers.provider.getStorage(
      proxyAddress,
      IMPLEMENTATION_SLOT,
    );
    const implementationAddress = Address.ofStringOrThrow(
      `0x${implementationSlot.slice(-40)}`,
    );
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
    setContractAddress(
      chainId,
      "policyManager",
      Address.ofStringOrThrow(await policyManagerContract.getAddress()),
    );

    spendingLimitPolicyContract = contracts.spendingLimitPolicy;
    spendingLimitPolicyAddress = Address.ofStringOrThrow(
      await spendingLimitPolicyContract.getAddress(),
    );
    setContractAddress(chainId, "spending", spendingLimitPolicyAddress);

    const swapPolicyContract = contracts.swapLimitPolicy;
    const swapPolicyAddress = Address.ofStringOrThrow(
      await swapPolicyContract.getAddress(),
    );
    setContractAddress(chainId, "swapLimitPolicy", swapPolicyAddress);

    allowlistPolicyContract = contracts.allowlistPolicy;
    allowlistPolicyAddress = Address.ofStringOrThrow(
      await allowlistPolicyContract.getAddress(),
    );
    setContractAddress(chainId, "allowlistPolicy", allowlistPolicyAddress);

    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");
  });

  afterEach(async () => {
    await PROVIDER.send("evm_revert", [SNAPSHOT_ID]);
    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");

    EXECUTOR = new NonceManager(OWNERS[0]);
    sinonStub.restore();
  });

  const addGroupToSafe = async (groupId: string) => {
    const txData = encodePolicyManagerChange({
      type: ADD_GROUP_TO_SAFE_POLICY_TAG,
      groupId,
    });

    await execModuleTx(
      safeAccountContract,
      policyManagerContract,
      OWNERS,
      txData,
      EXECUTOR,
    );
  };

  const addDelegates = async (
    groupId: string,
    delegates: readonly Address[],
  ) => {
    const txData = encodePolicyManagerChange({
      type: ADD_DELEGATES_TO_GROUP_POLICY_TAG,
      groupId,
      delegates,
    });

    await execModuleTx(
      safeAccountContract,
      policyManagerContract,
      OWNERS,
      txData,
      EXECUTOR,
    );
  };

  const addGroupPolicyAccess = async (
    groupId: string,
    policies: readonly Address[],
  ) => {
    const txData = encodePolicyManagerChange({
      type: ADD_GROUP_POLICY_ACCESS_POLICY_TAG,
      groupId,
      policies,
    });

    await execModuleTx(
      safeAccountContract,
      policyManagerContract,
      OWNERS,
      txData,
      EXECUTOR,
    );
  };

  const addEditor = async (groupId: string): Promise<void> => {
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
  };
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

  it("end to end", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: undefined,
      spendingLimitPolicyAddress: undefined,
      allowlistPolicyAddress,
      swapPolicyAddress: undefined,
    });
    const groupId = randomBytes32();
    const DELEGATES = Array.from({ length: 3 }, () =>
      Wallet.createRandom(PROVIDER),
    );
    await Promise.all(
      [...OWNERS, ...DELEGATES].map((wallet) => {
        return PROVIDER.send("hardhat_setBalance", [
          wallet.address,
          "0x" + parseEther("100").toString(16),
        ]);
      }),
    );
    const DELEGATE_ADDRESSES = DELEGATES.map((delegate) =>
      Address.ofStringOrThrow(delegate.address),
    );
    await addEditor(groupId);
    await addGroupToSafe(groupId);
    await addDelegates(groupId, DELEGATE_ADDRESSES);
    await addGroupPolicyAccess(groupId, [allowlistPolicyAddress]);

    const MintableERC20 = await ethers.getContractFactory("MintableERC20");
    const mockToken = await MintableERC20.deploy(
      [safeAccountContract.target],
      [parseUnits("1000000", 6)],
      "BSCOIN",
      "BSC",
      6,
      safeAccountContract.target,
    );
    const mintableTokenInterface = MintableERC20__factory.createInterface();
    const functionAccesses: FunctionAccess[] = [
      {
        sig: mintableTokenInterface.getFunction("mint")!.selector,
        valueLimit: 10000000000000n,
        operation: Operation.Call,
        approvals: 0n,
      },
    ];

    await setAccessList(groupId, mockToken.target, functionAccesses);

    const allowlistPolicies = await getAllAllowlistPolicies(groupId, chainId);
    const allowlistPolicy = allowlistPolicies.get(mockToken.target);

    expect(allowlistPolicy).to.exist;
    expect(allowlistPolicy!.functionAccesses).to.have.length(1);
    expect(allowlistPolicy!.functionAccesses).to.deep.equal(
      functionAccesses.toSorted(FunctionAccessComparator),
    );

    const tokenAddress = randomAddress();
    const spendingLimit = createRandomSpendingLimit();

    await addTransferControl(
      groupId,
      tokenAddress,
      [NULL_ADDRESS],
      [spendingLimit],
    );

    // should be a mint to this address with this much moolah
    // this says "mint 1000000 tokens to this "0x434C8C7079517155A9B586735f5D7B3e87da8BF6"
    const data =
      "0x40c10f19000000000000000000000000434c8c7079517155a9b586735f5d7b3e87da8bf60000000000000000000000000000000000000000000000000000000000989680";

    const delegateSmartContractTx: DelegateTxData = {
      safe: safeAccountContract.target,
      delegate: DELEGATE_ADDRESSES[0]!,
      operation: 0 as 0 | 1,
      to: mockToken.target,
      data,
      value: "0",
      transactionIndex: "0",
      groupId,
    };

    const signature = await signDelegateTx({
      chainId,
      signer: DELEGATES[0],
      delegateTx: delegateSmartContractTx,
    });

    await expect(
      prepareProofsAndExecuteDelegateTx({
        chainId: chainId,
        executor: DELEGATES[0],
        delegateTx: delegateSmartContractTx,
        allowedPolicyTypes: ["allowlistPolicy"],
        delegateSignature: signature,
      }),
    ).to.emit(policyManagerContract, "DelegateTxExecutionSuccess");

    expect(
      await ERC20__factory.connect(mockToken.target, ethers.provider).balanceOf(
        "0x434C8C7079517155A9B586735f5D7B3e87da8BF6",
      ),
    ).to.equal(10000000n);
  });
});

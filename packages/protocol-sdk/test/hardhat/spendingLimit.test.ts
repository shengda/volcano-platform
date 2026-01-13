import { deployContracts } from "@fountain/solidity/test/utils/deploy";
import {
  PolicyManager,
  Safe,
  SpendingLimitPolicy,
  execModuleTx,
} from "@fountain/solidity";
import { HDNodeWallet, NonceManager, Signer, Wallet, parseEther } from "ethers";
import { before, it } from "mocha";
import { expect } from "chai";
import {
  NULL_ADDRESS,
  spendingLimitPolicyInterface,
} from "../../src/constants";
import { getAllSpendingLimits } from "../../src/indexing/spendingLimits/getSpendingLimits";
import {
  ADD_DESTINATIONS_POLICY_TAG,
  ADD_SPENDING_LIMITS_POLICY_TAG,
  INITIALIZE_EDITOR_POLICY_TAG,
  encodeSpendingLimitPolicyChange,
  encodePolicyManagerChange,
  SpendingLimit,
  setProvider,
  setContractAddress,
} from "../../src";
import { deploySafeAccount } from "../utils/crypto";
import { ethers, upgrades } from "hardhat";
import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";
import { Address } from "../../src/types/Address";
import { createRandomSpendingLimit } from "../utils/spendingLimits";
import { ChainId } from "../../src/types/ChainId";
import { randomAddress, randomBytes32 } from "../utils/random";

import { Sinon } from "sinon";
import { mockOutSubgraphClient } from "../mockSubgraphs";

describe("Spending limit policy indexing", () => {
  let PROVIDER!: HardhatEthersProvider;
  let OWNERS!: HDNodeWallet[];
  let safeAccountContract: Safe;
  let policyManagerContract: PolicyManager;
  let spendingLimitPolicyContract: SpendingLimitPolicy;
  let chainId: ChainId;
  let SNAPSHOT_ID!: unknown;
  let EXECUTOR: Signer;
  let sinonStub: Sinon;
  let policyManagerAddress: Address;
  let spendingLimitPolicyAddress: Address;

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
    policyManagerAddress = await policyManagerContract.getAddress();
    spendingLimitPolicyAddress = await spendingLimitPolicyContract.getAddress();
    setContractAddress(
      chainId,
      "policyManager",
      Address.ofStringOrThrow(policyManagerAddress),
    );
    setContractAddress(
      chainId,
      "spending",
      Address.ofStringOrThrow(spendingLimitPolicyAddress),
    );

    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");
  });

  afterEach(async () => {
    await PROVIDER.send("evm_revert", [SNAPSHOT_ID]);
    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");

    EXECUTOR = new NonceManager(OWNERS[0]);
    sinonStub.restore();
  });

  it("includes added allowance", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress: undefined,
      swapPolicyAddress: undefined,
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

    const spendingLimits = await getAllSpendingLimits(groupId, chainId);

    const onChainSpendingLimit = spendingLimits.get(tokenAddress);

    expect(onChainSpendingLimit).to.exist;
    expect(onChainSpendingLimit).to.have.length(1);
    expect(onChainSpendingLimit).to.deep.contain(spendingLimit);
  });

  it("includes added multiple allowance", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress: undefined,
      swapPolicyAddress: undefined,
    });
    const groupId = randomBytes32();

    const tokenAddress1 = randomAddress();
    const token1SpendingLimits = createRandomSpendingLimits(2);

    await addEditor(groupId);

    await addTransferControl(
      groupId,
      tokenAddress1,
      [NULL_ADDRESS],
      token1SpendingLimits,
    );

    const tokenAddress2 = randomAddress();
    const token2SpendingLimits = createRandomSpendingLimits(4);

    await addTransferControl(
      groupId,
      tokenAddress2,
      [NULL_ADDRESS],
      token2SpendingLimits,
    );

    const spendingLimits = await getAllSpendingLimits(groupId, chainId);

    const onChainLimitToken1 = spendingLimits.get(tokenAddress1);
    const onChainLimitToken2 = spendingLimits.get(tokenAddress2);

    expect(onChainLimitToken1).to.have.length(2);
    expect(onChainLimitToken2).to.have.length(4);

    for (const spendingLimit of token1SpendingLimits) {
      expect(onChainLimitToken1).to.deep.contain(spendingLimit);
    }

    for (const spendingLimit of token2SpendingLimits) {
      expect(onChainLimitToken2).to.deep.contain(spendingLimit);
    }
  });

  it("includes added multiple allowance with remove 1", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress: undefined,
      swapPolicyAddress: undefined,
    });
    const groupId = randomBytes32();

    await addEditor(groupId);

    const tokenAddress1 = randomAddress();
    const token1SpendingLimits = Array.from(
      { length: 2 },
      createRandomSpendingLimit,
    );

    await addTransferControl(
      groupId,
      tokenAddress1,
      [NULL_ADDRESS],
      token1SpendingLimits,
    );

    const tokenAddress2 = randomAddress();
    const token2SpendingLimits = createRandomSpendingLimits(4);

    await addTransferControl(
      groupId,
      tokenAddress2,
      [NULL_ADDRESS],
      token2SpendingLimits,
    );

    await removeTransferControl(groupId, tokenAddress1);

    const spendingLimits = await getAllSpendingLimits(groupId, chainId);

    const onChainLimitToken1 = spendingLimits.get(tokenAddress1);
    const onChainLimitToken2 = spendingLimits.get(tokenAddress2);

    expect(onChainLimitToken1).to.have.length(0);
    expect(onChainLimitToken2).to.have.length(4);

    for (const spendingLimit of token2SpendingLimits) {
      expect(onChainLimitToken2).to.deep.contain(spendingLimit);
    }
  });

  it("includes added multiple allowances with remove all", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress: undefined,
      swapPolicyAddress: undefined,
    });
    const groupId = randomBytes32();

    const tokenAddress1 = randomAddress();
    const token1SpendingLimits = createRandomSpendingLimits(2);

    await addEditor(groupId);

    await addTransferControl(
      groupId,
      tokenAddress1,
      [NULL_ADDRESS],
      token1SpendingLimits,
    );

    const tokenAddress2 = randomAddress();
    const token2SpendingLimits = createRandomSpendingLimits(4);

    await addTransferControl(
      groupId,
      tokenAddress2,
      [NULL_ADDRESS],
      token2SpendingLimits,
    );

    await removeTransferControl(groupId, tokenAddress1);
    await removeTransferControl(groupId, tokenAddress2);

    const spendingLimits = await getAllSpendingLimits(groupId, chainId);

    const onChainLimitToken1 = spendingLimits.get(tokenAddress1);
    const onChainLimitToken2 = spendingLimits.get(tokenAddress2);

    expect(onChainLimitToken1).to.have.length(0);
    expect(onChainLimitToken2).to.have.length(0);
    expect([...spendingLimits.keys()]).to.have.length(2);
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

  async function removeTransferControl(groupId: string, tokenAddress: Address) {
    const spendingLimitTxData = encodeSpendingLimitPolicyChange({
      type: ADD_SPENDING_LIMITS_POLICY_TAG,
      groupId,
      token: tokenAddress,
      limits: [], // removes token addresses for spending limit policy on token address
    });

    await execModuleTx(
      safeAccountContract,
      spendingLimitPolicyContract,
      OWNERS,
      spendingLimitTxData,
      EXECUTOR,
    );
  }

  function createRandomSpendingLimits(count: number): SpendingLimit[] {
    return Array.from({ length: count }, createRandomSpendingLimit);
  }
});

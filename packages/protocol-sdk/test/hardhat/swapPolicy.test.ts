import {
  PolicyManager,
  Safe,
  SwapLimitPolicy,
  execModuleTx,
} from "@fountain/solidity";
import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";
import { HDNodeWallet, NonceManager, Signer, Wallet, parseEther } from "ethers";
import { ChainId } from "../../src/types/ChainId";
import { ethers, upgrades } from "hardhat";
import {
  INITIALIZE_EDITOR_POLICY_TAG,
  encodePolicyManagerChange,
  getAllSwapLimits,
  setContractAddress,
  setProvider,
  swapPolicyInterface,
} from "../../src";
import { deployContracts } from "@fountain/solidity/test/utils/deploy";
import { deploySafeAccount } from "../utils/crypto";
import { randomAddress, randomBytes32 } from "../utils/random";
import { Address } from "../../src/types/Address";
import { expect } from "chai";
import {
  ADD_SWAP_LIMITS_POLICY_TAG,
  encodeSwapPolicyChange,
  SwapLimit,
  SwapLimitComparator,
} from "../../src/policies/swap-limit-policy";
import { createRandomSwapLimits } from "../utils/swapLimits";

import { Sinon } from "sinon";
import { mockOutSubgraphClient } from "../mockSubgraphs";

describe("Swap policy indexing", () => {
  let PROVIDER!: HardhatEthersProvider;
  let OWNERS!: HDNodeWallet[];
  let safeAccountContract: Safe;
  let policyManagerContract: PolicyManager;
  let swapPolicyContract: SwapLimitPolicy;
  let swapPolicyAddress: Address;
  let chainId: ChainId;
  let SNAPSHOT_ID!: unknown;
  let EXECUTOR: Signer;
  let sinonStub: Sinon;

  before(async () => {
    PROVIDER = ethers.provider;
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
    swapPolicyContract = contracts.swapLimitPolicy;
    swapPolicyAddress = Address.ofStringOrThrow(
      await swapPolicyContract.getAddress(),
    );
    setContractAddress(chainId, "swapLimitPolicy", swapPolicyAddress);

    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");
  });

  afterEach(async () => {
    await PROVIDER.send("evm_revert", [SNAPSHOT_ID]);
    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");

    EXECUTOR = new NonceManager(OWNERS[0]);
    sinonStub.restore();
  });

  it("includes added swap limits", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target,
      spendingLimitPolicyAddress: undefined,
      allowlistPolicyAddress: undefined,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const inputToken = randomAddress();
    const swapLimits: SwapLimit[] =
      createRandomSwapLimits(2).toSorted(SwapLimitComparator);

    await setSwapLimits(groupId, inputToken, swapLimits);

    const swapPolicies = await getAllSwapLimits(groupId, chainId);
    const swapPolicy = swapPolicies.get(inputToken);

    expect(swapPolicies.size).to.equal(1);
    expect(swapPolicy).to.deep.equal(swapLimits);
  });

  it("includes swap limits for multiple input tokens", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target,
      spendingLimitPolicyAddress: undefined,
      allowlistPolicyAddress: undefined,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const inputToken1 = randomAddress();
    const inputToken2 = randomAddress();
    const swapLimits1: SwapLimit[] =
      createRandomSwapLimits(2).toSorted(SwapLimitComparator);
    const swapLimits2: SwapLimit[] =
      createRandomSwapLimits(2).toSorted(SwapLimitComparator);

    await setSwapLimits(groupId, inputToken1, swapLimits1);
    await setSwapLimits(groupId, inputToken2, swapLimits2);

    const swapPolicies = await getAllSwapLimits(groupId, chainId);

    expect(swapPolicies.size).to.equal(2);
    expect(swapPolicies.get(inputToken1)).to.deep.equal(swapLimits1);
    expect(swapPolicies.get(inputToken2)).to.deep.equal(swapLimits2);
  });

  it("does not include input tokens with no swap limits", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target,
      spendingLimitPolicyAddress: undefined,
      allowlistPolicyAddress: undefined,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const inputToken = randomAddress();
    const swapLimits: SwapLimit[] =
      createRandomSwapLimits(2).toSorted(SwapLimitComparator);

    await setSwapLimits(groupId, inputToken, swapLimits);
    await setSwapLimits(groupId, inputToken, []);

    const swapPolicies = await getAllSwapLimits(groupId, chainId);
    const swapPolicy = swapPolicies.get(inputToken);

    expect(swapPolicies.size).to.equal(0);
    expect(swapPolicy).to.be.undefined;
  });

  it("includes only the newest swap limits for each input token", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target,
      spendingLimitPolicyAddress: undefined,
      allowlistPolicyAddress: undefined,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const inputToken = randomAddress();
    const swapLimits1: SwapLimit[] =
      createRandomSwapLimits(2).toSorted(SwapLimitComparator);
    const swapLimits2: SwapLimit[] =
      createRandomSwapLimits(2).toSorted(SwapLimitComparator);

    await setSwapLimits(groupId, inputToken, swapLimits1);
    await setSwapLimits(groupId, inputToken, swapLimits2);

    const swapPolicies = await getAllSwapLimits(groupId, chainId);
    const swapPolicy = swapPolicies.get(inputToken);

    expect(swapPolicies.size).to.equal(1);
    expect(swapPolicy).to.deep.equal(swapLimits2);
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

  async function setSwapLimits(
    groupId: string,
    inputToken: Address,
    swapLimits: readonly SwapLimit[],
  ) {
    const swapPolicyTxData = encodeSwapPolicyChange({
      type: ADD_SWAP_LIMITS_POLICY_TAG,
      groupId,
      inputToken,
      limits: swapLimits,
    });

    const txData = swapPolicyInterface.encodeFunctionData("multicall", [
      [swapPolicyTxData],
    ]);

    await execModuleTx(
      safeAccountContract,
      swapPolicyContract,
      OWNERS,
      txData,
      EXECUTOR,
    );
  }
});

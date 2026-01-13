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
  ADD_DESTINATIONS_POLICY_TAG,
  INITIALIZE_EDITOR_POLICY_TAG,
  REMOVE_DESTINATIONS_POLICY_TAG,
  encodePolicyManagerChange,
  encodeSpendingLimitPolicyChange,
  setContractAddress,
  setProvider,
} from "../../src";
import { deploySafeAccount } from "../utils/crypto";
import { ethers, upgrades } from "hardhat";
import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";
import { deployContracts } from "@fountain/solidity/test/utils/deploy";
import { Address } from "../../src/types/Address";
import { getAllDestinations } from "../../src/indexing/destinations/getDestinations";
import { ChainId } from "../../src/types/ChainId";
import { randomAddress, randomBytes32 } from "../utils/random";

import { Sinon } from "sinon";
import { mockOutSubgraphClient } from "../mockSubgraphs";

describe("Delegate indexing", () => {
  let PROVIDER: HardhatEthersProvider;
  let safeAccountContract: Safe;
  let policyManagerContract: PolicyManager;
  let spendingLimitPolicyContract: SpendingLimitPolicy;
  let chainId: ChainId;
  let EXECUTOR: Signer;
  let sinonStub: Sinon;

  let OWNERS!: HDNodeWallet[];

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
      EXECUTOR,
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
    policyManagerContract = contracts.policyManager;
    setContractAddress(
      chainId,
      "policyManager",
      Address.ofStringOrThrow(policyManagerContract.target.toString()),
    );
    setContractAddress(
      chainId,
      "spending",
      Address.ofStringOrThrow(spendingLimitPolicyContract.target.toString()),
    );
  });

  afterEach(() => {
    sinonStub.restore();
  });

  it("includes added destination addresses", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress: spendingLimitPolicyContract.target.toString(),
      allowlistPolicyAddress: undefined,
      swapPolicyAddress: undefined,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const destinationAddress = randomAddress();
    const tokenAddress = randomAddress();

    await addDestinations(groupId, tokenAddress, [destinationAddress]);

    const delegates = await getAllDestinations(groupId, tokenAddress, chainId);

    expect(delegates).to.have.length(1);
    expect(delegates).to.deep.contain(destinationAddress);
    const otherAddress = randomAddress();
    expect(delegates).to.not.deep.contain(otherAddress);
  });

  it("includes added multiple allowlisted addresses", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress: spendingLimitPolicyContract.target.toString(),
      allowlistPolicyAddress: undefined,
      swapPolicyAddress: undefined,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const tokenAddress = randomAddress();
    const destinationAddress1 = randomAddress();
    const destinationAddress2 = randomAddress();

    await addDestinations(groupId, tokenAddress, [
      destinationAddress1,
      destinationAddress2,
    ]);

    const delegates = await getAllDestinations(groupId, tokenAddress, chainId);

    expect(delegates).to.have.length(2);
    expect(delegates).to.deep.contain(destinationAddress1);
    expect(delegates).to.deep.contain(destinationAddress2);
  });

  it("includes added multiple allowlisted addresses with remove target 1", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress: spendingLimitPolicyContract.target.toString(),
      allowlistPolicyAddress: undefined,
      swapPolicyAddress: undefined,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const tokenAddress = randomAddress();
    const destinationAddress1 = randomAddress();
    const destinationAddress2 = randomAddress();

    await addDestinations(groupId, tokenAddress, [
      destinationAddress1,
      destinationAddress2,
    ]);
    await removeDestinations(groupId, tokenAddress, [destinationAddress1]);

    const delegates = await getAllDestinations(groupId, tokenAddress, chainId);
    expect(delegates).to.have.length(1);

    expect(delegates).to.not.deep.contain(destinationAddress1);
    expect(delegates).to.deep.contain(destinationAddress2);
  });

  async function addDestinations(
    groupId: string,
    tokenAddress: Address,
    destinations: readonly Address[],
  ) {
    const addDestinationTxData = encodeSpendingLimitPolicyChange({
      type: ADD_DESTINATIONS_POLICY_TAG,
      groupId,
      token: tokenAddress,
      destinations,
    });
    await execModuleTx(
      safeAccountContract,
      spendingLimitPolicyContract,
      OWNERS,
      addDestinationTxData,
      EXECUTOR,
    );
  }

  async function removeDestinations(
    groupId: string,
    tokenAddress: Address,
    destinations: readonly Address[],
  ) {
    const addDestinationTxData = encodeSpendingLimitPolicyChange({
      type: REMOVE_DESTINATIONS_POLICY_TAG,
      groupId,
      token: tokenAddress,
      destinations,
    });
    await execModuleTx(
      safeAccountContract,
      spendingLimitPolicyContract,
      OWNERS,
      addDestinationTxData,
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
});

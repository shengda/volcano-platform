import { PolicyManager, GnosisSafe, execModuleTx } from "@fountain/solidity";
import { HDNodeWallet, NonceManager, Signer, Wallet, parseEther } from "ethers";
import { before, it } from "mocha";
import { expect } from "chai";
import { mockOutSubgraphClient } from "../mockSubgraphs";
import { getSafeGroupIds } from "../../src/indexing/groups/getSafeGroupIds";
import {
  ADD_GROUP_TO_SAFE_POLICY_TAG,
  REMOVE_GROUP_FROM_SAFE_POLICY_TAG,
  encodePolicyManagerChange,
  setContractAddress,
  setProvider,
} from "../../src";
import { deploySafeAccount } from "../utils/crypto";
import { ethers, upgrades } from "hardhat";
import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";
import { deployContracts } from "@fountain/solidity/test/utils/deploy";
import { Address } from "../../src/types/Address";
import { ChainId } from "../../src/types/ChainId";
import { randomBytes32 } from "../utils/random";
import { SinonStub } from "sinon";
describe("Group indexing", () => {
  let PROVIDER: HardhatEthersProvider;
  let safeAccountContract: GnosisSafe;
  let safeAccountAddress: Address;
  let policyManagerContract: PolicyManager;
  let chainId: ChainId;
  let EXECUTOR: Signer;
  let sinonStub: SinonStub;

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
    safeAccountAddress = Address.ofStringOrThrow(
      await safeAccountContract.getAddress(),
    );

    policyManagerContract = contracts.policyManager;
    setContractAddress(
      chainId,
      "policyManager",
      Address.ofStringOrThrow(await policyManagerContract.getAddress()),
    );
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: await policyManagerContract.getAddress(),
      spendingLimitPolicyAddress: undefined,
      allowlistPolicyAddress: undefined,
      swapPolicyAddress: undefined,
    });
  });

  after(() => {
    sinonStub.restore();
  });

  it("includes added group ids and successfully removes", async () => {
    const groupId = randomBytes32();
    await addGroupToSafe(groupId);
    let groupIds = await getSafeGroupIds(safeAccountAddress, chainId);

    expect(groupIds).to.have.length(1);
    expect(groupIds).to.deep.contain(groupId);
    const otherGroup = randomBytes32();
    expect(groupIds).to.not.deep.contain(otherGroup);

    await removeGroupFromSafe(groupId);
    groupIds = await getSafeGroupIds(safeAccountAddress, chainId);

    expect(groupIds).to.have.length(0);
    expect(groupIds).to.not.deep.contain(groupId);
  });

  it("includes added multiple group ids with remove target 1", async () => {
    const groupId1 = randomBytes32();
    const groupId2 = randomBytes32();

    await addGroupToSafe(groupId1);
    await addGroupToSafe(groupId2);

    await removeGroupFromSafe(groupId2);

    const groupIds = await getSafeGroupIds(safeAccountAddress, chainId);
    expect(groupIds).to.have.length(1);

    expect(groupIds).to.deep.contain(groupId1);
    expect(groupIds).to.not.deep.contain(groupId2);
  });

  async function removeGroupFromSafe(groupId: string) {
    const txData = encodePolicyManagerChange({
      type: REMOVE_GROUP_FROM_SAFE_POLICY_TAG,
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

  async function addGroupToSafe(groupId: string) {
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
  }
});

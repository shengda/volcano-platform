import { PolicyManager, Safe, execModuleTx } from "@fountain/solidity";
import { HDNodeWallet, NonceManager, Signer, Wallet, parseEther } from "ethers";
import { before, it } from "mocha";
import { expect } from "chai";
import {
  ADD_GROUP_POLICY_ACCESS_POLICY_TAG,
  INITIALIZE_EDITOR_POLICY_TAG,
  encodePolicyManagerChange,
  getAllGroupPolicyAccess,
  setContractAddress,
  setProvider,
  sortPolicyAddresses,
} from "../../src";
import { deploySafeAccount } from "../utils/crypto";
import { ethers, upgrades } from "hardhat";
import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";
import { deployContracts } from "@fountain/solidity/test/utils/deploy";
import { Address } from "../../src/types/Address";
import { ChainId } from "../../src/types/ChainId";
import { randomAddress, randomBytes32 } from "../utils/random";

describe("Group policy access indexing", () => {
  let PROVIDER: HardhatEthersProvider;
  let safeAccountContract: Safe;
  let policyManagerContract: PolicyManager;
  let policyManagerAddress: Address;
  let chainId: ChainId;
  let EXECUTOR: Signer;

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

    const contracts = await deployContracts();

    EXECUTOR = new NonceManager(OWNERS[0]);
    const ownerAddresses = OWNERS.map((owner) => owner.address);

    policyManagerContract = contracts.policyManager;
    policyManagerAddress = Address.ofStringOrThrow(
      await policyManagerContract.getAddress(),
    );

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

    setContractAddress(chainId, "policyManager", policyManagerAddress);
  });

  it("includes added group policy access and successfully removes", async () => {
    const groupId = randomBytes32();
    const policy1 = randomAddress();
    const policy2 = randomAddress();
    const policies = sortPolicyAddresses([policy1, policy2]);

    await addEditor(groupId);
    await addPolicyToGroup(groupId, policies);

    let groupPolicyAccess = await getAllGroupPolicyAccess(groupId, chainId);
    expect(groupPolicyAccess).to.have.length(2);

    expect(groupPolicyAccess).to.deep.contain(policy1);
    expect(groupPolicyAccess).to.deep.contain(policy2);

    await addPolicyToGroup(groupId, []);

    groupPolicyAccess = await getAllGroupPolicyAccess(groupId, chainId);

    expect(groupPolicyAccess).to.have.length(0);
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

  async function addPolicyToGroup(
    groupId: string,
    policies: readonly Address[],
  ) {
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
  }
});

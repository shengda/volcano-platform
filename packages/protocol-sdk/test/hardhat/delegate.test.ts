import { PolicyManager, Safe, execModuleTx } from "@fountain/solidity";
import { HDNodeWallet, NonceManager, Signer, Wallet, parseEther } from "ethers";
import { before, it } from "mocha";
import { expect } from "chai";
import { policyManagerInterface } from "../../src/constants";
import { getAllDelegates } from "../../src/indexing/delegates/getDelegates";
import {
  INITIALIZE_EDITOR_POLICY_TAG,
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

import { Sinon } from "sinon";
import { mockOutSubgraphClient } from "../mockSubgraphs";

describe("Delegate indexing", () => {
  let PROVIDER: HardhatEthersProvider;
  let safeAccountContract: Safe;
  let policyManagerContract: PolicyManager;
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
    setContractAddress(
      chainId,
      "policyManager",
      Address.ofStringOrThrow(policyManagerContract.target.toString()),
    );
  });

  afterEach(() => {
    sinonStub.restore();
  });

  it("includes added delegate addresses", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress: undefined,
      allowlistPolicyAddress: undefined,
      swapPolicyAddress: undefined,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const delegateAddress = Wallet.createRandom().address;
    await addDelegates(groupId, [delegateAddress]);

    const delegates = await getAllDelegates(groupId, chainId);

    expect(delegates).to.have.length(1);
    expect(delegates).to.deep.contain(delegateAddress);
    const otherAddress = Wallet.createRandom().address;
    expect(delegates).to.not.deep.contain(otherAddress);
  });

  it("includes added multiple allowlisted addresses", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress: undefined,
      allowlistPolicyAddress: undefined,
      swapPolicyAddress: undefined,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const delegateAddress1 = Wallet.createRandom().address;
    const delegateAddress2 = Wallet.createRandom().address;

    await addDelegates(groupId, [delegateAddress1, delegateAddress2]);

    const delegates = await getAllDelegates(groupId, chainId);

    expect(delegates).to.have.length(2);
    expect(delegates).to.deep.contain(delegateAddress1);
    expect(delegates).to.deep.contain(delegateAddress2);
  });

  it("includes added multiple allowlisted addresses with remove target 1", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress: undefined,
      allowlistPolicyAddress: undefined,
      swapPolicyAddress: undefined,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const delegateAddress1 = Wallet.createRandom().address;
    const delegateAddress2 = Wallet.createRandom().address;

    await addDelegates(groupId, [delegateAddress1, delegateAddress2]);

    await removeDelegates(groupId, [delegateAddress1]);

    const delegates = await getAllDelegates(groupId, chainId);

    expect(delegates).to.have.length(1);
    expect(delegates).to.not.deep.contain(delegateAddress1);
    expect(delegates).to.deep.contain(delegateAddress2);
  });

  it("includes added multiple allowlisted addresses with remove all", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target.toString(),
      spendingLimitPolicyAddress: undefined,
      allowlistPolicyAddress: undefined,
      swapPolicyAddress: undefined,
    });
    const groupId = randomBytes32();
    await addEditor(groupId);

    const delegateAddress1 = Wallet.createRandom().address;
    const delegateAddress2 = Wallet.createRandom().address;

    await addDelegates(groupId, [delegateAddress1, delegateAddress2]);

    await removeDelegates(groupId, [delegateAddress1, delegateAddress2]);

    const delegates = await getAllDelegates(groupId, chainId);

    expect(delegates).to.have.length(0);
  });

  async function addDelegates(groupId: string, delegates: string[]) {
    const txData = policyManagerInterface.encodeFunctionData(
      "addDelegatesToGroup",
      [groupId, delegates],
    );
    await execModuleTx(
      safeAccountContract,
      policyManagerContract,
      OWNERS,
      txData,
      EXECUTOR,
    );
  }

  async function removeDelegates(groupId: string, delegates: string[]) {
    const txData = policyManagerInterface.encodeFunctionData(
      "removeDelegatesFromGroup",
      [groupId, delegates],
    );
    await execModuleTx(
      safeAccountContract,
      policyManagerContract,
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
});

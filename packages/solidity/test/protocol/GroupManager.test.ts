import { ContractContext, deployContracts } from "../utils/deploy";
import { Wallet } from "ethers";
import { ethers } from "hardhat";
import { randomAddress, randomBytes32 } from "../utils/random";
import { expect } from "chai";
import { setSignerBalance } from "../utils/balances";
import { GasEfficentBool } from "../utils/types";

let context: ContractContext;

describe("GroupManager", function () {
  before(async () => {
    context = await deployContracts();
  });

  beforeEach(async () => {
    const snapshotId = await ethers.provider.send("evm_snapshot", []);
    return async () => {
      await ethers.provider.send("evm_revert", [snapshotId]);
    };
  });

  it("should add delegates to group", async () => {
    const owner = Wallet.createRandom(ethers.provider);
    const groupId = randomBytes32();
    const delegateGroup = Array.from({ length: 3 }, randomAddress);
    const [delegate1, delegate2, delegate3] = delegateGroup;

    let { policyManager } = context;
    policyManager = policyManager.connect(owner);

    await setSignerBalance(owner, "1");
    await policyManager.initializeEditor(groupId);

    await expect(policyManager.addDelegatesToGroup(groupId, delegateGroup))
      .to.emit(policyManager, "AddedDelegateToGroup")
      .withArgs(groupId, delegate1)
      .and.to.emit(policyManager, "AddedDelegateToGroup")
      .withArgs(groupId, delegate2)
      .and.to.emit(policyManager, "AddedDelegateToGroup")
      .withArgs(groupId, delegate3);
  });

  it("should remove delegates to group", async () => {
    const owner = Wallet.createRandom(ethers.provider);
    const groupId = randomBytes32();
    const delegateGroup = Array.from({ length: 3 }, randomAddress);
    const [delegate1, delegate2, delegate3] = delegateGroup;

    let { policyManager } = context;
    policyManager = policyManager.connect(owner);

    await setSignerBalance(owner, "1");
    await policyManager.initializeEditor(groupId);
    await policyManager.addDelegatesToGroup(groupId, delegateGroup);

    await expect(policyManager.removeDelegatesFromGroup(groupId, delegateGroup))
      .to.emit(policyManager, "RemovedDelegateFromGroup")
      .withArgs(groupId, delegate1)
      .and.to.emit(policyManager, "RemovedDelegateFromGroup")
      .withArgs(groupId, delegate2)
      .and.to.emit(policyManager, "RemovedDelegateFromGroup")
      .withArgs(groupId, delegate3);
  });

  it("should fail add delegates to group", async () => {
    const owner1 = Wallet.createRandom(ethers.provider);
    const owner2 = Wallet.createRandom(ethers.provider);
    const address2 = await owner2.getAddress();
    const groupId = randomBytes32();
    const delegateGroup = Array.from({ length: 3 }, randomAddress);

    let { policyManager } = context;
    policyManager = policyManager.connect(owner1);

    await setSignerBalance(owner1, "1");
    await policyManager.initializeEditor(groupId);
    policyManager = policyManager.connect(owner2);

    await expect(policyManager.addDelegatesToGroup(groupId, delegateGroup))
      .to.be.revertedWithCustomError(policyManager, "IsNotEditor")
      .withArgs(groupId, address2);
  });

  it("should fail remove delegates to group", async () => {
    const owner1 = Wallet.createRandom(ethers.provider);
    const owner2 = Wallet.createRandom(ethers.provider);
    const address2 = await owner2.getAddress();
    const groupId = randomBytes32();
    const delegateGroup = Array.from({ length: 3 }, randomAddress);

    let { policyManager } = context;
    policyManager = policyManager.connect(owner1);

    await setSignerBalance(owner1, "1");
    await policyManager.initializeEditor(groupId);
    policyManager = policyManager.connect(owner2);

    await expect(policyManager.removeDelegatesFromGroup(groupId, delegateGroup))
      .to.be.revertedWithCustomError(policyManager, "IsNotEditor")
      .withArgs(groupId, address2);
  });

  it("should add delegates to group", async () => {
    const owner = Wallet.createRandom(ethers.provider);
    const groupId = randomBytes32();
    const delegateGroup = Array.from({ length: 3 }, randomAddress);

    let { policyManager } = context;
    policyManager = policyManager.connect(owner);

    await setSignerBalance(owner, "1");
    await policyManager.initializeEditor(groupId);

    await policyManager.addDelegatesToGroup(groupId, delegateGroup);

    for (const delegate of delegateGroup) {
      const isDelegate = await policyManager.isDelegateInGroup(
        groupId,
        delegate,
      );
      expect(isDelegate).to.be.true;
    }
  });

  it("should add group to safe", async () => {
    const owner1 = Wallet.createRandom(ethers.provider);
    const address1 = await owner1.getAddress();
    const groupId = randomBytes32();

    let { policyManager } = context;
    policyManager = policyManager.connect(owner1);

    await setSignerBalance(owner1, "1");

    await expect(policyManager.addGroupToSafe(groupId))
      .to.emit(policyManager, "AddedGroupToSafe")
      .withArgs(groupId, address1);

    const editorValue2 = await policyManager.safeGroupAccess(groupId, address1);
    expect(editorValue2).to.equal(GasEfficentBool.True);
  });

  it("should remove group from safe", async () => {
    const owner1 = Wallet.createRandom(ethers.provider);

    const address1 = await owner1.getAddress();
    const groupId = randomBytes32();

    let { policyManager } = context;
    policyManager = policyManager.connect(owner1);

    await setSignerBalance(owner1, "1");

    await expect(policyManager.removeGroupFromSafe(groupId))
      .to.emit(policyManager, "RemovedGroupFromSafe")
      .withArgs(groupId, address1);

    const editorValue2 = await policyManager.safeGroupAccess(groupId, address1);
    expect(editorValue2).to.equal(GasEfficentBool.False);
  });
});

import { ContractContext, deployContracts } from "../utils/deploy";
import { Wallet } from "ethers";
import { ethers } from "hardhat";
import { randomAddress, randomBytes32 } from "../utils/random";
import { expect } from "chai";
import { setSignerBalance } from "../utils/balances";
import { GasEfficentBool } from "../utils/types";

let context: ContractContext;

describe("EditorManager", function () {
  before(async () => {
    context = await deployContracts();
  });

  beforeEach(async () => {
    const snapshotId = await ethers.provider.send("evm_snapshot", []);
    return async () => {
      await ethers.provider.send("evm_revert", [snapshotId]);
    };
  });

  it("should init editor", async () => {
    const owner = Wallet.createRandom(ethers.provider);
    const address = await owner.getAddress();
    const groupId = randomBytes32();

    let { policyManager } = context;
    policyManager = policyManager.connect(owner);

    await setSignerBalance(owner, "1");

    await expect(policyManager.initializeEditor(groupId))
      .to.emit(policyManager, "EditorSet")
      .withArgs(groupId, address);

    const editorValue = await policyManager.editors(groupId);
    expect(editorValue).to.equal(address);
  });

  it("should revert if attempting to init editor twice", async () => {
    const owner = Wallet.createRandom(ethers.provider);
    const address = await owner.getAddress();
    const groupId = randomBytes32();

    let { policyManager } = context;
    policyManager = policyManager.connect(owner);

    await setSignerBalance(owner, "1");

    await expect(policyManager.initializeEditor(groupId))
      .to.emit(policyManager, "EditorSet")
      .withArgs(groupId, address);

    await expect(
      policyManager.initializeEditor(groupId),
    ).to.be.revertedWithCustomError(policyManager, "EditorAlreadyInitialized");
  });

  it("should transfer editor", async () => {
    const owner1 = Wallet.createRandom(ethers.provider);
    const owner2 = Wallet.createRandom(ethers.provider);
    const address2 = await owner2.getAddress();
    const groupId = randomBytes32();

    let { policyManager } = context;
    policyManager = policyManager.connect(owner1);

    await setSignerBalance(owner1, "1");

    await policyManager.initializeEditor(groupId);

    await expect(policyManager.transferEditor(groupId, address2))
      .to.emit(policyManager, "EditorSet")
      .withArgs(groupId, address2);

    const editorValue2 = await policyManager.editors(groupId);
    expect(editorValue2).to.equal(address2);
  });

  it("should init and fail transfer with incorrect editor", async () => {
    const owner1 = Wallet.createRandom(ethers.provider);
    const owner2 = Wallet.createRandom(ethers.provider);

    const address1 = await owner1.getAddress();
    const address2 = await owner2.getAddress();
    const groupId = randomBytes32();

    let { policyManager } = context;
    policyManager = policyManager.connect(owner1);

    await setSignerBalance(owner1, "1");

    await policyManager.initializeEditor(groupId);
    policyManager = policyManager.connect(owner2);

    await expect(policyManager.transferEditor(groupId, address2))
      .to.be.revertedWithCustomError(policyManager, "IsNotEditor")
      .withArgs(groupId, address2);

    const editorValue2 = await policyManager.editors(groupId);
    expect(editorValue2).to.equal(address1);
  });

  it("should add editor", async () => {
    const owner1 = Wallet.createRandom(ethers.provider);
    const owner2 = Wallet.createRandom(ethers.provider);

    const address1 = await owner1.getAddress();
    const address2 = await owner2.getAddress();

    let { policyManager } = context;
    policyManager = policyManager.connect(owner1);

    await setSignerBalance(owner1, "1");

    await expect(policyManager.addEditorDelegate(address2))
      .to.emit(policyManager, "EditorDelegateAdded")
      .withArgs(address1, address2);

    const editorValue2 = await policyManager.safeEditorDelegate(
      address1,
      address2,
    );
    expect(editorValue2).to.equal(GasEfficentBool.True);
  });

  it("should remove editor", async () => {
    const owner1 = Wallet.createRandom(ethers.provider);

    const address1 = await owner1.getAddress();
    const address2 = randomAddress();

    let { policyManager } = context;
    policyManager = policyManager.connect(owner1);

    await setSignerBalance(owner1, "1");

    await expect(policyManager.removeEditorDelegate(address2))
      .to.emit(policyManager, "EditorDelegateRemoved")
      .withArgs(address1, address2);

    const editorValue2 = await policyManager.safeEditorDelegate(
      address1,
      address2,
    );
    expect(editorValue2).to.equal(GasEfficentBool.False);
  });
});

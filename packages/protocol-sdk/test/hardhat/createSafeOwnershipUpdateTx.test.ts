import "@nomicfoundation/hardhat-toolbox";
import "@nomicfoundation/hardhat-ethers";
import { describe, it, before } from "mocha";
import { expect } from "chai";
import {
  deployContracts,
  deploySafeWallet,
} from "@fountain/solidity/test/utils/deploy";
import {
  setAddressBalance,
  setSignerBalance,
} from "@fountain/solidity/test/utils/balances";
import {
  NO_OP,
  createSafeOwnershipUpdateTx,
  decodeSafeOwnershipUpdateTransaction,
} from "../../src/";
import { ChainId } from "../../src/types/ChainId";
import { setProvider } from "../../src/singletons/providers";
import { Address } from "../../src/types/Address";
import { PositiveInteger } from "@fountain/common/src/PositiveInteger";
import { TypedSafe } from "../../src/safe/typed_safe";
import { HDNodeWallet, Wallet } from "ethers";
import { ethers } from "hardhat";
import { Safe } from "@fountain/solidity";
import {
  NO_SAFE_AT_ADDRESS,
  SafeCache,
  executeSafeTransaction,
  setAdapter,
} from "../../src";
import { signTransaction } from "../../src/safe";
import { ContractNetworksConfig } from "@safe-global/protocol-kit";
import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";
import { setContractNetworks } from "../../src/singletons/contract_networks";

describe("createSafeOwnershipUpdateTx", () => {
  let PROVIDER!: HardhatEthersProvider;
  let CONTRACTS!: Awaited<ReturnType<typeof deployContracts>>;
  let SAFE!: Safe;
  let SAFE_OWNER!: HDNodeWallet;
  let CHAIN_ID!: ChainId;
  let SNAPSHOT_ID!: unknown;

  before(async () => {
    PROVIDER = ethers.provider;
    await PROVIDER.send("hardhat_reset", [
      {
        forking: {
          enabled: true,
          jsonRpcUrl:
            "https://mainnet.infura.io/v3/b65ba4f25f354bbb86e6bc123ac188ea",
          blockNumber: 19000000,
        },
        chainId: 31337,
      },
    ]);
    const network = await PROVIDER.getNetwork();
    CHAIN_ID = ChainId.ofInt(network.chainId)!;
    if (CHAIN_ID === undefined) throw new Error("Invalid Chain ID");

    setProvider(CHAIN_ID, PROVIDER);

    CONTRACTS = await deployContracts();

    SAFE_OWNER = Wallet.createRandom(PROVIDER);
    await setSignerBalance(SAFE_OWNER, "10");

    setAdapter(CHAIN_ID, SAFE_OWNER);

    SAFE = await deploySafeWallet(
      CONTRACTS.safeProxyFactory,
      CONTRACTS.safeSingleton,
      [SAFE_OWNER.address],
      1,
      SAFE_OWNER,
    );
    await setAddressBalance(await SAFE.getAddress(), "10");
    setContractNetworks(CONTRACT_NETWORKS);

    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");
  });

  afterEach(async () => {
    await PROVIDER.send("evm_revert", [SNAPSHOT_ID]);
    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");
  });

  it("Returns NO_OP if the threshold would not change", async () => {
    ////// Arrange
    const safeCache = new SafeCache();
    const safeAddress = Address.ofStringOrThrow(await SAFE.getAddress());
    const safe = await safeCache
      .getOrFetchSafe(CHAIN_ID, safeAddress)
      .then((safe) => {
        if (safe === NO_SAFE_AT_ADDRESS) throw new Error("Safe not found!");
        return new TypedSafe(safeAddress, CHAIN_ID, safe);
      });
    const currentThreshold = await safe.safe.getThreshold().then((n) => {
      return PositiveInteger.ofNumber(Number(n))!;
    });

    ////// Act
    const actual = await createSafeOwnershipUpdateTx({
      chainId: CHAIN_ID,
      safeAddress: safeAddress,
      operation: {
        kind: "SetThreshold",
        newThreshold: currentThreshold,
      },
    });

    ////// Assert
    expect(actual).to.equal(NO_OP);
  });

  it("Returns a safe transaction for `changeThreshold`", async () => {
    ////// Arrange
    const safeCache = new SafeCache();
    const safeAddress = Address.ofStringOrThrow(await SAFE.getAddress());
    const safe = await safeCache
      .getOrFetchSafe(CHAIN_ID, safeAddress)
      .then((safe) => {
        if (safe === NO_SAFE_AT_ADDRESS) throw new Error("Safe not found!");
        return new TypedSafe(safeAddress, CHAIN_ID, safe);
      });

    // Add a second owner, so we can try adjusting the threshold later...
    const owner2 = Wallet.createRandom(ethers.provider);
    const tx = await safe.safe.createAddOwnerTx({
      ownerAddress: owner2.address,
    });

    await executeSafeTransaction({
      chainId: CHAIN_ID,
      safeAddress: safe.address,
      txData: tx.data,
      signatures: [],
      options: {
        safeCache,
      },
    });

    ////// Act
    const actual = await createSafeOwnershipUpdateTx({
      chainId: CHAIN_ID,
      safeAddress: safeAddress,
      operation: {
        kind: "SetThreshold",
        newThreshold: PositiveInteger.ofNumber(2)!,
      },
      options: { safeCache },
    });

    ////// Assert
    if (actual === NO_OP) throw new Error("Unexpected NO_OP!");
    await expect(
      executeSafeTransaction({
        chainId: CHAIN_ID,
        safeAddress: safe.address,
        txData: actual.safeTx.data,
        signatures: [],
        options: {
          safeCache,
        },
      }),
    ).to.not.be.reverted;

    expect(await safe.safe.getThreshold()).to.equal(2);
  });

  it("Returns NO_OP if nothing were to change", async () => {
    ////// Arrange
    const safeAddress = Address.ofStringOrThrow(await SAFE.getAddress());

    ////// Act
    const actual = await createSafeOwnershipUpdateTx({
      chainId: CHAIN_ID,
      safeAddress: safeAddress,
      operation: {
        kind: "SetOwners",
        addOwners: new Set(),
        removeOwners: new Set(),
      },
    });

    ////// Assert
    expect(actual).to.equal(NO_OP);
  });

  it("Returns a safe transaction for adding owners", async () => {
    ////// Arrange
    const safeAddress = Address.ofStringOrThrow(await SAFE.getAddress());
    const safeCache = new SafeCache();
    const safe = await safeCache
      .getOrFetchSafe(CHAIN_ID, safeAddress)
      .then((safe) => {
        if (safe === NO_SAFE_AT_ADDRESS) throw new Error("Safe not found!");
        return new TypedSafe(safeAddress, CHAIN_ID, safe);
      });

    const owner2 = Wallet.createRandom(ethers.provider);

    ////// Act
    const actual = await createSafeOwnershipUpdateTx({
      chainId: CHAIN_ID,
      safeAddress,
      operation: {
        kind: "SetOwners",
        addOwners: new Set([Address.ofStringOrThrow(owner2.address)]),
        removeOwners: new Set(),
      },
      options: { safeCache },
    });

    ////// Assert
    if (actual === NO_OP) throw new Error("Unexpected NO_OP!");
    const signed = await signTransaction(safe, actual.safeTx, ethers, [
      SAFE_OWNER,
    ]);
    await expect(safe.safe.executeTransaction(signed)).to.not.be.reverted;

    const actualOwners = await safe.getOwners();
    expect(actualOwners).to.have.members([SAFE_OWNER.address, owner2.address]);
    expect([SAFE_OWNER.address, owner2.address]).to.have.members(actualOwners);
  });

  it("Returns a safe transaction for removing owners", async () => {
    ////// Arrange
    const safeAddress = Address.ofStringOrThrow(await SAFE.getAddress());
    const safeCache = new SafeCache();
    const safe = await safeCache
      .getOrFetchSafe(CHAIN_ID, safeAddress)
      .then((safe) => {
        if (safe === NO_SAFE_AT_ADDRESS) throw new Error("Safe not found!");
        return new TypedSafe(safeAddress, CHAIN_ID, safe);
      });

    // Add owner2, owner3 as owners
    const owner2 = Wallet.createRandom(ethers.provider);
    const owner3 = Wallet.createRandom(ethers.provider);
    const addOwners = signerAddresses(owner2, owner3);

    const addOwnersTx = await createSafeOwnershipUpdateTx({
      chainId: CHAIN_ID,
      safeAddress: safeAddress,
      operation: {
        kind: "SetOwners",
        addOwners,
        removeOwners: new Set(),
      },
      options: { safeCache },
    });

    if (addOwnersTx === NO_OP) throw new Error("Unexpected NO_OP!");
    let signed = await signTransaction(safe, addOwnersTx.safeTx, ethers, [
      SAFE_OWNER,
    ]);
    await safe.safe.executeTransaction(signed);

    ////// Arrange
    const removeOwners = signerAddresses(SAFE_OWNER);
    const actual = await createSafeOwnershipUpdateTx({
      chainId: CHAIN_ID,
      safeAddress: safeAddress,
      operation: {
        kind: "SetOwners",
        addOwners: new Set(),
        removeOwners,
      },
      options: { safeCache },
    });

    ////// Assert
    if (actual === NO_OP) throw new Error("Unexpected NO_OP!");
    signed = await signTransaction(safe, actual.safeTx, ethers, [SAFE_OWNER]);
    await expect(safe.safe.executeTransaction(signed)).to.not.be.reverted;

    const actualOwners = await safe.getOwners();
    expect(actualOwners).to.have.members([...addOwners]);
    expect([...addOwners]).to.have.members(actualOwners);
  });

  it("Reverts if trying to increase the threshold above 1+ the current threshold", async () => {
    ////// Arrange
    const safeAddress = Address.ofStringOrThrow(await SAFE.getAddress());
    const owner2 = Wallet.createRandom(ethers.provider);
    const owner3 = Wallet.createRandom(ethers.provider);
    const addOwners = signerAddresses(owner2, owner3);

    ////// Act
    const actualPromise = createSafeOwnershipUpdateTx({
      chainId: CHAIN_ID,
      safeAddress: safeAddress,
      operation: {
        kind: "SetOwnersAndThreshold",
        addOwners,
        removeOwners: new Set(),
        // 3 owners is illegal -- unfortunately we can only increase this by
        // 1 + the current threshold.
        newThreshold: PositiveInteger.ofNumberOrThrow(3),
      },
    });

    ////// Assert
    return actualPromise
      .then(() => {
        throw new Error("Expected promise to reject!");
      })
      .catch((e: unknown) => {
        expect(e).to.match(/Threshold cannot exceed owner count/);
      });
  });

  it("Decreases the threshold automatically when removing enough owners", async () => {
    ////// Arrange
    const safeAddress = Address.ofStringOrThrow(await SAFE.getAddress());
    const safeCache = new SafeCache();
    const safe = await safeCache
      .getOrFetchSafe(CHAIN_ID, safeAddress)
      .then((safe) => {
        if (safe === NO_SAFE_AT_ADDRESS) throw new Error("Safe not found!");
        return new TypedSafe(safeAddress, CHAIN_ID, safe);
      });

    // Do the following:
    // - Add owner2, owner3 as owners
    // - Set the threshold to 2
    const owner2 = Wallet.createRandom(ethers.provider);
    const owner3 = Wallet.createRandom(ethers.provider);

    const addOwnersTx = await createSafeOwnershipUpdateTx({
      chainId: CHAIN_ID,
      safeAddress: safeAddress,
      operation: {
        kind: "SetOwnersAndThreshold",
        addOwners: signerAddresses(owner2, owner3),
        removeOwners: new Set(),
        newThreshold: PositiveInteger.ofNumberOrThrow(2),
      },
      options: { safeCache },
    });

    if (addOwnersTx === NO_OP) throw new Error("Unexpected NO_OP!");
    let signed = await signTransaction(safe, addOwnersTx.safeTx, ethers, [
      SAFE_OWNER,
    ]);
    await safe.safe.executeTransaction(signed);

    ////// Arrange
    const actual = await createSafeOwnershipUpdateTx({
      chainId: CHAIN_ID,
      safeAddress: safeAddress,
      operation: {
        kind: "SetOwners",
        addOwners: new Set(),
        removeOwners: signerAddresses(owner2, owner3),
      },
      options: { safeCache },
    });

    ////// Assert
    if (actual === NO_OP) throw new Error("Unexpected NO_OP!");
    signed = await signTransaction(safe, actual.safeTx, ethers, [
      SAFE_OWNER,
      owner2,
    ]);
    await expect(safe.safe.executeTransaction(signed)).to.not.be.reverted;

    const actualOwners = await safe.getOwners();
    expect(actualOwners).to.deep.equal([SAFE_OWNER.address]);
    expect([SAFE_OWNER.address]).to.deep.equal(actualOwners);
    expect(await safe.safe.getThreshold()).to.equal(1);
  });

  describe("decodeSafeOwnershipUpdateTransaction", () => {
    it("Decodes a 'SetThreshold' operation", async () => {
      ////// Arrange
      const safeAddress = Address.ofStringOrThrow(await SAFE.getAddress());
      const safeCache = new SafeCache();
      const safe = await safeCache
        .getOrFetchSafe(CHAIN_ID, safeAddress)
        .then((safe) => {
          if (safe === NO_SAFE_AT_ADDRESS) throw new Error("Safe not found!");
          return new TypedSafe(safeAddress, CHAIN_ID, safe);
        });

      // Add a second owner, so we can try adjusting the threshold later...
      const owner2 = Wallet.createRandom(ethers.provider);
      const addOwnerTx = await safe.safe.createAddOwnerTx({
        ownerAddress: owner2.address,
      });
      await executeSafeTransaction({
        chainId: CHAIN_ID,
        safeAddress: safe.address,
        txData: addOwnerTx.data,
        signatures: [],
        options: {
          safeCache,
        },
      });

      const tx = await createSafeOwnershipUpdateTx({
        chainId: CHAIN_ID,
        safeAddress: safeAddress,
        operation: {
          kind: "SetThreshold",
          newThreshold: PositiveInteger.ofNumber(2)!,
        },
        options: { safeCache },
      });
      if (tx === NO_OP) throw new Error("Unexpected NO_OP!");

      ////// Act
      const actual = decodeSafeOwnershipUpdateTransaction(tx.safeTx.data);

      ////// Assert
      if (actual === undefined) {
        throw new Error("Expected transaction to be decoded!");
      }
      if (actual.kind !== "SetThreshold") {
        throw new Error("Expected SetThreshold decoding!");
      }

      expect(actual.newThreshold).to.equal(2);
    });

    it("Decodes a 'SetOwners' operation (to 'SetOwnersAndThreshold')", async () => {
      ////// Arrange
      const safeAddress = Address.ofStringOrThrow(await SAFE.getAddress());
      const safeCache = new SafeCache();
      const safe = await safeCache
        .getOrFetchSafe(CHAIN_ID, safeAddress)
        .then((safe) => {
          if (safe === NO_SAFE_AT_ADDRESS) throw new Error("Safe not found!");
          return new TypedSafe(safeAddress, CHAIN_ID, safe);
        });

      const owner2 = Wallet.createRandom(ethers.provider);
      const owner3 = Wallet.createRandom(ethers.provider);
      const addOwners = signerAddresses(owner2, owner3);
      const removeOwners = new Set([]);

      const tx = await createSafeOwnershipUpdateTx({
        chainId: CHAIN_ID,
        safeAddress: safeAddress,
        operation: { kind: "SetOwners", addOwners, removeOwners },
        options: { safeCache },
      });
      if (tx === NO_OP) throw new Error("Unexpected NO_OP!");

      ////// Act
      const actual = decodeSafeOwnershipUpdateTransaction(tx.safeTx.data);

      ////// Assert
      if (actual === undefined) {
        throw new Error("Expected transaction to be decoded!");
      }
      if (actual.kind !== "SetOwnersAndThreshold") {
        throw new Error("Expected SetOwnersAndThreshold decoding!");
      }

      // The threshold shouldn't change, since no update was requested.
      expect(actual.newThreshold).to.equal(await safe.safe.getThreshold());
      expect(actual.addOwners).to.deep.equal(addOwners);
      expect(actual.removeOwners).to.deep.equal(removeOwners);
    });

    it("Decodes a 'SetOwnersAndThreshold' operation", async () => {
      ////// Arrange
      const safeAddress = Address.ofStringOrThrow(await SAFE.getAddress());
      const safeCache = new SafeCache();

      const owner2 = Wallet.createRandom(ethers.provider);
      const owner3 = Wallet.createRandom(ethers.provider);
      const addOwners = signerAddresses(owner2, owner3);

      const removeOwners = new Set([]);
      const newThreshold = PositiveInteger.ofNumberOrThrow(2);

      const tx = await createSafeOwnershipUpdateTx({
        chainId: CHAIN_ID,
        safeAddress: safeAddress,
        operation: {
          kind: "SetOwnersAndThreshold",
          addOwners,
          removeOwners,
          newThreshold,
        },
        options: { safeCache },
      });
      if (tx === NO_OP) throw new Error("Unexpected NO_OP!");

      ////// Act
      const actual = decodeSafeOwnershipUpdateTransaction(tx.safeTx.data);

      ////// Assert
      if (actual === undefined) {
        throw new Error("Expected transaction to be decoded!");
      }
      if (actual.kind !== "SetOwnersAndThreshold") {
        throw new Error("Expected SetOwnersAndThreshold decoding!");
      }

      // The threshold shouldn't change, since no update was requested.
      expect(actual.newThreshold).to.equal(newThreshold);
      expect(actual.addOwners).to.deep.equal(addOwners);
      expect(actual.removeOwners).to.deep.equal(removeOwners);
    });
  });
});

function signerAddresses(
  ...signers: readonly [HDNodeWallet, ...HDNodeWallet[]]
): ReadonlySet<Address> {
  return new Set(signers.map((s) => Address.ofStringOrThrow(s.address)));
}

const CONTRACT_NETWORKS = {
  "31337": {
    multiSendAddress: "0xA238CBeb142c10Ef7Ad8442C6D1f9E89e07e7761",
    safeSingletonAddress: "0xd9Db270c1B5E3Bd161E8c8503c55cEABeE709552",
    safeProxyFactoryAddress: "0xa6B71E26C5e0845f74c812102Ca7114b6a896AB2",
    multiSendCallOnlyAddress: "0x40A2aCCbd92BCA938b02010E17A5b8929b49130D",
    fallbackHandlerAddress: "",
    signMessageLibAddress: "",
    createCallAddress: "",
    simulateTxAccessorAddress: "",
  },
} as const satisfies ContractNetworksConfig;

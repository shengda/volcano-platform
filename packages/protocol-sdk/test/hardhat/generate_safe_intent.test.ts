import { IntentActionManager, PolicyManager } from "@fountain/solidity";
import { before, describe, it } from "mocha";
import { ethers, upgrades } from "hardhat";
import { parseEther, TypedDataEncoder } from "ethers";
import { expect } from "chai";
import {
  DomainData,
  StaticIntentSafeIntent,
  setContractAddress,
  setProvider,
} from "../../src";
import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";
import { randomAddress } from "../utils/random";
import { deployPolicyManager } from "@fountain/solidity/test/utils/deploy";
import { Address } from "../../src/types/Address";
import { ChainId } from "../../src/types/ChainId";

import {
  generateSafeIntentTxHash,
  generateSafeIntentTypedData,
} from "../../src/automations/generate_safe_intent";

let safeIntent: StaticIntentSafeIntent;

describe("generate_IntentActionManager_safe_intent", () => {
  let PROVIDER: HardhatEthersProvider;
  let POLICY_MANAGER_CONTRACT!: PolicyManager;
  let POLICY_MANAGER_ADDRESS: Address;
  let CHAIN_ID!: ChainId;
  let DOMAIN_DATA!: DomainData;

  let intentActionManagerContract: IntentActionManager;

  before(async () => {
    PROVIDER = ethers.provider;
    const network = await PROVIDER.getNetwork();
    CHAIN_ID = ChainId.ofIntOrThrow(network.chainId);

    setProvider(CHAIN_ID, PROVIDER);

    POLICY_MANAGER_CONTRACT = await deployPolicyManager();
    POLICY_MANAGER_ADDRESS = Address.ofStringOrThrow(
      await POLICY_MANAGER_CONTRACT.getAddress(),
    );
    setContractAddress(CHAIN_ID, "policyManager", POLICY_MANAGER_ADDRESS);

    const receiverAddy = randomAddress();
    const safeAddress = randomAddress();
    const owner = randomAddress();

    const contractFactory = await ethers.getContractFactory(
      "IntentActionManager",
    );
    const { deployProxy } = upgrades;
    intentActionManagerContract = (await deployProxy(contractFactory, [owner], {
      initializer: "initialize",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    })) as unknown as any;
    await intentActionManagerContract.waitForDeployment();

    DOMAIN_DATA = {
      chainId: CHAIN_ID,
      verifyingContract: intentActionManagerContract.target.toString(),
    };

    safeIntent = {
      to: receiverAddy,
      value: parseEther("0.001").toString(),
      data: "0x",
      operation: 0,
      maxExecutions: "1",
      safe: safeAddress,
      nonce: ethers.keccak256(ethers.toUtf8Bytes("1")),
      deadline: BigInt(
        Math.floor((new Date().getTime() + 10000000) / 1000),
      ).toString(),
    };
  });

  it("should be correct user action typehash", async () => {
    const offchainGeneratedHash = generateSafeIntentTxHash(
      DOMAIN_DATA,
      safeIntent,
    );

    const onchainGeneratedHash =
      await intentActionManagerContract.generateSafeIntentHash(safeIntent);
    expect(offchainGeneratedHash).to.equal(onchainGeneratedHash);
  });

  it("should generate typed data correctly", async () => {
    const typedData = generateSafeIntentTypedData(DOMAIN_DATA, safeIntent);
    const hash = TypedDataEncoder.hash(
      typedData.domain,
      { SafeIntent: typedData.types.SafeIntent },
      typedData.message,
    );
    const generatedDelegateTxHash = generateSafeIntentTxHash(
      DOMAIN_DATA,
      safeIntent,
    );
    expect(hash).to.equal(generatedDelegateTxHash);
  });
});

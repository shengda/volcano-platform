import { PolicyManager } from "@fountain/solidity";
import { before, describe, it } from "mocha";
import { ethers } from "hardhat";
import { TypedDataEncoder } from "ethers";
import { expect } from "chai";
import {
  DelegateTxData,
  DomainData,
  setContractAddress,
  setProvider,
} from "../../src";
import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";
import { randomAddress, randomBytes32 } from "../utils/random";
import { deployPolicyManager } from "@fountain/solidity/test/utils/deploy";
import { Address } from "../../src/types/Address";
import { ChainId } from "../../src/types/ChainId";
import {
  DELEGATE_TX_TYPEHASH,
  DOMAIN_SEPARATOR_TYPEHASH,
  generateDelegateTxHash,
  generateDelegateTxTypedData,
} from "../../src/policies/verify";

describe("transaction/verify", () => {
  let PROVIDER: HardhatEthersProvider;
  let POLICY_MANAGER_CONTRACT!: PolicyManager;
  let POLICY_MANAGER_ADDRESS: Address;
  let CHAIN_ID!: ChainId;
  let DOMAIN_DATA!: DomainData;
  let DELEGATE_TX_DATA!: DelegateTxData;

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

    DOMAIN_DATA = {
      chainId: CHAIN_ID,
      verifyingContract: POLICY_MANAGER_ADDRESS,
    };

    DELEGATE_TX_DATA = {
      safe: randomAddress(),
      delegate: randomAddress(),
      groupId: randomBytes32(),
      to: randomAddress(),
      value: "1",
      data: "0x",
      operation: 0,
      transactionIndex: "0",
    };
  });

  it("should be correct delegate and domain typehash", async () => {
    const delegateTxTypehash =
      await POLICY_MANAGER_CONTRACT.DELEGATE_TX_TYPEHASH();
    const domainSeparatorTypehash =
      await POLICY_MANAGER_CONTRACT.DOMAIN_SEPARATOR_TYPEHASH();

    expect(delegateTxTypehash).to.equal(DELEGATE_TX_TYPEHASH);
    expect(domainSeparatorTypehash).to.equal(DOMAIN_SEPARATOR_TYPEHASH);
  });

  it("should generate correct delegateTxHash", async () => {
    const generatedDelegateTxHash = generateDelegateTxHash(
      DOMAIN_DATA,
      DELEGATE_TX_DATA,
    );
    const actualDelegateTxHash =
      await POLICY_MANAGER_CONTRACT.generateDelegateTxHash(
        DELEGATE_TX_DATA.safe,
        DELEGATE_TX_DATA.delegate,
        DELEGATE_TX_DATA.groupId,
        {
          transactionIndex: DELEGATE_TX_DATA.transactionIndex,
          transaction: {
            to: DELEGATE_TX_DATA.to,
            data: DELEGATE_TX_DATA.data,
            value: DELEGATE_TX_DATA.value,
            operation: DELEGATE_TX_DATA.operation,
          },
        },
      );

    expect(generatedDelegateTxHash).to.equal(actualDelegateTxHash);
  });

  it("should generate typed data correctly", async () => {
    const typedData = generateDelegateTxTypedData(
      DOMAIN_DATA,
      DELEGATE_TX_DATA,
    );
    const hash = TypedDataEncoder.hash(
      typedData.domain,
      { DelegateTx: typedData.types.DelegateTx },
      typedData.message,
    );
    const generatedDelegateTxHash = generateDelegateTxHash(
      DOMAIN_DATA,
      DELEGATE_TX_DATA,
    );
    expect(hash).to.equal(generatedDelegateTxHash);
  });
});

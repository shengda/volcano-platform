import {
  SwapLimitPolicy,
  MultiSend,
  PolicyManager,
  Safe,
  SpendingLimitPolicy,
  AllowlistPolicy,
  signAndExecSafeTransaction,
} from "@fountain/solidity";
import { Sinon } from "sinon";
import { HDNodeWallet, NonceManager, Signer, Wallet, parseEther } from "ethers";
import { ethers, upgrades } from "hardhat";
import { before, it } from "mocha";
import { expect } from "chai";
import { mockOutSubgraphClient } from "../mockSubgraphs";
import {
  setProvider,
  ALLOW_ALL_ADDRESS,
  PolicyRules,
  PolicyChange,
  generateOnChainPolicyChangeDiff,
  encodeMultiSendPolicyChange,
  MetaTransactionData,
  SafeTxData,
  setContractAddress,
  INITIALIZE_EDITOR_POLICY_TAG,
  SpendingLimit,
  getAllSwapLimits,
  NULL_ADDRESS,
} from "../../src";
import { deploySafeAccount } from "../utils/crypto";
import { Address } from "../../src/types/Address";
import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";
import { deployContracts } from "@fountain/solidity/test/utils/deploy";
import { getAllDelegates } from "../../src/indexing/delegates/getDelegates";
import { getAllSpendingLimits } from "../../src/indexing/spendingLimits/getSpendingLimits";
import { getAllDestinations } from "../../src/indexing/destinations/getDestinations";
import { ChainId } from "../../src/types/ChainId";
import { createRandomSpendingLimits } from "../utils/spendingLimits";
import { randomAddress } from "../utils/random";
import {
  ALLOW_ALL_VALUE,
  FunctionAccess,
  FunctionAccessComparator,
  generateFunctionAccessListHash,
} from "../../src/policies/allowlist-policy";
import { getAllAllowlistPolicies } from "../../src/indexing/policies/getAllowlistPolicies";
import { createRandomSwapLimits } from "../utils/swapLimits";
import { SwapLimitComparator } from "../../src/policies/swap-limit-policy";

let chainId: ChainId;
let PROVIDER!: HardhatEthersProvider;
let OWNERS!: HDNodeWallet[];
let safeAccountContract: Safe;
let policyManagerContract: PolicyManager;
let multiSendContract: MultiSend;

let policyManagerAddress: Address;
let safeAccountAddress: Address;
let spendingLimitPolicyContract: SpendingLimitPolicy;
let spendingLimitPolicyAddress: Address;
let allowlistPolicyContract: AllowlistPolicy;
let allowlistPolicyAddress: Address;
let swapPolicyContract: SwapLimitPolicy;
let swapPolicyAddress: Address;
let sinonStub: Sinon;

let EXECUTOR: Signer;

describe("Add policies using MultiSend", () => {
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

    policyManagerContract = contracts.policyManager;
    spendingLimitPolicyContract = contracts.spendingLimitPolicy;
    allowlistPolicyContract = contracts.allowlistPolicy;
    swapPolicyContract = contracts.swapLimitPolicy;
    multiSendContract = contracts.multiSend;

    policyManagerAddress = Address.ofStringOrThrow(
      await policyManagerContract.getAddress(),
    );
    spendingLimitPolicyAddress = Address.ofStringOrThrow(
      await spendingLimitPolicyContract.getAddress(),
    );
    allowlistPolicyAddress = Address.ofStringOrThrow(
      await allowlistPolicyContract.getAddress(),
    );
    swapPolicyAddress = Address.ofStringOrThrow(
      await swapPolicyContract.getAddress(),
    );

    setContractAddress(chainId, "policyManager", policyManagerAddress);
    setContractAddress(chainId, "spending", spendingLimitPolicyAddress);
    setContractAddress(chainId, "allowlistPolicy", allowlistPolicyAddress);
    setContractAddress(chainId, "swapLimitPolicy", swapPolicyAddress);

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
    safeAccountAddress = Address.ofStringOrThrow(
      await safeAccountContract.getAddress(),
    );
    await PROVIDER.send("hardhat_setBalance", [
      safeAccountAddress,
      "0x" + parseEther("100000").toString(16),
    ]);
  });
  afterEach(() => {
    sinonStub.restore();
  });

  it("adds policies via MultiSend transaction", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const delegateAddress = Address.ofStringOrThrow(
      await OWNERS[1].getAddress(),
    );

    const tokenAddress1 = randomAddress();
    const token1SpendingLimits = createRandomSpendingLimits(5);
    token1SpendingLimits[0].valueLimit = 0n; // test the first spending limit is 0

    const tokenAddress2 = randomAddress();
    const token2SpendingLimits = createRandomSpendingLimits(5);

    const swapLimits = createRandomSwapLimits(5);

    const target1 = randomAddress();
    const target2 = randomAddress();

    // This list is sorted incorrectly now, but should be sorted by
    // function `generateOnChainPolicyChangeDiff`
    const functionAccesses: FunctionAccess[] = [
      {
        sig: "0x2a695230",
        valueLimit: 100n,
        approvals: 1n,
        operation: 0,
      },
      {
        sig: "0x1a695230",
        valueLimit: 0n,
        approvals: 0n,
        operation: 0,
      },
    ];

    const functionAccessesHash = generateFunctionAccessListHash(
      functionAccesses.toSorted(FunctionAccessComparator),
    );

    const policies: PolicyRules[] = [
      {
        groupId: "",
        delegates: [delegateAddress],
        transferControls: [
          {
            destinations: [ALLOW_ALL_ADDRESS],
            tokenAddress: tokenAddress1,
            spendingLimits: token1SpendingLimits,
          },
          {
            destinations: [ALLOW_ALL_ADDRESS],
            tokenAddress: tokenAddress2,
            spendingLimits: token2SpendingLimits,
          },
        ],
        allowlistPolicies: [
          {
            target: target1,
            policyHash: functionAccessesHash,
            functionAccesses,
          },
          {
            target: target2,
            policyHash: ALLOW_ALL_VALUE,
            functionAccesses: [],
          },
        ],
        swapPolicies: [
          {
            inputToken: tokenAddress1,
            swapLimits: swapLimits.toSorted(SwapLimitComparator),
          },
        ],
      },
    ];

    const diff: PolicyChange[] = await generateOnChainPolicyChangeDiff(
      policies,
      safeAccountAddress,
      chainId,
    );

    expect(diff.length).to.be.greaterThan(0);
    expect(diff[0].type).to.equal(INITIALIZE_EDITOR_POLICY_TAG);

    const groupId = diff[0].groupId;

    const multiSendTransactionData: MetaTransactionData =
      encodeMultiSendPolicyChange(chainId, diff);

    const nonce = await safeAccountContract.nonce();

    const safeTx: SafeTxData = {
      to: await multiSendContract.getAddress(),
      value: multiSendTransactionData.value,
      data: multiSendTransactionData.data,
      operation: multiSendTransactionData.operation!,
      safeTxGas: "0",
      baseGas: "0",
      gasPrice: "0",
      gasToken: NULL_ADDRESS,
      refundReceiver: NULL_ADDRESS,
      nonce: Number(nonce),
    };

    // last log should be safe execution summary log
    const tx = await signAndExecSafeTransaction(
      safeAccountContract,
      OWNERS,
      safeTx,
      EXECUTOR,
    );
    await expect(tx).to.emit(safeAccountContract, "ExecutionSuccess");
    const txReceipt = await tx.wait(1);
    if (txReceipt === null) {
      throw new Error("txReceipt should not be null!");
    }

    // check safe is group editor
    const groupEditor = await policyManagerContract.editors(groupId);
    expect(groupEditor).to.equal(safeAccountAddress);

    const delegateExists = await policyManagerContract.delegateGroups(
      groupId,
      delegateAddress,
    );
    expect(delegateExists).to.equal(BigInt(1)); // true value

    // check delegates indexer data
    const delegates = await getAllDelegates(groupId, chainId);
    expect(delegates.length).to.equal(1);
    expect(delegates[0]).to.equal(delegateAddress);

    // check destinations
    for (const tokenAddress of [tokenAddress1, tokenAddress2]) {
      const allDestinations = await getAllDestinations(
        groupId,
        tokenAddress,
        chainId,
      );
      expect(allDestinations.length).to.equal(1);
      expect(allDestinations[0]).to.equal(ALLOW_ALL_ADDRESS);
    }

    // check spending limits indexer data
    const allSpendingLimits = await getAllSpendingLimits(groupId, chainId);
    const spendingKeys = [...allSpendingLimits.keys()];

    expect(spendingKeys).to.contain(tokenAddress1);
    expect(allSpendingLimits.get(tokenAddress1)).to.deep.equal(
      token1SpendingLimits.toSorted(SpendingLimit.comparator),
    );

    expect(spendingKeys).to.contain(tokenAddress2);
    expect(allSpendingLimits.get(tokenAddress2)).to.deep.equal(
      token2SpendingLimits.toSorted(SpendingLimit.comparator),
    );

    // Check access list
    const allAllowlistPolicies = await getAllAllowlistPolicies(
      groupId,
      chainId,
    );
    const allowlistPolicyKeys = [...allAllowlistPolicies.keys()];
    expect(allowlistPolicyKeys).to.deep.equal([target1, target2]);

    const allowlistPolicy1 = allAllowlistPolicies.get(target1);
    expect(allowlistPolicy1?.target).to.equal(target1);
    expect(allowlistPolicy1?.policyHash).to.equal(functionAccessesHash);
    expect(allowlistPolicy1?.functionAccesses).to.deep.equal(
      functionAccesses.toSorted(FunctionAccessComparator),
    );

    const allowlistPolicy2 = allAllowlistPolicies.get(target2);
    expect(allowlistPolicy2?.target).to.equal(target2);
    expect(allowlistPolicy2?.policyHash).to.equal(ALLOW_ALL_VALUE);
    expect(allowlistPolicy2?.functionAccesses.length).to.equal(0);

    // Check swap limits
    const allSwapLimits = await getAllSwapLimits(groupId, chainId);
    const swapLimitKeys = [...allSwapLimits.keys()];
    expect(swapLimitKeys).to.deep.equal([tokenAddress1]);
    expect(allSwapLimits.get(tokenAddress1)).to.deep.equal(
      swapLimits.toSorted(SwapLimitComparator),
    );
  });
});

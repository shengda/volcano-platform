import { deployContracts } from "@fountain/solidity/test/utils/deploy";
import {
  AllowlistPolicy,
  PolicyManager,
  Safe,
  SpendingLimitPolicy,
  SwapLimitPolicy,
  execModuleTx,
} from "@fountain/solidity";
import { ethers, upgrades } from "hardhat";
import { HDNodeWallet, NonceManager, Signer, Wallet, parseEther } from "ethers";
import {
  PolicyChange,
  REMOVE_GROUP_FROM_SAFE_POLICY_TAG,
  generateOnChainPolicyChangeDiff,
  setContractAddress,
  setProvider,
  spendingLimitPolicyInterface,
  swapPolicyInterface,
} from "../../src";
import { deploySafeAccount } from "../utils/crypto";
import {
  ADD_DESTINATIONS_POLICY_TAG,
  ADD_SPENDING_LIMITS_POLICY_TAG,
  ALLOW_ALL_ADDRESS,
  AddSpendingLimits,
  REMOVE_DESTINATIONS_POLICY_TAG,
  SpendingLimit,
  encodeSpendingLimitPolicyChange,
} from "../../src";
import {
  ADD_DELEGATES_TO_GROUP_POLICY_TAG,
  ADD_GROUP_POLICY_ACCESS_POLICY_TAG,
  ADD_GROUP_TO_SAFE_POLICY_TAG,
  AddDelegatesToGroup,
  INITIALIZE_EDITOR_POLICY_TAG,
  PolicyRules,
  REMOVE_DELEGATES_FROM_GROUP_POLICY_TAG,
  encodePolicyManagerChange,
} from "../../src";
import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";
import { before, it } from "mocha";
import { expect } from "chai";
import { Address } from "../../src/types/Address";
import { ChainId } from "../../src/types/ChainId";
import { randomAddress, randomBytes32 } from "../utils/random";
import { createRandomSpendingLimit } from "../utils/spendingLimits";
import {
  ADD_SWAP_LIMITS_POLICY_TAG,
  AddSwapLimits,
  encodeSwapPolicyChange,
  SwapLimit,
  SwapLimitComparator,
} from "../../src/policies/swap-limit-policy";
import { createRandomSwapLimits } from "../utils/swapLimits";

import { Sinon } from "sinon";
import { mockOutSubgraphClient } from "../mockSubgraphs";

let provider: HardhatEthersProvider;
let safeAccountContract: Safe;
let policyManagerContract: PolicyManager;
let spendingLimitPolicyContract: SpendingLimitPolicy;
let allowlistPolicyContract: AllowlistPolicy;
let swapPolicyContract: SwapLimitPolicy;
let chainId: ChainId;
let executor: Signer;
let OWNERS!: HDNodeWallet[];
let safeAccountAddress: Address;
let policyManagerAddress: Address;
let spendingLimitPolicyAddress: Address;
let allowlistPolicyAddress: Address;
let swapPolicyAddress: Address;
let sinonStub: Sinon;

describe("Policy Change differ", () => {
  before(async () => {
    provider = ethers.provider;
    // provider.send("hardhat_reset");
    const network = await provider.getNetwork();
    chainId = ChainId.ofIntOrThrow(network.chainId);

    setProvider(chainId, provider);

    OWNERS = Array.from({ length: 5 }, () => Wallet.createRandom(provider));

    await Promise.all(
      OWNERS.map((owner) => {
        return provider.send("hardhat_setBalance", [
          owner.address,
          "0x" + parseEther("100000").toString(16),
        ]);
      }),
    );

    executor = new NonceManager(OWNERS[0]);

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
    await provider.send("hardhat_setBalance", [
      safeAccountAddress,
      "0x" + parseEther("100000").toString(16),
    ]);

    policyManagerContract = contracts.policyManager;
    policyManagerAddress = Address.ofStringOrThrow(
      await policyManagerContract.getAddress(),
    );
    spendingLimitPolicyContract = contracts.spendingLimitPolicy;
    spendingLimitPolicyAddress = Address.ofStringOrThrow(
      await spendingLimitPolicyContract.getAddress(),
    );
    allowlistPolicyContract = contracts.allowlistPolicy;
    allowlistPolicyAddress = Address.ofStringOrThrow(
      await allowlistPolicyContract.getAddress(),
    );
    swapPolicyContract = contracts.swapLimitPolicy;
    swapPolicyAddress = Address.ofStringOrThrow(
      await swapPolicyContract.getAddress(),
    );

    setContractAddress(chainId, "policyManager", policyManagerAddress);
    setContractAddress(chainId, "spending", spendingLimitPolicyAddress);
    setContractAddress(chainId, "allowlistPolicy", allowlistPolicyAddress);
    setContractAddress(chainId, "swapLimitPolicy", swapPolicyAddress);
  });

  afterEach(() => {
    sinonStub.restore();
  });

  it("includes added delegates to group", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    const delegateAddress1 = randomAddress();
    const delegateAddress2 = randomAddress();
    const tokenAddress = randomAddress();
    const spendingLimit = createRandomSpendingLimit();

    await addEditor(groupId);
    await addGroupToSafe(groupId);
    await addDelegates(groupId, [delegateAddress1]);

    await addGroupPolicyAccess(groupId, [spendingLimitPolicyAddress]);
    await addTransferControl(
      groupId,
      tokenAddress,
      [ALLOW_ALL_ADDRESS],
      [spendingLimit],
    );

    const policies: PolicyRules[] = [
      {
        groupId: groupId,
        delegates: [delegateAddress1, delegateAddress2],
        transferControls: [
          {
            destinations: [ALLOW_ALL_ADDRESS],
            tokenAddress: tokenAddress,
            spendingLimits: [spendingLimit],
          },
        ],
        allowlistPolicies: [],
        swapPolicies: [],
      },
    ];

    const diff: PolicyChange[] = await generateOnChainPolicyChangeDiff(
      policies,
      safeAccountAddress,
      chainId,
    );

    expect(diff.length).to.be.eq(1);

    expect(diff[0].type).to.be.eq(ADD_DELEGATES_TO_GROUP_POLICY_TAG);
    expect((diff[0] as AddDelegatesToGroup).delegates[0]).to.be.eq(
      delegateAddress2,
    );
  });

  it("should properly sort spending limits", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    const delegateAddress1 = randomAddress();
    const tokenAddress = randomAddress();

    const spendingLimit1: SpendingLimit = {
      valueLimit: BigInt(0),
      approvals: BigInt(1),
      timePeriod: "Weekly", // weekly
    };
    const spendingLimit2: SpendingLimit = {
      valueLimit: BigInt(2_000_000), // larger than spendingLimit3.valueLimit, so this should come after spendingLimit3
      approvals: BigInt(2),
      timePeriod: "Daily", // daily
    };
    const spendingLimit3: SpendingLimit = {
      valueLimit: BigInt(1_000_000),
      approvals: BigInt(2),
      timePeriod: "Daily", // daily
    };

    await addEditor(groupId);
    await addGroupToSafe(groupId);
    await addDelegates(groupId, [delegateAddress1]);

    await addGroupPolicyAccess(groupId, [spendingLimitPolicyAddress]);
    await addTransferControl(
      groupId,
      tokenAddress,
      [ALLOW_ALL_ADDRESS],
      [spendingLimit1],
    );

    const policies: PolicyRules[] = [
      {
        groupId: groupId,
        delegates: [delegateAddress1],
        transferControls: [
          {
            destinations: [ALLOW_ALL_ADDRESS],
            tokenAddress: tokenAddress,
            spendingLimits: [spendingLimit1, spendingLimit2, spendingLimit3],
          },
        ],
        allowlistPolicies: [],
        swapPolicies: [],
      },
    ];

    const diff: PolicyChange[] = await generateOnChainPolicyChangeDiff(
      policies,
      safeAccountAddress,
      chainId,
    );

    expect(diff.length).to.be.eq(2); // just the spending limits
    // spending limits should be sorted by time period and then by value limit
    const addedSpendingLimit1 = (diff[1] as AddSpendingLimits).limits[0]; // should be daily with 1_000_000 value limit
    const addedSpendingLimit2 = (diff[1] as AddSpendingLimits).limits[1]; // should be daily with 2_000_000 value limit
    const addedSpendingLimit3 = (diff[1] as AddSpendingLimits).limits[2];

    expect(addedSpendingLimit1.valueLimit).to.be.eq(spendingLimit3.valueLimit);
    expect(addedSpendingLimit1.timePeriod).to.be.eq(spendingLimit3.timePeriod);

    expect(addedSpendingLimit2.valueLimit).to.be.eq(spendingLimit2.valueLimit);
    expect(addedSpendingLimit2.timePeriod).to.be.eq(spendingLimit2.timePeriod);

    expect(addedSpendingLimit3.valueLimit).to.be.eq(spendingLimit1.valueLimit); // last is weekly
    expect(addedSpendingLimit3.timePeriod).to.be.eq(spendingLimit1.timePeriod);
  });

  it("should include added group to safe in diff", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    let policies: PolicyRules[] = [
      {
        groupId: "",
        delegates: [],
        transferControls: [],
        allowlistPolicies: [],
        swapPolicies: [],
      },
    ];

    let diff: PolicyChange[] = await generateOnChainPolicyChangeDiff(
      policies,
      safeAccountAddress,
      chainId,
    );

    const groupId = diff[2].groupId;
    await addEditor(groupId);
    await addGroupToSafe(groupId);

    const delegateAddress = randomAddress();
    const tokenAddress = randomAddress();
    const spendingLimit = createRandomSpendingLimit();

    expect(diff.length).to.equal(4);

    expect(diff[2].type).to.equal(INITIALIZE_EDITOR_POLICY_TAG);
    expect(diff[2].groupId).to.equal(groupId);

    expect(diff[3].type).to.equal(ADD_GROUP_TO_SAFE_POLICY_TAG);
    expect(diff[3].groupId).to.equal(groupId);

    policies = [
      {
        groupId: groupId,
        delegates: [delegateAddress],
        transferControls: [
          {
            destinations: [ALLOW_ALL_ADDRESS],
            tokenAddress: tokenAddress,
            spendingLimits: [spendingLimit],
          },
        ],
        allowlistPolicies: [],
        swapPolicies: [],
      },
    ];

    diff = await generateOnChainPolicyChangeDiff(
      policies,
      safeAccountAddress,
      chainId,
    );

    expect(diff.length).to.equal(6);
    expect(diff[0].type).to.equal(REMOVE_GROUP_FROM_SAFE_POLICY_TAG);
    expect(diff[1].type).to.equal(REMOVE_GROUP_FROM_SAFE_POLICY_TAG);
    expect(diff[2].type).to.equal(ADD_DELEGATES_TO_GROUP_POLICY_TAG);
    if (diff[2].type !== ADD_DELEGATES_TO_GROUP_POLICY_TAG)
      throw Error("Not valid"); // need this or typescript throws an error on the next line
    expect(diff[2].delegates).to.deep.equal([delegateAddress]);

    expect(diff[3].type).to.equal(ADD_GROUP_POLICY_ACCESS_POLICY_TAG);
    if (diff[3].type !== ADD_GROUP_POLICY_ACCESS_POLICY_TAG)
      throw Error("Not valid");
    expect(diff[3].policies).to.deep.equal([spendingLimitPolicyAddress]);

    expect(diff[4].type).to.equal(ADD_DESTINATIONS_POLICY_TAG);
    if (diff[4].type !== ADD_DESTINATIONS_POLICY_TAG) throw Error("Not valid");
    expect(diff[4].token).to.equal(tokenAddress);
    expect(diff[4].destinations).to.deep.equal([ALLOW_ALL_ADDRESS]);

    expect(diff[5].type).to.equal(ADD_SPENDING_LIMITS_POLICY_TAG);
    if (diff[5].type !== ADD_SPENDING_LIMITS_POLICY_TAG)
      throw Error("Not valid");
    expect(diff[5].token).to.equal(tokenAddress);
    expect(diff[5].limits).to.deep.equal([spendingLimit]);
  });

  it("should remove added group to safe when there are no policy rules or delegates in diff calculation", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    const delegateAddress = randomAddress();
    const tokenAddress = randomAddress();
    const spendingLimit = createRandomSpendingLimit();

    await addEditor(groupId);
    await addDelegates(groupId, [delegateAddress]);
    await addGroupToSafe(groupId);

    await addGroupPolicyAccess(groupId, [spendingLimitPolicyAddress]);

    await addTransferControl(
      groupId,
      tokenAddress,
      [ALLOW_ALL_ADDRESS],
      [spendingLimit],
    );
    const policies: PolicyRules[] = [
      {
        groupId: groupId,
        delegates: [], // remove all delegates
        transferControls: [], // remove all transfer controls
        allowlistPolicies: [], // remove all call policies
        swapPolicies: [],
      },
    ];
    const diff: PolicyChange[] = await generateOnChainPolicyChangeDiff(
      policies,
      safeAccountAddress,
      chainId,
    );
    expect(diff.length).to.equal(7);
    expect(diff[0].type).to.equal(REMOVE_GROUP_FROM_SAFE_POLICY_TAG);
    expect(diff[1].type).to.equal(REMOVE_GROUP_FROM_SAFE_POLICY_TAG);
    expect(diff[2].type).to.equal(REMOVE_GROUP_FROM_SAFE_POLICY_TAG);
    expect(diff[3].type).to.equal(REMOVE_DELEGATES_FROM_GROUP_POLICY_TAG);
    if (diff[3].type !== REMOVE_DELEGATES_FROM_GROUP_POLICY_TAG)
      throw Error("Not valid");
    expect(diff[3].groupId).to.equal(groupId);
    expect(diff[3].delegates).to.deep.equal([delegateAddress]);
    expect(diff[4].type).to.equal(ADD_GROUP_POLICY_ACCESS_POLICY_TAG);
    expect(diff[5].type).to.equal(REMOVE_DESTINATIONS_POLICY_TAG);
    if (diff[5].type !== REMOVE_DESTINATIONS_POLICY_TAG)
      throw Error("Not valid");
    expect(diff[5].groupId).to.equal(groupId);
    expect(diff[5].destinations[0]).to.equal(ALLOW_ALL_ADDRESS);
    expect(diff[6].type).to.equal(ADD_SPENDING_LIMITS_POLICY_TAG);
    if (diff[6].type !== ADD_SPENDING_LIMITS_POLICY_TAG)
      throw Error("Not valid");
    expect(diff[6].token).to.equal(tokenAddress);
    expect(diff[6].limits).to.deep.equal([]);
  });

  it("should remove only the second spending limit", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    const delegateAddress = randomAddress();
    const tokenAddress1 = randomAddress();
    const tokenAddress2 = randomAddress();
    const spendingLimit1 = createRandomSpendingLimit();
    const spendingLimit2 = createRandomSpendingLimit();
    await addEditor(groupId);
    await addDelegates(groupId, [delegateAddress]);
    await addGroupToSafe(groupId);
    await addGroupPolicyAccess(groupId, [spendingLimitPolicyAddress]);
    await addTransferControl(
      groupId,
      tokenAddress1,
      [ALLOW_ALL_ADDRESS],
      [spendingLimit1],
    );
    await addTransferControl(
      groupId,
      tokenAddress2,
      [ALLOW_ALL_ADDRESS],
      [spendingLimit2],
    );
    const policies: PolicyRules[] = [
      {
        groupId: groupId,
        delegates: [delegateAddress], // remove all delegates
        transferControls: [
          {
            destinations: [ALLOW_ALL_ADDRESS],
            tokenAddress: tokenAddress1,
            spendingLimits: [spendingLimit1],
          },
        ], // remove only the second transfer control (by not including it at all in the array)
        allowlistPolicies: [],
        swapPolicies: [],
      },
    ];
    const diff: PolicyChange[] = await generateOnChainPolicyChangeDiff(
      policies,
      safeAccountAddress,
      chainId,
    );
    expect(diff.length).to.equal(6);
    expect(diff[0].type).to.equal(REMOVE_GROUP_FROM_SAFE_POLICY_TAG);
    expect(diff[1].type).to.equal(REMOVE_GROUP_FROM_SAFE_POLICY_TAG);
    expect(diff[2].type).to.equal(REMOVE_GROUP_FROM_SAFE_POLICY_TAG);
    expect(diff[3].type).to.equal(REMOVE_GROUP_FROM_SAFE_POLICY_TAG);
    expect(diff[4].type).to.equal(REMOVE_DESTINATIONS_POLICY_TAG);
    if (diff[4].type !== REMOVE_DESTINATIONS_POLICY_TAG)
      throw Error("Not valid");
    expect(diff[4].groupId).to.equal(groupId);
    expect(diff[4].destinations).to.deep.equal([ALLOW_ALL_ADDRESS]);
    expect(diff[5].type).to.equal(ADD_SPENDING_LIMITS_POLICY_TAG);
    if (diff[5].type !== ADD_SPENDING_LIMITS_POLICY_TAG)
      throw Error("Not valid");
    expect(diff[5].groupId).to.equal(groupId);
    expect(diff[5].token).to.equal(tokenAddress2);
    expect(diff[5].limits).to.deep.equal([]); // only the second spending limit is removed
  });

  it("includes added swap limits", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    const delegateAddress = randomAddress();
    const tokenAddress = randomAddress();
    const swapLimits = createRandomSwapLimits(1);

    await addEditor(groupId);
    await addGroupToSafe(groupId);
    await addDelegates(groupId, [delegateAddress]);

    const policies: PolicyRules[] = [
      {
        groupId: groupId,
        delegates: [delegateAddress],
        transferControls: [],
        allowlistPolicies: [],
        swapPolicies: [
          {
            inputToken: tokenAddress,
            swapLimits: swapLimits,
          },
        ],
      },
    ];

    const diff: PolicyChange[] = await generateOnChainPolicyChangeDiff(
      policies,
      safeAccountAddress,
      chainId,
    );

    expect(diff.length).to.be.eq(7);

    expect(diff[6].type).to.be.eq(ADD_SWAP_LIMITS_POLICY_TAG);
    expect((diff[6] as AddSwapLimits).inputToken).to.be.eq(tokenAddress);
    expect((diff[6] as AddSwapLimits).limits).to.deep.equal(swapLimits);
  });

  it("includes both added and removed swap limits", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    const delegateAddress = randomAddress();
    const tokenAddress1 = randomAddress();
    const swapLimits1 = createRandomSwapLimits(1);
    const tokenAddress2 = randomAddress();
    const swapLimits2 = createRandomSwapLimits(1);

    await addEditor(groupId);
    await addGroupToSafe(groupId);
    await addDelegates(groupId, [delegateAddress]);
    await setSwapLimits(groupId, tokenAddress1, swapLimits1);

    const policies: PolicyRules[] = [
      {
        groupId: groupId,
        delegates: [delegateAddress],
        transferControls: [],
        allowlistPolicies: [],
        swapPolicies: [
          {
            inputToken: tokenAddress2,
            swapLimits: swapLimits2,
          },
        ],
      },
    ];

    const diff: PolicyChange[] = await generateOnChainPolicyChangeDiff(
      policies,
      safeAccountAddress,
      chainId,
    );

    expect(diff.length).to.be.eq(9);

    expect(diff[7].type).to.be.eq(ADD_SWAP_LIMITS_POLICY_TAG);
    expect((diff[7] as AddSwapLimits).inputToken).to.be.eq(tokenAddress1);
    expect((diff[7] as AddSwapLimits).limits).to.deep.equal([]);

    expect(diff[8].type).to.be.eq(ADD_SWAP_LIMITS_POLICY_TAG);
    expect((diff[8] as AddSwapLimits).inputToken).to.be.eq(tokenAddress2);
    expect((diff[8] as AddSwapLimits).limits).to.deep.equal(swapLimits2);
  });

  it("does not include swap limits if no change in them", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
      swapPolicyAddress,
    });
    const groupId = randomBytes32();
    const delegateAddress = randomAddress();
    const tokenAddress = randomAddress();
    const swapLimits = createRandomSwapLimits(5);

    await addEditor(groupId);
    await addGroupToSafe(groupId);
    await addDelegates(groupId, [delegateAddress]);
    await setSwapLimits(
      groupId,
      tokenAddress,
      swapLimits.toSorted(SwapLimitComparator),
    );

    const policies: PolicyRules[] = [
      {
        groupId: groupId,
        delegates: [delegateAddress],
        transferControls: [],
        allowlistPolicies: [],
        swapPolicies: [
          {
            inputToken: tokenAddress,
            swapLimits: swapLimits,
          },
        ],
      },
    ];

    const diff: PolicyChange[] = await generateOnChainPolicyChangeDiff(
      policies,
      safeAccountAddress,
      chainId,
    );

    expect(diff.length).to.be.eq(8);
    expect(diff[7].type).to.be.not.eq(ADD_SWAP_LIMITS_POLICY_TAG);
  });
});

async function addTransferControl(
  groupId: string,
  tokenAddress: Address,
  destinations: Address[],
  spendingLimits: SpendingLimit[],
) {
  const spendingLimitsTxData: string[] = [];
  for (const spendingLimit of spendingLimits) {
    const { valueLimit, approvals, timePeriod } = spendingLimit;
    const spendingLimitTxData = encodeSpendingLimitPolicyChange({
      type: ADD_SPENDING_LIMITS_POLICY_TAG,
      groupId,
      token: tokenAddress,
      limits: [{ valueLimit, approvals, timePeriod }],
    });
    spendingLimitsTxData.push(spendingLimitTxData);
  }

  const destinationsTxData = encodeSpendingLimitPolicyChange({
    type: ADD_DESTINATIONS_POLICY_TAG,
    groupId,
    token: tokenAddress,
    destinations,
  });

  const txData = spendingLimitPolicyInterface.encodeFunctionData("multicall", [
    [destinationsTxData, ...spendingLimitsTxData],
  ]);

  await execModuleTx(
    safeAccountContract,
    spendingLimitPolicyContract,
    OWNERS,
    txData,
    executor,
  );
}

async function addEditor(groupId: string) {
  const txData = encodePolicyManagerChange({
    type: INITIALIZE_EDITOR_POLICY_TAG,
    groupId,
  });

  await execModuleTx(
    safeAccountContract,
    policyManagerContract,
    OWNERS,
    txData,
    executor,
  );
}

async function addDelegates(groupId: string, delegates: readonly Address[]) {
  const txData = encodePolicyManagerChange({
    type: ADD_DELEGATES_TO_GROUP_POLICY_TAG,
    groupId,
    delegates,
  });

  await execModuleTx(
    safeAccountContract,
    policyManagerContract,
    OWNERS,
    txData,
    executor,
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
    executor,
  );
}

async function addGroupPolicyAccess(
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
    executor,
  );
}

async function setSwapLimits(
  groupId: string,
  inputToken: Address,
  swapLimits: readonly SwapLimit[],
) {
  const swapPolicyTxData = encodeSwapPolicyChange({
    type: ADD_SWAP_LIMITS_POLICY_TAG,
    groupId,
    inputToken,
    limits: swapLimits,
  });

  const txData = swapPolicyInterface.encodeFunctionData("multicall", [
    [swapPolicyTxData],
  ]);

  await execModuleTx(
    safeAccountContract,
    swapPolicyContract,
    OWNERS,
    txData,
    executor,
  );
}

import { buildWallet } from "../../src/wallet/tests/buildWallet";
import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import {
  PolicyRulesInput,
  TimePeriod,
  TimePeriod as TimePeriodGql,
} from "../graphql/generated/graphql";
import { mockOutSubgraphClient } from "../mockSubgraphs";
import { createUpdatePolicyTransaction } from "../util/createUpdatePolicyTransaction";
import { TestApiAuth, setupTestAuth } from "../util/setupTestAuth";
import { TestApiContext, setupTestContext } from "../util/setupTestContext";
import { setupTestDb } from "../util/setupTestDb";
import { submitConfirmation } from "../util/submitConfirmation";
import { isNullish } from "@fountain/common/src/Undefined";
import {
  ALLOW_ALL_ADDRESS,
  NATIVE_CURRENCY_ADDRESS,
  NO_SAFE_AT_ADDRESS,
  SafeCache,
  createSafeTx,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { randomAddress } from "@fountain/solidity";
import { StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { expect } from "chai";
import { HDNodeWallet, Wallet, parseEther } from "ethers";
import { Sinon } from "sinon";

let CONTEXT!: TestApiContext;
let AUTH!: TestApiAuth;
let DB!: StartedPostgreSqlContainer;

const API = buildYogaExecutor();

describe("getRecommendedPolicyRuleBatch", () => {
  let DELEGATES!: HDNodeWallet[];
  let DELEGATE_ADDRESSES!: Address[];
  let RANDOM_ADDRESS!: Address;
  let TOKEN1_ADDRESS!: Address;
  let TOKEN2_ADDRESS!: Address;
  let sinonStub: Sinon;

  before(async () => (DB = await setupTestDb()));
  after(() => {
    DB.stop();
    sinonStub.restore();
  });
  before(async () => {
    // Setup context and policy
    CONTEXT = await setupTestContext({ ownersCount: 3, threshold: 1 });
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: CONTEXT.contracts.policyManager.target,
      spendingLimitPolicyAddress: CONTEXT.contracts.spendingLimitPolicy.target,
      allowlistPolicyAddress: CONTEXT.contracts.allowlistPolicy.target,
      swapPolicyAddress: CONTEXT.contracts.swapLimitPolicy.target,
    });
    AUTH = await setupTestAuth(
      CONTEXT.typedSafe.address,
      CONTEXT.chainId,
      CONTEXT.owners,
    );

    DELEGATES = Array.from({ length: 3 }, () =>
      Wallet.createRandom(CONTEXT.provider),
    );
    DELEGATE_ADDRESSES = DELEGATES.map((d) =>
      Address.ofStringOrThrow(d.address),
    );
    RANDOM_ADDRESS = Address.ofStringOrThrow(randomAddress());
    TOKEN1_ADDRESS = Address.ofStringOrThrow(randomAddress());
    TOKEN2_ADDRESS = Address.ofStringOrThrow(randomAddress());
    for (const delegate of DELEGATE_ADDRESSES) {
      await buildWallet({
        name: "Delegate Wallet Test",
        address: delegate,
        contactId: AUTH.contact.id,
        organizationId: AUTH.org.id,
        chainIds: [CONTEXT.chainId],
      });
    }
    await buildWallet({
      name: "Random Wallet Test",
      address: RANDOM_ADDRESS,
      contactId: AUTH.contact.id,
      organizationId: AUTH.org.id,
      chainIds: [CONTEXT.chainId],
    });
    await CONTEXT.provider.send("hardhat_setBalance", [
      DELEGATES[0]!.address,
      "0x" + parseEther("100").toString(16),
    ]);

    // Create a policy update transaction
  });

  // HUGE CALLOUT LOOK HERE //
  // The only way your groupIds will be set correctly is if group1's transfer policy has only 1 destination,
  // and group2's transfer policy has more than 1 destination
  const setupPolicies = async (policyRules: PolicyRulesInput[]) => {
    const policyResult = await createUpdatePolicyTransaction({
      safeId: AUTH.safe.safeId,
      policyRules: policyRules,
    });

    let groupId1!: string;
    let groupId2!: string;
    for (const change of policyResult.policyChanges) {
      if (
        change.__typename === "AddDestinations" &&
        change.destinations.length === 1
      ) {
        groupId1 = change.groupId;
      } else if (
        change.__typename === "AddDestinations" &&
        change.destinations.length > 1
      ) {
        groupId2 = change.groupId;
      }
    }

    // Sign and approve the policy update transaction
    const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
      CONTEXT.chainId,
      CONTEXT.typedSafe.address,
    );
    if (safeSdk === NO_SAFE_AT_ADDRESS) {
      throw new Error("No safe found at address");
    }
    const policyTx = await createSafeTx(
      CONTEXT.chainId,
      CONTEXT.typedSafe.address,
      {
        nonce: policyResult.nonce,
        to: policyResult.txData.to,
        value: policyResult.txData.value.toString(),
        data: policyResult.txData.data,
        operation: policyResult.txData.operation,
      },
    );
    const safeSig = await safeSdk.signTypedData(policyTx.safeTx, "v4");
    const signerAddress = Address.ofStringOrThrow(safeSig.signer);
    const confirmation = await submitConfirmation({
      transactionId: policyResult.transactionId,
      signerAddress: signerAddress,
      signature: safeSig.data,
    });
    if (isNullish(confirmation.data)) {
      throw new Error(
        `Submit confirmation was unsuccessful!: ${JSON.stringify(
          confirmation,
        )}`,
      );
    }
    expect(confirmation.data.submitConfirmation.transactionId).to.eq(
      policyResult.transactionId,
    );

    // Execute the policy update transaction
    policyTx.safeTx.addSignature(safeSig);
    const txResult = await safeSdk.executeTransaction(policyTx.safeTx);
    const txReceipt = await txResult.transactionResponse?.wait();

    if (isNullish(txReceipt)) {
      throw new Error("Transaction failed to execute");
    }

    expect(txReceipt.status).to.eq(1);
    return { groupId1, groupId2 };
  };

  it("transfer + swap should pick accordingly despite approvals being lower in one group", async () => {
    const { groupId1, groupId2 } = await setupPolicies([
      // GROUP 1
      {
        groupId: "",
        delegates: DELEGATE_ADDRESSES,
        transferControls: [
          {
            tokenAddress: NATIVE_CURRENCY_ADDRESS,
            destinations: [ALLOW_ALL_ADDRESS],
            spendingLimits: [
              {
                valueLimit: 0n,
                timePeriod: TimePeriodGql.Daily,
                approvals: 1n,
              },
              {
                valueLimit: 500n,
                timePeriod: TimePeriodGql.Daily,
                approvals: 2n,
              },
            ],
          },
        ],
        allowlistPolicies: [],
        swapPolicies: [
          {
            inputToken: NATIVE_CURRENCY_ADDRESS,
            swapLimits: [
              {
                outputToken: TOKEN1_ADDRESS,
                inputTokenAmount: 100n,
                timePeriod: TimePeriod.Daily,
              },
            ],
          },
        ],
      },
      // GROUP 2
      {
        groupId: "",
        delegates: DELEGATE_ADDRESSES,
        transferControls: [
          {
            tokenAddress: NATIVE_CURRENCY_ADDRESS,
            destinations: DELEGATE_ADDRESSES,
            spendingLimits: [
              {
                valueLimit: 0n,
                timePeriod: TimePeriodGql.Daily,
                approvals: 0n,
              },
              {
                valueLimit: 1000n,
                timePeriod: TimePeriodGql.Daily,
                approvals: 1n,
              },
            ],
          },
        ],
        allowlistPolicies: [],
        swapPolicies: [
          {
            inputToken: TOKEN1_ADDRESS,
            swapLimits: [
              {
                outputToken: TOKEN2_ADDRESS,
                inputTokenAmount: 10n,
                timePeriod: TimePeriod.Daily,
              },
            ],
          },
        ],
      },
    ]);
    const twoApprovalsRequiredTransferTx = {
      safeId: AUTH.safe.safeId,
      toAddress: DELEGATE_ADDRESSES[1]!,
      delegateAddress: DELEGATE_ADDRESSES[0]!,
      contractAddress: NATIVE_CURRENCY_ADDRESS,
      amount: 1001n,
    };

    const zeroApprovalsSwapTx = {
      safeId: AUTH.safe.safeId,
      delegateAddress: DELEGATE_ADDRESSES[0]!,
      sellToken: NATIVE_CURRENCY_ADDRESS,
      sellAmount: 50n,
      buyToken: TOKEN1_ADDRESS,
      buyAmount: 20n,
    };

    /////////////////////
    // Simple transfer //
    /////////////////////
    // test a simple transfer first. large transfer amount should require 2 signatures
    const getPolicyResultTransfer = await API({
      document: GET_RECOMMENDED_POLICY_DELEGATE_BATCH_DOC,
      variables: {
        input: {
          swaps: [],
          transfers: [twoApprovalsRequiredTransferTx],
          smartContracts: [],
          safeId: AUTH.safe.safeId,
        },
      },
    });

    assertSingleValue(getPolicyResultTransfer);

    const groupId =
      getPolicyResultTransfer.data?.recommendedPolicyDelegateBatch.policyRules
        .groupId;

    expect(groupId).to.eq(groupId2);

    expect(
      getPolicyResultTransfer.data?.recommendedPolicyDelegateBatch
        .approvalThreshold,
    ).to.equal(1n);

    /////////////////
    // Simple swap //
    /////////////////

    // simple swap should require 0 signatures
    const getPolicyResultSwap = await API({
      document: GET_RECOMMENDED_POLICY_DELEGATE_BATCH_DOC,
      variables: {
        input: {
          swaps: [zeroApprovalsSwapTx],
          transfers: [],
          smartContracts: [],
          safeId: AUTH.safe.safeId,
        },
      },
    });

    assertSingleValue(getPolicyResultSwap);

    expect(
      getPolicyResultSwap.data?.recommendedPolicyDelegateBatch
        .approvalThreshold,
    ).to.equal(0n);

    const groupIdSwap =
      getPolicyResultSwap.data?.recommendedPolicyDelegateBatch.policyRules
        .groupId;

    expect(groupIdSwap).to.eq(groupId1);

    //////////////////////////
    // swap + transfer should require 2 signatures, and be group
    //////////////////////////
    const getPolicyResultComplex = await API({
      document: GET_RECOMMENDED_POLICY_DELEGATE_BATCH_DOC,
      variables: {
        input: {
          swaps: [zeroApprovalsSwapTx],
          transfers: [twoApprovalsRequiredTransferTx],
          smartContracts: [],
          safeId: AUTH.safe.safeId,
        },
      },
    });

    assertSingleValue(getPolicyResultComplex);

    expect(
      getPolicyResultComplex.data?.recommendedPolicyDelegateBatch
        .approvalThreshold,
    ).to.equal(2n);

    const groupIdComplex =
      getPolicyResultComplex.data?.recommendedPolicyDelegateBatch.policyRules
        .groupId;

    expect(groupIdComplex).to.eq(groupId1);

    /////////////
    // adding smart contract should revert everything

    // @ts-expect-error shutup ts
    const { errors } = await API({
      document: GET_RECOMMENDED_POLICY_DELEGATE_BATCH_DOC,
      variables: {
        input: {
          swaps: [zeroApprovalsSwapTx],
          transfers: [twoApprovalsRequiredTransferTx],
          smartContracts: [
            {
              safeId: AUTH.safe.safeId,
              delegateAddress: DELEGATE_ADDRESSES[0]!,
              to: Address.ofStringOrThrow(randomAddress()),
              data: "0x",
              value: 0n,
            },
          ],
          safeId: AUTH.safe.safeId,
        },
      },
    });

    expect(errors.length).to.equal(1);
  });

  it("no swaps in first group shouldnt revert", async () => {
    const { groupId1, groupId2 } = await setupPolicies([
      // GROUP 1
      {
        groupId: "",
        delegates: DELEGATE_ADDRESSES.slice(0, 1),
        transferControls: [
          // ETH transfer policy
          {
            tokenAddress: NATIVE_CURRENCY_ADDRESS,
            destinations: [ALLOW_ALL_ADDRESS],
            spendingLimits: [
              {
                valueLimit: 0n,
                timePeriod: TimePeriodGql.Daily,
                approvals: 0n,
              },
            ],
          },
        ],
        // no swaps allowed
        allowlistPolicies: [],
        swapPolicies: [],
      },
      // GROUP 2
      {
        groupId: "",
        delegates: DELEGATE_ADDRESSES,
        transferControls: [
          {
            tokenAddress: NATIVE_CURRENCY_ADDRESS,
            destinations: DELEGATE_ADDRESSES,
            spendingLimits: [
              {
                valueLimit: 0n,
                timePeriod: TimePeriodGql.Daily,
                approvals: 2n,
              },
            ],
          },
        ],
        allowlistPolicies: [],
        swapPolicies: [
          {
            inputToken: NATIVE_CURRENCY_ADDRESS,
            swapLimits: [
              {
                outputToken: TOKEN1_ADDRESS,
                inputTokenAmount: 100n,
                timePeriod: TimePeriod.Daily,
              },
            ],
          },
        ],
      },
    ]);
    const zeroApprovalsRequiredTransferTx = {
      safeId: AUTH.safe.safeId,
      toAddress: DELEGATE_ADDRESSES[1]!,
      delegateAddress: DELEGATE_ADDRESSES[0]!,
      contractAddress: NATIVE_CURRENCY_ADDRESS,
      amount: 1001n,
    };

    const zeroApprovalsSwapTx = {
      safeId: AUTH.safe.safeId,
      delegateAddress: DELEGATE_ADDRESSES[0]!,
      sellToken: NATIVE_CURRENCY_ADDRESS,
      sellAmount: 50n,
      buyToken: TOKEN1_ADDRESS,
      buyAmount: 20n,
    };

    // test a simple transfer first. large transfer amount should require 2 signatures
    const getPolicyResultTransfer = await API({
      document: GET_RECOMMENDED_POLICY_DELEGATE_BATCH_DOC,
      variables: {
        input: {
          swaps: [],
          transfers: [zeroApprovalsRequiredTransferTx],
          smartContracts: [],
          safeId: AUTH.safe.safeId,
        },
      },
    });

    assertSingleValue(getPolicyResultTransfer);

    const groupId =
      getPolicyResultTransfer.data?.recommendedPolicyDelegateBatch.policyRules
        .groupId;

    expect(groupId).to.eq(groupId1);
    expect(
      getPolicyResultTransfer.data?.recommendedPolicyDelegateBatch
        .approvalThreshold,
    ).to.equal(0n);

    // simple swap should require 0 signatures
    const getPolicyResultSwap = await API({
      document: GET_RECOMMENDED_POLICY_DELEGATE_BATCH_DOC,
      variables: {
        input: {
          swaps: [zeroApprovalsSwapTx],
          transfers: [],
          smartContracts: [],
          safeId: AUTH.safe.safeId,
        },
      },
    });

    assertSingleValue(getPolicyResultSwap);

    expect(
      getPolicyResultSwap.data?.recommendedPolicyDelegateBatch
        .approvalThreshold,
    ).to.equal(0n);

    const groupIdSwap =
      getPolicyResultSwap.data?.recommendedPolicyDelegateBatch.policyRules
        .groupId;

    expect(groupIdSwap).to.eq(groupId2);

    // the combination though should return group2 because group1 doesnt allow swaps
    // although group1 requires less transactions for the transfer
    const getPolicyResultComplex = await API({
      document: GET_RECOMMENDED_POLICY_DELEGATE_BATCH_DOC,
      variables: {
        input: {
          swaps: [zeroApprovalsSwapTx],
          transfers: [zeroApprovalsRequiredTransferTx],
          smartContracts: [],
          safeId: AUTH.safe.safeId,
        },
      },
    });

    assertSingleValue(getPolicyResultComplex);

    expect(
      getPolicyResultComplex.data?.recommendedPolicyDelegateBatch
        .approvalThreshold,
    ).to.equal(2n);

    const groupIdComplex =
      getPolicyResultComplex.data?.recommendedPolicyDelegateBatch.policyRules
        .groupId;

    expect(groupIdComplex).to.eq(groupId2);
  });
});

const GET_RECOMMENDED_POLICY_DELEGATE_BATCH_DOC = graphql(`
  query RecommendedPolicyDelegateBatch($input: RecommendedDelegateBatchInput!) {
    recommendedPolicyDelegateBatch(input: $input) {
      policyRules {
        groupId
      }
      nextTransactionIndex
      approvalThreshold
    }
  }
`);

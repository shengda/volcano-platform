import { buildWallet } from "../../src/wallet/tests/buildWallet";
import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import {
  CreateDelegateTransferInput,
  PolicyRulesInput,
  TimePeriod,
  TimePeriod as TimePeriodGql,
} from "../graphql/generated/graphql";
import { mockOutSubgraphClient } from "../mockSubgraphs";
import { createDelegateTransfer } from "../util/createDelegateTransfer";
import { createUpdatePolicyTransaction } from "../util/createUpdatePolicyTransaction";
import { getTransaction } from "../util/getTransaction";
import { TestApiAuth, setupTestAuth } from "../util/setupTestAuth";
import { TestApiContext, setupTestContext } from "../util/setupTestContext";
import { setupTestDb } from "../util/setupTestDb";
import { submitConfirmation } from "../util/submitConfirmation";
import { isNullish } from "@fountain/common/src/Undefined";
import { TransactionId } from "@fountain/drizzle/src/transaction/database/getTransactions";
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
let sinonStub: Sinon;

const API = buildYogaExecutor();

describe("getRecommendedPolicyRule", () => {
  let TRANSACTION_ID!: TransactionId;
  let DELEGATES!: HDNodeWallet[];
  let DELEGATE_ADDRESSES!: Address[];
  let RANDOM_ADDRESS!: Address;
  let TOKEN1_ADDRESS!: Address;
  let TOKEN2_ADDRESS!: Address;
  let POLICY_RULES!: PolicyRulesInput[];
  let DELEGATE_TX!: CreateDelegateTransferInput;
  let GROUP_IDS!: {
    groupId1: string;
    groupId2: string;
  };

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
    POLICY_RULES = [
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
    ];
    DELEGATE_TX = {
      safeId: AUTH.safe.safeId,
      toAddress: DELEGATE_ADDRESSES[1]!,
      delegateAddress: DELEGATE_ADDRESSES[0]!,
      contractAddress: NATIVE_CURRENCY_ADDRESS,
      amount: 1001n,
    };

    // Create a policy update transaction
    const policyResult = await createUpdatePolicyTransaction({
      safeId: AUTH.safe.safeId,
      policyRules: POLICY_RULES,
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
        change.destinations.length === 3
      ) {
        groupId2 = change.groupId;
      }
    }
    GROUP_IDS = {
      groupId1,
      groupId2,
    };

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
  });

  it("Gets recommended policy for delegate transfer", async () => {
    const getPolicyResult = await API({
      document: GET_RECOMMENDED_TRANSFER_POLICY,
      variables: {
        input: DELEGATE_TX,
      },
    });

    assertSingleValue(getPolicyResult);
    if (isNullish(getPolicyResult.data?.recommendedPolicyDelegateTransfer)) {
      throw new Error(
        `Recommended policy retrieval was unsuccessful!: ${JSON.stringify(
          getPolicyResult,
        )}`,
      );
    }

    const policyRules = getPolicyResult.data.recommendedPolicyDelegateTransfer;
    if (policyRules.policyRules.__typename !== "PolicyRules") {
      throw new Error(`Expected PolicyRules but got ${policyRules.__typename}`);
    }
    const { groupId, delegates } = policyRules.policyRules;

    expect(groupId).to.eq(GROUP_IDS.groupId2);
    expect(delegates).to.deep.contain.members(POLICY_RULES[1]!.delegates);
  });

  it("Gets recommended policy for delegate swap within limits", async () => {
    const getPolicyResult = await API({
      document: GET_RECOMMENDED_SWAP_POLICY,
      variables: {
        input: {
          safeId: AUTH.safe.safeId,
          delegateAddress: DELEGATE_ADDRESSES[0]!,
          sellToken: NATIVE_CURRENCY_ADDRESS,
          sellAmount: 50n,
          buyToken: TOKEN1_ADDRESS,
          buyAmount: 20n,
        },
      },
    });

    assertSingleValue(getPolicyResult);
    const policyRule =
      getPolicyResult.data?.recommendedPolicyDelegateSwap.policyRules;

    if (isNullish(policyRule)) {
      throw new Error(
        `Recommended policy retrieval was unsuccessful!: ${JSON.stringify(
          getPolicyResult,
        )}`,
      );
    }

    expect(policyRule.groupId).to.eq(GROUP_IDS.groupId1);
    expect(policyRule.swapPolicies).to.deep.equal(
      POLICY_RULES[0]!.swapPolicies,
    );
    expect(
      getPolicyResult.data?.recommendedPolicyDelegateSwap.approvalThreshold,
    ).to.eq(0n);
  });

  it("Errors if no policy found due to exceeding token selling limit", async () => {
    const getPolicyResult = await API({
      document: GET_RECOMMENDED_SWAP_POLICY,
      variables: {
        input: {
          safeId: AUTH.safe.safeId,
          delegateAddress: DELEGATE_ADDRESSES[0]!,
          sellToken: TOKEN1_ADDRESS,
          sellAmount: 50n,
          buyToken: TOKEN2_ADDRESS,
          buyAmount: 20n,
        },
      },
    });

    assertSingleValue(getPolicyResult);
    expect(getPolicyResult.data ?? undefined).to.be.undefined;
    if (isNullish(getPolicyResult.errors)) {
      throw new Error("Expected an error to occur!");
    }
    expect(getPolicyResult.errors[0]?.message).to.match(/Unexpected error/);
  });

  it("Errors if no policy found that matches delegateAddress", async () => {
    const policyResults = await Promise.all([
      API({
        document: GET_RECOMMENDED_TRANSFER_POLICY,
        variables: {
          input: { ...DELEGATE_TX, delegateAddress: RANDOM_ADDRESS },
        },
      }),
      API({
        document: GET_RECOMMENDED_SWAP_POLICY,
        variables: {
          input: {
            safeId: AUTH.safe.safeId,
            delegateAddress: RANDOM_ADDRESS,
            sellToken: TOKEN1_ADDRESS,
            sellAmount: 50n,
            buyToken: TOKEN2_ADDRESS,
            buyAmount: 20n,
          },
        },
      }),
    ]);

    policyResults.forEach((result) => {
      assertSingleValue(result);
      expect(result.data ?? undefined).to.be.undefined;
      if (isNullish(result.errors)) {
        throw new Error("Expected an error to occur!");
      }
      expect(result.errors[0]?.message).to.match(/Unexpected error/);
    });
  });

  it("Creates a transaction for delegate transfer", async () => {
    const transferResult = await createDelegateTransfer(DELEGATE_TX);
    const {
      __typename,
      transactionId,
      safe,
      createdBy,
      transactionIndex,
      delegateAddress,
      transfer,
    } = transferResult;
    TRANSACTION_ID = transactionId;

    expect(__typename).to.eq("DelegateTransfer");
    expect(transactionId).to.be.a("string");
    expect(safe.safeId).to.eq(AUTH.safe.safeId);
    expect(createdBy.id).to.eq(AUTH.user.id);
    expect(transactionIndex).to.be.eq(0);
    expect(transfer.tokenAddress).to.eq(DELEGATE_TX.contractAddress);
    expect(delegateAddress).to.eq(DELEGATE_TX.delegateAddress);
    expect(transfer.toAddress).to.eq(DELEGATE_TX.toAddress);
    expect(transfer.amount).to.eq(DELEGATE_TX.amount);
  });

  it("Gets created delegate transfer", async () => {
    const transferResult = await getTransaction(TRANSACTION_ID);

    if (transferResult.__typename !== "DelegateTransfer") {
      throw new Error(
        `Expected DelegateTransfer but got ${transferResult.__typename}`,
      );
    }

    const {
      __typename,
      transactionId,
      safe,
      createdBy,
      transactionIndex,
      delegateAddress,
      transfer,
    } = transferResult;

    expect(__typename).to.eq("DelegateTransfer");
    expect(transactionId).to.eq(TRANSACTION_ID);
    expect(safe.safeId).to.eq(AUTH.safe.safeId);
    expect(createdBy.id).to.eq(AUTH.user.id);
    expect(transactionIndex).to.be.eq(0);
    expect(transfer.tokenAddress).to.eq(DELEGATE_TX.contractAddress);
    expect(delegateAddress).to.eq(DELEGATE_TX.delegateAddress);
    expect(transfer.toAddress).to.eq(DELEGATE_TX.toAddress);
    expect(transfer.amount).to.eq(DELEGATE_TX.amount);
  });
});

const GET_RECOMMENDED_TRANSFER_POLICY = graphql(`
  query recommendedPolicyDelegateTransfer(
    $input: CreateDelegateTransferInput!
  ) {
    recommendedPolicyDelegateTransfer(input: $input) {
      policyRules {
        __typename
        groupId
        delegates
        transferControls {
          tokenAddress
          destinations
          spendingLimits {
            valueLimit
            timePeriod
            approvals
          }
        }
      }
    }
  }
`);

const GET_RECOMMENDED_SWAP_POLICY = graphql(`
  query recommendedPolicyDelegateSwap($input: RecommendedDelegateSwapInput!) {
    recommendedPolicyDelegateSwap(input: $input) {
      approvalThreshold
      policyRules {
        groupId
        swapPolicies {
          inputToken
          swapLimits {
            outputToken
            inputTokenAmount
            timePeriod
          }
        }
      }
    }
  }
`);

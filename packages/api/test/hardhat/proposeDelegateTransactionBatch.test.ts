import { buildWallet } from "../../src/wallet/tests/buildWallet";
import { PolicyRulesInput, TimePeriod } from "../graphql/generated/graphql";
import { mockOutSubgraphClient } from "../mockSubgraphs";
import { TestApiAuth, setupTestAuth } from "../util/setupTestAuth";
import { TestApiContext, setupTestContext } from "../util/setupTestContext";
import { setupTestDb } from "../util/setupTestDb";
import { getRecommendedBatchTransactionPolicies } from "@fountain/drizzle/src/transaction/util/getRecommendedPolicy";
import {
  ALLOW_ALL_VALUE,
  createUpdatePolicyTx,
  generateOnChainPolicyChangeDiff,
  NATIVE_CURRENCY_ADDRESS,
  tokenInterface,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { expect } from "chai";
import { HDNodeWallet, Wallet, parseEther } from "ethers";
import { encodeMulti, MetaTransaction, OperationType } from "ethers-multisend";
import { isNullish } from "remeda";
import { Sinon } from "sinon";

let CONTEXT!: TestApiContext;
let AUTH!: TestApiAuth;
let DB!: StartedPostgreSqlContainer;
let sinonStub: Sinon;

describe("batchProposeDelegateTransaction", () => {
  let TOKEN_ADDRESS!: Address;
  let SMART_CONTRACT_ADDRESS!: Address;
  let POLICY_RULES!: PolicyRulesInput[];
  let DELEGATES!: HDNodeWallet[];
  let DELEGATE_ADDRESSES!: Address[];
  let ZERO_CONF_TRANSFER!: MetaTransaction;
  let TWO_CONF_TRANSFER!: MetaTransaction;
  let SMART_CONTRACT_TX!: MetaTransaction;

  before(async () => (DB = await setupTestDb()));
  after(() => {
    DB.stop();
    sinonStub.restore();
  });
  before(async () => {
    // Setup test context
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
    TOKEN_ADDRESS = Address.ofStringOrThrow(
      await CONTEXT.testToken.getAddress(),
    );
    SMART_CONTRACT_ADDRESS = Address.ofStringOrThrow(
      await CONTEXT.counterSmartContract.getAddress(),
    );
    DELEGATES = Array.from({ length: 3 }, () =>
      Wallet.createRandom(CONTEXT.provider),
    );
    DELEGATE_ADDRESSES = DELEGATES.map((d) =>
      Address.ofStringOrThrow(d.address),
    );
    for (const delegate of DELEGATE_ADDRESSES) {
      await buildWallet({
        name: "Delegate Wallet Test",
        address: delegate,
        contactId: AUTH.contact.id,
        organizationId: AUTH.org.id,
        chainIds: [CONTEXT.chainId],
      });
    }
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
            destinations: DELEGATE_ADDRESSES,
            spendingLimits: [
              {
                valueLimit: 0n,
                timePeriod: TimePeriod.Daily,
                approvals: 0n,
              },
              {
                valueLimit: 1000n,
                timePeriod: TimePeriod.Daily,
                approvals: 1n,
              },
              {
                valueLimit: 2000n,
                timePeriod: TimePeriod.Daily,
                approvals: 2n,
              },
            ],
          },
          {
            tokenAddress: TOKEN_ADDRESS,
            destinations: DELEGATE_ADDRESSES,
            spendingLimits: [
              {
                valueLimit: 0n,
                timePeriod: TimePeriod.Daily,
                approvals: 0n,
              },
              {
                valueLimit: 1n,
                timePeriod: TimePeriod.Daily,
                approvals: 2n,
              },
            ],
          },
        ],
        allowlistPolicies: [
          {
            functionAccesses: [],
            policyHash: ALLOW_ALL_VALUE,
            target: SMART_CONTRACT_ADDRESS,
          },
        ],
        swapPolicies: [
          {
            inputToken: NATIVE_CURRENCY_ADDRESS,
            swapLimits: [
              {
                outputToken: TOKEN_ADDRESS,
                inputTokenAmount: 10n,
                timePeriod: TimePeriod.Daily,
              },
            ],
          },
        ],
      },
    ];

    TWO_CONF_TRANSFER = {
      to: TOKEN_ADDRESS,
      value: "0",
      // @ts-expect-error idk why ts is stupid
      data: tokenInterface.encodeFunctionData("transfer", [
        DELEGATE_ADDRESSES[1],
        3n,
      ]),
      operation: OperationType.Call,
    };

    ZERO_CONF_TRANSFER = {
      to: DELEGATE_ADDRESSES[1]!,
      value: parseEther("0.0000000000000001").toString(),
      data: "0x",
      operation: OperationType.Call,
    };

    SMART_CONTRACT_TX = {
      to: SMART_CONTRACT_ADDRESS,
      value: "0",
      data: tokenInterface.encodeFunctionData("transferFrom", [
        DELEGATE_ADDRESSES[1]!,
        DELEGATE_ADDRESSES[1]!,
        3n,
      ]),
      operation: OperationType.Call,
    };

    // Sign and execute policy update transaction
    const policyChanges = await generateOnChainPolicyChangeDiff(
      POLICY_RULES,
      CONTEXT.typedSafe.address,
      CONTEXT.chainId,
    );
    const policyTx = await createUpdatePolicyTx({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      txDiff: policyChanges,
      nonce: 0,
    });
    const policyTxSig = await CONTEXT.typedSafe.safe.signTypedData(
      policyTx.safeTx,
      "v4",
    );
    policyTx.safeTx.addSignature(policyTxSig);
    const txResult = await CONTEXT.typedSafe.safe.executeTransaction(
      policyTx.safeTx,
    );
    const txReceipt = await txResult.transactionResponse?.wait();
    if (isNullish(txReceipt)) {
      throw new Error("Policy update transaction failed");
    }
    expect(txReceipt.status).to.eq(1);
  });

  // things to test
  // 1 transfer
  // 1 smart contract
  // combo of the two happy
  // combo of the two not happy
  it("erc transfer twice should pass just fine", async () => {
    const encodedData = encodeMulti([TWO_CONF_TRANSFER, TWO_CONF_TRANSFER]);

    const policies = await getRecommendedBatchTransactionPolicies({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      data: encodedData.data as `0x${string}`,
      value: "0",
      delegateAddress: DELEGATE_ADDRESSES[0]!,
    });

    expect(policies?.length).to.equal(1);
    expect(policies?.[0]?.confirmationsRequired).to.equal(2n);
  });

  it("normal transfer twice should pass just fine", async () => {
    const encodedData = encodeMulti([ZERO_CONF_TRANSFER, ZERO_CONF_TRANSFER]);

    const policies = await getRecommendedBatchTransactionPolicies({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      data: encodedData.data as `0x${string}`,
      value: "0",
      delegateAddress: DELEGATE_ADDRESSES[0]!,
    });

    expect(policies?.length).to.equal(1);
    expect(policies?.[0]?.confirmationsRequired).to.equal(0n);
  });

  it("a 0 confirmations transfer and 2 confirmations transfer should result in 2 confrimations required", async () => {
    const encodedData = encodeMulti([ZERO_CONF_TRANSFER, TWO_CONF_TRANSFER]);

    const policies = await getRecommendedBatchTransactionPolicies({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      data: encodedData.data as `0x${string}`,
      value: "0",
      delegateAddress: DELEGATE_ADDRESSES[0]!,
    });

    expect(policies?.length).to.equal(1);
    expect(policies?.[0]?.confirmationsRequired).to.equal(2n);
  });

  it("smart contract interaction twice should work fine", async () => {
    const encodedData = encodeMulti([SMART_CONTRACT_TX, SMART_CONTRACT_TX]);

    const policies = await getRecommendedBatchTransactionPolicies({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      data: encodedData.data as `0x${string}`,
      value: "0",
      delegateAddress: DELEGATE_ADDRESSES[0]!,
    });

    expect(policies?.length).to.equal(1);
    expect(policies?.[0]?.confirmationsRequired).to.equal(0n);
  });

  it("2 approvals required transfer and smart contract TX should require 2 approvals", async () => {
    const encodedData = encodeMulti([SMART_CONTRACT_TX, TWO_CONF_TRANSFER]);

    const policies = await getRecommendedBatchTransactionPolicies({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      data: encodedData.data as `0x${string}`,
      value: "0",
      delegateAddress: DELEGATE_ADDRESSES[0]!,
    });

    expect(policies?.length).to.equal(1);
    expect(policies?.[0]?.confirmationsRequired).to.equal(2n);
  });

  it("2 approvals required transfer and smart contract TX should require 2 approvals", async () => {
    const encodedData = encodeMulti([SMART_CONTRACT_TX, TWO_CONF_TRANSFER]);

    const policies = await getRecommendedBatchTransactionPolicies({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      data: encodedData.data as `0x${string}`,
      value: "0",
      delegateAddress: DELEGATE_ADDRESSES[0]!,
    });

    expect(policies?.length).to.equal(1);
    expect(policies?.[0]?.confirmationsRequired).to.equal(2n);
  });
});

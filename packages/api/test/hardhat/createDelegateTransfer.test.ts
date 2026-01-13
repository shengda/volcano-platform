import { buildWallet } from "../../src/wallet/tests/buildWallet";
import {
  CreateDelegateTransferInput,
  PolicyRulesInput,
  SubmitConfirmationMutation,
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
  DelegateTxData,
  NO_SAFE_AT_ADDRESS,
  PolicyContractType,
  SafeCache,
  createSafeTx,
  prepareProofsAndExecuteDelegateTx,
  signDelegateTx,
} from "@fountain/protocol-sdk";
import { NATIVE_CURRENCY_ADDRESS } from "@fountain/protocol-sdk/src/constants";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { expect } from "chai";
import { HDNodeWallet, Wallet, parseEther } from "ethers";
import { Sinon } from "sinon";

let CONTEXT!: TestApiContext;
let AUTH!: TestApiAuth;
let DB!: StartedPostgreSqlContainer;
let sinonStub: Sinon;

describe("createDelegateTransfer", () => {
  let TRANSACTION_IDS!: Readonly<{
    delegateTransfer1Id: TransactionId;
    delegateTransfer2Id: TransactionId;
  }>;
  let DELEGATES!: HDNodeWallet[];
  let DELEGATE_ADDRESSES!: Address[];
  let POLICY_RULES!: PolicyRulesInput[];
  let ALLOWED_POLICY_TYPES!: PolicyContractType[];
  let DELEGATE_TXS!: Readonly<{
    delegateTransfer1Tx: CreateDelegateTransferInput;
    delegateTransfer2Tx: CreateDelegateTransferInput;
  }>;
  let DELEGATE_TX_DATA!: Readonly<{
    delegateTransfer1Data: DelegateTxData;
    delegateTransfer2Data: DelegateTxData;
  }>;
  let CONFIRMATIONS!: Readonly<{
    delegateTransfer1Con: SubmitConfirmationMutation["submitConfirmation"];
    delegateTransfer2Con: SubmitConfirmationMutation["submitConfirmation"];
  }>;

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
                timePeriod: TimePeriodGql.Daily,
                approvals: 0n,
              },
              {
                valueLimit: 1000n,
                timePeriod: TimePeriodGql.Daily,
                approvals: 1n,
              },
              {
                valueLimit: 2000n,
                timePeriod: TimePeriodGql.Daily,
                approvals: 2n,
              },
            ],
          },
        ],
        allowlistPolicies: [],
        swapPolicies: [],
      },
    ];
    ALLOWED_POLICY_TYPES = ["spending"];
    DELEGATE_TXS = {
      delegateTransfer1Tx: {
        safeId: AUTH.safe.safeId,
        toAddress: DELEGATE_ADDRESSES[1]!,
        delegateAddress: DELEGATE_ADDRESSES[0]!,
        contractAddress: NATIVE_CURRENCY_ADDRESS,
        amount: 10n,
      },
      delegateTransfer2Tx: {
        safeId: AUTH.safe.safeId,
        toAddress: DELEGATE_ADDRESSES[2]!,
        delegateAddress: DELEGATE_ADDRESSES[0]!,
        contractAddress: NATIVE_CURRENCY_ADDRESS,
        amount: 2001n,
      },
    } as const satisfies Record<string, CreateDelegateTransferInput>;

    // Create a policy update transaction
    const policyResult = await createUpdatePolicyTransaction({
      safeId: AUTH.safe.safeId,
      policyRules: POLICY_RULES,
    });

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

  it("Creates transactions for delegate transfers", async () => {
    const transferResult1 = await createDelegateTransfer(
      DELEGATE_TXS.delegateTransfer1Tx,
    );

    expect(transferResult1.__typename).to.eq("DelegateTransfer");
    expect(transferResult1.transactionId).to.be.a("string");
    expect(transferResult1.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(transferResult1.createdBy.id).to.eq(AUTH.user.id);
    expect(transferResult1.transactionIndex).to.be.eq(0);
    expect(transferResult1.transfer.tokenAddress).to.eq(
      DELEGATE_TXS.delegateTransfer1Tx.contractAddress,
    );
    expect(transferResult1.delegateAddress).to.eq(
      DELEGATE_TXS.delegateTransfer1Tx.delegateAddress,
    );
    expect(transferResult1.transfer.toAddress).to.eq(
      DELEGATE_TXS.delegateTransfer1Tx.toAddress,
    );
    expect(transferResult1.transfer.amount).to.eq(
      DELEGATE_TXS.delegateTransfer1Tx.amount,
    );
    expect(transferResult1.confirmationDetails.confirmationsRequired).to.eq(0);
    expect(transferResult1.status).to.eq("ReadyToExecute");

    const transferResult2 = await createDelegateTransfer(
      DELEGATE_TXS.delegateTransfer2Tx,
    );
    expect(transferResult2.__typename).to.eq("DelegateTransfer");
    expect(transferResult2.transactionId).to.be.a("string");
    expect(transferResult2.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(transferResult2.createdBy.id).to.eq(AUTH.user.id);
    expect(transferResult2.transactionIndex).to.be.eq(1);
    expect(transferResult2.transfer.tokenAddress).to.eq(
      DELEGATE_TXS.delegateTransfer2Tx.contractAddress,
    );
    expect(transferResult2.delegateAddress).to.eq(
      DELEGATE_TXS.delegateTransfer2Tx.delegateAddress,
    );
    expect(transferResult2.transfer.toAddress).to.eq(
      DELEGATE_TXS.delegateTransfer2Tx.toAddress,
    );
    expect(transferResult2.transfer.amount).to.eq(
      DELEGATE_TXS.delegateTransfer2Tx.amount,
    );
    expect(transferResult2.confirmationDetails.confirmationsRequired).to.eq(2);
    expect(transferResult2.status).to.eq("NeedsApprovals");

    TRANSACTION_IDS = {
      delegateTransfer1Id: transferResult1.transactionId,
      delegateTransfer2Id: transferResult2.transactionId,
    };
  });

  it("Gets created delegate transfers", async () => {
    const getTransferResult1 = await getTransaction(
      TRANSACTION_IDS.delegateTransfer1Id,
    );

    if (getTransferResult1.__typename !== "DelegateTransfer") {
      throw new Error(
        `Expected DelegateTransfer but got ${getTransferResult1.__typename}`,
      );
    }

    expect(getTransferResult1.__typename).to.eq("DelegateTransfer");
    expect(getTransferResult1.transactionId).to.eq(
      TRANSACTION_IDS.delegateTransfer1Id,
    );
    expect(getTransferResult1.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(getTransferResult1.createdBy.id).to.eq(AUTH.user.id);
    expect(getTransferResult1.transactionIndex).to.be.eq(0);
    expect(getTransferResult1.delegateAddress).to.eq(
      DELEGATE_TXS.delegateTransfer1Tx.delegateAddress,
    );

    const getTransferResult2 = await getTransaction(
      TRANSACTION_IDS.delegateTransfer2Id,
    );

    if (getTransferResult2.__typename !== "DelegateTransfer") {
      throw new Error(
        `Expected DelegateTransfer but got ${getTransferResult2.__typename}`,
      );
    }

    expect(getTransferResult2.__typename).to.eq("DelegateTransfer");
    expect(getTransferResult2.transactionId).to.eq(
      TRANSACTION_IDS.delegateTransfer2Id,
    );
    expect(getTransferResult2.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(getTransferResult2.createdBy.id).to.eq(AUTH.user.id);
    expect(getTransferResult2.transactionIndex).to.be.eq(1);
    expect(getTransferResult2.delegateAddress).to.eq(
      DELEGATE_TXS.delegateTransfer2Tx.delegateAddress,
    );

    DELEGATE_TX_DATA = {
      delegateTransfer1Data: {
        safe: getTransferResult1.safe.safeAddress,
        delegate: getTransferResult1.delegateAddress,
        groupId: getTransferResult1.recommendedPolicy.groupId,
        to: getTransferResult1.txData.to,
        value: getTransferResult1.txData.value.toString(),
        data: getTransferResult1.txData.data,
        operation: getTransferResult1.txData.operation,
        transactionIndex: getTransferResult1.transactionIndex.toString(),
      },
      delegateTransfer2Data: {
        safe: getTransferResult2.safe.safeAddress,
        delegate: getTransferResult2.delegateAddress,
        groupId: getTransferResult2.recommendedPolicy.groupId,
        to: getTransferResult2.txData.to,
        value: getTransferResult2.txData.value.toString(),
        data: getTransferResult2.txData.data,
        operation: getTransferResult2.txData.operation,
        transactionIndex: getTransferResult2.transactionIndex.toString(),
      },
    };
  });

  it("Rejects signature from non owner and delegate", async () => {
    const signer = Wallet.createRandom();
    const delegateSig = await signDelegateTx({
      chainId: CONTEXT.chainId,
      signer: signer,
      delegateTx: DELEGATE_TX_DATA.delegateTransfer1Data,
    });
    const signerAddress = Address.ofStringOrThrow(signer.address);
    const confirmation = await submitConfirmation({
      transactionId: TRANSACTION_IDS.delegateTransfer1Id,
      signerAddress: signerAddress,
      signature: delegateSig,
    });
    expect(confirmation.data ?? undefined).to.be.undefined;
    if (isNullish(confirmation.errors)) {
      throw new Error("Expected an error to occur!");
    }
    expect(confirmation.errors[0]?.message).to.match(/Unexpected error/);
  });

  it("Submits delegate and owner signatures successfully", async () => {
    // Sign and submit delegate signature for first transfer
    const delegateSigner = DELEGATES[0]!;
    const delegateAddress = Address.ofStringOrThrow(delegateSigner.address);
    const delegateSig = await signDelegateTx({
      chainId: CONTEXT.chainId,
      signer: delegateSigner,
      delegateTx: DELEGATE_TX_DATA.delegateTransfer1Data,
    });
    const confirmationResult1 = await submitConfirmation({
      transactionId: TRANSACTION_IDS.delegateTransfer1Id,
      signerAddress: delegateAddress,
      signature: delegateSig,
    });
    if (isNullish(confirmationResult1.data?.submitConfirmation)) {
      throw new Error(
        `Submit confirmation was unsuccessful!: ${JSON.stringify(
          confirmationResult1,
        )}`,
      );
    }

    const confirmation1 = confirmationResult1.data.submitConfirmation;
    expect(confirmation1.transactionId).to.eq(
      TRANSACTION_IDS.delegateTransfer1Id,
    );
    expect(
      confirmation1.confirmationDetails.confirmations[0]?.wallet.address,
    ).to.eq(delegateAddress);
    expect(confirmation1.confirmationDetails.confirmations[0]?.signature).to.eq(
      delegateSig,
    );
    expect(
      confirmation1.confirmationDetails.confirmations[0]?.signerClassification,
    ).to.eq("Delegate");

    // Sign and submit owner signatures for second transfer
    const ownerSigner1 = CONTEXT.owners[0]!;
    const ownerAddress1 = Address.ofStringOrThrow(ownerSigner1.address);
    const ownerSig1 = await signDelegateTx({
      chainId: CONTEXT.chainId,
      signer: ownerSigner1,
      delegateTx: DELEGATE_TX_DATA.delegateTransfer2Data,
    });
    const confirmationResult2 = await submitConfirmation({
      transactionId: TRANSACTION_IDS.delegateTransfer2Id,
      signerAddress: ownerAddress1,
      signature: ownerSig1,
    });
    if (isNullish(confirmationResult2.data?.submitConfirmation)) {
      throw new Error(
        `Submit confirmation was unsuccessful!: ${JSON.stringify(
          confirmationResult2,
        )}`,
      );
    }

    const confirmation2 = confirmationResult2.data.submitConfirmation;
    expect(confirmation2.transactionId).to.eq(
      TRANSACTION_IDS.delegateTransfer2Id,
    );
    expect(
      confirmation2.confirmationDetails.confirmations[0]?.wallet.address,
    ).to.eq(ownerAddress1);
    expect(confirmation2.confirmationDetails.confirmations[0]?.signature).to.eq(
      ownerSig1,
    );
    expect(
      confirmation2.confirmationDetails.confirmations[0]?.signerClassification,
    ).to.eq("Owner");

    const ownerSigner2 = CONTEXT.owners[1]!;
    const ownerAddress2 = Address.ofStringOrThrow(ownerSigner2.address);
    const ownerSig2 = await signDelegateTx({
      chainId: CONTEXT.chainId,
      signer: ownerSigner2,
      delegateTx: DELEGATE_TX_DATA.delegateTransfer2Data,
    });
    const confirmationResult3 = await submitConfirmation({
      transactionId: TRANSACTION_IDS.delegateTransfer2Id,
      signerAddress: ownerAddress2,
      signature: ownerSig2,
    });
    if (isNullish(confirmationResult3.data?.submitConfirmation)) {
      throw new Error(
        `Submit confirmation was unsuccessful!: ${JSON.stringify(
          confirmationResult3,
        )}`,
      );
    }

    const confirmation3 = confirmationResult3.data.submitConfirmation;
    expect(confirmation3.transactionId).to.eq(
      TRANSACTION_IDS.delegateTransfer2Id,
    );
    expect(
      confirmation3.confirmationDetails.confirmations[1]?.wallet.address,
    ).to.eq(ownerAddress2);
    expect(confirmation3.confirmationDetails.confirmations[1]?.signature).to.eq(
      ownerSig2,
    );
    expect(
      confirmation3.confirmationDetails.confirmations[1]?.signerClassification,
    ).to.eq("Owner");

    CONFIRMATIONS = {
      delegateTransfer1Con: confirmation1,
      delegateTransfer2Con: confirmation3,
    };
  });

  it("Owner executes first transfer on behalf of delegate with 0 approvals", async () => {
    const executor = CONTEXT.owners[0]!;
    const sig =
      CONFIRMATIONS.delegateTransfer1Con.confirmationDetails.confirmations[0]!
        .signature;
    await expect(
      prepareProofsAndExecuteDelegateTx({
        chainId: CONTEXT.chainId,
        executor: executor,
        delegateTx: DELEGATE_TX_DATA.delegateTransfer1Data,
        delegateSignature: sig,
        allowedPolicyTypes: ALLOWED_POLICY_TYPES,
      }),
    ).to.emit(CONTEXT.contracts.policyManager, "DelegateTxExecutionSuccess");
  });

  it("Delegate executes second transfer with 2 approvals", async () => {
    const executor = DELEGATES[0]!;
    const sigs =
      CONFIRMATIONS.delegateTransfer2Con.confirmationDetails.confirmations.map(
        (con) => ({
          signer: con.wallet.address,
          data: con.signature,
        }),
      );
    await expect(
      prepareProofsAndExecuteDelegateTx({
        chainId: CONTEXT.chainId,
        executor: executor,
        delegateTx: DELEGATE_TX_DATA.delegateTransfer2Data,
        ownerSignatures: sigs,
        allowedPolicyTypes: ALLOWED_POLICY_TYPES,
      }),
    ).to.emit(CONTEXT.contracts.policyManager, "DelegateTxExecutionSuccess");
  });

  it("Queries execution details of delegate transfers", async () => {
    const getTransferResult1 = await getTransaction(
      TRANSACTION_IDS.delegateTransfer1Id,
    );

    if (getTransferResult1.__typename !== "DelegateTransfer") {
      throw new Error(
        `Expected DelegateTransfer but got ${getTransferResult1.__typename}`,
      );
    }

    expect(getTransferResult1.__typename).to.eq("DelegateTransfer");
    expect(getTransferResult1.transactionId).to.eq(
      TRANSACTION_IDS.delegateTransfer1Id,
    );
    expect(getTransferResult1.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(getTransferResult1.createdBy.id).to.eq(AUTH.user.id);
    expect(getTransferResult1.transactionIndex).to.be.eq(0);
    expect(getTransferResult1.delegateAddress).to.eq(
      DELEGATE_TXS.delegateTransfer1Tx.delegateAddress,
    );

    if (isNullish(getTransferResult1.executionDetails)) {
      throw new Error("Expected execution details");
    }

    expect(getTransferResult1.status).to.equal("Executed");
    expect(getTransferResult1.executionDetails.executedAt).to.be.a("string");
    expect(getTransferResult1.executionDetails.transactionHash).to.be.a(
      "string",
    );

    const getTransferResult2 = await getTransaction(
      TRANSACTION_IDS.delegateTransfer2Id,
    );

    if (getTransferResult2.__typename !== "DelegateTransfer") {
      throw new Error(
        `Expected DelegateTransfer but got ${getTransferResult2.__typename}`,
      );
    }

    expect(getTransferResult2.__typename).to.eq("DelegateTransfer");
    expect(getTransferResult2.transactionId).to.eq(
      TRANSACTION_IDS.delegateTransfer2Id,
    );
    expect(getTransferResult2.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(getTransferResult2.createdBy.id).to.eq(AUTH.user.id);
    expect(getTransferResult2.transactionIndex).to.be.eq(1);
    expect(getTransferResult2.delegateAddress).to.eq(
      DELEGATE_TXS.delegateTransfer2Tx.delegateAddress,
    );

    if (isNullish(getTransferResult2.executionDetails)) {
      throw new Error("Expected execution details");
    }
    expect(getTransferResult2.status).to.equal("Executed");
    expect(getTransferResult2.executionDetails.executedAt).to.be.a("string");
    expect(getTransferResult2.executionDetails.transactionHash).to.be.a(
      "string",
    );
  });
});

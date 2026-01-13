import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import { TransactionType } from "../graphql/generated/graphql";
import { mockOutSubgraphClient } from "../mockSubgraphs";
import { createOwnerTransfer } from "../util/createOwnerTransfer";
import { createRejectTransaction } from "../util/createRejectTransaction";
import { createSafeOwnershipUpdateTransaction } from "../util/createSafeOwnershipUpdateTransaction";
import { TestApiAuth, setupTestAuth } from "../util/setupTestAuth";
import { TestApiContext, setupTestContext } from "../util/setupTestContext";
import { setupTestDb } from "../util/setupTestDb";
import { submitConfirmation } from "../util/submitConfirmation";
import { isNullish } from "@fountain/common/src/Undefined";
import { setConfig } from "@fountain/drizzle/src/config";
import { TransactionId } from "@fountain/drizzle/src/transaction/database/getTransactions";
import {
  createSafeTx,
  NATIVE_CURRENCY_ADDRESS,
  signTransaction,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { expect } from "chai";
import * as ethers from "ethers";
import { Sinon } from "sinon";

let CONTEXT!: TestApiContext;
let AUTH!: TestApiAuth;
let DB!: StartedPostgreSqlContainer;
let sinonStub: Sinon;

const API = buildYogaExecutor();

describe("query transactions", () => {
  let TRANSACTION_IDS!: Readonly<{
    ownerTransfers: Readonly<{
      byConfirmationCount: Readonly<{
        0: TransactionId;
        1: TransactionId;
        2: TransactionId;
      }>;
    }>;
    ownershipUpdateId: TransactionId;
    rejection: Readonly<{
      originalTx: TransactionId;
      rejectionTx: TransactionId;
    }>;
    executed: Readonly<{
      ownerTransfer: TransactionId;
    }>;
    failed: Readonly<{
      ownerTransfer: TransactionId;
    }>;
    replaced: Readonly<{
      ownerTransfer: TransactionId;
    }>;
  }>;

  before(async () => (DB = await setupTestDb()));
  after(() => {
    DB.stop();
    sinonStub.restore();
  });
  before(async () => {
    CONTEXT = await setupTestContext({ ownersCount: 3, threshold: 2 });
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

    const toAddress = AUTH.wallets[0]!.data!.createWallet.address;

    // Create owner transfer without confirmation
    const ownerTransferNoConfirmations = await createOwnerTransfer({
      safeId: AUTH.safe.safeId,
      toAddress,
      contractAddress: NATIVE_CURRENCY_ADDRESS,
      amount: 25n,
      nonce: (await CONTEXT.typedSafe.safe.getNonce()) + 2,
    });

    // Create owner transfer that would be replaced
    const replacedOwnerTransfer = await createOwnerTransfer({
      safeId: AUTH.safe.safeId,
      toAddress,
      contractAddress: NATIVE_CURRENCY_ADDRESS,
      amount: 25n,
      nonce: await CONTEXT.typedSafe.safe.getNonce(),
    });
    // sign transaction so that it can be replaced
    const replacedTransferOneConfirmationTx =
      await CONTEXT.typedSafe.safe.createTransaction({
        transactions: [
          {
            to: replacedOwnerTransfer.txData.to,
            value: replacedOwnerTransfer.txData.value.toString(),
            data: replacedOwnerTransfer.txData.data,
            operation: replacedOwnerTransfer.txData.operation,
          },
        ],
        options: {
          nonce: replacedOwnerTransfer.nonce,
        },
      });
    const replacedSignatures = (
      await signTransaction(
        CONTEXT.typedSafe,
        replacedTransferOneConfirmationTx,
        ethers,
        [CONTEXT.owners[0]],
      )
    ).signatures;
    for (const [signerAddress, signature] of replacedSignatures) {
      const receipt = await submitConfirmation({
        transactionId: replacedOwnerTransfer.transactionId,
        signerAddress: Address.ofStringOrThrow(signerAddress),
        signature: signature.data,
      });
      if (isNullish(receipt.data)) {
        throw new Error("Submit confirmation was unsuccessful!:");
      }
    }

    // Create and confirm transaction for owner transfer
    const ownerTransferOneConfirmation = await createOwnerTransfer({
      safeId: AUTH.safe.safeId,
      toAddress,
      contractAddress: NATIVE_CURRENCY_ADDRESS,
      amount: 10n,
      nonce: (await CONTEXT.typedSafe.safe.getNonce()) + 2,
    });
    const ownerTransferOneConfirmationTx =
      await CONTEXT.typedSafe.safe.createTransaction({
        transactions: [
          {
            to: ownerTransferOneConfirmation.txData.to,
            value: ownerTransferOneConfirmation.txData.value.toString(),
            data: ownerTransferOneConfirmation.txData.data,
            operation: ownerTransferOneConfirmation.txData.operation,
          },
        ],
        options: {
          nonce: ownerTransferOneConfirmation.nonce,
        },
      });
    let signatures = (
      await signTransaction(
        CONTEXT.typedSafe,
        ownerTransferOneConfirmationTx,
        ethers,
        [CONTEXT.owners[0]],
      )
    ).signatures;
    for (const [signerAddress, signature] of signatures) {
      const receipt = await submitConfirmation({
        transactionId: ownerTransferOneConfirmation.transactionId,
        signerAddress: Address.ofStringOrThrow(signerAddress),
        signature: signature.data,
      });
      if (isNullish(receipt.data)) {
        throw new Error("Submit confirmation was unsuccessful!:");
      }
    }

    // Create and confirm (twice) transaction for owner transfer
    const ownerTransferTwoConfirmations = await createOwnerTransfer({
      safeId: AUTH.safe.safeId,
      toAddress,
      contractAddress: Address.ofStringOrThrow(NATIVE_CURRENCY_ADDRESS),
      amount: 50n,
      nonce: (await CONTEXT.typedSafe.safe.getNonce()) + 1,
    });
    const ownerTransferTwoConfirmationsTx =
      await CONTEXT.typedSafe.safe.createTransaction({
        transactions: [
          {
            to: ownerTransferTwoConfirmations.txData.to,
            value: ownerTransferTwoConfirmations.txData.value.toString(),
            data: ownerTransferTwoConfirmations.txData.data,
            operation: ownerTransferTwoConfirmations.txData.operation,
          },
        ],
        options: {
          nonce: ownerTransferTwoConfirmations.nonce,
        },
      });
    signatures = (
      await signTransaction(
        CONTEXT.typedSafe,
        ownerTransferTwoConfirmationsTx,
        ethers,
        CONTEXT.owners.slice(0, 2),
      )
    ).signatures;
    for (const [signerAddress, signature] of signatures) {
      const receipt = await submitConfirmation({
        transactionId: ownerTransferTwoConfirmations.transactionId,
        signerAddress: Address.ofStringOrThrow(signerAddress),
        signature: signature.data,
      });
      if (isNullish(receipt.data)) {
        throw new Error("Submit confirmation was unsuccessful!:");
      }
    }

    // Create confirm (twice), and execute transaction for owner transfer
    const executedOwnerTransfer = await createOwnerTransfer({
      safeId: AUTH.safe.safeId,
      toAddress,
      contractAddress: Address.ofStringOrThrow(NATIVE_CURRENCY_ADDRESS),
      amount: 1n,
      nonce: 0,
    });

    const executedOwnerTransferTx = await createSafeTx(
      CONTEXT.chainId,
      CONTEXT.typedSafe.address,
      {
        to: executedOwnerTransfer.txData.to,
        value: executedOwnerTransfer.txData.value.toString(),
        data: executedOwnerTransfer.txData.data,
        operation: executedOwnerTransfer.txData.operation,
        nonce: executedOwnerTransfer.nonce,
      },
    );
    const executedOwnerTransferSafeTx = await signTransaction(
      CONTEXT.typedSafe,
      executedOwnerTransferTx.safeTx,
      ethers,
      CONTEXT.owners.slice(0, 2),
    );
    for (const [
      signerAddress,
      signature,
    ] of executedOwnerTransferSafeTx.signatures) {
      const receipt = await submitConfirmation({
        transactionId: executedOwnerTransfer.transactionId,
        signerAddress: Address.ofStringOrThrow(signerAddress),
        signature: signature.data,
      });
      if (isNullish(receipt.data)) {
        throw new Error("Submit confirmation was unsuccessful!:");
      }
    }
    let txResult = await CONTEXT.typedSafe.safe.executeTransaction(
      executedOwnerTransferSafeTx,
      {
        gasLimit: 1_000_000,
      },
    );
    let receipt = await txResult.transactionResponse?.wait();
    if (receipt === undefined) {
      throw new Error("Could not execute owner transfer");
    }

    // Create owner transfer that would fail due to insufficient funds
    const failedOwnerTransfer = await createOwnerTransfer({
      safeId: AUTH.safe.safeId,
      toAddress,
      contractAddress: Address.ofStringOrThrow(NATIVE_CURRENCY_ADDRESS),
      amount: 1n,
      nonce: (await CONTEXT.typedSafe.safe.getNonce()) + 2,
    });
    const failedOwnerTransferTx = await createSafeTx(
      CONTEXT.chainId,
      CONTEXT.typedSafe.address,
      {
        to: failedOwnerTransfer.txData.to,
        value: failedOwnerTransfer.txData.value.toString(),
        data: failedOwnerTransfer.txData.data,
        operation: failedOwnerTransfer.txData.operation,
        nonce: failedOwnerTransfer.nonce,
      },
    );
    const failedOwnerTransferSafeTx = await signTransaction(
      CONTEXT.typedSafe,
      failedOwnerTransferTx.safeTx,
      ethers,
      CONTEXT.owners.slice(0, 2),
    );
    for (const [
      signerAddress,
      signature,
    ] of failedOwnerTransferSafeTx.signatures) {
      const receipt = await submitConfirmation({
        transactionId: failedOwnerTransfer.transactionId,
        signerAddress: Address.ofStringOrThrow(signerAddress),
        signature: signature.data,
      });
      if (isNullish(receipt.data)) {
        throw new Error("Submit confirmation was unsuccessful!:");
      }
    }
    try {
      txResult = await CONTEXT.typedSafe.safe.executeTransaction(
        failedOwnerTransferSafeTx,
      );
      receipt = await txResult.transactionResponse?.wait();
    } catch {
      // Do nothing... we want this transaction to revert.
    }

    // Create and confirm a transaction for updating safe ownership
    const ownershipResult = await createSafeOwnershipUpdateTransaction({
      safeId: AUTH.safe.safeId,
      newThreshold: 1,
      nonce: 5,
    });
    const ownershipTx = await createSafeTx(
      CONTEXT.chainId,
      CONTEXT.typedSafe.address,
      {
        to: ownershipResult.txData.to,
        value: ownershipResult.txData.value.toString(),
        data: ownershipResult.txData.data,
        operation: ownershipResult.txData.operation,
        nonce: ownershipResult.nonce,
      },
    );
    signatures = (
      await signTransaction(
        CONTEXT.typedSafe,
        ownershipTx.safeTx,
        ethers,
        CONTEXT.owners.slice(0, 2),
      )
    ).signatures;
    for (const [signerAddress, signature] of signatures) {
      const receipt = await submitConfirmation({
        transactionId: ownershipResult.transactionId,
        signerAddress: Address.ofStringOrThrow(signerAddress),
        signature: signature.data,
      });
      if (isNullish(receipt.data)) {
        throw new Error("Submit confirmation was unsuccessful!:");
      }
    }

    // Create and confirm a reject transaction
    const ownerTransferToReject = await createOwnerTransfer({
      safeId: AUTH.safe.safeId,
      toAddress,
      contractAddress: Address.ofStringOrThrow(NATIVE_CURRENCY_ADDRESS),
      amount: 25n,
    });
    const rejectTx = await createRejectTransaction(
      ownerTransferToReject.transactionId,
    );
    const reject = await createSafeTx(
      CONTEXT.chainId,
      CONTEXT.typedSafe.address,
      {
        to: rejectTx.txData.to,
        value: rejectTx.txData.value.toString(),
        data: rejectTx.txData.data,
        operation: rejectTx.txData.operation,
        nonce: rejectTx.nonce,
      },
    );
    signatures = (
      await signTransaction(CONTEXT.typedSafe, reject.safeTx, ethers, [
        CONTEXT.owners[0],
      ])
    ).signatures;
    for (const [signerAddress, signature] of signatures) {
      const receipt = await submitConfirmation({
        transactionId: rejectTx.transactionId,
        signerAddress: Address.ofStringOrThrow(signerAddress),
        signature: signature.data,
      });
      if (isNullish(receipt.data)) {
        throw new Error("Submit confirmation was unsuccessful!:");
      }
    }

    TRANSACTION_IDS = {
      ownerTransfers: {
        byConfirmationCount: {
          0: ownerTransferNoConfirmations.transactionId,
          1: ownerTransferOneConfirmation.transactionId,
          2: ownerTransferTwoConfirmations.transactionId,
        },
      },
      ownershipUpdateId: ownershipResult.transactionId,
      rejection: {
        originalTx: ownerTransferToReject.transactionId,
        rejectionTx: rejectTx.transactionId,
      },
      executed: {
        ownerTransfer: executedOwnerTransfer.transactionId,
      },
      failed: {
        ownerTransfer: failedOwnerTransfer.transactionId,
      },
      replaced: {
        ownerTransfer: replacedOwnerTransfer.transactionId,
      },
    };
  });

  it("fetches all transactions when `transactionTypes` is unset", async () => {
    ////// Act
    const queryResult = await API({
      document: TRANSACTIONS_QUERY,
      variables: {
        input: {
          organizationId: AUTH.org.id,
          safeId: AUTH.safe.safeId,
        },
      },
    });

    ////// Assert
    assertSingleValue(queryResult);
    if (isNullish(queryResult.data)) {
      throw new Error(
        `Query transactions was unsuccessful!: ${JSON.stringify(queryResult)}`,
      );
    }
    const expected = [
      {
        transactionId: TRANSACTION_IDS.ownerTransfers.byConfirmationCount[0],
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.replaced.ownerTransfer,
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.ownerTransfers.byConfirmationCount[1],
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.ownerTransfers.byConfirmationCount[2],
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.executed.ownerTransfer,
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.failed.ownerTransfer,
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.ownershipUpdateId,
        __typename: TransactionType.SafeOwnershipUpdateTransaction,
      },
      {
        transactionId: TRANSACTION_IDS.rejection.originalTx,
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.rejection.rejectionTx,
        __typename: TransactionType.RejectTransaction,
      },
    ];
    expect(queryResult.data.transactions).to.have.length(expected.length);
    expect(queryResult.data.transactions).to.have.deep.members(expected);
  });

  it("errors when specifying an empty `transactionTypes` array", async () => {
    ////// Act
    const queryResult = await API({
      document: TRANSACTIONS_QUERY,
      variables: {
        input: {
          organizationId: AUTH.org.id,
          safeId: AUTH.safe.safeId,
          transactionTypes: [],
        },
      },
    });
    ////// Assert
    assertSingleValue(queryResult);
    expect(queryResult.data ?? undefined).to.be.undefined;
    if (isNullish(queryResult.errors)) {
      throw new Error("Expected an error to occur!");
    }
    expect(queryResult.errors[0]?.message).to.match(/Unexpected error/);
  });

  it("filters for one transaction type", async () => {
    ////// Act
    const queryResult = await API({
      document: TRANSACTIONS_QUERY,
      variables: {
        input: {
          organizationId: AUTH.org.id,
          safeId: AUTH.safe.safeId,
          transactionTypes: [TransactionType.OwnerTransfer],
        },
      },
    });
    ////// Assert
    assertSingleValue(queryResult);
    if (isNullish(queryResult.data)) {
      throw new Error(
        `Query transactions was unsuccessful!: ${JSON.stringify(queryResult)}`,
      );
    }
    const expected = [
      {
        transactionId: TRANSACTION_IDS.ownerTransfers.byConfirmationCount[0],
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.replaced.ownerTransfer,
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.ownerTransfers.byConfirmationCount[1],
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.ownerTransfers.byConfirmationCount[2],
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.executed.ownerTransfer,
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.failed.ownerTransfer,
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.rejection.originalTx,
        __typename: TransactionType.OwnerTransfer,
      },
    ];
    expect(queryResult.data.transactions).to.have.length(expected.length);
    expect(queryResult.data.transactions).to.have.deep.members(expected);
  });

  it("filters for more than one transaction type", async () => {
    ////// Act
    const queryResult = await API({
      document: TRANSACTIONS_QUERY,
      variables: {
        input: {
          organizationId: AUTH.org.id,
          safeId: AUTH.safe.safeId,
          transactionTypes: [
            TransactionType.RejectTransaction,
            TransactionType.SafeOwnershipUpdateTransaction,
          ],
        },
      },
    });
    assertSingleValue(queryResult);
    if (isNullish(queryResult.data)) {
      throw new Error(
        `Query transactions was unsuccessful!: ${JSON.stringify(queryResult)}`,
      );
    }
    expect(queryResult.data.transactions).to.deep.equals([
      {
        transactionId: TRANSACTION_IDS.ownershipUpdateId,
        __typename: TransactionType.SafeOwnershipUpdateTransaction,
      },
      {
        transactionId: TRANSACTION_IDS.rejection.rejectionTx,
        __typename: TransactionType.RejectTransaction,
      },
    ]);
  });

  it("filters for number of collected confirmations", async () => {
    ////// Act
    const queryResult = await API({
      document: TRANSACTIONS_QUERY,
      variables: {
        input: {
          organizationId: AUTH.org.id,
          safeId: AUTH.safe.safeId,
          minimumConfirmationsCollected: 1,
        },
      },
    });
    assertSingleValue(queryResult);
    if (isNullish(queryResult.data)) {
      throw new Error(
        `Query transactions was unsuccessful!: ${JSON.stringify(queryResult)}`,
      );
    }

    const expected = [
      {
        transactionId: TRANSACTION_IDS.ownerTransfers.byConfirmationCount[1],
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.ownerTransfers.byConfirmationCount[2],
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.replaced.ownerTransfer,
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.executed.ownerTransfer,
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.failed.ownerTransfer,
        __typename: TransactionType.OwnerTransfer,
      },
      {
        transactionId: TRANSACTION_IDS.ownershipUpdateId,
        __typename: TransactionType.SafeOwnershipUpdateTransaction,
      },
      {
        transactionId: TRANSACTION_IDS.rejection.rejectionTx,
        __typename: TransactionType.RejectTransaction,
      },
    ];
    expect(queryResult.data.transactions).to.have.length(expected.length);
    expect(queryResult.data.transactions).to.have.deep.members(expected);
  });

  describe("owner transaction approvalStatus", () => {
    it("Classifies 'NeedsApprovals', where owner can approve", async () => {
      ////// Act
      setConfig("auth.impersonate.email", AUTH.user.email);
      const queryResult = await API({
        document: TRANSACTION_QUERY,
        variables: {
          transactionId: TRANSACTION_IDS.ownerTransfers.byConfirmationCount[0],
        },
      });
      assertSingleValue(queryResult);

      const tx = queryResult.data?.transaction;
      if (isNullish(tx)) throw new Error("No transaction!");

      ////// Assert
      expect(tx.status).to.equal("NeedsApprovals");
      // Note: The caller is a safe owner, and should be able to provide an
      // approval with any of their wallets.
      expect(tx.confirmationDetails.callerOwners ?? []).to.have.length(3);
    });

    it("Classifies 'NeedsApprovals', where owner can approve after one approval", async () => {
      ////// Act
      setConfig("auth.impersonate.email", AUTH.user.email);
      const queryResult = await API({
        document: TRANSACTION_QUERY,
        variables: {
          transactionId: TRANSACTION_IDS.ownerTransfers.byConfirmationCount[1],
        },
      });
      assertSingleValue(queryResult);

      const tx = queryResult.data?.transaction;
      if (isNullish(tx)) throw new Error("No transaction!");

      ////// Assert
      expect(tx.status).to.equal("NeedsApprovals");
      // The caller has signed this transaction, but another owner needs to
      // approve it. The caller has other wallets which can be used here.
      expect(tx.confirmationDetails.callerOwners ?? []).to.have.length(2);
    });

    it("Classifies 'ReadyToExecute'", async () => {
      ////// Act
      setConfig("auth.impersonate.email", AUTH.user.email);
      const queryResult = await API({
        document: TRANSACTION_QUERY,
        variables: {
          transactionId: TRANSACTION_IDS.ownerTransfers.byConfirmationCount[2],
        },
      });
      assertSingleValue(queryResult);

      const tx = queryResult.data?.transaction;
      if (isNullish(tx)) throw new Error("No transaction!");

      ////// Assert
      expect(tx.status).to.equal("ReadyToExecute");
    });

    it("Classifies 'ReadyToExecuteLater'", async () => {
      ////// Act
      setConfig("auth.impersonate.email", AUTH.user.email);
      const queryResult = await API({
        document: TRANSACTION_QUERY,
        variables: {
          transactionId: TRANSACTION_IDS.ownershipUpdateId,
        },
      });
      assertSingleValue(queryResult);

      const tx = queryResult.data?.transaction;
      if (isNullish(tx)) throw new Error("No transaction!");

      ////// Assert
      expect(tx.status).to.equal("ReadyToExecuteLater");
    });

    it("Classifies 'Executed'", async () => {
      ////// Act
      setConfig("auth.impersonate.email", AUTH.user.email);
      const queryResult = await API({
        document: TRANSACTION_QUERY,
        variables: {
          transactionId: TRANSACTION_IDS.executed.ownerTransfer,
        },
      });
      assertSingleValue(queryResult);

      const tx = queryResult.data?.transaction;
      if (isNullish(tx)) throw new Error("No transaction!");

      ////// Assert
      expect(tx.status).to.equal("Executed");
    });

    it("Classifies 'Failed'", async () => {
      ////// Act
      setConfig("auth.impersonate.email", AUTH.user.email);
      const queryResult = await API({
        document: TRANSACTION_QUERY,
        variables: {
          transactionId: TRANSACTION_IDS.replaced.ownerTransfer,
        },
      });
      assertSingleValue(queryResult);

      const tx = queryResult.data?.transaction;
      if (isNullish(tx)) throw new Error("No transaction!");

      ////// Assert
      expect(tx.status).to.equal("Replaced");
    });

    it("Classifies 'Replaced'", async () => {
      ////// Act
      setConfig("auth.impersonate.email", AUTH.user.email);
      const queryResult = await API({
        document: TRANSACTION_QUERY,
        variables: {
          transactionId: TRANSACTION_IDS.replaced.ownerTransfer,
        },
      });
      assertSingleValue(queryResult);

      const tx = queryResult.data?.transaction;
      if (isNullish(tx)) throw new Error("No transaction!");

      ////// Assert
      expect(tx.status).to.equal("Replaced");
    });
  });

  describe("delegate transaction approvalStatus", () => {
    it("Classifies 'NeedsApprovals' for delegate transaction", async () => {
      ////// Act
      setConfig("auth.impersonate.email", AUTH.delegate.email);
      const queryResult = await API({
        document: TRANSACTION_QUERY,
        variables: {
          transactionId: TRANSACTION_IDS.ownerTransfers.byConfirmationCount[0],
        },
      });
      assertSingleValue(queryResult);

      const tx = queryResult.data?.transaction;
      if (isNullish(tx)) throw new Error("No transaction!");

      ////// Assert
      expect(tx.status).to.equal("NeedsApprovals");
      // The delegate should not be able to provide an owner signature.
      expect(tx.confirmationDetails.callerOwners ?? []).to.be.empty;
    });
  });
});

const TRANSACTION_QUERY = graphql(`
  query Transaction_transactions_test_ts($transactionId: TransactionId!) {
    transaction(transactionId: $transactionId) {
      __typename
      ... on OwnerTransaction {
        status
        confirmationDetails {
          confirmationsRequired
          otherRemainingOwners
          callerOwners
        }
      }

      ... on DelegateTransaction {
        status
        confirmationDetails {
          confirmationsRequired
          otherRemainingOwners
          callerOwners
        }
      }
    }
  }
`);

const TRANSACTIONS_QUERY = graphql(`
  query Transactions_transactions_test_ts($input: TransactionsInput!) {
    transactions(input: $input) {
      __typename
      ... on OwnerTransaction {
        transactionId
      }
      ... on DelegateTransaction {
        transactionId
      }
    }
  }
`);

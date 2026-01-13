import { buildWallet } from "../../src/wallet/tests/buildWallet";
import {
  CreateOwnerTransferInput,
  SubmitConfirmationMutation,
} from "../graphql/generated/graphql";
import { mockOutSubgraphClient } from "../mockSubgraphs";
import { createOwnerTransfer } from "../util/createOwnerTransfer";
import { getTransaction } from "../util/getTransaction";
import { TestApiAuth, setupTestAuth } from "../util/setupTestAuth";
import { TestApiContext, setupTestContext } from "../util/setupTestContext";
import { setupTestDb } from "../util/setupTestDb";
import { submitConfirmation } from "../util/submitConfirmation";
import { isNullish } from "@fountain/common/src/Undefined";
import { TransactionId } from "@fountain/drizzle/src/transaction/database/getTransactions";
import { suggestNextOwnerNonce } from "@fountain/drizzle/src/transaction/util/suggestNextOwnerNonce";
import {
  EthSafeSignature,
  NATIVE_CURRENCY_ADDRESS,
  NO_SAFE_AT_ADDRESS,
  SafeCache,
  SafeTxData,
  createSafeTx,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { randomAddress } from "@fountain/solidity";
import { StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { expect } from "chai";
import { Sinon } from "sinon";

let CONTEXT!: TestApiContext;
let AUTH!: TestApiAuth;
let DB!: StartedPostgreSqlContainer;
let sinonStub: Sinon;

describe("createOwnerTransfer", () => {
  let TRANSACTION_IDS!: Readonly<{
    ownerNativeTransfer: TransactionId;
    ownerTokenTransfer: TransactionId;
  }>;
  let OWNER_TRANSFERS!: Readonly<{
    ownerNativeTransfer: CreateOwnerTransferInput;
    ownerTokenTransfer: CreateOwnerTransferInput;
  }>;
  let SAFE_TX_DATA!: Readonly<{
    ownerNativeTransfer: SafeTxData;
    ownerTokenTransfer: SafeTxData;
  }>;
  let CONFIRMATIONS!: Readonly<{
    ownerNativeTransfer: SubmitConfirmationMutation["submitConfirmation"];
    ownerTokenTransfer: SubmitConfirmationMutation["submitConfirmation"];
  }>;
  let TO_ADDRESS!: Address;

  before(async () => (DB = await setupTestDb()));
  after(() => {
    DB.stop();
    sinonStub.restore();
  });
  before(async () => {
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
    TO_ADDRESS = Address.ofStringOrThrow(randomAddress());
    await buildWallet({
      name: "Destination Wallet Test",
      address: TO_ADDRESS,
      contactId: AUTH.contact.id,
      organizationId: AUTH.org.id,
      chainIds: [CONTEXT.chainId],
    });
    OWNER_TRANSFERS = {
      ownerNativeTransfer: {
        safeId: AUTH.safe.safeId,
        toAddress: TO_ADDRESS,
        contractAddress: NATIVE_CURRENCY_ADDRESS,
        amount: 10n,
      },
      ownerTokenTransfer: {
        safeId: AUTH.safe.safeId,
        toAddress: TO_ADDRESS,
        contractAddress: Address.ofStringOrThrow(
          await CONTEXT.testToken.getAddress(),
        ),
        amount: 100n,
        nonce: 1,
      },
    };
  });

  it("Creates owner native and token transfers", async () => {
    // Create owner native transfer
    const ownerNativeTransferResult = await createOwnerTransfer(
      OWNER_TRANSFERS.ownerNativeTransfer,
    );

    expect(ownerNativeTransferResult.__typename).to.eq("OwnerTransfer");
    expect(ownerNativeTransferResult.transactionId).to.be.a("string");
    expect(ownerNativeTransferResult.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(ownerNativeTransferResult.nonce).to.be.eq(0);
    expect(ownerNativeTransferResult.createdBy.id).to.eq(AUTH.user.id);
    expect(ownerNativeTransferResult.transfer.tokenAddress).to.eq(
      OWNER_TRANSFERS.ownerNativeTransfer.contractAddress,
    );
    expect(ownerNativeTransferResult.transfer.toAddress).to.eq(
      OWNER_TRANSFERS.ownerNativeTransfer.toAddress,
    );
    expect(ownerNativeTransferResult.transfer.amount).to.eq(
      OWNER_TRANSFERS.ownerNativeTransfer.amount,
    );
    expect(
      ownerNativeTransferResult.confirmationDetails.confirmationsRequired,
    ).to.eq(1);
    expect(ownerNativeTransferResult.status).to.eq("NeedsApprovals");

    // Create owner token transfer
    const ownerTokenTransferResult = await createOwnerTransfer(
      OWNER_TRANSFERS.ownerTokenTransfer,
    );

    expect(ownerTokenTransferResult.__typename).to.eq("OwnerTransfer");
    expect(ownerTokenTransferResult.transactionId).to.be.a("string");
    expect(ownerTokenTransferResult.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(ownerTokenTransferResult.nonce).to.be.eq(1);
    expect(ownerTokenTransferResult.createdBy.id).to.eq(AUTH.user.id);
    expect(ownerTokenTransferResult.transfer.tokenAddress).to.eq(
      OWNER_TRANSFERS.ownerTokenTransfer.contractAddress,
    );
    expect(ownerTokenTransferResult.transfer.toAddress).to.eq(
      OWNER_TRANSFERS.ownerTokenTransfer.toAddress,
    );
    expect(ownerTokenTransferResult.transfer.amount).to.eq(
      OWNER_TRANSFERS.ownerTokenTransfer.amount,
    );
    expect(
      ownerTokenTransferResult.confirmationDetails.confirmationsRequired,
    ).to.eq(1);
    expect(ownerTokenTransferResult.status).to.eq("NeedsApprovals");

    TRANSACTION_IDS = {
      ownerNativeTransfer: ownerNativeTransferResult.transactionId,
      ownerTokenTransfer: ownerTokenTransferResult.transactionId,
    };
  });

  it("Gets created owner transfers", async () => {
    // Get owner native transfer
    const nativeTransferData = await getTransaction(
      TRANSACTION_IDS.ownerNativeTransfer,
    );

    if (nativeTransferData.__typename !== "OwnerTransfer") {
      throw new Error(
        `Expected OwnerTransfer but got ${nativeTransferData.__typename}`,
      );
    }

    expect(nativeTransferData.__typename).to.eq("OwnerTransfer");
    expect(nativeTransferData.transactionId).to.eq(
      TRANSACTION_IDS.ownerNativeTransfer,
    );
    expect(nativeTransferData.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(nativeTransferData.createdBy.id).to.eq(AUTH.user.id);
    expect(nativeTransferData.nonce).to.be.eq(0);

    const nativeTx = await createSafeTx(
      CONTEXT.chainId,
      CONTEXT.typedSafe.address,
      {
        to: nativeTransferData.txData.to,
        value: nativeTransferData.txData.value.toString(),
        data: nativeTransferData.txData.data,
        operation: nativeTransferData.txData.operation,
        nonce: nativeTransferData.nonce,
      },
    );

    // Get owner token transfer
    const tokenTransferData = await getTransaction(
      TRANSACTION_IDS.ownerTokenTransfer,
    );

    if (tokenTransferData.__typename !== "OwnerTransfer") {
      throw new Error(
        `Expected OwnerTransfer but got ${tokenTransferData.__typename}`,
      );
    }

    expect(tokenTransferData.__typename).to.eq("OwnerTransfer");
    expect(tokenTransferData.transactionId).to.eq(
      TRANSACTION_IDS.ownerTokenTransfer,
    );
    expect(tokenTransferData.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(tokenTransferData.createdBy.id).to.eq(AUTH.user.id);
    expect(tokenTransferData.nonce).to.be.eq(1);

    const tokenTx = await createSafeTx(
      CONTEXT.chainId,
      CONTEXT.typedSafe.address,
      {
        to: tokenTransferData.txData.to,
        value: tokenTransferData.txData.value.toString(),
        data: tokenTransferData.txData.data,
        operation: nativeTransferData.txData.operation,
        nonce: tokenTransferData.nonce,
      },
    );

    SAFE_TX_DATA = {
      ownerNativeTransfer: nativeTx.safeTx.data,
      ownerTokenTransfer: tokenTx.safeTx.data,
    };
  });

  it("Submits confirmation signatures", async () => {
    // Submit confirmation for owner native transfer
    const nativeTx = await CONTEXT.typedSafe.safe.createTransaction({
      transactions: [SAFE_TX_DATA.ownerNativeTransfer],
    });
    const nativeSig = await CONTEXT.typedSafe.safe.signTypedData(
      nativeTx,
      "v4",
    );
    const signerAddress = Address.ofStringOrThrow(nativeSig.signer);
    const confirmation = await submitConfirmation({
      transactionId: TRANSACTION_IDS.ownerNativeTransfer,
      signerAddress: signerAddress,
      signature: nativeSig.data,
    });
    if (isNullish(confirmation.data)) {
      throw new Error(
        `Submit confirmation was unsuccessful!: ${JSON.stringify(
          confirmation,
        )}`,
      );
    }

    expect(confirmation.data.submitConfirmation.transactionId).to.eq(
      TRANSACTION_IDS.ownerNativeTransfer,
    );
    expect(
      confirmation.data.submitConfirmation.confirmationDetails.confirmations[0]
        ?.wallet.address,
    ).to.eq(signerAddress);
    expect(
      confirmation.data.submitConfirmation.confirmationDetails.confirmations[0]
        ?.signature,
    ).to.eq(nativeSig.data);
    expect(confirmation.data.submitConfirmation.status).to.eq("ReadyToExecute");

    // Submit confirmation for owner token transfer
    const tokenTx = await CONTEXT.typedSafe.safe.createTransaction({
      transactions: [SAFE_TX_DATA.ownerTokenTransfer],
    });
    const tokenSig = await CONTEXT.typedSafe.safe.signTypedData(tokenTx, "v4");
    const tokenSignerAddress = Address.ofStringOrThrow(tokenSig.signer);
    const tokenConfirmation = await submitConfirmation({
      transactionId: TRANSACTION_IDS.ownerTokenTransfer,
      signerAddress: tokenSignerAddress,
      signature: tokenSig.data,
    });
    if (isNullish(tokenConfirmation.data)) {
      throw new Error(
        `Submit confirmation was unsuccessful!: ${JSON.stringify(
          tokenConfirmation,
        )}`,
      );
    }

    expect(tokenConfirmation.data.submitConfirmation.transactionId).to.eq(
      TRANSACTION_IDS.ownerTokenTransfer,
    );
    expect(
      tokenConfirmation.data.submitConfirmation.confirmationDetails
        .confirmations[0]?.wallet.address,
    ).to.eq(tokenSignerAddress);
    expect(
      tokenConfirmation.data.submitConfirmation.confirmationDetails
        .confirmations[0]?.signature,
    ).to.eq(tokenSig.data);
    expect(tokenConfirmation.data.submitConfirmation.status).to.eq(
      "ReadyToExecuteLater",
    );

    CONFIRMATIONS = {
      ownerNativeTransfer: confirmation.data.submitConfirmation,
      ownerTokenTransfer: tokenConfirmation.data.submitConfirmation,
    };
  });

  it("Increments recommended safe nonce", async () => {
    const recommendedNonce = await suggestNextOwnerNonce({
      safe: CONTEXT.typedSafe,
      safeId: AUTH.safe.safeId,
      requestedNonce: undefined,
    });

    expect(recommendedNonce).to.eq(2);
  });

  it("Executes owner transfers with 1 approval", async () => {
    // Execute owner native transfer
    const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
      CONTEXT.chainId,
      CONTEXT.typedSafe.address,
    );
    if (safeSdk === NO_SAFE_AT_ADDRESS) {
      throw new Error("No safe found at address");
    }
    const nativeTx = await safeSdk.createTransaction({
      transactions: [SAFE_TX_DATA.ownerNativeTransfer],
    });
    nativeTx.addSignature(
      new EthSafeSignature(
        CONTEXT.owners[0]!.address,
        CONFIRMATIONS.ownerNativeTransfer.confirmationDetails.confirmations[0]!.signature,
      ),
    );

    const txResult = await safeSdk.executeTransaction(nativeTx);
    const txReceipt = await txResult.transactionResponse?.wait();

    if (isNullish(txReceipt)) {
      throw new Error("Transaction failed to execute");
    }

    expect(txReceipt.status).to.eq(1);

    const balance = await CONTEXT.provider.getBalance(TO_ADDRESS);
    expect(balance).to.eq(OWNER_TRANSFERS.ownerNativeTransfer.amount);

    // Execute owner token transfer
    const tokenTx = await safeSdk.createTransaction({
      transactions: [SAFE_TX_DATA.ownerTokenTransfer],
    });
    tokenTx.addSignature(
      new EthSafeSignature(
        CONTEXT.owners[0]!.address,
        CONFIRMATIONS.ownerTokenTransfer.confirmationDetails.confirmations[0]!.signature,
      ),
    );

    const tokenTxResult = await safeSdk.executeTransaction(tokenTx);
    const tokenTxReceipt = await tokenTxResult.transactionResponse?.wait();

    if (isNullish(tokenTxReceipt)) {
      throw new Error("Transaction failed to execute");
    }

    expect(tokenTxReceipt.status).to.eq(1);

    const tokenBalance = await CONTEXT.testToken.balanceOf(TO_ADDRESS);
    expect(tokenBalance).to.eq(OWNER_TRANSFERS.ownerTokenTransfer.amount);
  });

  it("Queries execution details of owner transfers", async () => {
    // Get owner native transfer
    const nativeTransferData = await getTransaction(
      TRANSACTION_IDS.ownerNativeTransfer,
    );

    if (nativeTransferData.__typename !== "OwnerTransfer") {
      throw new Error(
        `Expected OwnerTransfer but got ${nativeTransferData.__typename}`,
      );
    }

    expect(nativeTransferData.__typename).to.eq("OwnerTransfer");
    expect(nativeTransferData.transactionId).to.eq(
      TRANSACTION_IDS.ownerNativeTransfer,
    );
    expect(nativeTransferData.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(nativeTransferData.createdBy.id).to.eq(AUTH.user.id);
    expect(nativeTransferData.nonce).to.be.eq(0);
    expect(nativeTransferData.status).to.eq("Executed");
    expect(nativeTransferData.executionDetails?.executedAt).to.be.a("string");
    expect(nativeTransferData.executionDetails?.transactionHash).to.be.a(
      "string",
    );

    // Get owner token transfer
    const tokenTransferData = await getTransaction(
      TRANSACTION_IDS.ownerTokenTransfer,
    );

    if (tokenTransferData.__typename !== "OwnerTransfer") {
      throw new Error(
        `Expected OwnerTransfer but got ${tokenTransferData.__typename}`,
      );
    }

    expect(tokenTransferData.__typename).to.eq("OwnerTransfer");
    expect(tokenTransferData.transactionId).to.eq(
      TRANSACTION_IDS.ownerTokenTransfer,
    );
    expect(tokenTransferData.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(tokenTransferData.createdBy.id).to.eq(AUTH.user.id);
    expect(tokenTransferData.nonce).to.be.eq(1);
    expect(tokenTransferData.status).to.eq("Executed");
    expect(tokenTransferData.executionDetails?.executedAt).to.be.a("string");
    expect(tokenTransferData.executionDetails?.transactionHash).to.be.a(
      "string",
    );
  });
});

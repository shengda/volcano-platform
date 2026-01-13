import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import { mockOutSubgraphClient } from "../mockSubgraphs";
import { createDelegateTransfer } from "../util/createDelegateTransfer";
import { createOwnerTransfer } from "../util/createOwnerTransfer";
import { TestApiAuth, setupTestAuth } from "../util/setupTestAuth";
import { TestApiContext, setupTestContext } from "../util/setupTestContext";
import { setupTestDb } from "../util/setupTestDb";
import {
  TestApiPolicyAndDelegates,
  setupTestPolicyAndDelegates,
} from "../util/setupTestPolicyAndDelegates";
import { submitConfirmation } from "../util/submitConfirmation";
import { updateSafeOwnership } from "../util/updateSafeOwnership";
import { isNullish } from "@fountain/common/src/Undefined";
import {
  createSafeTx,
  NATIVE_CURRENCY_ADDRESS,
  signDelegateTx,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { expect } from "chai";
import { describe } from "mocha";
import { Sinon } from "sinon";

let CONTEXT!: TestApiContext;
let AUTH!: TestApiAuth;
let POLICY!: TestApiPolicyAndDelegates;
let DB!: StartedPostgreSqlContainer;
let sinonStub: Sinon;

const API = buildYogaExecutor();

describe("getSignatures", () => {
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

    POLICY = await setupTestPolicyAndDelegates(CONTEXT, AUTH);
  });

  it("Classifies an owner signature", async () => {
    ////// Arrange
    const ownerTransfer = await createOwnerTransfer({
      safeId: AUTH.safe.safeId,
      contractAddress: NATIVE_CURRENCY_ADDRESS,
      amount: 1n,
      toAddress: Address.ofStringOrThrow(CONTEXT.owners[0].address),
    });
    const nativeTx = await createSafeTx(
      CONTEXT.chainId,
      CONTEXT.typedSafe.address,
      {
        to: ownerTransfer.txData.to,
        value: ownerTransfer.txData.value.toString(),
        data: ownerTransfer.txData.data,
        operation: ownerTransfer.txData.operation,
        nonce: ownerTransfer.nonce,
      },
    );

    // Sign as an owner
    const signature = await CONTEXT.typedSafe.safe.signTypedData(
      nativeTx.safeTx,
      "v4",
    );
    await submitConfirmation({
      transactionId: ownerTransfer.transactionId,
      signature: signature.data,
      signerAddress: Address.ofStringOrThrow(signature.signer),
    });

    ///// Act
    const result = await API({
      document: TRANSACTION_QUERY,
      variables: {
        input: ownerTransfer.transactionId,
      },
    });
    assertSingleValue(result);

    ////// Assert
    const transaction = result.data?.transaction;
    if (isNullish(transaction)) throw new Error("Transaction expected!");

    expect(
      transaction.confirmationDetails.confirmations.map(
        (x) => x.signerClassification,
      ),
    ).to.deep.equal(["Owner"]);
  });

  it("Classifies a stale owner signature", async () => {
    ////// Arrange
    const ownerTransfer = await createOwnerTransfer({
      safeId: AUTH.safe.safeId,
      contractAddress: NATIVE_CURRENCY_ADDRESS,
      amount: 1n,
      toAddress: Address.ofStringOrThrow(CONTEXT.owners[0]?.address ?? ""),
    });
    const nativeTx = await createSafeTx(
      CONTEXT.chainId,
      CONTEXT.typedSafe.address,
      {
        to: ownerTransfer.txData.to,
        value: ownerTransfer.txData.value.toString(),
        data: ownerTransfer.txData.data,
        operation: ownerTransfer.txData.operation,
        nonce: ownerTransfer.nonce,
      },
    );

    // Sign as an owner
    const signature = await CONTEXT.typedSafe.safe.signTypedData(
      nativeTx.safeTx,
      "v4",
    );
    await submitConfirmation({
      transactionId: ownerTransfer.transactionId,
      signature: signature.data,
      signerAddress: Address.ofStringOrThrow(signature.signer),
    });

    // Remove the owner
    await updateSafeOwnership(CONTEXT.typedSafe, {
      safeId: AUTH.safe.safeId,
      ownersToRemove: [Address.ofStringOrThrow(CONTEXT.owners[0].address)],
    });

    ///// Act
    const result = await API({
      document: TRANSACTION_QUERY,
      variables: {
        input: ownerTransfer.transactionId,
      },
    });
    assertSingleValue(result);

    ////// Assert
    const transaction = result.data?.transaction;
    if (isNullish(transaction)) throw new Error("Transaction expected!");

    expect(
      transaction.confirmationDetails.confirmations.map(
        (x) => x.signerClassification,
      ),
    ).to.deep.equal(["Stale"]);
  });

  it("Classifies a delegate signature", async () => {
    ////// Arrange
    const delegate = POLICY.delegates[0];
    const delegateAddress = Address.ofStringOrThrow(delegate.address);
    const delegateTransfer = await createDelegateTransfer({
      safeId: AUTH.safe.safeId,
      delegateAddress,
      toAddress: delegateAddress,
      amount: 1n,
      contractAddress: NATIVE_CURRENCY_ADDRESS,
    });

    const delegateTx = {
      safe: delegateTransfer.safe.safeAddress,
      delegate: delegateTransfer.delegateAddress,
      groupId: delegateTransfer.recommendedPolicy.groupId,
      to: delegateTransfer.txData.to,
      value: delegateTransfer.txData.value.toString(),
      data: delegateTransfer.txData.data,
      operation: delegateTransfer.txData.operation,
      transactionIndex: delegateTransfer.transactionIndex.toString(),
    };

    // Sign as the delegate
    const signature = await signDelegateTx({
      chainId: CONTEXT.chainId,
      signer: delegate,
      delegateTx,
    });
    await submitConfirmation({
      transactionId: delegateTransfer.transactionId,
      signature,
      signerAddress: delegateAddress,
    });

    ///// Act
    const result = await API({
      document: TRANSACTION_QUERY,
      variables: {
        input: delegateTransfer.transactionId,
      },
    });
    assertSingleValue(result);

    ////// Assert
    const transaction = result.data?.transaction;
    if (isNullish(transaction)) throw new Error("Transaction expected!");

    expect(
      transaction.confirmationDetails.confirmations.map(
        (x) => x.signerClassification,
      ),
    ).to.deep.equal(["Delegate"]);
  });
});

const TRANSACTION_QUERY = graphql(`
  query Transaction_getSignatures_test_ts($input: TransactionId!) {
    transaction(transactionId: $input) {
      __typename
      ... on OwnerTransaction {
        confirmationDetails {
          confirmations {
            signerClassification
          }
        }
      }

      ... on DelegateTransaction {
        confirmationDetails {
          confirmations {
            signerClassification
          }
        }
      }
    }
  }
`);

import { createSafeOwnershipUpdateTransaction } from "../util/createSafeOwnershipUpdateTransaction";
import { setupTestAuth } from "../util/setupTestAuth";
import { TestApiContext, setupTestContext } from "../util/setupTestContext";
import { setupTestDb } from "../util/setupTestDb";
import { StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { expect } from "chai";
import { describe, it } from "mocha";

let CONTEXT!: TestApiContext;
let DB!: StartedPostgreSqlContainer;

describe("createSafeOwnershipUpdateTransaction", () => {
  before(async () => (DB = await setupTestDb()));
  after(() => DB.stop());
  before(async () => {
    CONTEXT = await setupTestContext({ ownersCount: 3, threshold: 2 });
  });

  it("Creates a transaction for updating safe owners", async () => {
    ////// Arrange
    const safeAddress = CONTEXT.typedSafe.address;
    const { safe } = await setupTestAuth(
      safeAddress,
      CONTEXT.chainId,
      CONTEXT.owners,
    );

    ////// Act
    const result = await createSafeOwnershipUpdateTransaction({
      safeId: safe.safeId,
      newThreshold: 1,
    });

    ////// Assert
    const transactionId = result.transactionId;
    if (transactionId === undefined) {
      throw new Error("Transaction was not created successfully!");
    }

    expect(result).not.to.be.undefined;
  });
});

import { buildWallet } from "../../src/wallet/tests/buildWallet";
import { importSafe } from "../util/importSafe";
import { setupUserAndOrg } from "../util/setupTestAuth";
import { TestApiContext, setupTestContext } from "../util/setupTestContext";
import { setupTestDb } from "../util/setupTestDb";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { expect } from "chai";
import { describe, it } from "mocha";

let CONTEXT!: TestApiContext;
let DB!: StartedPostgreSqlContainer;

describe("importSafe mutation", () => {
  before(async () => (DB = await setupTestDb()));
  after(() => DB.stop());
  before(async () => {
    CONTEXT = await setupTestContext({ ownersCount: 3, threshold: 2 });
  });

  it("sets the Chain ID of the safe in the database.", async () => {
    ////// Arrange
    const { org, contact } = await setupUserAndOrg();

    // Register each safe owner in our platform
    for (const owner of CONTEXT.owners) {
      const createWalletResult = await buildWallet({
        organizationId: org.id,
        contactId: contact.id,
        name: "Owner Wallet Test",
        address: Address.ofStringOrThrow(owner.address),
        chainIds: [CONTEXT.chainId],
      });
      const walletId = createWalletResult.data?.createWallet.walletId;
      if (walletId === undefined) {
        throw new Error("Error creating internal wallet for safe owner!");
      }
    }

    ////// Act
    const safeName = "TestSafe";
    const safeAddress = CONTEXT.typedSafe.address;
    // Import the safe on our platform
    const safeResult = await importSafe(
      org.id,
      safeName,
      safeAddress,
      CONTEXT.chainId,
    );

    const {
      safeId,
      organizationId,
      name,
      safeAddress: safeAddressDb,
      chainId,
    } = safeResult.importSafe;

    ////// Assert
    expect(safeId).to.be.a("string");
    expect(organizationId).to.eq(org.id);
    expect(name).to.eq(safeName);
    expect(safeAddressDb).to.eq(safeAddress);
    expect(chainId).to.eq(CONTEXT.chainId);
  });
});

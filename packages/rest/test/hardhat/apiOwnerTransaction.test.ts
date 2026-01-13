import { ApiOwnerTransferRequest } from "../../src/transactions/types";
import { buildExpressExecutor } from "../server";
import { setupTestContext } from "../setupTestContext";
import { setupTestDb } from "../setupTestDb";
import { Email } from "@fountain/common/src/Email";
import {
  apiKeys,
  drizzle,
  organizations,
  ownerSmartContractTransactions,
  safes,
  users,
  usersToOrganizations,
} from "@fountain/drizzle";
import { NATIVE_CURRENCY_ADDRESS } from "@fountain/protocol-sdk";
import { TypedSafe } from "@fountain/protocol-sdk/src/safe/typed_safe";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ERC20__factory, randomAddress } from "@fountain/solidity";
import { expect } from "chai";
import { eq, count as countRows } from "drizzle-orm";
import { decodeMulti, encodeMulti } from "ethers-multisend";
import { describe, it } from "mocha";

const executor = buildExpressExecutor();

describe("apiOwnerTransaction", () => {
  let typedSafe: TypedSafe;
  let DB;
  before(async () => {
    DB = await setupTestDb();
    const context = await setupTestContext({ ownersCount: 1, threshold: 1 });
    typedSafe = context.typedSafe;
  });
  after(async () => {
    await DB.stop();
  });
  it("should work", async () => {
    // Organization Insert
    const insertedOrganizations = await drizzle()
      .insert(organizations)
      .values({
        name: "Test Org",
      })
      .returning();

    // Safe Insert
    const insertedSafes = await drizzle()
      .insert(safes)
      .values({
        address: typedSafe.address,
        chainId: typedSafe.chainId,
        name: "Safe 1",
        organizationId: insertedOrganizations[0]!.id,
      })
      .returning();

    // User Insert

    const insertedUsers = await drizzle()
      .insert(users)
      .values({
        email: Email.ofStringOrThrow("leo@fountainplatform.com"),
        firstName: "Leo",
        lastName: "Mancini",
      })
      .returning();

    const userId = insertedUsers?.[0]!.id;

    // User to Organization Insert
    await drizzle()
      .insert(usersToOrganizations)
      .values({
        userId,
        organizationId: insertedOrganizations[0]!.id,
        role: "ADMIN",
        userStatus: "ACTIVE",
      })
      .returning();

    // Api Key Insert
    const insertedApiKeys = await drizzle()
      .insert(apiKeys)
      .values({
        name: "Test API Key",
        userId,
        key: "123",
      })
      .returning();

    // Assert no preexisting transactions
    const counts = await drizzle()
      .select({ count: countRows(ownerSmartContractTransactions) })
      .from(ownerSmartContractTransactions);
    expect(counts[0]?.count).to.equal(0);

    // Build request
    const req: ApiOwnerTransferRequest = {
      transfers: [
        {
          recipient: Address.ofStringOrThrow(randomAddress()),
          token: Address.ofStringOrThrow(randomAddress()),
          amount: "100",
        },
        {
          recipient: Address.ofStringOrThrow(randomAddress()),
          token: Address.ofStringOrThrow(randomAddress()),
          amount: "200",
        },
        {
          recipient: Address.ofStringOrThrow(randomAddress()),
          token: NATIVE_CURRENCY_ADDRESS,
          amount: "300",
        },
      ],

      safeAddress: insertedSafes[0]!.address,

      chainId: Number(insertedSafes[0]!.chainId),

      apiKey: insertedApiKeys[0]!.key,
    };

    const response = await executor.fetch("/api-owner-transaction", {
      method: "POST",
      body: JSON.stringify(req),
      headers: {
        "Content-Type": "application/json",
      },
    });
    const responseJson = await response.json();

    expect(responseJson.id).to.exist;
    const countOfTransactions = await drizzle()
      .select({
        count: countRows(ownerSmartContractTransactions),
        id: ownerSmartContractTransactions.id,
      })
      .from(ownerSmartContractTransactions)
      .groupBy(ownerSmartContractTransactions.id);
    expect(countOfTransactions[0]?.count).to.equal(1);
    expect(countOfTransactions[0]?.id).to.equal(responseJson.id);
    const transaction = await drizzle()
      .select()
      .from(ownerSmartContractTransactions)
      .where(eq(ownerSmartContractTransactions.id, responseJson.id));

    const to = transaction[0]?.to;
    const value = transaction[0]?.value;
    const data = transaction[0]?.data;
    const operation = transaction[0]?.operation;
    const nonce = transaction[0]?.nonce;
    const fakeTx = encodeMulti([
      {
        to: randomAddress(),
        value: "0",
        data: "0x",
        operation: 0,
      },
    ]);
    expect(to).to.equal(fakeTx.to);
    expect(operation).to.equal(1);
    expect(value).to.equal("0x00");
    const decodedData = decodeMulti(data);

    for (const tx of decodedData) {
      const token =
        tx.value === "0x00"
          ? Address.ofStringOrThrow(tx.to)
          : // if value is filled out, lets assume its a ETH transfer
            NATIVE_CURRENCY_ADDRESS;
      let receiver: Address;
      let value: string;
      if (token === NATIVE_CURRENCY_ADDRESS) {
        receiver = Address.ofStringOrThrow(tx.to);
        value = tx.value;
      } else {
        const decodedTransfer =
          ERC20__factory.createInterface().decodeFunctionData(
            "transfer",
            tx.data,
          );
        receiver = decodedTransfer[0];
        value = decodedTransfer[1];
      }

      expect({
        token,
        recipient: receiver,
        amount: value,
      }).to.deep.equal(
        req.transfers.find((t) => t.token === token.toString())!,
      );
    }
    expect(nonce).to.equal(0);
  });
});

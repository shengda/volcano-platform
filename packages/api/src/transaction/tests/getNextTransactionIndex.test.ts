import { buildUserInOrg } from "../../../test/util/buildDbEntries";
import { buildSafe } from "../../safe/tests/buildSafe";
import { buildTransaction } from "./buildTransaction";
import { faker } from "@faker-js/faker";
import { getTransactionById } from "@fountain/drizzle/src/transaction/database/getTransactionById";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { expect, it } from "vitest";

it("increments delegate transaction index successfully", async () => {
  const { user, org } = await buildUserInOrg({ role: "ADMIN" });
  const safe = await buildSafe(org.id, ChainId.ETH_SEPOLIA);

  const delegate = Address.ofStringOrThrow(faker.finance.ethereumAddress());

  const buildTx1 = await buildTransaction({
    safeId: safe.id,
    userId: user.id,
    delegate: delegate,
    transactionTable: "delegate_transfers",
  });
  const tx1 = await getTransactionById(buildTx1.id);

  if (tx1.tableName !== "delegate_transfers")
    throw new Error("Invalid transaction type");
  expect(tx1.transactionIndex).toEqual(0);

  const buildTx2 = await buildTransaction({
    safeId: safe.id,
    userId: user.id,
    delegate: delegate,
    transactionTable: "delegate_transfers",
  });
  const tx2 = await getTransactionById(buildTx2.id);

  if (tx2.tableName !== "delegate_transfers")
    throw new Error("Invalid transaction type");
  expect(tx2.transactionIndex).toEqual(1);
});

import {
  buildYogaExecutor,
  graphql,
  assertSingleValue,
} from "../../../test/graphql";
import { buildUserInOrg } from "../../../test/util/buildDbEntries";
import { buildSafe } from "../../safe/tests/buildSafe";
import { buildTransaction } from "./buildTransaction";
import { setConfig } from "@fountain/drizzle/src/config";
import { getTransactionById } from "@fountain/drizzle/src/transaction/database/getTransactionById";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import { expect, it } from "vitest";

const executor = buildYogaExecutor();

it("build a transaction queries by id successfully", async () => {
  const { user, org } = await buildUserInOrg({ role: "ADMIN" });
  const safe = await buildSafe(org.id, ChainId.ETH_SEPOLIA);

  const buildTx = await buildTransaction({
    safeId: safe.id,
    userId: user.id,
    transactionTable: "owner_transfers",
  });

  const tx = await getTransactionById(buildTx.id);

  if (tx.tableName !== "owner_transfers")
    throw new Error("Invalid transaction table");
  expect(TransactionHash.ofString(tx.safeTxHash)).toBeDefined();
  expect(tx.nonce).toBeTypeOf("number");
  expect(Address.ofString(tx.toAddress)).toBeDefined();
  expect(Address.ofString(tx.tokenAddress)).toBeDefined();
  expect(tx.amount).toBeTypeOf("bigint");
});

it("build a start automation transaction and query name by id", async () => {
  const { user, org } = await buildUserInOrg({ role: "ADMIN" });
  const safe = await buildSafe(org.id, ChainId.ETH_SEPOLIA);

  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const buildTx = await buildTransaction({
    safeId: safe.id,
    userId: user.id,
    transactionTable: "start_automation_transactions",
  });

  const GET_AUTOMATION_NAME_DOC = graphql(`
    query GetAutomationName($transactionId: TransactionId!) {
      getAutomationTransaction(input: { transactionId: $transactionId }) {
        name
      }
    }
  `);

  const queryResult = await executor({
    document: GET_AUTOMATION_NAME_DOC,
    variables: { transactionId: buildTx.id },
  });

  assertSingleValue(queryResult);
  const nameResult = queryResult.data?.getAutomationTransaction?.name;
  expect(nameResult).toBeDefined();
  expect(nameResult).toEqual("Test Automation");
});

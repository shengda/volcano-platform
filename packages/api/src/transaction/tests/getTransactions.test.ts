import { buildUserInOrg } from "../../../test/util/buildDbEntries";
import { buildSafe } from "../../safe/tests/buildSafe";
import { buildTransaction } from "./buildTransaction";
import { getNextOwnerNonce } from "@fountain/drizzle/src/transaction/database/getNextOwnerNonce";
import { getTransactions } from "@fountain/drizzle/src/transaction/database/getTransactions";
import { transactionTables } from "@fountain/drizzle/src/transaction/database/schema";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import { getTableName } from "drizzle-orm";
import { isHexString } from "ethers";
import { expect, it } from "vitest";

it("builds all transaction types and queries successfully", async () => {
  const { user, org } = await buildUserInOrg({ role: "ADMIN" });
  const safe = await buildSafe(org.id, ChainId.ETH_SEPOLIA);

  for (const table of transactionTables) {
    await buildTransaction({
      safeId: safe.id,
      userId: user.id,
      transactionTable: getTableName(table),
    });
  }

  // Fetch all transactions
  const txList = await getTransactions({
    organizationId: org.id,
    safeId: safe.id,
  });
  expect(txList).toHaveLength(transactionTables.length);
  txList.forEach((row) => {
    switch (row.tableName) {
      case "owner_transfers":
        expect(row.nonce).toEqual(0);
        expect(TransactionHash.ofString(row.safeTxHash)).toBeDefined();
        expect(Address.ofString(row.to)).toBeDefined();
        expect(Address.ofString(row.toAddress)).toBeDefined();
        expect(Address.ofString(row.tokenAddress)).toBeDefined();
        expect(row.amount).toBeTypeOf("bigint");
        break;
      case "owner_swaps":
        expect(TransactionHash.ofString(row.safeTxHash)).toBeDefined();
        expect(row.nonce).toEqual(1);
        expect(Address.ofString(row.to)).toBeDefined();
        expect(isHexString(row.value)).toBeTruthy();
        expect(isHexString(row.data)).toBeTruthy();
        expect(Address.ofString(row.sellToken)).toBeDefined();
        expect(Address.ofString(row.buyToken)).toBeDefined();
        expect(row.sellAmount).toBeTypeOf("bigint");
        expect(row.buyAmount).toBeTypeOf("bigint");
        expect(Address.ofString(row.recipient)).toBeDefined();
        expect(row.type).toBeTypeOf("string");
        break;
      case "owner_smart_contract_transactions":
        expect(row.nonce).toEqual(2);
        expect(TransactionHash.ofString(row.safeTxHash)).toBeDefined();
        expect(Address.ofString(row.to)).toBeDefined();
        expect(isHexString(row.value)).toBeTruthy();
        expect(isHexString(row.data)).toBeTruthy();
        break;
      case "delegate_transfers":
        expect(TransactionHash.ofString(row.delegateTxHash)).toBeDefined();
        expect(row.transactionIndex).toBeTypeOf("number");
        expect(row.groupId).toBeTypeOf("string");
        expect(Address.ofString(row.delegate)).toBeDefined();
        expect(Address.ofString(row.toAddress)).toBeDefined();
        expect(Address.ofString(row.tokenAddress)).toBeDefined();
        expect(row.amount).toBeTypeOf("bigint");
        break;
      case "delegate_smart_contract_transactions":
        expect(TransactionHash.ofString(row.delegateTxHash)).toBeDefined();
        expect(row.transactionIndex).toBeTypeOf("number");
        expect(row.groupId).toBeTypeOf("string");
        expect(Address.ofString(row.delegate)).toBeDefined();
        expect(Address.ofString(row.to)).toBeDefined();
        expect(isHexString(row.value)).toBeTruthy();
        expect(isHexString(row.data)).toBeTruthy();
        break;
      case "delegate_swaps":
        expect(TransactionHash.ofString(row.delegateTxHash)).toBeDefined();
        expect(row.transactionIndex).toBeTypeOf("number");
        expect(row.groupId).toBeTypeOf("string");
        expect(Address.ofString(row.delegate)).toBeDefined();
        expect(Address.ofString(row.to)).toBeDefined();
        expect(isHexString(row.value)).toBeTruthy();
        expect(isHexString(row.data)).toBeTruthy();
        expect(Address.ofString(row.sellToken)).toBeDefined();
        expect(Address.ofString(row.buyToken)).toBeDefined();
        expect(row.sellAmount).toBeTypeOf("bigint");
        expect(row.buyAmount).toBeTypeOf("bigint");
        expect(Address.ofString(row.recipient)).toBeDefined();
        expect(row.type).toBeTypeOf("string");
        break;
      case "reject_transactions":
        expect(TransactionHash.ofString(row.safeTxHash)).toBeDefined();
        expect(row.nonce).toEqual(3);
        break;
      case "policy_update_transactions":
        expect(TransactionHash.ofString(row.safeTxHash)).toBeDefined();
        expect(row.nonce).toEqual(4);
        break;
      case "safe_ownership_transactions":
        expect(TransactionHash.ofString(row.safeTxHash)).toBeDefined();
        expect(row.nonce).toEqual(5);
        row.ownersToAdd?.forEach((owner) =>
          expect(Address.ofString(owner)).toBeDefined(),
        );
        row.ownersToRemove?.forEach((owner) =>
          expect(Address.ofString(owner)).toBeDefined(),
        );
        break;
      case "start_automation_transactions":
        expect(TransactionHash.ofString(row.safeTxHash)).toBeDefined();
        expect(row.nonce).toEqual(6);
        expect(row.name).toEqual("Test Automation");
        break;
      case "wallet_connect_txs":
        expect(row.nonce).toEqual(7);
        expect(TransactionHash.ofString(row.safeTxHash)).toBeDefined();
        expect(Address.ofString(row.safeAddress)).toBeDefined();
        break;
      default:
        throw new Error("Invalid transaction table");
    }
  });

  const nextNonce = await getNextOwnerNonce(safe.id);
  expect(nextNonce).toEqual(8);
});

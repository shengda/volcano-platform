import { faker } from "@faker-js/faker";
import { unreachable } from "@fountain/common/src/Assert";
import {
  SafeId,
  UserId,
  delegateSmartContractTransactions,
  delegateSwaps,
  delegateTransfers,
  ownerSmartContractTransactions,
  ownerSwaps,
  ownerTransfers,
  policyUpdateTransactions,
  rejectTransactions,
  safeOwnershipTransactions,
  startAutomationTransactions,
  transactionTables,
  walletConnectTxs,
} from "@fountain/drizzle";
import { drizzle } from "@fountain/drizzle/src/database";
import { getNextOwnerNonce } from "@fountain/drizzle/src/transaction/database/getNextOwnerNonce";
import { getNextTransactionIndex } from "@fountain/drizzle/src/transaction/database/getNextTransactionIndex";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import { randomBytes } from "crypto";

export async function buildTransaction({
  userId,
  safeId,
  delegate,
  transactionTable,
}: {
  userId: UserId;
  safeId: SafeId;
  delegate?: Address;
  transactionTable: (typeof transactionTables)[number]["_"]["name"];
}) {
  switch (transactionTable) {
    case "owner_transfers": {
      const nextNonce = await getNextOwnerNonce(safeId);
      const [ownerTransfer] = await drizzle()
        .insert(ownerTransfers)
        .values({
          safeId: safeId,
          safeTxHash: TransactionHash.ofStringOrThrow(
            "0x" + randomBytes(32).toString("hex"),
          ),
          to: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          value: "0x0",
          data: "0x",
          operation: 0,
          createdBy: userId,
          nonce: nextNonce,
          tokenAddress: Address.ofStringOrThrow(
            faker.finance.ethereumAddress(),
          ),
          toAddress: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          amount: BigInt("0x" + randomBytes(32).toString("hex")),
        })
        .returning();

      if (!ownerTransfer) throw new Error("Owner transfer not created");
      return ownerTransfer;
    }
    case "owner_swaps": {
      const nextNonce = await getNextOwnerNonce(safeId);
      const [ownerSwap] = await drizzle()
        .insert(ownerSwaps)
        .values({
          safeId: safeId,
          safeTxHash: TransactionHash.ofStringOrThrow(
            "0x" + randomBytes(32).toString("hex"),
          ),
          to: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          value: "0x" + randomBytes(32).toString("hex"),
          data: "0x" + randomBytes(32).toString("hex"),
          operation: 0,
          createdBy: userId,
          nonce: nextNonce,
          sellAmount: BigInt("0x" + randomBytes(32).toString("hex")),
          buyAmount: BigInt("0x" + randomBytes(32).toString("hex")),
          sellToken: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          buyToken: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          recipient: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          type: "ZeroEx",
        })
        .returning();

      if (!ownerSwap) throw new Error("Owner swap not created");
      return ownerSwap;
    }
    case "owner_smart_contract_transactions": {
      const nextNonce = await getNextOwnerNonce(safeId);
      const [ownerSmartContractTx] = await drizzle()
        .insert(ownerSmartContractTransactions)
        .values({
          safeId: safeId,
          safeTxHash: TransactionHash.ofStringOrThrow(
            "0x" + randomBytes(32).toString("hex"),
          ),
          to: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          value: "0x" + randomBytes(32).toString("hex"),
          data: "0x" + randomBytes(32).toString("hex"),
          operation: 0,
          createdBy: userId,
          nonce: nextNonce,
        })
        .returning();

      if (!ownerSmartContractTx)
        throw new Error("Owner smart contract transaction not created");
      return ownerSmartContractTx;
    }
    case "delegate_transfers": {
      const delegateAddress =
        delegate ?? Address.ofStringOrThrow(faker.finance.ethereumAddress());
      const transactionIndex = await getNextTransactionIndex({
        safeId: safeId,
        delegate: delegateAddress,
      });
      const [delegateTransfer] = await drizzle()
        .insert(delegateTransfers)
        .values({
          safeId: safeId,
          delegateTxHash: TransactionHash.ofStringOrThrow(
            "0x" + randomBytes(32).toString("hex"),
          ),
          to: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          value: "0x0",
          data: "0x",
          operation: 0,
          createdBy: userId,
          transactionIndex: transactionIndex,
          delegate: delegateAddress,
          groupId: randomBytes(32).toString("hex"),
          tokenAddress: Address.ofStringOrThrow(
            faker.finance.ethereumAddress(),
          ),
          toAddress: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          amount: BigInt("0x" + randomBytes(32).toString("hex")),
        })
        .returning();

      if (!delegateTransfer) throw new Error("Delegate transfer not created");
      return delegateTransfer;
    }
    case "delegate_smart_contract_transactions": {
      const delegateAddress =
        delegate ?? Address.ofStringOrThrow(faker.finance.ethereumAddress());
      const transactionIndex = await getNextTransactionIndex({
        safeId: safeId,
        delegate: delegateAddress,
      });
      const [delegateSmartContractTx] = await drizzle()
        .insert(delegateSmartContractTransactions)
        .values({
          safeId: safeId,
          delegateTxHash: TransactionHash.ofStringOrThrow(
            "0x" + randomBytes(32).toString("hex"),
          ),
          to: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          value: "0x" + randomBytes(32).toString("hex"),
          data: "0x" + randomBytes(32).toString("hex"),
          operation: 0,
          createdBy: userId,
          transactionIndex: transactionIndex,
          delegate: delegateAddress,
          groupId: randomBytes(32).toString("hex"),
        })
        .returning();

      if (!delegateSmartContractTx)
        throw new Error("Delegate smart contract transaction not created");
      return delegateSmartContractTx;
    }
    case "delegate_swaps": {
      const delegateAddress =
        delegate ?? Address.ofStringOrThrow(faker.finance.ethereumAddress());
      const transactionIndex = await getNextTransactionIndex({
        safeId: safeId,
        delegate: delegateAddress,
      });
      const [delegateSwap] = await drizzle()
        .insert(delegateSwaps)
        .values({
          safeId: safeId,
          delegateTxHash: TransactionHash.ofStringOrThrow(
            "0x" + randomBytes(32).toString("hex"),
          ),
          to: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          value: "0x" + randomBytes(32).toString("hex"),
          data: "0x" + randomBytes(32).toString("hex"),
          operation: 0,
          createdBy: userId,
          transactionIndex: transactionIndex,
          delegate: delegateAddress,
          groupId: randomBytes(32).toString("hex"),
          sellAmount: BigInt("0x" + randomBytes(32).toString("hex")),
          buyAmount: BigInt("0x" + randomBytes(32).toString("hex")),
          sellToken: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          buyToken: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          recipient: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          type: "ZeroEx",
        })
        .returning();

      if (!delegateSwap) throw new Error("Delegate swap not created");
      return delegateSwap;
    }
    case "policy_update_transactions": {
      const nextNonce = await getNextOwnerNonce(safeId);
      const [policyUpdate] = await drizzle()
        .insert(policyUpdateTransactions)
        .values({
          safeId: safeId,
          safeTxHash: TransactionHash.ofStringOrThrow(
            "0x" + randomBytes(32).toString("hex"),
          ),
          to: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          value: "0x0",
          data: "0x",
          operation: 0,
          createdBy: userId,
          nonce: nextNonce,
        })
        .returning();

      if (!policyUpdate) throw new Error("Policy update not created");
      return policyUpdate;
    }
    case "reject_transactions": {
      const nextNonce = await getNextOwnerNonce(safeId);
      const [rejectTx] = await drizzle()
        .insert(rejectTransactions)
        .values({
          safeId: safeId,
          safeTxHash: TransactionHash.ofStringOrThrow(
            "0x" + randomBytes(32).toString("hex"),
          ),
          to: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          value: "0x0",
          data: "0x",
          operation: 0,
          createdBy: userId,
          nonce: nextNonce,
        })
        .returning();

      if (!rejectTx) throw new Error("Reject transaction not created");
      return rejectTx;
    }
    case "safe_ownership_transactions": {
      const nextNonce = await getNextOwnerNonce(safeId);
      const [safeTx] = await drizzle()
        .insert(safeOwnershipTransactions)
        .values({
          safeId: safeId,
          safeTxHash: TransactionHash.ofStringOrThrow(
            "0x" + randomBytes(32).toString("hex"),
          ),
          to: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          value: "0x0",
          data: "0x",
          operation: 0,
          createdBy: userId,
          nonce: nextNonce,
          ownersToAdd: [
            Address.ofStringOrThrow(faker.finance.ethereumAddress()),
            Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          ],
          ownersToRemove: [
            Address.ofStringOrThrow(faker.finance.ethereumAddress()),
            Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          ],
          newThreshold: 2,
        })
        .returning();

      if (!safeTx) throw new Error("Safe ownership transaction not created");
      return safeTx;
    }
    case "start_automation_transactions": {
      const nextNonce = await getNextOwnerNonce(safeId);
      const [startTx] = await drizzle()
        .insert(startAutomationTransactions)
        .values({
          safeId: safeId,
          safeTxHash: TransactionHash.ofStringOrThrow(
            "0x" + randomBytes(32).toString("hex"),
          ),
          to: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          value: "0x0",
          data: "0x",
          operation: 0,
          createdBy: userId,
          type: "start",
          nonce: nextNonce,
          name: "Test Automation",
        })
        .returning();

      if (!startTx) throw new Error("Start automation transaction not created");
      return startTx;
    }
    case "wallet_connect_txs": {
      const nextNonce = await getNextOwnerNonce(safeId);
      const [walletConnectTx] = await drizzle()
        .insert(walletConnectTxs)
        .values({
          safeId,
          safeTxHash: TransactionHash.ofStringOrThrow(
            "0x" + randomBytes(32).toString("hex"),
          ),
          to: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
          value: "0x0",
          data: "0x",
          topic: randomBytes(32).toString("hex"),
          operation: 0,
          sourceName: "Aave",
          pairingTopic: randomBytes(32).toString("hex"),
          createdBy: userId,
          nonce: nextNonce,
          userTitle: "Aave provide",
          userDescription: "Provide Aave",
          requestPayload: "",
        })
        .returning();

      if (!walletConnectTx)
        throw new Error("Wallet connect transaction not created");
      return walletConnectTx;
    }
    default:
      return unreachable(transactionTable);
  }
}

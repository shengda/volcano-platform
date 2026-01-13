import { TransactionStatus } from "../../graphql/generated/types.generated";
import { SafeMapper } from "../../safe/schema.mappers";
import { Email } from "@fountain/common/src/Email";
import { UserId } from "@fountain/drizzle/src/database/schema";
import {
  safeIntents,
  SafeIntentId,
} from "@fountain/drizzle/src/database/schema";
import { Signature } from "@fountain/drizzle/src/transaction/database/getSignatures";
import { getProviderOrThrow } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { GnosisSafe__factory } from "@fountain/solidity";

export type SafeIntentSignature = {
  signature: string;
  walletId: string;
  createdAt?: Date;
  walletName: string;
  walletAddress: Address;
  userId: UserId | null;
};

interface CreatedBy {
  id: UserId;
  firstName: string;
  lastName: string;
  email: Email;
  createdAt: Date;
}

export type SafeIntentMapper = {
  __typename: "SafeIntent";
  id: SafeIntentId;
  createdAt: Date;
  safeIntent: string;
  name: string | null;
  safeIntentHash: string;
  actionStatus: "ACTIVE" | "CANCELLED" | "COMPLETE" | "PROPOSED";
  safe: SafeMapper;
  chainId: ChainId;
  createdBy: CreatedBy;
  transactionStatus: TransactionStatus;
  isForPlayground: boolean;
  signatures: SafeIntentSignature[];
  signaturesRequired: number;
};

export const mapSafeIntent = async ({
  tx,
  safe,
  createdBy,
  signatures,
}: {
  tx: typeof safeIntents.$inferSelect;
  safe: SafeMapper;
  createdBy: CreatedBy;
  signatures: Signature[];
}): Promise<SafeIntentMapper> => {
  let transactionStatus: TransactionStatus;
  const provider = getProviderOrThrow(safe.chainId);
  const approvalsThreshold = Number(
    await GnosisSafe__factory.connect(
      safe.safeAddress,
      provider,
    ).getThreshold(),
  );

  if (tx.status === "ACTIVE") {
    transactionStatus = "Executed";
  } else if (signatures.length >= approvalsThreshold) {
    transactionStatus = "ReadyToExecute";
  } else {
    transactionStatus = "NeedsApprovals";
  }

  return {
    __typename: "SafeIntent",
    id: tx.id,
    safe,
    chainId: safe.chainId,
    createdBy,
    createdAt: tx.createdAt,
    transactionStatus,
    isForPlayground: tx.isForPlayground,
    signatures: signatures.map((s) => ({
      signature: s.signature,
      walletId: s.walletId,
      createdAt: s.createdAt,
      walletName: s.walletName,
      walletAddress: s.walletAddress,
      userId: s.walletUserId,
    })),
    name: tx.name,
    signaturesRequired: approvalsThreshold,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    actionStatus: tx.status as any,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    safeIntent: tx.safeIntentJson as any,
    safeIntentHash: tx.safeIntentHash,
  } as const;
};

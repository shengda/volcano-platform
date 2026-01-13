import {
  ApiOwnerTransferRequest,
  ApiOwnerTransferRequestSchema,
} from "./types";
import { FountainId } from "@fountain/common/src/FountainId";
import {
  apiKeys,
  drizzle,
  safes,
  userIdPrefix,
  usersToOrganizations,
} from "@fountain/drizzle";
import { insertOwnerSmartContractTransaction } from "@fountain/drizzle/src/transaction/database/insertTransactions";
import { suggestNextOwnerNonce } from "@fountain/drizzle/src/transaction/util/suggestNextOwnerNonce";
import {
  SafeCache,
  NO_SAFE_AT_ADDRESS,
  createSafeTx,
  NATIVE_CURRENCY_ADDRESS,
} from "@fountain/protocol-sdk";
import { TypedSafe } from "@fountain/protocol-sdk/src/safe/typed_safe";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { ERC20__factory } from "@fountain/solidity";
import { and, eq } from "drizzle-orm";
import { encodeMulti, MetaTransaction } from "ethers-multisend";
import { Request, Response } from "express";

export const onApiOwnerTransactionReq = async (req: Request, res: Response) => {
  const requestBody = ApiOwnerTransferRequestSchema.parse(req.body);
  const result = await proposeOwnerTransaction(requestBody);
  res.json({ id: result.id });
};

export const proposeOwnerTransaction = async ({
  transfers,
  safeAddress,
  chainId,
  apiKey,
}: ApiOwnerTransferRequest) => {
  const castedChainId = ChainId.ofIntOrThrow(BigInt(chainId));
  const dbSafe = await drizzle().query.safes.findFirst({
    where: and(
      eq(safes.address, safeAddress),
      eq(safes.chainId, castedChainId),
    ),
  });

  if (!dbSafe) throw new Error("Safe not found");

  const apiKeyCheck = await drizzle()
    .select({
      apiKey: apiKeys.key,
      userId: apiKeys.userId,
    })
    .from(apiKeys)
    .innerJoin(
      usersToOrganizations,
      eq(usersToOrganizations.userId, apiKeys.userId),
    )
    .innerJoin(
      safes,
      eq(safes.organizationId, usersToOrganizations.organizationId),
    )
    .where(
      and(
        eq(apiKeys.key, apiKey),
        eq(safes.address, safeAddress),
        eq(safes.chainId, castedChainId),
      ),
    )
    .limit(1);

  if (
    !apiKeyCheck ||
    !apiKeyCheck[0]?.userId ||
    !FountainId.isFountainId(userIdPrefix, apiKeyCheck[0]?.userId)
  ) {
    throw new Error("Unauthorized");
  }

  const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
    castedChainId,
    safeAddress,
  );

  if (safeSdk === NO_SAFE_AT_ADDRESS) {
    throw new Error(
      `Bad Request: No deployed safe found. ${JSON.stringify({
        safeAddress,
        chainId,
      })}`,
    );
  }

  const typedSafe = new TypedSafe(safeAddress, castedChainId, safeSdk);

  const nonce = await suggestNextOwnerNonce({
    safe: typedSafe,
    safeId: dbSafe.id,
    requestedNonce: undefined,
  });

  const txs: MetaTransaction[] = [];

  for (const transfer of transfers) {
    if (transfer.token === NATIVE_CURRENCY_ADDRESS) {
      txs.push({
        to: transfer.recipient,
        value: transfer.amount,
        data: "0x",
        operation: 0,
      });
    } else {
      const data = ERC20__factory.createInterface().encodeFunctionData(
        "transfer",
        [transfer.recipient, transfer.amount],
      );
      txs.push({
        to: transfer.token,
        value: "0",
        data,
        operation: 0,
      });
    }
  }

  const multiEncoded = encodeMulti(txs);

  const { safeTxHash } = await createSafeTx(castedChainId, safeAddress, {
    to: multiEncoded.to,
    value: multiEncoded.value,
    data: multiEncoded.data,
    operation: multiEncoded.operation,
    nonce,
  });

  const ownerSmartContractTx = await insertOwnerSmartContractTransaction(
    {
      createdBy: apiKeyCheck[0].userId,
      safeId: dbSafe.id,
      safeTxHash: safeTxHash,
      to: Address.ofStringOrThrow(multiEncoded.to),
      value: multiEncoded.value,
      data: multiEncoded.data,
      operation: multiEncoded.operation ?? 0,
      nonce,
    },
    undefined,
  );

  return ownerSmartContractTx;
};

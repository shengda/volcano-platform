import { SafeId } from "../../database/schema";
import { getNextOwnerNonce } from "../database/getNextOwnerNonce";
import { TypedSafe } from "@fountain/protocol-sdk/src/safe/typed_safe";

/**
 * Given a `safe` (and its `safeId` in the database), returns a nonce that
 * should be used for its next transaction.
 *
 * `requestedNonce` may be used to request the nonce to use for the next
 * transaction. This will be returned after validating that it is not too low.
 */
export const suggestNextOwnerNonce = async ({
  safe,
  safeId,
  requestedNonce,
}: Readonly<{
  safe: TypedSafe;
  safeId: SafeId;
  requestedNonce: number | undefined;
}>): Promise<number> => {
  const onChainNonce = await safe.safe.getNonce();
  if (requestedNonce !== undefined && requestedNonce < onChainNonce) {
    throw new Error("Nonce is too low");
  } else if (requestedNonce !== undefined && requestedNonce >= onChainNonce) {
    return requestedNonce;
  }

  const nextFountainNonce = await getNextOwnerNonce(safeId);
  return Math.max(onChainNonce, nextFountainNonce);
};

import { PositiveInteger } from "@fountain/common/src/PositiveInteger";
import { Try } from "@fountain/common/src/Try";
import { Arrays } from "@fountain/common/src/Arrays";
import {
  AddOwnerTxParams,
  RemoveOwnerTxParams,
  SafeTransactionOptionalProps,
} from "@safe-global/protocol-kit";
import { TypedSafe } from "../typed_safe";
import { Address } from "../../types/Address";
import {
  MetaTransactionData,
  OperationType,
  SafeTransaction,
} from "@safe-global/safe-core-sdk-types";
import {
  GNOSIS_SAFE_INTERFACE,
  HashedSafeTransaction,
  NO_SAFE_AT_ADDRESS,
  SafeCache,
  createSafeTx,
} from "../..";
import { decodeMulti, encodeMulti } from "ethers-multisend";
import { SuggestsSafeCache } from "../../options";
import { ChainId } from "../../types/ChainId";

/**
 * Union of operations which may be applied to a {@link Safe}, in order to
 * update its ownership parameters, including:
 *
 * - Updating the owners of a safe
 * - Updating the safe's approval threshold.
 *
 * See the individual {@link SafeOwnershipUpdateOperation}s for more details.
 */
export type SafeOwnershipUpdateOperation =
  SafeOwnershipUpdateOperations[keyof SafeOwnershipUpdateOperations];
export type SafeOwnershipUpdateOperations = Readonly<{
  /** Sets the owners of a {@link Safe} to `newOwners`. */
  SetOwners: Readonly<{
    kind: "SetOwners";
    /**
     * The owners to add to this safe.
     *
     * NOTE: None of the addresses in this set must currently be safe owners.
     */
    addOwners: ReadonlySet<Address>;
    /**
     * The owners to add to this safe.
     *
     * NOTE: All addresses in this set must currently be safe owners.
     */
    removeOwners: ReadonlySet<Address>;
  }>;
  /** Updates the approval threshold for a {@link Safe}. */
  SetThreshold: Readonly<{
    kind: "SetThreshold";
    /**
     * The new approval threshold for the {@link Safe}.
     *
     * This number must be `>= 0` and less than or equal to the number of
     * owners configured on the safe.
     */
    newThreshold: PositiveInteger;
  }>;
  /**
   * Sets the owners of a {@link Safe} to `newOwners`, and also updates the
   * safe's approval threshold.
   */
  SetOwnersAndThreshold: Readonly<{
    kind: "SetOwnersAndThreshold";
    /**
     * The owners to add to this safe.
     *
     * NOTE: None of the addresses in this set must currently be safe owners.
     */
    addOwners: ReadonlySet<Address>;
    /**
     * The owners to add to this safe.
     *
     * NOTE: All addresses in this set must currently be safe owners.
     */
    removeOwners: ReadonlySet<Address>;
    /**
     * The new approval threshold for the {@link Safe}.
     *
     * Due to a limitation in the {@link Safe} SDK, this cannot be greater than
     * (the current number of safe owners + 1).
     */
    newThreshold: PositiveInteger;
  }>;
}>;

export const NO_OP: unique symbol = Symbol("NO_OP");

/**
 * Creates a {@link TransactionFromDB} which applies the given
 * {@link SafeOwnershipUpdateOperation} to the Safe at the given
 * address/chainId.
 *
 * @returns The transaction which will apply the given `operation`, or
 *   `NO_OP` if the `operation` would not change the state on chain.
 */
export async function createSafeOwnershipUpdateTx({
  safeAddress,
  chainId,
  operation,
  options,
}: {
  safeAddress: Address;
  chainId: ChainId;
  operation: SafeOwnershipUpdateOperation;
  options?: SafeTransactionOptionalProps & SuggestsSafeCache;
}): Promise<HashedSafeTransaction | typeof NO_OP> {
  switch (operation.kind) {
    case "SetOwners":
      return createSetOwnersTx(chainId, safeAddress, operation, options);
    case "SetThreshold":
      return createSetThresholdTx(chainId, safeAddress, operation, options);
    case "SetOwnersAndThreshold":
      return createSetOwnersAndThresholdTx(
        chainId,
        safeAddress,
        operation,
        options,
      );
  }
}

/**
 * Given a string representing transaction data, attempts to decode it as a
 * {@link SafeOwnershipUpdateOperation}, or returns `undefined` if it cannot
 * be decoded.
 *
 * Note that we cannot decode a `SetOwners` operation on its own, because the
 * transaction always explicitly updates the threshold.
 */
export const decodeSafeOwnershipUpdateTransaction = (
  tx: Readonly<{ data: string }>,
):
  | SafeOwnershipUpdateOperations["SetThreshold"]
  | SafeOwnershipUpdateOperations["SetOwnersAndThreshold"] => {
  let decoded:
    | SafeOwnershipUpdateOperations["SetThreshold"]
    | SafeOwnershipUpdateOperations["SetOwnersAndThreshold"]
    | undefined = decodeSetThresholdTx(tx.data);
  if (decoded !== undefined) return decoded;

  decoded = decodeSetOwnersOrSetOwnersAndThresholdTx(tx.data);
  if (decoded !== undefined) return decoded;

  throw new Error("Invalid Safe ownership update transaction");
};

//
// #region Create transaction: private functions {{{
//

async function createSetOwnersAndThresholdTx(
  chainId: ChainId,
  safeAddress: Address,
  {
    newThreshold,
    addOwners,
    removeOwners,
  }: SafeOwnershipUpdateOperations["SetOwnersAndThreshold"],
  options?: SafeTransactionOptionalProps,
): Promise<HashedSafeTransaction | typeof NO_OP> {
  return computeOwnersDiffTransactions({
    chainId,
    safeAddress,
    addOwners,
    removeOwners,
    newThreshold,
    options,
  });
}

async function createSetOwnersTx(
  chainId: ChainId,
  safeAddress: Address,
  { addOwners, removeOwners }: SafeOwnershipUpdateOperations["SetOwners"],
  options?: SafeTransactionOptionalProps,
): Promise<HashedSafeTransaction | typeof NO_OP> {
  return computeOwnersDiffTransactions({
    chainId,
    safeAddress,
    addOwners,
    removeOwners,
    newThreshold: undefined,
    options,
  });
}

async function createSetThresholdTx(
  chainId: ChainId,
  safeAddress: Address,
  { newThreshold }: SafeOwnershipUpdateOperations["SetThreshold"],
  options?: SafeTransactionOptionalProps & SuggestsSafeCache,
): Promise<HashedSafeTransaction | typeof NO_OP> {
  const safe = await SafeCache.INSTANCE.getOrFetchSafe(chainId, safeAddress);
  if (safe === NO_SAFE_AT_ADDRESS) {
    throw new Error(
      `Safe could not be resolved! ${JSON.stringify({ safeAddress, chainId })}`,
    );
  }
  const typedSafe = new TypedSafe(safeAddress, chainId, safe);

  const currentThreshold = await typedSafe.safe.getThreshold();
  if (currentThreshold === newThreshold) return NO_OP;

  const tx = await typedSafe.safe.createChangeThresholdTx(
    newThreshold,
    options,
  );

  return createSafeTx(
    chainId,
    safeAddress,
    {
      ...tx.data,
    },
    options,
  );
}

async function computeOwnersDiffTransactions({
  safeAddress,
  chainId,
  addOwners,
  removeOwners,
  newThreshold,
  options,
}: {
  safeAddress: Address;
  chainId: ChainId;
  addOwners: ReadonlySet<Address>;
  removeOwners: ReadonlySet<Address>;
  newThreshold: number | undefined;
  options?: SafeTransactionOptionalProps & SuggestsSafeCache;
}): Promise<HashedSafeTransaction | typeof NO_OP> {
  const safe = await SafeCache.INSTANCE.getOrFetchSafe(chainId, safeAddress);
  if (safe === NO_SAFE_AT_ADDRESS) {
    throw new Error(
      `Safe could not be resolved! ${JSON.stringify({ safeAddress, chainId })}`,
    );
  }
  const typedSafe = new TypedSafe(safeAddress, chainId, safe);

  const currentOwners = await typedSafe.getOwners();
  const dupliacteCurrentOwners = Arrays.getDuplicates(currentOwners);
  if (dupliacteCurrentOwners.size > 0) {
    throw new Error(
      `Illegal safe state: detected duplicate owners! ${JSON.stringify({
        safeAddress: safeAddress,
        owners: currentOwners,
      })}`,
    );
  }

  // Check if this is a NO_OP
  const currentThreshold = await safe.getThreshold();

  const willOwnersChange = addOwners.size !== 0 || removeOwners.size !== 0;
  const willThresholdChange =
    newThreshold !== undefined && currentThreshold !== newThreshold;

  if (!willOwnersChange && !willThresholdChange) {
    return NO_OP;
  }

  // We want to add all applicable new owners, then remove all applicable
  // current owners. This will ensure that at no point during the transaction,
  // the safe has zero owners.
  const finalOwnerCount =
    currentOwners.length + addOwners.size - removeOwners.size;

  const addParams: AddOwnerTxParams[] = [];
  for (const ownerToAdd of addOwners) {
    if (currentOwners.includes(ownerToAdd)) {
      throw new Error(
        `Cannot add owner: Already an owner (address=${ownerToAdd})`,
      );
    }
    addParams.push({ ownerAddress: ownerToAdd });
  }

  const removeParams: RemoveOwnerTxParams[] = [];
  for (const ownerToRemove of removeOwners) {
    if (!currentOwners.includes(ownerToRemove)) {
      throw new Error(
        `Cannot remove owner: Not currently an owner (address=${ownerToRemove})`,
      );
    }
    removeParams.push({
      ownerAddress: ownerToRemove,
      // The Safe SDK implicitly decreases this threshold when removing an
      // owner. We don't want this to happen here -- later we'll be updating
      // the threshold as necessary.
      //
      // Therefore, we need to explicitly set the threshold now. We want this
      // threshold to be equal to the current threshold, unless there aren't
      // enough owners -- then we want it to equal the owner count.
      threshold: Math.min(currentThreshold, finalOwnerCount),
    });
  }

  // If we also need to change the threshold, let's do that on the last
  // transaction that we create. That way the threshold will never dip below
  // the number of current owners.
  addNewThreshold: if (newThreshold !== undefined) {
    const lastRemoval = removeParams[removeParams.length - 1];
    if (lastRemoval !== undefined) {
      lastRemoval.threshold = newThreshold;
      break addNewThreshold;
    }

    const lastAdd = addParams[addParams.length - 1];
    if (lastAdd !== undefined) lastAdd.threshold = newThreshold;
  }

  // Finally, create all transactions and build a multi-call.
  const txPromises: Array<Promise<MetaTransactionData>> = [];
  for (const add of addParams) {
    txPromises.push(
      typedSafe.safe
        .createAddOwnerTx(add, options)
        .then((x) => toMetaTransactionData(typedSafe, x)),
    );
  }
  for (const remove of removeParams) {
    txPromises.push(
      typedSafe.safe
        .createRemoveOwnerTx(remove, options)
        .then((x) => toMetaTransactionData(typedSafe, x)),
    );
  }

  const txMetas = await Promise.all(txPromises);

  const multiSend = encodeMulti(txMetas);

  return createSafeTx(
    chainId,
    safeAddress,
    { ...multiSend, nonce: options?.nonce },
    options,
  );
}

async function toMetaTransactionData(
  safe: TypedSafe,
  tx: SafeTransaction,
): Promise<MetaTransactionData> {
  return {
    operation: OperationType.Call,
    to: safe.address,
    value: "0x00",
    data: tx.data.data,
  };
}

//
// #endregion Create transaction: private functions }}}
// #region Decode transaction: private functions {{{
//

function decodeSetThresholdTx(
  data: string,
): SafeOwnershipUpdateOperations["SetThreshold"] | undefined {
  const t = decodeChangeThresholdTx(data);
  if (t === undefined) return undefined;

  const newThreshold = PositiveInteger.ofNumber(t);
  if (newThreshold === undefined) {
    throw new Error(
      `Illegal state: read invalid threshold from safe changeThreshold transaction: ${t}`,
    );
  }

  return {
    kind: "SetThreshold",
    newThreshold,
  };
}

function decodeSetOwnersOrSetOwnersAndThresholdTx(
  data: string,
): SafeOwnershipUpdateOperations["SetOwnersAndThreshold"] | undefined {
  const multicallTxs = Try.orUndefined(() => decodeMulti(data));
  if (multicallTxs === undefined) return undefined;

  // These multicalls consist of only adding and removing owners.
  const params: Array<
    | Readonly<AddOwnerTxParams & { op: "add" }>
    | Readonly<RemoveOwnerTxParams & { op: "remove" }>
  > = [];
  for (const tx of multicallTxs) {
    const add = decodeAddOwnerTx(tx.data);
    if (add !== undefined) {
      params.push({ op: "add", ...add });
      continue;
    }

    const remove = decodeRemoveOwnerTx(tx.data);
    if (remove !== undefined) {
      params.push({ op: "remove", ...remove });
      continue;
    }
  }

  if (!Arrays.isNonEmpty(params)) {
    throw new Error(
      "Illegal state: Invalid SetOwners multicall: Empty Add/Remove calls",
    );
  }

  // By convention, the last multicall encodes the new threshold.
  const { threshold } = Arrays.last(params);

  const addOwners = new Set(
    params.flatMap((x) =>
      x.op === "add" ? Address.ofStringOrThrow(x.ownerAddress) : [],
    ),
  );
  const removeOwners = new Set(
    params.flatMap((x) =>
      x.op === "remove" ? Address.ofStringOrThrow(x.ownerAddress) : [],
    ),
  );

  if (threshold === undefined) {
    throw new Error("Illegal state: Threshold should not be undefined!");
  }
  const newThreshold = PositiveInteger.ofNumber(threshold);
  if (newThreshold === undefined) {
    throw new Error(`Illegal state: Invalid treshold: ${threshold}`);
  }

  return {
    kind: "SetOwnersAndThreshold",
    newThreshold,
    addOwners,
    removeOwners,
  };
}

function decodeChangeThresholdTx(data: string): number | undefined {
  try {
    const [threshold] = GNOSIS_SAFE_INTERFACE.decodeFunctionData(
      "changeThreshold",
      data,
    );
    return threshold;
  } catch (e: unknown) {
    return undefined;
  }
}

function decodeAddOwnerTx(data: string): AddOwnerTxParams | undefined {
  try {
    const [owner, threshold] = GNOSIS_SAFE_INTERFACE.decodeFunctionData(
      "addOwnerWithThreshold",
      data,
    );
    return { ownerAddress: owner, threshold };
  } catch (e: unknown) {
    return undefined;
  }
}

function decodeRemoveOwnerTx(data: string): RemoveOwnerTxParams | undefined {
  try {
    const [_ownerIndex, owner, threshold] =
      GNOSIS_SAFE_INTERFACE.decodeFunctionData("removeOwner", data);
    return { ownerAddress: owner, threshold };
  } catch (e: unknown) {
    return undefined;
  }
}

//
// #endregion Decode transaction: private functions }}}
//

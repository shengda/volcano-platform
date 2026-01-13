import { Signer } from "ethers";
import {
  createEthersAdapter,
  EthSafeSignature,
  HashedSafeTransaction,
  NATIVE_CURRENCY_ADDRESS,
  NO_SAFE_AT_ADDRESS,
  PreparedTransaction,
  REJECT_TAG,
  SafeCache,
  SafeTransaction,
  TransactionResult,
} from "..";
import { Address } from "../types/Address";
import { ChainId } from "../types/ChainId";
import { TypedSafe } from "./typed_safe";
import { EthersAdapter } from "@safe-global/protocol-kit";
import { SuggestsSafeCache } from "../options";
import {
  OperationType,
  SafeTransactionData,
  SafeTransactionDataPartial,
  TransactionOptions,
} from "@safe-global/safe-core-sdk-types";
import { TransactionHash } from "../types/TransactionHash";
import { ERC20__factory } from "@fountain/solidity";
import { createSwapTxData } from "../swaps/utils";

export { EthSafeSignature } from "@safe-global/protocol-kit";

const tokenInterface = ERC20__factory.createInterface();

export const createSafeTx = async (
  chainId: ChainId,
  safeAddress: Address,
  safeTransactionData: SafeTransactionDataPartial,
  options?: SuggestsSafeCache,
): Promise<HashedSafeTransaction> => {
  const cache = options?.safeCache ?? SafeCache.INSTANCE;
  const safe = await cache.getOrFetchSafe(chainId, safeAddress);
  if (safe === NO_SAFE_AT_ADDRESS) {
    throw new Error(
      `Safe not found for address ${safeAddress} on chain ${chainId}`,
    );
  }

  const safeTx = await safe.createTransaction({
    transactions: [safeTransactionData],
  });
  const safeTxHash = TransactionHash.ofStringOrThrow(
    await safe.getTransactionHash(safeTx),
  );
  return { safeTx, safeTxHash };
};

export const createSafeRejectTx = async (
  chainId: ChainId,
  safeAddress: Address,
  nonce: bigint,
): Promise<PreparedTransaction> => {
  const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(chainId, safeAddress);
  if (safeSdk === NO_SAFE_AT_ADDRESS) {
    throw new Error(
      `Safe not found for address ${safeAddress} on chain ${chainId}`,
    );
  }

  const safeTx = await safeSdk.createRejectionTransaction(Number(nonce));
  const safeTxHash = TransactionHash.ofStringOrThrow(
    await safeSdk.getTransactionHash(safeTx),
  );
  return {
    tx: safeTx.data,
    type: REJECT_TAG,
    hash: safeTxHash,
    safeTx,
  };
};

export const createOwnerTransferTx = async ({
  chainId,
  safeAddress,
  tokenAddress,
  toAddress,
  amount,
  nonce,
}: {
  chainId: ChainId;
  safeAddress: Address;
  tokenAddress: Address;
  toAddress: Address;
  amount: bigint;
  nonce: bigint;
}): Promise<HashedSafeTransaction> => {
  let to: Address;
  let value: string;
  let data: string;

  if (tokenAddress === NATIVE_CURRENCY_ADDRESS) {
    to = toAddress;
    value = amount.toString();
    data = "0x";
  } else {
    to = tokenAddress;
    value = "0x0";
    data = tokenInterface.encodeFunctionData("transfer", [toAddress, amount]);
  }

  const safeTransactionData = {
    nonce: Number(nonce),
    operation: 0,
    to: to,
    value: value,
    data: data,
  };

  const { safeTx, safeTxHash } = await createSafeTx(
    chainId,
    safeAddress,
    safeTransactionData,
  );

  return {
    safeTx,
    safeTxHash,
  };
};

export const createOwnerSmartContractTx = async ({
  chainId,
  safeAddress,
  smartContractAddress,
  data,
  value,
  nonce,
}: {
  chainId: ChainId;
  safeAddress: Address;
  smartContractAddress: Address;
  value: bigint;
  data: string;
  nonce: number;
}): Promise<SafeTransaction> => {
  const safeTransactionData: SafeTransactionDataPartial = {
    nonce,
    operation: OperationType.Call,
    to: smartContractAddress,
    value: value.toString(),
    data,
  };

  return await createSafeTransaction(chainId, safeAddress, safeTransactionData);
};

export const createOwnerSwapTx = async ({
  chainId,
  safeAddress,
  value,
  to,
  data,
  allowanceTarget,
  sellToken,
  sellAmount,
  nonce,
}: {
  chainId: ChainId;
  safeAddress: Address;
  value: bigint;
  to: Address;
  data: string;
  allowanceTarget: Address;
  sellToken: Address;
  sellAmount: bigint;
  nonce: number;
}): Promise<SafeTransaction> => {
  const swapTxData = await createSwapTxData({
    value,
    to,
    data,
    allowanceTarget,
    sellToken,
    sellAmount,
  });
  return await createSafeTransaction(chainId, safeAddress, {
    ...swapTxData,
    nonce,
  });
};

/**
 * Creates a safe transaction.
 * @param chainId - The chain ID.
 * @param safeAddress - The address of the safe.
 * @param txData - The meta transaction data.
 * @returns A promise that resolves to a SafeTransaction object.
 */
export const createSafeTransaction = async (
  chainId: ChainId,
  safeAddress: Address,
  txData: SafeTransactionDataPartial,
): Promise<SafeTransaction> => {
  const safe = await SafeCache.INSTANCE.getOrFetchSafe(chainId, safeAddress);
  if (safe === NO_SAFE_AT_ADDRESS) {
    throw new Error(
      `Safe could not be resolved! ${JSON.stringify({ safeAddress, chainId })}`,
    );
  }

  return safe.createTransaction({
    transactions: [txData],
    options: { nonce: txData.nonce },
  });
};

/**
 * Given a {@link SafeTransaction}, returns a new {@link SafeTransaction} which
 * has been signed by all of the `signers`.
 */
export function signTransaction(
  safe: TypedSafe,
  tx: SafeTransaction,
  ethers: ConstructorParameters<typeof EthersAdapter>[0]["ethers"],
  signers: readonly Signer[],
): Promise<SafeTransaction> {
  return signers.reduce(
    (acc, nextSigner) =>
      acc.then((tx) =>
        safe.safe
          .connect({
            ethAdapter: new EthersAdapter({
              ethers,
              signerOrProvider: nextSigner,
            }),
          })
          .then((safe) => {
            return safe.signTransaction(tx, "eth_signTypedData_v4");
          }),
      ),
    Promise.resolve(tx),
  );
}

export const signSafeTransaction = async ({
  chainId,
  safeAddress,
  tx,
  ethers,
  signers,
  options,
}: {
  chainId: ChainId;
  safeAddress: Address;
  tx: SafeTransaction;
  ethers: ConstructorParameters<typeof EthersAdapter>[0]["ethers"];
  signers: readonly Signer[];
  options?: SuggestsSafeCache;
}): Promise<SafeTransaction> => {
  const cache = options?.safeCache ?? SafeCache.INSTANCE;
  const safeSdk = await cache.getOrFetchSafe(chainId, safeAddress);
  if (safeSdk === NO_SAFE_AT_ADDRESS) {
    throw new Error(
      `Safe not found for address ${safeAddress} on chain ${chainId}`,
    );
  }
  const typedSafe = new TypedSafe(safeAddress, chainId, safeSdk);
  return signTransaction(typedSafe, tx, ethers, signers);
};

/**
 * Executes a safe transaction.
 * @param chainId - The chain ID.
 * @param safeAddress - The address of the safe.
 * @param txData - The meta transaction data.
 * @param signatures - An array of EthSafeSignature objects.
 * @returns A promise that resolves to a TransactionResult object.
 */
export const executeSafeTransaction = async ({
  chainId,
  safeAddress,
  txData,
  signatures,
  options,
  txOptions,
  executor,
}: {
  chainId: ChainId;
  safeAddress: Address;
  txData: SafeTransactionData;
  signatures: EthSafeSignature[];
  options?: SuggestsSafeCache;
  txOptions?: TransactionOptions;
  executor?: Signer;
}): Promise<TransactionResult> => {
  const safeCache = options?.safeCache ?? SafeCache.INSTANCE;
  const safe = await safeCache.getOrFetchSafe(chainId, safeAddress);
  if (safe === NO_SAFE_AT_ADDRESS) {
    throw new Error(
      `Safe could not be resolved! ${JSON.stringify({ safeAddress, chainId })}`,
    );
  }

  const safeTransaction: SafeTransaction = await safe.createTransaction({
    transactions: [txData],
    options: {
      nonce: txData.nonce,
    },
  });

  for (const signature of signatures) {
    safeTransaction.addSignature(signature);
  }

  if (executor) {
    return safe
      .connect({
        ethAdapter: createEthersAdapter(chainId, executor),
      })
      .then((safe) => safe.executeTransaction(safeTransaction, txOptions));
  }

  return await safe.executeTransaction(safeTransaction, txOptions);
};

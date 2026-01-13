import {
  buildSignatureBytes,
  SafeTransaction,
} from "@gnosis.pm/safe-contracts";
import { ContractTransactionResponse, Signer } from "ethers";
import { keccak256, getBytes } from "ethers";
import { GnosisSafe } from "../../typechain-types";
import { NULL_ADDRESS } from "../../constants";

/**
 * This function signs a Gnosis Safe transaction with the provided signers and executes it.
 * @param signers An array of Signer objects used to sign the transaction.
 * @param safe The Gnosis Safe contract instance used to interact with the Safe.
 * @param tx The Safe transaction to be signed and executed. It includes all the necessary transaction parameters.
 * @returns A promise that resolves to the transaction execution result.
 */

type TxArray = [
  string,
  string,
  string,
  number,
  string | number,
  string | number,
  string | number,
  string,
  string,
  string,
];

export const signSafeTransaction = async (
  signers: Signer[],
  safe: GnosisSafe,
  tx: SafeTransaction,
): Promise<TxArray> => {
  const {
    to,
    value,
    data,
    operation,
    safeTxGas,
    baseGas,
    gasPrice,
    gasToken,
    refundReceiver,
  } = tx;

  const hash = await getSafeTxHash(safe, tx);
  const signatureBytes = await signAndCompressHash(signers, hash);

  return [
    to,
    value.toString(),
    data,
    operation,
    safeTxGas,
    baseGas,
    gasPrice,
    gasToken,
    refundReceiver,
    signatureBytes,
  ];
};

export const signAndCompressHash = async (
  signers: Signer[],
  hash: string,
): Promise<string> => {
  // recombine signatures with addresses they were signed with and format for execution
  const sigs = await Promise.all(
    signers.map(async (signer: Signer) => {
      const stdSig: string = await signer.signMessage(getBytes(hash));

      // Get the last byte and increment by 4 so that safe reads it as a sign_message hash not eth_sign
      // refer to here: https://github.com/safe-global/safe-contracts/blob/52ce39c89cc3e3529963100dd774a6a03c098792/contracts/Safe.sol#L343-L346
      const newVValue = (
        BigInt("0x" + stdSig.substring(130, 132)) + 4n
      ).toString(16);
      return stdSig.substring(0, 130) + newVValue;
    }),
  );

  const signerAddresses = await Promise.all(
    signers.map((signer: Signer) => signer.getAddress()),
  );

  const sigData = signerAddresses.map((signer, i) => {
    const data = sigs[i];
    if (data === undefined) {
      throw new Error("Something went horribly wrong");
    }
    return { signer, data };
  });

  return buildSignatureBytes(sigData);
};

const getSafeTxHash = async (
  safe: GnosisSafe,
  tx: SafeTransaction,
): Promise<string> => {
  const {
    to,
    value,
    data,
    operation,
    safeTxGas,
    baseGas,
    gasPrice,
    gasToken,
    refundReceiver,
    nonce,
  } = tx;
  const txData = await safe.encodeTransactionData(
    to,
    value,
    data,
    operation,
    safeTxGas,
    baseGas,
    gasPrice,
    gasToken,
    refundReceiver,
    nonce,
  );
  return keccak256(txData);
};

export const signAndExecSafeTransaction = async (
  safe: GnosisSafe,
  signers: Signer[],
  tx: SafeTransaction,
  executor?: Signer,
): Promise<ContractTransactionResponse> => {
  const txArr = await signSafeTransaction(signers, safe, tx);
  if (executor) {
    return safe
      .connect(executor)
      .execTransaction(...txArr, { gasLimit: 30_000_000 });
  }
  return safe.execTransaction(...txArr, { gasLimit: 30_000_000 });
};

export async function execSafeTx(
  safe: GnosisSafe,
  signers: Signer[],
  to: string,
  value: number | bigint,
  data: string,
  operation = 0,
) {
  const nonce = await safe.nonce();
  const tx: SafeTransaction = {
    to,
    value,
    data,
    operation,
    safeTxGas: 10_000_000,
    baseGas: 1,
    gasPrice: 1,
    gasToken: NULL_ADDRESS,
    refundReceiver: NULL_ADDRESS,
    nonce: nonce.toString(),
  };
  return await signAndExecSafeTransaction(safe, signers, tx);
}

export const DELEGATE_CALL = 1;
export const CALL = 0;

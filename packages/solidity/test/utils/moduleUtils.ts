import { NULL_ADDRESS } from "../../constants";
import { GnosisSafe } from "../../typechain-types/index";
import { signAndExecSafeTransaction } from "./safe";
import { SafeTransaction } from "@gnosis.pm/safe-contracts";
import { BaseContract, Signer } from "ethers";

export const execModuleTx = async (
  safeWallet: GnosisSafe,
  toContract: BaseContract,
  ownerKeys: Signer[],
  data: string,
  executor?: Signer,
) => {
  const nonce = await safeWallet.nonce();

  const safeTx: SafeTransaction = {
    to: await toContract.getAddress(),
    value: 0,
    data: data,
    operation: 0,
    safeTxGas: 0,
    baseGas: 0,
    gasPrice: 0,
    gasToken: NULL_ADDRESS,
    refundReceiver: NULL_ADDRESS,
    nonce: nonce.toString(),
  };

  const tx = await signAndExecSafeTransaction(
    safeWallet,
    ownerKeys,
    safeTx,
    executor,
  );
  const txReceipt = await tx.wait(1);
  return txReceipt;
};

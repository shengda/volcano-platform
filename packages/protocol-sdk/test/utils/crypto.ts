import {
  GnosisSafe,
  GnosisSafeProxyFactory,
  GnosisSafe__factory,
} from "@fountain/solidity";
import { Signer, JsonRpcProvider, parseEther } from "ethers";
import hre from "hardhat";
import { NULL_ADDRESS } from "../../src";

export const DEFAULT_HARDHAT_RPC_URL = "http://localhost:8545";

export function createRpcProvider(rpc = DEFAULT_HARDHAT_RPC_URL) {
  return new JsonRpcProvider(rpc);
}

export async function deploySafeAccount(
  execKey: Signer,
  safeSingletonContract: GnosisSafe,
  proxyFactoryContract: GnosisSafeProxyFactory,
  ownersList: string[],
  sigThreshold: number,
  target: string,
  data: string,
): Promise<GnosisSafe> {
  const setupTxData = safeSingletonContract.interface.encodeFunctionData(
    "setup",
    [
      ownersList,
      sigThreshold,
      target,
      data,
      NULL_ADDRESS,
      NULL_ADDRESS,
      0,
      NULL_ADDRESS,
    ],
  );

  const safeProxyTx = await proxyFactoryContract
    .connect(execKey)
    .createProxyWithNonce(
      await safeSingletonContract.getAddress(),
      setupTxData,
      "123",
    );

  const receipt = await safeProxyTx.wait();
  const safeWalletAddress = receipt!.logs[0]!.address!;

  return GnosisSafe__factory.connect(safeWalletAddress, execKey);
}

export const setAddressBalance = async (address: string, amount: string) => {
  const newBalance = parseEther(amount);
  const newBalanceHex = "0x" + newBalance.toString(16);

  await hre.network.provider.request({
    method: "hardhat_setBalance",
    params: [address, newBalanceHex],
  });
};

import hre from "hardhat";
import { Signer, parseEther } from "ethers";

export const setSignerBalance = async (signer: Signer, amount: string) => {
  const signerAddress = await signer.getAddress();
  await setAddressBalance(signerAddress, amount);
};

export const setAddressBalance = async (address: string, amount: string) => {
  const newBalance = parseEther(amount);
  const newBalanceHex = "0x" + newBalance.toString(16);

  await hre.network.provider.request({
    method: "hardhat_setBalance",
    params: [address, newBalanceHex],
  });
};

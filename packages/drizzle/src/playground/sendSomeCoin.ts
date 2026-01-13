import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { MintableERC20__factory } from "@fountain/solidity";
import { Provider, Wallet } from "ethers";

export const sendSomeOwnedCoin = async ({
  receiverAddress,
  ownedCoin,
  provider,
  amount,
}: {
  receiverAddress: Address;
  ownedCoin: Address;
  provider: Provider;
  amount: string;
}) => {
  const ownerWallet = new Wallet(process.env.PLAYGROUND_KEY!, provider);
  const coin = MintableERC20__factory.connect(ownedCoin, ownerWallet);

  const receipt = await (
    await coin.connect(ownerWallet).mint(receiverAddress, amount)
  ).wait();
  LOG.info(
    `Minted ${amount} of ${ownedCoin} to ${receiverAddress} in ${receipt?.hash}`,
  );
};

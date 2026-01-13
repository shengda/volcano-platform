import WalletConnectWallet from "./wallet";

const walletConnecter = new WalletConnectWallet();
export const getWalletConnecter = async () => {
  await walletConnecter.init();
  return walletConnecter;
};

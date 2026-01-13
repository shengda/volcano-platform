import { Button } from "../../components/ui/Button";
import { Divider, SwitchNetworkIcon, Wallet3Icon } from "../../ui";
import { ConnectButton } from "@rainbow-me/rainbowkit";

interface RainbowChain {
  hasIcon: boolean;
  iconUrl?: string;
  iconBackground?: string;
  id: number;
  name?: string;
  unsupported?: boolean;
}
const WalletHeaderInner = ({
  accountName,
  chain,
  openAccountModal,
  openChainModal,
  openConnectModal,
  mounted,
}: {
  accountName: string | undefined;
  chain: RainbowChain | undefined;
  openAccountModal: () => void;
  openChainModal: () => void;
  openConnectModal: () => void;
  mounted: boolean;
}) => {
  if (!mounted || !accountName || !chain) {
    return (
      <Button
        onClick={openConnectModal}
        type="button"
        variant="outline"
        className="flex items-center gap-2"
      >
        Connect Wallet
        <Wallet3Icon className="size-4" />
      </Button>
    );
  }

  if (chain.unsupported) {
    return (
      <Button
        onClick={openChainModal}
        type="button"
        variant="outline"
        className="flex items-center gap-2 border-error text-error"
      >
        Unsupported network
        <SwitchNetworkIcon className="size-5" />
      </Button>
    );
  }

  return (
    <div className="secondary flex items-center gap-2">
      <Button
        onClick={openAccountModal}
        type="button"
        size="sm"
        variant="ghost"
      >
        {accountName}
      </Button>
      <Divider variant="vertical" />
      <div
        onClick={openChainModal}
        className="flex items-center gap-2 rounded-md p-2 hover:cursor-pointer hover:text-gray-600"
      >
        {!!chain.iconUrl && (
          <div
            style={{ background: chain.iconBackground }}
            className="size-4 overflow-hidden rounded-full"
          >
            <img
              alt={chain.name ?? "Chain icon"}
              src={chain.iconUrl}
              className="size-4"
            />
          </div>
        )}
        <p className="text-sm">{chain.name}</p>
      </div>
    </div>
  );
};

export const WalletHeader = () => {
  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        mounted,
      }) => {
        return (
          <div
            {...(!mounted && {
              "aria-hidden": true,
              style: {
                opacity: 0,
                pointerEvents: "none",
                userSelect: "none",
              },
            })}
          >
            <WalletHeaderInner
              accountName={account?.displayName}
              chain={chain}
              mounted={mounted}
              openAccountModal={openAccountModal}
              openChainModal={openChainModal}
              openConnectModal={openConnectModal}
            />
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
};

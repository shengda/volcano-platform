import { Alert } from "../../ui";
import { AlertVariants } from "../../ui/components/Alert.types";
import { useChainModal, useConnectModal } from "@rainbow-me/rainbowkit";
import { useMemo } from "react";

export const WalletConnectionAlert = ({
  type,
  title,
  actionDescription = "to sign this transaction",
}: {
  type: "wrong-network" | "no-connected";
  title?: string;
  actionDescription?: string;
}) => {
  const { openChainModal } = useChainModal();
  const { openConnectModal } = useConnectModal();

  const cta = useMemo(() => {
    if (type === "no-connected") {
      return (
        <p>
          <span
            className="cursor-pointer select-none font-semibold underline"
            onClick={openConnectModal}
          >
            Connect your wallet
          </span>{" "}
          {actionDescription}
        </p>
      );
    }

    return (
      <p>
        <span
          className="cursor-pointer select-none font-semibold underline"
          onClick={openChainModal}
        >
          Switch network
        </span>{" "}
        {actionDescription}
      </p>
    );
  }, [type, openChainModal, openConnectModal, actionDescription]);

  return (
    <Alert
      title={
        title ??
        (type === "wrong-network" ? "Wrong network" : "No connected wallet")
      }
      variant={AlertVariants.INFO}
      desc={cta}
    />
  );
};

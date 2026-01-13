import { Alert } from "./";
import { AlertVariants } from "./Alert.types";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { noop } from "lodash";

export const IncompatibleNetworksAlert = ({
  safeChainId,
}: {
  safeChainId: ChainId | undefined;
}) => {
  const network = safeChainId ? getNetworkByChainId(safeChainId) : undefined;
  const titleText = network
    ? `Recipient address is not available on safe network (${network.name})`
    : "Recipient address is not available on safe network";
  return (
    <Alert
      variant={AlertVariants.WARNING}
      onCtaClick={noop}
      onDismiss={noop}
      title={titleText}
    />
  );
};

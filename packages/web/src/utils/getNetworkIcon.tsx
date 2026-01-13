import { EthereumIcon, USDCIcon } from "../ui";
import { NATIVE_CURRENCY_ADDRESS } from "@fountain/protocol-sdk";

const ethereum = NATIVE_CURRENCY_ADDRESS;
const usdc = "0x8267cF9254734C6Eb452a7bb9AAF97B392258b21";

export const getNetworkIcon = (
  contractAddress: string,
  props?: React.SVGProps<SVGGElement>,
) => {
  switch (contractAddress) {
    case usdc:
      return <USDCIcon {...props} />;
    case ethereum:
      return <EthereumIcon {...props} />;
    default:
      return <EthereumIcon {...props} />;
  }
};

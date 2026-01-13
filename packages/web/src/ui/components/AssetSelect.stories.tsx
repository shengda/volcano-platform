import { AssetSelectInput } from "./AssetSelectInput";
import { NATIVE_CURRENCY_ADDRESS } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { Story } from "@ladle/react";
import { useState } from "react";

const assets = [
  {
    price: 10,
    symbol: "ETH",
    chainId: ChainId.ETH_MAINNET,
    tokenAddress: NATIVE_CURRENCY_ADDRESS,
  },
  {
    price: 1000,
    symbol: "ETH",
    chainId: ChainId.ETH_MAINNET,
    tokenAddress: Address.ofString(
      "0x006BeA43Baa3f7A6f765F14f10A1a1b08334EF45",
    )!,
  },
  {
    price: 0.01134,
    symbol: "ETH",
    chainId: ChainId.ETH_MAINNET,
    tokenAddress: Address.ofString(
      "0x0A913beaD80F321E7Ac35285Ee10d9d922659cB7",
    )!,
  },
];
export const AssetSelectInputStory: Story = () => {
  const [value, setValue] = useState<string | undefined>(undefined);
  return (
    <div className="w-1/2 bg-secondary p-16">
      <AssetSelectInput value={value} assets={assets} onChange={setValue} />
    </div>
  );
};

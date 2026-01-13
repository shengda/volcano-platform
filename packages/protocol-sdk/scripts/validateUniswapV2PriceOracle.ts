import {
  createPublicClient,
  encodeAbiParameters,
  http,
  parseUnits,
} from "viem";
import { getContractAddress } from "../src";
import { ChainId } from "../src/types/ChainId";
import { sepolia } from "viem/chains";
import {
  encodePriceTriggerResolverArgs,
  priceTriggerResolverABI,
} from "../src/automations";
import { Address } from "../src/types/Address";

async function main() {
  const uniswapV2PriceOracleAddress = getContractAddress(
    ChainId.ETH_SEPOLIA,
    "uniswapV2PriceOracle",
  );
  const priceTriggerResolverAddress = getContractAddress(
    ChainId.ETH_SEPOLIA,
    "priceTriggerResolver",
  );

  const client = createPublicClient({
    transport: http(),
    chain: sepolia,
  });

  const encodedPriceTrigger = encodePriceTriggerResolverArgs([
    {
      additionalArgs: encodeAbiParameters(
        [{ type: "address" }],
        ["0x7AC2Da5C2c4f5Edb267d7304bF15Eb6d24902761"],
      ),
      baseAsset: Address.ofStringOrThrow(
        "0x93D3FE44370b767026fBC8baA6541eF3B3fd7e0B",
      ),
      quoteAsset: Address.ofStringOrThrow(
        "0x3C0dd477EaACb3c851ac68671925cEf73391f772",
      ),
      condition: "LessThan",
      oracle: uniswapV2PriceOracleAddress,
      threshold: parseUnits("3900", 6),
    },
  ]);
  const res = await client.readContract({
    address: priceTriggerResolverAddress,
    abi: priceTriggerResolverABI,
    functionName: "validate",
    args: [encodedPriceTrigger],
  });

  // true / false
  // eslint-disable-next-line no-console
  console.log(res);
}

main();

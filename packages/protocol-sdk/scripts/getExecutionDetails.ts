/* eslint-disable no-console */
import { TransactionHash } from "../src/types/TransactionHash";
import { getDetailsFromTxHash } from "../src/indexing/getExecutedAutomationsDetails";
import { Address } from "../src/types/Address";
import { ChainId } from "../src/types/ChainId";
import { setAlchemy, setProvider } from "../src";

async function main() {
  setProvider(
    ChainId.BASE_MAINNET,
    "https://base-mainnet.g.alchemy.com/v2/417Bai5xbmYuDAstqQaX9XS6IpMGgVvB",
  );
  setAlchemy(ChainId.BASE_MAINNET, {
    apiKey: "417Bai5xbmYuDAstqQaX9XS6IpMGgVvB",
  });
  const details = await getDetailsFromTxHash({
    txHash: TransactionHash.ofStringOrThrow(
      "0x89dcff786e20ae68589fe1632622485b8c7114f2b2c444dcf6f8c1a47fcd55e3",
    ),
    safeAddress: Address.ofStringOrThrow(
      "0xEF108D02C58Ca42b587F46E39ef9Ec9da4564833",
    ),
    chainId: ChainId.ofIntOrThrow(BigInt(8453)),
  });
  console.log(JSON.stringify(details));
}

main();

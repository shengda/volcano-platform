import { memoize } from "../../helpers/memoize";
import {
  NATIVE_CURRENCY_ADDRESS,
  getAlchemy,
  getProvider,
} from "@fountain/protocol-sdk";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { SUPPORTED_NETWORKS } from "@fountain/protocol-sdk/src/networks";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { ERC20__factory } from "@fountain/solidity";
import BN from "bignumber.js";

const { f: getNativeBalance } = memoize(
  async function (chainId: ChainId, safeAddress: Address) {
    const alchemy = getAlchemy(chainId);
    if (!alchemy) throw new Error("Alchemy not set");
    const nativeBalance = await alchemy.core.getBalance(safeAddress);
    return {
      asset: {
        symbol: "ETH",
        name: "Ethereum",
        contractAddress: NATIVE_CURRENCY_ADDRESS,
        decimals: 18,
        chainId: chainId,
      },
      assetBalance: nativeBalance.toString(),
    };
  },
  { timeoutMs: 10_000 },
);

const getDecimals = async (
  existingDecimals: number | undefined | null,
  chainId: ChainId,
  tokenAddress: Address,
) => {
  if (existingDecimals) {
    return existingDecimals;
  }
  try {
    const provider = getProvider(chainId);
    if (provider) {
      return Number(
        await ERC20__factory.connect(tokenAddress, provider).decimals(),
      );
    }
  } catch (e) {
    LOG.error("Error getting decimals", { error: e });
  }
  return null;
};

const getSymbol = async (
  existingSymbol: string | undefined | null,
  chainId: ChainId,
  tokenAddress: Address,
) => {
  if (existingSymbol) {
    return existingSymbol;
  }
  try {
    const provider = getProvider(chainId);
    if (provider) {
      return await ERC20__factory.connect(tokenAddress, provider).symbol();
    }
  } catch (e) {
    LOG.error("Error getting decimals", { error: e });
  }
  return null;
};

interface Balance {
  asset: {
    symbol: string;
    name: string;
    decimals: number;
    contractAddress: Address;
    chainId: ChainId;
  };
  assetBalance: string;
}

const { f: getTokenBalances } = memoize(
  async function (chainId: ChainId, safeAddress: Address) {
    const alchemy = getAlchemy(chainId);
    if (!alchemy) throw new Error("Alchemy not set");
    const tokenBalances: Balance[] = [];
    const tokenInfo = await alchemy.core.getTokenBalances(safeAddress);

    for (const token of tokenInfo.tokenBalances) {
      const tokenBalance = new BN(token.tokenBalance || 0);
      if (tokenBalance.isZero()) {
        continue;
      }

      const tokenAddress = Address.ofStringOrThrow(token.contractAddress);
      const metadata = await getTokenMetadata(chainId, tokenAddress);

      const decimalsPromise = getDecimals(
        metadata.decimals,
        chainId,
        tokenAddress,
      );
      const symbolPromise = getSymbol(metadata.symbol, chainId, tokenAddress);

      const [decimals, symbol] = await Promise.all([
        decimalsPromise,
        symbolPromise,
      ]);

      if (!decimals) {
        continue;
      }

      tokenBalances.push({
        asset: {
          symbol: symbol ?? "UNK",
          name: metadata.name ?? "Unknown",
          decimals,
          contractAddress: Address.ofStringOrThrow(token.contractAddress),
          chainId: chainId,
        },
        assetBalance: tokenBalance.toString(),
      });
    }
    return tokenBalances;
  },
  {
    timeoutMs: 10_000,
  },
);

const { f: getTokenMetadata } = memoize(
  async function (chainId: ChainId, contractAddress: Address) {
    const alchemy = getAlchemy(chainId);
    if (!alchemy) throw new Error("Alchemy not set");
    return alchemy.core.getTokenMetadata(contractAddress);
  },
  { timeoutMs: 360_000 },
);

export const { f: getAssetMetadata } = memoize(
  async function (chainId: ChainId, assetAddress: Address) {
    if (assetAddress === NATIVE_CURRENCY_ADDRESS) {
      const network = SUPPORTED_NETWORKS.find(
        (network) => network.chainId.toString() === chainId.toString(),
      );
      // NOTE: this assumes the first token in our network list is the native token
      const nativeToken = network?.tokens.tokens[0];
      if (!nativeToken) return;
      return {
        name: nativeToken.name,
        symbol: nativeToken.symbol,
        decimals: nativeToken.decimals,
        logo: nativeToken.logoURI,
      };
    } else {
      return getTokenMetadata(chainId, assetAddress);
    }
  },
  { timeoutMs: 360_000 },
);

export const loadBalances = async (chainId: ChainId, address: Address) => {
  const nativeBalance = await getNativeBalance(chainId, address);
  const tokenBalances = await getTokenBalances(chainId, address);
  const balances: Balance[] = [nativeBalance, ...tokenBalances];
  return balances;
};

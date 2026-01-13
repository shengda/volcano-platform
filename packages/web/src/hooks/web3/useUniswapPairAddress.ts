import { getAssetInformation } from "../../utils/assets";
import { useTokenByAddress } from "./useTokenByAddress";
import { TokenBasicInfo } from "@fountain/protocol-sdk";
import { isAddress } from "ethers";
import { useMemo } from "react";
import { useAccount, useReadContracts } from "wagmi";

type UseUniswapPairReturnType = {
  token0?: TokenBasicInfo;
  token1?: TokenBasicInfo;
  isValid?: boolean;
  isLoading: boolean;
};

export function useUniswapPairAddress(
  address: `0x${string}` | undefined,
  _chainId?: number | string,
): UseUniswapPairReturnType {
  const { chainId: connectedChain } = useAccount();
  const chainId = useMemo(
    () => +(_chainId ?? connectedChain ?? "1"),
    [_chainId, connectedChain],
  );
  const { data, isLoading } = useReadContracts(
    isAddress(address)
      ? {
          contracts: [
            {
              abi,
              address,
              functionName: "token0",
              chainId,
            },
            {
              abi,
              address,
              functionName: "token1",
              chainId,
            },
            {
              abi,
              address,
              functionName: "getReserves",
              chainId,
            },
          ],
        }
      : undefined,
  );

  const validationData = useMemo(() => {
    if (!data) return {};
    const [token0Res, token1Res, reservesRes] = data;
    if (
      token0Res.status === "failure" ||
      token1Res.status === "failure" ||
      reservesRes.status === "failure"
    )
      return { isValid: false };

    return {
      token0Address: token0Res.result,
      token1Address: token1Res.result,
      reserves: reservesRes.result,
      isValid: true,
    };
  }, [data]);

  const token0Static = useMemo(() => {
    if (!validationData.token0Address) return undefined;
    return getAssetInformation(
      String(chainId ?? 1),
      validationData.token0Address,
    ) as TokenBasicInfo;
  }, [chainId, validationData.token0Address]);

  const token1Static = useMemo(() => {
    if (!validationData.token1Address) return undefined;
    return getAssetInformation(
      String(chainId ?? 1),
      validationData.token1Address,
    ) as TokenBasicInfo;
  }, [chainId, validationData.token1Address]);

  const token0Onchain = useTokenByAddress(
    validationData.token0Address
      ? {
          address: validationData.token0Address,
          chainId,
        }
      : undefined,
  );
  const token1Onchain = useTokenByAddress(
    validationData.token1Address
      ? {
          address: validationData.token1Address,
          chainId,
        }
      : undefined,
  );

  return useMemo((): UseUniswapPairReturnType => {
    if (token0Onchain.isLoading || token1Onchain.isLoading || isLoading)
      return { isLoading: true };
    if (!token0Onchain.token || !token1Onchain.token || !validationData.isValid)
      return {
        isLoading: false,
        isValid: false,
      };

    return {
      token0: {
        address: token0Onchain.token.address,
        decimals: token0Onchain.token.decimals,
        logoURI: token0Static?.logoURI,
        name: token0Onchain.token.name,
        symbol: token0Onchain.token.symbol,
      },
      token1: {
        address: token1Onchain.token.address,
        decimals: token1Onchain.token.decimals,
        logoURI: token1Static?.logoURI,
        name: token1Onchain.token.name,
        symbol: token1Onchain.token.symbol,
      },
      isValid: true,
      isLoading: false,
    };
  }, [
    isLoading,
    token0Onchain,
    token0Static?.logoURI,
    token1Onchain,
    token1Static?.logoURI,
    validationData.isValid,
  ]);
}

const abi = [
  {
    constant: true,
    inputs: [],
    name: "getReserves",
    outputs: [
      {
        internalType: "uint112",
        name: "reserve0",
        type: "uint112",
      },
      {
        internalType: "uint112",
        name: "reserve1",
        type: "uint112",
      },
      {
        internalType: "uint32",
        name: "blockTimestampLast",
        type: "uint32",
      },
    ],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
  {
    constant: true,
    inputs: [],
    name: "token0",
    outputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
  {
    constant: true,
    inputs: [],
    name: "token1",
    outputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
] as const;

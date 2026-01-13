import { ChainId } from "../../types/ChainId";
import {
  OnchainResolverNode,
  priceTriggerResolverABI,
  RESOLVER_NODE_BALANCE_TAG,
  RESOLVER_NODE_GAS_PRICE_TAG,
  RESOLVER_NODE_OPERATOR_TAG,
  RESOLVER_NODE_ORACLE_PRICE_TAG,
} from "../types";
import {
  BalanceResolver,
  CONDITION_TO_BIGINT,
  CONDITIONS,
  OraclePriceResolver,
  ResolverNode,
} from "./types";
import { getContractAddress, NULL_ADDRESS } from "../..";
import { ethers } from "ethers";
import { decodeAbiParameters, encodeAbiParameters } from "viem";
import { Address } from "../../types/Address";

const defaultAbiCoder = ethers.AbiCoder.defaultAbiCoder();

export const encodeOnchainResolver = (
  chainId: ChainId,
  node: ResolverNode,
): OnchainResolverNode => {
  switch (node.type) {
    case RESOLVER_NODE_BALANCE_TAG:
      // Balance resolver node is always Operand
      return {
        logicType: "OPERAND",
        operand: {
          resolver: getContractAddress(chainId, "balanceTriggerResolver"),
          resolverArgs: encodeOnchainBalanceResolverArgs(node.resolvers),
        },
        childrenIndexes: [],
      };
    case RESOLVER_NODE_GAS_PRICE_TAG:
      return {
        logicType: "OPERAND",
        operand: {
          resolver: getContractAddress(chainId, "gasPriceTriggerResolver"),
          resolverArgs: encodeOnchainGasPriceTriggerResolverArgs(
            node.maxGasPrice,
          ),
        },
        childrenIndexes: [],
      };
    case RESOLVER_NODE_ORACLE_PRICE_TAG:
      return {
        logicType: "OPERAND",
        operand: {
          resolver: getContractAddress(chainId, "priceTriggerResolver"),
          resolverArgs: encodeOnchainPriceTriggerResolverArgs(node.resolvers),
        },
        childrenIndexes: [],
      };
    case RESOLVER_NODE_OPERATOR_TAG:
      return {
        logicType: node.logicType,
        operand: {
          resolver: NULL_ADDRESS,
          resolverArgs: "0x",
        },
        childrenIndexes: node.childrenIndex,
      };
    default:
      throw new Error(
        `Resolver not supported for on-chain automations: ${node}`,
      );
  }
};

export const encodeOnchainBalanceResolverArgs = (
  resolvers: BalanceResolver[],
): string => {
  const encoded = defaultAbiCoder.encode(
    ["tuple(address, address, uint256, uint8)[]"],
    [
      resolvers.map((resolver) => [
        resolver.target,
        resolver.token,
        resolver.threshold,
        CONDITION_TO_BIGINT[resolver.condition],
      ]),
    ],
  );

  return encoded;
};

export const decodeOnchainBalanceResolverArgs = (
  args: string,
): BalanceResolver[] => {
  const decoded = defaultAbiCoder.decode(
    ["tuple(address, address, uint256, uint8)[]"],
    args,
  );

  return decoded[0].map((resolver) => {
    const condition = CONDITIONS[resolver[3]];
    if (condition === undefined) {
      // need to throw here so as a means to ensure we decode correctly
      // i have seen a case where when we didnt check this it successfully decoded a price trigger as a balance trigger
      throw new Error(`Unknown condition: ${resolver[3]}`);
    }
    return {
      target: Address.ofStringOrThrow(resolver[0]),
      token: Address.ofStringOrThrow(resolver[1]),
      threshold: BigInt(resolver[2]),
      condition,
    };
  });
};

export const encodeOnchainGasPriceTriggerResolverArgs = (
  maxGasPrice: bigint,
) => {
  return encodeAbiParameters(
    [{ name: "maxGasPrice", type: "uint256" }],
    [maxGasPrice],
  );
};

export const decodeOnchainGasPriceTriggerResolverArgs = (
  args: `0x${string}`,
) => {
  return decodeAbiParameters([{ name: "maxGasPrice", type: "uint256" }], args);
};

export const encodeOnchainPriceTriggerResolverArgs = (
  resolvers: OraclePriceResolver[],
) => {
  return encodeAbiParameters(priceTriggerResolverABI[0].inputs, [
    resolvers.map((res) => ({
      ...res,
      quoteAsset: res.inputToken,
      baseAsset: res.outputToken,
      condition: +CONDITION_TO_BIGINT[res.condition].toString(),
    })),
  ]);
};

export const decodeOnchainPriceTriggerResolverArgs = (
  args: `0x${string}`,
): OraclePriceResolver[] => {
  return decodeAbiParameters(priceTriggerResolverABI[0].inputs, args)[0].map(
    (r) => {
      return {
        ...r,
        inputToken: Address.ofStringOrThrow(r.quoteAsset),
        outputToken: Address.ofStringOrThrow(r.baseAsset),
        oracle: Address.ofStringOrThrow(r.oracle),
        condition: CONDITIONS[r.condition]!,
      };
    },
  );
};

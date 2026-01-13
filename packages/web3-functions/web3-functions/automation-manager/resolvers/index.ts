import { validateLiFiPriceResolver } from "./lifiPriceResolver";
import { validateOnchainResolver } from "./onchainResolver";

import {
  AND,
  OR,
  OffchainResolverNode,
  OffchainResolverTree,
  OffchainResolverTreeSchema,
  OPERAND,
  RESOLVER_NODE_ZERO_EX_PRICE_TAG,
  RESOLVER_NODE_ONCHAIN_TAG,
  RESOLVER_NODE_ALWAYS_TRUE,
  RESOLVER_NODE_LIFI_PRICE_TAG,
  RESOLVER_NODE_RECEIVED_RECENTLY_TAG,
  RESOLVER_NODE_HEALTH_FACTOR_TAG,
} from "./types";
import { StaticJsonRpcProvider } from "@ethersproject/providers";
import { validateZeroExPriceResolver } from "./zeroExPriceResolver";
import { Provider } from "ethers";
import { GelatoSecrets } from "../types";
import { validateRecentlyReceived } from "./receivedRecently";
import { validateHealthFactor } from "./healthFactor";

const checkResolverNode = async (
  node: OffchainResolverNode,
  provider: StaticJsonRpcProvider | Provider,
  secrets?: GelatoSecrets,
): Promise<boolean> => {
  if (node.logicType != OPERAND) {
    throw new Error(`Invalid resolver node: ${node}`);
  }
  switch (node.operand.resolver) {
    case RESOLVER_NODE_ONCHAIN_TAG:
      if (!node.operand.triggerResolverAddress) {
        throw new Error("Did not provide a triggerResolverAddress for node");
      }
      return await validateOnchainResolver(
        node.operand.resolverArgs,
        node.operand.triggerResolverAddress,
        provider,
      );
    case RESOLVER_NODE_LIFI_PRICE_TAG:
      return await validateLiFiPriceResolver(
        node.operand.resolverArgs,
        secrets,
      );
    case RESOLVER_NODE_ZERO_EX_PRICE_TAG:
      return validateZeroExPriceResolver({
        resolverArgs: node.operand.resolverArgs,
        secrets,
      });

    case RESOLVER_NODE_RECEIVED_RECENTLY_TAG:
      return validateRecentlyReceived(node.operand.resolverArgs, provider);

    case RESOLVER_NODE_HEALTH_FACTOR_TAG:
      return validateHealthFactor(node.operand.resolverArgs, provider);

    case RESOLVER_NODE_ALWAYS_TRUE:
      return true;

    default:
      throw new Error(`Unknown resolver: ${node.operand.resolver}`);
  }
};

const checkResolverTree = async (
  tree: OffchainResolverTree,
  index: number,
  provider: StaticJsonRpcProvider | Provider,
  secrets?: GelatoSecrets,
): Promise<boolean> => {
  const node = tree[index];
  if (!node) {
    throw new Error(`Node at index ${index} not found`);
  }
  switch (node.logicType) {
    case OPERAND:
      return await checkResolverNode(node, provider, secrets);

    case AND:
      for (let i = 0; i < node.childrenIndexes.length; i++) {
        if (
          !(await checkResolverTree(
            tree,
            node.childrenIndexes[i]!,
            provider,
            secrets,
          ))
        ) {
          return false;
        }
      }
      return true;
    case OR:
      for (let i = 0; i < node.childrenIndexes.length; i++) {
        if (
          await checkResolverTree(
            tree,
            node.childrenIndexes[i]!,
            provider,
            secrets,
          )
        ) {
          return true;
        }
      }
      return false;
    default:
      throw new Error("Logic type not recognized");
  }
};

export const checkResolverTreeArgs = async (
  resolverTreeArgs: string,
  provider: StaticJsonRpcProvider | Provider,
  secrets?: GelatoSecrets,
): Promise<boolean> => {
  const offchainResolverTree = OffchainResolverTreeSchema.parse(
    JSON.parse(resolverTreeArgs),
  );
  // if there are no nodes, then it will by def pass the check
  if (!offchainResolverTree.length) {
    console.warn("No nodes in resolver tree, returning true");
    return true;
  }
  return await checkResolverTree(offchainResolverTree, 0, provider, secrets);
};

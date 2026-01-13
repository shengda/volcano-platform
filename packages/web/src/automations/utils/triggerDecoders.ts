import { generateRandomString } from "../../lib/utils";
import {
  AddressType,
  createUnknownExternalAddress,
  getAddressFromAddressType,
} from "../../utils/addresses";
import {
  AugmentedBalanceResolver,
  AugmentedReceivedRecentlyResolver,
  TriggersEditorUINode,
} from "../transaction-builder/triggers-editor/triggers.types";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import {
  getContractTypeFromAddress,
  NULL_ADDRESS,
} from "@fountain/protocol-sdk";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import {
  automationManagerABI,
  decodeOffChainHealthFactorTriggerResolverArgs,
  decodeOffChainLifiPriceTriggerResolverArgs,
  decodeOffChainReceivedRecentlyTriggerResolverArgs,
  decodeOffChainZeroExPriceTriggerResolverArgs,
  decodeOnchainBalanceResolverArgs,
  decodeOnchainGasPriceTriggerResolverArgs,
  decodeOnchainPriceTriggerResolverArgs,
  NUMBER_TO_LOGIC_TYPE,
  RESOLVER_NODE_OPERATOR_TAG,
} from "@fountain/protocol-sdk/src/automations";
import {
  OffchainResolverNode,
  RESOLVER_NODE_HEALTH_FACTOR_TAG,
  RESOLVER_NODE_LIFI_PRICE_TAG,
  RESOLVER_NODE_ONCHAIN_TAG,
  RESOLVER_NODE_RECEIVED_RECENTLY_TAG,
  RESOLVER_NODE_ZERO_EX_PRICE_TAG,
} from "@fountain/web3-functions/web3-functions/automation-manager/resolvers/types";
import { ContractFunctionArgs } from "viem";

type AutomationRequest = ContractFunctionArgs<
  typeof automationManagerABI,
  "payable" | "nonpayable",
  "createAutomation"
>["0"];
type OnchainResolverNode = AutomationRequest["triggerResolverTree"][number];

export const decodeOnchainTriggers = ({
  nodes,
  current,
  chainId,
  tokens,
  walletsAndSafes,
}: {
  nodes: readonly OnchainResolverNode[];
  current: OnchainResolverNode;
  chainId: string | number;
  tokens: readonly TokenBasicInfo[];
  walletsAndSafes: AddressType[];
}): TriggersEditorUINode => {
  if (current.operand.resolver === NULL_ADDRESS) {
    // this is an operator
    const logicType = NUMBER_TO_LOGIC_TYPE[current.logicType];
    if (!logicType) throw new Error(`Unknown logic type: ${current.logicType}`);
    return {
      id: generateRandomString(),
      logicType,
      type: "operator_resolver_node",
      children: current.childrenIndexes.map((childIndex) => {
        const child = nodes[childIndex];
        if (!child) throw new Error(`Child not found for index: ${childIndex}`);
        return decodeOnchainTriggers({
          nodes,
          current: child,
          tokens,
          walletsAndSafes,
          chainId,
        });
      }),
    };
  }

  // try to decode as gas price trigger
  try {
    const contractType = getContractTypeFromAddress(
      chainId,
      current.operand.resolver,
    );

    if (contractType === "gasPriceTriggerResolver") {
      return {
        type: "gas_price_resolver_node",
        id: generateRandomString(),
        resolver: {
          amount: decodeOnchainGasPriceTriggerResolverArgs(
            current.operand.resolverArgs,
          )[0],
        },
      };
    }
  } catch (e) {
    // not a gas price trigger, do nothing
  }

  // try to decode as balance trigger
  try {
    const decoded = decodeOnchainBalanceResolverArgs(
      current.operand.resolverArgs,
    );
    if (decoded.length === 0) throw new Error("Empty balance resolver");
    const resolvers = decoded.map((r): AugmentedBalanceResolver => {
      const token = tokens.find(
        (t) => t.address.toLowerCase() === r.token.toLowerCase(),
      );
      if (!token) throw new Error("Token not found");
      const walletOrSafe = walletsAndSafes.find(
        (w) =>
          getAddressFromAddressType(w)?.toLowerCase() ===
          r.target.toLowerCase(),
      );
      return {
        condition: r.condition,
        threshold: r.threshold,
        token,
        target: walletOrSafe ?? createUnknownExternalAddress(r.target),
      };
    });

    // TODO: support multiple resolvers
    const [resolver] = resolvers;
    if (!resolver) throw new Error("Missing balance trigger resolver");
    return {
      type: "balance_resolver_node",
      id: generateRandomString(),
      resolver,
    };
  } catch (e) {
    // do nothing
  }

  // try to decode as price trigger resolver
  try {
    const resolvers = decodeOnchainPriceTriggerResolverArgs(
      current.operand.resolverArgs,
    );
    if (resolvers.length === 0) throw new Error("Empty price resolver");

    // TODO: support multiple price resolvers
    const [resolver] = resolvers;
    if (!resolver) throw new Error("Missing balance trigger resolver");
    return {
      type: "oracle_price_resolver_node",
      id: generateRandomString(),
      resolver,
    };
  } catch (e) {
    // do nothing
  }

  throw new Error("Invalid resolver");
};

export const decodeOffchainTriggers = ({
  nodes,
  current,
  chainId,
  tokens,
  walletsAndSafes,
}: {
  nodes: readonly OffchainResolverNode[];
  current: OffchainResolverNode;
  chainId: string | number;
  tokens: readonly TokenBasicInfo[];
  walletsAndSafes: AddressType[];
}): TriggersEditorUINode => {
  switch (current.operand.resolver) {
    case RESOLVER_NODE_OPERATOR_TAG: {
      const logicType = NUMBER_TO_LOGIC_TYPE[current.logicType];
      if (!logicType)
        throw new Error(`Unknown logic type: ${current.logicType}`);
      return {
        id: generateRandomString(),
        logicType,
        type: RESOLVER_NODE_OPERATOR_TAG,
        children: current.childrenIndexes.map((childIndex) => {
          const child = nodes[childIndex];
          if (!child)
            throw new Error(`Child not found for index: ${childIndex}`);
          return decodeOffchainTriggers({
            nodes,
            current: child,
            tokens,
            walletsAndSafes,
            chainId,
          });
        }),
      };
    }
    case RESOLVER_NODE_ONCHAIN_TAG:
      return decodeOnchainTriggers({
        // might be able to even get away with having this empty, but for safety
        // tyring to just include the onchain tags
        nodes: nodes
          .filter((node) => node.operand.resolver === RESOLVER_NODE_ONCHAIN_TAG)
          .map(mapOffChainTriggerToOnChain),
        current: mapOffChainTriggerToOnChain(current),
        chainId,
        tokens,
        walletsAndSafes,
      });
    case RESOLVER_NODE_RECEIVED_RECENTLY_TAG: {
      const decodedRaw = decodeOffChainReceivedRecentlyTriggerResolverArgs(
        current.operand.resolverArgs,
      );

      let receiver: AddressType | null = null;
      for (const walletOrSafe of walletsAndSafes) {
        if (
          getAddressFromAddressType(walletOrSafe)?.toLowerCase() ===
          decodedRaw.receiver.toLowerCase()
        ) {
          receiver = walletOrSafe;
          break;
        }
      }
      if (!receiver) throw new Error("Missing receiver");
      const augmentedDecoded: AugmentedReceivedRecentlyResolver = {
        ...decodedRaw,
        token: requireNotNullish(
          tokens.find(
            (t) => t.address.toLowerCase() === decodedRaw.token.toLowerCase(),
          ),
        ),
        receiver,
      };

      return {
        id: generateRandomString(),
        type: RESOLVER_NODE_RECEIVED_RECENTLY_TAG,
        resolver: augmentedDecoded,
      };
    }
    case RESOLVER_NODE_LIFI_PRICE_TAG:
      return {
        id: generateRandomString(),
        type: RESOLVER_NODE_LIFI_PRICE_TAG,
        resolver: decodeOffChainLifiPriceTriggerResolverArgs(
          current.operand.resolverArgs,
        ),
      };
    case RESOLVER_NODE_ZERO_EX_PRICE_TAG:
      return {
        id: generateRandomString(),
        type: RESOLVER_NODE_ZERO_EX_PRICE_TAG,
        resolver: decodeOffChainZeroExPriceTriggerResolverArgs(
          current.operand.resolverArgs,
        ),
      };
    case RESOLVER_NODE_HEALTH_FACTOR_TAG:
      return {
        id: generateRandomString(),
        type: RESOLVER_NODE_HEALTH_FACTOR_TAG,
        resolver: decodeOffChainHealthFactorTriggerResolverArgs(
          current.operand.resolverArgs,
        ),
      };
    default:
      throw new Error(`Unknown resolver: ${current.operand.resolver}`);
  }
};

const mapOffChainTriggerToOnChain = (
  node: OffchainResolverNode,
): OnchainResolverNode => {
  if (node.operand.triggerResolverAddress === undefined) {
    throw new Error("Onchain trigger resolver address is required");
  }

  return {
    logicType: node.logicType,
    operand: {
      resolver: node.operand.triggerResolverAddress,
      resolverArgs: node.operand.resolverArgs as `0x${string}`,
    },
    childrenIndexes: node.childrenIndexes,
  };
};

import { ScheduleSettings } from "../transaction-builder/ScheduleEditor";
import { TransactionBuilderTask } from "../transaction-builder/tasks-editor/tasks.types";
import { TriggersEditorUINode } from "../transaction-builder/triggers-editor/triggers.types";
import { FlatTriggersTree } from "../types";
import {
  flattenTriggersTree,
  isOffchainAutomationRequired,
} from "../utils/automation";
import {
  encodeOffchainResolver,
  encodeOnchainResolver,
} from "@fountain/protocol-sdk/src/automations";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const validResolver = (node: TriggersEditorUINode) => {
  if (node.type === "operator_resolver_node") {
    return node.children.some((child) => validResolver(child));
  }
  return !!node.resolver;
};

export const getTriggersAreSelected = ({
  schedule,
  triggersTree,
}: {
  schedule: ScheduleSettings;
  triggersTree: TriggersEditorUINode | undefined;
}) => {
  if (schedule.type === "instant" || schedule.type === "hypernative")
    return true;

  return !triggersTree || validResolver(triggersTree);
};

export const getFlattenedTriggersTree = ({
  schedule,
  triggersTree,
  chainId,
  safeAddress,
  tasks,
}: {
  schedule: ScheduleSettings;
  triggersTree: TriggersEditorUINode | undefined;
  chainId: ChainId | undefined;
  safeAddress: Address | undefined;
  tasks: TransactionBuilderTask[];
}): FlatTriggersTree => {
  try {
    if (schedule.type === "instant") return { nodes: [], type: "instant" };
    if (!triggersTree) return { nodes: [], type: "none" };
    if (
      !getTriggersAreSelected({
        schedule,
        triggersTree,
      })
    )
      return { nodes: [], type: "never" };
    if (!chainId) throw new Error("Chain not selected");

    if (isOffchainAutomationRequired(triggersTree, tasks)) {
      const { nodes } = flattenTriggersTree(
        chainId,
        safeAddress,
        triggersTree,
        [],
        encodeOffchainResolver,
      );
      return {
        nodes,
        type: "offchain",
      };
    } else {
      const { nodes } = flattenTriggersTree(
        chainId,
        safeAddress,
        triggersTree,
        [],
        encodeOnchainResolver,
      );
      return {
        nodes,
        type: "onchain",
      };
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn(e);
    return {
      nodes: [],
      type: "never",
      error: (e as Error).message ?? "Failed to flatten triggers tree",
    };
  }
};

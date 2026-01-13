import { Button } from "../../../components/ui/Button";
import { Switch } from "../../../components/ui/Switch";
import { generateRandomString } from "../../../lib/utils";
import { SafeWithBalanceAndPolicies } from "../../../safes/types";
import { BalanceTriggerEditor } from "./BalanceTriggerEditor";
import { GasTriggerEditor } from "./GasTriggerEditor";
import { HealthFactorTriggerEditor } from "./HealthFactorTriggerEditor";
import { LiFiPriceTriggerEditor } from "./LiFiPriceTriggerEditor";
import { OperatorTriggerEditor } from "./OperatorTriggerEditor";
import { OraclePriceTriggerEditor } from "./OraclePriceTriggerEditor";
import { ReceivedRecentlyTriggerEditor } from "./ReceivedRecentlyTriggerEditor";
import { ZeroExPriceTriggerEditor } from "./ZeroExPriceTriggerEditor";
import { SupportedTriggerType, TriggersEditorUINode } from "./triggers.types";
import { unreachable } from "@fountain/common/src/Assert";
import {
  RESOLVER_NODE_BALANCE_TAG,
  RESOLVER_NODE_GAS_PRICE_TAG,
  RESOLVER_NODE_OPERATOR_TAG,
  RESOLVER_NODE_ORACLE_PRICE_TAG,
} from "@fountain/protocol-sdk/src/automations";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  RESOLVER_NODE_HEALTH_FACTOR_TAG,
  RESOLVER_NODE_LIFI_PRICE_TAG,
  RESOLVER_NODE_RECEIVED_RECENTLY_TAG,
  RESOLVER_NODE_ZERO_EX_PRICE_TAG,
} from "@fountain/web3-functions/web3-functions/automation-manager/resolvers/types";
import { PlusIcon } from "@heroicons/react/24/outline";
import { useCallback } from "react";
import { toast } from "sonner";

type BaseTriggersEditorProps = {
  chainId: ChainId | undefined;
  triggersTree?: TriggersEditorUINode;
  viewOnly?: boolean;
  onChange?: (triggers?: TriggersEditorUINode) => void;
};

type TriggersEditorProps = BaseTriggersEditorProps &
  (
    | {
        safe: SafeWithBalanceAndPolicies | undefined;
        isTemplate?: false;
      }
    | {
        safe?: undefined;
        isTemplate: true;
      }
  );

/**
 * given an id and the data to replace, traverses the tree
 * until it finds the node with the id and replaces it with the new data
 */
const findAndUpdateTree = (
  id: string,
  node: TriggersEditorUINode,
  currentNode: TriggersEditorUINode,
) => {
  if (currentNode.id === id) return node;

  if ("children" in currentNode) {
    const newChildren = currentNode.children.map((child) =>
      findAndUpdateTree(id, node, child),
    );
    if (newChildren.length === 0) return null; // all children removed, remove the parent node as well
    return { ...currentNode, children: newChildren };
  }

  return currentNode;
};

/**
 * Recursively finds the node to be deleted. When found, it returns null
 * to signal the parent to remove the node from its children.
 */
const findAndDeleteNode = (
  id: string,
  currentNode: TriggersEditorUINode,
  isRoot = false,
): TriggersEditorUINode | null => {
  if (currentNode.id === id) return null;
  if ("children" in currentNode) {
    const newChildren = currentNode.children
      .map((child) => findAndDeleteNode(id, child))
      .filter((x) => x !== null) as TriggersEditorUINode[];

    // if root node is down to 1 child, we move the last child to root
    if (newChildren.length === 1 && isRoot) {
      const lastChild = newChildren[0];
      if (lastChild) return lastChild;
    }

    // all children deleted, delete this node
    if (newChildren.length === 0) return null;
    return { ...currentNode, children: newChildren };
  }
  return currentNode;
};

const findAndMoveNode = (
  id: string,
  direction: "up" | "down",
  currentNode: TriggersEditorUINode,
): TriggersEditorUINode => {
  if ("children" in currentNode) {
    const targetIndex = currentNode.children.findIndex(
      (child) => child.id === id,
    );
    // cant find id at this level, search in children
    if (targetIndex === -1)
      return {
        ...currentNode,
        children: currentNode.children.map((child) =>
          findAndMoveNode(id, direction, child),
        ),
      };

    const newChildren = [...currentNode.children];

    if (direction === "up") {
      if (targetIndex === 0) return currentNode;
      const targetNode = newChildren[targetIndex];
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      newChildren[targetIndex] = newChildren[targetIndex - 1];
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      newChildren[targetIndex - 1] = targetNode;
      return { ...currentNode, children: newChildren };
    } else {
      if (targetIndex === newChildren.length - 1) return currentNode;
      const targetNode = newChildren[targetIndex];
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      newChildren[targetIndex] = newChildren[targetIndex + 1];
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      newChildren[targetIndex + 1] = targetNode;
      return { ...currentNode, children: newChildren };
    }
  }

  return currentNode;
};

export const TriggersEditor: React.FC<TriggersEditorProps> = ({
  safe,
  chainId,
  viewOnly,
  triggersTree,
  onChange,
  isTemplate,
}) => {
  const handleAddTrigger = useCallback(
    (
      type:
        | typeof RESOLVER_NODE_BALANCE_TAG
        | typeof RESOLVER_NODE_OPERATOR_TAG,
    ) => {
      const id = generateRandomString();
      let newNode: TriggersEditorUINode;
      switch (type) {
        case RESOLVER_NODE_BALANCE_TAG: {
          newNode = {
            id,
            type: RESOLVER_NODE_BALANCE_TAG,
            resolver: null,
          };
          break;
        }
        case RESOLVER_NODE_OPERATOR_TAG: {
          newNode = {
            id,
            type: RESOLVER_NODE_OPERATOR_TAG,
            logicType: "AND",
            // prefill with 1 node
            children: [
              {
                id: generateRandomString(),
                type: RESOLVER_NODE_BALANCE_TAG,
                resolver: null,
              },
            ],
          };
          break;
        }
        default:
          return;
      }
      if (!triggersTree) {
        onChange?.(newNode);
      } else {
        // root already exists, if its balance, we convert it to operator
        // then we add a new balance node
        let newTree = triggersTree;
        if (newTree.type !== RESOLVER_NODE_OPERATOR_TAG) {
          const operatorId = generateRandomString();
          newTree = {
            id: operatorId,
            type: RESOLVER_NODE_OPERATOR_TAG,
            logicType: "AND",
            children: [triggersTree],
          };
        }

        newTree.children.push(newNode);

        onChange?.({ ...newTree });
      }
    },
    [onChange, triggersTree],
  );

  const handleUpdateTree = useCallback(
    (node: TriggersEditorUINode) => {
      if (!triggersTree) return;
      const newTree = findAndUpdateTree(node.id, node, triggersTree);
      onChange?.({ ...newTree });
    },
    [onChange, triggersTree],
  );

  const handleDeleteNode = useCallback(
    (id: string) => {
      if (!triggersTree) return;
      const newTree = findAndDeleteNode(id, triggersTree, true);
      onChange?.(!newTree ? undefined : { ...newTree });
    },
    [onChange, triggersTree],
  );

  const handleMoveNode = useCallback(
    (id: string, direction: "up" | "down") => {
      if (!triggersTree) return;
      const newTree = findAndMoveNode(id, direction, triggersTree);
      onChange?.({ ...newTree });
    },
    [onChange, triggersTree],
  );

  const handleChangeTriggerType = useCallback(
    (id: string, value: SupportedTriggerType) => {
      switch (value) {
        case "balance":
          handleUpdateTree({
            id,
            type: RESOLVER_NODE_BALANCE_TAG,
            resolver: null,
          });
          break;
        case "gas_price":
          handleUpdateTree({
            id,
            type: RESOLVER_NODE_GAS_PRICE_TAG,
            resolver: null,
          });
          break;
        case "zero_ex_price":
          handleUpdateTree({
            id,
            type: RESOLVER_NODE_ZERO_EX_PRICE_TAG,
            resolver: null,
          });
          break;
        case "oracle_price":
          handleUpdateTree({
            id,
            type: RESOLVER_NODE_ORACLE_PRICE_TAG,
            resolver: null,
          });
          break;
        case "lifi_price":
          handleUpdateTree({
            id,
            type: RESOLVER_NODE_LIFI_PRICE_TAG,
            resolver: null,
          });
          break;
        case "health_factor":
          handleUpdateTree({
            id,
            type: RESOLVER_NODE_HEALTH_FACTOR_TAG,
            resolver: null,
          });
          break;

        case "received_recently":
          handleUpdateTree({
            id,
            type: RESOLVER_NODE_RECEIVED_RECENTLY_TAG,
            resolver: null,
          });
          break;
        default:
          return unreachable(value);
      }
    },
    [handleUpdateTree],
  );

  /**
   * recursively renders every nodes in this tree
   */
  const renderTree = useCallback(
    (
      node: TriggersEditorUINode,
      index: number,
      siblingsCount: number,
      parentId: string,
      isRoot = false,
    ) => {
      switch (node.type) {
        case RESOLVER_NODE_BALANCE_TAG:
          return (
            <BalanceTriggerEditor
              parentId={parentId}
              draggable={siblingsCount > 1}
              index={index}
              key={node.id}
              id={node.id}
              chainId={chainId}
              viewOnly={viewOnly}
              value={node.resolver ?? undefined}
              onChange={(id, value) => {
                handleUpdateTree({
                  type: RESOLVER_NODE_BALANCE_TAG,
                  id,
                  resolver: value,
                });
              }}
              onDelete={handleDeleteNode}
              onMoveDown={(id) => handleMoveNode(id, "down")}
              onMoveUp={(id) => handleMoveNode(id, "up")}
              onChangeTriggerType={handleChangeTriggerType}
            />
          );
        case RESOLVER_NODE_GAS_PRICE_TAG:
          return (
            <GasTriggerEditor
              draggable={siblingsCount > 1}
              id={node.id}
              key={node.id}
              index={index}
              parentId={parentId}
              value={node.resolver ?? undefined}
              chainId={chainId}
              onChange={(id, value) => {
                handleUpdateTree({
                  type: RESOLVER_NODE_GAS_PRICE_TAG,
                  id,
                  resolver: value,
                });
              }}
              viewOnly={viewOnly}
              onDelete={handleDeleteNode}
              onMoveDown={(id) => handleMoveNode(id, "down")}
              onMoveUp={(id) => handleMoveNode(id, "up")}
              onChangeTriggerType={handleChangeTriggerType}
            />
          );
        case RESOLVER_NODE_ORACLE_PRICE_TAG:
          return (
            <OraclePriceTriggerEditor
              draggable={siblingsCount > 1}
              id={node.id}
              key={node.id}
              index={index}
              parentId={parentId}
              chainId={chainId}
              value={node.resolver ?? undefined}
              onChange={(id, value) => {
                handleUpdateTree({
                  type: RESOLVER_NODE_ORACLE_PRICE_TAG,
                  id,
                  resolver: value,
                });
              }}
              viewOnly={viewOnly}
              onDelete={handleDeleteNode}
              onMoveDown={(id) => handleMoveNode(id, "down")}
              onMoveUp={(id) => handleMoveNode(id, "up")}
              onChangeTriggerType={handleChangeTriggerType}
            />
          );
        case RESOLVER_NODE_HEALTH_FACTOR_TAG:
          return (
            <HealthFactorTriggerEditor
              draggable={siblingsCount > 1}
              id={node.id}
              key={node.id}
              index={index}
              parentId={parentId}
              chainId={chainId}
              value={node.resolver ?? undefined}
              onChange={(id, value) => {
                handleUpdateTree({
                  type: RESOLVER_NODE_HEALTH_FACTOR_TAG,
                  id,
                  resolver: value,
                });
              }}
              viewOnly={viewOnly}
              onDelete={handleDeleteNode}
              onMoveDown={(id) => handleMoveNode(id, "down")}
              onMoveUp={(id) => handleMoveNode(id, "up")}
              onChangeTriggerType={handleChangeTriggerType}
            />
          );
        case RESOLVER_NODE_RECEIVED_RECENTLY_TAG:
          return (
            <ReceivedRecentlyTriggerEditor
              draggable={siblingsCount > 1}
              id={node.id}
              key={node.id}
              index={index}
              parentId={parentId}
              chainId={chainId}
              value={node.resolver ?? undefined}
              onChange={(id, value) => {
                handleUpdateTree({
                  type: RESOLVER_NODE_RECEIVED_RECENTLY_TAG,
                  id,
                  resolver: value,
                });
              }}
              viewOnly={viewOnly}
              onDelete={handleDeleteNode}
              onMoveDown={(id) => handleMoveNode(id, "down")}
              onMoveUp={(id) => handleMoveNode(id, "up")}
              onChangeTriggerType={handleChangeTriggerType}
            />
          );
        case RESOLVER_NODE_ZERO_EX_PRICE_TAG:
          return (
            <ZeroExPriceTriggerEditor
              draggable={siblingsCount > 1}
              chainId={chainId}
              id={node.id}
              key={node.id}
              index={index}
              parentId={parentId}
              viewOnly={viewOnly}
              value={node.resolver ?? undefined}
              onChange={(id, value) => {
                handleUpdateTree({
                  type: RESOLVER_NODE_ZERO_EX_PRICE_TAG,
                  id,
                  resolver: value,
                });
              }}
              onDelete={handleDeleteNode}
              onMoveDown={(id) => handleMoveNode(id, "down")}
              onMoveUp={(id) => handleMoveNode(id, "up")}
              onChangeTriggerType={handleChangeTriggerType}
            />
          );
        case RESOLVER_NODE_LIFI_PRICE_TAG:
          return (
            <LiFiPriceTriggerEditor
              draggable={siblingsCount > 1}
              id={node.id}
              key={node.id}
              index={index}
              parentId={parentId}
              safe={safe}
              chainId={chainId}
              viewOnly={viewOnly}
              value={node.resolver ?? undefined}
              onChange={(id, value) => {
                handleUpdateTree({
                  type: RESOLVER_NODE_LIFI_PRICE_TAG,
                  id,
                  resolver: value,
                });
              }}
              onDelete={handleDeleteNode}
              onMoveDown={(id) => handleMoveNode(id, "down")}
              onMoveUp={(id) => handleMoveNode(id, "up")}
              onChangeTriggerType={handleChangeTriggerType}
              isTemplate={isTemplate}
            />
          );
        case RESOLVER_NODE_OPERATOR_TAG:
          return (
            <OperatorTriggerEditor
              isRoot={isRoot}
              value={node}
              parentId={parentId}
              index={index}
              viewOnly={viewOnly}
              onChange={handleUpdateTree}
              onDelete={handleDeleteNode}
              onMoveDown={(id) => handleMoveNode(id, "down")}
              onMoveUp={(id) => handleMoveNode(id, "up")}
              childTriggers={node.children.map((child, index) => ({
                id: child.id,
                index,
                node: (
                  <div key={child.id} className="w-full">
                    {renderTree(child, index, node.children.length, node.id)}
                  </div>
                ),
              }))}
            />
          );
        default:
          return null;
      }
    },
    [
      safe,
      viewOnly,
      handleDeleteNode,
      handleChangeTriggerType,
      handleUpdateTree,
      handleMoveNode,
      chainId,
      isTemplate,
    ],
  );

  return (
    <div className="grid w-full gap-2 rounded-xl bg-white p-5">
      <div className="flex w-full items-center justify-between py-2">
        <h4 className="font-semibold text-headings">
          <span className={!triggersTree ? "opacity-50" : ""}>Conditions</span>{" "}
          <span className="text-sm font-normal text-muted">(Optional)</span>
        </h4>
        <Switch
          checked={!!triggersTree}
          disabled={viewOnly}
          onCheckedChange={(isChecked) => {
            if (!safe && !isTemplate) {
              toast.warning("Please select a safe first.");
            } else if (isChecked) {
              handleAddTrigger(RESOLVER_NODE_BALANCE_TAG);
            } else {
              onChange?.(undefined);
            }
          }}
        />
      </div>
      {!triggersTree ? null : renderTree(triggersTree, 0, 1, "root", true)}
      {!!triggersTree && (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="gap-2"
            type="button"
            disabled={viewOnly}
            onClick={() => handleAddTrigger(RESOLVER_NODE_BALANCE_TAG)}
          >
            <PlusIcon className="h-4 w-4" />
            <span>Add condition</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="gap-2"
            type="button"
            disabled={viewOnly}
            onClick={() => handleAddTrigger(RESOLVER_NODE_OPERATOR_TAG)}
          >
            <PlusIcon className="h-4 w-4" />
            <span>Add condition Group</span>
          </Button>
        </div>
      )}
    </div>
  );
};

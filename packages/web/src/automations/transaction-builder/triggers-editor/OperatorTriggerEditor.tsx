import { Button } from "../../../components/ui/Button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/Select";
import { cn, generateRandomString } from "../../../lib/utils";
import { DraggablePreviewCard } from "../DraggablePreviewCard";
import { OperatorResolverUINode, TriggersEditorUINode } from "./triggers.types";
import {
  LogicType,
  RESOLVER_NODE_BALANCE_TAG,
  RESOLVER_NODE_OPERATOR_TAG,
} from "@fountain/protocol-sdk/src/automations";
import { PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import React, { useCallback } from "react";

type Props = {
  childTriggers: { id: string; index: number; node: React.ReactNode }[];
  onChange?: (value: OperatorResolverUINode & { id: string }) => void;
  onDelete?: (id: string) => void;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  parentId: string;
  value: OperatorResolverUINode & { id: string };
  isRoot?: boolean;
  viewOnly?: boolean;
  index: number;
};

export const OperatorTriggerEditor: React.FC<Props> = ({
  childTriggers,
  viewOnly,
  onChange,
  onDelete,
  onMoveDown,
  onMoveUp,
  parentId,
  value,
  index,
  isRoot = false,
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
      onChange?.({
        ...value,
        children: [...value.children, newNode],
      });
    },
    [onChange, value],
  );

  return (
    <DraggablePreviewCard
      dragType={parentId}
      id={value.id}
      index={index}
      onMoveDown={onMoveDown}
      onMoveUp={onMoveUp}
      viewOnly={viewOnly}
    >
      <div
        className={cn("flex w-full flex-col", {
          "rounded-xl border-2 border-dashed border-purple-500 p-4": !isRoot,
        })}
      >
        <div className="flex w-full items-center justify-between">
          <div className="relative flex items-center">
            <div className="absolute top-1/2 h-1/2 w-0.5 bg-purple-500" />
            <div className="h-0.5 w-6 bg-purple-500" />
            <Select
              value={value.logicType}
              onValueChange={(newLogicType) => {
                onChange?.({ ...value, logicType: newLogicType as LogicType });
              }}
            >
              <SelectTrigger className="h-max max-w-20 rounded-full border-purple-500 bg-purple-500 text-xs font-bold text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="AND">And</SelectItem>
                <SelectItem value="OR">Or</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {!isRoot && (
            <div>
              <Button
                size="sm"
                variant="ghost"
                className="h-max w-max p-1 text-icon-error"
                onClick={onDelete?.bind(null, value.id)}
              >
                <TrashIcon className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
        <div>
          {childTriggers.map(({ id, node, index }) => {
            const isLastChild = index === childTriggers.length - 1;
            return (
              <div
                key={id}
                className={cn(
                  "relative flex w-full items-center justify-stretch",
                  {
                    "pb-3": !isLastChild,
                    "mt-5": index === 0,
                  },
                )}
              >
                <div
                  className={cn("absolute -top-5 w-0.5 bg-purple-500", {
                    "h-full": !isLastChild,
                    "h-[calc(50%+20px)]": isLastChild,
                  })}
                />
                <div className="h-0.5 w-6 bg-purple-500" />
                {node}
              </div>
            );
          })}
        </div>

        {!isRoot && (
          <div className="mt-2 flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="gap-2"
              type="button"
              disabled={viewOnly}
              onClick={() => handleAddTrigger(RESOLVER_NODE_BALANCE_TAG)}
            >
              <PlusIcon className="h-4 w-4" />
              <span>Add Trigger</span>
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
              <span>Add Trigger Group</span>
            </Button>
          </div>
        )}
      </div>
    </DraggablePreviewCard>
  );
};

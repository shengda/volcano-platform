import { Button } from "../../../components/ui/Button";
import { CustomAbi } from "../../../gql/generated/graphql";
import { cn, generateRandomString } from "../../../lib/utils";
import { SafeWithBalanceAndPolicies } from "../../../safes/types";
import { Tooltip } from "../../../ui/components/Tooltip";
import { TaskEditorProps, TaskEditor, BaseTaskEditorProps } from "./TaskEditor";
import {
  isSwapTask,
  TransactionBuilderTask,
  TransactionBuilderTaskType,
} from "./tasks.types";
import { UserSafeRoleType } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { ArrowDownIcon } from "@heroicons/react/24/outline";
import { PlusIcon } from "@heroicons/react/24/outline";
import React, { Dispatch, SetStateAction, useCallback } from "react";

type BaseTasksEditorProps = {
  chainId: ChainId | undefined;
  tasks: TransactionBuilderTask[];
  existingCustomAbis?: Record<Address, CustomAbi>;
  newCustomAbis: Record<Address, CustomAbi>;
  editingTasks: string[];
  onChange: (tasks: TransactionBuilderTask[]) => void;
  setNewCustomAbis: Dispatch<SetStateAction<Record<Address, CustomAbi>>>;
  setEditingTasks: Dispatch<SetStateAction<string[]>>;
  isAutomation?: boolean;
  viewOnly?: boolean;
};

type TasksEditorProps = BaseTasksEditorProps &
  (
    | {
        safe: SafeWithBalanceAndPolicies | undefined;
        userSafeRoles: UserSafeRoleType[];
        isTemplate?: false;
      }
    | {
        safe?: undefined;
        userSafeRoles?: undefined;
        isTemplate: true;
      }
  );

export const TasksEditor = ({
  safe,
  chainId,
  userSafeRoles,
  tasks,
  onChange,
  existingCustomAbis,
  newCustomAbis,
  editingTasks,
  setNewCustomAbis,
  setEditingTasks,
  isAutomation,
  viewOnly,
  isTemplate,
}: TasksEditorProps) => {
  const isOwner = userSafeRoles?.includes("owner") ?? false;

  const handleChangeTaskStatus = useCallback(
    (taskId: string, isEditing: boolean) => {
      setEditingTasks((prev) =>
        isEditing
          ? Array.from(new Set([...prev, taskId]))
          : prev.filter((i) => i !== taskId),
      );
    },
    [setEditingTasks],
  );

  const handleAddTask = useCallback(() => {
    const id = generateRandomString();
    onChange([
      ...tasks,
      { id, type: TransactionBuilderTaskType.Transfer, data: undefined },
    ]);
    handleChangeTaskStatus(id, true);
  }, [handleChangeTaskStatus, onChange, tasks]);

  const handleDeleteTask = useCallback(
    (index: number, taskId: string) => {
      onChange(tasks.filter((_, i) => i !== index));
      handleChangeTaskStatus(taskId, false);
    },
    [handleChangeTaskStatus, onChange, tasks],
  );

  const handleUpdateTask = useCallback(
    (index: number, task: TransactionBuilderTask) => {
      const newTasks = [...tasks];
      newTasks[index] = task;
      onChange(newTasks);
    },
    [onChange, tasks],
  );

  const handleMoveTask = useCallback(
    (from: number, to: number) => {
      const newTasks = [...tasks];
      const [removed] = newTasks.splice(from, 1);
      if (!removed) return; // somehow the from index is invalid, unlikely to happen
      newTasks.splice(to, 0, removed);
      onChange(newTasks);
    },
    [onChange, tasks],
  );

  const handleNewCustomAbi = useCallback(
    (abi: CustomAbi) => {
      setNewCustomAbis((prev) => ({
        ...prev,
        [abi.contractAddress]: abi,
      }));
    },
    [setNewCustomAbis],
  );

  const disableAddTaskWithTooltip =
    !isOwner && tasks.length === 1 && isSwapTask(tasks[0]!)
      ? "Delegate swap cannot be executed in batch"
      : undefined;

  const isDisabled =
    !isTemplate && (!safe || viewOnly || !!disableAddTaskWithTooltip);
  return (
    <div className="flex w-full flex-col gap-2 rounded-xl bg-white p-5">
      <div className="flex w-full items-center justify-between">
        <h4
          className={cn("font-semibold text-headings", {
            "opacity-50": tasks.length === 0,
          })}
        >
          Tasks
        </h4>
        <Tooltip title={isDisabled ? disableAddTaskWithTooltip : undefined}>
          <Button
            size="sm"
            variant="outline"
            className="h-max w-max gap-2 py-1"
            onClick={handleAddTask}
            type="button"
            disabled={isDisabled}
          >
            <PlusIcon className="h-4 w-4" />
            Add Task
          </Button>
        </Tooltip>
      </div>

      {tasks.length > 0 ? (
        <div className="flex flex-col gap-2">
          {tasks.map((task, index) => {
            const _props: BaseTaskEditorProps = {
              index: index,
              task: task,
              viewOnly: viewOnly,
              newCustomAbis: newCustomAbis,
              onChange: (task) => handleUpdateTask(index, task),
              onDelete: handleDeleteTask.bind(null, index, task.id),
              onMoveDown: handleMoveTask.bind(null, index, index + 1),
              onMoveUp: handleMoveTask.bind(null, index, index - 1),
              onNewCustomAbi: handleNewCustomAbi,
              onChangeTaskStatus: handleChangeTaskStatus.bind(null, task.id),
              chainId: chainId,
              draggable:
                tasks.length > 1 && editingTasks.length === 0 && !viewOnly,
              customAbis: { ...existingCustomAbis, ...newCustomAbis },
              isAutomation: isAutomation,
              isEditing: editingTasks.includes(task.id),
              isBatch: tasks.length > 1,
            };
            let props: TaskEditorProps;
            if (isTemplate) {
              props = {
                ..._props,
                isTemplate: true,
                safe: undefined,
                userSafeRoles: undefined,
              };
            } else {
              props = {
                ..._props,
                isTemplate: false,
                safe: safe,
                userSafeRoles: userSafeRoles,
              };
            }
            return (
              <div key={task.id}>
                <TaskEditor {...props} />
                {index < tasks.length - 1 && (
                  <div className="flex w-full items-center justify-center gap-2 text-sm">
                    <ArrowDownIcon className="h-5 w-5 stroke-[2.5px]" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};

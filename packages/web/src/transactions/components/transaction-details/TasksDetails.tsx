import { TasksReviewCard } from "../../../automations/transaction-builder/reviews/TasksReviewCard";
import { CollateralManagerTaskPreview } from "../../../automations/transaction-builder/tasks-editor/previews/CollateralManagerTaskPreview";
import { LiFiSwapTaskPreview } from "../../../automations/transaction-builder/tasks-editor/previews/LiFiSwapTaskPreview";
import { RemovePositionTaskPreview } from "../../../automations/transaction-builder/tasks-editor/previews/RemovePositionTaskPreview";
import { SmartContractTaskPreview } from "../../../automations/transaction-builder/tasks-editor/previews/SmartContractTaskPreview";
import { TransferTaskPreview } from "../../../automations/transaction-builder/tasks-editor/previews/TransferTaskPreview";
import { ZeroExSwapTaskPreview } from "../../../automations/transaction-builder/tasks-editor/previews/ZeroExSwapTaskPreview";
import {
  TransactionBuilderTask,
  TransactionBuilderTaskType,
} from "../../../automations/transaction-builder/tasks-editor/tasks.types";
import { CustomAbi } from "../../../gql/generated/graphql";
import { Accordion } from "../../../ui";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import * as React from "react";

type Props = {
  tasks: TransactionBuilderTask[] | undefined | null;
  existingAbis: Record<Address, CustomAbi> | undefined;
};

export const TasksDetails: React.FC<Props> = ({ tasks, existingAbis }) => {
  return (
    <Accordion
      classes={{
        root: "p-0 space-y-2",
        iconClass: "h-5 w-5 cursor-pointer",
      }}
      label={
        tasks && (
          <TasksReviewCard
            className="border-none p-0 [&>p]:font-bold"
            tasks={tasks}
          />
        )
      }
    >
      <div className="flex w-full flex-col gap-2">
        {tasks
          ?.filter((task) => !!task.data)
          .map((task, index) => (
            <div key={task.id} className="rounded-xl border border-primary">
              {(() => {
                if (!task.data) return null; // should be noop just type safety (from the filter above)
                switch (task.type) {
                  case TransactionBuilderTaskType.Transfer:
                    return (
                      <TransferTaskPreview data={task.data} index={index} />
                    );
                  case TransactionBuilderTaskType.SmartContract:
                    return (
                      <SmartContractTaskPreview
                        data={task.data}
                        index={index}
                        customAbis={existingAbis}
                      />
                    );
                  case TransactionBuilderTaskType.ZeroEx:
                    return (
                      <ZeroExSwapTaskPreview data={task.data} index={index} />
                    );
                  case TransactionBuilderTaskType.LiFiSwap:
                    return (
                      <LiFiSwapTaskPreview data={task.data} index={index} />
                    );
                  case TransactionBuilderTaskType.RemovePosition:
                    return (
                      <RemovePositionTaskPreview
                        data={task.data}
                        index={index}
                      />
                    );
                  case TransactionBuilderTaskType.CollateralManager:
                    return (
                      <CollateralManagerTaskPreview
                        data={task.data}
                        index={index}
                      />
                    );
                  default:
                    console.error(
                      "Cannot show task details: unknown transaction builder task type",
                    );
                    return null;
                }
              })()}
            </div>
          ))}
      </div>
    </Accordion>
  );
};

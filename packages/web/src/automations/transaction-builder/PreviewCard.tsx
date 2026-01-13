import { Button } from "../../components/ui/Button";
import { PencilIcon, TrashIcon } from "@heroicons/react/24/outline";
import React from "react";

type Props = React.PropsWithChildren & {
  header?: React.ReactNode;
  onDelete?: () => void;
  onEdit?: () => void;
  viewOnly?: boolean;
};

export const PreviewCard: React.FC<Props> = ({
  children,
  header,
  onDelete,
  onEdit,
  viewOnly,
}) => {
  return (
    <div className="w-full p-3">
      <div className="flex w-full items-center justify-between">
        {header ?? <div />}

        <div className="flex gap-2">
          {onEdit && (
            <Button
              size="sm"
              variant="ghost"
              className=" h-max w-max p-1"
              onClick={onEdit}
              disabled={viewOnly}
            >
              <PencilIcon className="h-4 w-4" />
            </Button>
          )}
          {onDelete && (
            <Button
              size="sm"
              variant="ghost"
              className="h-max w-max p-1 text-icon-error"
              onClick={onDelete}
              disabled={viewOnly}
            >
              <TrashIcon className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="mt-1">{children}</div>
    </div>
  );
};

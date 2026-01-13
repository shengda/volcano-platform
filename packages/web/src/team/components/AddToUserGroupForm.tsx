import { Button, Modal, SelectInput } from "../../ui";
import React, { useState } from "react";

type Props = {
  open?: boolean;
  onClose?: () => void;
  onNextClick?: () => void;
};

export const AddToUserGroupForm = ({ open, onClose, onNextClick }: Props) => {
  const [groups, setGroups] = useState<string[]>([]);
  return (
    <Modal
      showCloseButton
      className="w-160 p-6"
      isOpen={open}
      onClose={onClose}
    >
      <div className="flex w-full flex-1 flex-col space-y-4">
        <span className="flex-1 text-center text-lg font-semibold">
          Add to User Group
        </span>
        <div className="px-8 py-4">
          <SelectInput
            multiple
            placeholder="Select groups to add to this member"
            value={groups}
            showLabel={false}
            onChange={setGroups}
            className="h-14 !w-full"
          />
        </div>
        <Button className="!w-full flex-1" onClick={onNextClick} size="sm">
          Next
        </Button>
      </div>
    </Modal>
  );
};

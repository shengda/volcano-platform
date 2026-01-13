import {
  Button,
  InputText,
  MAX_NAME_LENGTH,
  SelectInput,
} from "../../../ui/index.ts";
import { cardClasses } from "../../../utils/constants.ts";
import { useCustomForm } from "../../../utils/hooks/useCustomForm.tsx";
import { GroupDetailFormData } from "../../types.ts";
import { GroupMemberTable } from "./GroupMembersTable.tsx";
import React, { ChangeEvent, useState } from "react";
import { twMerge } from "tailwind-merge";

export const GroupDetails = () => {
  const [showMemberSelect, setShowMemberSelect] = useState(false);
  const { formValues, handleChange } = useCustomForm<GroupDetailFormData>({});

  const handleInputValChange =
    (key: keyof GroupDetailFormData) => (e: ChangeEvent<HTMLInputElement>) => {
      handleChange(key)(e.target.value);
    };

  const onAddMembersToGroupClick = () => {
    setShowMemberSelect(true);
  };

  return (
    <div className="mx-auto w-1/2">
      <div className="flex flex-col space-y-5">
        <div className={twMerge("flex flex-col space-y-5", cardClasses)}>
          <div className="flex items-center space-x-3">
            <span className="flex-1 text-lg font-semibold">Group</span>
            {!showMemberSelect && (
              <Button
                size="sm"
                variant="outlined"
                onClick={onAddMembersToGroupClick}
              >
                Add Members to Group
              </Button>
            )}
          </div>
          <form className="flex flex-col space-y-5">
            <InputText
              value={formValues?.groupName}
              onChange={handleInputValChange("groupName")}
              placeholder="Group Name"
              className="h-14"
              maxLength={MAX_NAME_LENGTH}
            />
            <InputText
              value={formValues?.notes}
              onChange={handleInputValChange("notes")}
              placeholder="Notes (Optional)"
              className="h-14"
            />
            {showMemberSelect && (
              <SelectInput
                multiple
                placeholder="Select groups to add to this member"
                value={formValues?.members}
                showLabel={false}
                onChange={handleChange("members")}
                className="h-14 !w-full"
              />
            )}
          </form>
        </div>
        <GroupMemberTable />
      </div>
    </div>
  );
};

import {
  Avatar,
  InputText,
  MAX_NAME_LENGTH,
  SelectInput,
} from "../../ui/index.ts";
import { cardClasses } from "../../utils/constants.ts";
import { useCustomForm } from "../../utils/hooks/useCustomForm.tsx";
import { Group } from "../types.ts";
import React, { ChangeEvent } from "react";
import { twMerge } from "tailwind-merge";

export const AddNewGroupForm = () => {
  const { formValues, handleChange } = useCustomForm<Group>({});

  const handleInputValChange =
    (key: keyof Group) => (e: ChangeEvent<HTMLInputElement>) => {
      handleChange(key)(e.target.value);
    };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // submit logic
  };

  return (
    <div
      className={twMerge("mx-auto flex w-1/2 flex-col space-y-5", cardClasses)}
    >
      <div className="flex flex-col items-center justify-start space-y-4 py-3">
        <Avatar size="2xl" type="asset" />
        <div className="flex w-1/2 flex-col items-center space-y-2">
          <span className="text-center text-lg font-medium text-body">
            Add New Group
          </span>
          <span className="text-center text-sm text-body">
            You can create a new group and select the members who will have
            specific task permissions.
          </span>
        </div>
      </div>
      <form className="flex flex-col space-y-5" onSubmit={handleSubmit}>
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
        <SelectInput
          multiple
          placeholder="Select members"
          value={formValues?.members as string[]}
          showLabel={false}
          onChange={handleChange("members")}
          className="h-14"
        />
      </form>
    </div>
  );
};

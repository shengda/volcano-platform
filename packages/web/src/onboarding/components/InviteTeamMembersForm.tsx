import { RoleSelectInput } from "../../ui/components/RoleSelectInput.tsx";
import { Button, InputText, MAX_EMAIL_LENGTH } from "../../ui/index.ts";
import { useCustomFieldArray } from "../../utils/hooks/useCustomFormArray.tsx";
import { useInviteMembers } from "../hooks/useInviteMembers.ts";
import { Member } from "../types.ts";
import { isValidEmail } from "../utils/helper.ts";
import { PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import React, { ChangeEvent, useCallback } from "react";
import { toast } from "sonner";

export const InviteTeamMembersForm = ({
  handleNextStep,
  organizationId,
}: Readonly<{
  handleNextStep: () => void;
  organizationId: string;
}>) => {
  const { formFields, handleChange, appendField, removeField } =
    useCustomFieldArray<Member>({});

  const { inviteUsers, loading } = useInviteMembers();

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      try {
        await inviteUsers({
          fieldValues: formFields,
          organizationId,
        });

        handleNextStep();
      } catch (e) {
        console.error(e);
        toast.error("Failed to invite members", {
          description: "Please try again later.",
        });
      }
    },
    [formFields, inviteUsers, organizationId, handleNextStep],
  );

  const handleInputValChange =
    (key: keyof Member, i: number) => (e: ChangeEvent<HTMLInputElement>) => {
      if (key === "memberEmail") {
        if (!isValidEmail(formFields[i]?.memberEmail)) {
          handleChange("isEmailValid", i)(false);
        } else {
          handleChange("isEmailValid", i)(true);
        }
      }
      handleChange(key, i)(e.target.value);
    };

  const isDisabled = formFields.some(
    ({ memberEmail, permissionLevel }) => !memberEmail || !permissionLevel,
  );

  return (
    <form
      className="flex w-full flex-1 flex-col space-y-5"
      onSubmit={handleSubmit}
    >
      <div className="flex flex-col space-y-5">
        {formFields.map((formValue, i) => (
          <div key={i} className="flex w-full flex-1 items-center space-x-3">
            <InputText
              value={formValue.memberEmail}
              onChange={handleInputValChange("memberEmail", i)}
              placeholder="Enter Member Email"
              className="h-14"
              error={!!formValue?.memberEmail && !formValue?.isEmailValid}
              required
              type="email"
              maxLength={MAX_EMAIL_LENGTH}
            />
            <RoleSelectInput
              value={formValue.permissionLevel}
              onChange={handleChange("permissionLevel", i)}
              className="h-14 min-w-40"
            />

            {formFields?.length > 1 && (
              <TrashIcon
                onClick={() => removeField(i)}
                className="size-6 text-error"
              />
            )}
          </div>
        ))}

        <Button
          size="sm"
          variant="outlined"
          onClick={appendField}
          LeftIcon={<PlusIcon className="size-4" />}
        >
          Add another member
        </Button>
      </div>
      <div className="flex items-center space-x-3">
        <Button
          size="sm"
          variant="outlined"
          onClick={() => handleNextStep()}
          className="h-9 flex-1"
        >
          Skip for now
        </Button>
        <Button
          type="submit"
          disabled={isDisabled}
          size="sm"
          className="flex-1"
          loading={loading}
        >
          Invite Members
        </Button>
      </div>
    </form>
  );
};

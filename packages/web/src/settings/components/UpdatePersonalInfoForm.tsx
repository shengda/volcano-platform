import { graphql, useQueryFunc } from "../../gql/index.ts";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries.ts";
import { useCurrentMember } from "../../team/hooks/useCurrentMember.ts";
import { DisplayPicture } from "../../ui/components/DisplayPicture.tsx";
import {
  Button,
  InputText,
  MAX_EMAIL_LENGTH,
  MAX_NAME_LENGTH,
} from "../../ui/index.ts";
import { cardClasses } from "../../utils/constants.ts";
import { isFormValuesChanged } from "../../utils/forms.ts";
import { useCustomForm } from "../../utils/hooks/useCustomForm.tsx";
import { PersonalInfo } from "../types.ts";
import React, { ChangeEvent, useMemo } from "react";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";

const updateUserMutation = graphql(`
  mutation UpdateUser($input: UpdateUserInput!) {
    updateUser(input: $input) {
      id
    }
  }
`);

export const UpdatePersonalInfoForm = () => {
  const { userInfo } = useCurrentMember();
  const { invalidateMembers } = useInvalidateQueries();

  const { queryFunc: updateUser, isLoading } = useQueryFunc(updateUserMutation);
  const { formValues, handleChange } = useCustomForm<PersonalInfo>({
    defaultValues: {
      firstName: userInfo?.user.firstName ?? "",
      lastName: userInfo?.user.lastName ?? "",
      email: userInfo?.user.email ?? "",
    },
  });

  const handleInputValChange =
    (key: keyof PersonalInfo) => (e: ChangeEvent<HTMLInputElement>) => {
      handleChange(key)(e.target.value);
    };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await updateUser({
        input: {
          firstName: formValues?.firstName,
          lastName: formValues?.lastName,
        },
      });
      invalidateMembers();
      toast.success("Changes saved successfully");
    } catch (error) {
      toast.error("An error occurred while saving changes. Please try again.");
    }
  };

  const isSubmitDisabled = useMemo(
    () =>
      !formValues?.firstName ||
      !formValues?.lastName ||
      !isFormValuesChanged<PersonalInfo>(
        userInfo?.user ?? ({} as PersonalInfo),
        formValues ?? {},
      ),
    [formValues, userInfo],
  );

  return (
    <div className={twMerge("flex flex-col space-y-6", cardClasses)}>
      <span className="text-lg font-semibold text-headings">
        Personal Information
      </span>
      <form className="flex flex-col space-y-6" onSubmit={handleSubmit}>
        <div className="flex space-x-6">
          <DisplayPicture
            disabled
            src={formValues?.displayPicture}
            onChange={handleInputValChange("displayPicture")}
          />
          <div className="flex flex-1 flex-col space-y-3">
            <InputText
              value={formValues?.firstName}
              onChange={handleInputValChange("firstName")}
              placeholder="First Name"
              className="h-14"
              maxLength={MAX_NAME_LENGTH}
            />
            <InputText
              value={formValues?.lastName}
              onChange={handleInputValChange("lastName")}
              placeholder="Last Name"
              className="h-14"
              maxLength={MAX_NAME_LENGTH}
            />
            <InputText
              disabled
              value={formValues?.email}
              onChange={handleInputValChange("email")}
              placeholder="Contact Email (Optional)"
              className="h-14"
              maxLength={MAX_EMAIL_LENGTH}
            />
          </div>
        </div>
        <Button
          disabled={isSubmitDisabled}
          loading={isLoading}
          type="submit"
          size="sm"
          className="w-full"
        >
          Save Changes
        </Button>
      </form>
    </div>
  );
};

import { Button, InputText, MAX_NAME_LENGTH } from "../../ui/index.ts";
import { UserGroupIcon, UserIcon } from "@heroicons/react/24/outline";
import { ChangeEvent, FormEvent } from "react";

export const CreateNewOrganizationForm = ({
  onSubmit,
  formValues,
  disabled,
  loading,
  handleInputValChange,
}: Readonly<{
  formValues: NewOrganizationFormData;
  onSubmit: (e: FormEvent) => void;
  handleInputValChange: (
    key: keyof NewOrganizationFormData,
  ) => (e: ChangeEvent<HTMLInputElement>) => void;
  disabled: boolean;
  loading: boolean;
}>) => {
  return (
    <form className="flex flex-col space-y-3" onSubmit={onSubmit}>
      <InputText
        placeholder="First Name"
        leftIcon={<UserIcon className="h-5 w-5 text-icon-disabled" />}
        className="w-96"
        value={formValues.firstName}
        onChange={handleInputValChange("firstName")}
        showLabel={false}
        required
        maxLength={MAX_NAME_LENGTH}
      />
      <InputText
        placeholder="Last Name"
        leftIcon={<UserIcon className="h-5 w-5 text-icon-disabled" />}
        className="w-96"
        value={formValues.lastName}
        onChange={handleInputValChange("lastName")}
        showLabel={false}
        required
        maxLength={MAX_NAME_LENGTH}
      />
      <InputText
        placeholder="Company Name"
        leftIcon={<UserGroupIcon className="h-5 w-5 text-icon-disabled" />}
        className="w-96"
        value={formValues.companyName}
        onChange={handleInputValChange("companyName")}
        showLabel={false}
        required
        maxLength={MAX_NAME_LENGTH}
      />
      <div className="pt-3">
        <Button
          className="w-full"
          disabled={disabled}
          loading={loading}
          type="submit"
        >
          Create Organization
        </Button>
      </div>
    </form>
  );
};

export type NewOrganizationFormData = Readonly<{
  firstName: string;
  lastName: string;
  companyName: string;
}>;

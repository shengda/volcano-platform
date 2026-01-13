import { ContactType } from "../../gql/generated/graphql.ts";
import { OrganizationMember } from "../../organization/index.ts";
import { UserSelect } from "../../team/components/UserSelect.tsx";
import {
  InputText,
  MAX_EMAIL_LENGTH,
  MAX_NAME_LENGTH,
} from "../../ui/index.ts";
import { AddContactFormDataType, ContactEntity } from "../types.ts";
import { Email } from "@fountain/common/src/Email.ts";
import { ChangeEvent, useState } from "react";

type Props = {
  formValues?: AddContactFormDataType;
  handleChange: (
    key: keyof AddContactFormDataType,
  ) => (e: ChangeEvent<HTMLInputElement> | string) => void;
};

export const AddPersonalInformationForm = ({
  formValues,
  handleChange,
}: Props) => {
  const [isEmailFocused, setIsEmailFocused] = useState<boolean>(false);
  const isValidEmail = Email.ofString(formValues?.email ?? "");

  const showEmailError =
    !isValidEmail && !isEmailFocused && formValues?.email !== "";

  const handleChangeEmail = (e: OrganizationMember) => {
    handleChange("email")(e.user.email);
    handleChange("firstName")(e.user.firstName);
    handleChange("lastName")(e.user.lastName);
  };

  const isInternal = formValues?.contactType === ContactType.Internal;

  return (
    <div className="flex flex-col space-y-3">
      <span className="text-sm font-medium text-headings">
        {formValues?.contactEntity === ContactEntity.COMPANY
          ? "Company contact person"
          : "Personal Information"}
      </span>
      {isInternal && (
        <UserSelect value={undefined} onChange={handleChangeEmail} />
      )}
      <div className="flex items-center space-x-3">
        <InputText
          value={formValues?.firstName}
          onChange={handleChange("firstName")}
          placeholder="First Name"
          className="h-14"
          disabled={isInternal}
          maxLength={MAX_NAME_LENGTH}
        />
        <InputText
          value={formValues?.lastName}
          onChange={handleChange("lastName")}
          placeholder="Last Name"
          className="h-14"
          disabled={isInternal}
          maxLength={MAX_NAME_LENGTH}
        />
      </div>

      {!isInternal && (
        <InputText
          value={formValues?.email}
          onChange={handleChange("email")}
          placeholder="Contact Email"
          className="h-14"
          onBlur={() => setIsEmailFocused(false)}
          onFocus={() => setIsEmailFocused(true)}
          error={showEmailError}
          errorText={showEmailError ? "Invalid Email" : undefined}
          maxLength={MAX_EMAIL_LENGTH}
        />
      )}
    </div>
  );
};

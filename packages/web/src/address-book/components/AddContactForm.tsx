import { ContactType } from "../../gql/generated/graphql.ts";
import {
  Divider,
  InputText,
  MAX_ADDRESS_LENGTH,
  MAX_NAME_LENGTH,
} from "../../ui/index.ts";
import { cardClasses } from "../../utils/constants.ts";
import { AddContactFormDataType, ContactEntity } from "../types.ts";
import { AddPersonalInformationForm } from "./AddPersonalInformationForm.tsx";
import { TypeSelect } from "./TypeSelect.tsx";
import { ChangeEvent } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  formValues: AddContactFormDataType;
  handleChange: (key: keyof AddContactFormDataType) => (val: string) => void;
};

export const AddContactForm = ({ formValues, handleChange }: Props) => {
  const handleInputValChange =
    (key: keyof AddContactFormDataType) =>
    (e: ChangeEvent<HTMLInputElement> | string) => {
      if (typeof e === "string") {
        handleChange(key)(e);
        return;
      }
      handleChange(key)(e.target.value);
    };

  const onContactTypeChange = (e: string) => {
    handleChange("contactType")(e);
    handleChange("email")("");
    handleChange("firstName")("");
    handleChange("lastName")("");
  };

  return (
    <div className={twMerge("flex flex-col space-y-4", cardClasses)}>
      <div className="border-b border-secondary pb-3">
        <span className="font-semibold text-headings">Details</span>
      </div>
      <TypeSelect
        label="Contact Type"
        onSelect={onContactTypeChange}
        selectedTab={formValues?.contactType}
        options={[ContactType.Internal, ContactType.External]}
      />
      <Divider variant="horizontal" className="w-full" />
      <TypeSelect
        label="Contact Form"
        onSelect={handleChange("contactEntity")}
        selectedTab={formValues?.contactEntity}
        options={[ContactEntity.INDIVIDUAL, ContactEntity.COMPANY]}
      />
      <Divider variant="horizontal" className="w-full" />
      {formValues?.contactEntity === ContactEntity.COMPANY && (
        <div className="flex items-center space-x-3">
          <InputText
            value={formValues?.companyName}
            onChange={handleInputValChange("companyName")}
            placeholder="Company Name"
            className="h-14"
            maxLength={MAX_NAME_LENGTH}
          />
          <InputText
            value={formValues?.companyAddress}
            onChange={handleInputValChange("companyAddress")}
            placeholder="Company Address"
            className="h-14"
            maxLength={MAX_ADDRESS_LENGTH}
          />
        </div>
      )}
      <AddPersonalInformationForm
        formValues={formValues}
        handleChange={handleInputValChange}
      />
    </div>
  );
};

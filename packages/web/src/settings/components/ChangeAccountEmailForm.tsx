import { Button, InputText, MAX_EMAIL_LENGTH } from "../../ui/index.ts";
import { cardClasses } from "../../utils/constants.ts";
import { useCustomForm } from "../../utils/hooks/useCustomForm.tsx";
import React, { ChangeEvent } from "react";
import { twMerge } from "tailwind-merge";

export const UpdateEmailAddressForm = () => {
  const { formValues, handleChange } = useCustomForm<{ email: string }>({});

  const handleInputValChange =
    (key: keyof { email: string }) => (e: ChangeEvent<HTMLInputElement>) => {
      handleChange(key)(e.target.value);
    };

  const handleSubmit = () => {
    // submit logic
  };

  return (
    <div className={twMerge("flex flex-col space-y-6", cardClasses)}>
      <span className="text-lg font-semibold text-headings">
        Change Account Email
      </span>
      <form className="flex flex-col space-y-6" onSubmit={handleSubmit}>
        <div className="flex flex-1 flex-col space-y-3">
          <span className="text-sm text-body">
            Lorem ipsum dolor sit amet consectetur. Purus ac non volutpat dui
            duis. Pulvinar cras molestie justo at neque enim justo. Bibendum
            pharetra egestas elit feugiat sit arcu aliquet tristique. Fermentum
            lobortis quam rhoncus sed amet dolor neque tellus amet.
          </span>
          <InputText
            value={formValues?.email}
            onChange={handleInputValChange("email")}
            placeholder="New Email Address"
            className="h-14"
            maxLength={MAX_EMAIL_LENGTH}
          />
        </div>
        <Button size="sm" className="w-full">
          Change Email
        </Button>
      </form>
    </div>
  );
};

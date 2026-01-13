import { Button, InputText } from "../../ui/index.ts";
import { cardClasses } from "../../utils/constants.ts";
import { useCustomForm } from "../../utils/hooks/useCustomForm.tsx";
import { ChangePasswordFormData } from "../types.ts";
import {
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
} from "@heroicons/react/24/outline";
import React, { ChangeEvent, useState } from "react";
import { twMerge } from "tailwind-merge";

export const ChangePasswordForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { formValues, handleChange } = useCustomForm<ChangePasswordFormData>(
    {},
  );

  const handleInputValChange =
    (key: keyof ChangePasswordFormData) =>
    (e: ChangeEvent<HTMLInputElement>) => {
      handleChange(key)(e.target.value);
    };

  const togglePasswordVisibility = () => {
    setShowPassword((prevState) => !prevState);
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
          <InputText
            leftIcon={
              <LockClosedIcon className="size-5 text-action-tertiary-disabled" />
            }
            rightIcon={
              <div className="h-5 w-5">
                {!showPassword && (
                  <EyeIcon
                    onClick={togglePasswordVisibility}
                    className="size-5 text-headings"
                  />
                )}
                {showPassword && (
                  <EyeSlashIcon onClick={togglePasswordVisibility} />
                )}
              </div>
            }
            type={showPassword ? "text" : "password"}
            value={formValues?.oldPassword}
            onChange={handleInputValChange("oldPassword")}
            placeholder="Password"
            className="h-14"
          />
          <InputText
            leftIcon={
              <LockClosedIcon className="size-5 text-action-tertiary-disabled" />
            }
            rightIcon={
              <div className="h-5 w-5">
                {!showPassword && (
                  <EyeIcon
                    onClick={togglePasswordVisibility}
                    className="size-5 text-headings"
                  />
                )}
                {showPassword && (
                  <EyeSlashIcon onClick={togglePasswordVisibility} />
                )}
              </div>
            }
            type={showPassword ? "text" : "password"}
            value={formValues?.oldPassword}
            onChange={handleInputValChange("oldPassword")}
            placeholder="New Password"
            className="h-14"
          />
          <InputText
            leftIcon={
              <LockClosedIcon className="size-5 text-action-tertiary-disabled" />
            }
            rightIcon={
              <div className="h-5 w-5">
                {!showPassword && (
                  <EyeIcon
                    onClick={togglePasswordVisibility}
                    className="size-5 text-headings"
                  />
                )}
                {showPassword && (
                  <EyeSlashIcon onClick={togglePasswordVisibility} />
                )}
              </div>
            }
            type={showPassword ? "text" : "password"}
            value={formValues?.oldPassword}
            onChange={handleInputValChange("oldPassword")}
            placeholder="Repeat New Password"
            className="h-14"
          />
        </div>
        <Button type="submit" size="sm" className="w-full">
          Change Password
        </Button>
      </form>
    </div>
  );
};

import { UpdatePersonalInfoForm } from "./UpdatePersonalInfoForm.tsx";
import React from "react";

export const UserProfileView = () => {
  return (
    <div className="flex flex-col space-y-5">
      <UpdatePersonalInfoForm />
    </div>
  );
};

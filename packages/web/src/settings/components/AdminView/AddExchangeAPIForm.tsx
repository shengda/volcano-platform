import {
  Button,
  Divider,
  InputText,
  MAX_NAME_LENGTH,
  Modal,
} from "../../../ui";
import { useCustomForm } from "../../../utils/hooks/useCustomForm.tsx";
import { APIKey } from "../../types.ts";
import {
  EyeIcon,
  EyeSlashIcon,
  QuestionMarkCircleIcon,
} from "@heroicons/react/24/outline";
import React, { ChangeEvent, useState } from "react";

type Props = {
  open?: boolean;
  onClose?: () => void;
  onCancel: () => void;
  onAddAPIKey: () => void;
  defaultValues?: APIKey;
};

export const AddExchangeAPIForm = ({
  open,
  onClose,
  onCancel,
  onAddAPIKey,
  defaultValues = {} as APIKey,
}: Props) => {
  const [showAPIKey, setShowAPIKey] = useState(false);
  const { formValues, handleChange } = useCustomForm<APIKey>({
    defaultValues,
  });

  const toggleAPIKeyVisibility = () => {
    setShowAPIKey((prevState) => !prevState);
  };

  const handleInputValChange =
    (key: keyof APIKey) => (e: ChangeEvent<HTMLInputElement>) => {
      handleChange(key)(e.target.value);
    };

  const handleSubmit = () => {
    // submit logic
    onAddAPIKey();
  };

  return (
    <Modal
      showCloseButton
      className="flex w-150 flex-col space-y-5"
      isOpen={open}
      onClose={onClose}
    >
      <span className="w-full text-center text-lg font-semibold">
        Add Exchange API
      </span>
      <form className="flex flex-col space-y-5" onSubmit={handleSubmit}>
        <div className="flex flex-col space-y-3">
          <InputText
            value={formValues?.name}
            onChange={handleInputValChange("name")}
            placeholder="API Name"
            className="h-14"
            maxLength={MAX_NAME_LENGTH}
          />
          <InputText
            type={showAPIKey ? "text" : "password"}
            leftIcon={
              <QuestionMarkCircleIcon className="size-5 text-icon-information" />
            }
            value={formValues?.key}
            onChange={handleInputValChange("key")}
            placeholder="API Name"
            className="h-14"
            rightIcon={
              <div className="h-5 w-5">
                {!showAPIKey && (
                  <EyeIcon
                    onClick={toggleAPIKeyVisibility}
                    className="size-5 text-headings"
                  />
                )}
                {showAPIKey && (
                  <EyeSlashIcon onClick={toggleAPIKeyVisibility} />
                )}
              </div>
            }
          />
        </div>
        <Divider variant="horizontal" className="w-full" />
        <div className="flex items-center space-x-3">
          <Button
            onClick={onCancel}
            size="sm"
            variant="outlined"
            className="flex-1"
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" className="flex-1">
            Add Exchange API
          </Button>
        </div>
      </form>
    </Modal>
  );
};

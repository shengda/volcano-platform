import { Button } from "./Button.tsx";
import { InputText } from "./InputText.tsx";
import { Modal } from "./Modal.tsx";
import { Story } from "@ladle/react";
import React, { useState } from "react";

export const ModalStory: Story = () => {
  const [isOpen, setOpen] = useState(false);

  const toggleModal = () => {
    setOpen((prevState) => !prevState);
  };

  return (
    <>
      <Button onClick={toggleModal} variant="filled" size="sm">
        Open Modal
      </Button>
      <Modal
        className="w-120 !p-6"
        isOpen={isOpen}
        showCloseButton
        onClose={toggleModal}
      >
        <div className="flex flex-col items-center space-y-8">
          <span className="text-center text-lg font-semibold text-headings">
            Safe Name
          </span>
          <InputText value="My First Safe" />
          <div className="flex w-full items-center justify-between">
            <Button
              size="sm"
              variant="outlined"
              className="!h-9 border-information"
            >
              Cancel
            </Button>
            <Button variant="filled" size="sm">
              Save
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

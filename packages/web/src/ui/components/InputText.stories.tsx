import { InputText } from "./InputText";
import { UserIcon } from "@heroicons/react/16/solid";
import { CogIcon } from "@heroicons/react/24/solid";
import { Story } from "@ladle/react";

export const InputTextStory: Story = () => {
  return (
    <div className="grid grid-cols-4 gap-2">
      <InputText placeholder="Input Text" value="Hello" />
      <InputText
        placeholder="Input Text"
        leftIcon={<UserIcon className="h-4 w-4 text-gray-400" />}
      />
      <InputText
        placeholder="Input Text"
        rightIcon={<CogIcon className="h-4 w-4 text-gray-400" />}
      />
      <InputText
        placeholder="Input Text"
        leftIcon={<UserIcon className="h-4 w-4 text-gray-400" />}
        rightIcon={<CogIcon className="h-4 w-4 text-gray-400" />}
      />
      <InputText placeholder="Input Text" value="Hello" error />
      <InputText
        placeholder="Input Text"
        error
        leftIcon={<UserIcon className="h-4 w-4 text-gray-400" />}
      />
      <InputText
        placeholder="Input Text"
        error
        rightIcon={<CogIcon className="h-4 w-4 text-gray-400" />}
      />
      <InputText
        placeholder="Input Text"
        error
        leftIcon={<UserIcon className="h-4 w-4 text-gray-400" />}
        rightIcon={<CogIcon className="h-4 w-4 text-gray-400" />}
      />
    </div>
  );
};

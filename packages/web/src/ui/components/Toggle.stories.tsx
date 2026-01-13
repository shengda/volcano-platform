import { Toggle } from "./Toggle.tsx";
import { TOGGLE_VARIANTS, ToggleVariant } from "./Toggle.types";
import { Story } from "@ladle/react";

export const ToggleStory: Story = () => {
  return (
    <div className="grid w-[10%] grid-cols-2 gap-8">
      {CONFIGS.map((config) => (
        <Toggle {...config} />
      ))}
    </div>
  );
};

type Config = Readonly<{
  key: string;
  variant: ToggleVariant;
  value: boolean;
  onChange: () => void;
}>;

const CONFIGS = (() => {
  const result: Config[] = [];

  for (const variant of TOGGLE_VARIANTS) {
    for (const value of [false, true]) {
      result.push({
        key: [variant, value].join(":"),
        variant,
        value,
        onChange: () => {},
      });
    }
  }

  return result;
})();

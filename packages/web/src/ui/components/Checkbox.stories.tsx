import { Checkbox } from "./Checkbox";
import {
  CHECKBOX_ROUNDINGS,
  CHECKBOX_SIZES,
  CheckboxRounding,
  CheckboxSize,
} from "./Checkbox.types";
import { Story } from "@ladle/react";

export const CheckboxStory: Story = () => {
  return (
    <div className="grid grid-cols-3 gap-3">
      {CONFIGS.map((x: Config) => (
        <div key={x.key} className="border-b border-r p-1">
          <Checkbox
            checked={x.checked}
            onChange={() => {
              // Do nothing...
            }}
            label={x.label}
            description={x.description}
            size={x.size}
            rounding={x.rounding}
          />
        </div>
      ))}
    </div>
  );
};

type Config = Readonly<{
  key: string;
  rounding: CheckboxRounding;
  size: CheckboxSize;
  checked: boolean;
  label: string;
  description: string;
}>;

const labelText = "Comments";
const descriptionText =
  "Get notified when someones posts a comment on a posting.";

const CONFIGS = (() => {
  const result: Config[] = [];

  for (const size of CHECKBOX_SIZES) {
    for (const rounding of CHECKBOX_ROUNDINGS) {
      for (const label of ["", labelText]) {
        for (const checked of [false, true]) {
          for (const description of ["", descriptionText]) {
            result.push({
              key: [label, description, checked, size, rounding].join(":"),
              rounding,
              size,
              checked,
              label,
              description,
            });
          }
        }
      }
    }
  }

  return result;
})();

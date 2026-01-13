import { SelectInput } from "./Select";
import { Story } from "@ladle/react";
import { ReactNode } from "react";

export const SelectStory: Story = () => {
  return (
    <div>
      <p className="text-lg font-medium">Single Selects</p>
      <div className="my-3 h-1 w-full bg-gray-200" />
      <div className="grid grid-cols-3 gap-3">
        {CONFIGS.map((x: Config) => (
          <div key={x.key}>
            <SelectInput
              key={x.key}
              value={x.value}
              placeholder={x.placeholder}
              options={x.options}
              error={x.error}
              required={x.required}
            />
          </div>
        ))}
      </div>

      <p className="mt-3 text-lg font-medium">Multiple Selects</p>
      <div className="my-3 h-1 w-full bg-gray-200" />
      <div className="grid grid-cols-3 gap-3">
        {MULTIPLE_CONFIGS.map((x: ConfigMultiple) => (
          <div key={x.key}>
            <SelectInput
              key={x.key}
              value={x.value}
              placeholder={x.placeholder}
              options={x.options}
              error={x.error}
              required={x.required}
              renderChip={x.renderChip}
              multiple
            />
          </div>
        ))}
      </div>
    </div>
  );
};

type Config = Readonly<{
  key: string;
  value: string;
  placeholder: string;
  error: boolean;
  required: boolean;
  multiple?: boolean;
  renderChip?: (val: string, onRemove: () => void) => ReactNode;
  options: Array<{ label: string | ReactNode; value: string }>;
}>;

const placeholder = "Select an option";
const options = [
  { label: "Option 1", value: "option1" },
  { label: "Option 2", value: "option2" },
  { label: "Option 3", value: "option3" },
];
const values = ["option1", "option2", "option3"];
const value = "option1";

const CONFIGS = (() => {
  const result: Config[] = [];

  for (const val of [false, true]) {
    for (const required of [false, true]) {
      for (const error of [false, true]) {
        result.push({
          key: [error, required, val].join(":"),
          value: val ? value : "",
          required,
          placeholder,
          options,
          error,
        });
      }
    }
  }

  return result;
})();

type ConfigMultiple = Omit<Config, "value"> & { value: string[] | undefined };
const MULTIPLE_CONFIGS = (() => {
  const result: Array<ConfigMultiple> = [];

  for (const customChip of [false, true]) {
    for (const required of [false, true]) {
      for (const error of [false, true]) {
        result.push({
          key: [error, required].join(":"),
          value: values,
          required,
          placeholder,
          options,
          error,
          multiple: true,
          renderChip: customChip
            ? (v) => <div className="bg-red-50 p-2">CustomChip: {v}</div>
            : undefined,
        });
      }
    }
  }

  return result;
})();

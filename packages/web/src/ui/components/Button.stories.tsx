import { Button } from "./Button";
import { BUTTON_SIZES, ButtonSize } from "./Button.types";
import { ChevronDownIcon, UsersIcon } from "@heroicons/react/16/solid";
import { Story } from "@ladle/react";

export const ButtonStory: Story = () => {
  return (
    <div className="grid grid-cols-10 gap-3">
      <p className="col-span-10 text-lg font-semibold">
        Button Variant: Filled
      </p>
      {CONFIG.map((config) => (
        <Button
          key={config.key}
          variant={"filled"}
          size={config.size}
          loading={config.loading}
          LeftIcon={config.LeftIcon}
          RightIcon={config.RightIcon}
        >
          Button Text
        </Button>
      ))}
      <p className="col-span-10 text-lg font-semibold">
        Button Variant: Outlined
      </p>
      {CONFIG.map((config) => (
        <Button
          key={config.key}
          variant={"outlined"}
          size={config.size}
          loading={config.loading}
          LeftIcon={config.LeftIcon}
          RightIcon={config.RightIcon}
        >
          Button Text
        </Button>
      ))}
      <p className="col-span-10 text-lg font-semibold">Button Variant: Pill</p>
      {CONFIG.map((config) => (
        <Button
          key={config.key}
          variant={"pill"}
          size={config.size}
          loading={config.loading}
          LeftIcon={config.LeftIcon}
          RightIcon={config.RightIcon}
        >
          Button Text
        </Button>
      ))}
      <p className="col-span-10 text-lg font-semibold">Button Variant: Link</p>
      {CONFIG.map((config) => (
        <Button
          key={config.key}
          variant={"link"}
          size={config.size}
          loading={config.loading}
          LeftIcon={config.LeftIcon}
          RightIcon={config.RightIcon}
        >
          Button Text
        </Button>
      ))}
    </div>
  );
};

type Config = Readonly<{
  key: string;
  size: ButtonSize;
  loading: boolean;
  LeftIcon?: React.ReactNode;
  RightIcon?: React.ReactNode;
}>;

const CONFIG = ((): Config[] => {
  const result: Config[] = [];
  for (const LeftIcon of [null, <UsersIcon className="h-4 w-4" />]) {
    for (const RightIcon of [null, <ChevronDownIcon className="h-4 w-4" />]) {
      for (const size of BUTTON_SIZES) {
        for (const loading of [true, false]) {
          result.push({
            key: `${size}-${loading}-${
              LeftIcon ? "with-l-icon" : "without-l-icon"
            }-${RightIcon ? "with-r-icon" : "without-r-icon"}`,
            size,
            loading,
            LeftIcon,
            RightIcon,
          });
        }
      }
    }
  }

  return result;
})();

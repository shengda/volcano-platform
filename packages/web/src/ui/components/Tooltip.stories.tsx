import { CloseIcon } from "../assets";
import { Button } from "./Button";
import { Tooltip } from "./Tooltip";
import { TooltipPosition, TOOLTIP_POSITIONS } from "./Tooltip.types";
import { Story } from "@ladle/react";

export const TooltipStory: Story = () => {
  return (
    <div className="mt-28 grid grid-cols-3 gap-3 ">
      {CONFIGS.map((x: Config) => (
        <div className="flex items-center justify-center">
          <Tooltip
            title={title}
            description={description}
            position={x.position}
          >
            {`My tooltip on ${x.position}`}
          </Tooltip>
        </div>
      ))}
      {CONFIGS.map((x: Config) => (
        <div className="flex items-center justify-center">
          <Tooltip
            title={title}
            description={description}
            position={x.position}
          >
            <Button key={""} variant={"outlined"} size={"lg"} loading={false}>
              {`Tooltip on ${x.position}`}
            </Button>
          </Tooltip>
        </div>
      ))}
      {CONFIGS.map((x: Config) => (
        <div className="flex h-8 items-center justify-center">
          <Tooltip
            title={title}
            description={description}
            position={x.position}
          >
            <CloseIcon className="h-[12px] w-[12px]" stroke="#4D5C77" />
          </Tooltip>
        </div>
      ))}
      {CONFIGS.map((x: Config) => (
        <div className="flex items-center justify-center">
          <Tooltip
            title={title}
            description={description}
            position={x.position}
          >
            <Button key={""} variant={"filled"} size={"sm"} loading={false}>
              {`Tooltip on ${x.position}`}
            </Button>
          </Tooltip>
        </div>
      ))}
      {CONFIGS.map((x: Config) => (
        <div className="flex items-center justify-center">
          <Tooltip
            title={title}
            description={description}
            position={x.position}
          >
            <Button key={""} variant={"link"} size={"xs"} loading={false}>
              {`Tooltip on ${x.position}`}
            </Button>
          </Tooltip>
        </div>
      ))}
    </div>
  );
};

const title = "Tuesday, Aug 29";
const description = "+ $33.45 ";

type Config = Readonly<{
  position: TooltipPosition;
  title: string;
  description: string;
}>;

const CONFIGS = (() => {
  const result: Config[] = [];

  for (const position of TOOLTIP_POSITIONS) {
    result.push({
      position,
      title,
      description,
    });
  }

  return result;
})();

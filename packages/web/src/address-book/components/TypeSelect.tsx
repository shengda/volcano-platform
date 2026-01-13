import { Button } from "../../ui";
import { titleCase } from "../../utils";
import { twMerge } from "tailwind-merge";

type Props = {
  selectedTab?: string;
  label: string;
  options: string[];
  onSelect: (val: string) => void;
};

export const TypeSelect = ({
  selectedTab,
  options,
  onSelect,
  label,
}: Props) => {
  return (
    <div className="flex flex-1 flex-col space-y-3">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex flex-1 items-center space-x-2">
        {options?.map((option) => {
          const isSelected = selectedTab === option;
          const handleOptionClick = () => {
            onSelect(option);
          };
          return (
            <Button
              onClick={handleOptionClick}
              className={twMerge(
                "flex-1 rounded-full !ring-0",
                !isSelected && "text-action-tertiary",
              )}
              size="xs"
              variant={isSelected ? "filled" : "link"}
            >
              {titleCase(option)}
            </Button>
          );
        })}
      </div>
    </div>
  );
};

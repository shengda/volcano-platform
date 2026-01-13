import { Badge, BadgeSize, BadgeTheme } from "../../ui";
import { RuleType } from "../utils.policies";
import {
  AdjustmentsHorizontalIcon,
  ArrowPathIcon,
  DocumentTextIcon,
} from "@heroicons/react/16/solid";

const getVariant = (
  type: RuleType["type"],
): Readonly<{
  theme: BadgeTheme;
  text: string;
  icon: JSX.Element;
}> => {
  switch (type) {
    case "spending-limit":
      return {
        theme: "information",
        text: "Spending Limit",
        icon: <AdjustmentsHorizontalIcon className="h-3.5 w-3.5" />,
      };
    case "smart-contract":
      return {
        theme: "information",
        text: "Smart Contract",
        icon: <DocumentTextIcon className="h-3.5 w-3.5" />,
      };
    case "swap-limit":
      return {
        theme: "information",
        text: "Swap Limit",
        icon: <ArrowPathIcon className="h-3.5 w-3.5" />,
      };
    default:
      return {
        theme: "neutral",
        text: "",
        icon: <></>,
      };
  }
};

export const RuleTypeBadge = ({
  type,
  size = "sm",
}: Readonly<{
  type: RuleType["type"];
  size?: BadgeSize;
}>) => {
  const { theme, text, icon } = getVariant(type);
  return (
    <Badge size={size} label={text} RenderIcon={() => icon} theme={theme} />
  );
};

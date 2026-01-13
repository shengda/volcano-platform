import { cardClasses } from "../../utils/constants.ts";
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/outline";
import React, { ReactNode, useState } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  /** Accordion Label */
  label: string | ReactNode;
  /** Accordion content */
  children: ReactNode;
  /** Accordion disabled */
  disabled?: boolean;
  hideChevron?: boolean;
  classes?: {
    /** Root container classes */
    root?: string;
    /** label container classes */
    label?: string;
    /** Chevron icon classes */
    iconClass?: string;
  };
};
export const Accordion = ({
  label,
  children,

  classes,
  disabled,
  hideChevron,
}: Props) => {
  const rootContainerClasses = twMerge(
    "flex flex-col",
    cardClasses,
    classes?.root,
  );
  const labelContainerClasses = twMerge(
    "flex items-center space-x-2 flex-1 text-headings",
    disabled && "pointer-events-none text-muted",
    classes?.label,
  );
  const [isExpanded, setIsExpanded] = useState(false);
  const isLabelString = typeof label === "string";

  const toggleAccordion = () => {
    setIsExpanded((expanded) => !expanded);
  };

  return (
    <div className={rootContainerClasses}>
      <div
        tabIndex={1}
        onClick={toggleAccordion}
        className={labelContainerClasses}
      >
        {isLabelString && (
          <span className="font-semibold text-[currentColor]">{label}</span>
        )}
        {!isLabelString && label}
        {isExpanded && !hideChevron && (
          <ChevronUpIcon
            className={twMerge(
              "size-6 text-[currentColor]",
              classes?.iconClass,
            )}
          />
        )}
        {!isExpanded && !hideChevron && (
          <ChevronDownIcon
            className={twMerge(
              "size-6 text-[currentColor]",
              classes?.iconClass,
            )}
          />
        )}
      </div>
      {isExpanded && <div className="flex-1">{children}</div>}
    </div>
  );
};

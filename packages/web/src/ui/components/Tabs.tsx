import { cn } from "../../lib/utils";
import { Button } from "../../ui/index.ts";
import { Tab, TabVariants } from "./Tabs.types.tsx";
import { PlusIcon } from "@heroicons/react/16/solid";
import { useMemo, useState, useRef, useEffect } from "react";
import { twMerge } from "tailwind-merge";
import { tv } from "tailwind-variants";

const tabV2Root = tv({
  base: "flex items-center h-10 flex-1",
  variants: {
    variant: {
      [TabVariants.OUTLINED]: "space-x-8 border-b-2 border-primary",
      [TabVariants.CONTAINED]: "space-x-2",
    },
  },
});

const tab = tv({
  base: "group flex items-center space-x-2 cursor-pointer",
  variants: {
    variant: {
      [TabVariants.OUTLINED]:
        "pb-4 px-1 border-b-2 border-transparent !relative !-bottom-0.5 h-full hover:!border-[currentColor] hover:!text-action-primary-hover",
      [TabVariants.CONTAINED]:
        "px-3 py-2 rounded-full bg-transparent hover:bg-action-primary-hover hover:text-white",
    },
  },
});

const activeSimpleTabClasses = "!border-[currentColor] text-action-primary";
const activeFilledTabClasses = "bg-action-primary text-white";

export const Tabs = ({
  variant = TabVariants.OUTLINED,
  tabs,
  activeTabIndex,
  onTabClick,
  classes,
  dropdownItems,
}: Readonly<{
  variant?: TabVariants;
  tabs: Tab[];
  activeTabIndex: number;
  onTabClick?: (i: number) => void;
  classes?: {
    root?: string;
    tab?: string;
  };
  dropdownItems?: JSX.Element[];
}>) => {
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isOutlinedTab = variant === TabVariants.OUTLINED;
  const containerClasses = useMemo(
    () =>
      tabV2Root({
        variant,
        className: classes?.root,
      }),
    [variant, classes?.root],
  );

  const handleDropdownToggle = () => setDropdownOpen((prev) => !prev);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  return (
    <div className={cn(containerClasses, "flex items-center")}>
      <div className="flex flex-grow space-x-4">
        {tabs.map(({ label, Icon, count, disabled }, i) => {
          const isActive = i === activeTabIndex;
          const tabClasses = tab({
            variant,
            className: twMerge(
              isOutlinedTab && isActive && activeSimpleTabClasses,
              !isOutlinedTab && isActive && activeFilledTabClasses,
              disabled &&
                "opacity-50 cursor-not-allowed border-b-0 text-action-tertiary-disabled hover:!text-action-tertiary-disabled",
              classes?.tab,
            ),
          });
          const countClasses = twMerge(
            "flex h-6 items-center justify-center rounded bg-secondary text-xs",
            "px-2.5 py-1 text-body group-hover:!bg-surface-info group-hover:!text-information",
            isActive && "!bg-information !text-information",
          );

          const handleTabClick = () => {
            if (disabled) return;
            onTabClick?.(i);
          };

          return (
            <div key={label} onClick={handleTabClick} className={tabClasses}>
              {!!Icon && <Icon className="h-5 w-5" />}
              <span
                className={twMerge(
                  "text-sm font-medium",
                  !isOutlinedTab && "!text-xs font-semibold",
                )}
              >
                {label}
              </span>
              {!!count && <div className={countClasses}>{count}</div>}
            </div>
          );
        })}
      </div>

      {dropdownItems && (
        <div className="relative -mt-0.5 ml-auto" ref={dropdownRef}>
          <Button
            onClick={handleDropdownToggle}
            variant="outlinedNoBorder"
            LeftIcon={<PlusIcon className="size-4" />}
          >
            Actions
          </Button>

          {isDropdownOpen && (
            <div className="absolute left-auto right-0 top-full z-10 mt-1 rounded border border-gray-200 bg-white shadow-lg">
              {dropdownItems.map((item, index) => (
                <div key={index} className="px-4 py-2">
                  {item}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

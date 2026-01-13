import { Tabs } from "../../../ui/index.ts";
import { cardClasses } from "../../../utils/constants.ts";
import { adminSettingsTab, adminViewTabsContentMap } from "./constants.ts";
import React, { FunctionComponent, useMemo, useState } from "react";
import { twMerge } from "tailwind-merge";

export const AdminView = ({ initTabIndex }: { initTabIndex?: number }) => {
  const [activeTabIndex, setActiveTabIndex] = useState(initTabIndex ?? 0);

  const Component: FunctionComponent = useMemo(
    () => adminViewTabsContentMap[activeTabIndex]!,
    [activeTabIndex],
  );

  return (
    <div className="flex flex-col space-y-5">
      <div className={twMerge("flex items-center space-x-3", cardClasses)}>
        <Tabs
          tabs={adminSettingsTab}
          activeTabIndex={activeTabIndex}
          onTabClick={setActiveTabIndex}
        />
      </div>
      <Component />
    </div>
  );
};

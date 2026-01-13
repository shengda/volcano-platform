import { Tabs } from "./Tabs.tsx";
import { TabVariants } from "./Tabs.types.tsx";
import { UserIcon } from "@heroicons/react/24/outline";
import { Story } from "@ladle/react";
import React, { useState } from "react";

const outlinedTabs = [
  {
    label: "My Account",
    Icon: UserIcon,
    count: 1,
  },
  {
    label: "Wallet",
    Icon: UserIcon,
  },
  {
    label: "Wallet1",
    Icon: UserIcon,
    count: 3,
  },
  {
    label: "My Account1",
    Icon: UserIcon,
  },
];

const filledTabs = [
  {
    label: "My Account",
  },
  {
    label: "Wallet",
  },
  {
    label: "Wallet1",
  },
  {
    label: "My Account1",
  },
];

export const TabsV2Story: Story = () => {
  const [activeTab, setActiveTab] = useState(0);
  return (
    <div className="flex flex-col space-y-8">
      <Tabs
        tabs={outlinedTabs}
        activeTabIndex={activeTab}
        onTabClick={setActiveTab}
      />
      <Tabs
        variant={TabVariants.CONTAINED}
        tabs={filledTabs}
        activeTabIndex={activeTab}
        onTabClick={setActiveTab}
      />
    </div>
  );
};

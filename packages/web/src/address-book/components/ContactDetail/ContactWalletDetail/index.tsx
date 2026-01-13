import { EmptyState } from "../../../../ui/components/EmptyState.tsx";
import { Tabs } from "../../../../ui/index.ts";
import { cardClasses } from "../../../../utils/constants.ts";
import { WalletDetail } from "../../../types.ts";
import { contactDetailTabs } from "../constants.tsx";
import { WalletDetailAccordion } from "./WalletDetailAccordion.tsx";
import React, { useState } from "react";

type Props = {
  wallets: WalletDetail[];
};

export const ContactWalletDetails = ({ wallets = [] }: Props) => {
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  return (
    <div className="flex flex-1 flex-col space-y-4">
      {!!wallets?.length && (
        <>
          <div className={cardClasses}>
            <Tabs
              tabs={contactDetailTabs}
              activeTabIndex={activeTabIndex}
              onTabClick={setActiveTabIndex}
            />
          </div>
          {wallets.map((wallet) => (
            <WalletDetailAccordion walletDetail={wallet} />
          ))}
        </>
      )}
      {!wallets?.length && (
        <div className={cardClasses}>
          <EmptyState
            title="No connected wallets yet"
            subTitle="Currently you don’t have any address yet, get started by adding your first address."
          />
        </div>
      )}
    </div>
  );
};

import { LinkOrganization } from "../organization/index.ts";
import { PageWrapper } from "../ui/components/PageWrapper.tsx";
import { Button, Card, Tabs } from "../ui/index.ts";
import { AddressGroupsTable } from "./components/AddressGroups.tsx";
import { ContactsAndAddressesTable } from "./components/ContactsAndAddressesTable.tsx";
import {
  OrgContact,
  useOrganizationContacts,
} from "./hooks/useOrganizationContacts.ts";
import { useOrganizationWalletGroups } from "./hooks/useOrganizationWalletGroups.ts";
import { useOrganizationWallets } from "./hooks/useOrganizationWallets.ts";
import { PropertyType } from "@fountain/common/src/PropertyType.ts";
import {
  UserIcon,
  UserPlusIcon,
  UsersIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { useCallback, useState } from "react";

const ADDRESS_BOOK_TABS = [
  {
    label: "Internal",
    Icon: UserIcon,
  },
  {
    label: "External",
    Icon: UserIcon,
  },
  {
    label: "Address Groups",
    Icon: UsersIcon,
  },
  {
    label: "Requests",
    Icon: UserPlusIcon,
    disabled: true,
  },
  {
    label: "Deactivated",
    Icon: XCircleIcon,
    disabled: true,
  },
];

export const AddressBookView = () => {
  const { contacts } = useOrganizationContacts();
  const { wallets } = useOrganizationWallets();
  const { walletGroups } = useOrganizationWalletGroups();
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  const getContactsByType = useCallback(
    (t: PropertyType<OrgContact, "__typename">) => {
      return contacts.filter((c) => c.__typename === t);
    },
    [contacts],
  );

  const getWalletsByType = useCallback(
    (t: PropertyType<OrgContact, "__typename">) => {
      return wallets
        .filter((w) => w.contact.__typename === t)
        .map((w) => {
          return {
            ...w,
            groups: walletGroups.filter((group) =>
              group.wallets.some((wallet) => wallet.walletId === w.walletId),
            ),
          };
        });
    },
    [wallets, walletGroups],
  );

  return (
    <PageWrapper title="Address Book">
      <div className="flex flex-col space-y-5 p-5">
        <Card>
          <Tabs
            tabs={ADDRESS_BOOK_TABS}
            activeTabIndex={activeTabIndex}
            onTabClick={setActiveTabIndex}
            dropdownItems={[
              <LinkOrganization to="/address-book/create-address-group">
                <Button size="sm" variant="outlinedNoBorder">
                  Address Group
                </Button>
              </LinkOrganization>,
              <LinkOrganization to="/address-book/create-address">
                <Button size="sm" variant="outlinedNoBorder">
                  Address
                </Button>
              </LinkOrganization>,
              <LinkOrganization to="/address-book/create-contact">
                <Button size="sm" variant="outlinedNoBorder">
                  Contact
                </Button>
              </LinkOrganization>,
            ]}
          />
        </Card>
        <Card className="min-h-max">
          {(() => {
            switch (activeTabIndex) {
              case 0:
                return (
                  <ContactsAndAddressesTable
                    contacts={getContactsByType("InternalContact")}
                    wallets={getWalletsByType("InternalContact")}
                  />
                );
              case 1:
                return (
                  <ContactsAndAddressesTable
                    contacts={getContactsByType("ExternalContact")}
                    wallets={getWalletsByType("ExternalContact")}
                  />
                );
              case 2:
                return <AddressGroupsTable />;
              default:
                return null;
            }
          })()}
        </Card>
      </div>
    </PageWrapper>
  );
};

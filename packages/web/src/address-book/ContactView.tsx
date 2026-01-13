import { LinkOrganization } from "../organization";
import { Accordion, Badge, Button, Card, Divider, Tabs } from "../ui";
import { EmptyState } from "../ui/components/EmptyState";
import { PageWrapper } from "../ui/components/PageWrapper";
import { UserInfo } from "../ui/components/UserInfo";
import { WalletDetailsCard } from "./components/WalletDetail/WalletDetailCard";
import { WalletDetailHeader } from "./components/WalletDetail/WalletDetailHeader";
import { useGetContact } from "./hooks/useGetContact";
import { WalletDetail } from "./types";
import { CheckCircleIcon, UserPlusIcon } from "@heroicons/react/16/solid";
import {
  BookOpenIcon,
  EnvelopeIcon,
  UserCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";

const contactDetailTabs = [
  {
    label: "Active",
    Icon: CheckCircleIcon,
  },
  {
    label: "Wallet Requests",
    Icon: UserPlusIcon,
    disabled: true,
  },
  {
    label: "Deactivated",
    Icon: XCircleIcon,
    disabled: true,
  },
];

export const ContactView = () => {
  const { contactId } = useParams();
  const { contact } = useGetContact(contactId);
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  const walletsDetails = useMemo((): WalletDetail[] => {
    if (!contact) return [];
    return contact.wallets.map(
      (w) =>
        ({
          depositDestination: "Yes",
          groups: [],
          metaMaskName: "Metamask",
          signingCapability: "Yes",
          wallerAddress: w.address,
          walletName: w.name,
          id: w.walletId,
          chainIds: w.chainIds,
        }) as WalletDetail,
    );
  }, [contact]);

  return (
    <PageWrapper
      title=""
      breadcrumbs={[
        {
          link: "/address-book",
          title: "Address Book",
        },
        {
          link: "",
          title: "Contact Details",
        },
      ]}
    >
      {contact && (
        <div className="flex flex-1 space-x-5">
          <Card className="h-max max-w-90 flex-col space-y-4">
            <div className="flex flex-1 items-center space-x-2 border-b border-secondary pb-4">
              <UserInfo
                avatarSize="xl"
                name={`${contact.firstName} ${contact.lastName}`}
                classes={{
                  root: "flex-1 space-x-3",
                  userName: "text-lg font-medium w-16",
                }}
              />

              <Badge
                label={
                  contact.__typename === "ExternalContact"
                    ? "External Contact"
                    : "Team Member"
                }
              />
            </div>

            <div className="flex items-center space-x-1">
              <div className="flex items-center space-x-2">
                <EnvelopeIcon className="size-5 text-headings" />
                <span className="text-body">{`Email:`}</span>
              </div>
              <span className="flex flex-1 justify-end text-body">
                {contact.email}
              </span>
            </div>
            <Divider variant="horizontal" className="w-full bg-divider" />
            <div className="flex items-center space-x-1">
              <div className="flex items-center space-x-2">
                <UserCircleIcon className="size-5 text-headings" />
                <span className="text-body">{`Form:`}</span>
              </div>
              <span className="flex flex-1 justify-end text-body">
                {contact.orgName ? "Organization" : "Individual"}
              </span>
            </div>
            <Divider variant="horizontal" className="w-full bg-divider" />
            <div className="flex items-center space-x-1">
              <div className="flex items-center space-x-2">
                <BookOpenIcon className="size-5 text-headings" />
                <span className="text-body">{`Type:`}</span>
              </div>
              <span className="flex flex-1 justify-end text-body">
                Internal
              </span>
            </div>
            <Divider variant="horizontal" className="w-full bg-divider" />
          </Card>

          <div className="flex flex-1 flex-col space-y-4">
            {!!walletsDetails.length && (
              <>
                <Card>
                  <Tabs
                    tabs={contactDetailTabs}
                    activeTabIndex={activeTabIndex}
                    onTabClick={setActiveTabIndex}
                  />
                </Card>
                {walletsDetails.map((wallet) => (
                  <Accordion
                    label={
                      <WalletDetailHeader
                        walletDetail={wallet}
                        truncateAddress
                      />
                    }
                  >
                    <WalletDetailsCard
                      walletDetail={wallet}
                      hideHeader
                      hideOwner
                      footer={
                        <div className="flex items-center justify-between">
                          <LinkOrganization
                            to={`/address-book/address/${wallet.id}`}
                          >
                            <Button size="xs">View Details</Button>
                          </LinkOrganization>
                        </div>
                      }
                    />
                  </Accordion>
                ))}
              </>
            )}
            {!walletsDetails.length && (
              <Card>
                <EmptyState
                  title="No connected wallets yet"
                  subTitle="Currently you don’t have any address yet, get started by adding your first address."
                />
              </Card>
            )}
          </div>
        </div>
      )}
    </PageWrapper>
  );
};

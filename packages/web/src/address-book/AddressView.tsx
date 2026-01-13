import { Card } from "../ui";
import { PageWrapper } from "../ui/components/PageWrapper";
import { WalletDetailsCard } from "./components/WalletDetail/WalletDetailCard";
import { useGetWallet } from "./hooks/useGetWallet";
import { useParams } from "react-router-dom";

export const AddressView = () => {
  const { addressId } = useParams();
  const { wallet } = useGetWallet(addressId);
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
          title: "Address Details",
        },
      ]}
    >
      {wallet && (
        <Card>
          <WalletDetailsCard
            walletDetail={{
              walletName: wallet.name,
              wallerAddress: wallet.address,
              signingCapability: "Yes",
              depositDestination: "Yes",
              metaMaskName: "Metamask",
              groups: [],
              owner: `${wallet.contact.firstName} ${wallet.contact.lastName}`,
              id: wallet.walletId,
              chainIds: wallet.chainIds,
            }}
          />
        </Card>
      )}
    </PageWrapper>
  );
};

import { PageWrapper } from "../ui/components/PageWrapper";
import { GroupDetail } from "./components/GroupDetail";
import { useOrganizationWalletGroups } from "./hooks/useOrganizationWalletGroups";
import { useMemo } from "react";
import { useParams } from "react-router-dom";

export const AddressGroupView = () => {
  const { groupId } = useParams();
  const { walletGroups } = useOrganizationWalletGroups();

  const groupSelected = useMemo(() => {
    return walletGroups.find((group) => group.id === groupId);
  }, [groupId, walletGroups]);

  return (
    <PageWrapper
      title=""
      breadcrumbs={[
        { title: "Address Book", link: "/address-book" },
        { title: "Address Group Details", link: "" },
      ]}
    >
      {groupSelected && <GroupDetail group={groupSelected} />}
    </PageWrapper>
  );
};

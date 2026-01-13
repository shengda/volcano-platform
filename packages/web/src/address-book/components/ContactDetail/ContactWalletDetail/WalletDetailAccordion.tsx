import { LinkOrganization } from "../../../../organization/index.ts";
import { Accordion, Button } from "../../../../ui/index.ts";
import { WalletDetail } from "../../../types.ts";
import { WalletDetailsCard } from "../../WalletDetail/WalletDetailCard.tsx";
import { WalletDetailHeader } from "../../WalletDetail/WalletDetailHeader.tsx";

type Props = {
  walletDetail?: WalletDetail;
};

export const WalletDetailAccordion = ({ walletDetail }: Props) => {
  return (
    <Accordion
      label={<WalletDetailHeader walletDetail={walletDetail} truncateAddress />}
    >
      <WalletDetailsCard
        walletDetail={walletDetail}
        hideHeader
        hideOwner
        footer={
          <div className="flex items-center justify-between">
            <LinkOrganization to={`/wallet/${walletDetail?.id}`}>
              <Button size="xs">View Details</Button>
            </LinkOrganization>
          </div>
        }
      />
    </Accordion>
  );
};

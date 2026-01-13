import { AvatarGroup, Badge, Divider } from "../../../ui";
import { CopyButton } from "../../../ui/components/CopyButton.tsx";
import { NetworkInfo } from "../../../ui/components/NetworkInfo.tsx";
import { TransactionDetail } from "../../types.ts";
import { RoleGroupAccordion } from "./RoleGroupAccordion.tsx";
import { useMemo } from "react";

type Props = {
  transactionDetails: TransactionDetail;
};

export const TransactionDetails = ({ transactionDetails }: Props) => {
  const details = useMemo(
    () => [
      {
        label: "Account Address",
        value: (
          <div className="flex items-center space-x-1">
            <span className="text-body">
              {transactionDetails?.accountAddress}
            </span>
            <CopyButton content={transactionDetails.accountAddress} />
          </div>
        ),
      },
      {
        label: "Network",
        value: (
          <NetworkInfo
            avatarSize="xs"
            name={transactionDetails?.network?.name}
          />
        ),
      },
      {
        label: "Account Status",
        value: <Badge label={transactionDetails?.status} theme="success" />,
      },
      {
        label: "Owners",
        value: (
          <AvatarGroup
            options={transactionDetails?.owners?.map(({ name }) => ({
              name,
              src: "",
              type: "user",
            }))}
            size="sm"
            maxAvatarsToShow={4}
            showNames
          />
        ),
      },
      {
        label: "Account Status",
        value: (
          <span className="tex-sm font-medium text-information underline">
            Go to Account
          </span>
        ),
      },
    ],
    [transactionDetails],
  );

  return (
    <div className="flex flex-col space-y-4">
      <div className="flex flex-col space-y-3">
        {details?.map(({ label, value }) => (
          <div className="flex items-center space-x-4">
            <span className="text-base font-medium">{`${label}:`}</span>
            <div className="flex flex-1 items-center justify-end">{value}</div>
          </div>
        ))}
      </div>
      <Divider variant="horizontal" className="w-full" />
      {transactionDetails?.ruleGroups?.map((group) => (
        <>
          <RoleGroupAccordion ruleGroup={group} />
          <Divider variant="horizontal" className="w-full" />
        </>
      ))}
    </div>
  );
};

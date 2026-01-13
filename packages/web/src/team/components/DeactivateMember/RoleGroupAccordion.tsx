import { NetworkInfo } from "../../../ui/components/NetworkInfo.tsx";
import { UserInfo } from "../../../ui/components/UserInfo.tsx";
import { Accordion, Badge, Divider, Table } from "../../../ui/index.ts";
import { truncate } from "../../../utils/index.ts";
import { useGetRoleGroupAccordionTableData } from "../../hooks/useGetRoleGroupAccordionTableData.tsx";
import { RuleGroup } from "../../types.ts";
import { AdjustmentsHorizontalIcon } from "@heroicons/react/16/solid";
import React, { useMemo } from "react";

type Props = {
  ruleGroup: RuleGroup;
};

export const RoleGroupAccordion = ({ ruleGroup }: Props) => {
  const { columns, data } = useGetRoleGroupAccordionTableData({
    data: ruleGroup?.rulesData,
  });
  const details = useMemo(
    () => [
      {
        label: "Rule Group",
        value: (
          <span className="text-sm text-body">{ruleGroup?.groupName}</span>
        ),
      },
      {
        label: "Delegates",
        value: (
          <div className="flex flex-col space-y-2">
            {ruleGroup?.delegates.map(({ name, address }) => (
              <div className="flex items-center space-x-2">
                <UserInfo
                  classes={{
                    userName: "text-xs text-body",
                  }}
                  avatarSize="xs"
                  name={name}
                />
                <Divider variant="vertical" className="h-4/6" />
                <span className="text-xs text-body">{truncate(address)}</span>
              </div>
            ))}
          </div>
        ),
      },
    ],
    [ruleGroup?.delegates, ruleGroup?.groupName],
  );

  return (
    <Accordion
      classes={{
        root: "p-0 h-full",
      }}
      label={
        <span className="flex-1 text-base font-semibold">Rule Group 1</span>
      }
    >
      <div className="flex flex-col space-y-4">
        <div className="flex flex-col space-y-2">
          {details?.map(({ label, value }) => (
            <div className="flex space-x-4">
              <span className="text-sm font-medium">{`${label}:`}</span>
              <div className="flex flex-1 justify-end">{value}</div>
            </div>
          ))}
        </div>
        <div className="flex flex-col rounded-md border border-secondary">
          <div className="flex items-center space-x-2 border-b border-secondary p-3">
            <span className="text-sm text-body">{`#${ruleGroup?.groupName}`}</span>
            <Badge
              theme="information"
              label="Spending Limit"
              RenderIcon={AdjustmentsHorizontalIcon}
            />
            <Divider variant="vertical" className="h-full" />
            <NetworkInfo name={ruleGroup?.network?.name} />
          </div>
          <div className="flex space-x-2 border-b border-secondary p-3">
            <span className="text-xs font-medium text-muted">
              Whitelisted Address
            </span>
            <div className="flex flex-1 justify-end">
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                {ruleGroup?.delegates?.map(({ name, address }) => (
                  <div className="flex items-center space-x-2">
                    <UserInfo
                      classes={{
                        userName: "text-xs text-body font-medium",
                      }}
                      avatarSize="xs"
                      name={name}
                    />
                    <Divider variant="vertical" className="h-4/6" />
                    <span className="text-xs text-body">
                      {truncate(address)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="p-3">
            <Table
              classes={{
                rowCell: "border-t-0 border-x-0 !pt-0 pb-2",
              }}
              columns={columns}
              data={data}
            />
          </div>
        </div>
      </div>
    </Accordion>
  );
};

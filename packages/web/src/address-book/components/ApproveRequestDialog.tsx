import { TabVariants } from "../../ui/components/Tabs.types.tsx";
import { Button, Divider, Modal, Tabs } from "../../ui/index.ts";
import { CheckIcon, NoSymbolIcon } from "@heroicons/react/24/outline";
import React, { ReactNode, useState } from "react";

type Props = {
  open?: boolean;
  onClose?: () => void;
  children?: ReactNode;
  onApprove?: () => void;
  onDecline?: () => void;
};

const tabs = [
  {
    label: "Before",
  },
  {
    label: "After",
  },
];

export const ApproveRequestDialog = ({
  open,
  onClose,
  onApprove,
  onDecline,
  children,
}: Props) => {
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  return (
    <Modal showCloseButton className="w-160" isOpen={open} onClose={onClose}>
      <div className="flex flex-col space-y-5">
        <span className="text-lg font-semibold text-headings">
          Edit Request
        </span>
        <Tabs
          classes={{
            root: "flex items-center justify-center",
          }}
          variant={TabVariants.CONTAINED}
          tabs={tabs}
          activeTabIndex={activeTabIndex}
          onTabClick={setActiveTabIndex}
        />
        {children}
        <Divider variant="horizontal" className="w-full" />
        <div className="flex flex-1 items-center space-x-3">
          <Button
            onClick={onDecline}
            className="flex-1 bg-action-danger"
            size="sm"
            LeftIcon={<NoSymbolIcon className="size-4" />}
          >
            Decline Changes
          </Button>
          <Button
            className="flex-1"
            onClick={onApprove}
            size="sm"
            LeftIcon={<CheckIcon className="size-4" />}
          >
            Approve Changes
          </Button>
        </div>
      </div>
    </Modal>
  );
};

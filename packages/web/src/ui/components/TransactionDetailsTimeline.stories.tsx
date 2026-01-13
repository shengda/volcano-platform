import { noop } from "../../utils/hooks/helper.ts";
import { TransactionDetailsTimeline } from "./TransactionDetailsTimeline.tsx";
import {
  TimelineRow,
  TransactionActions,
  TransactionStatus,
} from "./TransactionDetailsTimeline.types.ts";
import { Story } from "@ladle/react";

const timeline: TimelineRow[] = [
  {
    action: TransactionActions.CREATE,
    signers: [
      {
        status: TransactionStatus.APPROVED,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
    ],
  },
  {
    action: TransactionActions.NEED_APPROVAL,
    signers: [
      {
        status: TransactionStatus.APPROVED,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
      },
      {
        status: TransactionStatus.APPROVED,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
    ],

    metaData: (
      <span className="text-sm text-body">
        (<span className="font-semibold">2</span> out of{" "}
        <span className="font-semibold">2</span> required)
      </span>
    ),
  },
  {
    action: TransactionActions.EXECUTE,
    signers: [
      {
        status: TransactionStatus.APPROVED,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
    ],
  },
  {
    action: TransactionActions.PAUSE,
    signers: [
      {
        status: TransactionStatus.APPROVED,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
    ],
  },
  {
    action: TransactionActions.ACTIVATE,
    signers: [
      {
        status: TransactionStatus.APPROVED,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
    ],
  },
  {
    action: TransactionActions.SIGN_OFF,
    signers: [
      {
        status: TransactionStatus.APPROVED,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
    ],
  },
];
const rejectedTimeline: TimelineRow[] = [
  {
    action: TransactionActions.CREATE,
    signers: [
      {
        status: TransactionStatus.APPROVED,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
    ],
  },
  {
    action: TransactionActions.NEED_APPROVAL,
    signers: [
      {
        status: TransactionStatus.PENDING,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
      {
        status: TransactionStatus.PENDING,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
    ],
    metaData: (
      <span className="text-sm text-body">
        (<span className="font-semibold">0</span> out of{" "}
        <span className="font-semibold">2</span> required)
      </span>
    ),
  },
  {
    action: TransactionActions.NEED_APPROVAL,
    signers: [
      {
        status: TransactionStatus.APPROVED,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
      {
        status: TransactionStatus.APPROVED,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
    ],

    metaData: (
      <span className="text-sm text-body">
        (<span className="font-semibold">2</span> out of{" "}
        <span className="font-semibold">2</span> required)
      </span>
    ),
  },
  {
    action: TransactionActions.REJECT,
    signers: [
      {
        status: TransactionStatus.REJECTED,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
    ],
  },
  {
    action: TransactionActions.EXECUTE,
    signers: [
      {
        status: TransactionStatus.APPROVED,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
    ],
  },
  {
    action: TransactionActions.PAUSE,
    signers: [
      {
        status: TransactionStatus.APPROVED,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
    ],
  },
  {
    action: TransactionActions.ACTIVATE,
    signers: [
      {
        status: TransactionStatus.APPROVED,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
    ],
  },
  {
    action: TransactionActions.SIGN_OFF,
    signers: [
      {
        status: TransactionStatus.APPROVED,
        user: {
          name: "Trung Nguyen",
          walletAddress: "0x3De5fDex6V9beD2457xOwZaQpFTD2672",
        },
        createdAt: new Date(),
      },
    ],
  },
];

const nextActionsSample2 = [
  { type: TransactionActions.REJECT, disabled: false },
  { type: TransactionActions.REPLACE, disabled: false },
  { type: TransactionActions.NEED_APPROVAL, disabled: true },
];

const nextActionsSample1 = [
  { type: TransactionActions.CANCEL, disabled: true },
  { type: TransactionActions.PAUSE },
  { type: TransactionActions.SIGN_OFF },
];

export const TransactionDetailsTimelineStory: Story = () => {
  return (
    <div className="flex w-full space-x-2 bg-gray-200 p-8">
      <div className="w-1/2">
        <TransactionDetailsTimeline
          nextActions={nextActionsSample1}
          timelineData={timeline}
          onActionButtonClick={noop}
        />
      </div>
      <TransactionDetailsTimeline
        classes={{
          root: "w-1/2",
        }}
        nextActions={nextActionsSample2}
        timelineData={rejectedTimeline}
        onActionButtonClick={noop}
      />
    </div>
  );
};

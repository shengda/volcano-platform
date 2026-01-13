import { Alert } from "./Alert.tsx";
import { ALERT_VARIANTS, AlertVariants } from "./Alert.types";
import { Button } from "./Button.tsx";
import { Story } from "@ladle/react";
import { ReactNode } from "react";

export const AlertStory: Story = () => {
  return (
    <div className="flex flex-col space-y-5">
      {CONFIGS.map((config) => (
        <Alert {...config} />
      ))}
    </div>
  );
};

type Config = Readonly<{
  key: string;
  variant: AlertVariants;
  title?: string;
  desc?: ReactNode;
  dismissible?: boolean;
  actions?: ReactNode[];
  cta?: string;
  onCtaClick: () => void;
  onDismiss: () => void;
}>;

const ALERT_TYPES = [
  {
    title: "Attention needed",
    desc: (
      <span>
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Aliquid
        pariatur, ipsum similique veniam quo totam eius aperiam dolorum. ipsum
        similique veniam quo totam eius aperiam dolorum
      </span>
    ),
  },
  {
    title: "",
    desc: (
      <span>
        You have no credits left.{" "}
        <span className="text-sm font-medium underline">
          Upgrade your account to add more credits.
        </span>
      </span>
    ),
  },
  {
    title: "Attention needed",
    dismissible: true,
  },
  {
    title:
      "A new software update is available. See what’s new in version 2.0.4. ",
    cta: "Details",
  },
  {
    title: "There were no errors with your submission",
    desc: (
      <span>
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Aliquid
        pariatur, ipsum similique veniam quo totam eius aperiam dolorum.
      </span>
    ),
    actions: [
      <Button
        variant="link"
        className="border-0 !px-0 text-[currentColor] hover:bg-transparent"
      >
        View Status
      </Button>,
      <Button
        variant="link"
        className="border-0 !px-0 text-[currentColor] hover:bg-transparent"
      >
        Dismiss
      </Button>,
    ],
  },
  {
    title: "There were 2 errors with your submission",
    desc: (
      <ul className="list-disc pl-3.5">
        <li className="text-sm font-normal">
          Your password must be at least 8 characters
        </li>
        <li className="text-sm font-normal">
          Your password must included at least one pro wrestling finishing move
        </li>
      </ul>
    ),
  },
];

const CONFIGS = (() => {
  const result: Config[] = [];

  for (const variant of ALERT_VARIANTS) {
    for (const type of ALERT_TYPES) {
      const { title, desc, actions, cta, dismissible } = type;
      result.push({
        key: [title, cta, dismissible, variant].join(":"),
        variant,
        title,
        desc,
        cta,
        dismissible,
        actions,
        onDismiss: () => {},
        onCtaClick: () => {},
      });
    }
  }

  return result;
})();

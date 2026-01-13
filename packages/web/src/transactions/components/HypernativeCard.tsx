import hypernativeSetup from "../../components/images/hypernative-screenshot.png";
import { Button } from "../../components/ui/Button";
import { FullSafeIntentFragment } from "../../gql/generated/graphql";
import { LinkOrganization } from "../../organization";
import { Modal, Switch } from "../../ui";
import { Card } from "../../ui/components/Card";
import { CopyButton } from "../../ui/components/CopyButton";
import { Divider } from "../../ui/components/Divider";
import { HYPERNATIVE_TRIGGER_BASE_URL } from "../constants";
import { UPDATE_SAFE_INTENT } from "../utils/getSafeIntent";
import { useMutation } from "@apollo/client";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { useState } from "react";

export const HypernativeCard = ({
  intent,
  refetch,
}: {
  intent: FullSafeIntentFragment;
  refetch: () => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [updateSafeIntent, { loading }] = useMutation(UPDATE_SAFE_INTENT);
  const onUpdateIsForPlayground = async (isForPlayground: boolean) => {
    if (!intent?.id) {
      throw new Error("Safe intent not found");
    }
    await updateSafeIntent({
      variables: { input: { id: intent.id, isForPlayground } },
    }).then(() => {
      refetch();
    });
  };
  const webhookUrl = `${HYPERNATIVE_TRIGGER_BASE_URL}/${intent.safeIntentHash}`;
  return (
    <>
      <Card className="flex flex-col">
        <div className="flex w-full flex-row items-center justify-between gap-1">
          <p className="font-semibold text-headings">Trigger Setup</p>
          <div className="flex items-center gap-1">
            <ExclamationTriangleIcon className="h-5 w-5 text-error" />
            <ExclamationTriangleIcon className="h-5 w-5 text-error" />
            <ExclamationTriangleIcon className="h-5 w-5 text-error" />
          </div>
        </div>
        <Divider className="my-3" />
        <div className="flex flex-row items-center justify-end gap-1 pb-2">
          <Switch
            checked={intent.isForPlayground}
            disabled={loading}
            onChange={(event) => onUpdateIsForPlayground(event.target.checked)}
          />
          <p className="text-sm">Test mode</p>
        </div>

        <div className="flex flex-col gap-2xs pl-2">
          <p className="text-sm">
            In order to complete the setup for this trigger, please perform the
            following in your Hypernative account:
          </p>
          <ul className="flex flex-col gap-2 px-4">
            <li>
              <p className="text-sm">
                1. Connect your monitors to a channel of type Fountain
              </p>
            </li>
            <li>
              <p className="text-sm">2. Set the Webhook URL to:</p>
              <div className="flex w-full flex-row items-center justify-center gap-1 pt-2">
                <p className="max-w-[450px] overflow-auto whitespace-nowrap rounded-md border p-1 text-sm font-semibold text-body">
                  {webhookUrl}
                </p>

                <CopyButton content={webhookUrl} />
              </div>
            </li>
            <li>
              <p className="text-sm">3. Add your own API key in the headers:</p>
              <div className="flex w-full flex-row items-center justify-center gap-1 py-2">
                <p className="text-sm">{"x-api-key: "}</p>
                <LinkOrganization to={"/settings?tabIndex=3"} target="_blank">
                  <p className="text-sm underline">{"<your-api-key>"}</p>
                </LinkOrganization>
              </div>
            </li>
            <li className="flex flex-row items-center gap-1">
              <p className="text-sm">
                Your Hypernative channels setup should look like{" "}
              </p>
              <Button
                variant="link"
                onClick={() => setIsOpen(true)}
                size="custom"
              >
                this
              </Button>
            </li>
          </ul>
        </div>
        <Divider className="my-3" />
      </Card>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(!isOpen)}>
        <img src={hypernativeSetup} alt="Hypernative setup" />
      </Modal>
    </>
  );
};

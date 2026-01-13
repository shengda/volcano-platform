import { useSignSafeIntent } from "../../automations/utils/intentActionManager";
import { FullSafeIntentFragment } from "../../gql/generated/graphql";
import { LinkOrganization } from "../../organization";
import { Badge } from "../../ui/components/Badge";
import { Button } from "../../ui/components/Button";
import { Card } from "../../ui/components/Card";
import { CenteredSpinner } from "../../ui/components/CenteredSpinner";
import { Divider } from "../../ui/components/Divider";
import { useEthersSigner } from "../../wallet/utils/ethersAdapter";
import { DetailItem } from "./transaction-details/DetailItem";
import {
  StaticIntentSafeIntentSchema,
  signSafeIntent,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import {
  ArrowTopRightOnSquareIcon,
  CheckIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/solid";
import { useWalletClient } from "wagmi";

const SafeIntentSignatureSpot = ({
  safeIntentInput,
  refetch,
}: {
  safeIntentInput: FullSafeIntentFragment;
  refetch: () => void;
}) => {
  const { data: wallet, isLoading } = useWalletClient();
  const { signSafeIntent: signSafeIntentMutation } = useSignSafeIntent();
  const isOwner = safeIntentInput?.safe.ownerAddresses.includes(
    wallet?.account?.address ?? "",
  );
  const walletSigner = useEthersSigner();
  const isAboveSigThreshold =
    safeIntentInput.signatures.length >= safeIntentInput.signaturesRequired;

  if (isLoading) {
    return <CenteredSpinner />;
  }

  if (safeIntentInput.actionStatus === "COMPLETE") {
    return (
      <Badge
        label="Intent complete"
        theme="information"
        RenderIcon={ExclamationCircleIcon}
        size="lg"
        rounding="square"
      />
    );
  }

  if (isAboveSigThreshold) {
    return (
      <Badge
        label="Intent active"
        theme="success"
        RenderIcon={CheckIcon}
        size="lg"
        rounding="square"
      />
    );
  }
  if (!wallet) {
    return <Button disabled>Connect wallet to sign</Button>;
  }

  if (isOwner) {
    return (
      <Button
        onClick={async () => {
          const safeIntent = safeIntentInput?.safeIntent
            ? StaticIntentSafeIntentSchema.parse(
                JSON.parse(safeIntentInput.safeIntent),
              )
            : undefined;
          if (!walletSigner) {
            throw new Error("No wallet signer");
          }
          if (!safeIntent) {
            throw new Error("No intent found");
          }
          const signature = await signSafeIntent({
            chainId: safeIntentInput.safe.chainId,
            signer: walletSigner,
            safeIntent,
          });
          await signSafeIntentMutation({
            variables: {
              input: {
                safeId: safeIntentInput.safe.safeId,
                safeIntentHash: safeIntentInput.safeIntentHash,
                signerAddress: Address.ofStringOrThrow(wallet.account.address),
                signature,
              },
            },
          }).then(refetch);
        }}
      >
        Add Signature
      </Button>
    );
  }

  return <Button disabled>Only owners can sign</Button>;
};

export const SafeIntentInformation = ({
  intent,
  refetch,
}: {
  intent: FullSafeIntentFragment;
  refetch: () => void;
}) => {
  const expandedViewLink = `/builder/${intent.id}`;
  return (
    <Card className="flex flex-col">
      <div className="flex w-full flex-row items-center justify-between">
        <p className="font-semibold text-headings">Details</p>
        <div className="flex items-center gap-6">
          {expandedViewLink && (
            <div className="flex items-center gap-2xs">
              <p className="text-sm">Expand</p>
              <LinkOrganization to={expandedViewLink} target="_blank">
                <ArrowTopRightOnSquareIcon className="size-4" />
              </LinkOrganization>
            </div>
          )}
        </div>
      </div>
      <Divider className="my-3" />
      <div className="flex flex-col gap-2xs">
        {intent.name && (
          <DetailItem
            keyVal="Name:"
            value={
              <div className="flex items-center gap-2xs text-sm text-body">
                <p className="font-semibold">{intent.name}</p>
              </div>
            }
          />
        )}
        <DetailItem
          keyVal="Type:"
          value={
            <div className="flex items-center gap-2xs text-sm text-body">
              <p className="font-semibold">Safe Intent</p>
            </div>
          }
        />
        <DetailItem
          keyVal="Signatures:"
          value={
            <div className="flex items-center gap-2xs text-sm text-body">
              {intent?.signatures?.length
                ? intent?.signatures?.map((sig) => (
                    <div key={sig.walletId}>{sig.walletName}</div>
                  ))
                : "No signatures"}
            </div>
          }
        />
        <Divider className="my-3" />
        <SafeIntentSignatureSpot safeIntentInput={intent} refetch={refetch} />
      </div>
    </Card>
  );
};

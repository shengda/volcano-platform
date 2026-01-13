import { InputWithLabel } from "../../components/ui/Input";
import {
  CompactSafeFieldsFragment,
  OwnerTransactionType,
  ProposeOwnerTransactionInput,
} from "../../gql/generated/graphql";
import { useNavigateOrg } from "../../organization";
import { SafeOption } from "../../safes/components/SelectSafeInput";
import { useSafeCompact } from "../../safes/hooks/useSafeCompact";
import { ReviewTransactionModal } from "../../transactions/components/ReviewTransactionModal";
import { useProposeOwnerTransaction } from "../../transactions/hooks/useProposeOwnerTransaction";
import { Button, Card } from "../../ui";
import { CenteredSpinner } from "../../ui/components/CenteredSpinner";
import { PageWrapper } from "../../ui/components/PageWrapper";
import { Textarea } from "../../ui/components/Textarea";
import { Tooltip } from "../../ui/components/Tooltip";
import { useGetWalletConnecter } from "../hooks/useGetWalletConnector";
import {
  WalletConnectRequest,
  WalletConnectRequestSchema,
  WalletConnectTxRequest,
} from "../types";
import { getPeerName } from "../utils";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import {
  createSafeTx,
  NO_SAFE_AT_ADDRESS,
  SafeCache,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { SessionTypes } from "@walletconnect/types";
import BN from "bignumber.js";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { useWalletClient } from "wagmi";

export const WalletConnectView = () => {
  const { safeId, chainId, request } = useParams();
  const navigate = useNavigateOrg();

  const castedChainId = ChainId.ofIntOrThrow(BigInt(Number(chainId)));

  const { safe, loading: isSafeLoading } = useSafeCompact({
    safeId: safeId!,
    chainId: ChainId.ofIntOrThrow(BigInt(Number(chainId))),
  });
  const { data: walletConnecter, isLoading: isWalletConnectorLoading } =
    useGetWalletConnecter(
      safe?.safeAddress
        ? {
            safeId: safeId!,
            safeAddress: safe?.safeAddress,
            chainId: castedChainId,
          }
        : undefined,
    );

  let walletConnectRequest;
  try {
    walletConnectRequest = WalletConnectRequestSchema.parse(
      JSON.parse(decodeURIComponent(requireNotNullish(request))),
    );
  } catch (e) {
    console.error("Failed to parse wallet connect request", e);
    navigate(`/account/${safeId}`);
    return null;
  }

  if (isSafeLoading || isWalletConnectorLoading) {
    return <CenteredSpinner />;
  }

  const txRequest = walletConnectRequest?.params.request.params[0];
  if (!walletConnectRequest || !safe || !txRequest || !walletConnecter) {
    return <div>Something went wrong... Please go back</div>;
  }
  const activeSessionsForSafe = walletConnecter.getActiveSessionsForSafe(
    safe.safeAddress,
    castedChainId,
  );

  const activeSession = activeSessionsForSafe.find(
    (session) => session.topic === walletConnectRequest.topic,
  );
  if (!activeSession) {
    return <div>No active session found</div>;
  }

  return (
    <PageWrapper
      title=""
      breadcrumbs={[
        {
          title: "Accounts",
          link: "/accounts",
        },
      ]}
      loading={isSafeLoading}
      loadingText="Loading account..."
      className="flex w-full justify-center"
    >
      <ProposalForm
        safe={safe}
        activeSession={activeSession}
        walletConnectRequest={walletConnectRequest}
        txRequest={txRequest}
        chainId={ChainId.ofIntOrThrow(BigInt(Number(chainId)))}
      />
    </PageWrapper>
  );
};

const ProposalForm = ({
  safe,
  activeSession,
  walletConnectRequest,
  chainId,
  txRequest,
}: {
  safe: CompactSafeFieldsFragment;
  activeSession: SessionTypes.Struct;
  walletConnectRequest: WalletConnectRequest;
  chainId: ChainId;
  txRequest: WalletConnectTxRequest;
}) => {
  const { proposeOwnerTransaction } = useProposeOwnerTransaction();
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [nonce, setNonce] = useState(0);
  const navigate = useNavigateOrg();
  const { data: walletClient } = useWalletClient();
  const [proposalName, setProposalName] = useState("");
  const [userDescription, setUserDescription] = useState("");

  if (typeof txRequest === "string") {
    return <div>Wallet connect does not yet support signatures</div>;
  }

  let requestValue: string | undefined = "0";
  if (txRequest.value) {
    try {
      const decodedValue = new BN(txRequest.value);
      requestValue = decodedValue.toString();
    } catch (e) {
      console.error("Failed to decode value", e);
    }
  }

  return (
    <>
      <div className="flex w-full flex-col gap-6 md:w-4/5 lg:w-4/5 xl:w-3/5 2xl:w-1/2">
        <SafeOption safe={{ ...safe, isWriteableNetwork: true }} />
        <div className="flex flex-col gap-3">
          <div className="w-full text-center text-sm font-medium">
            Request from {getPeerName(activeSession.peer)}
          </div>
          <div className="flex flex-col gap-3">
            <InputWithLabel
              label="Name"
              value={proposalName}
              onChange={(e) => setProposalName(e.target.value)}
            />
            <Textarea
              label="Description"
              value={userDescription}
              onChange={(e) => setUserDescription(e.target.value)}
            />
          </div>
          <Card className="flex flex-col gap-1">
            <p className="text py-2 font-bold">Proposal: </p>
            <div className="text-sm">
              <span className="font-semibold">to:</span> {txRequest.to}
            </div>
            <div className="text-sm">
              <span className="font-semibold">value:</span> {requestValue}
            </div>
            <div className="flex flex-row items-center gap-1">
              <p className="text-sm">
                <span className="font-semibold">data: </span>
              </p>
              <textarea
                className="w-full overflow-auto rounded-md border bg-inherit p-1 py-1 text-sm"
                value={txRequest.data}
                rows={3}
              />
            </div>
          </Card>
          <div className="flex w-full justify-end">
            <Tooltip
              title={
                !walletClient?.account.address
                  ? "Connect your wallet first"
                  : ""
              }
            >
              <Button
                onClick={() => {
                  setIsReviewModalOpen(true);
                }}
                disabled={!walletClient?.account.address}
              >
                Propose
              </Button>
            </Tooltip>
          </div>
        </div>
      </div>
      <ReviewTransactionModal
        isOpen={isReviewModalOpen}
        ReviewStep={
          <div className="flex w-full flex-col gap-3">
            <div className="flex w-full flex-col gap-1 rounded-xl border border-primary px-4 py-3 text-sm text-body">
              <div className="flex items-center justify-between">
                <p className="text-muted">Nonce</p>
                <p>#{nonce}</p>
              </div>
            </div>
          </div>
        }
        onSubmit={async () => {
          const safeTransactionData = {
            nonce: Number(nonce),
            operation: txRequest.operation ?? 0,
            to: txRequest.to,
            value: requestValue ?? "0",
            data: txRequest.data,
          };

          const { safeTx } = await createSafeTx(
            ChainId.ofIntOrThrow(BigInt(Number(chainId))),
            safe.safeAddress,
            safeTransactionData,
          );

          if (!safeTx) throw new Error("Missing safe transaction");

          const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
            chainId,
            safe.safeAddress,
          );
          if (safeSdk === NO_SAFE_AT_ADDRESS) {
            throw new Error("No safe found at address");
          }
          if (!walletClient) throw new Error("No wallet client found");

          const signed = await safeSdk.signTypedData(safeTx, "v4");
          const input: ProposeOwnerTransactionInput = {
            txType: OwnerTransactionType.WalletConnectTransaction,
            safeId: safe.safeId,
            nonce,
            signature: signed.data,
            signerAddress: Address.ofStringOrThrow(
              walletClient.account.address,
            ),
            txData: {
              data: safeTx.data.data,
              operation: safeTx.data.operation,
              to: Address.ofStringOrThrow(safeTx.data.to),
              value: BigInt(safeTx.data.value), // add metadata.automation here to determine if it is offchain or onchain
            },
            metadata: {
              walletConnectDetails: {
                pairingTopic: activeSession.pairingTopic,
                topic: activeSession.topic,
                sourceName: getPeerName(activeSession.peer),
                requestPayload: JSON.stringify(walletConnectRequest),
                eventId: walletConnectRequest.id?.toString(),
                userTitle: proposalName,
                userDescription,
              },
            },
          };
          const res = await proposeOwnerTransaction({
            variables: { input },
          });
          navigate(
            `/transaction/${
              requireNotNullish(res.data).proposeOwnerTransaction.transactionId
            }`,
          );
        }}
        safeId={safe.safeId}
        showNonceStep
        nonce={nonce}
        onChangeNonce={setNonce}
        onClose={() => setIsReviewModalOpen(false)}
      />
    </>
  );
};

import { InputWithLabel } from "../../components/ui/Input";
import { Button, Modal } from "../../ui";
import { CenteredSpinner } from "../../ui/components/CenteredSpinner";
import { useGetWalletConnecter } from "../hooks/useGetWalletConnector";
import { getPeerName, isPairingUri } from "../utils";
import WalletConnectWallet from "../wallet";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useQuery } from "@tanstack/react-query";
import { SessionTypes } from "@walletconnect/types";
import { useState } from "react";

//
// #region useGetSafeHeaderDetails {{{
//

type WalletConnectModalProps = {
  isOpen: boolean;
  onClose: () => void;
  chainId: ChainId;
  safeAddress: Address;
  safeId: string;
};

export const WalletConnectModal = ({
  isOpen,
  onClose,
  chainId,
  safeAddress,
  safeId,
}: WalletConnectModalProps) => {
  const { data: walletConnecter, isLoading: isWalletConnectorLoading } =
    useGetWalletConnecter(
      isOpen ? { safeId, safeAddress, chainId } : undefined,
    );

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xs">
      {isWalletConnectorLoading || !isOpen ? (
        <CenteredSpinner />
      ) : (
        <WalletConnectModalContent
          walletConnecter={requireNotNullish(walletConnecter)}
          safeAddress={safeAddress}
          chainId={chainId}
        />
      )}
    </Modal>
  );
};

/**
 * Kind of a wacky system since although getActiveSessions is sync function, it
 * doesn't immediately return the updated list of sessions. So we need to
 * refetch it. In order to only refetch when things change, change the speed of refetch temporarily right after
 * something changes (add connection, remove connection)
 */
const DEFAULT_REFETCH_INTERVAL = 3000;
const FAST_REFETCH_INTERVAL = 250;
const FAST_REFETCH_COUNT = 3;

const WalletConnectModalContent = ({
  walletConnecter,
  safeAddress,
  chainId,
}: {
  walletConnecter: WalletConnectWallet;
  safeAddress: Address;
  chainId: ChainId;
}) => {
  const [refetchInterval, setRefetchInterval] = useState(
    DEFAULT_REFETCH_INTERVAL,
  );
  const [refetchCount, setRefetchCount] = useState(0);
  const { data: allSessions } = useQuery({
    queryKey: ["allSessions", safeAddress, chainId],
    queryFn: () => {
      if (refetchInterval === FAST_REFETCH_INTERVAL) {
        setRefetchCount(refetchCount + 1);
      }
      if (refetchCount === FAST_REFETCH_COUNT) {
        setRefetchInterval(DEFAULT_REFETCH_INTERVAL);
        setRefetchCount(0);
      }
      return walletConnecter.getActiveSessionsForSafe(safeAddress, chainId);
    },
    refetchInterval,
  });

  // track these locally to trigger re-renders
  const [isLoading, setIsLoading] = useState(false);

  const sessions: SessionTypes.Struct[] | undefined = Object.values(
    allSessions?.reduce(
      (acc, session) => {
        acc[session.pairingTopic] = session;
        return acc;
      },
      {} as Record<string, SessionTypes.Struct>,
    ) ?? {},
  );

  /**
   * Define listeners for WalletConnect events
   */

  const onConnect = async (event) => {
    if (!isPairingUri(event.target.value)) {
      return;
    }

    try {
      setIsLoading(true);
      await walletConnecter?.connect(event.target.value);
      setRefetchInterval(FAST_REFETCH_INTERVAL);
    } catch (error) {
      console.error("error connecting", error);
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="flex flex-col items-center gap-2">
      <p>Connect dApps to this safe</p>
      <p className="text-sm">
        Paste the pairing code below to connect to your safe via WalletConnect
      </p>

      <InputWithLabel
        label=""
        placeholder="Pairing code"
        value=""
        disabled={isLoading}
        onChange={onConnect}
      />
      <div className="mt-2 flex w-full flex-col gap-1">
        {sessions.map((session) => (
          <div
            key={session.topic}
            className="flex items-center justify-between"
          >
            <p>Connection with {getPeerName(session.peer)}</p>
            <Button
              disabled={isLoading}
              onClick={async () => {
                try {
                  setIsLoading(true);
                  const matchingSessions = allSessions?.filter(
                    (s) => s.pairingTopic === session.pairingTopic,
                  );
                  if (matchingSessions) {
                    await Promise.all(
                      matchingSessions.map(async (s) => {
                        await walletConnecter.disconnectSession(s);
                      }),
                    );
                  }
                  setRefetchInterval(FAST_REFETCH_INTERVAL);
                } finally {
                  setIsLoading(false);
                }
              }}
            >
              Disconnect
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};

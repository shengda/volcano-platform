import { graphql, useQueryFunc } from "../../gql";
import {
  AutomationTxType,
  OwnerTransactionType,
  SafeTransactionsQuery,
  SignerClassification,
} from "../../gql/generated/graphql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { useNavigateOrg, useOrganization } from "../../organization";
import { usePolicyTypes } from "../../policies/hooks/usePolicyTypes";
import { mapPolicyTypeToPolicyContractType } from "../../policies/utils.policies";
import {
  SafeOwnerDetails,
  useSafeOwnersDetails,
} from "../../safes/hooks/useSafeOwnersDetails";
import { Button, Modal } from "../../ui";
import { AlertVariants } from "../../ui/components/Alert.types";
import {
  FeedbackModal,
  FeedbackModalProps,
} from "../../ui/components/FeedbackModal";
import { SelectInput } from "../../ui/components/Select";
import {
  TransactionDetailsTimeline,
  TransactionDetailsTimelineProps,
} from "../../ui/components/TransactionDetailsTimeline";
import {
  TimelineRow,
  TransactionActions,
  TransactionStatus,
} from "../../ui/components/TransactionDetailsTimeline.types";
import { useUserSafeRoles } from "../../utils/hooks/useUserSafeRole";
import { useGetWalletConnecter } from "../../wallet-connect/hooks/useGetWalletConnector";
import { useEthersSigner } from "../../wallet/utils/ethersAdapter";
import { useProposeOwnerTransaction } from "../hooks/useProposeOwnerTransaction";
import { useRejectAutomationTemplateProposal } from "../hooks/useRejectAutomationTemplateProposal";
import { useRejectDelegateTransaction } from "../hooks/useRejectDelegateTransaction";
import { isDelegateTransaction } from "../utils/isDelegateTransactionType";
import { submitConfirmationDoc } from "../utils/submitConfirmation";
import { TransactionViewQuery } from "../views/TransactionView";
import { useQuery } from "@apollo/client";
import { unreachable } from "@fountain/common/src/Assert";
import {
  EthSafeSignature,
  prepareProofsAndExecuteDelegateTx,
  executeSafeTransaction,
  createSafeTransaction,
  NO_SAFE_AT_ADDRESS,
  SafeCache,
  signDelegateTx,
  TransactionResult,
  createSafeRejectTx,
  BIG_DELEGATE_TX_GAS_LIMIT,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { PlayIcon, ShieldCheckIcon } from "@heroicons/react/16/solid";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { useChainModal, useConnectModal } from "@rainbow-me/rainbowkit";
import { ReactNode, useCallback, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { useAccount } from "wagmi";

//
// #region ReplaceTransactionModal
//

type TransactionReplacementOptions =
  | "automation"
  | "instant"
  | "policy"
  | "limit"
  | "safe";
const ReplaceTransactionModal = ({
  isOpen,
  onClose,
  tx,
}: {
  isOpen: boolean;
  tx: TransactionViewQuery;
  onClose(): void;
}) => {
  const navigate = useNavigateOrg();
  const [selectedOption, setSelectedOption] = useState<
    TransactionReplacementOptions | undefined
  >(undefined);

  const buildTBuilderLink = useCallback(
    (isAutomation: 0 | 1) => {
      if (!("nonce" in tx)) throw new Error("No nonce in transaction");
      return `/builder?replaceNonce=${tx.nonce}&isAutomation=${isAutomation}&safeId=${tx.safe.safeId}`;
    },
    [tx],
  );

  const handleReplace = useCallback(() => {
    if (!("nonce" in tx)) return;
    switch (selectedOption) {
      case "automation":
        navigate(buildTBuilderLink(1));
        break;
      case "instant":
        navigate(buildTBuilderLink(0));
        break;
      case "policy":
        navigate(`/account/${tx.safe.safeId}?tab=3&replaceNonce=${tx.nonce}`);
        break;
      case "limit":
        // Future feature
        break;
      case "safe":
        // Future feature
        break;
      default:
        break;
    }
  }, [tx, selectedOption, navigate, buildTBuilderLink]);
  return (
    <Modal isOpen={isOpen} onClose={onClose} showCloseButton>
      <p className="mb-lg text-center text-lg font-semibold text-headings">
        Replace Existing Transaction{" "}
      </p>
      <p className="mb-md text-center text-sm font-normal text-body">
        Transaction can be replaced with a new transaction with the same nonce.
      </p>
      <SelectInput
        value={selectedOption}
        onChange={(opt) =>
          setSelectedOption(opt as TransactionReplacementOptions)
        }
        options={
          [
            {
              value: "automation",
              label: (
                <div className="flex items-center gap-2xs text-sm font-medium text-body">
                  <PlayIcon className="h-4 w-4" />
                  Automation
                </div>
              ),
            },
            {
              value: "instant",
              label: (
                <div className="flex items-center gap-2xs text-sm font-medium text-body">
                  <ArrowRightIcon className="h-4 w-4" />
                  Transaction(s)
                </div>
              ),
            },
            {
              value: "policy",
              label: (
                <div className="flex items-center gap-2xs text-sm font-medium text-body">
                  <ShieldCheckIcon className="h-4 w-4" />
                  Policy
                </div>
              ),
            },
            // Disabling this for now since limit orders are not yet supported
            // {
            //   value: "limit",
            //   label: (
            //     <div className="flex items-center gap-2xs text-sm font-medium text-body">
            //       <ShieldExclamationIcon className="h-4 w-4" />
            //       Limit Order
            //     </div>
            //   ),
            // },
          ] as const satisfies ReadonlyArray<{
            value: TransactionReplacementOptions;
            label: ReactNode;
          }>
        }
        placeholder="Select new transaction type"
      />
      <Button className="mt-xl w-full" onClick={handleReplace}>
        Replace
      </Button>
    </Modal>
  );
};

//
// #endregion ReplaceTransactionModal
// #region Timeline
//

const SAFE_TRANSACTIONS = graphql(`
  query safeTransactions(
    $organizationId: OrganizationId!
    $safeId: SafeId
    $transactionIds: [TransactionId!]
  ) {
    transactions(
      input: {
        organizationId: $organizationId
        safeId: $safeId
        transactionIds: $transactionIds
      }
    ) {
      __typename
      ... on OwnerTransaction {
        transactionId
        nonce
        status
        confirmationDetails {
          confirmations {
            createdAt
            wallet {
              walletId
              address
            }
          }
        }
        createdBy {
          id
          firstName
          lastName
          email
          createdAt
        }
        txData {
          to
          value
          data
          operation
        }
      }

      ... on DelegateTransaction {
        transactionId
        transactionIndex
        status
        confirmationDetails {
          confirmations {
            createdAt
            wallet {
              walletId
              address
            }
          }
        }
        createdBy {
          id
          firstName
          lastName
          email
          createdAt
        }
        txData {
          to
          value
          data
          operation
        }
      }

      ... on StartAutomationTransaction {
        __typename
        type
      }
    }
  }
`);

type ApprovalStatusOfConnectedWallet =
  | "wallet-not-connected"
  | "ready-to-sign"
  | "not-allowed-to-sign"
  | "waiting-for-other-signatures"
  | "ready-to-execute"
  | "executed"
  | "ready-to-execute-later"
  | "replaced"
  | "rejected"
  | "wrong-network";

export const TransactionTimeline = ({ tx }: { tx: TransactionViewQuery }) => {
  const { orgId = "" } = useOrganization();
  const owners = useSafeOwnersDetails(tx.safe.safeId);
  const navigate = useNavigateOrg();

  const { data: walletConnector } = useGetWalletConnecter({
    safeId: tx.safe.safeId,
    safeAddress: tx.safe.safeAddress,
    chainId: ChainId.ofIntOrThrow(BigInt(tx.safe.chainId)),
  });

  const { invalidateTransactions, invalidateSafes } = useInvalidateQueries();

  const wallet = useAccount();
  const walletAddress = wallet.isConnected ? wallet.address : undefined;
  const walletSigner = useEthersSigner();

  const { data: userSafeRoles } = useUserSafeRoles(tx.safe.safeId);
  const isSafeOwner = !!userSafeRoles?.includes("owner");

  const { openConnectModal } = useConnectModal();
  const { openChainModal } = useChainModal();

  const [isExecutingAction, setIsExecutingAction] = useState(false);
  const { id: transactionId } = useParams();
  const { queryFunc: submitConfirmation } = useQueryFunc(submitConfirmationDoc);

  // TODO: fetch only reject transaction
  const { data: safeTransactions, refetch: refetchSafeTransactions } = useQuery(
    SAFE_TRANSACTIONS,
    {
      variables: {
        organizationId: orgId,
        safeId: tx.safe.safeId,
        transactionIds: transactionId ? [transactionId] : undefined,
      },
    },
  );

  const rejectTransactionExists = useMemo(() => {
    if (!("nonce" in tx)) {
      return undefined;
    }
    return (
      tx.__typename !== "RejectTransaction" &&
      safeTransactions?.transactions.find(
        (t) => t.__typename === "RejectTransaction" && t.nonce === tx.nonce,
      )
    );
  }, [safeTransactions, tx]);

  const timeline = useMemo(
    () => buildTimeline(tx, owners, safeTransactions?.transactions ?? []),
    [tx, owners, safeTransactions],
  );

  const [replaceTransactionModal, setReplaceTransactionModal] = useState(false);

  const [feedbackModal, setFeedbackModal] = useState<
    Omit<FeedbackModalProps, "onClose">
  >({
    isOpen: false,
  });

  const { chainId, safeAddress } = useMemo(
    () => ({
      chainId: ChainId.ofIntOrThrow(BigInt(tx.safe.chainId)),
      safeAddress: Address.ofStringOrThrow(tx.safe.safeAddress),
    }),
    [tx.safe.chainId, tx.safe.safeAddress],
  );

  const isDelegateTx = isDelegateTransaction(tx);

  const groupId = isDelegateTx ? tx.recommendedPolicy.groupId : undefined;

  const { policyTypes, called: fetchedPolicyTypes } = usePolicyTypes({
    safeId: tx.safe.safeId,
    groupId,
  });

  const ownerConfirmations = useMemo(
    () =>
      tx.confirmationDetails.confirmations.filter(
        (c) => c.signerClassification === "Owner",
      ),
    [tx.confirmationDetails.confirmations],
  );

  const transactionDelegateAddress =
    tx.__typename === "DelegateTransfer" ? tx.delegateAddress : undefined;

  const signingState: ApprovalStatusOfConnectedWallet = useMemo(() => {
    if (tx.status === "Executed") {
      return "executed";
    }

    if (tx.status === "Rejected") {
      return "rejected";
    }

    if (!wallet.isConnected) return "wallet-not-connected";

    if (ChainId.ofIntOrThrow(BigInt(Number(wallet.chainId))) !== chainId)
      return "wrong-network";

    if (tx.status === "ReadyToExecuteLater") {
      return "ready-to-execute-later";
    }

    if (tx.status === "Replaced") {
      if (
        (rejectTransactionExists &&
          rejectTransactionExists.status === "Executed") ||
        tx.__typename === "DelegateTransfer"
      ) {
        return "rejected";
      }
      return "replaced";
    }

    if (tx.status === "ReadyToExecute") {
      return "ready-to-execute";
    }

    const isOwner = Boolean(
      tx.safe.ownerAddresses.find((address) => address === walletAddress),
    );
    const ownerHasSigned = Boolean(
      ownerConfirmations.find((x) => x.wallet.address === walletAddress),
    );
    const isDelegate =
      isDelegateTx && transactionDelegateAddress === walletAddress;
    const delegateHasSigned = Boolean(
      tx.confirmationDetails.confirmations.find(
        (x) => x.signerClassification === "Delegate",
      ),
    );

    if (
      (!isDelegateTx && isOwner && ownerHasSigned) ||
      (isDelegateTx &&
        ((isDelegate && delegateHasSigned) || (isOwner && ownerHasSigned)))
    ) {
      return "waiting-for-other-signatures";
    }

    if (
      (!isDelegateTx && isOwner && !ownerHasSigned) ||
      (isDelegateTx &&
        ((isDelegate && !delegateHasSigned) || (isOwner && !ownerHasSigned)))
    ) {
      return "ready-to-sign";
    }

    return "not-allowed-to-sign";
  }, [
    tx.status,
    tx.safe.ownerAddresses,
    tx.confirmationDetails.confirmations,
    tx.__typename,
    wallet.isConnected,
    wallet.chainId,
    chainId,
    ownerConfirmations,
    isDelegateTx,
    transactionDelegateAddress,
    walletAddress,
    rejectTransactionExists,
  ]);

  const infoByStatus = useMemo(() => {
    return getButtonsAndAlertStatus({
      txTypename: tx.__typename,
      signingState,
      existsRejectTx: Boolean(rejectTransactionExists),
      isExecutingAction,
      openConnectModal,
      openChainModal,
      isDelegateTransaction: isDelegateTx,
      isSafeOwner,
    });
  }, [
    tx.__typename,
    signingState,
    rejectTransactionExists,
    isDelegateTx,
    isExecutingAction,
    openConnectModal,
    openChainModal,
    isSafeOwner,
  ]);

  const onCloseFeedbackModal = useCallback(() => {
    setFeedbackModal({ isOpen: false });
  }, []);

  const handleSign = useCallback(async () => {
    if (!wallet.isConnected || !walletSigner || !wallet.address) return;
    try {
      setIsExecutingAction(true);
      setFeedbackModal({
        ...feedbackModal,
        loadingText: "Signing tx...",
      });

      let signaturePromise: Promise<string>;
      switch (tx.__typename) {
        case "DelegateTransfer":
        case "DelegateSwap":
        case "DelegateBatchTransaction":
        case "DelegateSmartContractTransaction": {
          signaturePromise = signDelegateTx({
            chainId: chainId,
            signer: walletSigner,
            delegateTx: {
              safe: tx.safe.safeAddress,
              delegate: tx.delegateAddress,
              groupId: tx.recommendedPolicy.groupId,
              to: tx.txData.to,
              value: tx.txData.value.toString(),
              data: tx.txData.data,
              operation: tx.txData.operation,
              transactionIndex: tx.transactionIndex.toString(),
            },
          });
          break;
        }
        case "StartAutomationTransaction": {
          const newNonce = tx.nonce;

          signaturePromise = SafeCache.INSTANCE.getOrFetchSafe(
            chainId,
            safeAddress,
          ).then((safe) => {
            if (safe === NO_SAFE_AT_ADDRESS) {
              throw new Error("Safe not found.");
            }

            return safe
              .createTransaction({
                transactions: [
                  {
                    to: tx.txData.to,
                    value: tx.txData.value.toString(),
                    data: tx.txData.data,
                    operation: tx.txData.operation,
                  },
                ],
                options: {
                  nonce: newNonce,
                },
              })
              .then((safeTx) => safe.signTypedData(safeTx, "v4"))
              .then((x) => x.data);
          });
          break;
        }
        case "OwnerTransfer":
        case "OwnerSwap":
        case "OwnerBatchTransaction":
        case "OwnerSmartContractTransaction":
        case "RejectTransaction":
        case "SafeOwnershipUpdateTransaction":
        case "UpdatePolicyTransaction": {
          signaturePromise = SafeCache.INSTANCE.getOrFetchSafe(
            chainId,
            safeAddress,
          ).then((safe) => {
            if (safe === NO_SAFE_AT_ADDRESS) {
              throw new Error("Safe not found.");
            }

            return safe
              .createTransaction({
                transactions: [
                  {
                    to: tx.txData.to,
                    value: tx.txData.value.toString(),
                    data: tx.txData.data,
                    operation: tx.txData.operation,
                  },
                ],
                options: {
                  nonce: tx.nonce,
                },
              })
              .then((safeTx) => safe.signTypedData(safeTx, "v4"))
              .then((x) => x.data);
          });
          break;
        }
        default:
          throw new Error("Unknown transaction type, this is likely a bug.");
      }

      const signature = await signaturePromise;

      await submitConfirmation({
        input: {
          transactionId: tx.transactionId,
          signerAddress: Address.ofStringOrThrow(wallet.address),
          signature: signature,
        },
      });

      invalidateTransactions();

      setFeedbackModal({
        isOpen: true,
        title: "Transaction signed successfully.",
        description:
          "You can view the transaction details in the details page.",
        variant: "success",
      });
    } catch (e) {
      console.error(e);
      setFeedbackModal({
        isOpen: true,
        title: "Could not sign transaction",
        description: "Please try again, or contact support.",
        variant: "error",
      });
    } finally {
      setIsExecutingAction(false);
    }
  }, [
    wallet.isConnected,
    wallet.address,
    walletSigner,
    feedbackModal,
    tx,
    submitConfirmation,
    invalidateTransactions,
    chainId,
    safeAddress,
  ]);

  /** Little bit of a liberal refetch, but would rather refetch too much than
   * not enough which is what has been happening for a while */
  const invalidateData = useCallback(async () => {
    invalidateTransactions();
    invalidateSafes();
    await refetchSafeTransactions(); // TODO: remove this
  }, [invalidateTransactions, invalidateSafes, refetchSafeTransactions]);

  const handleExecute = useCallback(async () => {
    if (
      !wallet.isConnected ||
      !walletSigner ||
      (fetchedPolicyTypes && policyTypes === undefined)
    )
      return;
    try {
      setIsExecutingAction(true);
      setFeedbackModal({
        isOpen: true,
        title: "Waiting for wallet confirmation",
        description:
          "Please confirm the transaction on your wallet to proceed.",
        variant: "info",
      });

      let executionPromise: Promise<TransactionResult>;
      switch (tx.__typename) {
        case "DelegateTransfer":
        case "DelegateSwap":
        case "DelegateBatchTransaction":
        case "DelegateSmartContractTransaction": {
          // for spending limit and call policy, easy to know which key to use for policy fetching
          // but for swap, it becomes complicated due to how the data field is filled out
          // so instead just store it here and pass it in directly to avoid some complicated decoding.
          let policyProofKeyOverride;
          if (tx.__typename === "DelegateSwap") {
            policyProofKeyOverride = tx.swap.sellToken;
          }

          // Swaps need a higher gas limit
          let gasLimit: number | undefined;
          if (
            tx.__typename === "DelegateSwap" ||
            tx.__typename === "DelegateSmartContractTransaction" ||
            tx.__typename === "DelegateBatchTransaction"
          ) {
            gasLimit = BIG_DELEGATE_TX_GAS_LIMIT;
          }

          executionPromise = prepareProofsAndExecuteDelegateTx({
            chainId: chainId,
            executor: walletSigner,
            delegateTx: {
              safe: tx.safe.safeAddress,
              delegate: tx.delegateAddress,
              groupId: tx.recommendedPolicy.groupId,
              to: tx.txData.to,
              value: tx.txData.value.toString(),
              data: tx.txData.data,
              operation: tx.txData.operation,
              transactionIndex: tx.transactionIndex.toString(),
            },
            policyProofKeyOverride,
            allowedPolicyTypes: policyTypes!.map(
              mapPolicyTypeToPolicyContractType,
            ),
            delegateSignature: tx.confirmationDetails.confirmations.find(
              (confirmation) =>
                confirmation.signerClassification === "Delegate",
            )?.signature,
            ownerSignatures: tx.confirmationDetails.confirmations.flatMap(
              (x) => {
                if (x.signerClassification !== "Owner") return [];
                return [new EthSafeSignature(x.wallet.address, x.signature)];
              },
            ),
            txOptions: {
              gasLimit,
            },
          });
          break;
        }
        case "OwnerTransfer":
        case "OwnerSwap":
        case "OwnerSmartContractTransaction":
        case "OwnerBatchTransaction":
        case "RejectTransaction":
        case "SafeOwnershipUpdateTransaction":
        case "StartAutomationTransaction":
        case "WalletConnectTransaction":
        case "UpdatePolicyTransaction": {
          const safeTx = await createSafeTransaction(chainId, safeAddress, {
            nonce: tx.nonce,
            to: tx.txData.to,
            value: tx.txData.value.toString(),
            data: tx.txData.data,
            operation: tx.txData.operation,
          });
          executionPromise = executeSafeTransaction({
            chainId: chainId,
            safeAddress: safeAddress,
            txData: safeTx.data,
            signatures: tx.confirmationDetails.confirmations.map(
              (x) => new EthSafeSignature(x.wallet.address, x.signature),
            ),
          });
          break;
        }
        default: {
          return unreachable(tx);
        }
      }

      // TODO: send user to automation details page if this is StartAutomationTransaction
      setFeedbackModal({
        isOpen: true,
        title: "Transaction execution in progress",
        variant: "info",
        loadingText: "Executing transaction...",
      });
      const receipt = await (
        await executionPromise
      ).transactionResponse?.wait(1);
      // have to send a response for wallet connect transactions
      // so it knows that we've done the transaction on our side
      if (
        receipt &&
        receipt.status === 1 &&
        tx.__typename === "WalletConnectTransaction" &&
        tx.eventId
      ) {
        try {
          walletConnector?.sendSessionResponse(tx.topic, {
            id: parseInt(tx.eventId),
            jsonrpc: "2.0",
            result: receipt?.hash,
          });
        } catch (e) {
          console.error("Failed to send session response", e);
        }
      }

      await invalidateData();

      setFeedbackModal({
        isOpen: true,
        title: "Transaction executed successfully.",
        description: "You can view the transaction details in the history tab.",
        variant: "success",
        primaryButton:
          tx.__typename === "StartAutomationTransaction" &&
          tx.type === AutomationTxType.Start
            ? {
                label: "View Automation",
                onClick: () =>
                  navigate(
                    tx.taskId
                      ? `/automations/${safeAddress}-${tx.taskId}-${chainId}`
                      : `/account/${tx.safe.safeId}?tab=2`,
                  ),
              }
            : undefined,
      });
    } catch (e) {
      console.error(e);
      setFeedbackModal({
        isOpen: true,
        title: "Could not execute transaction",
        description: "Please try again, or contact support.",
        variant: "error",
      });
    } finally {
      setIsExecutingAction(false);
    }
  }, [
    walletConnector,
    wallet.isConnected,
    walletSigner,
    fetchedPolicyTypes,
    policyTypes,
    tx,
    invalidateData,
    chainId,
    safeAddress,
    navigate,
  ]);

  const { proposeOwnerTransaction } = useProposeOwnerTransaction();
  const { rejectDelegateTransaction } = useRejectDelegateTransaction();
  const { rejectAutomationTemplateProposal } =
    useRejectAutomationTemplateProposal();
  const handleReject = useCallback(async () => {
    if (!walletAddress) {
      toast.error("No wallet connected");
      return;
    }

    try {
      setIsExecutingAction(true);

      if (
        tx.__typename === "DelegateTransfer" ||
        tx.__typename === "DelegateSwap" ||
        tx.__typename === "DelegateSmartContractTransaction" ||
        tx.__typename === "DelegateBatchTransaction"
      ) {
        try {
          setFeedbackModal({
            isOpen: true,
            loadingText: "Rejecting transaction...",
            title: "Reject transaction in progress",
          });
          await rejectDelegateTransaction({
            variables: {
              transactionId: tx.transactionId,
            },
          }).then(invalidateData);
          toast.success("Transaction rejected successfully");
        } catch (e) {
          toast.error("Could not reject transaction");
        } finally {
          onCloseFeedbackModal();
        }

        return;
      }

      if (
        tx.__typename === "StartAutomationTransaction" &&
        tx.confirmationDetails.confirmations.length === 0
      ) {
        try {
          setFeedbackModal({
            isOpen: true,
            loadingText: "Rejecting transaction...",
            title: "Reject transaction in progress",
          });
          await rejectAutomationTemplateProposal({
            variables: {
              input: {
                transactionId: tx.transactionId,
                safeId: tx.safe.safeId,
              },
            },
          }).then(invalidateData);
          toast.success("Transaction rejected successfully");
          navigate("/transactions");
        } catch (e) {
          toast.error("Could not reject transaction");
        } finally {
          onCloseFeedbackModal();
        }
        return;
      }

      const rejectTx = await createSafeRejectTx(
        chainId,
        safeAddress,
        BigInt(tx.nonce),
      );

      const safeInstance = await SafeCache.INSTANCE.getOrFetchSafe(
        chainId,
        safeAddress,
      );

      if (safeInstance === NO_SAFE_AT_ADDRESS) {
        throw new Error("No safe found at address");
      }

      const transactionCreated = await safeInstance.createTransaction({
        transactions: [
          {
            to: rejectTx.tx.to,
            value: rejectTx.tx.value,
            data: rejectTx.tx.data,
            operation: rejectTx.tx.operation,
          },
        ],
        options: {
          nonce: tx.nonce,
        },
      });
      const signature = await safeInstance.signTypedData(
        transactionCreated,
        "v4",
      );

      const transaction = await proposeOwnerTransaction({
        variables: {
          input: {
            safeId: tx.safe.safeId,
            nonce: tx.nonce,
            txData: {
              to: Address.ofStringOrThrow(rejectTx.tx.to),
              value: BigInt(rejectTx.tx.value),
              data: rejectTx.tx.data,
              operation: rejectTx.tx.operation,
            },
            signerAddress: Address.ofStringOrThrow(walletAddress),
            txType: OwnerTransactionType.RejectTransaction,
            signature: signature.data,
          },
        },
      });
      await invalidateData();

      setFeedbackModal({
        isOpen: true,
        title: "Rejection transaction created successfully.",
        description: "You can view the transaction details in the history tab.",
        variant: "success",
        secondaryButton: {
          label: "Close",
          onClick: onCloseFeedbackModal,
        },
        primaryButton: {
          label: "View details",
          onClick: () =>
            navigate(
              `/transaction/${transaction.data?.proposeOwnerTransaction.transactionId}`,
            ),
        },
      });
    } catch (e) {
      console.error(e);
      setFeedbackModal({
        isOpen: true,
        title: "Could not reject transaction",
        description: "Please try again, or contact support.",
        variant: "error",
      });
    } finally {
      setIsExecutingAction(false);
    }
  }, [
    chainId,
    navigate,
    onCloseFeedbackModal,
    proposeOwnerTransaction,
    safeAddress,
    tx,
    walletAddress,
    invalidateData,
    rejectDelegateTransaction,
    rejectAutomationTemplateProposal,
  ]);

  return (
    <>
      <TransactionDetailsTimeline
        timelineData={timeline}
        nextActions={infoByStatus.button}
        alert={infoByStatus.alert}
        onActionButtonClick={(action) => {
          switch (action) {
            case TransactionActions.REJECT:
            case TransactionActions.EXECUTE:
            case TransactionActions.NEED_APPROVAL: {
              if (
                rejectTransactionExists &&
                action === TransactionActions.REJECT
              ) {
                return navigate(
                  `/transaction/${rejectTransactionExists.transactionId}`,
                );
              }
              setFeedbackModal(
                getFeedbackModalValues({
                  action,
                  onClose: onCloseFeedbackModal,
                  onReject: handleReject,
                  onExecute: handleExecute,
                  onSign: handleSign,
                }),
              );
              break;
            }
            case TransactionActions.REPLACE:
              setReplaceTransactionModal(true);
              break;
            default:
              break;
          }
        }}
      />
      <FeedbackModal
        {...feedbackModal}
        onClose={onCloseFeedbackModal}
        loadingText={
          isExecutingAction ? "Executing" : feedbackModal.loadingText
        }
      />
      <ReplaceTransactionModal
        isOpen={replaceTransactionModal}
        onClose={() => setReplaceTransactionModal(false)}
        tx={tx}
      />
    </>
  );
};

function buildTimeline(
  tx: TransactionViewQuery,
  owners: SafeOwnerDetails,
  safeTransactions: SafeTransactionsQuery["transactions"],
): TimelineRow[] {
  const rows: TimelineRow[] = [];

  const creatorWallet = [...tx.confirmationDetails.confirmations].sort(
    (a, b) => {
      return a.createdAt.localeCompare(b.createdAt);
    },
  )[0]?.wallet.address;

  // created and creator first
  rows.push({
    action: TransactionActions.CREATE,
    signers: [
      {
        user: {
          name: `${tx.createdBy.firstName} ${tx.createdBy.lastName}`,
          walletAddress: creatorWallet ?? "",
        },
        status: TransactionStatus.APPROVED,
        createdAt: new Date(tx.createdAt),
      },
    ],
  });

  const approvalThresholdReached = [
    "ReadyToExecute",
    "ReadyToExecuteLater",
  ].includes(tx.status);

  const approvalSigners = owners.map((owner) => {
    const confirmation = tx.confirmationDetails.confirmations.find(
      (c) => c.wallet.address === owner.address,
    );
    return {
      status: confirmation
        ? TransactionStatus.APPROVED
        : approvalThresholdReached
          ? TransactionStatus.OPTIONAL
          : TransactionStatus.PENDING,
      user: {
        name: owner.name,
        walletAddress: owner.address,
      },
      createdAt: confirmation ? new Date(confirmation.createdAt) : undefined,
    };
  });

  const isExecuted = tx.status === "Executed";
  const noConfirmationsRequired =
    tx.confirmationDetails.confirmationsRequired === 0;
  // then confirmations
  rows.push({
    action: TransactionActions.NEED_APPROVAL,
    signers: isExecuted
      ? approvalSigners.filter((x) => x.status === TransactionStatus.APPROVED)
      : noConfirmationsRequired
        ? []
        : approvalSigners,
    metaData: (
      <p className="text-sm font-normal text-body">
        {" "}
        {noConfirmationsRequired ? (
          "not required"
        ) : (
          <>
            (
            <strong>
              {
                tx.confirmationDetails.confirmations.filter(
                  (confirmation) =>
                    confirmation.signerClassification ===
                    SignerClassification.Owner,
                ).length
              }
            </strong>{" "}
            out of{" "}
            <strong>{tx.confirmationDetails.confirmationsRequired}</strong>{" "}
            required)
          </>
        )}
      </p>
    ),
  });

  const rejectTransaction = safeTransactions.find(
    (t) =>
      t.__typename === "RejectTransaction" &&
      "nonce" in tx &&
      t.nonce === tx.nonce,
  );

  if (rejectTransaction && tx.__typename !== "RejectTransaction") {
    const rejectCreator = [
      ...rejectTransaction.confirmationDetails.confirmations,
    ].sort((a, b) => {
      return a.createdAt.localeCompare(b.createdAt);
    })[0]?.wallet.address;

    const isRejected = rejectTransaction.status === "Executed";

    rows.push({
      action: TransactionActions.REJECT,
      signers: [
        {
          user: {
            name: `${rejectTransaction.createdBy.firstName} ${rejectTransaction.createdBy.lastName}`,
            walletAddress: rejectCreator ?? "",
          },
          status: isRejected
            ? TransactionStatus.REJECTED
            : TransactionStatus.PENDING,
          createdAt: new Date(rejectTransaction.createdBy.createdAt),
        },
      ],
    });
  }

  if (isExecuted) {
    // TODO: how to know who executed :0
    rows.push({
      action: TransactionActions.EXECUTE,
      signers: [],
    });
  }

  return rows;
}

function getFeedbackModalValues({
  action,
  onClose,
  onReject,
  onExecute,
  onSign,
}: {
  action:
    | TransactionActions.REJECT
    | TransactionActions.EXECUTE
    | TransactionActions.NEED_APPROVAL;
  onClose: () => void;
  onReject: () => void;
  onExecute(): Promise<void> | undefined;
  onSign(): Promise<void> | undefined;
}): Omit<FeedbackModalProps, "onClose"> {
  switch (action) {
    case TransactionActions.REJECT:
      return {
        title: "Would you like to reject transaction?",
        description: "This will create a new transaction with the same nonce.",
        variant: "error",
        isOpen: true,
        primaryButton: {
          label: "Reject",
          onClick: onReject,
        },
        secondaryButton: {
          label: "Cancel",
          onClick: onClose,
        },
      };
    case TransactionActions.EXECUTE:
      return {
        title: "Would you like to execute transaction?",
        description: "This will execute the transaction on the blockchain.",
        variant: "info",
        isOpen: true,
        primaryButton: {
          label: "Execute",
          onClick: onExecute,
        },
        secondaryButton: {
          label: "Cancel",
          onClick: onClose,
        },
      };
    case TransactionActions.NEED_APPROVAL:
      return {
        title: "Would you like to sign this transaction?",
        description: "This will approve the transaction on the blockchain.",
        variant: "info",
        isOpen: true,
        primaryButton: {
          label: "Sign",
          onClick: onSign,
        },
        secondaryButton: {
          label: "Cancel",
          onClick: onClose,
        },
      };
  }
}

function getButtonsAndAlertStatus({
  txTypename,
  signingState,
  existsRejectTx,
  isExecutingAction,
  openConnectModal,
  openChainModal,
  isDelegateTransaction,
  isSafeOwner,
}: {
  txTypename: TransactionViewQuery["__typename"];
  signingState: ApprovalStatusOfConnectedWallet;
  existsRejectTx: boolean;
  isExecutingAction: boolean;
  isDelegateTransaction: boolean;
  isSafeOwner: boolean;
  openConnectModal?: () => void;
  openChainModal?: () => void;
}): Readonly<{
  button: NonNullable<TransactionDetailsTimelineProps["nextActions"]>;
  alert: TransactionDetailsTimelineProps["alert"];
}> {
  const isRejectTransaction = txTypename === "RejectTransaction";

  const disableButtons: ReturnType<typeof getButtonsAndAlertStatus>["button"] =
    [{ type: TransactionActions.NEED_APPROVAL, disabled: true }];

  if (isRejectTransaction) {
    disableButtons.unshift({
      type: TransactionActions.REPLACE,
      disabled: true,
    });
    disableButtons.unshift({ type: TransactionActions.REJECT, disabled: true });
  }

  const replaceButtonTooltip = isDelegateTransaction
    ? "Delegate transaction cannot be replaced"
    : undefined;

  switch (signingState) {
    case "wallet-not-connected":
      return {
        button: disableButtons,
        alert: {
          title: "Wallet not connected",
          message: (
            <p>
              <span
                className="cursor-pointer select-none font-semibold underline"
                onClick={openConnectModal}
              >
                Connect your wallet
              </span>{" "}
              to sign this transaction
            </p>
          ),
          variant: AlertVariants.INFO,
          show: true,
        },
      };

    case "wrong-network":
      return {
        button: disableButtons,
        alert: {
          title: "Connect the right network",
          message: (
            <p>
              <span
                className="cursor-pointer select-none font-semibold underline"
                onClick={openChainModal}
              >
                Switch network
              </span>{" "}
              to sign this transaction
            </p>
          ),
          variant: AlertVariants.INFO,
          show: true,
        },
      };

    case "executed":
      return {
        button: disableButtons,
        alert: {
          title: "Transaction executed",
          message: "This transaction has already been executed",
          variant: AlertVariants.SUCCESS,
          show: true,
        },
      };

    case "ready-to-execute-later": {
      const buttons: ReturnType<typeof getButtonsAndAlertStatus>["button"] = [
        {
          type: TransactionActions.REJECT,
          disabled: isExecutingAction || isRejectTransaction,
          title:
            existsRejectTx && !isRejectTransaction ? "View Reject" : "Reject",
        },
        {
          type: TransactionActions.REPLACE,
          disabled:
            isExecutingAction || isRejectTransaction || isDelegateTransaction,
          tooltip: replaceButtonTooltip,
        },
        { type: TransactionActions.EXECUTE, disabled: true },
      ];

      return {
        button: buttons,
        alert: {
          title: "Ready to execute later",
          message:
            "Other transactions in the queue need to be executed before this one.",
          variant: AlertVariants.INFO,
          show: true,
        },
      };
    }

    case "replaced":
      return {
        button: disableButtons,
        alert: {
          title: "Transaction replaced",
          message: "This transaction has been replaced by another transaction.",
          variant: AlertVariants.WARNING,
          show: true,
        },
      };

    case "not-allowed-to-sign":
      return {
        button: disableButtons,
        alert: {
          title: "Connect the right wallet",
          message: "Connect to a wallet associated to sign this transaction",
          variant: AlertVariants.INFO,
          show: true,
        },
      };

    case "rejected":
      return {
        button: [
          {
            type: TransactionActions.REJECT,
            disabled: isExecutingAction || isDelegateTransaction,
            title: isDelegateTransaction ? "Reject" : "View Rejection",
          },
          { type: TransactionActions.REPLACE, disabled: true },
          { type: TransactionActions.NEED_APPROVAL, disabled: true },
        ],
        alert: {
          title: "Transaction rejected",
          message: "This transaction has been rejected.",
          variant: AlertVariants.ERROR,
          show: true,
        },
      };

    case "waiting-for-other-signatures": {
      const buttons: ReturnType<typeof getButtonsAndAlertStatus>["button"] = [
        {
          type: TransactionActions.REJECT,
          disabled: isExecutingAction || isRejectTransaction,
          title:
            existsRejectTx && !isRejectTransaction ? "View Reject" : "Reject",
        },
        {
          type: TransactionActions.REPLACE,
          disabled:
            isExecutingAction || isRejectTransaction || isDelegateTransaction,
          tooltip: replaceButtonTooltip,
        },
        { type: TransactionActions.EXECUTE, disabled: true },
      ];
      return {
        button: buttons,
        alert: {
          title: "Waiting for other signatures",
          message: "This transaction is waiting for other signatures.",
          variant: AlertVariants.INFO,
          show: true,
        },
      };
    }

    case "ready-to-sign":
      return {
        button: [
          {
            type: TransactionActions.REJECT,
            disabled: isExecutingAction || isRejectTransaction,
            title:
              existsRejectTx && !isRejectTransaction ? "View Reject" : "Reject",
          },
          {
            type: TransactionActions.REPLACE,
            disabled:
              isExecutingAction || isRejectTransaction || isDelegateTransaction,
            tooltip: replaceButtonTooltip,
          },
          {
            type: TransactionActions.NEED_APPROVAL,
            disabled: isExecutingAction,
          },
        ],
        alert: {
          title: "Ready to sign",
          message: "You can sign this transaction now.",
          variant: AlertVariants.INFO,
          show: true,
        },
      };

    case "ready-to-execute":
      return {
        button: [
          {
            type: TransactionActions.REJECT,
            disabled:
              isExecutingAction ||
              isRejectTransaction ||
              (!isSafeOwner && !isDelegateTransaction),
            title:
              existsRejectTx && !isRejectTransaction ? "View Reject" : "Reject",
          },
          {
            type: TransactionActions.REPLACE,
            disabled:
              isExecutingAction ||
              isRejectTransaction ||
              isDelegateTransaction ||
              !isSafeOwner,
            tooltip: replaceButtonTooltip,
          },
          {
            type: TransactionActions.EXECUTE,
            disabled:
              isExecutingAction || (!isSafeOwner && !isDelegateTransaction),
          },
        ],
        alert:
          isSafeOwner || isDelegateTransaction
            ? {
                title: "Ready to execute",
                message: "You can execute this transaction now.",
                variant: AlertVariants.INFO,
                show: true,
              }
            : {
                title: "Not safe owner",
                message: "You cannot execute this transaction.",
                variant: AlertVariants.WARNING,
                show: true,
              },
      };
  }
}

//
// #endregion Timeline

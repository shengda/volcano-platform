/* eslint-disable @typescript-eslint/ban-ts-comment */
import { useOrganizationWallets } from "../../address-book/hooks/useOrganizationWallets";
import { decodeTaskFromSimpleTx } from "../../automations/utils/taskDecoders";
import { Spinner } from "../../components/ui/Spinner";
import { useQueryFunc } from "../../gql";
import {
  AddDelegatesToGroup,
  AddDestinations,
  AddSpendingLimits,
  AddSwapLimits,
  AutomationTxType,
  RemoveDelegatesFromGroup,
  RemoveDestinations,
  RemoveGroupFromSafe,
  SetAccessList,
  SetContractAccess,
} from "../../gql/generated/graphql";
import { useTokensByChainId } from "../../hooks/useTokensByChainId";
import { LinkOrganization, useOrganization } from "../../organization";
import { useOrganizationSafesCompact } from "../../safes/hooks/useOrganizationSafesCompact";
import { useSafeCompact } from "../../safes/hooks/useSafeCompact";
import { Alert } from "../../ui/components/Alert";
import { AlertVariants } from "../../ui/components/Alert.types";
import { AssetAvatar } from "../../ui/components/AssetAvatar";
import { Avatar } from "../../ui/components/Avatar";
import { Badge } from "../../ui/components/Badge";
import { Button } from "../../ui/components/Button";
import { Card } from "../../ui/components/Card";
import { CopyButton } from "../../ui/components/CopyButton";
import { DateDisplay } from "../../ui/components/DateDisplay";
import { Divider } from "../../ui/components/Divider";
import { InlineAssetIdentifier } from "../../ui/components/InlineAssetIdentifier";
import { Tooltip } from "../../ui/components/Tooltip";
import { UserAddressIdentifier } from "../../ui/components/UserAddressIdentifier";
import { groupBy, truncate } from "../../utils";
import { formatAmount, formatUSDAmount } from "../../utils/assets";
import { noop } from "../../utils/hooks/helper";
import { WalletConnectionAlert } from "../../wallet/components/WalletConnectionAlert";
import { useBlockNumber } from "../hooks/useBlockNumber";
import {
  useCustomSmartContractsAbis,
  useCustomSmartContractsAbisByAddress,
} from "../hooks/useCustomSmartContractsAbis";
import { SAFE_TRANSACTIONS_WITH_NONCE_AND_CREATED_BY_DOC } from "../utils/graphql";
import { TransactionViewQuery } from "../views/TransactionView";
import { TransactionTypeBadge } from "./TransactionTypeBadge";
import { DetailItem } from "./transaction-details/DetailItem";
import { StartAutomationTransactionDetails } from "./transaction-details/StartAutomationTransactionDetails";
import { TasksDetails } from "./transaction-details/TasksDetails";
import {
  RuleGroupChangeInformation,
  UpdateRuleGroupDetails,
} from "./transaction-details/UpdatePolicyDetails";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { TOKEN_INFO_BY_CHAIN_ADDRESS, TokenInfo } from "@fountain/protocol-sdk";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainAddress } from "@fountain/protocol-sdk/src/types/ChainAddress";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import {
  ChevronDoubleRightIcon,
  ChevronDownIcon,
  PencilIcon,
} from "@heroicons/react/16/solid";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import DefiUtils from "defi-utils";
import { ethers, formatEther, formatUnits } from "ethers";
import { decodeMulti } from "ethers-multisend";
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BarLoader } from "react-spinners";
import { useAccount } from "wagmi";
import { useTransaction } from "wagmi";

//
// #region CommonTransactionDetails  {{{
//

const CommonTransactionDetails = ({ tx }: { tx: TransactionViewQuery }) => {
  const { data: transactionOnChain } = useTransaction({
    hash: TransactionHash.ofString(tx.executionDetails?.transactionHash ?? ""),
    chainId: Number(tx.safe.chainId),
  });
  const [showAdvanced, setShowAdvanced] = useState(false);
  const transactionHash = tx.executionDetails?.transactionHash;

  const network = useMemo(() => {
    const chainId = ChainId.ofInt(BigInt(tx.safe.chainId));
    if (chainId === undefined) return undefined;
    return getNetworkByChainId(chainId);
  }, [tx.safe.chainId]);

  const safeTxHash = useMemo(() => {
    if ("safeTxHash" in tx) return tx.safeTxHash;
    return tx.delegateTxHash;
  }, [tx]);

  const gasSpent = useMemo(() => {
    if (!transactionOnChain) return undefined;
    const totalCostWei =
      Number(transactionOnChain.gas) * Number(transactionOnChain.gasPrice);

    return formatEther(totalCostWei.toString());
  }, [transactionOnChain]);

  return (
    <div className="flex flex-col gap-xs">
      <Divider className="my-xs" />
      {typeof transactionHash === "string" && (
        <DetailItem
          keyVal="Transaction Hash:"
          value={
            <div className="flex items-center gap-2xs">
              <p>{truncate(transactionHash)} </p>
              {network ? (
                <Link
                  to={`${network.explorerUrl}/tx/${transactionHash}`}
                  target="_blank"
                >
                  <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                </Link>
              ) : (
                <CopyButton content={transactionHash} />
              )}
            </div>
          }
        />
      )}
      {gasSpent && (
        <DetailItem
          keyVal="Gas:"
          value={
            <Tooltip title={`${gasSpent} ETH`}>
              {formatAmount(gasSpent)} ETH
            </Tooltip>
          }
        />
      )}

      <DetailItem
        value={
          <div className="flex items-center gap-2xs">
            <p>{truncate(safeTxHash)} </p>
            <CopyButton content={safeTxHash} />
          </div>
        }
        keyVal="SafeTxHash:"
      />

      <DetailItem
        keyVal="Date created:"
        value={<DateDisplay date={tx.createdAt} />}
      />
      <Divider className="my-xs" />
      <>
        <div
          className="flex cursor-pointer select-none items-center justify-between"
          onClick={() => setShowAdvanced(!showAdvanced)}
        >
          <p className="font-semibold text-headings">Advanced details</p>
          <button>
            <ChevronDownIcon className="h-5 w-5" />
          </button>
        </div>
        {showAdvanced && (
          <>
            <DetailItem keyVal="Operation:" value={tx.txData.operation} />
            <DetailItem
              keyVal="To:"
              value={
                <div className="flex items-center gap-2">
                  <p>{truncate(tx.txData.to)}</p>
                  <CopyButton content={tx.txData.to} />
                </div>
              }
            />
            <DetailItem keyVal="Value:" value={tx.txData.value.toString()} />
            <DetailItem
              keyVal="Data:"
              value={
                <div className="flex items-center gap-2xs">
                  <p>eth: {truncate(tx.txData.data)} </p>
                  <CopyButton content={tx.txData.data} />
                </div>
              }
            />
          </>
        )}
      </>
    </div>
  );
};

//
// #endregion CommonTransactionDetails   }}}
// #region RejectTransactionDetails {{{
//

const RejectTransactionDetails = ({
  tx,
}: {
  tx: TransactionViewQuery & { __typename: "RejectTransaction" };
}) => {
  const [showTransactions, setShowTransactions] = useState(false);

  // TODO dont do this weird useEffect and instead just use useQuery
  const {
    queryFunc: getSafeTransactions,
    isLoading,
    result,
  } = useQueryFunc(SAFE_TRANSACTIONS_WITH_NONCE_AND_CREATED_BY_DOC);
  const { orgId = "" } = useOrganization();
  useEffect(() => {
    getSafeTransactions({ organizationId: orgId, safeId: tx.safe.safeId });
  }, [getSafeTransactions, orgId, tx.safe.safeId]);

  const transactionsToReject = useMemo(() => {
    if (!result) return [];
    return result.transactions.filter(
      (t) =>
        "nonce" in t &&
        t.nonce === tx.nonce &&
        t.transactionId !== tx.transactionId,
    );
  }, [result, tx]);

  return (
    <>
      <Alert
        variant={AlertVariants.ERROR}
        title="Reject Transaction"
        onCtaClick={noop}
        onDismiss={noop}
        desc="Please be aware that this is a reject transaction. If you choose to approve and execute it, all other transactions within the same nonce will be rejected."
      />
      {isLoading && (
        <div className="flex w-full justify-center">
          <BarLoader color="#60a5fa" />
        </div>
      )}
      {!isLoading && transactionsToReject && (
        <div className="flex flex-col gap-2xs">
          <div
            className="mt-xs flex cursor-pointer select-none items-center justify-between"
            onClick={() => setShowTransactions(!showTransactions)}
          >
            <p className="font-semibold text-headings">
              Reject Transactions ({transactionsToReject.length})
            </p>
            <button>
              <ChevronDownIcon className="h-8 w-8" />
            </button>
          </div>
          {showTransactions &&
            transactionsToReject.map((t) => (
              <div className="flex items-center justify-between rounded-md border border-secondary p-sm">
                <div className="flex items-center gap-2xs">
                  <Avatar size="md" />
                  <div>
                    <p className="mb-2xs text-sm text-body">
                      {t.createdBy.firstName} {t.createdBy.lastName}
                    </p>
                    <p className="text-xs font-medium text-muted">
                      {t.createdBy.email}
                    </p>
                  </div>
                </div>
                <TransactionTypeBadge
                  key={t.transactionId}
                  txTypename={t.__typename}
                  automationType={
                    t.__typename === "StartAutomationTransaction"
                      ? t.type
                      : undefined
                  }
                />
                <LinkOrganization to={`/transaction/${t.transactionId}`}>
                  <Button
                    variant="outlined"
                    RightIcon={<ChevronDoubleRightIcon className="h-4 w-4" />}
                    size="sm"
                  />
                </LinkOrganization>
              </div>
            ))}
        </div>
      )}
    </>
  );
};

//
// #endregion RejectTransactionDetails }}}
// #region PolicyTransactionDetails {{{
//

type PolicyChangeInformation = Record<string, RuleGroupChangeInformation>;

const PolicyTransactionDetails = ({
  tx,
}: {
  tx: TransactionViewQuery & { __typename: "UpdatePolicyTransaction" };
}) => {
  const policyChangesByGroup = useMemo(() => {
    return groupBy(tx.policyChanges, (p) => p.groupId);
  }, [tx]);
  const { isConnected } = useAccount();
  const { data: toBlock, isLoading: isLoadingBlockNumber } = useBlockNumber({
    tx,
    enabled: isConnected,
  });

  const policyChangeInformation = useMemo((): PolicyChangeInformation => {
    const result: PolicyChangeInformation = {};
    for (const [groupId, changes] of Object.entries(policyChangesByGroup)) {
      const changesGroupedByType = groupBy(changes, (c) => c.__typename);

      result[groupId] = {
        addDelegates: (changesGroupedByType["AddDelegatesToGroup"] ??
          []) as AddDelegatesToGroup[],
        removeDelegates: (changesGroupedByType["RemoveDelegatesFromGroup"] ??
          []) as RemoveDelegatesFromGroup[],
        addSpendingLimits: (changesGroupedByType["AddSpendingLimits"] ??
          []) as AddSpendingLimits[],
        addDestinations: (changesGroupedByType["AddDestinations"] ??
          []) as AddDestinations[],
        removeDestinations: (changesGroupedByType["RemoveDestinations"] ??
          []) as RemoveDestinations[],
        setContractAccess: (changesGroupedByType["SetContractAccess"] ??
          []) as SetContractAccess[],
        setAccessList: (changesGroupedByType["SetAccessList"] ??
          []) as SetAccessList[],
        addSwapLimits: (changesGroupedByType["AddSwapLimits"] ??
          []) as AddSwapLimits[],
        removeGroupFromSafe: (changesGroupedByType["RemoveGroupFromSafe"] ??
          [])[0] as RemoveGroupFromSafe | undefined,
      };
    }
    return result;
  }, [policyChangesByGroup]);

  const policyMapped = Object.entries(policyChangeInformation);

  if (!isConnected) {
    return (
      <WalletConnectionAlert
        title="Wallet not connected"
        actionDescription="to view policy transaction details"
        type="no-connected"
      />
    );
  }

  if (policyMapped.length === 0)
    return (
      <Alert
        variant={AlertVariants.ERROR}
        title="Delete Policy"
        onCtaClick={noop}
        onDismiss={noop}
        desc={
          <div className="flex flex-col gap-3xs">
            <span>
              Please be aware that this is a delete policy transaction.
            </span>
            <span>
              If you choose to approve and execute it, existing policy will be
              deleted.
            </span>
          </div>
        }
      />
    );

  return isLoadingBlockNumber ? (
    <div className="flex w-full justify-center">
      <Spinner className="h-6 w-6" />
    </div>
  ) : (
    <div className="flex flex-col gap-2xs">
      {policyMapped.map(([groupId, info], i) => (
        <Fragment key={groupId}>
          <UpdateRuleGroupDetails
            key={groupId}
            index={i}
            groupId={groupId}
            changes={info}
            chainId={ChainId.ofStringOrThrow(tx.safe.chainId)}
            toBlock={requireNotNullish(toBlock)}
          />
          {i < policyMapped.length - 1 && <Divider />}
        </Fragment>
      ))}
    </div>
  );
};

const BatchTransactionDetails = ({
  tx,
}: {
  tx: TransactionViewQuery & {
    __typename: "OwnerBatchTransaction" | "DelegateBatchTransaction";
  };
}) => {
  const decodedData = decodeMulti(tx.txData.data);
  const { safes: allSafes } = useOrganizationSafesCompact();
  const { wallets: orgWallets } = useOrganizationWallets();

  const { existingAbis } = useCustomSmartContractsAbisByAddress(
    tx.safe.chainId,
  );

  const tokens = useTokensByChainId(tx.safe.chainId);

  const allWallets = [...allSafes, ...orgWallets];

  const tasks = decodedData.map((data) => {
    const castedData = {
      to: data.to as `0x${string}`,
      data: data.data as `0x${string}`,
      value: BigInt(data.value),
      operation: data.operation as number,
    };
    return decodeTaskFromSimpleTx({
      chainId: ChainId.ofIntOrThrow(BigInt(tx.safe.chainId)),
      simpleTx: castedData,
      tokens: tokens!,
      orgAddresses: allWallets,
    });
  });
  return (
    <div>
      <h3 className="font-semibold">Batch Transaction</h3>
      <TasksDetails tasks={tasks} existingAbis={existingAbis} />
    </div>
  );
};
const WalletConnectTransactionDetails = ({
  tx,
}: {
  tx: TransactionViewQuery & { __typename: "WalletConnectTransaction" };
}) => {
  return <div>{tx.sourceName}</div>;
};

//
// #endregion PolicyTransactionDetails }}}
// #region SmartContractTransactionDetails {{{
//

const SmartContractTransactionDetails = ({
  tx,
}: {
  tx: TransactionViewQuery & {
    __typename:
      | "OwnerSmartContractTransaction"
      | "DelegateSmartContractTransaction";
  };
}) => {
  // conditional hooks
  const { data } = useCustomSmartContractsAbis(tx.safe.chainId);

  const contract = data?.customAbis.find(
    (c) => c.contractAddress === tx.txData.to,
  );

  const iface = contract ? new ethers.Interface(contract.abi) : undefined;
  const methodName =
    iface?.parseTransaction({ data: tx.txData.data })?.name || "Unknown";

  return (
    <div className="flex flex-col gap-2xs">
      <DetailItem
        keyVal="Smart Contract Name:"
        value={contract?.name ?? "Unknown"}
      />
      <DetailItem
        keyVal="Contract Address:"
        value={
          <div className="flex items-center gap-2xs">
            <p>{truncate(tx.txData.to)} </p>
            <CopyButton content={tx.txData.to} />
          </div>
        }
      />
      <DetailItem keyVal="Function Name:" value={methodName} />
    </div>
  );
};

//
// #endregion SmartContractTransactionDetails }}}
// #region SafeOwnershipUpdateTransactionDetails {{{
//

const SafeOwnershipUpdateTransactionDetails = ({
  tx,
}: {
  tx: TransactionViewQuery & { __typename: "SafeOwnershipUpdateTransaction" };
}) => {
  const { wallets: orgWallets } = useOrganizationWallets();

  const getAddressInfo = useCallback(
    (p: Address) => {
      if (!orgWallets) return { name: "Unknown Owner" };

      const wallet = orgWallets.find((w) => w.address === p);

      if (wallet) {
        return {
          name: `${wallet.contact.firstName} ${wallet.contact.lastName}`,
        };
      }
      return { name: "Unknown Owner" };
    },
    [orgWallets],
  );

  const thresholdToUse = useMemo(() => {
    if (tx.newThreshold) return tx.newThreshold;
    return tx.safe.approvalThreshold;
  }, [tx]);

  const networkInfo = useMemo(() => {
    return getNetworkByChainId(ChainId.ofIntOrThrow(BigInt(tx.safe.chainId)));
  }, [tx.safe.chainId]);

  return (
    <div className="flex flex-col gap-sm">
      <DetailItem keyVal="Safe Name:" value={tx.safe.name} />
      <DetailItem
        keyVal="Network:"
        value={
          <div className="flex gap-2xs">
            <img
              src={networkInfo?.logoUrl}
              className="size-4"
              alt={networkInfo?.name}
            />
            <p>{networkInfo?.name}</p>
          </div>
        }
      />
      {tx.safe.ownerAddresses && (
        <DetailItem
          keyVal="Account Owners:"
          value={
            <div className="flex flex-col gap-2xs">
              {tx.safe.ownerAddresses.map((owner) => (
                <UserAddressIdentifier
                  key={owner}
                  name={getAddressInfo(Address.ofStringOrThrow(owner)).name}
                  address={owner}
                  type="user"
                />
              ))}
            </div>
          }
        />
      )}
      {tx.ownersToAdd && tx.ownersToAdd.length > 0 && (
        <DetailItem
          keyVal="Add New Owners:"
          value={
            <div className="flex flex-col gap-2xs">
              {tx.ownersToAdd.map((owner) => (
                <UserAddressIdentifier
                  key={owner}
                  name={getAddressInfo(owner).name}
                  address={owner}
                  type="user"
                />
              ))}
            </div>
          }
        />
      )}
      {tx.ownersToRemove && tx.ownersToRemove.length > 0 && (
        <DetailItem
          keyVal={
            <p className="text-sm font-medium text-error">Delete Owners:</p>
          }
          value={
            <div className="flex flex-col gap-2xs">
              {tx.ownersToRemove.map((owner) => (
                <UserAddressIdentifier
                  key={owner}
                  name={getAddressInfo(owner).name}
                  address={owner}
                  type="user"
                />
              ))}
            </div>
          }
        />
      )}
      <DetailItem
        keyVal="Threshold:"
        value={`${thresholdToUse} owner(s) approval`}
      />
    </div>
  );
};

//
// #endregion SafeOwnershipUpdateTransactionDetails }}}
// #region TransferTransactionDetails {{{
//

const TransferTransactionDetails = ({
  tx,
}: {
  tx: TransactionViewQuery & {
    __typename: "OwnerTransfer" | "DelegateTransfer";
  };
}) => {
  const { safe } = useSafeCompact({
    chainId: tx.safe.chainId,
    safeAddress: tx.safe.safeAddress,
  });
  const { wallets: addresses } = useOrganizationWallets();

  const recipientInfo = useMemo(():
    | Readonly<{
        name: string;
        address: string;
        type: "safe" | "internal" | "external";
      }>
    | undefined => {
    const wallet = addresses.find((a) => a.address === tx.transfer.toAddress);
    if (!wallet) {
      if (!safe) return undefined;

      return {
        name: safe.name,
        address: safe.safeAddress,
        type: "safe",
      };
    }
    if (wallet.__typename === "ExternalWallet") {
      return {
        name: wallet.name,
        address: wallet.address,
        type: "external",
      };
    }

    if (wallet.__typename === "InternalWallet") {
      return {
        name: `${wallet.contact.firstName} ${wallet.contact.lastName}`,
        address: wallet.address,
        type: "internal",
      };
    }

    return undefined;
  }, [addresses, safe, tx]);

  const amount = useMemo(() => {
    const asset = tx.safe.balances.find(
      (b) => b.asset.contractAddress === tx.transfer.tokenAddress,
    );
    if (!asset) return undefined;

    const amountInFullDecimals = new DefiUtils(
      Number(tx.transfer.amount),
    ).toFullDecimals(asset.asset.decimals);

    return {
      usd: amountInFullDecimals
        .toUSD(asset.asset.priceQuote?.price ?? 0)
        .toString(),
      unit: amountInFullDecimals.removeScientificNotation(),
      symbol: asset.asset.symbol,
    };
  }, [tx]);

  return (
    <div className="flex flex-col gap-2xs">
      {tx.__typename === "DelegateTransfer" && (
        <Badge label="Delegate Transfer" theme="violet" />
      )}
      {recipientInfo && (
        <DetailItem
          keyVal="Recipient Address:"
          value={
            <UserAddressIdentifier
              address={recipientInfo.address}
              type={recipientInfo.type === "safe" ? "safe" : "user"}
              name={recipientInfo.name}
            />
          }
        />
      )}
      <DetailItem
        keyVal="Asset:"
        value={
          <InlineAssetIdentifier
            chainId={ChainId.ofIntOrThrow(BigInt(tx.safe.chainId))}
            tokenAddress={Address.ofStringOrThrow(tx.transfer.tokenAddress)}
          />
        }
      />
      {!!amount && (
        <DetailItem
          keyVal="Amount:"
          value={
            <div className="flex items-center gap-2xs text-sm text-body">
              <p className="font-semibold">{formatUSDAmount(amount.usd)} USD</p>
              <p className="font-normal">
                {formatAmount(amount.unit)} {amount.symbol}
              </p>
            </div>
          }
        />
      )}
    </div>
  );
};

//
// #endregion TransferTransactionDetails }}}
// #region TransactionInformation {{{
//

const SwapTransactionDetails = ({
  tx,
}: {
  tx: TransactionViewQuery & { __typename: "OwnerSwap" | "DelegateSwap" };
}) => {
  const [chainId, sellToken, sellAmount, buyToken, buyAmount] = useMemo(() => {
    const chainId = ChainId.ofIntOrThrow(BigInt(tx.safe.chainId));

    const sellTokenAddress = Address.ofStringOrThrow(tx.swap.sellToken);
    const sellToken = TOKEN_INFO_BY_CHAIN_ADDRESS.get(
      ChainAddress.of(chainId, sellTokenAddress),
    );
    const sellAmount = formatUnits(
      tx.swap.sellAmount,
      sellToken?.decimals ?? 18,
    );

    const buyTokenAddress = Address.ofStringOrThrow(tx.swap.buyToken);
    const buyToken = TOKEN_INFO_BY_CHAIN_ADDRESS.get(
      ChainAddress.of(chainId, buyTokenAddress),
    );
    const buyAmount = tx.swap.buyAmount
      ? formatUnits(tx.swap.buyAmount, buyToken?.decimals ?? 18)
      : undefined;

    return [chainId, sellToken, sellAmount, buyToken, buyAmount];
  }, [tx]);

  const getAssetSection = (token: TokenInfo, amount: string | undefined) => {
    return (
      <div className="flex flex-col gap-3xs">
        <DetailItem
          keyVal="Asset:"
          value={
            <div className="flex items-center gap-2xs">
              <AssetAvatar
                size="sm"
                chainId={chainId}
                tokenAddress={token.address}
              />
              <p className="text-sm text-body">{token.name}</p>
            </div>
          }
        />
        {amount && (
          <DetailItem
            keyVal="Amount:"
            value={
              <p className="text-sm  text-body">
                {formatAmount(amount)} {token.symbol}
              </p>
            }
          />
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="font-semibold">Swap</p>
        {sellToken && getAssetSection(sellToken, sellAmount)}
      </div>
      <div className="flex flex-col gap-2">
        <p className="font-semibold">To</p>
        {buyToken && getAssetSection(buyToken, buyAmount)}
      </div>
    </div>
  );
};

const getExpandedViewLink = ({
  tx,
  edit,
}: {
  tx: TransactionViewQuery;
  edit?: boolean;
}) => {
  if (tx.__typename === "StartAutomationTransaction") {
    let url = `/builder/${tx.transactionId}`;
    if (edit) {
      url += "?edit=true";
    }
    return url;
  }
  return undefined;
};

export const TransactionInformation = ({
  tx,
}: {
  tx: TransactionViewQuery;
}) => {
  const expandedViewlink = getExpandedViewLink({ tx });
  const editViewlink = getExpandedViewLink({ tx, edit: true });
  return (
    <Card className="flex flex-col">
      <div className="flex w-full flex-row items-center justify-between">
        <p className="font-semibold text-headings">Details</p>
        <div className="flex items-center gap-6">
          {expandedViewlink && (
            <div className="flex items-center gap-2xs">
              <p className="text-sm">Expand</p>
              <LinkOrganization to={expandedViewlink} target="_blank">
                <ArrowTopRightOnSquareIcon className="size-4" />
              </LinkOrganization>
            </div>
          )}
          {editViewlink &&
            tx.confirmationDetails.confirmations.length === 0 && (
              <div className="flex items-center gap-2xs">
                <p className="text-sm">Edit</p>
                <LinkOrganization to={editViewlink}>
                  <PencilIcon className="size-4" />
                </LinkOrganization>
              </div>
            )}
        </div>
      </div>
      <Divider className="my-3" />
      {(() => {
        switch (tx.__typename) {
          case "RejectTransaction":
            return <RejectTransactionDetails tx={tx} />;
          case "OwnerTransfer":
          case "DelegateTransfer":
            return <TransferTransactionDetails tx={tx} />;
          case "UpdatePolicyTransaction":
            return <PolicyTransactionDetails tx={tx} />;
          case "SafeOwnershipUpdateTransaction":
            return <SafeOwnershipUpdateTransactionDetails tx={tx} />;
          case "StartAutomationTransaction": {
            if (tx.type === AutomationTxType.Start) {
              return (
                <StartAutomationTransactionDetails
                  calldata={tx.txData.data}
                  chainId={tx.safe.chainId}
                  transactionId={tx.transactionId}
                />
              );
            }
            return <p className="text-sm text-body">Cancel automation</p>;
          }
          case "OwnerSwap":
          case "DelegateSwap":
            return <SwapTransactionDetails tx={tx} />;
          case "OwnerSmartContractTransaction":
          case "DelegateSmartContractTransaction":
            return <SmartContractTransactionDetails tx={tx} />;
          case "OwnerBatchTransaction":
          case "DelegateBatchTransaction":
            return <BatchTransactionDetails tx={tx} />;
          case "WalletConnectTransaction":
            return <WalletConnectTransactionDetails tx={tx} />;
          default:
            return null;
        }
      })()}

      <CommonTransactionDetails tx={tx} />
    </Card>
  );
};

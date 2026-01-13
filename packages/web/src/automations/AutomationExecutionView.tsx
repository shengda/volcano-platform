import { AddressAndName } from "../components/AdvancedAddressSelect";
import { TokenLogoWithSymbol } from "../components/TokenLogoWithSymbol";
import { Spinner } from "../components/ui/Spinner";
import {
  AutomationExecutionDetailsFragment,
  ExecutionDetailsTransfer,
} from "../gql/generated/graphql";
import { useTokenByAddress } from "../hooks/web3/useTokenByAddress";
import { useOrganizationSafesCompact } from "../safes/hooks/useOrganizationSafesCompact";
import { Card } from "../ui/components/Card";
import { CenteredSpinner } from "../ui/components/CenteredSpinner";
import { OpenInNewTabLink } from "../ui/components/OpenInNewTabLink";
import { PageWrapper } from "../ui/components/PageWrapper";
import {
  AddressAndNameType,
  useGetAddressesAndNames,
} from "../utils/addresses";
import { formatAmount } from "../utils/assets";
import { getTzAwareRepr } from "../utils/dates";
import { useGetAutomationExecutedDetails } from "./utils/useGetAutomationExecutedDetails";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { TokenBasicInfo } from "@fountain/protocol-sdk";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import BN from "bignumber.js";
import { useParams } from "react-router-dom";

const TokenTransferSummary = ({
  transfer,
  addressesAndNames,
  chainId,
}: {
  transfer: ExecutionDetailsTransfer;
  addressesAndNames: AddressAndNameType[];
  chainId: ChainId;
}) => {
  const tokenInfo = useTokenByAddress({
    chainId: parseInt(chainId.toString()),
    address: transfer.tokenAddress as `0x${string}`,
  });

  if (!tokenInfo) {
    return <Spinner />;
  }
  if (!tokenInfo.token) {
    return <></>;
  }
  // fromObj and toObj are defined when from and to addresses represent source or destination wallets
  const fromObj = addressesAndNames.find(
    (w) => w.address.toLowerCase() === transfer.from.toLowerCase(),
  );

  const toObj = addressesAndNames.find(
    (w) => w.address.toLowerCase() === transfer.to.toLowerCase(),
  );
  const token = tokenInfo.token;
  const transferValue = new BN(transfer.value).shiftedBy(-token.decimals);
  const formattedAmount = formatAmount(transferValue.toString(), {
    significantDigits: 3,
  });

  if (fromObj && toObj) {
    return (
      <div className="flex w-min flex-col gap-1 rounded border p-2">
        <AddressAndName name={fromObj.name} address={fromObj.address} />
        <p className="whitespace-nowrap text-sm">
          sent {formattedAmount} {token.symbol} to{" "}
        </p>
        <AddressAndName name={toObj.name} address={toObj.address} />
      </div>
    );
  } else if (fromObj) {
    return (
      <div className="flex items-center gap-1">
        <AddressAndName name={fromObj.name} address={fromObj.address} />{" "}
        <p className="text-sm">
          {transfer.to === Address.ZERO ? "burnt" : "sent"} {formattedAmount} of{" "}
          {token.symbol}
        </p>
      </div>
    );
  } else if (toObj) {
    return (
      <div className="flex items-center gap-1">
        <AddressAndName name={toObj.name} address={toObj.address} />{" "}
        <p className="text-sm">
          received {formattedAmount} of {token.symbol}
        </p>
      </div>
    );
  } else {
    return (
      <p className="text-sm">
        <span className="underline">{transfer.from}</span> sent{" "}
        {formattedAmount} of {token.name} to{" "}
        <span className="underline">{transfer.to}</span>
      </p>
    );
  }
};

const TokenReceivedSummary = ({
  tokenAddress,
  amount,
  tokens,
  decimals,
  chainId,
  overrideString = "Received",
}: {
  tokenAddress: Address;
  amount: string;
  tokens: readonly TokenBasicInfo[];
  decimals: number | undefined;
  chainId: ChainId;
  overrideString?: string;
}) => {
  const _foundToken = tokens.find(
    (token) => token.address.toLowerCase() === tokenAddress.toLowerCase(),
  );
  const tokenInfo = useTokenByAddress(
    _foundToken // if we already found it, dont query again
      ? undefined
      : {
          chainId: Number(chainId),
          address: tokenAddress,
        },
  );
  const foundToken = _foundToken ?? tokenInfo.token;
  const formattedAmount = new BN(amount).shiftedBy(-(decimals ?? 0));

  return (
    <div className="flex items-center gap-1">
      <p className="text-sm">
        {overrideString} {formattedAmount.toString()} of{" "}
      </p>
      {foundToken ? (
        <TokenLogoWithSymbol
          className="text-sm font-semibold text-body"
          token={foundToken}
        />
      ) : (
        "Unknown"
      )}
    </div>
  );
};

const TokenTransferSummaries = ({
  transfers,
  chainId,
  addressesAndNames,
}: {
  transfers: ExecutionDetailsTransfer[];
  addressesAndNames: AddressAndNameType[];
  chainId: ChainId;
}) => {
  return (
    <div className="flex flex-col gap-1">
      {transfers.map((transfer, index) => {
        return (
          <TokenTransferSummary
            key={index}
            addressesAndNames={addressesAndNames}
            transfer={transfer}
            chainId={chainId}
          />
        );
      })}
    </div>
  );
};

export const AutomationExecutionView = ({
  addressesAndNames,
  txHash,
  chainId,
  details,
  loading,
}: {
  addressesAndNames: AddressAndNameType[];
  txHash: string | undefined;
  chainId: ChainId | undefined;
  details: AutomationExecutionDetailsFragment | undefined;
  loading?: boolean;
}) => {
  const timeZoneText = details?.blockTimestamp
    ? getTzAwareRepr(Number(details?.blockTimestamp) * 1000)
    : undefined;

  if (loading) {
    return <CenteredSpinner />;
  }

  if (chainId === undefined) {
    throw new Error("Chain ID is undefined");
  }

  const network = requireNotNullish(getNetworkByChainId(chainId));

  return (
    <Card className="w-full">
      <div className="mb-4 flex justify-between gap-20 border-b border-divider pb-2">
        <div className="flex flex-row gap-2">
          <p className="whitespace-nowrap font-semibold">Execution details</p>
          {txHash && (
            <OpenInNewTabLink url={`${network.explorerUrl}/tx/${txHash}`} />
          )}
        </div>
        {timeZoneText && (
          <p className="whitespace-nowrap text-sm font-light">
            Executed {timeZoneText}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-bold">Asset movements</h3>
        <div className="flex flex-wrap gap-4">
          <p className="text-sm font-light">Gas fee: {details?.gasFee} gwei</p>
          {details?.feeDetails && (
            <>
              {details.feeDetails.slippage !== "0%" && (
                <p className="text-sm font-light">
                  Slippage: {details?.feeDetails.slippage}
                </p>
              )}
              {!!details?.feeDetails?.gelatoFee && (
                <p className="text-sm font-light">
                  Automation Service Fee: {details.feeDetails.gelatoFee} gwei
                </p>
              )}
            </>
          )}
        </div>
        {!!details?.removePositionStats && (
          <>
            <p className="whitespace-nowrap text-sm underline">
              Removed Position
            </p>
            <p className="text-sm">
              Liquidity before:{" "}
              {details?.removePositionStats.totalLiquidityBefore}
            </p>
            <p className="text-sm">
              Removed {details?.removePositionStats.removedLiquidity}
            </p>
            {details?.removePositionStats.receivedTokens.map((tokenDetails) => (
              <TokenReceivedSummary
                tokens={network.tokens.tokens}
                amount={tokenDetails.amount}
                tokenAddress={tokenDetails.tokenAddress}
                decimals={tokenDetails.decimals ?? undefined}
                chainId={chainId}
              />
            ))}
          </>
        )}
        {!!details?.outgoingTransfers?.length && (
          <>
            <p className="whitespace-nowrap text-sm underline">Outgoing</p>
            <TokenTransferSummaries
              transfers={details?.outgoingTransfers ?? []}
              chainId={chainId}
              addressesAndNames={addressesAndNames}
            />
          </>
        )}
        {!!details?.incomingTransfers?.length && (
          <>
            <p className="whitespace-nowrap text-sm underline">Incoming</p>
            <TokenTransferSummaries
              transfers={details?.incomingTransfers ?? []}
              chainId={chainId}
              addressesAndNames={addressesAndNames}
            />
          </>
        )}
      </div>
    </Card>
  );
};

export const WrappedAutomationExecutionView = () => {
  const params = useParams();
  const txHash = params.txHash as string;
  const safeAddress = params.safeAddress as string;

  const { safes: rawSafes, loading: isSafesLoading } =
    useOrganizationSafesCompact();

  // TODO: what if two safes have the same address?
  const ourSafe = rawSafes.find((safe) => safe.safeAddress === safeAddress);
  const chainId =
    ourSafe?.chainId !== undefined
      ? ChainId.ofStringOrThrow(ourSafe.chainId)
      : undefined;

  const { addressesAndNames, loading: isAddressesAndNamesLoading } =
    useGetAddressesAndNames({
      preloadedRawSafes: rawSafes,
    });

  const { details, loading: isDetailsLoading } =
    useGetAutomationExecutedDetails({
      txHash,
      safeAddress,
      chainId,
    });

  const breadcrumbs = [
    {
      link: "/automations",
      title: "Automations",
    },
    {
      link: `/automations/execution/${txHash}/safe/${safeAddress}`,
      title: "Execution Details",
    },
  ];
  const loading =
    isAddressesAndNamesLoading || isSafesLoading || isDetailsLoading;

  return (
    <PageWrapper title="" breadcrumbs={breadcrumbs}>
      <AutomationExecutionView
        addressesAndNames={addressesAndNames}
        chainId={chainId}
        details={details?.getAutomationExecutionDetails}
        txHash={txHash}
        loading={loading}
      />
    </PageWrapper>
  );
};

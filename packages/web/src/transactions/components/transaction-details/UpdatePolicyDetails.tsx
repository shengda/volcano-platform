import { useOrganizationWallets } from "../../../address-book/hooks/useOrganizationWallets";
import { isFunctionAbi } from "../../../components/forms/smartContractBuilder.utils";
import { Spinner } from "../../../components/ui/Spinner";
import {
  AddDelegatesToGroup,
  AddDestinations,
  AddSpendingLimits,
  AddSwapLimits,
  CustomAbi,
  ExternalWallet,
  FunctionAccess,
  InternalWallet,
  RemoveDelegatesFromGroup,
  RemoveDestinations,
  RemoveGroupFromSafe,
  SetAccessList,
  SetContractAccess,
  SwapLimit as SwapLimitGraphql,
} from "../../../gql/generated/graphql";
import {
  SpendingLimitConditionsTable,
  SwapRuleConditionDetails,
} from "../../../policies/components/RuleDetailsCard";
import { useOrganizationSafesCompact } from "../../../safes/hooks/useOrganizationSafesCompact";
import { Alert, Badge, Divider } from "../../../ui";
import { AlertVariants } from "../../../ui/components/Alert.types";
import { InlineAssetIdentifier } from "../../../ui/components/InlineAssetIdentifier";
import { Tooltip } from "../../../ui/components/Tooltip";
import { UserAddressIdentifier } from "../../../ui/components/UserAddressIdentifier";
import {
  getAmountToAssetDecimals,
  getAssetInformation,
} from "../../../utils/assets";
import { useCustomSmartContractsAbis } from "../../hooks/useCustomSmartContractsAbis";
import { useGetOnChainAllowlists } from "../../hooks/useGetOnChainAllowlists";
import { useGetOnChainSwapLimits } from "../../hooks/useGetOnChainSwapLimits";
import { DetailItem } from "./DetailItem";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { AllowlistPolicy } from "@fountain/protocol-sdk";
import { getFunctionSelector } from "@fountain/protocol-sdk/src/policies/allowlist-policy/utils";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  AdjustmentsHorizontalIcon,
  ArrowPathIcon,
  ArrowRightIcon,
} from "@heroicons/react/16/solid";
import { Abi } from "abitype/zod";
import DefiUtils from "defi-utils";
import { MaxUint256 } from "ethers";
import _ from "lodash";
import { noop } from "lodash";
import { useCallback, useMemo } from "react";

export type RuleGroupChangeInformation = Readonly<{
  addDelegates: AddDelegatesToGroup[];
  removeDelegates: RemoveDelegatesFromGroup[];
  addSpendingLimits: AddSpendingLimits[];
  addDestinations: AddDestinations[];
  removeDestinations: RemoveDestinations[];
  setContractAccess: SetContractAccess[];
  setAccessList: SetAccessList[];
  addSwapLimits: AddSwapLimits[];
  removeGroupFromSafe: RemoveGroupFromSafe | undefined;
}>;

export const UpdateRuleGroupDetails = ({
  index,
  groupId,
  changes,
  chainId,
  toBlock,
}: Readonly<{
  index: number;
  groupId: string;
  changes: RuleGroupChangeInformation;
  chainId: ChainId;
  toBlock: number;
}>) => {
  const { wallets: orgWallets } = useOrganizationWallets();
  const { safes } = useOrganizationSafesCompact();

  const getDelegateNameByAddress = useCallback(
    (
      addy: Address,
    ): Readonly<{
      walletName: string;
      userName: string | undefined;
      type: "user" | "safe" | undefined;
    }> => {
      const address = orgWallets?.find(
        (address) => address.address === addy,
      ) as InternalWallet | ExternalWallet;

      if (address) {
        return {
          walletName: address.name,
          userName: `${address.contact.firstName} ${address.contact.lastName}`,
          type: "user",
        };
      }

      const safe = safes?.find((s) => s.safeAddress === addy);

      if (safe) {
        return {
          walletName: safe.name,
          userName: undefined,
          type: "safe",
        };
      }

      return {
        walletName: "Unknown wallet",
        userName: undefined,
        type: undefined,
      };
    },
    [orgWallets, safes],
  );

  const addedDelegates = useMemo(
    () => changes.addDelegates.flatMap((d) => d.delegates),
    [changes.addDelegates],
  );

  const removedDelegates = useMemo(
    () => changes.removeDelegates.flatMap((d) => d.delegates),
    [changes.removeDelegates],
  );

  const showDeleteGroupWarning = changes.removeGroupFromSafe !== undefined;
  const showAddedDelegateChanges = addedDelegates.length > 0;
  const showRemovedDelegateChanges = removedDelegates.length > 0;
  const showSpendingLimitChanges =
    Math.max(
      changes.addSpendingLimits.length,
      changes.addDestinations.length,
      changes.removeDestinations.length,
    ) > 0;
  const showAllowlistChanges =
    Math.max(changes.setAccessList.length, changes.setContractAccess.length) >
    0;

  const showSwapLimitChanges = changes.addSwapLimits.length > 0;

  return (
    <div className="flex flex-col gap-xs">
      <DetailItem keyVal="Rule Group:" value={String(index + 1)} />
      {showDeleteGroupWarning && (
        <Alert
          variant={AlertVariants.WARNING}
          title="Delete rule group"
          onCtaClick={noop}
          onDismiss={noop}
        />
      )}
      {showAddedDelegateChanges && (
        <DetailItem
          keyVal="Added delegates:"
          value={
            <div className="flex flex-col gap-2xs">
              {changes.addDelegates
                .flatMap((d) => d.delegates)
                .map((d) => (
                  <UserAddressIdentifier
                    address={d}
                    name={getDelegateNameByAddress(d).walletName}
                    userName={getDelegateNameByAddress(d).userName}
                    key={d}
                    showAddress={false}
                  />
                ))}
            </div>
          }
        />
      )}
      {showRemovedDelegateChanges && (
        <DetailItem
          keyVal="Removed delegates:"
          value={
            <div className="flex flex-col gap-2xs">
              {changes.removeDelegates
                .flatMap((d) => d.delegates)
                .map((d) => (
                  <UserAddressIdentifier
                    address={d}
                    name={getDelegateNameByAddress(d).walletName}
                    userName={getDelegateNameByAddress(d).userName}
                    key={d}
                    showAddress={false}
                  />
                ))}
            </div>
          }
        />
      )}
      {showSpendingLimitChanges && (
        <UpdateSpendingLimitDetails
          chainId={chainId}
          addDestinations={changes.addDestinations}
          addSpendingLimits={changes.addSpendingLimits}
          removeDestinations={changes.removeDestinations}
          getDelegateNameByAddress={getDelegateNameByAddress}
        />
      )}
      {showSwapLimitChanges && (
        <UpdateSwapLimitDetails
          groupId={groupId}
          chainId={chainId}
          addSwapLimits={changes.addSwapLimits}
          toBlock={toBlock}
        />
      )}
      {showAllowlistChanges && (
        <UpdateAllowlistDetails
          groupId={groupId}
          chainId={chainId}
          setContractAccess={changes.setContractAccess}
          setAccessList={changes.setAccessList}
          toBlock={toBlock}
        />
      )}
    </div>
  );
};

const UpdateSpendingLimitDetails = ({
  chainId,
  addSpendingLimits,
  addDestinations,
  removeDestinations,
  getDelegateNameByAddress,
}: Readonly<{
  chainId: ChainId;
  addSpendingLimits: AddSpendingLimits[];
  addDestinations: AddDestinations[];
  removeDestinations: RemoveDestinations[];
  getDelegateNameByAddress: (add: Address) => {
    walletName: string;
    userName: string | undefined;
    type: "user" | "safe" | undefined;
  };
}>) => {
  const changesByToken = useMemo(() => {
    const changes: Record<
      Address,
      {
        addSpendingLimits?: AddSpendingLimits;
        addDestinations?: AddDestinations;
        removeDestinations?: RemoveDestinations;
      }
    > = {};

    const ensureExists = (token: Address) => {
      if (!changes[token]) {
        changes[token] = {};
      }
    };

    addSpendingLimits.forEach((spendingLimits) => {
      if (changes[spendingLimits.token]?.addSpendingLimits) {
        throw new Error("Multiple spending limits changes for the same token");
      }

      ensureExists(spendingLimits.token);
      changes[spendingLimits.token]!.addSpendingLimits = spendingLimits;
    });

    addDestinations.forEach((destinations) => {
      if (changes[destinations.token]?.addDestinations) {
        throw new Error("Multiple destination changes for the same token");
      }

      ensureExists(destinations.token);
      changes[destinations.token]!.addDestinations = destinations;
    });

    removeDestinations.forEach((destinations) => {
      if (changes[destinations.token]?.removeDestinations) {
        throw new Error("Multiple destination changes for the same token");
      }

      ensureExists(destinations.token);
      changes[destinations.token]!.removeDestinations = destinations;
    });

    return changes;
  }, [addDestinations, addSpendingLimits, removeDestinations]);

  const [disabledSpendingLimits, enabledSpendingLimits] = useMemo(() => {
    return _.partition(Object.entries(changesByToken), ([_, changes]) => {
      return changes.addSpendingLimits?.limits.length === 0;
    });
  }, [changesByToken]);

  const Header = ({ index, token }: { index: number; token?: string }) => (
    <div className="flex gap-xs border-b border-primary p-sm">
      <p className="text-sm text-body">#{index + 1}</p>
      <Badge
        theme="information"
        label="Spending Limit"
        size="sm"
        RenderIcon={() => <AdjustmentsHorizontalIcon className="h-4 w-4" />}
      />
      {token && (
        <>
          <Divider variant="vertical" className="h-5" />
          <InlineAssetIdentifier
            chainId={chainId}
            tokenAddress={Address.ofStringOrThrow(token)}
          />
        </>
      )}
    </div>
  );

  return (
    <>
      {disabledSpendingLimits.length > 0 && (
        <div className="overflow-hidden rounded-md border border-primary">
          <Header index={1} />
          <div className="flex flex-col justify-between gap-4 border-primary p-sm">
            <p className="text-sm font-medium text-muted">
              Remove spending limits for tokens:
            </p>
            <div className="flex gap-2xs">
              {disabledSpendingLimits.map(([token, _], _i) => (
                <InlineAssetIdentifier
                  chainId={chainId}
                  tokenAddress={Address.ofStringOrThrow(token)}
                  key={token}
                />
              ))}
            </div>
          </div>
        </div>
      )}
      {enabledSpendingLimits.map(([token, changes], i) => (
        <div
          className="overflow-hidden rounded-md border border-primary"
          key={token}
        >
          <Header
            index={i + Number(disabledSpendingLimits.length > 0)}
            token={token}
          />
          {changes.addSpendingLimits?.limits.length === 0 ? (
            <div className="p-4">
              <Alert
                variant={AlertVariants.WARNING}
                title="Delete rule"
                onCtaClick={noop}
                onDismiss={noop}
              />
            </div>
          ) : (
            <>
              {changes.addDestinations !== undefined && (
                <div className="flex justify-between border-b border-primary p-sm">
                  <p className="text-sm font-medium text-muted">
                    Add whitelisted address
                  </p>
                  <div className="flex flex-col gap-2xs">
                    {changes.addDestinations.destinations.map((d) => (
                      <UserAddressIdentifier
                        address={d}
                        name={getDelegateNameByAddress(d).walletName}
                        userName={getDelegateNameByAddress(d).userName}
                        key={d}
                        type={getDelegateNameByAddress(d).type}
                        showAddress={false}
                      />
                    ))}
                  </div>
                </div>
              )}
              {changes.removeDestinations !== undefined && (
                <div className="flex justify-between border-b border-primary p-sm">
                  <p className="text-sm font-medium text-muted">
                    Remove whitelisted address
                  </p>
                  <div className="flex flex-col gap-2xs">
                    {changes.removeDestinations.destinations.map((d) => (
                      <UserAddressIdentifier
                        address={d}
                        name={getDelegateNameByAddress(d).walletName}
                        userName={getDelegateNameByAddress(d).userName}
                        key={d}
                        type={getDelegateNameByAddress(d).type}
                      />
                    ))}
                  </div>
                </div>
              )}
              {changes.addSpendingLimits !== undefined && (
                <div className="flex gap-xs p-sm ">
                  <SpendingLimitConditionsTable
                    data={changes.addSpendingLimits.limits.map((c) => ({
                      asset: token,
                      ownerApproval: String(c.approvals),
                      timePeriod: c.timePeriod,
                      greaterThan: getAmountToAssetDecimals(
                        String(c.valueLimit),
                        token,
                        chainId,
                      ),
                      id: "",
                    }))}
                  />
                </div>
              )}
            </>
          )}
        </div>
      ))}
    </>
  );
};

const UpdateSwapLimitDetails = ({
  groupId,
  chainId,
  addSwapLimits,
  toBlock,
}: Readonly<{
  groupId: string;
  chainId: ChainId;
  addSwapLimits: AddSwapLimits[];
  toBlock: number;
}>) => {
  const { data: onChainSwapLimits, isLoading: isLoadingSwapLimits } =
    useGetOnChainSwapLimits({
      chainId,
      groupId,
      toBlock,
    });

  const [disabledSwapLimits, enabledSwapLimits] = useMemo(() => {
    return _.partition(addSwapLimits, (s) => s.limits.length === 0);
  }, [addSwapLimits]);

  const [enabledSwapLimitsWithoutReversedPairs, sellLimit] = useMemo(() => {
    if (onChainSwapLimits === undefined) {
      return [[], {}];
    }

    const previousPairs = new Set<string>();
    const sellLimit: Record<string, bigint> = {};
    const newSwapLimits: AddSwapLimits[] = [];

    enabledSwapLimits.forEach((swapLimit) => {
      const newLimits = swapLimit.limits.filter((limit) => {
        const reversedPair = `${limit.outputToken}-${swapLimit.inputToken}`;
        const pair = `${swapLimit.inputToken}-${limit.outputToken}`;

        sellLimit[pair] = limit.inputTokenAmount;

        if (previousPairs.has(reversedPair)) {
          return false;
        }

        const onChainSwapLimitForToken = onChainSwapLimits.get(
          Address.ofStringOrThrow(swapLimit.inputToken),
        );

        // Hide the limit if it already exists on-chain
        if (
          onChainSwapLimitForToken &&
          onChainSwapLimitForToken.some(
            (onChainLimit) =>
              onChainLimit.outputToken === limit.outputToken &&
              onChainLimit.inputTokenAmount === limit.inputTokenAmount &&
              onChainLimit.timePeriod === limit.timePeriod,
          )
        ) {
          return false;
        }

        previousPairs.add(pair);
        return true;
      });

      if (newLimits.length > 0) {
        newSwapLimits.push({
          ...swapLimit,
          inputToken: swapLimit.inputToken,
          limits: newLimits.map((limit) => ({
            ...limit,
            outputToken: limit.outputToken,
          })),
        });
      }
    });

    return [newSwapLimits, sellLimit];
  }, [enabledSwapLimits, onChainSwapLimits]);

  const enabledSwapPairs = useMemo(() => {
    return enabledSwapLimitsWithoutReversedPairs.flatMap((swapLimit) =>
      swapLimit.limits.map(
        (limit) =>
          [swapLimit.inputToken, limit] satisfies [Address, SwapLimitGraphql],
      ),
    );
  }, [enabledSwapLimitsWithoutReversedPairs]);

  const formatAmount = (amount: bigint, token: Address) => {
    const tokenInfo = getAssetInformation(chainId, token);
    const isUnlimited = amount === MaxUint256;

    return isUnlimited
      ? "0"
      : new DefiUtils(amount.toString())
          .toFullDecimals(tokenInfo.decimals)
          .toString();
  };

  const Header = ({
    index,
    tokenPair,
  }: {
    index: number;
    tokenPair?: [Address, Address];
  }) => (
    <div className="flex gap-xs border-b border-primary p-sm">
      <p className="text-sm text-body">#{index + 1}</p>
      <Badge
        theme="information"
        label="Swap Limit"
        size="sm"
        RenderIcon={() => <ArrowPathIcon className="h-4 w-4" />}
      />
      {tokenPair && (
        <div className="flex items-center gap-2">
          <Divider variant="vertical" className="h-5" />
          <InlineAssetIdentifier
            chainId={chainId}
            tokenAddress={tokenPair[0]}
          />
          <ArrowRightIcon className="size-4 text-icon-information" />
          <InlineAssetIdentifier
            chainId={chainId}
            tokenAddress={tokenPair[1]}
          />
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      {disabledSwapLimits.length > 0 && (
        <div className="overflow-hidden rounded-md border border-primary">
          <Header index={1} />
          <div className="flex flex-col justify-between gap-4 border-primary p-sm">
            <p className="text-sm font-medium text-muted">
              Remove input tokens
            </p>
            <div className="flex gap-2xs">
              {disabledSwapLimits.map((limit, _i) => (
                <InlineAssetIdentifier
                  chainId={chainId}
                  tokenAddress={Address.ofStringOrThrow(limit.inputToken)}
                  key={limit.inputToken}
                />
              ))}
            </div>
          </div>
        </div>
      )}
      {isLoadingSwapLimits ? (
        <div className="flex w-full justify-center">
          <Spinner className="h-6 w-6" />
        </div>
      ) : (
        enabledSwapPairs.map(([inputToken, limit], i) => (
          <div
            className="overflow-hidden rounded-md border border-primary"
            key={`${inputToken}-${limit.outputToken}`}
          >
            <Header
              index={i + Number(disabledSwapLimits.length > 0)}
              tokenPair={[inputToken, limit.outputToken]}
            />

            <div>
              <SwapRuleConditionDetails
                token={getAssetInformation(chainId, inputToken)}
                timePeriod={limit.timePeriod}
                condition={{
                  value: formatAmount(limit.inputTokenAmount, inputToken),
                  isUnlimited: limit.inputTokenAmount === MaxUint256,
                }}
                title="Buying Limit"
                description="The maximum amount of the input token that can be swapped for the output token within the time period."
              />
              <Divider />
              {sellLimit[`${limit.outputToken}-${inputToken}`] !==
                undefined && (
                <SwapRuleConditionDetails
                  token={getAssetInformation(chainId, limit.outputToken)}
                  timePeriod={limit.timePeriod}
                  condition={{
                    value: formatAmount(
                      sellLimit[`${limit.outputToken}-${inputToken}`]!,
                      limit.outputToken,
                    ),
                    isUnlimited:
                      sellLimit[`${limit.outputToken}-${inputToken}`] ===
                      MaxUint256,
                  }}
                  title="Selling Limit"
                  description="The maximum amount of the output token that can be swapped for the input token within the time period."
                />
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

const UpdateSmartContractDetails = ({
  index,
  customAbi,
  allowed,
  allowedFunctions,
  onChainPolicy,
}: Readonly<{
  index: number;
  customAbi: CustomAbi;
  allowed?: boolean;
  allowedFunctions?: FunctionAccess[];
  onChainPolicy?: AllowlistPolicy;
}>) => {
  const [allowedFunctionAbis, allFunctionAbis] = useMemo(() => {
    if (allowedFunctions === undefined) {
      return [[], []];
    }

    const allFunctionAbis = Abi.parse(JSON.parse(customAbi.abi ?? "[]")).filter(
      isFunctionAbi,
    );

    const allowedFunctionAbis = allFunctionAbis.filter((f) => {
      const selector = getFunctionSelector(customAbi.abi, f.name);
      return allowedFunctions
        .map((allowedFunction) => allowedFunction.sig)
        .includes(selector);
    });

    return [allowedFunctionAbis, allFunctionAbis];
  }, [allowedFunctions, customAbi.abi]);

  const [addedFunctions, removedFunctions] = useMemo(() => {
    if (onChainPolicy === undefined) {
      return [allowedFunctionAbis, []];
    }

    const addedFunctions = allowedFunctionAbis.filter((f) => {
      const selector = getFunctionSelector(customAbi.abi, f.name);
      return onChainPolicy.functionAccesses.every(
        (access) => access.sig !== selector,
      );
    });

    const removedFunctions = onChainPolicy.functionAccesses
      .filter((access) => {
        const selector = access.sig;
        return allowedFunctionAbis.every((f) => {
          return getFunctionSelector(customAbi.abi, f.name) !== selector;
        });
      })
      .map((access) =>
        allFunctionAbis.find(
          (f) => getFunctionSelector(customAbi.abi, f.name) === access.sig,
        ),
      );

    return [addedFunctions, removedFunctions];
  }, [customAbi.abi, allowedFunctionAbis, onChainPolicy, allFunctionAbis]);

  return (
    <div className="overflow-hidden rounded-md border border-primary">
      <div className="flex gap-xs border-b border-primary p-sm">
        <p className="text-sm text-body">#{index + 1}</p>
        <Badge
          theme="information"
          label="Smart Contract"
          size="sm"
          RenderIcon={() => <AdjustmentsHorizontalIcon className="h-4 w-4" />}
        />
        <div className="flex items-center gap-2">
          <Divider variant="vertical" className="h-5" />
          <Tooltip title={customAbi.contractAddress}>
            <p className="text-sm font-medium">{customAbi.name}</p>
          </Tooltip>
        </div>
      </div>
      {allowed !== undefined ? (
        <div className="flex justify-between border-primary p-sm">
          <p className="text-sm font-medium text-muted">
            {allowed ? "Allow all functions" : "Disable full contract access"}
          </p>
        </div>
      ) : (
        <>
          {addedFunctions.length > 0 && (
            <div className="flex flex-col justify-between gap-2 border-primary p-sm">
              <p className="text-sm font-medium text-muted">Added functions</p>
              <div className="flex items-center gap-2xs">
                {addedFunctions.map((f, idx) => (
                  <>
                    <p key={f.name} className="text-sm text-body">
                      {f.name}
                    </p>
                    {idx < allowedFunctionAbis.length - 1 && (
                      <Divider variant="vertical" className="h-[15px]" />
                    )}
                  </>
                ))}
              </div>
            </div>
          )}
          {removedFunctions.length > 0 && (
            <div className="flex flex-col justify-between gap-2 border-primary p-sm">
              <p className="text-sm font-medium text-muted">
                Removed functions
              </p>
              <div className="flex items-center gap-2xs">
                {removedFunctions.map((f, idx) => (
                  <>
                    <p key={f?.name} className="text-sm text-body">
                      {f?.name}
                    </p>
                    {idx < allowedFunctionAbis.length - 1 && (
                      <Divider variant="vertical" className="h-[15px]" />
                    )}
                  </>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

const UpdateAllowlistDetails = ({
  groupId,
  chainId,
  setContractAccess,
  setAccessList,
  toBlock,
}: Readonly<{
  groupId: string;
  chainId: ChainId;
  setContractAccess: SetContractAccess[];
  setAccessList: SetAccessList[];
  toBlock: number;
}>) => {
  const { data: customAbisQuery, loading: isLoadingAbis } =
    useCustomSmartContractsAbis(chainId);

  const { data: onChainAllowlists, isLoading: isLoadingAllowlists } =
    useGetOnChainAllowlists({
      groupId,
      chainId,
      toBlock,
    });

  const customAbisByAddress = useMemo(() => {
    const abis = new Map<Address, CustomAbi>();

    if (customAbisQuery === undefined) {
      return abis;
    }

    customAbisQuery.customAbis.forEach((abi) => {
      abis.set(Address.ofStringOrThrow(abi.contractAddress), abi);
    });

    return abis;
  }, [customAbisQuery]);

  return (
    <div className="flex flex-col gap-4">
      {isLoadingAbis || isLoadingAllowlists ? (
        <div className="flex w-full justify-center">
          <Spinner className="h-6 w-6" />
        </div>
      ) : (
        <>
          {setContractAccess.map((contractAccess, i) => (
            <UpdateSmartContractDetails
              index={i}
              allowed={contractAccess.allowed}
              key={contractAccess.target}
              customAbi={
                customAbisByAddress.get(
                  Address.ofStringOrThrow(contractAccess.target),
                )!
              }
            />
          ))}
          {setAccessList.map((accessList, i) => (
            <UpdateSmartContractDetails
              index={i + setContractAccess.length}
              key={accessList.target}
              allowedFunctions={accessList.functionAccesses}
              customAbi={
                customAbisByAddress.get(
                  Address.ofStringOrThrow(accessList.target),
                )!
              }
              onChainPolicy={requireNotNullish(onChainAllowlists).get(
                accessList.target,
              )}
            />
          ))}
        </>
      )}
    </div>
  );
};

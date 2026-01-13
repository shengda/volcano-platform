import { AdvancedAddressSelect } from "../../components/AdvancedAddressSelect";
import { TokensSelect } from "../../components/TokensSelect";
import {
  CustomAbi,
  InternalWallet,
  OwnerTransactionType,
  TimePeriod,
} from "../../gql/generated/graphql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { useNavigateOrg } from "../../organization";
import { OrganizationSafeCompact } from "../../safes/hooks/useOrganizationSafesCompact";
import { useSafeWithPolicies } from "../../safes/hooks/useSafeWithPolicies";
import {
  ReviewTransactionCard,
  ReviewTransactionModal,
} from "../../transactions/components/ReviewTransactionModal";
import { useCreateCustomAbi } from "../../transactions/hooks/useCreateCustomAbi";
import { useCustomSmartContractsAbis } from "../../transactions/hooks/useCustomSmartContractsAbis";
import { useProposeOwnerTransaction } from "../../transactions/hooks/useProposeOwnerTransaction";
import { Button, Card, Divider, SelectInput } from "../../ui";
import { UserAddressIdentifier } from "../../ui/components/UserAddressIdentifier";
import { AddressType, escapeNullAddressToNative } from "../../utils/addresses";
import { getAssetInformation } from "../../utils/assets";
import {
  getAddressByTypename,
  isRuleInvalid,
  RuleGroupErrorType,
  RuleType,
  SmartContractRuleType,
  SpendingLimitRuleType,
  SwapLimitRuleType,
} from "../utils.policies";
import { RuleDetailsCard, RuleGroupDetailsCard } from "./RuleDetailsCard";
import { SmartContractRule } from "./SmartContractRule";
import { SpendingLimitForm } from "./SpendingLimitForm";
import { SwapLimitForm } from "./SwapLimitForm";
import {
  ALLOW_ALL_ADDRESS,
  AllowAllAddress,
  Operation,
} from "@fountain/protocol-sdk";
import {
  ALLOW_ALL_VALUE,
  generateOnChainPolicyChangeDiff,
  NO_SAFE_AT_ADDRESS,
  PolicyChange,
  SafeCache,
  generateFunctionAccessListHash,
  PolicyRules,
  createUpdatePolicyTx,
} from "@fountain/protocol-sdk";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import { getFunctionSelector } from "@fountain/protocol-sdk/src/policies/allowlist-policy/utils";
import { SwapPolicy } from "@fountain/protocol-sdk/src/policies/swap-limit-policy";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import {
  AdjustmentsHorizontalIcon,
  ArrowPathIcon,
  DocumentTextIcon,
  PlusIcon,
  TrashIcon,
} from "@heroicons/react/16/solid";
import DefiUtils from "defi-utils";
import { MaxUint256, parseEther, parseUnits } from "ethers";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";
import { v4 as uuidv4 } from "uuid";
import { AbiFunction } from "viem";
import { useAccount } from "wagmi";

//
// #region RuleCard {{{
//

const RULES_OPTIONS = [
  {
    value: "spending-limit",
    label: (
      <div className="flex items-center gap-2xs">
        <AdjustmentsHorizontalIcon className="size-4 fill-icon-primary" />
        Spending Limit
      </div>
    ),
  },
  {
    value: "smart-contract",
    label: (
      <div className="flex items-center gap-2xs">
        <DocumentTextIcon className="size-4 fill-icon-primary" />
        Smart Contract
      </div>
    ),
  },
  {
    value: "swap-limit",
    label: (
      <div className="flex items-center gap-2xs">
        <ArrowPathIcon className="size-4 fill-icon-primary" />
        Swap Limit
      </div>
    ),
  },
];

export type AllowlistPolicyChangeType = {
  contract: CustomAbi | undefined;
  selectedFunctions: AbiFunction[] | undefined;
  allowAll: boolean;
};

const RuleCard = ({
  rule,
  onAddSpendingLimit,
  onChangeSpendingLimit,
  onChangeWhitelistedAddresses,
  onAssetChange,
  safe,
  onRemoveRule,
  onChangeRuleType,
  onAllowlistPolicyChange,
  isEditing,
  onChangeSwapLimit,
}: {
  rule: RuleType;
  isEditing?: boolean;
  onAddSpendingLimit: () => void;
  onChangeSpendingLimit: (
    slId: string,
    keyToUpdate: SpendingLimitActions,
    newValue: string,
  ) => void;
  onChangeWhitelistedAddresses: (
    newValue: Array<AddressType> | undefined | AllowAllAddress,
  ) => void;
  onAssetChange: (newValue: TokenBasicInfo | undefined) => void;
  safe: OrganizationSafeCompact | undefined;
  onRemoveRule: (ruleId: string) => void;
  onChangeRuleType: (v: string) => void;
  onAllowlistPolicyChange: (v: AllowlistPolicyChangeType) => void;
  onChangeSwapLimit: (v: SwapLimitRuleType) => void;
}) => {
  if (!isEditing) {
    return <RuleDetailsCard rule={rule} />;
  }

  return (
    <Card active className="flex flex-col gap-xs">
      <div className="flex flex-col items-center gap-xs">
        <SelectInput
          value={rule.type}
          onChange={(v) => onChangeRuleType(v)}
          options={RULES_OPTIONS}
          className="border-none"
        />
        {rule.type === "spending-limit" && safe && (
          <TokensSelect
            value={rule.asset}
            chainId={ChainId.ofIntOrThrow(BigInt(safe.chainId))}
            maxTokens={60}
            onChange={(v) => {
              onAssetChange(v);
            }}
            multiple={false}
          />
        )}
      </div>

      {rule.type === "spending-limit" && (
        <SpendingLimitForm
          rule={rule}
          onChangeWhitelistedAddresses={onChangeWhitelistedAddresses}
          safe={safe}
          onAddSpendingLimit={onAddSpendingLimit}
          onChangeSpendingLimit={onChangeSpendingLimit}
        />
      )}

      {rule.type === "smart-contract" && (
        <SmartContractRule onChange={onAllowlistPolicyChange} value={rule} />
      )}

      {rule.type === "swap-limit" && (
        <SwapLimitForm
          rule={rule}
          safe={safe}
          onChangeRule={onChangeSwapLimit}
        />
      )}

      <Divider className="bg-action-disabled" />
      <div className="flex items-center gap-2xs">
        <Button
          size="sm"
          className="bg-action-danger !ring-error hover:!bg-action-danger-hover"
          LeftIcon={<TrashIcon className="size-4" />}
          onClick={() => onRemoveRule(rule.id)}
        >
          Delete Rule
        </Button>
      </div>
    </Card>
  );
};

//
// #endregion RuleCard }}}
// #region RuleGroupsCard {{{
//

const RuleGroupsCard = ({
  groups,
  onAddRuleGroup,
  onUpdateDelegates,
  onRemoveRuleGroup,
  onRemoveRule,
  onAddRule,
  onAddSpendingLimit,
  onChangeSpendingLimit,
  onChangeWhitelistedAddresses,
  onAssetChange,
  groupsErrors,
  safe,
  onChangeRuleType,
  onAllowlistPolicyChange,
  isEditing,
  onChangeSwapLimit,
}: {
  groups: ReadonlyArray<RuleGroup>;
  isEditing: boolean;
  onAddRuleGroup: () => void;
  onUpdateDelegates: (
    groupId: string,
    val: Array<AddressType> | undefined,
  ) => void;
  onRemoveRuleGroup: (groupId: string) => void;
  onRemoveRule: (groupId: string, ruleId: string) => void;
  onAddRule: (groupId: string) => void;
  onAddSpendingLimit: (groupId: string, ruleId: string) => void;
  onChangeSpendingLimit: (
    groupId: string,
    ruleId: string,
    slId: string,
    keyToUpdate: SpendingLimitActions,
    newValue: string,
  ) => void;
  onChangeWhitelistedAddresses: (
    groupId: string,
    ruleId: string,
    newValue: Array<AddressType> | undefined | AllowAllAddress,
  ) => void;
  onAssetChange: (
    groupId: string,
    ruleId: string,
    newValue: TokenBasicInfo | undefined,
  ) => void;
  groupsErrors: RuleGroupErrorType[];
  safe: OrganizationSafeCompact | undefined;
  onChangeRuleType: (groupId: string, ruleId: string, newValue: string) => void;
  onAllowlistPolicyChange: (
    groupId: string,
    ruleId: string,
    newValue: AllowlistPolicyChangeType,
  ) => void;
  onChangeSwapLimit: (
    groupId: string,
    ruleId: string,
    newValue: SwapLimitRuleType,
  ) => void;
}) => {
  return (
    <Card>
      <p className="mb-2 font-semibold text-headings">Rule Groups</p>
      <Divider className="mb-xs" />
      <div className="flex flex-col gap-xs">
        {groups.map((g) => {
          const hasErrors = groupsErrors.some(
            (e) => e.id === g.id && (e.delegates || e.rules),
          );

          if (!isEditing) {
            return (
              <div key={g.id}>
                {hasErrors && (
                  <p className="mb-3xs text-start text-xs text-warning">
                    This group has missing fields
                  </p>
                )}
                <RuleGroupDetailsCard
                  delegates={
                    g.delegates?.map((d) =>
                      Address.ofStringOrThrow((d as InternalWallet).address),
                    ) ?? []
                  }
                  name={g.name}
                  rules={g.rules}
                  className={twMerge(hasErrors && "border-warning")}
                />
              </div>
            );
          }

          // only show this error if user adds a rule (i.e. tries to move on to next step without selecting any delegate)
          const showDelegatesError =
            g.rules.length > 0 ? g.delegates && g.delegates.length > 0 : true;

          return (
            <Card
              active={isEditing}
              className={twMerge(
                "flex flex-col gap-xs",
                !isEditing && "bg-disabled",
              )}
              key={g.id}
            >
              <Card>
                <p className="text-2xs font-medium text-muted">
                  Rule Group Name
                </p>
                <p className="text-sm text-body">{g.name}</p>
              </Card>
              <Card
                className={twMerge(!showDelegatesError && "border-red-500")}
              >
                <p className="mb-2 font-semibold text-headings">Delegates</p>
                <Divider className="mb-xs" />
                <AdvancedAddressSelect
                  multiple
                  value={g.delegates}
                  // only allow InternalWallet and Safe addresses to be delegates
                  allowedAddressTypes={["InternalWallet", "Safe"]}
                  onChange={(v) => onUpdateDelegates(g.id, v)}
                  filter={(a) => !(a.__typename === "Safe")}
                />
                {!showDelegatesError && (
                  <p className="mt-xs text-xs text-error">
                    You must select at least one delegate
                  </p>
                )}
              </Card>
              <Card>
                <div className="flex items-center justify-between py-2">
                  <p className="mb-2 font-semibold text-headings">Rules</p>

                  <Button
                    variant="outlined"
                    LeftIcon={<PlusIcon className="size-4" />}
                    size="xs"
                    onClick={() => onAddRule(g.id)}
                  >
                    Add Rule
                  </Button>
                </div>
                <Divider className="mb-xs" />
                <div className="flex flex-col gap-xs">
                  {g.rules.map((r) => (
                    <RuleCard
                      rule={r}
                      key={r.id}
                      isEditing={isEditing}
                      onAddSpendingLimit={() => onAddSpendingLimit(g.id, r.id)}
                      onChangeWhitelistedAddresses={(newValue) =>
                        onChangeWhitelistedAddresses(g.id, r.id, newValue)
                      }
                      onAssetChange={(newValue) =>
                        onAssetChange(g.id, r.id, newValue)
                      }
                      onChangeSpendingLimit={(slId, keyToUpdate, newValue) =>
                        onChangeSpendingLimit(
                          g.id,
                          r.id,
                          slId,
                          keyToUpdate,
                          newValue,
                        )
                      }
                      safe={safe}
                      onRemoveRule={() => onRemoveRule(g.id, r.id)}
                      onChangeRuleType={(v) => onChangeRuleType(g.id, r.id, v)}
                      onAllowlistPolicyChange={(v) =>
                        onAllowlistPolicyChange(g.id, r.id, v)
                      }
                      onChangeSwapLimit={(v) =>
                        onChangeSwapLimit(g.id, r.id, v)
                      }
                    />
                  ))}
                </div>
              </Card>
              <Divider className={twMerge(isEditing && "bg-action-disabled")} />
              <div className="flex items-center gap-2xs">
                <Button
                  size="sm"
                  className="bg-action-danger !ring-error hover:!bg-action-danger-hover"
                  LeftIcon={<TrashIcon className="size-4" />}
                  onClick={() => onRemoveRuleGroup(g.id)}
                >
                  Delete Rule Group
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
      {isEditing && (
        <Button
          variant="outlined"
          LeftIcon={<PlusIcon className="size-4" />}
          size="sm"
          className="mt-xs"
          onClick={onAddRuleGroup}
        >
          Add Rule Group
        </Button>
      )}
    </Card>
  );
};

//
// #endregion RuleGroupsCard }}}
// #region ReviewStep {{{
//

export const ReviewStep = ({
  safe,
  ruleGroups,
  nonce,
}: {
  safe: {
    safeAddress: string;
    name: string;
  };
  ruleGroups: ReadonlyArray<RuleGroup>;
  nonce: number | undefined;
}) => {
  return (
    <div className="flex max-h-[50vh] flex-col gap-xs overflow-y-scroll">
      <ReviewTransactionCard
        values={[
          {
            key: "Safe Account",
            value: (
              <UserAddressIdentifier
                address={safe.safeAddress}
                name={safe.name}
                type="safe"
              />
            ),
          },
          {
            key: "Nonce",
            value: `#${nonce}`,
          },
        ]}
      />
      {ruleGroups.length ? (
        ruleGroups.map((ruleGroup, i) => (
          <Card
            variant="outlined"
            className="flex flex-col gap-xs"
            key={ruleGroup.id}
          >
            <div className="flex justify-between">
              <span className="text-sm font-medium text-muted">Rule Group</span>
              <span className="text-sm font-medium text-body">#{i + 1}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-muted">Delegates</span>
              <div className="flex flex-col gap-2xs">
                {ruleGroup.delegates?.map((delegate) => {
                  const del = delegate as InternalWallet;
                  return (
                    <UserAddressIdentifier
                      address={del.address}
                      userName={`${del.contact.firstName} ${del.contact.lastName}`}
                      name={del.name}
                      type="user"
                      key={del.address}
                      showAddress={false}
                    />
                  );
                })}
              </div>
            </div>
            <Divider className="my-2xs" />

            {ruleGroup.rules.map((rule) => (
              <RuleDetailsCard
                rule={rule}
                whitelistedAddressesDisplay="block"
              />
            ))}
          </Card>
        ))
      ) : (
        <Card variant="outlined" className="flex flex-col gap-xs">
          <span className="text-sm font-medium text-body">Reset Policy</span>
        </Card>
      )}
    </div>
  );
};

//
// #endregion ReviewStep }}}
// #region Policy Builder {{{
//

export type RuleGroup = {
  id: string;
  groupId: TransactionHash | undefined;
  name: string;
  delegates: Array<AddressType> | undefined;
  rules: Array<RuleType>;
};

export type SpendingLimitActions =
  | "greaterThan"
  | "ownerApproval"
  | "timePeriod"
  | "delete";

export const PolicyBuilder = ({
  prefillPolicy,
  isEditing,
  openReview,
  setIsDisabled,
  setOpenReview,
}: Readonly<{
  prefillPolicy?: ReadonlyArray<RuleGroup>;
  isEditing?: boolean;
  openReview?: boolean;
  setIsDisabled?: (v: boolean) => void;
  setOpenReview?: (v: boolean) => void;
}>) => {
  const { id: safeId } = useParams();
  const { safe } = useSafeWithPolicies({
    safeId,
  });
  const navigate = useNavigateOrg();
  const { invalidateCustomAbis } = useInvalidateQueries();

  const { address: walletAddress } = useAccount();
  const [openReviewPolicyModal, setOpenReviewPolicyModal] = useState<boolean>(
    Boolean(openReview),
  );
  const { data } = useCustomSmartContractsAbis(safe?.chainId);
  const [createSmartContractAbi] = useCreateCustomAbi();

  useEffect(() => {
    setOpenReviewPolicyModal(Boolean(openReview));
  }, [openReview]);

  const [ruleGroups, setRuleGroups] = useState<ReadonlyArray<RuleGroup>>(
    prefillPolicy ?? [],
  );

  //
  // #region Form Functions {{{
  //

  /** Add a new rule group to the policy */
  const addRuleGroup = useCallback(() => {
    const ruleGroupId = uuidv4();
    setRuleGroups([
      ...ruleGroups,
      {
        delegates: [],
        id: ruleGroupId,
        groupId: undefined,
        name: `#${ruleGroups.length + 1}`,
        rules: [],
      },
    ]);
  }, [ruleGroups]);

  /** Remove rule group from the policy */
  const removeRuleGroup = useCallback(
    (id: string) => {
      const newRuleGroups = ruleGroups.filter((x) => x.id !== id);
      setRuleGroups(newRuleGroups);
    },
    [ruleGroups],
  );

  /** Update the delegates of a rule group */
  const updateDelegates = useCallback(
    (id: string, val: Array<AddressType> | undefined) => {
      const groupToUpdate = ruleGroups.findIndex((x) => x.id === id);
      if (groupToUpdate < 0) return;

      const newRuleGroups = [...ruleGroups];

      newRuleGroups[groupToUpdate]!.delegates = val;

      setRuleGroups(newRuleGroups);
    },
    [ruleGroups],
  );

  /** Add a new rule to a rule group */
  const addRule = useCallback(
    (id: string) => {
      const groupToUpdate = ruleGroups.findIndex((x) => x.id === id);
      if (groupToUpdate < 0) return;

      const newRuleGroups = [...ruleGroups];
      const ruleId = uuidv4();
      const spendingLimitId = uuidv4();
      newRuleGroups[groupToUpdate]!.rules = [
        ...newRuleGroups[groupToUpdate]!.rules,
        {
          conditions: [
            {
              greaterThan: "0",
              ownerApproval: "0",
              timePeriod: TimePeriod.Daily,
              id: spendingLimitId,
            },
          ],
          asset: undefined,
          id: ruleId,
          whitelistedAddresses: [],
          type: "spending-limit",
        },
      ];
      setRuleGroups(newRuleGroups);
    },
    [ruleGroups],
  );

  /** Remove a rule from a rule group */
  const removeRule = useCallback(
    (id: string, ruleId: string) => {
      const groupToUpdate = ruleGroups.findIndex((x) => x.id === id);
      if (groupToUpdate < 0) return;

      const newRuleGroups = [...ruleGroups];
      newRuleGroups[groupToUpdate]!.rules = newRuleGroups[
        groupToUpdate
      ]!.rules.filter((x) => x.id !== ruleId);

      setRuleGroups(newRuleGroups);
    },
    [ruleGroups],
  );

  /** Add a new spending limit to a rule */
  const addSpendingLimit = useCallback(
    (id: string, ruleId: string) => {
      const groupToUpdate = ruleGroups.findIndex((x) => x.id === id);
      if (groupToUpdate < 0) return;
      const newRuleGroups = [...ruleGroups];
      const ruleToUpdate = newRuleGroups[groupToUpdate]!.rules.findIndex(
        (x) => x.id === ruleId,
      );
      if (ruleToUpdate < 0) return;

      const newRule = newRuleGroups[groupToUpdate]!.rules[
        ruleToUpdate
      ] as SpendingLimitRuleType;
      const spendingLimitId = uuidv4();
      newRule!.conditions.push({
        greaterThan: "0",
        ownerApproval: "0",
        timePeriod: TimePeriod.Daily,
        id: spendingLimitId,
      });

      setRuleGroups(newRuleGroups);
    },
    [ruleGroups],
  );

  /** Change a whitelisted address value */
  const changeWhitelistedAddresses = useCallback(
    (
      id: string,
      ruleId: string,
      newValue: Array<AddressType> | undefined | AllowAllAddress,
    ) => {
      const groupToUpdate = ruleGroups.findIndex((x) => x.id === id);
      if (groupToUpdate < 0) return;
      const newRuleGroups = [...ruleGroups];
      const ruleToUpdate = newRuleGroups[groupToUpdate]!.rules.findIndex(
        (x) => x.id === ruleId,
      );
      if (ruleToUpdate < 0) return;
      (newRuleGroups[groupToUpdate]!.rules[
        ruleToUpdate
      ] as SpendingLimitRuleType)!.whitelistedAddresses = newValue;
      setRuleGroups(newRuleGroups);
    },
    [ruleGroups],
  );

  /** Change a spending limit value */
  const changeSpendingLimit = useCallback(
    (
      id: string,
      ruleId: string,
      spendingLimitId: string,
      keyToUpdate: SpendingLimitActions,
      newValue: string,
    ) => {
      const groupToUpdate = ruleGroups.findIndex((x) => x.id === id);
      if (groupToUpdate < 0) return;
      const newRuleGroups = [...ruleGroups];
      const ruleToUpdate = newRuleGroups[groupToUpdate]!.rules.findIndex(
        (x) => x.id === ruleId,
      );
      if (ruleToUpdate < 0) return;
      const newRule = newRuleGroups[groupToUpdate]!.rules[
        ruleToUpdate
      ] as SpendingLimitRuleType;
      const spendingLimitToUpdate = newRule!.conditions.findIndex(
        (x) => x.id === spendingLimitId,
      );
      if (spendingLimitToUpdate < 0) return;
      switch (keyToUpdate) {
        case "delete":
          newRule!.conditions = newRule!.conditions.filter(
            (x) => x.id !== spendingLimitId,
          );
          break;
        case "greaterThan":
        case "ownerApproval":
        case "timePeriod":
          newRule!.conditions[spendingLimitToUpdate] = {
            ...newRule!.conditions[spendingLimitToUpdate]!,
            [keyToUpdate]: newValue,
          };
          break;
      }

      setRuleGroups(newRuleGroups);
    },
    [ruleGroups],
  );

  /** Change the asset value */
  const assetChange = useCallback(
    (id: string, ruleId: string, newValue: TokenBasicInfo | undefined) => {
      const groupToUpdate = ruleGroups.findIndex((x) => x.id === id);
      if (groupToUpdate < 0) return;
      const newRuleGroups = [...ruleGroups];
      const ruleToUpdate = newRuleGroups[groupToUpdate]!.rules.findIndex(
        (x) => x.id === ruleId,
      );
      if (ruleToUpdate < 0) return;
      (newRuleGroups[groupToUpdate]!.rules[
        ruleToUpdate
      ] as SpendingLimitRuleType)!.asset = newValue;
      setRuleGroups(newRuleGroups);
    },
    [ruleGroups],
  );

  /** Change the rule type */
  const changeRuleType = useCallback(
    (id: string, ruleId: string, newValue: string) => {
      const groupToUpdate = ruleGroups.findIndex((x) => x.id === id);
      if (groupToUpdate < 0) return;
      const newRuleGroups = [...ruleGroups];
      const ruleToUpdate = newRuleGroups[groupToUpdate]!.rules.findIndex(
        (x) => x.id === ruleId,
      );
      if (ruleToUpdate < 0) return;
      const rule = newRuleGroups[groupToUpdate]!.rules[ruleToUpdate]!;

      if (newValue === "smart-contract") {
        newRuleGroups[groupToUpdate]!.rules[ruleToUpdate] = {
          type: "smart-contract",
          id: rule.id,
          contract: undefined,
          selectedFunctions: undefined,
          allowAll: false,
        };
      }

      if (newValue === "spending-limit") {
        newRuleGroups[groupToUpdate]!.rules[ruleToUpdate] = {
          type: "spending-limit",
          id: rule.id,
          asset: undefined,
          conditions: [
            {
              greaterThan: "0",
              ownerApproval: "0",
              timePeriod: TimePeriod.Daily,
              id: uuidv4(),
            },
          ],
          whitelistedAddresses: [],
        };
      }

      if (newValue === "swap-limit") {
        newRuleGroups[groupToUpdate]!.rules[ruleToUpdate] = {
          type: "swap-limit",
          conditions: {
            buyLimit: {
              isUnlimited: false,
              value: "0",
            },
            sellLimit: {
              isUnlimited: false,
              value: "0",
            },
          },
          id: rule.id,
          timePeriod: TimePeriod.Daily,
          tradingPair: {
            inputToken: undefined,
            outputToken: undefined,
          },
        };
      }

      setRuleGroups(newRuleGroups);
    },
    [ruleGroups],
  );

  /** Change the smart contract address */
  const onAllowlistPolicyChange = useCallback(
    (groupId: string, ruleId: string, newValue: AllowlistPolicyChangeType) => {
      const groupToUpdate = ruleGroups.findIndex((x) => x.id === groupId);
      if (groupToUpdate < 0) return;
      const newRuleGroups = [...ruleGroups];
      const ruleToUpdate = newRuleGroups[groupToUpdate]!.rules.findIndex(
        (x) => x.id === ruleId,
      );

      if (ruleToUpdate < 0) return;
      (newRuleGroups[groupToUpdate]!.rules[
        ruleToUpdate
      ] as SmartContractRuleType) = {
        id: ruleId,
        type: "smart-contract",
        contract: newValue.contract,
        selectedFunctions: newValue.selectedFunctions,
        allowAll: newValue.allowAll,
      };

      setRuleGroups(newRuleGroups);
    },
    [ruleGroups],
  );

  /** Change the swap limit */
  const changeSwapLimit = useCallback(
    (groupId: string, ruleId: string, newValue: SwapLimitRuleType) => {
      const groupToUpdate = ruleGroups.findIndex((x) => x.id === groupId);
      if (groupToUpdate < 0) return;
      const newRuleGroups = [...ruleGroups];
      const ruleToUpdate = newRuleGroups[groupToUpdate]!.rules.findIndex(
        (x) => x.id === ruleId,
      );

      if (ruleToUpdate < 0) return;
      newRuleGroups[groupToUpdate]!.rules[ruleToUpdate] = newValue;

      setRuleGroups(newRuleGroups);
    },
    [ruleGroups],
  );

  //
  // #endregion Form Functions }}}
  // #region Submit Logic {{{
  //

  const [nonce, setNonce] = useState<number | undefined>(undefined);
  const [policyIsLoading, setPolicyIsLoading] = useState<boolean>(false);

  const [confirmationLoading, setConfirmationLoading] = useState(false);

  const { proposeOwnerTransaction } = useProposeOwnerTransaction();

  const createPolicyUpdateRequest = useCallback(async () => {
    if (!safe || !ruleGroups || nonce === undefined || !walletAddress) return;
    try {
      setPolicyIsLoading(true);
      setConfirmationLoading(true);

      const policyRules: PolicyRules[] = ruleGroups.map((g) => {
        const allowlistPolicies = g.rules.filter(
          (r) => r.type === "smart-contract",
        ) as SmartContractRuleType[];

        const transferControls = g.rules.filter(
          (r) => r.type === "spending-limit",
        ) as SpendingLimitRuleType[];

        const swapPolicies = g.rules.filter(
          (r) => r.type === "swap-limit",
        ) as SwapLimitRuleType[];

        // validate that we are only allowing InternalWallets as delegates
        // note this is just frontend validation, backend doesn't yet enforce this
        const delegates =
          g.delegates
            ?.filter((d) => {
              // shouldnt happen, but just for sanity
              if (d.__typename !== "InternalWallet") {
                toast.warning("Only Internal Wallets are allowed as delegates");
                return false;
              }
              return true;
            })
            .map((d) =>
              Address.ofStringOrThrow((d as InternalWallet).address),
            ) ?? [];

        return {
          allowlistPolicies: allowlistPolicies.map((r) => {
            const functionAccesses = r.selectedFunctions!.map((f) => ({
              sig: getFunctionSelector(r.contract?.abi ?? "", f.name),
              // TODO: add value limit and approvals support
              operation: Operation.Call,
              valueLimit: parseEther("10"),
              approvals: 0n,
            }));

            return {
              target: Address.ofStringOrThrow(
                r.contract?.contractAddress ?? "",
              ),
              policyHash: r.allowAll
                ? ALLOW_ALL_VALUE
                : generateFunctionAccessListHash(functionAccesses),
              functionAccesses,
            };
          }),
          delegates,
          groupId: g.groupId ?? "",
          transferControls: transferControls.map((r) => ({
            // TODO: handle wallet groups
            destinations:
              r.whitelistedAddresses === ALLOW_ALL_ADDRESS
                ? [ALLOW_ALL_ADDRESS]
                : (r.whitelistedAddresses as AddressType[])?.map(
                    getAddressByTypename,
                  ) ?? [],
            tokenAddress: Address.ofStringOrThrow(r.asset!.address),
            spendingLimits: r.conditions.map((l) => ({
              valueLimit: parseUnits(
                l.greaterThan,
                getAssetInformation(safe.chainId, r.asset!.address).decimals,
              ),
              approvals: BigInt(l.ownerApproval),
              timePeriod: l.timePeriod,
            })),
          })),
          swapPolicies: mapSwapPolicyRules(swapPolicies),
        };
      });

      const chainId = ChainId.ofIntOrThrow(BigInt(safe.chainId));
      const safeAddress = Address.ofStringOrThrow(safe.safeAddress);
      const txDiff: PolicyChange[] = await generateOnChainPolicyChangeDiff(
        policyRules,
        safeAddress,
        chainId,
      );

      const policyTx = await createUpdatePolicyTx({
        chainId,
        safeAddress,
        txDiff,
        nonce,
      });

      const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
        chainId,
        safeAddress,
      );
      if (safeSdk === NO_SAFE_AT_ADDRESS) {
        throw new Error("No safe found at address");
      }

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { value, ...txData } = policyTx.safeTx.data;

      const safeTx = await safeSdk.createTransaction({
        transactions: [{ ...txData, value: value.toString() }],
        options: { nonce: policyTx.safeTx.data.nonce },
      });
      const safeSig = await safeSdk.signTypedData(safeTx, "v4");

      const v = await proposeOwnerTransaction({
        variables: {
          input: {
            nonce: policyTx.safeTx.data.nonce,
            safeId: safe.safeId,
            signature: safeSig.data,
            signerAddress: Address.ofStringOrThrow(walletAddress),
            txData: {
              data: policyTx.safeTx.data.data,
              operation: policyTx.safeTx.data.operation,
              to: Address.ofStringOrThrow(policyTx.safeTx.data.to),
              value: BigInt(policyTx.safeTx.data.value),
            },
            txType: OwnerTransactionType.UpdatePolicyTransaction,
          },
        },
      });

      // Let's store the new ABIs in the database
      const newAbis = ruleGroups
        .flatMap((g) => g.rules.filter((r) => r.type === "smart-contract"))
        .filter(
          (r) =>
            !data?.customAbis.some(
              (c) =>
                c.contractAddress ===
                (r as SmartContractRuleType).contract?.contractAddress,
            ),
        );
      for (const abi of newAbis) {
        await createSmartContractAbi({
          variables: {
            input: {
              contractAddress: Address.ofStringOrThrow(
                (abi as SmartContractRuleType).contract?.contractAddress ?? "",
              ),
              abi: (abi as SmartContractRuleType).contract?.abi ?? "",
              name: (abi as SmartContractRuleType).contract?.name ?? "",
              chainId: safe.chainId,
              organizationId: safe.organizationId,
            },
          },
        });
      }

      invalidateCustomAbis();
      setOpenReviewPolicyModal(false);

      if (v.errors) {
        toast.error("There was an error Proposing Owner Transaction");
        return;
      }

      navigate(`/transaction/${v.data?.proposeOwnerTransaction.transactionId}`);
    } catch (error) {
      console.error(error);
      toast.error("There was an error creating the transaction");
    } finally {
      setConfirmationLoading(false);
      setOpenReviewPolicyModal(false);
      setPolicyIsLoading(false);
    }
  }, [
    safe,
    nonce,
    ruleGroups,
    navigate,
    setOpenReviewPolicyModal,
    proposeOwnerTransaction,
    walletAddress,
    createSmartContractAbi,
    invalidateCustomAbis,
    data,
  ]);

  /** Check if there are any groups containing errors */
  const groupsErrors = useMemo(
    () =>
      ruleGroups.map(
        (g): RuleGroupErrorType => ({
          id: g.id,
          delegates: !g.delegates || g.delegates.length === 0,
          rules: !g.rules.length || g.rules.some(isRuleInvalid),
        }),
      ),
    [ruleGroups],
  );

  const hasGroupsErrors = useMemo(
    () => groupsErrors.some((g) => g.delegates || g.rules),
    [groupsErrors],
  );

  const isDisabled = useMemo(
    () => hasGroupsErrors || ruleGroups.length === 0,
    [hasGroupsErrors, ruleGroups],
  );

  useEffect(() => {
    setIsDisabled?.(isDisabled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDisabled]);

  //
  // #endregion Submit Logic }}}
  // #region Render {{{
  //

  return (
    <div>
      <form className="w-full">
        {/* Rule Groups */}
        <RuleGroupsCard
          groups={ruleGroups}
          onAddRuleGroup={addRuleGroup}
          onRemoveRuleGroup={removeRuleGroup}
          onRemoveRule={removeRule}
          onUpdateDelegates={updateDelegates}
          onAddRule={addRule}
          onAddSpendingLimit={addSpendingLimit}
          onChangeSpendingLimit={changeSpendingLimit}
          onChangeWhitelistedAddresses={changeWhitelistedAddresses}
          onAssetChange={assetChange}
          isEditing={!!isEditing}
          groupsErrors={groupsErrors}
          safe={safe}
          onChangeRuleType={changeRuleType}
          onAllowlistPolicyChange={onAllowlistPolicyChange}
          onChangeSwapLimit={changeSwapLimit}
        />

        {safe && (
          <ReviewTransactionModal
            isOpen={openReviewPolicyModal}
            safeId={safeId}
            showNonceStep
            onSubmit={createPolicyUpdateRequest}
            nonce={nonce}
            onChangeNonce={setNonce}
            ReviewStep={
              <ReviewStep safe={safe} ruleGroups={ruleGroups} nonce={nonce} />
            }
            onClose={() => {
              setOpenReviewPolicyModal(false);
              setOpenReview?.(false);
            }}
            isLoading={policyIsLoading || confirmationLoading}
          />
        )}
      </form>
    </div>
  );
};

//
// #endregion Policy Builder }}}
//

const mapSwapPolicyRules = (rules: SwapLimitRuleType[]): SwapPolicy[] => {
  const swapPoliciesByInputToken = new Map<Address, SwapPolicy>();

  const addSwapLimit = ({
    inputToken,
    outputToken,
    value,
    timePeriod,
    isUnlimited,
  }: {
    inputToken: TokenBasicInfo;
    outputToken: TokenBasicInfo;
    timePeriod: TimePeriod;
    value?: string;
    isUnlimited?: boolean;
  }) => {
    const amount = isUnlimited
      ? MaxUint256
      : BigInt(
          new DefiUtils(value ?? "0")
            .toBasicUnits(inputToken.decimals)
            .toFixed(0),
        );

    // Skipping if amount is zero will save gas
    if (amount === 0n) return;

    // Zero address is used to allow swap to any token
    // in swap policy, so we need to convert it to
    // something else.
    const inputTokenAddress = escapeNullAddressToNative(
      Address.ofStringOrThrow(inputToken.address),
    );
    const outputTokenAddress = escapeNullAddressToNative(
      Address.ofStringOrThrow(outputToken.address),
    );

    if (!swapPoliciesByInputToken.has(inputTokenAddress)) {
      swapPoliciesByInputToken.set(inputTokenAddress, {
        inputToken: inputTokenAddress,
        swapLimits: [],
      });
    }

    const swapPolicy = swapPoliciesByInputToken.get(inputTokenAddress)!;

    // Skip if the output token is already in the swap limits
    for (const swapLimit of swapPolicy.swapLimits) {
      if (swapLimit.outputToken === outputTokenAddress) return;
    }

    swapPolicy.swapLimits.push({
      inputTokenAmount: amount,
      outputToken: outputTokenAddress,
      timePeriod,
    });
  };

  for (const rule of rules) {
    if (
      rule.tradingPair.inputToken === undefined ||
      rule.tradingPair.outputToken === undefined
    ) {
      throw new Error("Trading pair is undefined");
    }

    addSwapLimit({
      inputToken: rule.tradingPair.inputToken,
      outputToken: rule.tradingPair.outputToken,
      value: rule.conditions.buyLimit.value,
      timePeriod: rule.timePeriod,
      isUnlimited: rule.conditions.buyLimit.isUnlimited,
    });

    addSwapLimit({
      inputToken: rule.tradingPair.outputToken,
      outputToken: rule.tradingPair.inputToken,
      value: rule.conditions.sellLimit.value,
      timePeriod: rule.timePeriod,
      isUnlimited: rule.conditions.sellLimit.isUnlimited,
    });
  }

  return Array.from(swapPoliciesByInputToken.values());
};

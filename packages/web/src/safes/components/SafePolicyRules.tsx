import {
  OrgWallet,
  useOrganizationWallets,
} from "../../address-book/hooks/useOrganizationWallets.ts";
import { isFunctionAbi } from "../../components/forms/smartContractBuilder.utils.ts";
import { Spinner } from "../../components/ui/Spinner.tsx";
import {
  AllowlistPolicy,
  OwnerTransactionType,
  SmartContractsAbisQuery,
  SwapPolicy,
  TimePeriod,
} from "../../gql/generated/graphql.ts";
import { useNavigateOrg } from "../../organization/index.ts";
import {
  PolicyBuilder,
  ReviewStep,
  RuleGroup,
} from "../../policies/components/PolicyBuilder.tsx";
import {
  SmartContractRuleType,
  SpendingLimitRuleType,
  SwapLimitRuleType,
} from "../../policies/utils.policies.ts";
import { ReviewTransactionModal } from "../../transactions/components/ReviewTransactionModal.tsx";
import { useCustomSmartContractsAbis } from "../../transactions/hooks/useCustomSmartContractsAbis.ts";
import { useProposeOwnerTransaction } from "../../transactions/hooks/useProposeOwnerTransaction.ts";
import { FeedbackModal } from "../../ui/components/FeedbackModal.tsx";
import { Button, Card } from "../../ui/index.ts";
import {
  AddressType,
  createUnknownExternalAddress,
} from "../../utils/addresses.ts";
import { getAssetInformation } from "../../utils/assets.ts";
import {
  OrganizationSafeCompact,
  useOrganizationSafesCompact,
} from "../hooks/useOrganizationSafesCompact.ts";
import { SafeWithBalanceAndPolicies } from "../types.ts";
import { Arrays } from "@fountain/common/src/Arrays.ts";
import { ALLOW_ALL_ADDRESS, UserSafeRoleType } from "@fountain/protocol-sdk";
import {
  ALLOW_ALL_VALUE,
  NO_SAFE_AT_ADDRESS,
  PolicyChange,
  SafeCache,
  createUpdatePolicyTx,
  generateOnChainPolicyChangeDiff,
} from "@fountain/protocol-sdk";
import { DEACTIVATED_VALUE } from "@fountain/protocol-sdk/src/policies";
import { getFunctionSelector } from "@fountain/protocol-sdk/src/policies/allowlist-policy/utils";
import { Address } from "@fountain/protocol-sdk/src/types/Address.ts";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId.ts";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash.ts";
import { PencilIcon, PlusIcon, TrashIcon } from "@heroicons/react/16/solid";
import { Abi } from "abitype/zod";
import DefiUtils from "defi-utils";
import { MaxUint256 } from "ethers";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { useAccount } from "wagmi";

export const PolicyRules = ({
  safe,
  userSafeRoles,
}: Readonly<{
  safe: SafeWithBalanceAndPolicies;
  userSafeRoles: UserSafeRoleType[];
}>) => {
  const { data: abis, loading: isAbisLoading } = useCustomSmartContractsAbis(
    safe.chainId,
  );
  const { wallets: orgWallets, loading: isWalletsLoading } =
    useOrganizationWallets();
  const { safes, loading: isSafesLoading } = useOrganizationSafesCompact();

  if (isAbisLoading || isWalletsLoading || isSafesLoading) {
    return (
      <div className="flex min-h-[300px] w-full flex-col items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <PolicyRulesInner
      safe={safe}
      userSafeRoles={userSafeRoles}
      safes={safes}
      orgWallets={orgWallets}
      abis={abis}
    />
  );
};

const PolicyRulesInner = ({
  safe,
  userSafeRoles,
  safes,
  orgWallets,
  abis,
}: {
  safe: SafeWithBalanceAndPolicies;
  userSafeRoles: UserSafeRoleType[];
  safes: OrganizationSafeCompact[];
  orgWallets: OrgWallet[];
  abis: SmartContractsAbisQuery | undefined;
}) => {
  const [openReviewResetModal, setOpenReviewResetModal] =
    useState<boolean>(false);
  const [editing, setEditing] = useState(false);
  const isOwner = userSafeRoles.includes("owner");

  const [deleteModal, setResetModal] = useState<boolean>(false);
  const [nonce, setNonce] = useState<number | undefined>(undefined);
  const { proposeOwnerTransaction } = useProposeOwnerTransaction();
  const navigate = useNavigateOrg();
  const [isDisabled, setIsDisabled] = useState<boolean>(false);
  const [openReview, setOpenReview] = useState<boolean>(false);
  const { address: walletAddress } = useAccount();
  const existentPolicyMapped = useMemo((): ReadonlyArray<RuleGroup> => {
    if (!safe.policy || !safes || !orgWallets) return [];
    const byGroup = Arrays.groupBy(safe.policy, (x) => x.groupId);
    const response: Array<RuleGroup> = [];

    byGroup.forEach((groupArray) => {
      groupArray.forEach((group, i) => {
        const transferControls = group.transferControls
          .filter((tc) => tc.spendingLimits.length > 0)
          .map((control) => {
            const assetInformation = getAssetInformation(
              safe.chainId,
              control.tokenAddress,
            );
            return {
              type: "spending-limit",
              id: control.tokenAddress,
              conditions: control.spendingLimits.map((limit) => ({
                id: control.tokenAddress,
                greaterThan: new DefiUtils(limit.valueLimit.toString())
                  .toFullDecimals(assetInformation.decimals)
                  .toString(),
                ownerApproval: limit.approvals.toString(),
                timePeriod: limit.timePeriod,
              })),
              whitelistedAddresses: (() => {
                if (control.destinations.includes(ALLOW_ALL_ADDRESS))
                  return ALLOW_ALL_ADDRESS;
                return control.destinations.map((address) => {
                  const wallet = orgWallets?.find(
                    (add) => add.address === address,
                  );
                  if (wallet) return wallet;
                  const safeAddress = safes?.find(
                    (s) => s.safeAddress === address,
                  );
                  if (safeAddress) return safeAddress;
                  return createUnknownExternalAddress(address);
                });
              })(),
              asset: assetInformation,
            };
          }) as SpendingLimitRuleType[];
        const allowlistPolicies = group.allowlistPolicies
          .filter((control) => control.policyHash !== DEACTIVATED_VALUE) // filters out disallowed contracts
          .map((control) => {
            const c = control as AllowlistPolicy;
            const selectedFunctionSelectors = c.functionAccesses.map(
              (f) => f.sig,
            );
            const abi = abis?.customAbis?.find(
              (a) => a.contractAddress === c.target,
            );

            if (!abi) {
              return {
                type: "smart-contract",
                id: c.target,
                contract: undefined,
                selectedFunctions: undefined,
                allowAll: false,
              } satisfies SmartContractRuleType;
            }

            const parsedAbiFunctions = Abi.parse(
              JSON.parse(abi?.abi ?? "[]"),
            ).filter(isFunctionAbi);
            const selectedFunctions = parsedAbiFunctions.filter((f) => {
              const selector = getFunctionSelector(abi?.abi ?? "", f.name);
              return selectedFunctionSelectors.includes(selector);
            });

            return {
              type: "smart-contract",
              id: c.target,
              contract: abi,
              selectedFunctions,
              allowAll: c.policyHash === ALLOW_ALL_VALUE,
            } satisfies SmartContractRuleType;
          });

        const swapPolicies = mapSwapPolicyRules(
          group.swapPolicies,
          ChainId.ofIntOrThrow(BigInt(safe.chainId)),
        );

        const ruleGroup: RuleGroup = {
          id: uuidv4(),
          groupId: TransactionHash.ofStringOrThrow(group.groupId),
          name: `#${i}`,
          delegates: group.delegates
            .map(
              (delegate) => orgWallets?.find((add) => add.address === delegate),
            )
            .filter((delegate) => delegate !== undefined) as AddressType[],
          rules: [...transferControls, ...allowlistPolicies, ...swapPolicies],
        };
        response.push(ruleGroup);
      });
    });

    return response;
  }, [safe, orgWallets, safes, abis]);

  const [policyGroups, setPolicyGroups] = useState<ReadonlyArray<RuleGroup>>(
    editing ? [] : existentPolicyMapped,
  );

  const onAddPolicy = useCallback(() => {
    const id = uuidv4();
    setPolicyGroups([
      {
        delegates: [],
        id,
        groupId: undefined,
        name: "#1",
        rules: [],
      },
    ]);
    setEditing(true);
  }, []);

  const onCancelEditing = useCallback(() => {
    setPolicyGroups(existentPolicyMapped);
    setEditing(false);
  }, [existentPolicyMapped]);

  const onStartEditing = useCallback(() => {
    setEditing(true);
  }, []);

  const onResetPolicy = useCallback(() => {
    setResetModal(false);
    setOpenReviewResetModal(true);
  }, [setResetModal, setOpenReviewResetModal]);

  const createResetPolicyRequest = useCallback(async () => {
    if (!safe || !walletAddress || nonce === undefined) return;
    try {
      const chainId = ChainId.ofIntOrThrow(BigInt(safe.chainId));
      const safeAddress = Address.ofStringOrThrow(safe.safeAddress);
      const txDiff: PolicyChange[] = await generateOnChainPolicyChangeDiff(
        [],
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

      const tx = await proposeOwnerTransaction({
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

      setOpenReviewResetModal(false);

      if (tx.errors) {
        toast.error("There was an error Proposing Owner Transaction");
        return;
      }

      navigate(
        `/transaction/${tx.data?.proposeOwnerTransaction.transactionId}`,
      );
    } catch (error) {
      console.error(error);
      toast.error("There was an error creating the transaction");
    } finally {
      setOpenReviewResetModal(false);
    }
  }, [
    safe,
    walletAddress,
    nonce,
    proposeOwnerTransaction,
    setOpenReviewResetModal,
    navigate,
  ]);

  // when editing, even if safe has no policy, we dont show this so the edit view can be rendered
  if (policyGroups.length === 0 && !editing) {
    return (
      <Card className="p-md">
        <div className="flex h-64 flex-col items-center justify-center gap-lg">
          {isOwner ? (
            <>
              <div className="flex flex-col gap-3xs">
                <p className="text-center text-lg font-semibold text-headings">
                  No Policy Rules Found
                </p>
                <p className="text-center text-sm text-body">
                  Create a new policy rule to manage your safe.
                </p>
              </div>
              <Button
                onClick={onAddPolicy}
                LeftIcon={<PlusIcon className="size-4" />}
              >
                Add Policy
              </Button>
            </>
          ) : (
            <div className="flex flex-col gap-3xs">
              <p className="text-center text-lg font-semibold text-headings">
                No Policy Rules Found
              </p>
              <p className="text-center text-sm text-body">
                To create a new policy rule, you must be the owner of the safe.
              </p>
            </div>
          )}
        </div>
      </Card>
    );
  }

  return (
    <div>
      <Card className="p-md">
        <div className="mb-3 flex items-center justify-between border-b">
          <p className="text-lg font-semibold">Policy Details</p>
          <div className="flex justify-end">
            {isOwner ? (
              editing ? (
                <div className="my-2xs flex items-center gap-xs">
                  <Button
                    size="xs"
                    variant="outlined"
                    onClick={onCancelEditing}
                  >
                    Cancel
                  </Button>
                  {existentPolicyMapped.length > 0 && (
                    <Button
                      size="xs"
                      LeftIcon={<TrashIcon className="size-3.5" />}
                      className="bg-action-danger !ring-error hover:bg-action-danger-hover"
                      onClick={() => setResetModal(true)}
                    >
                      Reset Policy
                    </Button>
                  )}
                  <Button
                    size="xs"
                    disabled={isDisabled}
                    onClick={() => setOpenReview(true)}
                  >
                    Review
                  </Button>
                </div>
              ) : (
                <div className="my-2xs flex items-center gap-xs">
                  <Button
                    size="xs"
                    LeftIcon={<PencilIcon className="size-4" />}
                    variant="outlined"
                    onClick={onStartEditing}
                  >
                    Edit
                  </Button>
                </div>
              )
            ) : null}
          </div>
        </div>
        <PolicyBuilder
          prefillPolicy={policyGroups}
          isEditing={editing}
          setIsDisabled={setIsDisabled}
          openReview={openReview}
          setOpenReview={setOpenReview}
        />
      </Card>
      <FeedbackModal
        isOpen={deleteModal}
        onClose={() => setResetModal(false)}
        description="This change must be approved and executed to take effect."
        title={`Are you sure you want to reset all policy rules for ${safe.name} account?`}
        variant="error"
        loadingText={undefined}
        primaryButton={{
          label: "Reset Policy",
          onClick: onResetPolicy,
        }}
        secondaryButton={{
          label: "Cancel",
          onClick: () => setResetModal(false),
        }}
      />

      {safe && (
        <ReviewTransactionModal
          isOpen={openReviewResetModal}
          safeId={safe.safeId}
          showNonceStep
          onSubmit={createResetPolicyRequest}
          nonce={nonce}
          onChangeNonce={setNonce}
          ReviewStep={<ReviewStep safe={safe} ruleGroups={[]} nonce={nonce} />}
          onClose={() => setOpenReviewResetModal(false)}
          isLoading={false}
        />
      )}
    </div>
  );
};

const mapSwapPolicyRules = (
  swapPolicies: SwapPolicy[],
  chainId: ChainId,
): SwapLimitRuleType[] => {
  const rulesByTradingPair = new Map<string, SwapLimitRuleType>();

  const addRule = ({
    inputToken,
    outputToken,
    value,
    timePeriod,
  }: {
    inputToken: Address;
    outputToken: Address;
    value: bigint;
    timePeriod: TimePeriod;
  }) => {
    const inputTokenInfo = getAssetInformation(chainId, inputToken);
    const outputTokenInfor = getAssetInformation(chainId, outputToken);
    const isUnlimited = value === MaxUint256;
    const amount = isUnlimited
      ? "0"
      : new DefiUtils(value.toString())
          .toFullDecimals(inputTokenInfo.decimals)
          .toString();

    // First check if reversed trading pair already exists.
    // If it does, update only the sell limit value.
    const reversedKey = `${outputToken.toString()}-${inputToken.toString()}`;
    if (rulesByTradingPair.has(reversedKey)) {
      const rule = rulesByTradingPair.get(reversedKey)!;
      rule.conditions.sellLimit.isUnlimited = isUnlimited;
      rule.conditions.sellLimit.value = amount;
      return;
    }

    // If not, add a new rule.
    const key = `${inputToken.toString()}-${outputToken.toString()}`;
    rulesByTradingPair.set(key, {
      type: "swap-limit",
      id: key,
      tradingPair: {
        inputToken: {
          ...inputTokenInfo,
          address: inputToken,
        },
        outputToken: {
          ...outputTokenInfor,
          address: outputToken,
        },
      },
      conditions: {
        buyLimit: {
          value: amount,
          isUnlimited,
        },
        sellLimit: {
          value: "0",
          isUnlimited: false,
        },
      },
      timePeriod,
    });
  };

  for (const policy of swapPolicies) {
    for (const swapLimit of policy.swapLimits) {
      addRule({
        inputToken: policy.inputToken,
        outputToken: swapLimit.outputToken,
        value: swapLimit.inputTokenAmount,
        timePeriod: swapLimit.timePeriod,
      });
    }
  }

  return Array.from(rulesByTradingPair.values());
};

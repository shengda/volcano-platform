import { TokenAmountInput } from "../components/TokenAmountInput";
import { TokenConversionPair } from "../components/TokenConversionPair";
import { InputWithLabel } from "../components/ui/Input";
import { SelectWrapperV2 } from "../components/ui/SelectWrapper";
import { displayDuration } from "../lib/utils";
import { SelectSafeInput } from "../safes/components/SelectSafeInput";
import { useSafeWithBalanceAndPolicies } from "../safes/hooks/useSafeWithBalanceAndPolicies";
import { ReviewTransactionModal } from "../transactions/components/ReviewTransactionModal";
import { Button } from "../ui";
import { PageWrapper } from "../ui/components/PageWrapper";
import { titleCase } from "../utils";
import { DurationEditor } from "./transaction-builder/DurationEditor";
import {
  TransactionBuilderTaskType,
  TransactionBuilderZeroExSwapTask,
} from "./transaction-builder/tasks-editor/tasks.types";
import { getFlattenedTriggersTree } from "./utils";
import { usePrepareAutomationTransaction } from "./utils/prepareAutomationTransaction";
import { compileTxBuilderRequest } from "./utils/taskEncoders";
import { TokenBasicInfo } from "@fountain/protocol-sdk";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { zodResolver } from "@hookform/resolvers/zod";
import BN from "bignumber.js";
import { formatUnits, parseUnits } from "ethers";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useWalletClient } from "wagmi";
import { z } from "zod";

const formSchema = z.object({
  safeId: z.string().optional(),
  sellTokenAddress: z.string().optional(),
  buyTokenAddress: z.string().optional(),
  durationInMs: z.number().optional(),
  executions: z.number().optional(),
  amount: z.object({
    value: z.string(),
    type: z.union([z.literal("sell"), z.literal("buy")]),
    unit: z.union([z.literal("absolute"), z.literal("percentage")]),
  }),
});

type FormValues = z.infer<typeof formSchema>;

export const TwapDca = () => {
  // useStates
  const [reviewing, setReviewing] = useState(false);
  const [nonce, setNonce] = useState<number | undefined>(undefined);

  // Form state
  const { watch, setValue } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      safeId: undefined,
      amount: {
        value: "",
        type: "sell",
        unit: "absolute",
      },
      sellTokenAddress: undefined,
      buyTokenAddress: undefined,
      durationInMs: 5 * 60 * 1000, // 5 minutes
      executions: 5,
    },
  });
  const {
    safeId,
    sellTokenAddress,
    buyTokenAddress,
    amount,
    durationInMs,
    executions,
  } = watch();

  // Hooks
  const { data: walletClient } = useWalletClient();
  const [prepareAutomationTransaction] = usePrepareAutomationTransaction();

  // Queries
  const { safe, loading: isLoadingSafe } = useSafeWithBalanceAndPolicies({
    safeId,
  });

  // Derived state
  const network = safe?.chainId
    ? getNetworkByChainId(safe?.chainId)
    : undefined;
  const allTokens = network?.tokens.tokens ?? [];
  const sellToken = allTokens.find((t) => t.address === sellTokenAddress);
  const buyToken = allTokens.find((t) => t.address === buyTokenAddress);

  const handleSubmit = async () => {
    if (!safe?.chainId) {
      toast.error("No safe selected");
      return;
    }
    if (!nonce) {
      toast.error("No nonce selected");
      return;
    }
    if (!durationInMs || !executions) {
      toast.error("Something went wrong");
      return;
    }
    if (!walletClient?.account.address) {
      toast.error("No wallet connected");
      return;
    }
    let amountToTransactBN = new BN(amount.value);
    if (amount.unit === "percentage") {
      const totalSafeValue = safe?.balances.find(
        (b) => b.asset.contractAddress === sellToken?.address,
      )?.assetBalance;
      if (!totalSafeValue) {
        toast.error("No balance found for sell token");
        return;
      }
      amountToTransactBN = new BN(Number(amount.value) / 100).multipliedBy(
        new BN(totalSafeValue),
      );
    }
    const amountToTransact = amountToTransactBN
      .dividedBy(new BN(executions))
      .toFixed(0);

    const task: TransactionBuilderZeroExSwapTask = {
      id: "random",
      type: TransactionBuilderTaskType.ZeroEx,
      data: {
        pay: {
          asset: sellToken,
          value: amount.type === "sell" ? amountToTransact : undefined,
          unit: "absolute", // hard cast here because we deconvert from percentage to absolute above
        },
        receive: {
          asset: buyToken,
          value: amount.type === "buy" ? amountToTransact : undefined,
          unit: "absolute", // hard cast here because we deconvert from percentage to absolute above
        },
        slippage: "0.5",
      },
    };

    const schedule = {
      type: "automation",
      startTimeInMs: undefined,
      endTimeInMs: undefined,
      maxExecutions: executions,
      intervalInMs: durationInMs / executions,
    } as const;
    const triggersTreeFlatten = getFlattenedTriggersTree({
      schedule,
      triggersTree: undefined,
      chainId: safe?.chainId,
      safeAddress: safe?.safeAddress,
      tasks: [task],
    });

    const { automationRequest } = await compileTxBuilderRequest({
      walletClient,
      safe,
      chainId: safe?.chainId,
      triggersTreeFlatten,
      tasks: [task],
      schedule,
      approvers: [],
      lazyGenTransaction: undefined,
      automationName: "Twap/DCA request",
    });

    if (!automationRequest) {
      toast.error("Something went wrong");
      return;
    }

    await prepareAutomationTransaction({
      nonce,
      chainId: safe?.chainId,
      automationRequest,
      safe: safe,
      signerAddress: Address.ofStringOrThrow(walletClient.account.address),
      newCustomAbis: {},
      automationName: "Twap/DCA request",
      isDryrun: false,
    });
  };

  return (
    <PageWrapper title="Twap/DCA">
      <form
        onSubmit={(e) => {
          e.preventDefault();
        }}
        className="flex w-full flex-col items-center"
      >
        <div className="flex flex-col gap-6 md:w-4/5 lg:w-4/5 xl:w-3/5 2xl:w-1/2">
          <SelectSafeInput
            value={safeId}
            isLoading={isLoadingSafe}
            onChange={(newSafe) => setValue("safeId", newSafe?.safeId)}
          />
          <div
            className={
              "flex w-full flex-col gap-3 rounded-xl border border-information bg-alert-information p-4"
            }
          >
            <TokenConversionPair
              sellToken={sellToken}
              buyToken={buyToken}
              setSellToken={(newToken) => {
                if (!sellToken && !buyToken && newToken) {
                  setValue(
                    "amount.value",
                    parseUnits("1", newToken.decimals).toString(),
                  );
                }
                setValue("sellTokenAddress", newToken?.address);
              }}
              setBuyToken={(newToken) =>
                setValue("buyTokenAddress", newToken?.address)
              }
              safe={safe}
            />
            <div className="flex w-full flex-row items-center justify-center gap-2">
              <SelectWrapperV2
                value={amount.type}
                onChange={(v) => {
                  setValue("amount.value", "0");
                  setValue("amount.type", v);
                }}
                options={["sell", "buy"]}
                SelectRenders={{ sell: <p>Sell</p>, buy: <p>Buy</p> }}
                disabled={!safe || !sellToken || !buyToken}
                className="h-[58px]"
              />

              <TokenAmountInput
                onChange={(e) => setValue("amount.value", e)}
                token={amount.type === "sell" ? sellToken : buyToken}
                valueBox={{ value: amount.value, unit: amount.unit }}
                disabled={!safe || !sellToken || !buyToken}
                enabledUnits={["absolute", "percentage"]}
                onChangeUnit={(e) => {
                  setValue("amount.value", "0");
                  setValue("amount.unit", e);
                }}
                verticalUSDValue={false}
              />
            </div>
            <div className="flex flex-row items-center justify-center gap-2">
              <div className="flex-1">
                <InputWithLabel
                  label=""
                  placeholder="Orders"
                  disabled={!safe || !sellToken || !buyToken}
                  value={executions}
                  onChange={(v) => {
                    const numbered = Number(v.target.value);
                    if (!v.target.value || isNaN(numbered)) {
                      setValue("executions", undefined);
                    } else {
                      setValue("executions", numbered);
                    }
                  }}
                />
              </div>
              <div className="flex-2 flex flex-row items-center gap-2">
                <p className="text-sm">Orders over the course of</p>
                <DurationEditor
                  disabled={!safe}
                  durationInMs={durationInMs}
                  onUpdateDuration={(newDuration) => {
                    setValue("durationInMs", newDuration);
                  }}
                  enabledInputs={["days", "hours", "minutes"]}
                />
              </div>
            </div>
          </div>

          <TwapSummary
            amount={amount}
            sellToken={sellToken}
            buyToken={buyToken}
            executions={executions}
            durationInMs={durationInMs}
          />
          <div className="flex w-full flex-row justify-end">
            <Button
              className="ml-auto"
              disabled={
                !safe ||
                !sellToken ||
                !buyToken ||
                !executions ||
                !durationInMs ||
                !walletClient
              }
              onClick={() => {
                setReviewing(true);
              }}
              type="button"
            >
              Review
            </Button>
          </div>
        </div>
      </form>
      <ReviewTransactionModal
        safeId={safe?.safeId}
        showNonceStep
        ReviewStep={<></>}
        isOpen={reviewing}
        onSubmit={handleSubmit}
        nonce={nonce}
        onChangeNonce={setNonce}
        onClose={() => setReviewing(false)}
      />
    </PageWrapper>
  );
};

const TwapSummary = ({
  amount,
  sellToken,
  buyToken,
  executions,
  durationInMs,
}: {
  amount: FormValues["amount"];
  sellToken: TokenBasicInfo | undefined;
  buyToken: TokenBasicInfo | undefined;
  executions: FormValues["executions"];
  durationInMs: FormValues["durationInMs"];
}) => {
  const isSelling = amount.type === "sell";
  const referenceToken = isSelling ? sellToken : buyToken;
  const amountValue =
    amount.unit === "percentage"
      ? amount.value
      : referenceToken
        ? formatUnits(amount.value, referenceToken.decimals)
        : undefined;
  const amountPostFix = amount.unit === "percentage" ? "% of your" : "";

  const totalText =
    executions && amountValue !== undefined && durationInMs !== undefined
      ? `${titleCase(amount.type)} ${amountValue}${amountPostFix} ${
          referenceToken?.symbol ?? "token"
        } in ${executions} intervals of ${
          Number(amountValue) / executions
        }${amountPostFix} ${
          referenceToken?.symbol ?? "token"
        } ${displayDuration({ durationInMs: durationInMs / executions })}.`
      : "Fill out all fields to see summary.";
  return (
    <div
      className={
        "flex w-full flex-col gap-1 rounded-xl border border-information bg-alert-information p-4"
      }
    >
      <p className="font-bold">Summary</p>
      <p className="text-sm">{totalText}</p>
    </div>
  );
};

import { CustomAbi } from "../../gql/generated/graphql";
import { SafeWithBalanceAndPolicies } from "../../safes/types";
import { CustomAbisSelector } from "../../transactions/components/CustomAbisSelector";
import { useCustomSmartContractsAbis } from "../../transactions/hooks/useCustomSmartContractsAbis";
import { Alert, Divider } from "../../ui";
import { ABITextarea } from "../../ui/components/ABITextArea";
import { AlertVariants } from "../../ui/components/Alert.types";
import { noop } from "../../utils/hooks/helper";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/Select";
import { Spinner } from "../ui/Spinner";
import { SmartContractAssetAmountField } from "./SmartContractAssetAmountField";
import { SmartContractFunctionParameterField } from "./SmartContractFunctionParameterField";
import { isFunctionAbi } from "./smartContractBuilder.utils";
import { isNullish } from "@fountain/common/src/Undefined";
import {
  ALLOW_ALL_VALUE,
  DEACTIVATED_VALUE,
  NATIVE_CURRENCY_ADDRESS,
  Operation,
} from "@fountain/protocol-sdk";
import { UserSafeRoleType } from "@fountain/protocol-sdk";
import { getFunctionSelector } from "@fountain/protocol-sdk/src/policies/allowlist-policy/utils";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { Abi, AbiFunction } from "abitype";
import { Abi as AbiSchema } from "abitype/zod";
import { produce } from "immer";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { decodeFunctionData, encodeFunctionData, isAddress } from "viem";
import { useAccount } from "wagmi";

export type SmartContractCallFormBaseProps = {
  chainId: ChainId | undefined;
  txValue: bigint | undefined;
  operation: Operation;
  disabled?: boolean;
  selectedAbi?: CustomAbi;
  validateBalance?: boolean;
  initialCallData?: `0x${string}`;
  onChangeCallData: (data?: `0x${string}`) => void;
  onChangeTxValue: (value?: bigint) => void;
  onChangeSelectedAbi?: (abi?: CustomAbi) => void;
  onChangeOperation: (operation: Operation) => void;
};

export type SmartContractCallFormProps = SmartContractCallFormBaseProps &
  (
    | {
        isTemplate?: false;
        safe: SafeWithBalanceAndPolicies | undefined;
        userSafeRoles: UserSafeRoleType[];
      }
    | {
        isTemplate: true;
        safe?: undefined;
        userSafeRoles?: undefined;
      }
  );

export const SmartContractCallForm: React.FC<SmartContractCallFormProps> = ({
  safe,
  chainId,
  txValue,
  selectedAbi,
  userSafeRoles,
  initialCallData: initialCallDataValue,
  operation,
  disabled = false,
  validateBalance = false,
  onChangeTxValue,
  onChangeCallData,
  onChangeOperation,
  onChangeSelectedAbi,
  isTemplate,
}) => {
  const isOwner = userSafeRoles?.includes("owner") ?? false;
  const { address: walletAddress } = useAccount();

  // This is a hack to support initial call data.
  // When this value is not undefined, this component
  // should skip useEffects related to selectedAbi.
  const [initialCallData, setInitialCallData] = useState<
    `0x${string}` | undefined
  >(initialCallDataValue);

  const [abiFunctions, setAbiFunctions] = useState<AbiFunction[] | undefined>();
  const [parameterValues, setParameterValues] = useState<unknown[]>([]);

  const [selectedFunctionAbi, setSelectedFunctionAbi] = useState<
    AbiFunction | undefined
  >();

  const isValidAddress = useMemo(
    () => isAddress(selectedAbi?.contractAddress ?? ""),
    [selectedAbi],
  );

  const handleSelectedFunctionAbiChange = useCallback(
    (functionName: string) => {
      const abi = abiFunctions?.find((item) => item.name === functionName);

      if (abi === undefined) {
        throw new Error("Function not found. This is most likely a bug.");
      }

      setSelectedFunctionAbi(abi);
      setParameterValues(abi.inputs.map(() => undefined));
    },
    [abiFunctions],
  );

  const handleParameterChange = useCallback(
    (index: number, value: unknown) => {
      const newParameters = produce(parameterValues, (draft) => {
        draft[index] = value;
      });
      setParameterValues(newParameters);
    },
    [parameterValues],
  );

  const setFunction = useCallback(
    (abiFunction: AbiFunction | undefined) => {
      setSelectedFunctionAbi(abiFunction);
      setParameterValues(abiFunction?.inputs.map(() => undefined) ?? []);
      onChangeTxValue(
        abiFunction?.stateMutability === "payable" ? undefined : 0n,
      );
    },
    [setSelectedFunctionAbi, setParameterValues, onChangeTxValue],
  );

  useEffect(() => {
    if (initialCallData === undefined || selectedAbi === undefined) return;

    // If `initialCallData` is provided, we need to decode it
    // and set the function and parameters accordingly.

    const parsedAbi = AbiSchema.parse(JSON.parse(selectedAbi.abi));
    const functionData = decodeFunctionData({
      abi: parsedAbi,
      data: initialCallData,
    });

    const abiFunctions = getFunctionAbis(parsedAbi);

    const selectedAbiFunction = abiFunctions.find((f) => {
      return f.name === functionData.functionName;
    });

    if (selectedAbiFunction === undefined)
      throw new Error("Function not found");

    const mappedArgs = (functionData.args ?? []).map(mapDecodedFunctionData);

    setAbiFunctions(abiFunctions);
    setSelectedFunctionAbi(selectedAbiFunction);
    setParameterValues(mappedArgs);
    setInitialCallData(undefined);

    // Replace `selectedAbi` with `selectedAbi?.contractAddress`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCallData, selectedAbi?.contractAddress]);

  useEffect(() => {
    if (isValidAddress) return;

    setAbiFunctions(undefined);
    setParameterValues([]);
    onChangeTxValue(0n);
  }, [isValidAddress, onChangeTxValue]);

  useEffect(() => {
    if (initialCallData !== undefined) return;

    try {
      const parsedAbi = AbiSchema.parse(JSON.parse(selectedAbi?.abi ?? ""));
      const abiFunctions = getFunctionAbis(parsedAbi);

      setAbiFunctions(abiFunctions);

      // If there is only one function in the ABI and user is owner, select it
      if (abiFunctions.length === 1 && (isOwner || isTemplate)) {
        setFunction(abiFunctions[0]);
      } else {
        setFunction(undefined);
      }
    } catch (e) {
      setAbiFunctions(undefined);
      setFunction(undefined);
    }

    // Don't run on `initialCallData` change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAbi, setFunction]);

  useEffect(() => {
    if (initialCallData !== undefined) return;

    if (
      selectedFunctionAbi &&
      parameterValues.every((value) => value !== undefined) &&
      parameterValues.length === selectedFunctionAbi?.inputs.length
    ) {
      const encodedData = encodeFunctionData({
        abi: [selectedFunctionAbi],
        functionName: selectedFunctionAbi.name,
        args: parameterValues,
      });
      onChangeCallData(encodedData);
    } else {
      onChangeCallData(undefined);
    }

    // Don't run on `initialCallData` change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parameterValues, onChangeCallData, selectedFunctionAbi]);

  const safeBalance = useMemo(() => {
    if (safe === undefined) return;
    return safe.balances.find(
      (balance) => balance.asset.contractAddress === NATIVE_CURRENCY_ADDRESS,
    );
  }, [safe]);

  const { data: customAbisQuery, loading: isLoadingAbis } =
    useCustomSmartContractsAbis(chainId);

  const isExistentAbi = useMemo(() => {
    if (!selectedAbi) return false;
    return customAbisQuery?.customAbis.some(
      (c) => c.contractAddress === selectedAbi.contractAddress,
    );
  }, [selectedAbi, customAbisQuery]);

  const allowedAbis = useMemo(() => {
    if (isOwner || isTemplate || !safe || !customAbisQuery) return undefined;

    const allowedAbiAddresses = safe.policy
      .flatMap((policy) => policy.allowlistPolicies)
      .flatMap(
        (allowlist) =>
          allowlist.policyHash !== DEACTIVATED_VALUE ? allowlist.target : [], // prevent prohibited contracts from being allowed
      );
    const allowedAbiAddressesSet = new Set(allowedAbiAddresses);

    return new Set(
      customAbisQuery.customAbis
        .filter((abi) => allowedAbiAddressesSet.has(abi.contractAddress))
        .map((abi) => abi.contractAddress),
    );
  }, [customAbisQuery, safe, isOwner, isTemplate]);

  const allowedAbiFunctions = useMemo(() => {
    if (isOwner || isTemplate) return abiFunctions;
    else if (
      abiFunctions === undefined ||
      selectedAbi === undefined ||
      safe === undefined ||
      walletAddress === undefined
    )
      return [];

    const relevantAllowlists = safe.policy
      .filter((policy) =>
        policy.delegates.includes(Address.ofStringOrThrow(walletAddress)),
      )
      .flatMap((policy) =>
        policy.allowlistPolicies.filter(
          (allowlist) => allowlist.target === selectedAbi.contractAddress,
        ),
      );

    const allowAllFunctions = relevantAllowlists.some(
      (allowlist) => allowlist.policyHash === ALLOW_ALL_VALUE,
    );

    if (allowAllFunctions) return abiFunctions;

    const allowedFunctionSignatures = relevantAllowlists.flatMap((allowlist) =>
      allowlist.functionAccesses.flatMap((f) => f.sig),
    );

    return abiFunctions.filter((f) => {
      const selector = getFunctionSelector(selectedAbi.abi, f.name);
      return allowedFunctionSignatures.includes(selector);
    });
  }, [isOwner, abiFunctions, selectedAbi, safe, walletAddress, isTemplate]);

  const filterAbis = useCallback(
    (abi: CustomAbi) => {
      if (allowedAbis === undefined) return true;
      return allowedAbis.has(abi.contractAddress);
    },
    [allowedAbis],
  );

  const isDelegateTryingToCreateSmartContract =
    safe && !isOwner && !isTemplate && selectedAbi?.abi === "";

  const isDelegateSmartContractCallDisabled = safe && allowedAbis?.size === 0;

  return (
    <div className="flex w-full flex-col gap-2">
      {isLoadingAbis ? (
        <div className="flex w-full justify-center">
          <Spinner />
        </div>
      ) : isDelegateSmartContractCallDisabled ? (
        <Alert
          variant={AlertVariants.WARNING}
          onCtaClick={noop}
          onDismiss={noop}
          title="You are not allowed to call any smart contract"
        />
      ) : (
        <>
          <CustomAbisSelector
            value={selectedAbi}
            onChange={onChangeSelectedAbi}
            disabled={disabled || isDelegateSmartContractCallDisabled}
            readonly={!isOwner && !isTemplate}
            filter={filterAbis}
            chainId={chainId}
          />
          {isValidAddress &&
            (isDelegateTryingToCreateSmartContract ? (
              <Alert
                variant={AlertVariants.WARNING}
                onCtaClick={noop}
                onDismiss={noop}
                title="You don't have permission to create a smart contract"
              />
            ) : (
              <>
                <div className="my-1">
                  <Divider className="bor bg-action-disabled" />
                </div>
                <ABITextarea
                  selectedAbi={selectedAbi}
                  handleChangeAbi={(e) => {
                    onChangeSelectedAbi?.({
                      ...selectedAbi!,
                      abi: e.target.value,
                    });
                  }}
                  error={selectedAbi?.abi.trim() !== "" && !abiFunctions}
                  disabled={disabled || isExistentAbi}
                />
              </>
            ))}
          {!!allowedAbiFunctions?.length && (
            <Select
              value={selectedFunctionAbi?.name ?? ""}
              onValueChange={handleSelectedFunctionAbiChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select function" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {allowedAbiFunctions.map((item) => (
                    <SelectItem key={item.name} value={item.name}>
                      <div>
                        <p>{item.name}</p>
                      </div>
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          )}
          {selectedFunctionAbi && (
            <div className="flex flex-col gap-2 text-start">
              {selectedFunctionAbi.inputs.map((input, index) => (
                <SmartContractFunctionParameterField
                  key={input.name}
                  parameter={input}
                  value={parameterValues[index]}
                  onChange={(value) => handleParameterChange(index, value)}
                />
              ))}
              {selectedFunctionAbi.stateMutability === "payable" &&
                safeBalance && (
                  <SmartContractAssetAmountField
                    asset={{
                      address: safeBalance.asset.contractAddress,
                      decimals: safeBalance.asset.decimals,
                      name: safeBalance.asset.name,
                      balance: BigInt(safeBalance.assetBalance),
                      price: safeBalance.asset.priceQuote?.price ?? 0,
                      symbol: safeBalance.asset.symbol,
                    }}
                    amount={txValue}
                    setAmount={onChangeTxValue}
                    validateBalance={validateBalance}
                  />
                )}
              <Select
                value={operation === Operation.Call ? "call" : "delegatecall"}
                onValueChange={(newVal) =>
                  onChangeOperation(
                    newVal === "call" ? Operation.Call : Operation.DelegateCall,
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select operation" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={"call"}>Call</SelectItem>
                  <SelectItem value={"delegatecall"}>Delegate call</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </>
      )}
      <div className="my-1">
        <Divider className="bor bg-action-disabled" />
      </div>
    </div>
  );
};

const getFunctionAbis = (abi: Abi): AbiFunction[] => {
  return abi
    .filter(isFunctionAbi)
    .filter(
      (f) =>
        f.stateMutability === "nonpayable" || f.stateMutability === "payable",
    );
};

// If function data contains tuple, `decodeFunctionData` will return it as a dict,
// but we expect it to be an array. This function will convert it to an array.
const mapDecodedFunctionData = (data: unknown) => {
  if (isNullish(data)) return data;

  if (Array.isArray(data)) {
    return data.map(mapDecodedFunctionData);
  }

  if (typeof data === "object") {
    return Object.values(data!).map(mapDecodedFunctionData);
  }

  return data;
};

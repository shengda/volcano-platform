import { isFunctionAbi } from "../../components/forms/smartContractBuilder.utils";
import { Checkbox } from "../../components/ui/Checkbox";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "../../components/ui/Command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../components/ui/Popover";
import { CustomAbi } from "../../gql/generated/graphql";
import { CustomAbisSelector } from "../../transactions/components/CustomAbisSelector";
import { useCustomSmartContractsAbis } from "../../transactions/hooks/useCustomSmartContractsAbis";
import { Divider } from "../../ui";
import { ABITextarea } from "../../ui/components/ABITextArea";
import { AllowlistPolicyChangeType } from "./PolicyBuilder";
import { Abi } from "abitype/zod";
import { isAddress } from "ethers";
import { ChangeEvent, useCallback, useEffect, useMemo, useState } from "react";
import { AbiFunction } from "viem";

export const SmartContractRule = ({
  onChange,
  value,
}: {
  onChange?: (v: AllowlistPolicyChangeType) => void;
  value?: AllowlistPolicyChangeType;
}) => {
  const { data } = useCustomSmartContractsAbis(value?.contract?.chainId);
  const [abiFunctions, setAbiFunctions] = useState<AbiFunction[] | undefined>();
  const [selectedAbi, setSelectedAbi] = useState<CustomAbi | undefined>(
    value?.contract,
  );
  const [selectedFunctionsAbi, setSelectedFunctionsAbi] = useState<
    AbiFunction[] | undefined
  >(value?.selectedFunctions);

  const [allowAll, setAllowAll] = useState(value?.allowAll ?? false);

  const isValidAddress = useMemo(
    () => isAddress(selectedAbi?.contractAddress ?? ""),
    [selectedAbi],
  );

  useEffect(() => {
    if (isValidAddress) return;

    setAbiFunctions(undefined);
  }, [isValidAddress]);

  useEffect(() => {
    try {
      const parsedAbi = Abi.parse(JSON.parse(selectedAbi?.abi ?? ""));
      const abiFunctions = parsedAbi.filter(isFunctionAbi);

      setAbiFunctions(abiFunctions);
    } catch (e) {
      setAbiFunctions(undefined);
    }
  }, [selectedAbi]);

  const handleCustomAbiChange = (abi: CustomAbi | undefined) => {
    setSelectedAbi(abi);
    onChange?.({ contract: abi, selectedFunctions: [], allowAll: false });
    setSelectedFunctionsAbi(undefined);
  };

  const onSelectFunction = useCallback(
    (abiFunction: string) => {
      const selectedFunction = abiFunctions?.find(
        (m) => m.name === abiFunction,
      );

      if (!selectedFunction) return;

      const isSelected = selectedFunctionsAbi?.some(
        (m) => m.name === selectedFunction.name,
      );
      let newSelectedFunctions: AbiFunction[] | undefined = undefined;
      if (isSelected) {
        newSelectedFunctions = selectedFunctionsAbi?.filter(
          (m) => m.name !== selectedFunction.name,
        );
      } else {
        newSelectedFunctions = [
          ...(selectedFunctionsAbi ?? []),
          selectedFunction,
        ];
      }
      setSelectedFunctionsAbi(newSelectedFunctions);
      onChange?.({
        allowAll,
        contract: selectedAbi,
        selectedFunctions: newSelectedFunctions ?? [],
      });
    },
    [selectedAbi, selectedFunctionsAbi, abiFunctions, onChange, allowAll],
  );

  const isNewContract = useMemo(() => {
    if (!selectedAbi) return true;
    return !data?.customAbis.find(
      (item) => item.contractAddress === selectedAbi.contractAddress,
    );
  }, [data?.customAbis, selectedAbi]);

  const handleChangeAbi = useCallback(
    (v: ChangeEvent<HTMLTextAreaElement>) => {
      if (!selectedAbi) return;
      const newValue = {
        contract: {
          ...selectedAbi,
          abi: v.target.value,
        },
        selectedFunctions: [],
        allowAll,
      };
      onChange?.(newValue);
      setSelectedAbi(newValue.contract);
      setSelectedFunctionsAbi([]);
    },
    [onChange, selectedAbi, allowAll],
  );

  const handleAllowAllChange = useCallback(() => {
    setSelectedFunctionsAbi([]);
    onChange?.({
      contract: selectedAbi,
      selectedFunctions: [],
      allowAll: !allowAll,
    });
    setAllowAll(!allowAll);
  }, [allowAll, onChange, selectedAbi]);

  return (
    <div className="flex w-full flex-col gap-2">
      <CustomAbisSelector
        value={selectedAbi}
        onChange={handleCustomAbiChange}
        readonly={false}
      />

      {isValidAddress && (
        <>
          <div className="my-1">
            <Divider className="bor bg-action-disabled" />
          </div>
          <ABITextarea
            selectedAbi={selectedAbi}
            handleChangeAbi={handleChangeAbi}
            error={selectedAbi?.abi.trim() !== "" && !abiFunctions}
            disabled={!isNewContract}
          />
        </>
      )}
      {abiFunctions && (
        <div className="mt-2 flex w-full flex-col gap-4">
          {!allowAll && (
            <Command shouldFilter={false}>
              <Popover modal={false}>
                <PopoverTrigger asChild disabled>
                  <div className="flex min-h-12 w-full flex-1 items-center gap-2 rounded-md border bg-primary p-2 pr-3">
                    {selectedFunctionsAbi && selectedFunctionsAbi.length > 0 ? (
                      selectedFunctionsAbi.map((abiFunction, i) => (
                        <div
                          key={abiFunction.name}
                          className="flex items-center"
                        >
                          <p className="text-sm font-medium text-body">
                            {abiFunction.name}
                          </p>
                          {i !== selectedFunctionsAbi.length - 1 && (
                            <p className="text-sm font-medium text-body">,</p>
                          )}
                        </div>
                      ))
                    ) : (
                      <span className="pl-1 text-sm font-medium text-body">
                        Select function
                      </span>
                    )}
                  </div>
                </PopoverTrigger>
                <PopoverContent className="z-20 max-h-[348px] w-[--radix-popper-anchor-width] overflow-y-auto p-1">
                  <CommandList>
                    <CommandGroup>
                      {abiFunctions.map((abiFunction) => (
                        <CommandItem
                          withCheckbox
                          key={abiFunction.name}
                          onSelect={onSelectFunction}
                          selected={selectedFunctionsAbi?.some(
                            (m) => m.name === abiFunction.name,
                          )}
                        >
                          <p className="text-sm font-medium text-body">
                            {abiFunction.name}
                          </p>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </PopoverContent>
              </Popover>
            </Command>
          )}
          <div className="mb-1 flex items-center space-x-2">
            <label className="flex items-center text-sm leading-none text-headings">
              <Checkbox
                checked={allowAll}
                onCheckedChange={() => handleAllowAllChange()}
                className="mr-2"
              />
              <span className="cursor-pointer select-none">
                Allow all functions
              </span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
};

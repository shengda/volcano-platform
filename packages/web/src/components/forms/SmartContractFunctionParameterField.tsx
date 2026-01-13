import { InputText } from "../../ui";
import {
  buildTypeDescriptor,
  buildValidator,
  isParseableType,
} from "./smartContractBuilder.utils";
import { isNullish } from "@fountain/common/src/Undefined";
import React, { useEffect, useMemo, useState } from "react";
import { AbiParameter } from "viem";
import { ZodError } from "zod";

type Props = {
  parameter: AbiParameter;
  value: unknown;
  onChange: (value: unknown) => void;
};

export const SmartContractFunctionParameterField: React.FC<Props> = ({
  parameter,
  value,
  onChange,
}) => {
  const [valueInput, setValueInput] = useState<string>(
    isNullish(value)
      ? ""
      : isParseableType(parameter.type)
        ? JSON.stringify(value)
        : String(value),
  );
  const [validationError, setValidationError] = useState<string | undefined>();
  const validator = useMemo(() => buildValidator(parameter), [parameter]);

  const validateAndParseValue = (
    value: string,
  ): [unknown, string | undefined] => {
    // Ignore empty fields for non-string types
    if (value.trim() === "" && parameter.type !== "string") {
      return [undefined, undefined];
    }

    try {
      const parsedJson = isParseableType(parameter.type)
        ? JSON.parse(value)
        : value;
      const parsedValue = validator.parse(parsedJson);
      return [parsedValue, undefined];
    } catch (e: unknown) {
      if (e instanceof ZodError) {
        return [undefined, e.errors[0]?.message];
      }
      return [undefined, "Cannot parse value"];
    }
  };

  const handleChange = (value: string) => {
    setValueInput(value);

    const [parsedValue, validationError] = validateAndParseValue(value);

    if (validationError) {
      onChange(undefined);
      setValidationError(validationError);
    } else {
      onChange(parsedValue);
      setValidationError(undefined);
    }
  };

  useEffect(() => {
    // In case of strings, empty string is a valid value, so we need to update it on mount
    handleChange(valueInput);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fieldName = useMemo(() => {
    return `${parameter.name} (${buildTypeDescriptor(parameter)})`;
  }, [parameter]);

  return (
    <InputText
      showLabel
      value={valueInput}
      onChange={(e) => handleChange(e.target.value)}
      placeholder={fieldName}
      error={!!validationError}
      errorText={validationError}
    />
  );
};

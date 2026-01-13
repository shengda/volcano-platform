import { Arrays } from "@fountain/common/src/Arrays";
import { AbiFunction, Abi as AbiType, AbiParameter } from "abitype";
import { isHexString } from "ethers";
import { isAddress } from "viem";
import { ZodTypeAny, z } from "zod";

export const isFunctionAbi = (item: AbiType[number]): item is AbiFunction => {
  return item.type === "function";
};

const isTupleParameter = (
  param: Readonly<AbiParameter>,
): param is Extract<
  Readonly<AbiParameter>,
  { type: "tuple" | `tuple[${string}]` }
> => {
  return param.type.startsWith("tuple");
};

// Returns true if the type should be parsed from string as JSON.
export const isParseableType = (type: string): boolean => {
  if (type.endsWith("]")) return true; // any type of array
  else if (type.startsWith("tuple")) return true;
  else if (type.startsWith("bool")) return true;
  else if (type.startsWith("uint") || type.startsWith("int")) return true;

  return false;
};

export const buildValidator = (
  parameter: Readonly<AbiParameter>,
): ZodTypeAny => {
  const parameterType = parameter.type;

  if (parameterType.endsWith("]")) {
    return buildArrayValidator(parameter);
  } else if (isTupleParameter(parameter)) {
    return buildTupleValidator(parameter);
  } else if (parameterType === "address") {
    return z.string().refine((value) => isAddress(value), {
      message: "Value must be a valid address",
    });
  } else if (parameterType === "bool") {
    return z.boolean();
  } else if (parameterType === "string") {
    return z.string();
  } else if (parameterType.startsWith("bytes")) {
    return buildBytesValidator(parameterType);
  } else if (
    parameterType.startsWith("int") ||
    parameterType.startsWith("uint")
  ) {
    return buildNumberValidator(parameterType);
  } else if (parameterType === "function") {
    return buildBytesValidator("bytes24");
  }

  throw new Error(`Unsupported parameter type: ${parameterType}`);
};

const buildArrayValidator = (parameter: Readonly<AbiParameter>): ZodTypeAny => {
  if (parameter.type.endsWith("[]"))
    return z.array(
      buildValidator({ ...parameter, type: parameter.type.slice(0, -2) }),
    );

  const arraySizeMatch = parameter.type.match(/\d+/g)?.pop();

  if (arraySizeMatch === undefined) {
    throw new Error(
      "Cannot determine size of array. This is most likely a bug.",
    );
  }

  const typeWithoutSize = parameter.type.slice(0, -(arraySizeMatch.length + 2));

  return z
    .array(buildValidator({ ...parameter, type: typeWithoutSize }))
    .length(parseInt(arraySizeMatch));
};

const buildTupleValidator = (
  parameter: Extract<
    Readonly<AbiParameter>,
    { type: "tuple" | `tuple[${string}]` }
  >,
): ZodTypeAny => {
  const nestedValidators = parameter.components.map(buildValidator);

  if (Arrays.isNonEmpty(nestedValidators)) {
    return z.tuple(nestedValidators);
  }

  throw new Error("Tuple must have at least one component");
};

const buildBytesValidator = (parameterType: string): ZodTypeAny => {
  const baseValidator = z
    .string()
    .refine((value) => value.startsWith("0x"), {
      message: "Value must start with 0x",
    })
    .refine((value) => isHexString(value), {
      message: "Value must be a valid hex string",
    })
    .refine((value) => value.length % 2 === 0, {
      message: "Value must have an even number of characters",
    });

  if (parameterType === "bytes") {
    return baseValidator;
  }

  const length = parseInt(parameterType.slice(5));
  return baseValidator.refine((value) => isHexString(value, length), {
    message: `Value must be ${length} bytes long`,
  });
};

const buildNumberValidator = (parameterType: string): ZodTypeAny => {
  const signed = parameterType.startsWith("int");
  const bits = parseInt(parameterType.slice(3 + (signed ? 0 : 1)) || "256");

  const maxValue = BigInt(2) ** BigInt(bits - (signed ? 1 : 0)) - BigInt(1);
  const minValue = signed ? -(BigInt(2) ** BigInt(bits - 1)) : BigInt(0);

  return z
    .number()
    .or(z.bigint())
    .pipe(z.coerce.bigint().lte(maxValue).gte(minValue));
};

// Returns a string that describes the type of the parameter.
export const buildTypeDescriptor = (
  parameter: Readonly<AbiParameter>,
): string => {
  const parameterType = parameter.type;

  if (isTupleParameter(parameter)) {
    return parameterType.replaceAll(
      "tuple",
      `tuple(${parameter.components.map(buildTypeDescriptor).join(", ")})`,
    );
  }

  return parameterType;
};

import { BytesLike, hexlify, Interface } from "ethers";

const multiCallInterface = new Interface(["function multicall(bytes[] data)"]);

const isOfSelector = (
  data: string,
  functionName: Parameters<typeof multiCallInterface.getFunction>[0],
): boolean => {
  return (
    data.slice(0, 10) === multiCallInterface.getFunction(functionName)?.selector
  );
};

export const decodeMultiCallData = (data: string): string[] => {
  if (!isOfSelector(data, "multicall")) {
    return [data];
  }
  const [decoded] = multiCallInterface.decodeFunctionData("multicall", data);
  return decoded.map((call: BytesLike) => {
    if (typeof call !== "string") return hexlify(call);
    else return call;
  });
};

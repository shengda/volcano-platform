import { RemovePositionData } from "../automations/transaction-builder/tasks-editor/tasks.types";
import { DecodeAutomationArgs } from "./types";
import { useTokensByChainId } from "./useTokensByChainId";
import { getUniswapV2PoolAddress } from "./web3/useUniswapPoolAddress";
import { TokenBasicInfo, TokenInfo } from "@fountain/protocol-sdk";
import {
  GELATO_MODULES,
  TRIGGER_TYPE_TIME,
  decodeTrigger,
} from "@fountain/protocol-sdk/src/automations";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  CurveLiquidityRemover__factory,
  UniswapLiquidityRemover__factory,
} from "@fountain/solidity";
import { LpRemoverSchema } from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/types";
import { useQuery } from "@tanstack/react-query";
import { AbiCoder, isHexString } from "ethers";
import { decodeFunctionData } from "viem";

type FormattedAutomationRequest = {
  offchainFunctionHash: string;
  transactionGenerator: string;
  transactionArgs: string;
  resolverTreeArgs: string;
  moduleData: {
    modules: readonly number[];
    args: readonly `0x${string}`[];
  };
  maxExecutions: bigint;
  deadline: bigint;
  approvers: readonly `0x${string}`[];
  feeToken: `0x${string}`;
};

const abiCoder = AbiCoder.defaultAbiCoder();

export const useDecodeCreateSafeIntentRequest = (
  props: DecodeAutomationArgs,
) => {
  const { chainId, calldata, skip } = props;
  const tokens = useTokensByChainId(props.chainId);

  return useQuery({
    queryKey: [calldata, chainId, skip],
    queryFn: async () => {
      if (skip) {
        return null;
      }
      const result = await decodeRemovePositionData({
        chainId: ChainId.ofIntOrThrow(BigInt(props.chainId)),
        calldata,
        tokens: [...tokens],
      });
      return result;
    },
  });
};

const decodeRemovePositionData = async ({
  chainId,
  calldata,
  tokens,
}: {
  chainId: ChainId;
  calldata: string | undefined;
  tokens: TokenInfo[];
}): Promise<RemovePositionData | undefined> => {
  if (!calldata) return undefined;
  if (!isHexString(calldata)) {
    throw new Error("Expected calldata to be a hex string");
  }
  const curveLiquidityRemoverAbi = CurveLiquidityRemover__factory.abi;
  const uniswapLiquidityRemoverAbi = UniswapLiquidityRemover__factory.abi;
  // TODO: support depeg case
  try {
    // try to decode uniswap
    const decoded = decodeFunctionData({
      abi: uniswapLiquidityRemoverAbi,
      data: calldata,
    });
    if (decoded.functionName === "immediateRemovalAndGetTokenToSell") {
      const [encodedArgs] = decoded.args;
      const [_tokenA, _tokenB, , percentageRemoval]: [
        string,
        string,
        string,
        bigint,
      ] = abiCoder.decode(
        ["tuple(address,address,address,uint16)"],
        encodedArgs,
      )[0];
      const tokenA = Address.ofStringOrThrow(_tokenA);
      const tokenB = Address.ofStringOrThrow(_tokenB);
      const poolAddress = await getUniswapV2PoolAddress({
        chainId: Number(chainId),
        tokenA,
        tokenB,
      });
      return {
        type: "simple" as const,
        protocol: "Uniswap" as const,
        poolAddress: Address.ofStringOrThrow(poolAddress),
        percentageRemoval: Number(percentageRemoval) / 100,
        tokenToLiquidate: undefined,
        tokenToConvertInto: undefined,
        twapSettings: undefined,
      };
    } else if (
      decoded.functionName === "immediateRemovalThenOffchainAutomation"
    ) {
      const [encodedArgs, , formattedAutomationRequest] = decoded.args;
      const [_tokenA, _tokenB, , percentageRemoval]: [
        string,
        string,
        string,
        bigint,
      ] = abiCoder.decode(
        ["tuple(address,address,address,uint16)"],
        encodedArgs,
      )[0];
      const tokenA = Address.ofStringOrThrow(_tokenA);
      const tokenB = Address.ofStringOrThrow(_tokenB);
      const poolAddress = await getUniswapV2PoolAddress({
        chainId: Number(chainId),
        tokenA,
        tokenB,
      });

      const { tokenToLiquidate, tokenToConvertInto, twapSettings } =
        decodeAutomationRequestForIntent({
          automationRequest: formattedAutomationRequest,
          tokens,
        });

      return {
        type: "hack",
        protocol: "Uniswap",
        poolAddress: Address.ofStringOrThrow(poolAddress),
        percentageRemoval: Number(percentageRemoval) / 100,
        tokenToLiquidate,
        tokenToConvertInto,
        twapSettings,
      };
    } else {
      throw new Error("Wrong function name");
    }
  } catch (e) {
    // proceed to next case
  }
  try {
    // try to decode curve
    const decoded = decodeFunctionData({
      abi: curveLiquidityRemoverAbi,
      data: calldata,
    });
    if (decoded.functionName === "immediateRemoval") {
      const [poolAddress, percentageRemoval] = decoded.args;
      return {
        type: "simple",
        protocol: "Curve",
        poolAddress: Address.ofStringOrThrow(poolAddress),
        percentageRemoval: percentageRemoval / 100,
        tokenToLiquidate: undefined,
        tokenToConvertInto: undefined,
        twapSettings: undefined,
      };
    } else if (
      decoded.functionName === "immediateRemovalThenOffchainAutomation"
    ) {
      const [encodedArgs, , formattedAutomationRequest] = decoded.args;
      const [poolAddress, , percentageRemoval]: [string, string, bigint] =
        abiCoder.decode(["tuple(address,address,uint16)"], encodedArgs)[0];

      const { tokenToLiquidate, tokenToConvertInto, twapSettings } =
        decodeAutomationRequestForIntent({
          automationRequest: formattedAutomationRequest,
          tokens,
        });

      return {
        type: "hack",
        protocol: "Curve",
        poolAddress: Address.ofStringOrThrow(poolAddress),
        percentageRemoval: Number(percentageRemoval) / 100,
        tokenToLiquidate,
        tokenToConvertInto,
        twapSettings,
      };
    } else {
      throw new Error("Wrong function name");
    }
  } catch (e) {
    throw new Error("Unable to decode intent request");
  }
};

const decodeAutomationRequestForIntent = ({
  automationRequest,
  tokens,
}: {
  automationRequest: FormattedAutomationRequest;
  tokens: TokenInfo[];
}) => {
  const parsedArgs = LpRemoverSchema.parse(
    JSON.parse(automationRequest.transactionArgs),
  );
  const triggerModuleIndex = automationRequest.moduleData.modules.findIndex(
    (m) => m === GELATO_MODULES.indexOf("Trigger"),
  );
  // no trigger set
  if (triggerModuleIndex === -1) {
    throw new Error("Could not find schedule");
  }
  const triggerModuleArgs =
    automationRequest.moduleData.args[triggerModuleIndex];
  if (!triggerModuleArgs) throw new Error("Invalid trigger module args");

  const schedule = decodeTrigger(triggerModuleArgs);
  if (schedule.type !== TRIGGER_TYPE_TIME) throw new Error("");

  const sellToken = findToken(parsedArgs.swapArgs.apiParams.sellToken, tokens);
  const buyToken = findToken(parsedArgs.swapArgs.apiParams.buyToken, tokens);
  if (!sellToken || !buyToken) {
    throw new Error("could not find token");
  }

  return {
    tokenToLiquidate: sellToken,
    tokenToConvertInto: buyToken,
    twapSettings: {
      executions: Number(automationRequest.maxExecutions),
      intervalInMs: Number(schedule.interval),
    },
  };
};

const findToken = (address: string, tokens: TokenBasicInfo[]) => {
  return tokens.find((token) => token.address === address);
};

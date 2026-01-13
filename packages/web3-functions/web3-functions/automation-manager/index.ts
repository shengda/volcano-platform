import * as Sentry from "@sentry/browser";
import {
  Web3Function,
  Web3FunctionContext,
  Web3FunctionFailContext,
  Web3FunctionResult,
} from "@gelatonetwork/web3-functions-sdk";
import { checkResolverTreeArgs } from "./resolvers";
import { prepCallData } from "./transaction-generators";
import { ethers, AbiCoder, JsonRpcProvider } from "ethers";
import { AUTOMATION_MANAGER_ABI } from "./constants";
import { GelatoSecrets, RegisterGelatoCheckResultArgs } from "./types";

const uploadResultToCloudRun = async ({
  secrets,
  body,
}: {
  secrets: GelatoSecrets;
  body: RegisterGelatoCheckResultArgs;
}) => {
  try {
    const missingFields = [];
    const restApiEndpoint = await secrets?.get("REGISTER_RESULT_REST_ENDPOINT");
    const cloudRunApiKey = await secrets?.get("CLOUD_RUN_API_KEY");
    if (!cloudRunApiKey) missingFields.push("cloudRunApiKey");
    if (!restApiEndpoint) missingFields.push("restApiEndpoint");
    if (missingFields.length) {
      console.error(`Missing fields: ${missingFields.join(", ")}`);
      return;
    }

    await fetch(restApiEndpoint!, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": cloudRunApiKey!,
      },
      body: JSON.stringify(body),
    });
  } catch (e) {
    console.error("Error uploading result to cloud run", e);
  }
};

Web3Function.onFail(async (context: Web3FunctionFailContext) => {
  const { reason, secrets, gelatoArgs, userArgs } = context;
  await uploadResultToCloudRun({
    secrets,
    body: {
      canExec: true, // if we got here it means we can exec
      chainId: gelatoArgs.chainId,
      taskId: gelatoArgs.taskId!,
      safeAddress: userArgs.safe as string,
      automationManagerAddress: userArgs.automationManager as string,
      errorMessage: reason ?? "Unknown error",
    },
  });
});

Web3Function.onRun(async (context: Web3FunctionContext) => {
  const { secrets, gelatoArgs } = context;

  // set up sentry
  const sentryDsn = await secrets.get("SENTRY_DSN");
  if (sentryDsn) {
    Sentry.init({
      dsn: sentryDsn,
      integrations: [
        Sentry.captureConsoleIntegration(),
        // Sentry.replayIntegration(),
      ],
      tracesSampleRate: 1.0, // Adjust sample rate as needed
    });
  } else {
    console.error("Missing SENTRY DSN");
  }

  try {
    const results = await runWeb3FunctionBody(context);
    const { userArgs, secrets, gelatoArgs } = context;
    await uploadResultToCloudRun({
      secrets,
      body: {
        taskId: gelatoArgs.taskId!,
        safeAddress: userArgs.safe as string,
        automationManagerAddress: userArgs.automationManager as string,
        chainId: gelatoArgs.chainId,
        canExec: results.canExec,
        execData: results.canExec ? results.callData : undefined,
      },
    });
    return results;
  } catch (error) {
    await uploadResultToCloudRun({
      secrets,
      body: {
        canExec: false,
        chainId: gelatoArgs.chainId,
        taskId: gelatoArgs.taskId!,
        errorMessage: error instanceof Error ? error.message : String(error),
      },
    });
    if (sentryDsn) {
      console.error(`Caught error in web3-functions - ${gelatoArgs.taskId}`);
      await Sentry.flush(2000);
    }

    throw error;
  }
});

const runWeb3FunctionBody = async (
  context: Web3FunctionContext,
): Promise<Web3FunctionResult> => {
  const { userArgs, secrets, multiChainProvider, gelatoArgs } = context;
  const provider = multiChainProvider.default();

  const automationHash = ethers.keccak256(
    AbiCoder.defaultAbiCoder().encode(
      ["address", "uint256", "string", "string", "string"],
      [
        userArgs.safe as string,
        userArgs.automationNonce as number,
        userArgs.transactionGenerator as string,
        userArgs.transactionArgs as string,
        userArgs.resolverTreeArgs as string,
      ],
    ),
  );

  const automationManager = new ethers.Contract(
    userArgs.automationManager as string,
    AUTOMATION_MANAGER_ABI,
    provider as unknown as JsonRpcProvider,
  );

  const isActive = await automationManager.isActiveAutomation(
    userArgs.safe as string,
    userArgs.automationNonce as number,
  );

  if (!isActive) {
    return {
      canExec: false,
      message: "Automation is paused",
    };
  }

  const automation = await automationManager.automations(
    userArgs.safe as string,
    userArgs.automationNonce as number,
  );

  if (automation.automationHash !== automationHash) {
    return {
      canExec: false,
      message: "Automation does not exist",
    };
  }

  const canExec = await checkResolverTreeArgs(
    userArgs.resolverTreeArgs as string,
    provider,
    secrets,
  );

  if (!canExec) {
    return {
      canExec,
      message: "Trigger conditions not met",
    };
  }

  const callData = await prepCallData({
    transactionGenerator: userArgs.transactionGenerator as string,
    transactionArgs: userArgs.transactionArgs as string,
    taskId: gelatoArgs.taskId,
    safeAddress: userArgs.safe as string,
    automationNonce: userArgs.automationNonce as number,
    automationHash,
    automationManagerAddress: userArgs.automationManager as string,
    provider: provider as unknown as JsonRpcProvider,
    secrets,
    chainId: gelatoArgs.chainId,
  });

  return {
    canExec,
    callData,
  };
};

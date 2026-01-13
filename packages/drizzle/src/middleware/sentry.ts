import * as Sentry from "@sentry/node";
import { nodeProfilingIntegration } from "@sentry/profiling-node";

export const initSentry = (environment: string) => {
  Sentry.init({
    dsn: "https://2caf28482df28e337598974bfc951f33@o4507895925374976.ingest.us.sentry.io/4507895982784512",
    integrations: [
      nodeProfilingIntegration(),
      Sentry.captureConsoleIntegration({ levels: ["error"] }),
    ],
    environment, // Set the desired environment
    // Tracing
    tracesSampleRate: 1.0, //  Capture 100% of the transactions

    // Set sampling rate for profiling - this is relative to tracesSampleRate
    profilesSampleRate: 1.0,
  });
};

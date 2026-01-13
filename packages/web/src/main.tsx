import { App } from "./app/";
import * as Sentry from "@sentry/react";
import "json-bigint-patch";
import React from "react";
import ReactDOM from "react-dom/client";

if (import.meta.env.VITE_ENVIRONMENT === "production") {
  Sentry.init({
    dsn: "https://5b9f27343bf4e996aaccbda8935c016d@o4507895925374976.ingest.us.sentry.io/4507908509335552",
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.captureConsoleIntegration({ levels: ["error"] }),
      // Sentry.replayIntegration(),
    ],
    environment: process.env.NODE_ENV,
    // Tracing
    tracesSampleRate: 1.0, //  Capture 100% of the transactions
    // Set 'tracePropagationTargets' to control for which URLs distributed tracing should be enabled
    tracePropagationTargets: ["localhost", /^https:\/\/fountain\.com/],
    // Session Replay (dont think we use this but leaving in case)
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
  });
}

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

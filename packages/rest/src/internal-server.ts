import { onCheckGelatoUsageReq } from "./gelato-monitoring/gelatoUsage";
import { setProtocolProviders } from "@fountain/drizzle/src/config/setProtocolProviders";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import express from "express";

setProtocolProviders();

const app = express();

// set up a public facing cloudrun with certain endpoints
app.use(express.json());

app.post("/check-gelato-usage", onCheckGelatoUsageReq);

if (require.main === module) {
  app.listen(8080, () => {
    LOG.info("Internal only server is running on port 8080");
  });
}

export default app;

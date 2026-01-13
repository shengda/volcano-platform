import { onRegisterGelatoCheckResultReq } from "./gelato-monitoring/registerGelatoCheckResult";
import { onCheckAlreadyHasSecretsReq } from "./secret-management/alreadyHasSecrets";
import { onUploadSecretsToGelatoReq } from "./secret-management/upload-secrets-to-gelato";
import { onApiOwnerTransactionReq } from "./transactions/apiOwnerTransaction";
import { setProtocolProviders } from "@fountain/drizzle/src/config/setProtocolProviders";
import {
  REGISTER_GELATO_CHECK_RESULT_ENDPOINT,
  UPLOAD_SECRETS_TO_GELATO_ENDPOINT,
} from "@fountain/drizzle/src/transaction/secrets-management/addSecretsToTaskId";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import express from "express";

setProtocolProviders();

const app = express();

// set up a public facing cloudrun with certain endpoints
app.use(express.json());

app.post("/api-owner-transaction", onApiOwnerTransactionReq);
app.post("/check-already-has-secrets", onCheckAlreadyHasSecretsReq);
app.post(`/${UPLOAD_SECRETS_TO_GELATO_ENDPOINT}`, onUploadSecretsToGelatoReq);
app.post(
  `/${REGISTER_GELATO_CHECK_RESULT_ENDPOINT}`,
  onRegisterGelatoCheckResultReq,
);

if (require.main === module) {
  app.listen(8080, () => {
    LOG.info("Server is running on port 8080");
  });
}

export default app;

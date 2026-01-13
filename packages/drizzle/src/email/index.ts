import { config } from "../config";
import { EmailInterface } from "./emailInterface";
import { inMemoryEmailService } from "./inMemoryEmailService";
import { sendGridEmailService } from "./sendGridEmailService";

export const getEmailService = (): EmailInterface => {
  if (config("auth.impersonate.enabled")) {
    return inMemoryEmailService;
  } else {
    return sendGridEmailService;
  }
};

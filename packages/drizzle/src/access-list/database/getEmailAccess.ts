import { drizzle } from "../../database";
import { accessList } from "../../database/schema";
import { Email } from "@fountain/common/src/Email";
import { eq } from "drizzle-orm";

export const getEmailAccess = (email: Email) => {
  return drizzle().query.accessList.findFirst({
    where: eq(accessList.email, email),
  });
};

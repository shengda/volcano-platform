import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { buildUser, generateUserInsert } from "../../user/tests/buildUser";
import { Email } from "@fountain/common/src/Email";
import { accessList } from "@fountain/drizzle/src/access-list/database/schema";
import { setConfig } from "@fountain/drizzle/src/config";
import { getUserByEmail } from "@fountain/drizzle/src/user/database/getUser";

const executor = buildYogaExecutor();

type AccessUser = typeof accessList.$inferInsert;

export const buildAccessList = async (
  userAccess: Partial<AccessUser>,
  accessListEditor?: string,
) => {
  const email = Email.ofStringOrThrow(
    accessListEditor ?? "test@fountainplatform.com",
  );
  const user = (await getUserByEmail(email)) ?? (await buildUser({ email }));

  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const accessUser: AccessUser = {
    ...generateUserInsert(),
    ...userAccess,
  };

  const result = await executor({
    document: grantAccessDoc,
    variables: {
      input: accessUser,
    },
  });
  assertSingleValue(result);

  return result;
};

const grantAccessDoc = graphql(`
  mutation GrantAccess($input: GrantAccessInput!) {
    grantAccess(input: $input) {
      email
      firstName
      lastName
    }
  }
`);

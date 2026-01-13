import { getUserInfo } from "./getUserInfo";
import { Email } from "@fountain/common/src/Email";
import { config } from "@fountain/drizzle/src/config";
import { getUserByEmail } from "@fountain/drizzle/src/user/database/getUser";

export type AuthUser = Awaited<ReturnType<typeof getAuthUser>>;

export async function getAuthUser(accessToken?: string) {
  if (config("auth.impersonate.enabled")) {
    return getImpersonatedUser();
  }

  if (accessToken === undefined) return null;

  const userInfo = await getUserInfo(accessToken);
  const user = await getUserByEmail(userInfo.email);

  return { userInfo, user };
}

export async function getImpersonatedUser() {
  const { faker } = await import("@faker-js/faker");
  const userInfo = {
    email: Email.ofStringOrThrow(
      config("auth.impersonate.email") ?? faker.internet.email(),
    ),
  };
  const user = await getUserByEmail(userInfo.email);

  return { userInfo, user };
}

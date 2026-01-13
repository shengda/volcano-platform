import { Email } from "@fountain/common/src/Email";
import { config } from "@fountain/drizzle/src/config";
import axios from "axios";
import z from "zod";

const UserInfo = z.object({
  email: z.string().email(),
});

type UserInfo = {
  email: Email;
};

// HACK: https://community.auth0.com/t/rate-limits-429-errors/89210
// "Another and probably a bit worse alternative would be to cache the returned data from your /userinfo call, so fewer API calls are performed."
const userInfoCache = new Map<string, UserInfo>();

export async function getUserInfo(accessToken: string) {
  const cachedUserInfo = userInfoCache.get(accessToken);
  if (cachedUserInfo !== undefined) return cachedUserInfo;

  const domain = config("auth.auth0.domain");
  if (domain === undefined) {
    throw new Error("Cannot get User Info without Auth0 Domain.");
  }

  const response = await axios.get(`https://${domain}/userinfo`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const email = Email.ofStringOrThrow(UserInfo.parse(response.data).email);
  userInfoCache.set(accessToken, { email });
  return { email };
}

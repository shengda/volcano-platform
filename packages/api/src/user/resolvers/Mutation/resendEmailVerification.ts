import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { config } from "@fountain/drizzle/src/config";
import axios from "axios";

type AccessTokenData = {
  access_token: string;
  token_type: string;
  expires_time: number;
  scope: string;
};

let accessTokenData: AccessTokenData | null = null;

export const resendEmailVerification: NonNullable<
  MutationResolvers["resendEmailVerification"]
> = async (_parent, { userId }, { authInfo }) => {
  if (!authInfo?.userInfo) throw new Error("Unauthenticated");

  try {
    const auth0Domain = config("auth.auth0.domain");
    const baseUrl = `https://${auth0Domain}`;

    if (!accessTokenData || accessTokenData.expires_time < Date.now()) {
      // Get Management API access token
      const accessTokenValues = {
        method: "POST",
        url: `${baseUrl}/oauth/token`,
        headers: { "content-type": "application/x-www-form-urlencoded" },
        data: {
          client_id: config("auth.auth0.clientId"),
          client_secret: config("auth.auth0.clientSecret"),
          audience: `${baseUrl}/api/v2/`,
          grant_type: "client_credentials",
        },
      };

      const requestTime = Date.now();
      const accessToken = await axios.request<
        Readonly<{
          access_token: string;
          token_type: string;
          expires_in: number;
          scope: string;
        }>
      >(accessTokenValues);

      if (!accessToken.data.access_token)
        throw new Error("Failed to get access token");

      const { access_token, expires_in, scope, token_type } = accessToken.data;
      accessTokenData = {
        access_token,
        token_type,
        expires_time: requestTime + expires_in * 1000,
        scope,
      };
    }

    // Resend email verification
    const requestConfig = {
      method: "post",
      maxBodyLength: Infinity,
      url: `${baseUrl}/api/v2/jobs/verification-email`,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${accessTokenData.access_token}`,
      },
      data: JSON.stringify({
        user_id: userId,
      }),
    };

    const { data } = await axios.request(requestConfig);

    if (!data.id) {
      throw new Error("Failed to resend email verification");
    }

    return true;
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    throw e;
  }
};

import { useAuth } from "../../../auth/index.ts";
import { Spinner } from "../../../components/ui/Spinner.tsx";
import { VerifySlackAuthQuery } from "../../../gql/generated/graphql.ts";
import { Divider } from "../../../ui/index.ts";
import { cardClasses } from "../../../utils/constants.ts";
import { SlackIntegrationButton } from "../SlackIntegrationButton.tsx";
import { gql, useQuery } from "@apollo/client";
import { twMerge } from "tailwind-merge";

const VERIFY_SLACK_AUTH_DOC = gql`
  query VerifySlackAuth($userId: UserId!) {
    verifySlackAuth(userId: $userId)
  }
`;

export const Integrations = () => {
  const SLACK_REDIRECT_URI = import.meta.env["VITE_SLACK_REDIRECT_URI"];
  const SLACK_CLIENT_ID = import.meta.env["VITE_SLACK_CLIENT_ID"];
  const slackAuthUrl = new URL("https://slack.com/oauth/v2/authorize");
  const params = new URLSearchParams({
    scope: "users:read,chat:write,im:write",
    user_scope: "openid",
    redirect_uri: SLACK_REDIRECT_URI,
    client_id: SLACK_CLIENT_ID,
  });
  slackAuthUrl.search = params.toString();

  const { user } = useAuth();

  const { data, loading } = useQuery<VerifySlackAuthQuery>(
    VERIFY_SLACK_AUTH_DOC,
    {
      variables: { userId: user?.id },
      skip: !user,
      pollInterval: 5000,
    },
  );

  const isSlackConnected = data?.verifySlackAuth === "success";

  return (
    <div className={twMerge("flex min-h-105 flex-col space-y-5", cardClasses)}>
      <div className="flex flex-col space-y-3">
        <div className="flex items-center">
          <span className="flex-1 text-lg font-semibold text-headings">
            Integrations
          </span>
        </div>
      </div>
      <Divider variant="horizontal" className="w-full" />
      <div className="flex w-full items-center justify-center">
        <div className="flex items-center justify-center">
          <SlackIntegrationButton slackAuthUrl={slackAuthUrl.toString()} />
          {loading ? (
            <Spinner />
          ) : (
            <p
              className={twMerge(
                "ml-10 font-semibold",
                isSlackConnected && "text-green-700",
              )}
            >
              Status: {isSlackConnected ? "Connected" : "Not connected"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

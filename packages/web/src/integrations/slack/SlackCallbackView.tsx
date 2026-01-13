import { useAccessToken } from "../../auth";
import { InitiateSlackAuthMutation } from "../../gql/generated/graphql";
import { LoadingScreen } from "../../ui";
import { Alert } from "../../ui";
import { AlertVariants } from "../../ui/components/Alert.types";
import { useQueryParams } from "../../utils";
import { useMutation, gql } from "@apollo/client";
import { debounce } from "lodash";
import { useEffect } from "react";

const INITIATE_SLACK_AUTH = gql`
  mutation InitiateSlackAuth($code: String!) {
    initiateSlackAuth(code: $code)
  }
`;

export const SlackCallbackView = () => {
  const query = useQueryParams();
  const code = query.get("code");
  const errorParam = query.get("error");
  // this is needed because if we don't wait for authentication the mutation fails on the backend. useAuth is not sufficient.
  const accessToken = useAccessToken();

  const [
    initiateSlackAuthFunc,
    { loading, data, error: errorMutation, called },
  ] = useMutation<InitiateSlackAuthMutation>(INITIATE_SLACK_AUTH);

  const authStatus = data?.initiateSlackAuth;

  // ensure that the mutation is not called multiple times
  const debounced_initiateSlackAuthFunc = debounce(
    initiateSlackAuthFunc,
    1000,
    { leading: true, trailing: false },
  );

  useEffect(() => {
    if (!code || !accessToken || errorParam || called) {
      return;
    }

    debounced_initiateSlackAuthFunc({
      variables: {
        code,
      },
    });
  }, [code, errorParam, called, debounced_initiateSlackAuthFunc, accessToken]);

  if (loading) {
    return <LoadingScreen />;
  }

  if (errorMutation || errorParam || authStatus === "error") {
    return (
      <div className="flex h-screen flex-col items-center justify-center">
        <div className="flex items-center justify-center">
          <Alert
            variant={AlertVariants.ERROR}
            title="An error occurred"
            desc={
              "An error occurred while connecting to Slack. Please close the tab and try again."
            }
          />
        </div>
      </div>
    );
  }
  if (authStatus === "success") {
    return (
      <div className="flex h-screen flex-col items-center justify-center">
        <div className="flex items-center justify-center">
          <Alert
            variant={AlertVariants.SUCCESS}
            title="Slack connected successfully"
            desc={
              "You have successfully added Fountain Bot to your Slack workspace. You can now close this tab."
            }
          />
        </div>
      </div>
    );
  }
  return null;
};

import { faker } from "@faker-js/faker";
import * as slackWebClientModule from "@fountain/drizzle/src/integrations/slackWebClient";
import sinon from "sinon";

export const stubSlackWebClient = ({
  isOauthCodeValid,
  isAuthTestValid,
}: {
  isOauthCodeValid: boolean;
  isAuthTestValid: boolean;
}) => {
  return sinon.stub(slackWebClientModule, "slackWebClient").get(() => ({
    oauth: {
      v2: {
        access: sinon.stub().callsFake((params) => {
          const teamInfo = JSON.parse(params.code);
          /*
            In the real function, team info is fetched based on the access
            code. For this stub, encode team info directly in the code as JSON.
          */
          if (isOauthCodeValid) {
            return Promise.resolve({
              access_token: faker.string.alphanumeric(10),
              scope: "users:read,chat:write",
              authed_user: {
                id: faker.string.alphanumeric(10),
                access_token: faker.string.alphanumeric(10),
                scope: "openid",
              },
              team: {
                id: teamInfo.id,
                name: teamInfo.name,
              },
            });
          } else {
            return Promise.reject(new Error("Invalid code"));
          }
        }),
      },
    },
    chat: {
      postMessage: sinon.stub().resolves({ ok: true }),
    },
    auth: {
      test: sinon.stub().resolves({ ok: isAuthTestValid }),
    },
    conversations: {
      open: sinon.stub().resolves({ ok: true }),
    },
  }));
};

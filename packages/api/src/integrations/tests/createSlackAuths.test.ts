import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { InitiateSlackAuthTestMutation } from "../../../test/graphql/generated/graphql";
import { setupTestDb } from "../../../test/util/setupTestDb";
import { buildUser } from "../../user/tests/buildUser";
import { stubSlackWebClient } from "./stubSlackWebClient";
import { faker } from "@faker-js/faker";
import { setConfig } from "@fountain/drizzle/src/config";
import { drizzle } from "@fountain/drizzle/src/database";
import { UserId } from "@fountain/drizzle/src/database/schema";
import { getSlackAuthByUserId } from "@fountain/drizzle/src/integrations/database/getSlackAuth";
import {
  slackBots,
  slackUsers,
} from "@fountain/drizzle/src/integrations/database/schema";
import * as slackWebClientModule from "@fountain/drizzle/src/integrations/slackWebClient";
import { StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { eq, getTableColumns } from "drizzle-orm";
import { ExecutionResult } from "graphql";
import sinon from "sinon";
import { describe, it, beforeEach, afterEach, expect } from "vitest";

const executor = buildYogaExecutor();

describe("Slack auth tests", () => {
  let slackWebClientStub: sinon.SinonStubbedInstance<
    typeof slackWebClientModule.slackWebClient
  >;
  let DB!: StartedPostgreSqlContainer;

  beforeEach(async () => {
    DB = await setupTestDb();
  });

  afterEach(async () => {
    await DB.stop();
    slackWebClientStub.restore();
  });

  it("creates a slack auth", async () => {
    slackWebClientStub = stubSlackWebClient({
      isOauthCodeValid: true,
      isAuthTestValid: true,
    });
    const user = await buildUser();

    setConfig("auth.impersonate.enabled", true);
    setConfig("auth.impersonate.email", user.email);

    const teamInfo = generateTeamInfoCodeStruct();

    const res = await executor({
      document: INITIATE_SLACK_AUTH_TEST,
      variables: {
        code: JSON.stringify(teamInfo),
      },
    });

    assertSingleValue(res);
    expect(res.data?.initiateSlackAuth).toBe("success");

    const dbResult = await getAllAuthDBInfo(user.id);

    expect(dbResult).toHaveLength(1);
    const [dbRow] = dbResult;
    expect(dbRow).toMatchObject({
      botSlackId: expect.any(String),
      botToken: expect.any(String),
      slackWorkspaceId: teamInfo.id,
      slackWorkspaceName: teamInfo.name,
      scopes: expect.any(Array),
      userId: user.id,
      slackUserId: expect.any(String),
      userAccessToken: expect.any(String),
    });
  });

  it("fails to create a slack auth with an invalid code", async () => {
    slackWebClientStub = stubSlackWebClient({
      isOauthCodeValid: false,
      isAuthTestValid: true,
    });
    const user = await buildUser();

    setConfig("auth.impersonate.enabled", true);
    setConfig("auth.impersonate.email", user.email);

    const teamInfo = generateTeamInfoCodeStruct();

    const res = await executor({
      document: INITIATE_SLACK_AUTH_TEST,
      variables: {
        code: JSON.stringify(teamInfo),
      },
    });

    assertSingleValue(res);
    expect(res.data?.initiateSlackAuth).toBe("error");

    const dbResult = await getAllAuthDBInfo(user.id);
    expect(dbResult).toHaveLength(0);
  });

  it("creates three slack auths in two different workspaces", async () => {
    slackWebClientStub = stubSlackWebClient({
      isOauthCodeValid: true,
      isAuthTestValid: true,
    });
    const teamInfo1 = generateTeamInfoCodeStruct();
    const teamInfo2 = generateTeamInfoCodeStruct();

    const usersAndTeams = [
      {
        user: await buildUser(),
        teamInfo: teamInfo1,
      },
      {
        user: await buildUser(),
        teamInfo: teamInfo1,
      },
      {
        user: await buildUser(),
        teamInfo: teamInfo2,
      },
    ];

    const authResults: ExecutionResult<InitiateSlackAuthTestMutation>[] = [];
    for (const { user, teamInfo } of usersAndTeams) {
      setConfig("auth.impersonate.enabled", true);
      setConfig("auth.impersonate.email", user.email);

      const result = await executor({
        document: INITIATE_SLACK_AUTH_TEST,
        variables: {
          code: JSON.stringify(teamInfo),
        },
      });
      assertSingleValue(result);
      authResults.push(result);
    }

    // ensure all auths succeeded
    authResults.forEach((res) => {
      assertSingleValue(res);
      expect(res.data?.initiateSlackAuth).toBe("success");
    });

    // ensure there are only two bot tokens
    const botTokens = await drizzle()
      .select({ botToken: slackBots.botToken })
      .from(slackBots);
    expect(botTokens).toHaveLength(2);

    const allAuths = await Promise.all(
      usersAndTeams.map(({ user }) => getSlackAuthByUserId(user.id)),
    );
    // first two users should have the same bot token, but different from the third user
    expect(allAuths[0]?.botToken).toEqual(allAuths[1]?.botToken);
    expect(allAuths[0]?.botToken).not.toEqual(allAuths[2]?.botToken);
  });

  it("does not add another slack auth if one already exists for the user", async () => {
    slackWebClientStub = stubSlackWebClient({
      isOauthCodeValid: true,
      isAuthTestValid: true,
    });
    const user = await buildUser();

    setConfig("auth.impersonate.enabled", true);
    setConfig("auth.impersonate.email", user.email);

    const teamInfo = generateTeamInfoCodeStruct();

    const res1 = await executor({
      document: INITIATE_SLACK_AUTH_TEST,
      variables: {
        code: JSON.stringify(teamInfo),
      },
    });
    const res2 = await executor({
      document: INITIATE_SLACK_AUTH_TEST,
      variables: {
        code: JSON.stringify(teamInfo),
      },
    });

    assertSingleValue(res1);
    assertSingleValue(res2);
    expect(res1.data?.initiateSlackAuth).toBe("success");
    expect(res2.data?.initiateSlackAuth).toBe("success");

    const dbResult = await getAllAuthDBInfo(user.id);
    expect(dbResult).toHaveLength(1);
  });

  it("Updates the bot token when it is invalidated", async () => {
    slackWebClientStub = stubSlackWebClient({
      isOauthCodeValid: true,
      isAuthTestValid: true,
    });
    const teamInfo1 = generateTeamInfoCodeStruct();
    const teamInfo2 = generateTeamInfoCodeStruct();

    const usersAndTeams = [
      {
        user: await buildUser(),
        teamInfo: teamInfo1,
      },
      {
        user: await buildUser(),
        teamInfo: teamInfo1,
      },
      {
        user: await buildUser(),
        teamInfo: teamInfo2,
      },
    ];

    const botTokens: string[] = [];
    for (const { user, teamInfo } of usersAndTeams) {
      setConfig("auth.impersonate.enabled", true);
      setConfig("auth.impersonate.email", user.email);

      const result = await executor({
        document: INITIATE_SLACK_AUTH_TEST,
        variables: {
          code: JSON.stringify(teamInfo),
        },
      });
      assertSingleValue(result);
      const botToken = (await getSlackAuthByUserId(user.id))?.botToken;
      expect(botToken).toBeDefined();
      botTokens.push(botToken!);
    }

    // simulate invalidating the bot token for the first user
    slackWebClientStub.restore();
    slackWebClientStub = stubSlackWebClient({
      isOauthCodeValid: true,
      isAuthTestValid: false,
    });

    setConfig("auth.impersonate.enabled", true);
    setConfig("auth.impersonate.email", usersAndTeams[0]!.user.email);

    const res = await executor({
      document: INITIATE_SLACK_AUTH_TEST,
      variables: {
        code: JSON.stringify(usersAndTeams[0]!.teamInfo),
      },
    });

    assertSingleValue(res);
    expect(res.data?.initiateSlackAuth).toBe("success");

    const botTokenUpdated1 = (
      await getSlackAuthByUserId(usersAndTeams[0]!.user.id)
    )?.botToken;
    expect(botTokenUpdated1).not.toEqual(botTokens[0]);

    // ensure the second user's bot token has also been updated
    const botTokenUpdated2 = (
      await getSlackAuthByUserId(usersAndTeams[1]!.user.id)
    )?.botToken;
    expect(botTokenUpdated2).not.toEqual(botTokens[1]);
    expect(botTokenUpdated1).toEqual(botTokenUpdated2);

    // ensure the third user's bot token has not been updated
    const botTokenUpdated3 = (
      await getSlackAuthByUserId(usersAndTeams[2]!.user.id)
    )?.botToken;
    expect(botTokenUpdated3).toEqual(botTokens[2]);
  });
});

const INITIATE_SLACK_AUTH_TEST = graphql(`
  mutation InitiateSlackAuthTest($code: String!) {
    initiateSlackAuth(code: $code)
  }
`);

async function getAllAuthDBInfo(userId: UserId) {
  return await drizzle()
    .select({ ...getTableColumns(slackUsers), ...getTableColumns(slackBots) })
    .from(slackUsers)
    .where(eq(slackUsers.userId, userId))
    .innerJoin(slackBots, eq(slackUsers.botId, slackBots.id));
}

function generateTeamInfoCodeStruct() {
  return {
    id: faker.string.alphanumeric(10),
    name: faker.company.name(),
  };
}

import { buildUserToOrg } from "../../src/organization/test/buildOrg";
import { buildUser } from "../../src/user/tests/buildUser";
import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import { setupUserAndOrg } from "../util/setupTestAuth";
import { setupTestDb } from "../util/setupTestDb";
import { Email } from "@fountain/common/src/Email";
import { setConfig } from "@fountain/drizzle/src/config";
import { StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { expect } from "chai";

let DB!: StartedPostgreSqlContainer;

const API = buildYogaExecutor();

describe("query users", () => {
  before(async () => (DB = await setupTestDb()));
  after(() => DB.stop());

  it("Errors for an request without authentication ", async () => {
    ////// Arrange
    const { org } = await setupUserAndOrg();
    setConfig("auth.impersonate.email", undefined);

    ////// Act
    const actual = await API({
      document: QUERY_USERS,
      variables: {
        request: {
          organizationId: org.id,
        },
      },
    });
    assertSingleValue(actual);

    ////// Assert
    expect(actual.errors).to.not.be.empty;
  });

  it("Errors for a user which does not have org access", async () => {
    ////// Arrange
    const { org } = await setupUserAndOrg();
    const otherOrg = await setupUserAndOrg();
    setConfig("auth.impersonate.email", otherOrg.user.email);

    ////// Act
    const actual = await API({
      document: QUERY_USERS,
      variables: {
        request: {
          organizationId: org.id,
        },
      },
    });
    assertSingleValue(actual);

    ////// Assert
    expect(actual.errors).to.not.be.empty;
  });

  it("Errors if the `email` list is set to empty", async () => {
    ////// Arrange
    const { org } = await setupUserAndOrg();
    const otherOrg = await setupUserAndOrg();
    setConfig("auth.impersonate.email", otherOrg.user.email);

    ////// Act
    const actual = await API({
      document: QUERY_USERS,
      variables: {
        request: {
          organizationId: org.id,
          email: [],
        },
      },
    });
    assertSingleValue(actual);

    ////// Assert
    expect(actual.errors).to.not.be.empty;
  });

  it("Fetches all users in the org", async () => {
    ////// Arrange
    const { user, org, delegate } = await setupUserAndOrg();
    setConfig("auth.impersonate.email", user.email);

    const allEmails: string[] = [user.email, delegate.email];
    for (let i = 0; i < 10; i++) {
      const user = await buildUser({});
      await buildUserToOrg({
        organizationId: org.id,
        userId: user.id,
        role: "USER",
        userStatus: "ACTIVE",
      });

      allEmails.push(user.email);
    }

    ////// Act
    const response = await API({
      document: QUERY_USERS,
      variables: {
        request: {
          organizationId: org.id,
        },
      },
    });
    assertSingleValue(response);

    ////// Assert
    expect(response.errors ?? []).to.be.empty;

    const actual = (response.data?.users.users ?? [])
      .map((x) => x.email)
      .toSorted();

    const expected = allEmails.toSorted();

    expect(actual).to.deep.equal(expected);
  });

  it("Filters users by email address", async () => {
    ////// Arrange
    const { user, org, delegate } = await setupUserAndOrg();
    setConfig("auth.impersonate.email", user.email);

    const sampledEmails: Email[] = [];
    if (Math.random() < 0.5) {
      sampledEmails.push(user.email);
    }
    if (Math.random() < 0.5) {
      sampledEmails.push(delegate.email);
    }

    for (let i = 0; i < 20; i++) {
      const user = await buildUser({});
      await buildUserToOrg({
        organizationId: org.id,
        userId: user.id,
        role: "USER",
        userStatus: "ACTIVE",
      });

      if (Math.random() < 0.5) {
        sampledEmails.push(user.email);
      }
    }

    // In the unlikely event (1 out of 2^22 odds) that this
    // list is empty, let's just pass the test. Otherwise we'll
    // pass an empty list in the request, and it'll fail.
    if (sampledEmails.length === 0) return;

    ////// Act
    const response = await API({
      document: QUERY_USERS,
      variables: {
        request: {
          organizationId: org.id,
          email: sampledEmails,
        },
      },
    });
    assertSingleValue(response);

    ////// Assert
    expect(response.errors ?? []).to.be.empty;

    const actual = (response.data?.users.users ?? [])
      .map((x) => x.email)
      .toSorted();

    const expected = sampledEmails.toSorted();

    expect(actual).to.deep.equal(expected);
  });

  it("Succeeds, but does not return, a user when querying for an unregistered email", async () => {
    ////// Arrange
    const { user, org } = await setupUserAndOrg();
    setConfig("auth.impersonate.email", user.email);

    ////// Act
    const response = await API({
      document: QUERY_USERS,
      variables: {
        request: {
          organizationId: org.id,
          email: [Email.ofStringOrThrow("trent@fountainplatform.com")],
        },
      },
    });
    assertSingleValue(response);

    ////// Assert
    expect(response.errors ?? []).to.be.empty;
    expect(response.data?.users.users ?? []).to.be.empty;
  });
});

const QUERY_USERS = graphql(`
  query queryUsersQuery($request: QueryUsersRequest!) {
    users(request: $request) {
      users {
        id
        email
      }
    }
  }
`);

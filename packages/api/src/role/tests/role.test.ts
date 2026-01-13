import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { buildOrg, buildUserToOrg } from "../../organization/test/buildOrg";
import { buildUser } from "../../user/tests/buildUser";
import { setConfig } from "@fountain/drizzle/src/config";
import {
  adminPermissions,
  managerPermissions,
  userPermissions,
} from "@fountain/drizzle/src/role/controllers/permissions";
import { expect, it } from "vitest";

const executor = buildYogaExecutor();

it("returns list of roles and permissions for logged in user", async () => {
  const user = await buildUser();
  const org0 = await buildOrg();
  const org1 = await buildOrg();
  const org2 = await buildOrg();
  await buildUserToOrg({
    userId: user.id,
    organizationId: org0.id,
    role: "ADMIN",
    userStatus: "ACTIVE",
  });
  await buildUserToOrg({
    userId: user.id,
    organizationId: org1.id,
    role: "MANAGER",
    userStatus: "ACTIVE",
  });
  await buildUserToOrg({
    userId: user.id,
    organizationId: org2.id,
    role: "USER",
    userStatus: "ACTIVE",
  });
  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const document = graphql(`
    query UserOrgRoles {
      userOrganizations {
        id
        members {
          user {
            email
            firstName
          }
          role {
            name
            permissions {
              description
              permission
              adminApprovalRequired
            }
          }
        }
      }
    }
  `);

  const result = await executor({
    document,
  });
  assertSingleValue(result);
  expect(result.data?.userOrganizations).toBeDefined();
  expect(result.data?.userOrganizations.at(0)?.id).toEqual(org0.id);
  expect(
    result.data?.userOrganizations.at(0)?.members?.at(0)?.role.name,
  ).toEqual("ADMIN");
  expect(
    result.data?.userOrganizations.at(0)?.members?.at(0)?.role.permissions,
  ).toEqual(adminPermissions);
  expect(result.data?.userOrganizations.at(1)?.id).toEqual(org1.id);
  expect(
    result.data?.userOrganizations.at(1)?.members?.at(0)?.role.name,
  ).toEqual("MANAGER");
  expect(
    result.data?.userOrganizations.at(1)?.members?.at(0)?.role.permissions,
  ).toEqual(managerPermissions);
  expect(result.data?.userOrganizations.at(2)?.id).toEqual(org2.id);
  expect(
    result.data?.userOrganizations.at(2)?.members?.at(0)?.role.name,
  ).toEqual("USER");
  expect(
    result.data?.userOrganizations.at(2)?.members?.at(0)?.role.permissions,
  ).toEqual(userPermissions);
});

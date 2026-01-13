import {
  InviteUserInput,
  RoleType,
} from "../../../test/graphql/generated/graphql";
import { faker } from "@faker-js/faker";
import { Email } from "@fountain/common/src/Email";

export function generateInviteUserInput(role: RoleType): InviteUserInput {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: Email.ofStringOrThrow(faker.internet.email()),
    role: role,
  };
}

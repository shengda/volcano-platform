import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { CreateContactInput } from "../../../test/graphql/generated/graphql";
import { faker } from "@faker-js/faker";
import { Email } from "@fountain/common/src/Email";

export function generateIndividualContactInfo() {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: Email.ofStringOrThrow(faker.internet.email()),
  };
}

export function generateOrganizationContactInfo() {
  const individualContactInput = generateIndividualContactInfo();
  return {
    orgName: faker.company.name(),
    orgAddress: faker.location.streetAddress(),
    contactPersonFirstName: individualContactInput.firstName,
    contactPersonLastName: individualContactInput.lastName,
    contactPersonEmail: individualContactInput.email,
  };
}

const API = buildYogaExecutor();

export async function buildContact(input: CreateContactInput) {
  const contactResult = await API({
    document: CREATE_CONTACT_DOC,
    variables: {
      input,
    },
  });
  assertSingleValue(contactResult);

  return contactResult;
}

const CREATE_CONTACT_DOC = graphql(`
  mutation createContact($input: CreateContactInput!) {
    createContact(input: $input) {
      __typename
      contactId
      email
      firstName
      lastName
      orgName
      orgAddress
      createdAt

      ... on InternalContact {
        user {
          id
          email
        }
      }
    }
  }
`);

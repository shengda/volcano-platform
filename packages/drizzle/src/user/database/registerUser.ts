import { drizzle } from "../../database";
import {
  contacts,
  InvitationId,
  invitations,
  users,
  usersToOrganizations,
} from "../../database/schema";
import { getUserByEmail } from "./getUser";
import { updateUserName } from "./updateUser";

type User = typeof users.$inferInsert;
type UsersToOrganizations = typeof usersToOrganizations.$inferInsert;
type Invitation = typeof invitations.$inferSelect;

interface InviteAcceptInput {
  id: InvitationId;
  firstName?: string | null;
  lastName?: string | null;
}

export async function registerUser(newUser: User) {
  const [user] = await drizzle()
    .insert(users)
    .values({
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      email: newUser.email,
    })
    .returning();

  if (!user) {
    throw new Error("User not created");
  }

  return user;
}

const getOrRegisterUserWithName = async (
  input: InviteAcceptInput,
  invitation: Invitation,
) => {
  const user = await getUserByEmail(invitation.email);
  if (user) {
    return updateUserName({
      id: user.id,
      firstName: input.firstName || user.firstName,
      lastName: input.lastName || user.lastName,
    });
  } else {
    const newUser: User = {
      firstName: input.firstName || invitation.firstName,
      lastName: input.lastName || invitation.lastName,
      email: invitation.email,
    };
    return registerUser(newUser);
  }
};

// When user accepts invite, do these in a single transaction:
// 1. Check if user exists, otherwise register
// 2. Add user to organization
// 3. Add contact for user
export async function registerUserToOrganization({
  input,
  invitation,
  userToOrganization,
}: {
  input: InviteAcceptInput;
  invitation: Invitation;
  userToOrganization: Omit<UsersToOrganizations, "userId">;
}) {
  const user = await drizzle().transaction(async (tx) => {
    const registeredUser = await getOrRegisterUserWithName(input, invitation);
    const relation = await tx
      .insert(usersToOrganizations)
      .values({ ...userToOrganization, userId: registeredUser.id })
      .onConflictDoNothing()
      .returning();

    if (!relation) {
      throw new Error("User to organization not created");
    }

    const contact = await tx.insert(contacts).values({
      type: "INTERNAL",
      entity: "INDIVIDUAL",
      email: registeredUser.email,
      firstName: registeredUser.firstName,
      lastName: registeredUser.lastName,
      organizationId: userToOrganization.organizationId,
      userId: registeredUser.id,
      createdBy: registeredUser.id,
    });

    if (!contact) {
      throw new Error("Contact not created");
    }

    return registeredUser;
  });

  return user;
}

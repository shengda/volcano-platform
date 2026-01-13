import { Email } from "@fountain/common/src/Email";
import { setConfig } from "@fountain/drizzle/src/config";
import { sendOrgInvitationEmail } from "@fountain/drizzle/src/invitation/email";
import { it } from "vitest";

/* We already test that our business logic indeed sends an email inside createInvitation.test.ts. This is more so a 
manual test that you can always run to check that you receive the actual email
*/
it("should send a create invite email via send grid", async () => {
  const enabled = false;
  if (!enabled) return;
  setConfig("auth.impersonate.enabled", false);

  await sendOrgInvitationEmail({
    organizationName: "Fountain Org",
    toEmail: Email.ofStringOrThrow("vik@fountainplatform.com"),
    id: "123",
    invitedBy: {
      email: Email.ofStringOrThrow("francisco@fountainplatform.com"),
      name: "Francisco",
    },
  });
});

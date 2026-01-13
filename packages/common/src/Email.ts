import { Branded, brand } from "./Brand";

/**
 * The format of an email address is local-part@domain, where the
 * local part may be up to 64 octets long and the domain may have a maximum of 255 octets.
 */
export type Email = Branded<typeof EMAIL_BRAND, string>;
const EMAIL_BRAND: unique symbol = Symbol("Email");

/*
 * Regular expression for validating email addresses.
 * Thanks to: https://github.com/manishsaraan/email-validator/blob/master/index.js#L3
 */
const tester =
  // eslint-disable-next-line
  /^[-!#$%&'*+\/0-9=?A-Z^_a-z`{|}~](\.?[-!#$%&'*+\/0-9=?A-Z^_a-z`{|}~])*@[a-zA-Z0-9](-*\.?[a-zA-Z0-9])*\.[a-zA-Z](-?[a-zA-Z0-9])+$/;

/** Static utilities for the {@link Email} type. */
export const Email = {
  ofString,
  ofStringOrThrow,
} as const;

function ofString(s: string): Email | undefined {
  if (!s.length) return undefined;

  const emailParts = s.split("@");
  if (emailParts.length !== 2) return undefined;

  const [account, domain] = emailParts;
  if (!account || account.length > 64) return undefined;
  if (!domain || domain.length > 255) return undefined;

  const domainParts = domain.split(".");
  if (domainParts.some((part) => part.length > 63)) return undefined;

  if (!tester.test(s)) return undefined;

  return brand(EMAIL_BRAND, s);
}

function ofStringOrThrow(s: string): Email {
  const email = ofString(s);
  if (email === undefined) {
    throw new Error(`Invalid email: ${s}`);
  }
  return email;
}

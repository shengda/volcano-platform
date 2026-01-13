import { Email } from "./Email";
import fc from "fast-check";
import { describe, it, expect } from "vitest";

describe("Email", () => {
  it("Returns undefined for invalid inputs", () => {
    fc.assert(
      fc.property(fc.string(), (invalidString: string) => {
        expect(Email.ofString(invalidString)).toBeUndefined();
      }),
    );

    commonInvalidEmails.forEach((invalidEmail) => {
      expect(Email.ofString(invalidEmail)).toBeUndefined();
    });
  });

  it("Returns a parsed email for valid inputs", () => {
    return fc.assert(
      fc.property(fc.emailAddress(), (validEmail) => {
        expect(Email.ofString(validEmail)).not.toBeUndefined();
      }),
    );
  });
});

const commonInvalidEmails = [
  "@missing-local.org",
  "! #$%`|@invalid-characters-in-local.org",
  "(),:;`|@more-invalid-characters-in-local.org",
  "<>@[]\\`|@even-more-invalid-characters-in-local.org",
  ".local-starts-with-dot@sld.com",
  "local-ends-with-dot.@sld.com",
  "two..consecutive-dots@sld.com",
  'partially."quoted"@sld.com',
  "the-local-part-is-invalid-if-it-is-longer-than-sixty-four-characters@sld.net",
  "missing-sld@.com",
  "sld-starts-with-dashsh@-sld.com",
  "sld-ends-with-dash@sld-.com",
  'invalid-characters-in-sld@! "#$%(),/;<>_[]`|.org',
  "missing-dot-before-tld@com",
  "missing-tld@sld.",
  "invalid",
  "the-total-length@of-an-entire-address.cannot-be-longer-than-two-hundred-and-fifty-six-characters.and-this-address-is-257-characters-exactly.so-it-should-be-invalid.and-im-going-to-add-some-more-words-here.to-increase-the-length-blah-blah-blah-blah-blah-.org",
  "the-character-limit@for-each-part.of-the-domain.is-sixty-three-characters.this-is-exactly-sixty-four-characters-so-it-is-invalid-blah-blah.com",
  "missing-at-sign.net",
  "unbracketed-IP@127.0.0.1",
  "invalid-ip@127.0.0.1.26",
  "another-invalid-ip@127.0.0.256",
  "IP-and-port@127.0.0.1:25",
  "trailing-dots@test.de.",
  "dot-on-dot-in-domainname@te..st.de",
  "dot-first-in-domain@.test.de",
  "mg@ns.i",
  ".dot-start-and-end.@sil.com",
  "double@a@com",
  "",
  "tr119037jskc_ihndkdoz@d.aakctgajathzffcsuqyjhgjuxnuulgnhxtnbquwtgxljfayeestsjdbalthtddy.lgtmsdhywswlameglunsaplsblljavswxrltovagexhtttodqedmicsekvpmpuu.pgjvdmvzyltpixvalfbktnnpjyjqswbfvtpbfsngqtmhgamhrbqqvyvlhqigggv.nxqglspfbwdhtfpibcrccvctmoxuxwlunghhwacjtrclgirrgppvshxvrzkoifl",
];

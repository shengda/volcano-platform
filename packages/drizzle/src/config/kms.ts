/* eslint-disable @typescript-eslint/no-explicit-any */
import { config } from ".";
import { memoize } from "../helpers/memoize";
import { KeyManagementServiceClient } from "@google-cloud/kms";
import crypto from "crypto";

// import crc32c from "fast-crc32c";

const kmsClient = new KeyManagementServiceClient();

const versionName = kmsClient.cryptoKeyVersionPath(
  config("kms.projectId"),
  config("kms.locationId"),
  config("kms.keyRingId"),
  config("kms.keyId"),
  config("kms.versionId"),
);

const { f: getPublicKey } = memoize(
  async function (name: string = versionName) {
    const [publicKey] = await kmsClient.getPublicKey({
      name,
    });
    return publicKey;
  },
  { timeoutMs: 60_000 },
);

function sortObjectKeysAlphabetically(obj: { [key: string]: any }): {
  [key: string]: any;
} {
  return Object.keys(obj)
    .sort()
    .reduce((sortedObj: { [key: string]: any }, key: string) => {
      sortedObj[key] = obj[key];
      return sortedObj;
    }, {});
}

// TODO: add checksum verification for signature crc32c
export const signAsymmetric = async (data: { [key: string]: any }) => {
  const sortedData = sortObjectKeysAlphabetically(data);
  const hash = crypto.createHash("sha256");
  hash.update(Buffer.from(JSON.stringify(sortedData)));
  const digest = hash.digest();
  //   const digestCrc32c = crc32c.calculate(digest);
  const [signResponse] = await kmsClient.asymmetricSign({
    name: versionName,
    digest: {
      sha256: digest,
    },
    // dataCrc32c: {
    //   value: digestCrc32c,
    // },
  });

  if (signResponse.name !== versionName || !signResponse.signature) {
    throw new Error("Signature verification failed");
  }

  //   if (!signResponse.verifiedDigestCrc32c) {
  //     throw new Error("Digest CRC32C verification failed");
  //   }

  //   if (
  //     crc32c.calculate(signResponse.signature) !==
  //     Number(signResponse.signatureCrc32c!.value)
  //   ) {
  //     throw new Error("Signature CRC32C verification failed");
  //   }

  return Buffer.from(signResponse.signature).toString("base64");
};

export const verifyAsymmetricSignature = async ({
  data,
  signature,
}: {
  data: { [key: string]: any };
  signature: string;
}) => {
  const sortedData = sortObjectKeysAlphabetically(data);
  const publicKey = await getPublicKey();
  if (!publicKey.pem) throw new Error("Public key not found");
  const verify = crypto.createVerify("sha256");
  verify.update(Buffer.from(JSON.stringify(sortedData)));
  verify.end();

  return verify.verify(
    { key: publicKey.pem },
    Buffer.from(signature, "base64"),
  );
};

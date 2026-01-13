import { CompactSafeFieldsFragment } from "../../gql/generated/graphql";
import { useNavigateOrg } from "../../organization";
import { SafeIntentWithName } from "../types";
import {
  useInsertSafeIntent,
  useInsertSafeIntentGroup,
} from "./insertSafeIntent";
import { signSafeIntent } from "@fountain/protocol-sdk/src/automations";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { JsonRpcSigner } from "ethers";

export const usePrepareIntents = () => {
  const { insertSafeIntent } = useInsertSafeIntent();
  const { insertSafeIntentGroup } = useInsertSafeIntentGroup();
  const navigate = useNavigateOrg();

  const fn = async ({
    hypernativeIntents,
    chainId,
    walletSigner,
    signerAddress,
    safe,
  }: {
    hypernativeIntents: SafeIntentWithName[];
    chainId: ChainId;
    walletSigner: JsonRpcSigner;
    signerAddress: Address;
    safe: CompactSafeFieldsFragment;
  }) => {
    let signature;
    if (hypernativeIntents.length === 1 && hypernativeIntents[0]) {
      signature = await signSafeIntent({
        chainId,
        signer: walletSigner,
        safeIntent: hypernativeIntents[0].safeIntent,
      });

      const result = await insertSafeIntent({
        variables: {
          input: {
            safeId: safe.safeId,
            safeIntent: JSON.stringify(hypernativeIntents[0].safeIntent),
            signerAddress,
            name: hypernativeIntents[0].name,
            signature,
          },
        },
      });

      if (!result?.data?.proposeSafeIntent) {
        throw new Error("Failed to insert intent");
      }

      navigate(`/safeintent/${result.data.proposeSafeIntent}`);
    } else {
      const intentsWithNames = hypernativeIntents.map((hypernativeIntent) => ({
        name: hypernativeIntent.name,
        safeIntent: JSON.stringify(hypernativeIntent.safeIntent),
      }));
      const result = await insertSafeIntentGroup({
        variables: {
          input: {
            safeId: safe.safeId,
            intentsWithNames,
          },
        },
      });
      if (!result.data?.proposeSafeIntentGroup) {
        throw new Error("Failed to insert intent group");
      }

      navigate(`/safeintentgroup/${result.data.proposeSafeIntentGroup}`);
    }

    return;
  };
  return [fn] as const;
};

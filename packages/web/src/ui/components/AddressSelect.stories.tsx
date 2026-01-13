import {
  CompactSafeFieldsFragment,
  ExternalWallet,
  InternalWallet,
  WalletGroup,
} from "../../gql/generated/graphql";
import { AddressOption } from "./AddressSelect";
import { SelectInput } from "./Select";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { Story } from "@ladle/react";
import { Wallet } from "ethers";

export const AddressSelectStory: Story = () => {
  return (
    <div className="grid grid-cols-2 gap-3">
      <SelectInput
        options={options}
        value="1"
        placeholder="Select an Address"
        required
        onChange={undefined}
      />
      <SelectInput
        multiple
        options={options}
        value={["1", "2", "4"]}
        placeholder="Select an Address"
        required
        onChange={undefined}
      />
    </div>
  );
};

const internalWallet = {
  __typename: "InternalWallet",
  address: Address.ofStringOrThrow(Wallet.createRandom().address),
  createdAt: "2021-09-01",
  id: "1",
  name: "John Doe",
  user: {
    email: "",
    firstName: "John",
    id: "123",
    lastName: "Doe",
    createdAt: "2021-09-01",
  },
};

const externalWallet = {
  __typename: "ExternalWallet",
  address: Address.ofStringOrThrow(Wallet.createRandom().address),
  createdAt: "2021-09-01",
  id: "2",
  name: "External Wallet",
};
const walletGroup = {
  __typename: "WalletGroup",
  id: "3",
  name: "Finance Team",
  wallets: [internalWallet, externalWallet],
};

const safe = {
  __typename: "Safe",
  state: "ACTIVE",
  safeId: "4",
  name: "Safe",
  organizationId: "123",
  approvalThreshold: 1,
  currentNonce: 1,
  safeAddress: Address.ofStringOrThrow(Wallet.createRandom().address),
  ownerAddresses: [Address.ofStringOrThrow(Wallet.createRandom().address)],
  delegateAddresses: [Address.ofStringOrThrow(Wallet.createRandom().address)],
  chainId: ChainId.ofStringOrThrow("123"),
  policy: [],
  recommendedNonce: 1,
  id: "4",
};

const options = [
  {
    value: "1",
    // eslint-disable-next-line
    // @ts-ignore
    label: <AddressOption opt={internalWallet as InternalWallet} />,
    v: internalWallet,
  },
  {
    value: "2",
    // eslint-disable-next-line
    // @ts-ignore
    label: <AddressOption opt={externalWallet as ExternalWallet} />,
    v: externalWallet,
  },
  {
    value: "3",
    // eslint-disable-next-line
    // @ts-ignore
    label: <AddressOption opt={walletGroup as WalletGroup} />,
    v: walletGroup,
  },
  {
    value: "4",
    label: <AddressOption opt={safe as CompactSafeFieldsFragment} />,
    v: safe,
  },
];

import { UserAddressIdentifier } from "./UserAddressIdentifier";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { Story } from "@ladle/react";

export const UserAddressIdentifierStory: Story = () => {
  return (
    <div className="p-26 h-screen w-screen">
      <UserAddressIdentifier
        name="John Doe"
        address={Address.ofStringOrThrow(
          "0x006BeA43Baa3f7A6f765F14f10A1a1b08334EF45",
        )}
        picture="https://randomuser.me/api/portraits"
      />
    </div>
  );
};

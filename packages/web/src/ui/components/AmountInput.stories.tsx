import { AmountInput } from "./AmountInput";
import { Story } from "@ladle/react";

export const AmountInputStory: Story = () => {
  return (
    <div className="w-1/2 bg-secondary p-16">
      <AmountInput
        value={"10000000000"}
        label="Threshold"
        asset={{ price: 10, symbol: "ETH" }}
      />
    </div>
  );
};

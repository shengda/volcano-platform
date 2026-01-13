import { RangeAmountInput } from "./RangeAmountInput";
import { Story } from "@ladle/react";

export const RangeAmountInputStory: Story = () => {
  return (
    <div className="w-1/2 bg-secondary p-16">
      <RangeAmountInput
        nameFrom="amount"
        nameTo="amountTo"
        valueFrom={10}
        valueTo={1000}
        labelFrom="From Threshold"
        labelTo="To Threshold"
        asset={{ price: 10, symbol: "ETH" }}
      />
    </div>
  );
};

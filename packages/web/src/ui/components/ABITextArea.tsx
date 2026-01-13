import { CustomAbi } from "../../gql/generated/graphql";
import { Textarea } from "./Textarea";
import { ChangeEvent } from "react";

export const ABITextarea = ({
  selectedAbi,
  handleChangeAbi,
  error,
  disabled,
}: {
  selectedAbi: CustomAbi | undefined;
  handleChangeAbi: (v: ChangeEvent<HTMLTextAreaElement>) => void;
  error?: boolean;
  disabled?: boolean;
}) => {
  return (
    <Textarea
      className="max-h-[450px] min-h-[50px]"
      value={selectedAbi?.abi ?? ""}
      onChange={handleChangeAbi}
      // clear out the label when we have not selected an ABI because we have a prettier placeholder then
      label={selectedAbi?.abi ? "ABI" : undefined}
      placeholder="Enter ABI"
      error={error}
      errorText="Invalid ABI"
      rows={selectedAbi?.abi ? 5 : 1}
      disabled={disabled}
      maxRows={20}
    />
  );
};

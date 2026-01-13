import { AutomationsTable } from "../../automations/AutomationsTable";
import { IncludedAutomationState } from "../../automations/types";
import { SafeCompact } from "../hooks/useSafeCompact";
import React, { useState } from "react";

type Props = {
  safe: SafeCompact;
};

export const Automations: React.FC<Props> = ({ safe }) => {
  const [includedState, setIncludedState] =
    useState<IncludedAutomationState>("active");
  return (
    <AutomationsTable
      safe={safe}
      includedState={includedState}
      setIncludedState={setIncludedState}
    />
  );
};

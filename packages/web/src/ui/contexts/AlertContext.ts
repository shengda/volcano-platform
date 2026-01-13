import { OldAlertDoNotUseTypeProp } from "..";
import { createContext } from "react";

export type OpenAlertInput = {
  type: OldAlertDoNotUseTypeProp;
  title?: string;
  message?: React.ReactNode;
};

export const AlertContext = createContext<(input?: OpenAlertInput) => void>(
  () => {},
);

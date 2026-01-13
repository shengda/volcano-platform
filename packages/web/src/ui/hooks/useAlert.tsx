import { AlertContext } from "..";
import { useContext } from "react";

export function useAlert() {
  return useContext(AlertContext);
}

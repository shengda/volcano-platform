import { useState } from "react";

export const useBoolean = (defaultValue = false): [boolean, () => void] => {
  const [value, setValue] = useState<boolean>(defaultValue);

  const toggle = () => setValue(!value);

  return [value, toggle];
};

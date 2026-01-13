import { isNil } from "../strings";
import { useState, useEffect, useCallback } from "react";

function usePersistentState<
  T extends Record<string, string | number | object> | string[],
>(defaultValue: T, key: string): [T, (value: T) => void] {
  // can't use dynamically created object as a hook dependency
  const defaultString = JSON.stringify(defaultValue);
  const [value, setValue] = useState(defaultValue);

  const dispatcher = useCallback(
    (newValue: T) => {
      if (isNil(newValue)) {
        setValue(JSON.parse(defaultString));
        localStorage.setItem(key, defaultString);
      } else {
        setValue(newValue);
        localStorage.setItem(key, JSON.stringify(newValue));
      }
    },
    [key, defaultString],
  );

  useEffect(() => {
    const _value = localStorage.getItem(key);

    dispatcher(JSON.parse((_value as string) ?? defaultString));
  }, [key, defaultString, dispatcher]);

  return [value, dispatcher];
}

export default usePersistentState;

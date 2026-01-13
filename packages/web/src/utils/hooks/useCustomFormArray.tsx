import { useState } from "react";

type Props<T> = {
  defaultValues?: T[];
  defaultNewElement?: T;
};

/**
 * Hook for an array of fields with methods to append, remove, and update
 * @param defaultValues - The default value for the entire field array upon initialization, passed as an Array of objects
 * @param defaultNewElement - The object to be appended when calling appendField
 */
export const useCustomFieldArray = <T,>({
  defaultValues,
  defaultNewElement,
}: Props<T>) => {
  const [formFields, setFormFields] = useState<T[]>(
    defaultValues ?? ([{}] as T[]),
  );

  const handleChange = (key: keyof T, i: number) => (val: T[typeof key]) => {
    setFormFields(
      (prevValues) =>
        prevValues?.map((value, index: number) => {
          if (i === index) {
            return {
              ...value,
              [key]: val,
            };
          } else {
            return value;
          }
        }),
    );
  };

  const appendField = () => {
    setFormFields([...formFields, defaultNewElement ?? ({} as T)]);
  };

  const removeField = (i: number) => {
    setFormFields(formFields.filter((_, index) => index !== i));
  };

  return {
    formFields,
    handleChange,
    appendField,
    removeField,
  };
};

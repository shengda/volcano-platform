import { HTMLInputTypeAttribute, ReactNode } from "react";
import {
  FieldError,
  FieldValues,
  Path,
  UseFormRegister,
} from "react-hook-form";

/**
 * Overloaded `<input>` element, which is useful for our form validation
 * library.
 */
export function FormInput<FormDataT extends FieldValues>({
  className,
  type = "text",
  placeholder,
  disabled = false,
  name,
  register,
  error,
  renderError,
}: Readonly<{
  /** Classes to apply to the input element. */
  className?: string;
  /** If truthy, will automatically focus this element when rendered. */
  autoFocus?: boolean;
  /** The type of this form input. Defaults to `text` if unset. */
  type?: HTMLInputTypeAttribute;
  /** Placeholder text to render on this input, if specified. */
  placeholder?: string;
  /**
   * If truthy, will render this element in a disabled state, and will not
   * allow the user to interact with it.
   */
  disabled?: boolean;
  /** The name of this form field. Must correspond to a field in `FormDataT`. */
  name: Path<FormDataT>;
  /**
   * Registration function, used by `react-hook-form` to notify the framework
   * of this form input.
   */
  register: UseFormRegister<FormDataT>;
  /** If set, renders this error message underneath the form input. */
  error: FieldError | undefined;
  /** Specifies how the `error` should be rendered. */
  renderError(error: FieldError | undefined): ReactNode;
}>): JSX.Element {
  return (
    <>
      <input
        className={className}
        type={type}
        placeholder={placeholder}
        disabled={disabled}
        {...register(name, { valueAsNumber: type === "number" })}
      />
      {renderError(error)}
    </>
  );
}

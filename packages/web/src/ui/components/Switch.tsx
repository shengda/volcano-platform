import { FC } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  checked?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
};
export const Switch: FC<Props> = ({ checked, disabled, onChange }) => {
  return (
    <label className="relative inline-block">
      <input
        type="checkbox"
        className="hidden"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
      />
      <div
        className={twMerge(
          "h-5 w-7 rounded-full bg-gray-300 p-1 transition",
          checked ? "bg-blue-500" : "bg-gray-400",
        )}
      >
        <div
          className={twMerge(
            "h-3 w-3 transform rounded-full bg-white shadow-md transition-transform",
            checked ? "translate-x-2" : "",
          )}
        />
      </div>
    </label>
  );
};

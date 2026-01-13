import { MinusIcon, PlusIcon } from "@heroicons/react/24/solid";
import React, { FC, useEffect, useState } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  label?: string;
  onChange?: (val: string, isGreaterThanZero?: boolean) => void;
};

export const PercentageInput: FC<Props> = ({ label, onChange }) => {
  const [isPositive, setIsPositive] = useState(true);
  const [value, setValue] = useState("");

  const handleChange = (val: string) => {
    setValue(val);
  };

  useEffect(() => {
    onChange?.(value, isPositive);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, isPositive]);
  return (
    <div>
      {label && (
        <p className="mb-2 text-[13px] font-[500] text-[#2C3B58]">{label} </p>
      )}
      <div className="flex items-center overflow-hidden rounded-xl border border-gray-200">
        <div className="flex items-center gap-2 border-r border-gray-200 bg-[#F7FBFF] p-3 pr-4">
          <button
            className={twMerge(
              "p-2",
              isPositive &&
                "rounded-lg border border-[#D5E0F6] bg-white shadow hover:bg-gray-50",
            )}
            onClick={() => setIsPositive(true)}
          >
            <PlusIcon className="h-4 w-4" />
          </button>
          <button
            className={twMerge(
              "p-2 ",
              !isPositive &&
                "rounded-lg border border-[#D5E0F6] bg-white shadow hover:bg-gray-50",
            )}
            onClick={() => setIsPositive(false)}
          >
            <MinusIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-center pl-2">
          {isPositive ? (
            <PlusIcon className="h-5 w-5 text-gray-500" />
          ) : (
            <MinusIcon className="h-5 w-5 text-gray-500" />
          )}
          <input
            placeholder="0.00"
            className="w-20 p-2 text-[24px] font-[500] outline-none"
            value={value}
            onChange={(e) => handleChange(e.target.value)}
          />

          <p className="ml-2 text-[13px] font-[500] text-gray-500">%</p>
        </div>
      </div>
    </div>
  );
};

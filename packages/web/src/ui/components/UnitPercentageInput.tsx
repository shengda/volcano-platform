import { OrganizationSafeWithBalances } from "../../safes/hooks/useOrganizationSafesWithBalances";
import { FC, useEffect, useState } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  label?: string;
  onChange?: (val: string, type: "unit" | "percentage") => void;
  asset?: OrganizationSafeWithBalances["balances"][number]["asset"];
};

export const UnitPercentageInput: FC<Props> = ({ label, onChange, asset }) => {
  const [type, setType] = useState<"unit" | "percentage">("unit");
  const [value, setValue] = useState("");

  const handleChange = (val: string) => {
    setValue(val);
  };

  useEffect(() => {
    onChange?.(value, type);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, type]);
  return (
    <div>
      {label && (
        <p className="mb-2 text-[13px] font-[500] text-[#2C3B58]">{label} </p>
      )}
      <div className="flex items-center overflow-hidden rounded-xl border border-gray-200">
        <div className="flex w-3/4 items-center justify-between border-r border-gray-200 pl-2">
          <div className="flex items-center gap-2">
            <input
              placeholder="0.00"
              className="w-20 p-2 text-[24px] font-[500] outline-none"
              value={value}
              onChange={(e) => handleChange(e.target.value)}
            />

            {type === "percentage" && (
              <p className="ml-2 text-[13px] font-[500] text-gray-500">%</p>
            )}
            {type === "unit" && (
              <p className="ml-2 text-[13px] font-[500] text-gray-500">
                {asset?.symbol ?? "BNB"}
              </p>
            )}
          </div>
          {type === "unit" && (
            <p className="ml-2 mr-3 text-[13px] font-[500] text-gray-500">
              ~304.55 USD
            </p>
          )}
        </div>
        <div className="flex w-1/4 items-center justify-center gap-2 bg-[#F7FBFF] p-3 pr-4">
          <button
            className={twMerge(
              "p-2 text-gray-500",
              type === "unit" &&
                "rounded-lg border border-[#D5E0F6] bg-white font-[500] text-blue-500 shadow hover:bg-gray-50",
            )}
            onClick={() => setType("unit")}
          >
            UNIT
          </button>
          <button
            className={twMerge(
              "p-2 text-gray-500",
              type === "percentage" &&
                "rounded-lg border border-[#D5E0F6] bg-white font-[500] text-blue-500 shadow hover:bg-gray-50",
            )}
            onClick={() => setType("percentage")}
          >
            %
          </button>
        </div>
      </div>
    </div>
  );
};

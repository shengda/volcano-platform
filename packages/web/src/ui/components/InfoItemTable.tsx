import { FC } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  col: string;
  val: string | string[] | React.ReactNode[] | undefined;
  className?: string;
};
export const InfoItemTable: FC<Props> = ({ col, val = "", className }) => {
  const isAnArray = typeof val === "object";
  return (
    <div
      className={twMerge(
        "flex justify-between bg-gray-50  p-3 text-gray-700",
        className,
      )}
    >
      <p className="font-[400] text-gray-500">{col}</p>
      {isAnArray ? (
        <div className="flex flex-col items-end">
          {val.map((w, i) => (
            <div className="mt-1 font-[500] text-gray-800" key={String(i)}>
              {w}
            </div>
          ))}
        </div>
      ) : (
        <p className="font-[500] text-gray-800">{val}</p>
      )}
    </div>
  );
};

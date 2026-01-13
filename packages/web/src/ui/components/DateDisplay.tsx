import { formatDateV2 } from "../../utils";
import { DateDisplayVariants } from "./DateDisplay.types";
import { useMemo } from "react";

export const DateDisplay = ({
  date,
  variant,
}: Readonly<{
  date: string | number | Date;
  variant?: DateDisplayVariants;
}>) => {
  const parsedDate = useMemo((): Date | undefined => {
    const d = new Date(date);
    if (d instanceof Date && !isNaN(Number(d))) {
      return d;
    }

    return undefined;
  }, [date]);

  if (parsedDate === undefined) return null;
  if (variant === "block") {
    return (
      <div className="flex flex-col space-y-1">
        <span className="text-sm text-body">
          {formatDateV2(parsedDate, "h:mm aa")}
        </span>
        <span className="text-xs font-medium text-muted">
          {formatDateV2(parsedDate)}
        </span>
      </div>
    );
  }
  return (
    <p className="text-sm text-body">
      {formatDateV2(parsedDate)}{" "}
      <span className="text-muted">
        ({formatDateV2(parsedDate, "h:mm aa")})
      </span>
    </p>
  );
};

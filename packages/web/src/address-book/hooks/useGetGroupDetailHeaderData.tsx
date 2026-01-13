import React, { useMemo } from "react";

export const useGetGroupDetailHeaderData = () => {
  const details = useMemo(
    () => [
      {
        label: "Group Name 1",
        value: (
          <span className="text-sm text-body">
            Lorem ipsum dolor sit amet consectetur. Semper nulla est feugiat
            ornare porta commodo turpis penatibus.
          </span>
        ),
      },
      {
        label: "Addresses",
        value: <span className="text-sm text-body">12</span>,
      },
      {
        label: "Type",
        value: <span className="text-sm text-body">Mixed</span>,
      },
    ],
    [],
  );

  return {
    details,
  };
};

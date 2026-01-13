import { Avatar } from "../../ui";
import {
  BookOpenIcon,
  EnvelopeIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import React, { useMemo } from "react";

export const useGetAddressBookHeaderData = () => {
  const details = useMemo(
    () => [
      {
        value: (
          <div className="flex items-center space-x-3">
            <Avatar type="user" size="xl" />
            <span className="w-10 text-lg font-medium">Trung Nguyen</span>
          </div>
        ),
      },
      {
        value: (
          <div className="flex items-center justify-center space-x-1">
            <EnvelopeIcon className="size-5 text-headings" />
            <span className="text-base text-body">{`Email: email@acme.inc`}</span>
          </div>
        ),
      },
      {
        value: (
          <div className="flex items-center justify-center space-x-1">
            <UserCircleIcon className="size-5 text-headings" />
            <span className="text-base text-body">{`Form: Invidividual`}</span>
          </div>
        ),
      },
      {
        value: (
          <div className="flex items-center justify-center space-x-1">
            <BookOpenIcon className="size-5 text-headings" />
            <span className="text-base text-body">{`Type: External`}</span>
          </div>
        ),
      },
    ],
    [],
  );

  return {
    details,
  };
};

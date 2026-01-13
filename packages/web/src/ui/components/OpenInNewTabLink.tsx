import { Button } from "../../components/ui/Button";
import { useOrgLink } from "../../organization/utils";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import React from "react";
import { Link } from "react-router-dom";

export const OpenInNewTabLink = ({
  url,
  isInternal,
}: {
  url: string;
  isInternal?: boolean;
}) => {
  const orgLink = useOrgLink(url);
  return (
    <Link to={isInternal ? orgLink : url} target="_blank">
      <Button
        size="icon"
        className="hover:border-body h-6 w-6 border-primary text-muted hover:text-body"
        variant="outline"
      >
        <ArrowTopRightOnSquareIcon className="h-3 w-3 " />
      </Button>
    </Link>
  );
};

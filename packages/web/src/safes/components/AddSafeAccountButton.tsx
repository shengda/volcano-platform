import { LinkOrganization } from "../../organization";
import { Button } from "../../ui";
import { PlusIcon } from "@heroicons/react/16/solid";

export const AddSafeAccountButton = () => {
  return (
    <LinkOrganization to="/accounts/new">
      <Button size="sm" LeftIcon={<PlusIcon className="size-4" />}>
        Add Safe Account
      </Button>
    </LinkOrganization>
  );
};

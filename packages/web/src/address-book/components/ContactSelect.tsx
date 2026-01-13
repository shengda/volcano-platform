import { SelectInput } from "../../ui";
import { useOrganizationContacts } from "../hooks/useOrganizationContacts";
import { useMemo } from "react";

// TODO: create custom ContactSelect with best UX
export const ContactSelect = ({
  value,
  onChange,
}: {
  value: string | undefined;
  onChange?: (v: string | undefined) => void;
}) => {
  const { contacts } = useOrganizationContacts();

  const options = useMemo(() => {
    return contacts.map((contact) => ({
      label: (
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-xs">
            <p className="text-sm font-semibold text-body">
              {contact.firstName} {contact.lastName}
            </p>
            <p className="text-sm">-</p>
            <p className="text-sm">{contact.email}</p>
          </div>
          <p className="text-xs font-semibold text-muted">
            {contact.__typename === "ExternalContact" ? "External" : "Internal"}
          </p>
        </div>
      ),
      value: contact.contactId,
    }));
  }, [contacts]);

  return (
    <SelectInput
      placeholder="Contact"
      options={options}
      value={value}
      onChange={onChange}
      showLabel={false}
    />
  );
};

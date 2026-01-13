import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select";
import { OrganizationMember, useOrganization } from "../../organization";
import { Avatar } from "../../ui";
import { useCallback } from "react";

export const UserSelect = ({
  value,
  onChange,
}: Readonly<{
  value: string | undefined;
  onChange?: (member: OrganizationMember) => void;
}>) => {
  const { members } = useOrganization();

  const handleChange = useCallback(
    (memberId: string) => {
      const member = members?.find((m) => m.user.id === memberId);
      if (member && onChange) {
        onChange(member);
      }
    },
    [members, onChange],
  );
  return (
    <Select value={value} onValueChange={handleChange}>
      <SelectTrigger>
        <SelectValue placeholder="Select an user" />
      </SelectTrigger>
      <SelectContent className="max-h-52">
        <SelectGroup>
          {members?.map((member) => (
            <SelectItem key={member.user.id} value={member.user.id}>
              <div className="flex items-center gap-xs">
                <Avatar size="sm" />
                <p className="text-sm font-medium text-body">
                  {member.user.firstName} {member.user.lastName}
                </p>
                <p className="text-sm">-</p>
                <p className="text-sm text-body">{member.user.email}</p>
              </div>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};

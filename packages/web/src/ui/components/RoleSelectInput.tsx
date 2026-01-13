import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select";
import { RoleType } from "../../gql/generated/graphql";

export const RoleSelectInput = ({
  value,
  onChange,
  className,
}: {
  value: RoleType | undefined;
  onChange: (value: RoleType) => void;
  className?: string;
}) => {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={className}>
        <SelectValue placeholder="Select Role" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={RoleType.Admin}>Admin</SelectItem>
        <SelectItem value={RoleType.Manager}>Manager</SelectItem>
        <SelectItem value={RoleType.User}>User</SelectItem>
      </SelectContent>
    </Select>
  );
};

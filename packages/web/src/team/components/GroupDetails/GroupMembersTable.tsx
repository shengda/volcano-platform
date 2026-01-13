import { Table } from "../../../ui/index.ts";
import { cardClasses } from "../../../utils/constants.ts";

export const GroupMemberTable = () => {
  return (
    <div className={cardClasses}>
      <Table columns={[]} data={[]} />
    </div>
  );
};

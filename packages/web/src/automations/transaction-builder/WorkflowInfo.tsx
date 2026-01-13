import { Card, Divider, InputText, MAX_NAME_LENGTH } from "../../ui";

type Props = {
  name: string;
  note: string;
  onNameChange: (name: string) => void;
  onNoteChange: (note: string) => void;
};

export const WorkflowInfo: React.FC<Props> = ({
  name,
  note,
  onNameChange,
  onNoteChange,
}) => (
  <Card>
    <p className="mb-2 font-semibold text-headings">Workflow Info</p>
    <Divider />
    <div className="mt-4 flex flex-col gap-2">
      <InputText
        placeholder="Workflow Name"
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        maxLength={MAX_NAME_LENGTH}
      />
      <InputText
        placeholder="Note"
        value={note}
        onChange={(e) => onNoteChange(e.target.value)}
      />
    </div>
  </Card>
);

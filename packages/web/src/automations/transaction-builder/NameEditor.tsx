import { Input } from "../../components/ui/Input";
import React from "react";

type Props = {
  name: string;
  viewOnly?: boolean;
  onChange: (string: string) => void;
  placeholder?: string;
  objectName?: "template" | "automation";
};

export const NameEditor: React.FC<Props> = ({
  name,
  onChange,
  viewOnly,
  placeholder,
  objectName = "automation",
}) => {
  return (
    <div className="w-full rounded-xl bg-white p-5">
      <div className="flex w-full items-center justify-between pb-2">
        <h4 className="font-semibold text-headings">
          Enter a name for the {objectName}{" "}
          <span className="ml-1 text-sm font-normal text-muted">
            (Required)
          </span>
        </h4>
      </div>
      <Input
        value={name}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          onChange(e.target.value)
        }
        placeholder={placeholder}
        disabled={viewOnly}
      />
    </div>
  );
};

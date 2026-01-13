import { Button, InputText, MAX_NAME_LENGTH } from "../../../ui";
import { CopyButton } from "../../../ui/components/CopyButton.tsx";
import { formatDateV2 } from "../../../utils";
import { APIKey } from "../../types.ts";
import {
  EyeIcon,
  EyeSlashIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import React, { useMemo, useState } from "react";

type Props = {
  apiKeyDetail: APIKey;
  onUpdate?: (key: APIKey) => void;
  onDelete?: (key: APIKey) => void;
};

export const ApiKeyDetail = ({ apiKeyDetail, onUpdate, onDelete }: Props) => {
  const [showAPIKey, setShowAPIKey] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [newKeyName, setNewKeyName] = useState(apiKeyDetail.name);

  const toggleAPIKeyVisibility = () => {
    setShowAPIKey((prevState) => !prevState);
  };

  const details = useMemo(
    () => [
      {
        label: "API Name",
        value: isEditing ? (
          <InputText
            className="h-1 px-1"
            value={newKeyName}
            maxLength={MAX_NAME_LENGTH}
            onChange={(e) => setNewKeyName(e.target.value)}
          />
        ) : (
          <span className="text-sm text-body">{apiKeyDetail?.name ?? "-"}</span>
        ),
      },
      {
        label: "API Key",
        value: (
          <div className="flex items-center space-x-2">
            <span className="text-sm text-body">
              {showAPIKey ? apiKeyDetail?.key ?? "-" : "*******"}
            </span>
            {!showAPIKey && (
              <EyeIcon
                onClick={toggleAPIKeyVisibility}
                className="size-4 text-headings"
              />
            )}
            {showAPIKey && (
              <EyeSlashIcon
                onClick={toggleAPIKeyVisibility}
                className="size-4 text-headings"
              />
            )}
            <CopyButton content={apiKeyDetail?.key ?? "-"} />
          </div>
        ),
      },
      {
        label: "Date Created",
        value:
          !showAPIKey &&
          (apiKeyDetail.createdAt ? (
            <span className="text-sm text-body">
              {formatDateV2(apiKeyDetail?.createdAt)}
            </span>
          ) : (
            "-"
          )),
      },
    ],
    [showAPIKey, apiKeyDetail, isEditing, newKeyName],
  );
  return (
    <div className="flex items-center rounded-lg border border-secondary p-3">
      {details.map(
        ({ label, value }) =>
          !!value && (
            <div key={label} className="flex flex-1 flex-col space-y-1 px-3">
              <span className="text-xs font-medium">{label}</span>
              {value}
            </div>
          ),
      )}
      <div className="flex flex-1 items-center justify-end space-x-2">
        {!isEditing && !isDeleting && (
          <>
            {!!onUpdate && (
              <Button
                variant="outlined"
                size="xs"
                className="!px-2"
                onClick={() => {
                  setNewKeyName(apiKeyDetail?.name);
                  setIsEditing(true);
                }}
              >
                <PencilIcon className="size-4" />
              </Button>
            )}
            {!!onDelete && (
              <Button
                variant="outlined"
                className="border-error !px-2"
                size="xs"
                onClick={() => setIsDeleting(true)}
              >
                <TrashIcon className="size-4" />
              </Button>
            )}
          </>
        )}
        {isEditing && (
          <>
            <Button
              variant="outlined"
              size="xs"
              className="bg-action-primary !px-2 text-on-action"
              disabled={!newKeyName}
              onClick={() => {
                onUpdate?.({ ...apiKeyDetail, name: newKeyName });
                setIsEditing(false);
              }}
            >
              Save
            </Button>
            <Button
              variant="outlined"
              size="xs"
              className="!px-2"
              onClick={() => {
                setIsEditing(false);
              }}
            >
              Cancel
            </Button>
          </>
        )}
        {isDeleting && (
          <Button
            variant="outlined"
            className="border-error bg-error !px-2"
            size="xs"
            onClick={() => {
              onDelete?.(apiKeyDetail);
              setIsDeleting(false);
            }}
          >
            Confirm deletion
          </Button>
        )}
      </div>
    </div>
  );
};

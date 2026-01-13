import { Button, Divider, InputText, MAX_NAME_LENGTH } from "../../../ui";
import { cardClasses } from "../../../utils/constants.ts";
import {
  CREATE_API_KEY_DOCUMENT,
  DELETE_API_KEY_DOCUMENT,
  GET_API_KEYS_QUERY,
  UPDATE_API_KEY_DOCUMENT,
} from "../../docs.ts";
import { APIKey } from "../../types.ts";
import { ApiKeyDetail } from "./ApiKeyDetail.tsx";
import { useQuery, useMutation } from "@apollo/client";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";

export const ApiKeys = () => {
  const [newKeyName, setNewKeyName] = useState("");
  const { data, refetch } = useQuery(GET_API_KEYS_QUERY);
  const [createApiKey, { loading: isCreating }] = useMutation(
    CREATE_API_KEY_DOCUMENT,
  );
  const [updateApiKey] = useMutation(UPDATE_API_KEY_DOCUMENT);
  const [deleteApiKey] = useMutation(DELETE_API_KEY_DOCUMENT);

  const handleCreateApiKey = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newKeyName) {
      toast.error("API key name is required");
      return;
    }
    try {
      await createApiKey({
        variables: {
          input: {
            name: newKeyName,
          },
        },
      });
      setNewKeyName("");
      refetch();

      toast.success("API key created successfully");
    } catch (error) {
      toast.error("There was an error creating the API key");
    }
  };

  const handleUpdateApiKey = async (key: APIKey) => {
    try {
      await updateApiKey({
        variables: {
          input: {
            id: key.id,
            name: key.name,
          },
        },
      });
      refetch();

      toast.success("API key updated successfully");
    } catch (error) {
      toast.error("There was an error updating the API key");
    }
  };

  const handleDeleteApiKey = async (key: APIKey) => {
    try {
      await deleteApiKey({
        variables: { id: key.id },
      });
      refetch();

      toast.success("API key deleted successfully");
    } catch (error) {
      toast.error("There was an error deleting the API key");
    }
  };

  return (
    <div className={twMerge("flex min-h-105 flex-col space-y-5", cardClasses)}>
      <span className="w-full text-center text-lg font-semibold">
        Fountain API Keys
      </span>
      <div className="flex flex-col space-y-3">
        {data?.apiKeys.map((apiKey: APIKey) => (
          <ApiKeyDetail
            key={apiKey.id}
            apiKeyDetail={apiKey}
            onUpdate={handleUpdateApiKey}
            onDelete={handleDeleteApiKey}
          />
        ))}
      </div>
      <Divider variant="horizontal" className="w-full" />
      <form
        className="flex items-center space-x-3"
        onSubmit={handleCreateApiKey}
      >
        <InputText
          value={newKeyName}
          onChange={(e) => setNewKeyName(e.target.value)}
          placeholder="New Key Name"
          className="h-10 flex-1"
          maxLength={MAX_NAME_LENGTH}
        />
        <Button
          type="submit"
          className="flex-1"
          disabled={!newKeyName}
          loading={isCreating}
        >
          Create a new API key
        </Button>
      </form>
    </div>
  );
};

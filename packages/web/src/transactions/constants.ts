export const HYPERNATIVE_TRIGGER_BASE_URL =
  import.meta.env["VITE_HYPERNATIVE_TRIGGER_BASE_URL"] ??
  "https://us-east1-fountain-platform.cloudfunctions.net/trigger";

export const HYPERNATIVE_TRIGGER_PLAYGROUND_URL =
  import.meta.env["VITE_HYPERNATIVE_TRIGGER_PLAYGROUND_URL"] ??
  "https://us-east1-fountain-platform.cloudfunctions.net/playgroundTrigger";

export const NULL_DECODED_DATA_STRUCT = {
  approvers: { approvers: undefined },
  tasks: { tasks: undefined },
  triggers: { triggers: undefined, count: 0 },
  schedule: { schedule: undefined },
  isSingleExec: undefined,
  maxExecutions: undefined,
  deadline: undefined,
};

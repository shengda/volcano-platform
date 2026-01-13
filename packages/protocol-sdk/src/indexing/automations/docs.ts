import { gql } from "graphql-request";

const AUTOMATION_CREATED_FIELDS_FRAGMENT = gql`
  fragment AutomationEventFields on AutomationCreated {
    taskId
    blockNumber
    safe
    transactionHash
    automationNonce
    blockTimestamp
    isOnchain
  }
`;
const AUTOMATION_EXECUTED_FIELDS_FRAGMENT = gql`
  fragment AutomationEventFields on AutomationExecuted {
    taskId
    blockNumber
    safe
    transactionHash
    automationNonce
    blockTimestamp
    transactionIndex
  }
`;
const AUTOMATION_PAUSED_FIELDS_FRAGMENT = gql`
  fragment AutomationEventFields on AutomationPaused {
    taskId
    blockNumber
    safe
    transactionHash
    blockTimestamp
    automationNonce
  }
`;
const AUTOMATION_UNPAUSED_FIELDS_FRAGMENT = gql`
  fragment AutomationEventFields on AutomationUnpaused {
    taskId
    blockNumber
    safe
    transactionHash
    blockTimestamp
    automationNonce
  }
`;
const AUTOMATION_CANCELLED_FIELDS_FRAGMENT = gql`
  fragment AutomationEventFields on AutomationCancelled {
    taskId
    blockNumber
    safe
    transactionHash
    blockTimestamp
    automationNonce
  }
`;
const AUTOMATION_PENDING_FIELDS_FRAGMENT = gql`
  fragment AutomationEventFields on AutomationPending {
    taskId
    blockNumber
    safe
    transactionHash
    automationNonce
    blockTimestamp
    transactionIndex
    pendingTxHash
  }
`;

/////////////
// Created //
/////////////

export const AUTOMATION_CREATEDS_LOGS_BOTH = gql`
  query AutomationCreatedBoth($taskId: String!, $safeAddress: String!) {
    automationCreateds(where: { taskId: $taskId, safe: $safeAddress }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_CREATED_FIELDS_FRAGMENT}
`;

export const AUTOMATION_CREATEDS_LOGS_TASKID = gql`
  query AutomationCreatedTaskId($taskId: String!) {
    automationCreateds(where: { taskId: $taskId }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_CREATED_FIELDS_FRAGMENT}
`;

export const AUTOMATION_CREATEDS_LOGS_TASKID_BULK = gql`
  query AutomationCreatedTaskId($taskId: [String!]) {
    automationCreateds(where: { taskId_in: $taskId }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_CREATED_FIELDS_FRAGMENT}
`;

export const AUTOMATION_CREATEDS_LOGS_SAFE = gql`
  query AutomationCreatedSafe($safeAddress: String!) {
    automationCreateds(where: { safe: $safeAddress }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_CREATED_FIELDS_FRAGMENT}
`;
export const AUTOMATION_CREATEDS_LOGS_SAFE_BULK = gql`
  query AutomationCreatedBulk($safeAddress: [String!]) {
    automationCreateds(where: { safe_in: $safeAddress }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_CREATED_FIELDS_FRAGMENT}
`;

export const AUTOMATION_CREATEDS_LOGS_ONCHAIN = gql`
  query AutomationCreatedBulk($isOnchain: Boolean!) {
    automationCreateds(where: { isOnchain: $isOnchain }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_CREATED_FIELDS_FRAGMENT}
`;

////////////////
// Executions //
////////////////

export const AUTOMATION_EXECUTED_LOGS_BOTH = gql`
  query AutomationExecutedBoth($taskId: String, $safeAddress: String) {
    automationExecuteds(where: { taskId: $taskId, safe: $safeAddress }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_EXECUTED_FIELDS_FRAGMENT}
`;

export const AUTOMATION_EXECUTED_LOGS_TASKID = gql`
  query AutomationExecutedTaskId($taskId: String) {
    automationExecuteds(where: { taskId: $taskId }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_EXECUTED_FIELDS_FRAGMENT}
`;

export const AUTOMATION_EXECUTED_LOGS_SAFE = gql`
  query AutomationExecutedSafe($safeAddress: String) {
    automationExecuteds(where: { safe: $safeAddress }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_EXECUTED_FIELDS_FRAGMENT}
`;

export const AUTOMATION_EXECUTED_LOGS_BULK = gql`
  query AutomationExecutedSafe($safeAddresses: [String!]!) {
    automationExecuteds(where: { safe_in: $safeAddresses }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_EXECUTED_FIELDS_FRAGMENT}
`;

////////////
// Paused //
////////////

export const AUTOMATION_PAUSEDS_LOGS_BOTH = gql`
  query AutomationPausedBoth($taskId: String, $safeAddress: String) {
    automationPauseds(where: { taskId: $taskId, safe: $safeAddress }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_PAUSED_FIELDS_FRAGMENT}
`;

export const AUTOMATION_PAUSEDS_LOGS_TASKID = gql`
  query AutomationPausedTaskId($taskId: String) {
    automationPauseds(where: { taskId: $taskId }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_PAUSED_FIELDS_FRAGMENT}
`;

export const AUTOMATION_PAUSEDS_LOGS_SAFE = gql`
  query AutomationPausedSafe($safeAddress: String) {
    automationPauseds(where: { safe: $safeAddress }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_PAUSED_FIELDS_FRAGMENT}
`;

//////////////
// Unpaused //
//////////////

export const AUTOMATION_UNPAUSEDS_LOGS_BOTH = gql`
  query AutomationUnPausedBoth($taskId: String, $safeAddress: String) {
    automationUnpauseds(where: { taskId: $taskId, safe: $safeAddress }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_UNPAUSED_FIELDS_FRAGMENT}
`;

export const AUTOMATION_UNPAUSEDS_LOGS_TASKID = gql`
  query AutomationUnPausedTaskId($taskId: String) {
    automationUnpauseds(where: { taskId: $taskId }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_UNPAUSED_FIELDS_FRAGMENT}
`;

export const AUTOMATION_UNPAUSEDS_LOGS_SAFE = gql`
  query AutomationUnPausedSafe($safeAddress: String) {
    automationUnpauseds(where: { safe: $safeAddress }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_UNPAUSED_FIELDS_FRAGMENT}
`;

/////////////
// Pending //
/////////////

export const AUTOMATION_PENDING_LOGS_BOTH = gql`
  query AutomationPendingBoth($taskId: String, $safeAddress: String) {
    automationPendings(where: { taskId: $taskId, safe: $safeAddress }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_PENDING_FIELDS_FRAGMENT}
`;

export const AUTOMATION_PENDING_LOGS_TASKID = gql`
  query AutomationPendingTaskId($taskId: String) {
    automationPendings(where: { taskId: $taskId }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_PENDING_FIELDS_FRAGMENT}
`;

export const AUTOMATION_PENDING_LOGS_SAFE = gql`
  query AutomationPendingSafe($safeAddress: String) {
    automationPendings(where: { safe: $safeAddress }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_PENDING_FIELDS_FRAGMENT}
`;

///////////////
// Cancelled //
///////////////

export const AUTOMATION_CANCELLED_LOGS_BOTH = gql`
  query AutomationCancelledBoth($taskIds: [String!], $safeAddress: String) {
    automationCancelleds(where: { taskId_in: $taskIds, safe: $safeAddress }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_CANCELLED_FIELDS_FRAGMENT}
`;

export const AUTOMATION_CANCELLED_LOGS_TASKID = gql`
  query AutomationCancelledTaskId($taskIds: [String!]) {
    automationCancelleds(where: { taskId_in: $taskIds }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_CANCELLED_FIELDS_FRAGMENT}
`;

export const AUTOMATION_CANCELLED_LOGS_SAFE = gql`
  query AutomationCancelledSafe($safeAddress: String) {
    automationCancelleds(where: { safe: $safeAddress }) {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_CANCELLED_FIELDS_FRAGMENT}
`;

export const AUTOMATION_CANCELLED_LOGS_ALL = gql`
  query AutomationCancelledAll {
    automationCancelleds {
      ...AutomationEventFields
    }
  }
  ${AUTOMATION_CANCELLED_FIELDS_FRAGMENT}
`;

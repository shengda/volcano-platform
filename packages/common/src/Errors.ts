/** Static utilities for error types (including `Error`). */
export const Errors = {
  /** Attempts to generate a useful error message from an unknown value. */
  toMessage(error: unknown): string {
    if (error instanceof Error) return error.message;

    if (typeof error === "object") {
      return JSON.stringify(error, (_key, value) =>
        typeof value === "bigint" ? String(value) : value,
      );
    }

    return String(error);
  },
} as const;

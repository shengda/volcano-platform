import { Duration, milliseconds } from "date-fns";

/**
 * Returns a Promise which resolves after `duration` has elapsed.
 *
 * This is useful for testing purposes, e.g. to render a loader for a longer
 * period of time.
 */
export function delayedPromise(duration: Duration): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, milliseconds(duration));
  });
}

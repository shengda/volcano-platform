// @fileoverview Static utilities for strings.

/** Narrows `s` to a string which starts with prefix `p`. */
export function startsWith<const PrefixT extends string>(
  prefix: PrefixT,
  s: string,
): s is `${PrefixT}${string}` {
  return s.startsWith(prefix);
}

/**
 * Reduces the length of `inputString` to `maxLength`, by removing characters
 * from the end of the string if it is longer than `maxLength`.
 *
 * Note that the longest that the string can be is `maxLength + 2`, because an
 * ellipsis ("...") is added when the string is truncated.
 *
 * ```ts
 * truncateString("foobar", 0)  // returns "..."
 * truncateString("foobar", 1)  // returns "f..."
 * truncateString("foobar", 5)  // returns "fooba..."
 * truncateString("foobar", 6)  // returns "foobar"
 * ```
 */
export function truncateString(inputString: string, maxLength: number): string {
  if (inputString.length <= maxLength) return inputString;

  return inputString.substring(0, maxLength) + "...";
}

export function pluralize(
  count: number,
  ifOne: string,
  ifMultiple: string,
): string {
  if (count === 1) return ifOne;
  return `${count}${ifMultiple}`;
}

/**
 * Formats a list of names into a string, showing the first `displayCount` names
 * and adding a count of the remaining names if there are more names than
 * `displayCount`.
 *
 * @param names - The list of names to format.
 * @param displayCount - The number of names to display.
 * @returns The formatted string.
 *
 * @example
 * formatNames(["Trung", "Emily", "John", "Alice", "Mark", "Sophia"], 2);
 * // Output: "Trung, Emily + 4"
 */
export function formatNames(names: string[], displayCount = 2): string {
  if (names.length <= displayCount) {
    // If the number of names is less than or equal to the displayCount, just join and return them.
    return names.join(", ");
  } else {
    // If more names than displayCount, show the first 'displayCount' names and add the rest as a count.
    const displayedNames = names.slice(0, displayCount).join(", ");
    const remainingCount = names.length - displayCount;
    return `${displayedNames} + ${remainingCount}`;
  }
}

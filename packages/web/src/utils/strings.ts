export const truncate = (str: string | null, buffer = 6) => {
  if (!str) return "";
  if (str.length <= buffer * 2) {
    return str;
  }
  return `${str.slice(0, buffer)}...${str.slice(-buffer + 2)}`;
};

export function truncateString(inputString: string, maxLength: number): string {
  if (inputString.length <= maxLength) {
    return inputString;
  } else {
    return inputString.substring(0, maxLength) + "...";
  }
}

export function titleCase(inputString: string): string {
  if (inputString.length === 0) {
    return inputString;
  }

  const firstLetter = inputString.charAt(0).toUpperCase();
  const restOfString = inputString.slice(1).toLowerCase();

  return firstLetter + restOfString;
}

interface CopyToClipboardProps {
  target?: string;
  value?: string;
}

export const copyToClipboard = async ({
  target,
  value,
}: CopyToClipboardProps) => {
  try {
    let copyValue = "";

    if (target) {
      const node = document.querySelector(target);

      if (!node || !node.textContent) {
        throw new Error("Element not found");
      }

      value = node.textContent;
    }

    if (value) {
      copyValue = value;
    }

    await navigator.clipboard.writeText(copyValue);
  } catch {
    // Do nothing... The user can copy the value themselves.
  }
};

export function formatStringList(
  strings: (string | null | undefined)[],
): string {
  // Filter out null and undefined values and convert to string
  const filteredStrings = strings.flatMap((s) => {
    if (s === null || s === undefined) return [];
    return [s];
  });

  if (filteredStrings.length === 0) {
    return ""; // If no non-null non-undefined strings, return an empty string
  }
  if (filteredStrings.length === 1) {
    return filteredStrings[0] ?? ""; // If only one non-null non-undefined string, return that string
  }

  // Join the strings with commas and add 'and' before the last string
  return (
    filteredStrings.slice(0, -1).join(", ") +
    " and " +
    filteredStrings.slice(-1)
  );
}

/**
 * Formats a string in the format "TypeName" to "type name".
 *
 * ```ts
 * formatTypeName('UpdatePolicyTransaction');  // "Update Policy Transaction"
 *
 */
export function formatTypeName(typeName: string): string {
  const words = typeName.split(/(?=[A-Z])/);
  return words.join(" ").trim();
}

export const isNil = (val) => val === null || val === undefined;

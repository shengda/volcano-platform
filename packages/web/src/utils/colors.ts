function djb2Hash(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return hash >>> 0;
}

type ColorOptions =
  | ""
  | "red-400"
  | "yellow-400"
  | "blue-400"
  | "gray-400"
  | "orange-400";

export function getRandomColorByName(name: string): ColorOptions | undefined {
  const hashValue = djb2Hash(name);

  const colors: ColorOptions[] = [
    "red-400",
    "yellow-400",
    "blue-400",
    "gray-400",
    "orange-400",
  ];

  const index = hashValue % colors.length;

  return colors[index];
}

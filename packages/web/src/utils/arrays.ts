type Grouped<T> = { [key: string]: T[] };

export function groupBy<T>(
  arr: T[],
  keyGetter: (item: T) => string,
): Grouped<T> {
  return arr.reduce((result: Grouped<T>, item: T) => {
    const key = keyGetter(item);
    result[key] = result[key] || [];
    result[key]!.push(item);
    return result;
  }, {});
}

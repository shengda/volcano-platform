export const isFormValuesChanged = <
  T extends Record<string, string | MediaSource>,
>(
  obj: T,
  modifiedObj: T,
): boolean => {
  const originalKeys = Object.keys(obj);

  for (const key of originalKeys) {
    if (obj[key] !== modifiedObj[key]) {
      return true;
    }
  }

  return false;
};

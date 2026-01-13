// format timestamp to readable date month year and time in utc 12 hour
import { formatDate as formatDateI, formatRelative } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";

export const formatDate: (date: Date) => string = new Intl.DateTimeFormat(
  undefined,
  {
    dateStyle: "full",
    timeStyle: "long",
  },
).format;

export const formatDateFromString: (date: string) => string = (date) => {
  return formatDate(new Date(date));
};

export const formatDateV2 = (date: Date, format = "MMM d, yyyy"): string =>
  formatDateI(date, format);

export const getTzAwareRepr = (dateInMs: number | string) => {
  const startTimeText = formatRelative(new Date(dateInMs!), new Date());
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const timeZoneText = formatInTimeZone(new Date(dateInMs!), timeZone, "z");
  return `${startTimeText} ${timeZoneText}`;
};

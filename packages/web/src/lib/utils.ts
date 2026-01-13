import { clsx, type ClassValue } from "clsx";
import { saveAs } from "file-saver";
import { twMerge } from "tailwind-merge";
import * as XLSX from "xlsx";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const generateRandomString = () =>
  Math.random().toString(36).substring(7);

export const parseDuration = (durationInMs: number) => {
  const days = Math.floor(durationInMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor(
    (durationInMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
  );
  const minutes = Math.floor((durationInMs % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((durationInMs % (1000 * 60)) / 1000);
  return { days, hours, minutes, seconds };
};

export const displayDuration = ({
  durationInMs,
  prefix = "every ",
}: {
  durationInMs: number;
  prefix?: string;
}) => {
  if (durationInMs === undefined) return "";
  if (durationInMs === 1_000) return `${prefix}second`;
  if (durationInMs === 60 * 1_000) return `${prefix}minute`;
  if (durationInMs === 60 * 60 * 1_000) return `${prefix}hour`;
  if (durationInMs === 24 * 60 * 60 * 1_000) return `${prefix}day`;
  if (durationInMs === 7 * 24 * 60 * 60 * 1_000) return `${prefix}week`;
  if (durationInMs === 30 * 24 * 60 * 60 * 1_000) return `${prefix}month`;
  if (durationInMs === 365 * 24 * 60 * 60 * 1_000) return `${prefix}year`;

  const { days, hours, minutes, seconds } = parseDuration(durationInMs);
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} day${days !== 1 ? "s" : ""}`);
  if (hours > 0 || (parts.length > 0 && minutes > 0))
    parts.push(`${hours} hour${hours !== 1 ? "s" : ""}`);
  if (minutes > 0) parts.push(`${minutes} minute${minutes !== 1 ? "s" : ""}`);
  if (seconds > 0) parts.push(`${seconds} second${seconds !== 1 ? "s" : ""}`);
  return `${prefix}${parts.join(" ")}`;
};

export const exportToExcel = <T>(data: T[], name: string) => {
  // Convert the data to a worksheet
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  // Create a buffer and then a blob from the workbook
  const workbookOut = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const blob = new Blob([workbookOut], { type: "application/octet-stream" });

  // Use FileSaver to save the file
  saveAs(blob, `${name}.xlsx`);
};

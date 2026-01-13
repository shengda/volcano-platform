import { cn } from "../../lib/utils";
import { Button } from "./Button";
import { Calendar } from "./Calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./Popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./Select";
import { CalendarIcon } from "@heroicons/react/24/outline";
import { format } from "date-fns";
import * as React from "react";
import { Matcher } from "react-day-picker";

type Props = {
  date?: Date;
  onChange?: (date?: Date) => void;
  dateOnly?: boolean;
  className?: string;
  disabled?: Matcher | Matcher[];
  disableInteract?: boolean;
};

export const TimePicker: React.FC<{
  hours?: number;
  minutes?: number;
  onChange?: (hours?: number, minutes?: number) => void;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  disabled?: boolean;
}> = ({ hours, minutes, onChange, onOpenChange, className, disabled }) => {
  const halvedHours = React.useMemo(() => {
    if (!hours) return 12;
    if (hours > 12) return hours - 12;
    return hours;
  }, [hours]);

  return (
    <div className="grid gap-1">
      <div className="flex items-center gap-1">
        {/** Hours select */}
        <Select
          onOpenChange={onOpenChange}
          value={halvedHours.toString()}
          onValueChange={(newHours) => {
            // add 12 hours if PM
            if (hours && hours > 12) onChange?.(+newHours + 12, minutes);
            else onChange?.(+newHours, minutes);
          }}
        >
          <SelectTrigger
            className={cn(
              disabled ? "!cursor-not-allowed !bg-disabled" : "",
              className,
            )}
            disabled={disabled}
          >
            <SelectValue placeholder="Hour" />
          </SelectTrigger>
          <SelectContent position="item-aligned">
            {Array.from({ length: 12 }, (_, i) => (
              <SelectItem key={i + 1} value={(i + 1).toString()}>
                {i + 1}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/** Minutes select */}
        <Select
          onOpenChange={onOpenChange}
          value={minutes?.toString()}
          onValueChange={(min) => {
            onChange?.(hours, +min);
          }}
        >
          <SelectTrigger
            className={cn(
              disabled ? "!cursor-not-allowed !bg-disabled" : "",
              className,
            )}
            disabled={disabled}
          >
            <SelectValue placeholder="Minutes" />
          </SelectTrigger>
          <SelectContent position="item-aligned">
            {Array.from({ length: 60 }, (_, i) => (
              <SelectItem key={i} value={i.toString()}>
                {i.toString().padStart(2, "0")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/** am or pm */}
        <Select
          onOpenChange={onOpenChange}
          value={(hours ?? 0) > 11 ? "PM" : "AM"}
          onValueChange={(value) => {
            const defaultHour = new Date().getHours();
            if (value === "AM") {
              onChange?.((hours ?? defaultHour) - 12, minutes);
            } else if (value === "PM") {
              onChange?.((hours ?? defaultHour) + 12, minutes);
            }
          }}
        >
          <SelectTrigger
            className={cn(
              disabled ? "!cursor-not-allowed !bg-disabled" : "",
              className,
            )}
            disabled={disabled}
          >
            <SelectValue placeholder="AM/PM" />
          </SelectTrigger>
          <SelectContent position="item-aligned">
            <SelectItem value="AM">AM</SelectItem>
            <SelectItem value="PM">PM</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export const DateTimePicker: React.FC<Props> = ({
  date,
  onChange,
  dateOnly,
  className,
  disabled,
  disableInteract,
}) => {
  const [editingTime, setEditingTime] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const displayedText = React.useMemo(() => {
    const now = new Date();
    if (!date) return "Pick a date";

    // show Today, Tomorrow, Yesterday if applicable
    let dateString = format(date, "PPP");
    if (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    ) {
      if (date.getDate() === now.getDate() - 1) dateString = "Yesterday";
      if (date.getDate() === now.getDate() + 1) dateString = "Tomorrow";
      if (date.getDate() === now.getDate()) dateString = "Today";
    }

    if (dateOnly) return dateString;
    return `${dateString} at ${format(date, "p")}`;
  }, [date, dateOnly]);

  const handleDateChange = React.useCallback(
    (_date?: Date) => {
      if (!_date) return;
      if (dateOnly) {
        onChange?.(_date);
      } else {
        // keep time same as before, only change date
        const newDate = new Date(_date);
        if (date) {
          newDate.setHours(date.getHours());
          newDate.setMinutes(date.getMinutes());
          newDate.setSeconds(date.getSeconds());
        }
        onChange?.(newDate);
      }
    },
    [date, dateOnly, onChange],
  );

  const handleTimeChange = React.useCallback(
    (hours?: number, minutes?: number) => {
      const newDate = date ?? new Date();
      if (hours !== undefined) newDate.setHours(hours);
      if (minutes !== undefined) newDate.setMinutes(minutes);
      onChange?.(newDate);
    },
    [date, onChange],
  );

  return (
    <Popover
      onOpenChange={(newOpen) => {
        if (newOpen) setOpen(true);
        else if (!editingTime) setOpen(false);
      }}
      open={open}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "flex shrink items-center justify-start gap-2 p-3",
            disableInteract && "!cursor-not-allowed !bg-disabled",
            !date && "text-muted",
            className,
          )}
          disabled={disableInteract}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          <div className="w-full max-w-full shrink text-wrap">
            {displayedText}
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto min-w-[276px] p-0" align="end">
        <Calendar
          mode="single"
          selected={date}
          onSelect={handleDateChange}
          initialFocus
          defaultMonth={date ?? new Date()}
          disabled={disabled}
        />

        {!dateOnly && (
          <div className="p-3 pt-0">
            <TimePicker
              hours={date?.getHours()}
              minutes={date?.getMinutes()}
              onChange={handleTimeChange}
              onOpenChange={setEditingTime}
            />
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

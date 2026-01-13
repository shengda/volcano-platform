import { InputWithLabel } from "../../components/ui/Input";
import { parseDuration } from "../../lib/utils";
import { useState } from "react";

interface TimeFormat<T extends number | undefined> {
  days: T;
  hours: T;
  minutes: T;
  seconds: T;
}

export const DurationEditor: React.FC<{
  durationInMs?: number;
  onUpdateDuration: (durationInMs: number) => void;
  disabled?: boolean;
  hideInvalidIntervalError?: boolean;
  enabledInputs?: (keyof TimeFormat<number | undefined>)[];
}> = ({
  durationInMs,
  onUpdateDuration,
  disabled,
  hideInvalidIntervalError,
  enabledInputs = ["days", "hours", "minutes", "seconds"],
}) => {
  const [timeFields, setTimeFields] = useState<TimeFormat<number | undefined>>(
    () => parseDuration(durationInMs ?? 1000),
  );

  const isValidRange = (timeFields: TimeFormat<number | undefined>) => {
    return (
      (timeFields.days === undefined || 0 <= timeFields.days) &&
      (timeFields.hours === undefined ||
        (0 <= timeFields.hours && timeFields.hours < 24)) &&
      (timeFields.minutes === undefined ||
        (0 <= timeFields.minutes && timeFields.minutes < 60)) &&
      (timeFields.seconds === undefined ||
        (0 <= timeFields.seconds && timeFields.seconds < 60))
    );
  };

  const isValidInput =
    timeFields.days !== undefined &&
    timeFields.hours !== undefined &&
    timeFields.minutes !== undefined &&
    timeFields.seconds !== undefined &&
    (timeFields.days > 0 ||
      timeFields.hours! > 0 ||
      timeFields.minutes! > 0 ||
      timeFields.seconds! > 0);

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const newTimeFields: TimeFormat<number | undefined> = {
      ...timeFields,
      [name]: value === "" ? undefined : Math.floor(Number(value)),
    };
    if (!isValidRange(newTimeFields)) return;
    setTimeFields(newTimeFields);
    const { days, hours, minutes, seconds } = newTimeFields;
    if (
      days !== undefined &&
      hours !== undefined &&
      minutes !== undefined &&
      seconds !== undefined
    ) {
      const newInterval =
        days * 24 * 60 * 60 * 1_000 +
        hours * 60 * 60 * 1_000 +
        minutes * 60 * 1_000 +
        seconds * 1_000;
      if (newInterval < 0) return;
      onUpdateDuration(newInterval);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        {enabledInputs.includes("days") && (
          <InputWithLabel
            value={timeFields.days}
            onChange={handleTimeChange}
            onKeyDown={(e) => {
              e.key === "Enter" && e.preventDefault();
            }}
            name="days"
            className="min-w-0 shrink border-primary"
            type="number"
            min={0}
            label="Days"
            disabled={disabled}
          />
        )}
        {enabledInputs.includes("hours") && (
          <InputWithLabel
            value={timeFields.hours}
            onChange={handleTimeChange}
            onKeyDown={(e) => {
              e.key === "Enter" && e.preventDefault();
            }}
            name="hours"
            className="min-w-0 shrink border-primary"
            type="number"
            min={0}
            max={23}
            label="Hours"
            disabled={disabled}
          />
        )}
        {enabledInputs.includes("minutes") && (
          <InputWithLabel
            value={timeFields.minutes}
            onChange={handleTimeChange}
            onKeyDown={(e) => {
              e.key === "Enter" && e.preventDefault();
            }}
            name="minutes"
            className="min-w-0 shrink border-primary"
            type="number"
            min={0}
            max={59}
            label="Minutes"
            disabled={disabled}
          />
        )}
        {enabledInputs.includes("seconds") && (
          <InputWithLabel
            value={timeFields.seconds}
            onChange={handleTimeChange}
            onKeyDown={(e) => {
              e.key === "Enter" && e.preventDefault();
            }}
            name="seconds"
            className="min-w-0 shrink border-primary"
            type="number"
            min={0}
            max={59}
            label="Seconds"
            disabled={disabled}
          />
        )}
      </div>
      {!isValidInput && !hideInvalidIntervalError && (
        <span className="text-xs font-semibold text-error">
          Invalid interval
        </span>
      )}
    </div>
  );
};

import React, { useState } from "react";

interface TimeInputProps {
  onTimeChange?: (time: string) => void;
  label?: string;
  className?: string;
}

/**
 * @deprecated
 *
 * This component is deprecated and should not be used.
 */
export const OldTimePickerDoNotUse: React.FC<TimeInputProps> = ({
  onTimeChange,
  label,
  className,
}) => {
  const [hours, setHours] = useState<string>(String(new Date().getHours()));
  const [minutes, setMinutes] = useState<string>(
    String(new Date().getMinutes()),
  );

  const handleHoursChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputHours = event.target.value;
    if (inputHours.match(/^\d{0,2}$/) && Number(inputHours) < 24) {
      setHours(inputHours);
      onTimeChange?.(
        `${inputHours.padStart(2, "0")}:${minutes.padStart(2, "0")}`,
      );
    }
  };

  const handleMinutesChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputMinutes = event.target.value;
    if (inputMinutes.match(/^\d{0,2}$/) && Number(inputMinutes) < 60) {
      setMinutes(inputMinutes);
      onTimeChange?.(
        `${hours.padStart(2, "0")}:${inputMinutes.padStart(2, "0")}`,
      );
    }
  };

  return (
    <div className={className}>
      {label && (
        <p className="mb-2 text-[13px] font-[500] text-gray-700">{label}</p>
      )}
      <div className="flex overflow-hidden rounded-xl border border-gray-200">
        <input
          type="text"
          value={hours}
          placeholder="HH"
          maxLength={2}
          onChange={handleHoursChange}
          className="mr-2 w-full border-none p-2 text-sm outline-none"
        />
        <span className="self-center">:</span>
        <input
          type="text"
          value={minutes}
          placeholder="MM"
          maxLength={2}
          onChange={handleMinutesChange}
          className="ml-2 w-full border-none p-2 text-sm outline-none"
        />
      </div>
    </div>
  );
};

import React from 'react';
import { DraggableValueSelector } from './DraggableValueSelector';
import { MONTH_NAMES_ES, MONTH_NAMES_SHORT_ES } from '../utils/lunarCalculations';

export interface DraggableDatePickerProps {
  id?: string;
  value: Date | string;
  onChange: (date: Date, dateString: string) => void;
  minYear?: number;
  maxYear?: number;
  showDay?: boolean;
  showMonth?: boolean;
  showYear?: boolean;
  label?: string;
  compact?: boolean;
  className?: string;
}

export const DraggableDatePicker: React.FC<DraggableDatePickerProps> = ({
  id,
  value,
  onChange,
  minYear = 2026,
  maxYear = 2050,
  showDay = true,
  showMonth = true,
  showYear = true,
  label,
  compact = false,
  className = '',
}) => {
  const dateObj = typeof value === 'string' ? new Date(value) : value;
  const safeDate = isNaN(dateObj.getTime()) ? new Date() : dateObj;

  const currentYear = safeDate.getFullYear();
  const currentMonth = safeDate.getMonth(); // 0..11
  const currentDay = safeDate.getDate(); // 1..31

  // Calculate days in the current month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const updateDate = (newYear: number, newMonth: number, newDay: number) => {
    const maxDays = new Date(newYear, newMonth + 1, 0).getDate();
    const clampedDay = Math.min(newDay, maxDays);
    const updated = new Date(newYear, newMonth, clampedDay);
    
    // Format YYYY-MM-DD
    const yStr = updated.getFullYear();
    const mStr = String(updated.getMonth() + 1).padStart(2, '0');
    const dStr = String(updated.getDate()).padStart(2, '0');
    const str = `${yStr}-${mStr}-${dStr}`;

    onChange(updated, str);
  };

  const monthOptions = MONTH_NAMES_SHORT_ES.map((name, idx) => ({
    value: idx,
    label: name.toUpperCase(),
    sublabel: MONTH_NAMES_ES[idx],
  }));

  const dayOptions = Array.from({ length: daysInMonth }, (_, i) => ({
    value: i + 1,
    label: String(i + 1).padStart(2, '0'),
  }));

  const yearOptions = Array.from({ length: maxYear - minYear + 1 }, (_, i) => ({
    value: minYear + i,
    label: String(minYear + i),
  }));

  return (
    <div className={`space-y-2 select-none ${className}`} id={id}>
      {label && (
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-mono uppercase tracking-wider text-[#888888] font-medium">
            {label}
          </span>
          <span className="text-xs font-mono font-bold text-white bg-[#141414] px-2.5 py-1 rounded-lg">
            {currentDay} {MONTH_NAMES_SHORT_ES[currentMonth]} {currentYear}
          </span>
        </div>
      )}

      <div className={`grid gap-2.5 ${showDay && showMonth && showYear ? 'grid-cols-1 sm:grid-cols-12' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {/* Day Selector */}
        {showDay && (
          <div className={`${showMonth && showYear ? 'sm:col-span-3' : ''}`}>
            <DraggableValueSelector
              value={Math.min(currentDay, daysInMonth)}
              onChange={(newDay) => updateDate(currentYear, currentMonth, Number(newDay))}
              options={dayOptions}
              label={compact ? undefined : 'Día'}
              size={compact ? 'sm' : 'md'}
              itemWidth={compact ? 44 : 52}
              showChevrons={!compact}
            />
          </div>
        )}

        {/* Month Selector */}
        {showMonth && (
          <div className={`${showDay && showYear ? 'sm:col-span-5' : ''}`}>
            <DraggableValueSelector
              value={currentMonth}
              onChange={(newMonth) => updateDate(currentYear, Number(newMonth), currentDay)}
              options={monthOptions}
              label={compact ? undefined : 'Mes'}
              size={compact ? 'sm' : 'md'}
              itemWidth={compact ? 58 : 68}
              showChevrons={!compact}
            />
          </div>
        )}

        {/* Year Selector */}
        {showYear && (
          <div className={`${showDay && showMonth ? 'sm:col-span-4' : ''}`}>
            <DraggableValueSelector
              value={currentYear}
              onChange={(newYear) => updateDate(Number(newYear), currentMonth, currentDay)}
              options={yearOptions}
              label={compact ? undefined : 'Año'}
              size={compact ? 'sm' : 'md'}
              itemWidth={compact ? 62 : 72}
              showChevrons={!compact}
            />
          </div>
        )}
      </div>
    </div>
  );
};

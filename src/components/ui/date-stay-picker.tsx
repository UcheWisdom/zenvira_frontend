'use client';

import { useState, useRef, useEffect } from 'react';
import { DayPicker } from 'react-day-picker';
import { CalendarDays } from 'lucide-react';
import { format, isValid, addDays } from 'date-fns';
import { cn } from '@/lib/utils';

interface DateStayPickerProps {
  checkIn: string;
  checkOut: string;
  onCheckInChange: (val: string) => void;
  onCheckOutChange: (val: string) => void;
  className?: string;
}

function toISO(d: Date | undefined): string {
  return d && isValid(d) ? format(d, 'yyyy-MM-dd') : '';
}

function fromISO(s: string): Date | undefined {
  if (!s) return undefined;
  const d = new Date(s + 'T00:00:00');
  return isValid(d) ? d : undefined;
}

const dayPickerClassNames = {
  months: 'flex gap-6',
  month: 'space-y-3',
  month_caption: 'flex justify-center pt-1 pb-1 relative items-center',
  caption_label: 'text-sm font-semibold text-stone-900',
  nav: 'flex items-center gap-1',
  button_previous: 'absolute left-1 h-7 w-7 rounded-md border border-stone-200 flex items-center justify-center hover:bg-stone-100 text-stone-600',
  button_next: 'absolute right-1 h-7 w-7 rounded-md border border-stone-200 flex items-center justify-center hover:bg-stone-100 text-stone-600',
  month_grid: 'w-full border-collapse',
  weekdays: 'flex',
  weekday: 'w-9 text-[0.8rem] font-medium text-stone-400 text-center',
  week: 'flex mt-1',
  day: 'h-9 w-9 text-center p-0 relative',
  day_button: cn(
    'h-9 w-9 rounded-md text-sm font-normal transition-colors',
    'hover:bg-amber-100 hover:text-amber-900',
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700',
  ),
  selected: '[&>button]:bg-amber-700 [&>button]:text-white [&>button]:hover:bg-amber-800',
  today: '[&>button]:font-bold [&>button]:text-amber-700',
  outside: 'opacity-40',
  disabled: 'opacity-25 pointer-events-none',
};

function SingleDateField({
  label,
  value,
  onChange,
  disabledBefore,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  disabledBefore: Date;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = fromISO(value);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <label className="block text-xs font-medium text-stone-500 mb-1">{label}</label>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex items-center gap-2 w-full h-10 rounded-md border px-3 py-2 text-sm bg-white transition-colors text-left',
          open ? 'border-amber-700 ring-2 ring-amber-700 ring-offset-1' : 'border-stone-300 hover:border-stone-400',
          !selected && 'text-stone-400',
        )}
      >
        <CalendarDays className="h-4 w-4 shrink-0 text-stone-400" />
        <span className="flex-1 truncate">{selected ? format(selected, 'd MMM yyyy') : placeholder}</span>
      </button>

      {open && (
        <div className="absolute z-50 mt-2 rounded-xl border border-stone-200 bg-white shadow-xl p-3 left-0">
          <DayPicker
            mode="single"
            selected={selected}
            onSelect={(d) => {
              onChange(toISO(d));
              setOpen(false);
            }}
            disabled={{ before: disabledBefore }}
            numberOfMonths={1}
            className="rdp-zenvira"
            classNames={dayPickerClassNames}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Two independent single-date pickers (check-in, check-out) rather than one
 * range calendar — easier for guests to grasp which click sets which date.
 */
export function DateStayPicker({
  checkIn,
  checkOut,
  onCheckInChange,
  onCheckOutChange,
  className,
}: DateStayPickerProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const checkInDate = fromISO(checkIn);
  const minCheckOut = checkInDate ? addDays(checkInDate, 1) : addDays(today, 1);

  function handleCheckInChange(val: string) {
    onCheckInChange(val);
    const newCheckIn = fromISO(val);
    const existingCheckOut = fromISO(checkOut);
    if (newCheckIn && existingCheckOut && existingCheckOut <= newCheckIn) {
      onCheckOutChange('');
    }
  }

  return (
    <div className={cn('grid grid-cols-2 gap-3', className)}>
      <SingleDateField
        label="Check-in"
        value={checkIn}
        onChange={handleCheckInChange}
        disabledBefore={today}
        placeholder="Select date"
      />
      <SingleDateField
        label="Check-out"
        value={checkOut}
        onChange={onCheckOutChange}
        disabledBefore={minCheckOut}
        placeholder="Select date"
      />
    </div>
  );
}

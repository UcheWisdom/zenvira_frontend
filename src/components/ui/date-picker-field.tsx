'use client';

import { useState, useRef, useEffect } from 'react';
import { DayPicker, Matcher } from 'react-day-picker';
import { CalendarDays, X } from 'lucide-react';
import { format, isValid } from 'date-fns';
import { cn } from '@/lib/utils';

interface DatePickerFieldProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: Matcher | Matcher[];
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

/**
 * Single-date popover calendar for filter fields (e.g. admin report date
 * ranges) where, unlike the booking pickers, past dates must stay selectable.
 */
export function DatePickerField({
  value,
  onChange,
  placeholder = 'Select date',
  className,
  disabled,
}: DatePickerFieldProps) {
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

  function clear(e: React.MouseEvent) {
    e.stopPropagation();
    onChange('');
  }

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex items-center gap-2 w-full h-9 rounded-md border px-3 text-sm bg-white transition-colors text-left',
          open ? 'border-amber-700 ring-2 ring-amber-700 ring-offset-1' : 'border-stone-300 hover:border-stone-400',
          !selected && 'text-stone-400',
        )}
      >
        <CalendarDays className="h-3.5 w-3.5 shrink-0 text-stone-400" />
        <span className="flex-1 truncate">{selected ? format(selected, 'd MMM yyyy') : placeholder}</span>
        {selected && (
          <X
            className="h-3.5 w-3.5 shrink-0 text-stone-400 hover:text-stone-700"
            onClick={clear}
          />
        )}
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
            disabled={disabled}
            numberOfMonths={1}
            className="rdp-zenvira"
            classNames={dayPickerClassNames}
          />
        </div>
      )}
    </div>
  );
}

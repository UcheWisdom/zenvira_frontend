'use client';

import { useState, useRef, useEffect } from 'react';
import { DayPicker, DateRange } from 'react-day-picker';
import { CalendarDays, X } from 'lucide-react';
import { format, isValid } from 'date-fns';
import { cn } from '@/lib/utils';

interface DateRangePickerProps {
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

export function DateRangePicker({
  checkIn,
  checkOut,
  onCheckInChange,
  onCheckOutChange,
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const range: DateRange = {
    from: fromISO(checkIn),
    to: fromISO(checkOut),
  };

  function handleSelect(r: DateRange | undefined) {
    onCheckInChange(toISO(r?.from));
    onCheckOutChange(toISO(r?.to));
    if (r?.from && r?.to) setOpen(false);
  }

  function clear(e: React.MouseEvent) {
    e.stopPropagation();
    onCheckInChange('');
    onCheckOutChange('');
  }

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const label = range.from
    ? range.to
      ? `${format(range.from, 'd MMM')} – ${format(range.to, 'd MMM yyyy')}`
      : `${format(range.from, 'd MMM yyyy')} – Select checkout`
    : 'Select dates';

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex items-center gap-2 w-full h-10 rounded-md border px-3 py-2 text-sm bg-white transition-colors text-left',
          open ? 'border-amber-700 ring-2 ring-amber-700 ring-offset-1' : 'border-stone-300 hover:border-stone-400',
          !range.from && 'text-stone-400',
        )}
      >
        <CalendarDays className="h-4 w-4 shrink-0 text-stone-400" />
        <span className="flex-1 truncate">{label}</span>
        {range.from && (
          <X
            className="h-3.5 w-3.5 shrink-0 text-stone-400 hover:text-stone-700"
            onClick={clear}
          />
        )}
      </button>

      {open && (
        <div className="absolute z-50 mt-2 rounded-xl border border-stone-200 bg-white shadow-xl p-3 left-0">
          <DayPicker
            mode="range"
            selected={range}
            onSelect={handleSelect}
            disabled={{ before: new Date() }}
            numberOfMonths={1}
            className="rdp-zenvira"
            classNames={{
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
              range_start: '[&>button]:rounded-r-none [&>button]:bg-amber-700 [&>button]:text-white',
              range_end: '[&>button]:rounded-l-none [&>button]:bg-amber-700 [&>button]:text-white',
              range_middle: '[&>button]:rounded-none [&>button]:bg-amber-100 [&>button]:text-amber-900',
            }}
          />
          <p className="text-xs text-stone-400 text-center mt-2 pt-2 border-t border-stone-100">
            Click a start date, then an end date
          </p>
        </div>
      )}
    </div>
  );
}

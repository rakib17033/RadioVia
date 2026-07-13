'use client';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useDateStore } from '@/lib/store/dateStore';
import { format } from 'date-fns';

export default function DateSelector() {
  const { selectedDate, setDate } = useDateStore();

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 hover:border-violet-500/50 transition-colors">
        <svg className="w-4 h-4 text-violet-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <DatePicker
          selected={selectedDate}
          onChange={(date: Date | null) => date && setDate(date)}
          dateFormat="MMM d, yyyy"
          className="bg-transparent text-sm text-slate-200 outline-none cursor-pointer w-28"
          calendarClassName="shadow-2xl"
          popperPlacement="bottom-start"
        />
      </div>
      <span className="text-slate-500 text-xs hidden sm:block">
        {format(selectedDate, 'EEEE')}
      </span>
    </div>
  );
}

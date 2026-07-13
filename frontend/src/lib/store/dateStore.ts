'use client';
import { create } from 'zustand';
import { format } from 'date-fns';

interface DateState {
  selectedDate: Date;
  formatted: string;
  setDate: (d: Date) => void;
}

export const useDateStore = create<DateState>((set) => ({
  selectedDate: new Date(),
  formatted: format(new Date(), 'yyyy-MM-dd'),
  setDate: (d) => set({ selectedDate: d, formatted: format(d, 'yyyy-MM-dd') }),
}));

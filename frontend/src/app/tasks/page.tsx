'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import DateSelector from '@/components/DateSelector';
import Board from '@/components/kanban/Board';

export default function TasksPage() {
  const router = useRouter();

  useEffect(() => {
    if (!localStorage.getItem('access_token')) router.replace('/login');
  }, [router]);

  return (
    <div className="flex flex-col h-screen bg-slate-900">
      <Navbar />
      <div className="flex flex-col flex-1 min-h-0 pt-14">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <h1 className="text-xl font-bold text-white">Task Board</h1>
            <p className="text-xs text-slate-500 mt-0.5">Drag tasks between columns to update status</p>
          </div>
          <DateSelector />
        </div>
        <div className="flex-1 min-h-0 p-4 overflow-hidden">
          <Board />
        </div>
      </div>
    </div>
  );
}

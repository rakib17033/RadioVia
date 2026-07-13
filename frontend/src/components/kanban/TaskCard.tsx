'use client';
import { Draggable } from '@hello-pangea/dnd';
import { Task, Priority } from '@/types';

interface Props {
  task: Task;
  index: number;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
}

const priorityConfig: Record<Priority, { label: string; className: string }> = {
  low: { label: 'Low', className: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20' },
  medium: { label: 'Med', className: 'bg-amber-400/10 text-amber-400 border-amber-400/20' },
  high: { label: 'High', className: 'bg-red-400/10 text-red-400 border-red-400/20' },
};

export default function TaskCard({ task, index, onEdit, onDelete }: Props) {
  const p = priorityConfig[task.priority];

  return (
    <Draggable draggableId={String(task.id)} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`group bg-slate-800 border rounded-xl p-3.5 cursor-grab active:cursor-grabbing select-none transition-all duration-150 ${
            snapshot.isDragging
              ? 'border-violet-500/60 shadow-xl shadow-violet-600/20 rotate-1 scale-105'
              : 'border-slate-700 hover:border-slate-600 hover:shadow-lg hover:shadow-black/30'
          }`}
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <p className="text-sm font-medium text-slate-100 leading-snug flex-1">{task.title}</p>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
              <button
                onClick={(e) => { e.stopPropagation(); onEdit(task); }}
                className="p-1 text-slate-500 hover:text-violet-400 transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
                className="p-1 text-slate-500 hover:text-red-400 transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap mt-2">
            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${p.className}`}>
              {p.label}
            </span>
            {task.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-700 text-slate-400">
                {tag}
              </span>
            ))}
          </div>

          {task.due_date && (
            <p className="text-[10px] text-slate-500 mt-2 flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {task.due_date}
            </p>
          )}
        </div>
      )}
    </Draggable>
  );
}

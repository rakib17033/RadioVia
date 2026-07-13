'use client';
import { Droppable } from '@hello-pangea/dnd';
import { Task, TaskStatus } from '@/types';
import TaskCard from './TaskCard';

interface Props {
  id: TaskStatus;
  label: string;
  color: string;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
  onAdd: () => void;
}

const colHeader: Record<string, string> = {
  todo: 'border-slate-600 text-slate-300',
  in_progress: 'border-violet-500/50 text-violet-300',
  done: 'border-emerald-500/50 text-emerald-300',
};

const colBg: Record<string, string> = {
  todo: 'bg-slate-800/30',
  in_progress: 'bg-violet-500/5',
  done: 'bg-emerald-500/5',
};

const dot: Record<string, string> = {
  todo: 'bg-slate-500',
  in_progress: 'bg-violet-500',
  done: 'bg-emerald-500',
};

export default function Column({ id, label, tasks, onEdit, onDelete, onAdd }: Props) {
  return (
    <div className={`flex flex-col flex-1 min-w-0 rounded-2xl border ${colHeader[id]} ${colBg[id]}`}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${dot[id]}`} />
          <span className="text-sm font-semibold">{label}</span>
          <span className="text-xs bg-slate-700 text-slate-400 px-1.5 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={onAdd}
          className="text-slate-500 hover:text-violet-400 transition-colors"
          title="Add task"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      <Droppable droppableId={id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 flex flex-col gap-2.5 p-3 min-h-[200px] transition-colors rounded-b-2xl ${
              snapshot.isDraggingOver ? 'bg-violet-500/10' : ''
            }`}
          >
            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <div className="flex-1 flex items-center justify-center py-8">
                <p className="text-xs text-slate-600 text-center">Drop tasks here</p>
              </div>
            )}
            {tasks.map((task, index) => (
              <TaskCard
                key={task.id}
                task={task}
                index={index}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}

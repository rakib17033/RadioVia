'use client';
import { useState, useEffect, useCallback } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { Task, TaskStatus } from '@/types';
import Column from './Column';
import TaskModal from './TaskModal';
import api from '@/lib/api';
import { useDateStore } from '@/lib/store/dateStore';

const COLUMNS: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'todo', label: 'To Do', color: 'slate' },
  { id: 'in_progress', label: 'In Progress', color: 'violet' },
  { id: 'done', label: 'Done', color: 'emerald' },
];

export default function Board() {
  const { formatted } = useDateStore();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState<{ open: boolean; task?: Task; defaultStatus?: TaskStatus }>({ open: false });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get<Task[]>(`/api/tasks/?date=${formatted}`);
      setTasks(data);
    } catch {
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, [formatted]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const byStatus = (status: TaskStatus) => tasks.filter((t) => t.status === status);

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination) return;
    const { draggableId, source, destination } = result;
    if (source.droppableId === destination.droppableId) return;

    const newStatus = destination.droppableId as TaskStatus;
    const id = parseInt(draggableId, 10);

    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t)));

    try {
      await api.patch(`/api/tasks/${id}/status/`, { status: newStatus });
    } catch {
      fetchTasks();
    }
  };

  const handleSave = async (data: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      if (modal.task) {
        const { data: updated } = await api.put<Task>(`/api/tasks/${modal.task.id}/`, data);
        setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      } else {
        const { data: created } = await api.post<Task>('/api/tasks/', data);
        setTasks((prev) => [...prev, created]);
      }
      setModal({ open: false });
    } catch {
      // fail silently — user sees no change
    }
  };

  const handleDelete = async (id: number) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    try {
      await api.delete(`/api/tasks/${id}/`);
    } catch {
      fetchTasks();
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex gap-4 flex-1 min-h-0">
          {COLUMNS.map((col) => (
            <Column
              key={col.id}
              id={col.id}
              label={col.label}
              color={col.color}
              tasks={byStatus(col.id)}
              onEdit={(task) => setModal({ open: true, task })}
              onDelete={handleDelete}
              onAdd={() => setModal({ open: true, task: undefined, defaultStatus: col.id })}
            />
          ))}
        </div>
      </DragDropContext>

      {modal.open && (
        <TaskModal
          task={modal.task}
          defaultStatus={modal.defaultStatus}
          onSave={handleSave}
          onClose={() => setModal({ open: false })}
        />
      )}
    </>
  );
}

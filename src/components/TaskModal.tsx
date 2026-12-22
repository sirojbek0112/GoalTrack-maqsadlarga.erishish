import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { Goal, Task } from '../types/goal';
import { getTodayKey } from '../utils/date';

interface TaskModalProps {
  open: boolean;
  goals: Goal[];
  defaultGoalId?: string;
  defaultDueDate?: string;
  editingTask?: { goalId: string; task: Task } | null;
  onClose: () => void;
  onSave: (payload: { goalId: string; title: string; dueDate: string; taskId?: string }) => void;
}

export function TaskModal({
  open,
  goals,
  defaultGoalId,
  defaultDueDate,
  editingTask,
  onClose,
  onSave,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [goalId, setGoalId] = useState('');
  const [dueDate, setDueDate] = useState(getTodayKey());
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingTask) {
      setTitle(editingTask.task.title);
      setGoalId(editingTask.goalId);
      setDueDate(editingTask.task.dueDate || getTodayKey());
    } else {
      setTitle('');
      setGoalId(defaultGoalId || goals[0]?.id || '');
      setDueDate(defaultDueDate || getTodayKey());
    }
    setError('');
  }, [open, editingTask, defaultGoalId, defaultDueDate, goals]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Iltimos, vazifa nomini kiriting.');
      return;
    }
    if (!goalId) {
      setError('Iltimos, vazifa bog‘lanadigan maqsadni tanlang.');
      return;
    }
    onSave({
      goalId,
      title: trimmed,
      dueDate: dueDate || getTodayKey(),
      taskId: editingTask?.task.id,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white dark:bg-[#161238] border border-slate-200 dark:border-violet-400/25 shadow-2xl overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 id="task-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
            {editingTask ? 'Vazifani tahrirlash' : 'Yangi vazifa qo‘shish'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-300 text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="task-title-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Vazifa nomi *
            </label>
            <input
              id="task-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="Masalan: 30 daqiqa o‘qish mashqi"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
            />
          </div>

          {!editingTask && (
            <div>
              <label htmlFor="task-goal-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Maqsad
              </label>
              <select
                id="task-goal-select"
                value={goalId}
                onChange={(e) => setGoalId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
              >
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="task-due-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Muddat sanasi
            </label>
            <input
              id="task-due-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all tabular-nums"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-all active:scale-[0.98] shadow-md shadow-indigo-500/20 cursor-pointer"
            >
              {editingTask ? 'Saqlash' : "Qo‘shish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useEffect, useState, type FormEvent } from 'react';
import {
  Calendar,
  Check,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORY_MAP, COLOR_MAP, type Goal, type Task } from '../types/goal';
import { formatRelativeDueLabel, formatUzbekDateWithYear, getTodayKey } from '../utils/date';
import { getGoalProgress } from '../utils/stats';
import { GoalIcon } from './GoalIcon';

interface GoalDetailDrawerProps {
  goal: Goal | null;
  onClose: () => void;
  onToggleImportant: (goalId: string) => void;
  onEditGoal: (goal: Goal) => void;
  onDeleteGoal: (goal: Goal) => void;
  onAddTask: (goalId: string, title: string, dueDate: string) => void;
  onToggleTask: (goalId: string, taskId: string) => void;
  onEditTask: (goalId: string, task: Task) => void;
  onDeleteTask: (goalId: string, taskId: string) => void;
}

type TaskFilter = 'all' | 'pending' | 'done';

export function GoalDetailDrawer({
  goal,
  onClose,
  onToggleImportant,
  onEditGoal,
  onDeleteGoal,
  onAddTask,
  onToggleTask,
  onEditTask,
  onDeleteTask,
}: GoalDetailDrawerProps) {
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDate, setNewTaskDate] = useState(getTodayKey());

  useEffect(() => {
    setFilter('all');
    setNewTaskTitle('');
    setNewTaskDate(getTodayKey());
  }, [goal?.id]);

  useEffect(() => {
    if (!goal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goal, onClose]);

  if (!goal) return null;

  const theme = COLOR_MAP[goal.color];
  const categoryMeta = CATEGORY_MAP[goal.category];
  const progress = getGoalProgress(goal);

  const filteredTasks = goal.tasks
    .filter((t) => {
      if (filter === 'pending') return !t.completed;
      if (filter === 'done') return t.completed;
      return true;
    })
    .slice()
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return a.dueDate.localeCompare(b.dueDate);
    });

  const handleQuickAdd = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    onAddTask(goal.id, trimmed, newTaskDate || getTodayKey());
    setNewTaskTitle('');
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-950/45 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="goal-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg h-full bg-white dark:bg-[#141030] border-l border-slate-200 dark:border-violet-400/20 shadow-2xl flex flex-col animate-slide-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              {categoryMeta.label}
            </span>
            {progress.isCompleted && (
              <>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                  Yakunlangan
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onToggleImportant(goal.id)}
              title={goal.important ? 'Muhimdan olib tashlash' : 'Muhim deb belgilash'}
              aria-label="Muhimlik"
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Star
                className={`w-4 h-4 ${
                  goal.important ? 'fill-amber-500 text-amber-500' : 'text-slate-400'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => onEditGoal(goal)}
              title="Maqsadni tahrirlash"
              aria-label="Maqsadni tahrirlash"
              className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteGoal(goal)}
              title="Maqsadni o‘chirish"
              aria-label="Maqsadni o‘chirish"
              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${theme.softBg} ${theme.text}`}
            >
              <GoalIcon icon={goal.icon} className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h2
                id="goal-drawer-title"
                className="text-xl font-bold text-slate-900 dark:text-white leading-snug mb-1.5"
              >
                {goal.title}
              </h2>
              {goal.description && (
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {goal.description}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatUzbekDateWithYear(goal.startDate)} — {formatUzbekDateWithYear(goal.endDate)}
                </span>
              </div>
            </div>
          </div>

          {/* Progress bar summary */}
          <div className="py-4 border-y border-slate-200 dark:border-slate-800">
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Bajarilish jarayoni
              </span>
              <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {progress.percent}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full w-full rounded-full progress-fill-bar ${theme.barGradient}`}
                style={{ transform: `scaleX(${progress.percent / 100})` }}
              />
            </div>
            <div className="flex items-center justify-between mt-2.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span>{progress.completedTasks} ta bajarilgan</span>
              <span>{progress.remainingTasks} ta qolgan</span>
            </div>
          </div>

          {/* Add new task inline */}
          <form onSubmit={handleQuickAdd} className="space-y-2.5">
            <label htmlFor="drawer-quick-task" className="block text-sm font-semibold text-slate-900 dark:text-white">
              Yangi vazifa qo‘shish
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="drawer-quick-task"
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Vazifa nomini yozing..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
              />
              <input
                type="date"
                aria-label="Vazifa muddati"
                value={newTaskDate}
                onChange={(e) => setNewTaskDate(e.target.value)}
                className="sm:w-36 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none tabular-nums"
              />
              <button
                type="submit"
                disabled={!newTaskTitle.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-45 disabled:cursor-not-allowed transition-all active:scale-[0.98] whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Qo‘shish</span>
              </button>
            </div>
          </form>

          {/* Task list & filter */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Vazifalar ({goal.tasks.length})
              </h3>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                {(
                  [
                    { id: 'all', label: 'Barchasi' },
                    { id: 'pending', label: 'Qolgan' },
                    { id: 'done', label: 'Bajarilgan' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      filter === tab.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredTasks.length === 0 ? (
              <div className="py-10 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {goal.tasks.length === 0
                    ? "Hali vazifalar qo‘shilmagan. Yuqoridan birinchi vazifani qo‘shing."
                    : filter === 'pending'
                    ? "Bajarilmagan vazifa qolmagan — barakalla!"
                    : "Bu filtr bo‘yicha vazifalar topilmadi."}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800">
                {filteredTasks.map((task) => {
                  const due = formatRelativeDueLabel(task.dueDate);
                  return (
                    <li
                      key={task.id}
                      className="flex items-start gap-3 py-3 group"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleTask(goal.id, task.id)}
                        aria-label={task.completed ? 'Bajarilmagan deb belgilash' : 'Bajarilgan deb belgilash'}
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                          task.completed
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500'
                        }`}
                      >
                        {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </button>

                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm leading-snug transition-colors ${
                            task.completed
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p
                          className={`text-xs mt-1 tabular-nums ${
                            task.completed
                              ? 'text-slate-400 dark:text-slate-500'
                              : due.isOverdue
                              ? 'text-rose-600 dark:text-rose-400 font-medium'
                              : due.isToday
                              ? 'text-indigo-600 dark:text-indigo-400 font-medium'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {due.label}
                        </p>
                      </div>

                      <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          type="button"
                          onClick={() => onEditTask(goal.id, task)}
                          aria-label="Vazifani tahrirlash"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:text-indigo-400 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(goal.id, task.id)}
                          aria-label="Vazifani o‘chirish"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

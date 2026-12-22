import { useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { COLOR_MAP, type Goal, type Task } from '../types/goal';
import {
  UZ_MONTHS,
  UZ_WEEKDAYS_MONDAY_SHORT,
  formatUzbekDateWithYear,
  getMonthCalendarCells,
  getTodayKey,
} from '../utils/date';

interface CalendarViewProps {
  goals: Goal[];
  onToggleTask: (goalId: string, taskId: string) => void;
  onAddTaskForDate: (dateKey: string) => void;
  onEditTask: (goalId: string, task: Task) => void;
  onDeleteTask: (goalId: string, taskId: string) => void;
  onOpenGoal: (goalId: string) => void;
}

interface MappedTask {
  goalId: string;
  goalTitle: string;
  goalColor: Goal['color'];
  task: Task;
}

export function CalendarView({
  goals,
  onToggleTask,
  onAddTaskForDate,
  onEditTask,
  onDeleteTask,
  onOpenGoal,
}: CalendarViewProps) {
  const today = getTodayKey();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(today);

  const cells = useMemo(
    () => getMonthCalendarCells(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const tasksByDate = useMemo(() => {
    const map = new Map<string, MappedTask[]>();
    for (const goal of goals) {
      for (const task of goal.tasks) {
        if (!task.dueDate) continue;
        const list = map.get(task.dueDate) || [];
        list.push({
          goalId: goal.id,
          goalTitle: goal.title,
          goalColor: goal.color,
          task,
        });
        map.set(task.dueDate, list);
      }
    }
    return map;
  }, [goals]);

  const selectedTasks = (tasksByDate.get(selectedDate) || []).slice().sort((a, b) => {
    if (a.task.completed !== b.task.completed) return a.task.completed ? 1 : -1;
    return a.task.title.localeCompare(b.task.title, 'uz');
  });

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const d = new Date();
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setSelectedDate(today);
  };

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const monthTasksCount = Array.from(tasksByDate.entries()).reduce(
    (sum, [key, list]) => (key.startsWith(monthPrefix) ? sum + list.length : sum),
    0
  );
  const monthDoneCount = Array.from(tasksByDate.entries()).reduce(
    (sum, [key, list]) =>
      key.startsWith(monthPrefix) ? sum + list.filter((x) => x.task.completed).length : sum,
    0
  );

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Kalendar
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {UZ_MONTHS[viewMonth]} oyida {monthTasksCount} ta vazifa · {monthDoneCount} ta bajarilgan
          </p>
        </div>

        <button
          type="button"
          onClick={goToday}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:brightness-110 transition-all whitespace-nowrap cursor-pointer shadow-sm"
        >
          <CalendarDays className="w-4 h-4" />
          Bugungi kun
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Monthly Calendar Grid */}
        <div className="lg:col-span-8 gt-surface rounded-3xl p-4 sm:p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900 dark:text-white tabular-nums">
              {UZ_MONTHS[viewMonth]} {viewYear}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Oldingi oy"
                className="p-2 rounded-xl border border-slate-200 dark:border-violet-400/20 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Keyingi oy"
                className="p-2 rounded-xl border border-slate-200 dark:border-violet-400/20 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday header */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {UZ_WEEKDAYS_MONDAY_SHORT.map((wd) => (
              <div
                key={wd}
                className="text-center text-xs font-semibold text-slate-400 dark:text-slate-500 py-1.5"
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {cells.map((cell) => {
              const items = tasksByDate.get(cell.dateKey) || [];
              const isToday = cell.dateKey === today;
              const isSelected = cell.dateKey === selectedDate;
              const allDone = items.length > 0 && items.every((x) => x.task.completed);

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateKey)}
                  className={`relative flex flex-col items-center justify-start p-1.5 sm:p-2 min-h-[54px] sm:min-h-[76px] rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600/10 dark:bg-indigo-500/20 border-indigo-500 text-indigo-700 dark:text-indigo-200'
                      : isToday
                      ? 'bg-blue-500/8 dark:bg-blue-500/15 border-blue-400/60 dark:border-blue-500/50 text-slate-900 dark:text-white'
                      : cell.inCurrentMonth
                      ? 'bg-transparent border-slate-100 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                      : 'bg-transparent border-transparent text-slate-300 dark:text-slate-600 hover:bg-slate-50/60 dark:hover:bg-slate-800/30'
                  }`}
                >
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full text-xs sm:text-sm font-semibold tabular-nums ${
                      isToday
                        ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm'
                        : ''
                    }`}
                  >
                    {cell.day}
                  </span>

                  {items.length > 0 && (
                    <div className="mt-1.5 w-full flex flex-col items-center gap-1">
                      {/* Colored dots on mobile & desktop */}
                      <div className="flex items-center justify-center gap-1 flex-wrap">
                        {items.slice(0, 3).map((item) => (
                          <span
                            key={item.task.id}
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.task.completed
                                ? 'bg-slate-300 dark:bg-slate-600'
                                : COLOR_MAP[item.goalColor].dot
                            }`}
                          />
                        ))}
                        {items.length > 3 && (
                          <span className="text-[10px] font-mono text-slate-400 leading-none">
                            +{items.length - 3}
                          </span>
                        )}
                      </div>
                      <span
                        className={`hidden sm:block text-[10px] tabular-nums leading-none ${
                          allDone
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {items.length} vazifa
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Details Panel */}
        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1">
                {selectedDate === today ? 'Bugungi reja' : 'Tanlangan sana'}
              </p>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                {formatUzbekDateWithYear(selectedDate)}
              </h3>
            </div>
            {goals.length > 0 && (
              <button
                type="button"
                onClick={() => onAddTaskForDate(selectedDate)}
                title="Ushbu kunga vazifa qo‘shish"
                aria-label="Ushbu kunga vazifa qo‘shish"
                className="p-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 transition-all active:scale-[0.96] shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
          </div>

          {selectedTasks.length === 0 ? (
            <div className="py-10 text-center">
              <div className="w-11 h-11 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mb-3">
                <CalendarDays className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Rejalashtirilgan vazifa yo‘q
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
                Bu kun uchun yangi vazifa qo‘shib, rejangizni boyiting.
              </p>
              {goals.length > 0 && (
                <button
                  type="button"
                  onClick={() => onAddTaskForDate(selectedDate)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/15 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Vazifa qo‘shish
                </button>
              )}
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {selectedTasks.map((item) => {
                const theme = COLOR_MAP[item.goalColor];
                return (
                  <li key={item.task.id} className="py-3 flex items-start gap-3 group">
                    <button
                      type="button"
                      onClick={() => onToggleTask(item.goalId, item.task.id)}
                      aria-label={item.task.completed ? 'Bajarilmagan deb belgilash' : 'Bajarilgan deb belgilash'}
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                        item.task.completed
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500'
                      }`}
                    >
                      {item.task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm leading-snug ${
                          item.task.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100 font-medium'
                        }`}
                      >
                        {item.task.title}
                      </p>
                      <button
                        type="button"
                        onClick={() => onOpenGoal(item.goalId)}
                        className={`text-xs mt-1 hover:underline truncate max-w-full block text-left cursor-pointer ${theme.text}`}
                      >
                        {item.goalTitle}
                      </button>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => onEditTask(item.goalId, item.task)}
                        aria-label="Vazifani tahrirlash"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:text-indigo-400 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(item.goalId, item.task.id)}
                        aria-label="Vazifani o‘chirish"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/40 cursor-pointer"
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
  );
}

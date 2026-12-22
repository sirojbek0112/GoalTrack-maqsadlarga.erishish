import { CheckCircle2, Clock, Pencil, Star, Trash2 } from 'lucide-react';
import { CATEGORY_MAP, COLOR_MAP, type Goal } from '../types/goal';
import { formatUzbekShortDate } from '../utils/date';
import { formatRemainingDaysLabel, getGoalProgress } from '../utils/stats';
import { GoalIcon } from './GoalIcon';

interface GoalCardProps {
  goal: Goal;
  onOpen: (goalId: string) => void;
  onToggleImportant: (goalId: string) => void;
  onEdit: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
}

export function GoalCard({
  goal,
  onOpen,
  onToggleImportant,
  onEdit,
  onDelete,
}: GoalCardProps) {
  const theme = COLOR_MAP[goal.color];
  const category = CATEGORY_MAP[goal.category];
  const progress = getGoalProgress(goal);
  const remainText = formatRemainingDaysLabel(goal.endDate, progress.isCompleted);

  return (
    <article
      className="group relative flex flex-col h-full gt-surface rounded-3xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/50 dark:hover:border-violet-400/45 cursor-pointer"
      onClick={() => onOpen(goal.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(goal.id);
        }
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-white shadow-lg transition-transform duration-200 group-hover:scale-105"
            style={{
              background: `linear-gradient(135deg, ${theme.hex}, ${theme.hexEnd})`,
              boxShadow: `0 10px 22px -8px ${theme.hex}99`,
            }}
          >
            <GoalIcon icon={goal.icon} className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs">
              <span className={`font-semibold truncate ${theme.text}`}>{category.shortLabel}</span>
              <span className="text-slate-400 dark:text-slate-500" aria-hidden="true">·</span>
              <span className="tabular-nums whitespace-nowrap text-slate-500 dark:text-slate-400">
                {formatUzbekShortDate(goal.endDate)}
              </span>
            </div>
            {progress.isCompleted ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Yakunlandi!
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <Clock className="w-3 h-3" />
                {remainText}
              </span>
            )}
          </div>
        </div>

        <div
          className="flex items-center gap-1 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onToggleImportant(goal.id)}
            title={goal.important ? 'Muhimdan olib tashlash' : 'Muhim deb belgilash'}
            aria-label={goal.important ? 'Muhimdan olib tashlash' : 'Muhim deb belgilash'}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Star
              className={`w-4 h-4 ${
                goal.important
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-slate-300 dark:text-slate-600 hover:text-amber-400'
              }`}
            />
          </button>
          <button
            type="button"
            onClick={() => onEdit(goal)}
            title="Tahrirlash"
            aria-label="Maqsadni tahrirlash"
            className="p-1.5 rounded-full text-slate-400 hover:text-violet-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(goal)}
            title="O‘chirish"
            aria-label="Maqsadni o‘chirish"
            className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/20 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <h3 className="text-base font-bold font-display text-slate-900 dark:text-white leading-snug mb-1.5 line-clamp-2 group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors">
        {goal.title}
      </h3>
      {goal.description && (
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 mb-5">
          {goal.description}
        </p>
      )}

      <div className="mt-auto pt-3 border-t border-slate-200/70 dark:border-white/10">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
            {progress.completedTasks}/{progress.totalTasks} vazifa
            {progress.remainingTasks > 0 && ` · ${progress.remainingTasks} ta qoldi`}
          </span>
          <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
            {progress.percent}%
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className={`h-full w-full rounded-full progress-fill-bar ${theme.barGradient}`}
            style={{ transform: `scaleX(${progress.percent / 100})` }}
          />
        </div>
      </div>
    </article>
  );
}

import { useMemo, useState } from 'react';
import { Plus, Search, Star, Target, X } from 'lucide-react';
import { GOAL_CATEGORIES, type Goal, type GoalCategory } from '../types/goal';
import { getGoalProgress } from '../utils/stats';
import { GoalCard } from './GoalCard';

interface GoalsViewProps {
  goals: Goal[];
  externalSearch?: string;
  onExternalSearchChange?: (val: string) => void;
  onOpenNewGoal: () => void;
  onOpenGoal: (goalId: string) => void;
  onToggleImportant: (goalId: string) => void;
  onEditGoal: (goal: Goal) => void;
  onDeleteGoal: (goal: Goal) => void;
}

type StatusFilter = 'all' | 'in_progress' | 'completed' | 'important' | 'overdue';
type SortOption = 'newest' | 'progress_desc' | 'progress_asc' | 'deadline' | 'title';

export function GoalsView({
  goals,
  externalSearch,
  onExternalSearchChange,
  onOpenNewGoal,
  onOpenGoal,
  onToggleImportant,
  onEditGoal,
  onDeleteGoal,
}: GoalsViewProps) {
  const [localSearch, setLocalSearch] = useState('');
  const search = externalSearch !== undefined ? externalSearch : localSearch;
  const setSearch = (val: string) => {
    if (onExternalSearchChange) onExternalSearchChange(val);
    else setLocalSearch(val);
  };
  const [categoryFilter, setCategoryFilter] = useState<GoalCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return goals
      .filter((goal) => {
        if (categoryFilter !== 'all' && goal.category !== categoryFilter) return false;
        const p = getGoalProgress(goal);
        if (statusFilter === 'completed' && !p.isCompleted) return false;
        if (statusFilter === 'in_progress' && p.isCompleted) return false;
        if (statusFilter === 'important' && !goal.important) return false;
        if (statusFilter === 'overdue' && !p.isOverdue) return false;
        if (q) {
          const hay = `${goal.title} ${goal.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .slice()
      .sort((a, b) => {
        const pa = getGoalProgress(a);
        const pb = getGoalProgress(b);
        switch (sortBy) {
          case 'progress_desc':
            return pb.percent - pa.percent;
          case 'progress_asc':
            return pa.percent - pb.percent;
          case 'deadline':
            return a.endDate.localeCompare(b.endDate);
          case 'title':
            return a.title.localeCompare(b.title, 'uz');
          case 'newest':
          default:
            if (a.important !== b.important) return a.important ? -1 : 1;
            return b.createdAt.localeCompare(a.createdAt);
        }
      });
  }, [goals, search, categoryFilter, statusFilter, sortBy]);

  const hasFilters = Boolean(search.trim()) || categoryFilter !== 'all' || statusFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-slate-900 dark:text-white tracking-tight">
            Maqsadlar
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Jami {goals.length} ta maqsad · ko‘rsatilmoqda: {filtered.length} ta
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewGoal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#8B5CF6] via-[#7C3AED] to-[#6366F1] hover:brightness-110 transition-all active:scale-[0.98] shadow-[0_8px_24px_-6px_rgba(124,58,237,0.7)] whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Yangi maqsad
        </button>
      </div>

      {/* Controls toolbar */}
      <div className="gt-surface rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Maqsad nomi yoki tavsifi bo‘yicha qidirish..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0F0C24] border border-slate-200 dark:border-violet-400/20 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Qidiruvni tozalash"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === 'important' ? 'all' : 'important'))
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-medium border transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === 'important'
                  ? 'bg-amber-500/15 border-amber-400/40 text-amber-600 dark:text-amber-300'
                  : 'bg-slate-50 dark:bg-[#0F0C24] border-slate-200 dark:border-violet-400/20 text-slate-600 dark:text-slate-300 hover:border-violet-400/40'
              }`}
            >
              <Star
                className={`w-4 h-4 ${
                  statusFilter === 'important' ? 'fill-amber-400 text-amber-400' : 'text-slate-400'
                }`}
              />
              Muhimlar
            </button>

            <select
              aria-label="Holat bo‘yicha filtrlash"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0F0C24] border border-slate-200 dark:border-violet-400/20 text-sm text-slate-700 dark:text-slate-200 focus:border-violet-500 outline-none cursor-pointer"
            >
              <option value="all">Holati: Barchasi</option>
              <option value="in_progress">Jarayonda</option>
              <option value="completed">Bajarilgan</option>
              <option value="important">Muhim</option>
              <option value="overdue">Muddati o‘tgan</option>
            </select>

            <select
              aria-label="Saralash"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0F0C24] border border-slate-200 dark:border-violet-400/20 text-sm text-slate-700 dark:text-slate-200 focus:border-violet-500 outline-none cursor-pointer"
            >
              <option value="newest">Saralash: Tavsiya</option>
              <option value="progress_desc">Progress: Yuqoridan</option>
              <option value="progress_asc">Progress: Pastdan</option>
              <option value="deadline">Muddat bo‘yicha</option>
              <option value="title">Nomi bo‘yicha (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Category segmented buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10'
            }`}
          >
            Barchasi
          </button>
          {GOAL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat.id
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
            <Target className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
            {goals.length === 0 ? 'Maqsadlar ro‘yxati bo‘sh' : 'Mos maqsad topilmadi'}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-5">
            {goals.length === 0
              ? 'Yangi maqsad qo‘shing va o‘z o‘sish yo‘lingizni rejalashtirishni boshlang.'
              : 'Qidiruv so‘zini o‘zgartiring yoki filtrlarni tozalab barcha maqsadlarni ko‘ring.'}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/15 transition-colors cursor-pointer"
            >
              Filtrlarni tozalash
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenNewGoal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-all active:scale-[0.98] shadow-md shadow-indigo-500/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Yangi maqsad yaratish
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onOpen={onOpenGoal}
              onToggleImportant={onToggleImportant}
              onEdit={onEditGoal}
              onDelete={onDeleteGoal}
            />
          ))}
        </div>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  ListChecks,
  Pencil,
  Plus,
  Search,
  Star,
  Target,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import {
  CATEGORY_MAP,
  COLOR_MAP,
  GOAL_CATEGORIES,
  type AchievementStatus,
  type AppPage,
  type Goal,
  type GoalCategory,
  type UserProfile,
} from '../types/goal';
import {
  UZ_MONTHS,
  UZ_WEEKDAYS_MONDAY_SHORT,
  formatRelativeDueLabel,
  formatUzbekDateWithYear,
  getMonthCalendarCells,
  getTodayKey,
  toDateKey,
} from '../utils/date';
import {
  computeMonthlyData,
  computeOverviewStats,
  computeWeeklyData,
  computeYearlyData,
  formatRemainingDaysLabel,
  getGoalProgress,
  getUpcomingTasks,
} from '../utils/stats';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import { AchievementIcon, GoalIcon } from './GoalIcon';
import { HeroArtwork } from './HeroArtwork';

interface DashboardViewProps {
  goals: Goal[];
  profile: UserProfile;
  achievements: AchievementStatus[];
  globalSearch: string;
  onGlobalSearchChange: (value: string) => void;
  onOpenNewGoal: () => void;
  onOpenGoal: (goalId: string) => void;
  onToggleImportant: (goalId: string) => void;
  onEditGoal: (goal: Goal) => void;
  onDeleteGoal: (goal: Goal) => void;
  onToggleTask: (goalId: string, taskId: string) => void;
  onNavigate: (page: AppPage) => void;
  onCelebrateCompleted?: () => void;
}

function MiniSparkline({ color, points }: { color: string; points: string }) {
  return (
    <svg viewBox="0 0 80 28" className="w-16 sm:w-20 h-7 opacity-80 shrink-0" aria-hidden="true">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

function GradientStatCard({
  label,
  value,
  subText,
  icon: Icon,
  gradientClass,
  iconBgClass,
  sparkColor,
  sparkPoints,
}: {
  label: string;
  value: number;
  subText: string;
  icon: typeof Target;
  gradientClass: string;
  iconBgClass: string;
  sparkColor: string;
  sparkPoints: string;
}) {
  const animated = useAnimatedNumber(value);
  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-4 sm:p-5 text-white border border-white/15 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 ${gradientClass}`}
    >
      <div className="flex items-center gap-3.5">
        <div
          className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 backdrop-blur-sm border border-white/25 ${iconBgClass}`}
        >
          <Icon className="w-5 h-5 text-white stroke-[2.2]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-white/85 truncate">{label}</p>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-2xl sm:text-[26px] font-bold font-display tabular-nums leading-none">
              {animated}
            </span>
            <span className="text-[11px] font-semibold text-white/85 tabular-nums whitespace-nowrap">
              {subText}
            </span>
          </div>
        </div>
      </div>
      <div className="absolute right-2.5 bottom-1.5 pointer-events-none">
        <MiniSparkline color={sparkColor} points={sparkPoints} />
      </div>
    </div>
  );
}

/** Smooth SVG cubic-bezier spline path builder */
function buildSmoothPath(coords: { x: number; y: number }[]): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
  let d = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function DashboardView({
  goals,
  profile,
  achievements,
  globalSearch,
  onGlobalSearchChange,
  onOpenNewGoal,
  onOpenGoal,
  onToggleImportant,
  onEditGoal,
  onDeleteGoal,
  onToggleTask,
  onNavigate,
  onCelebrateCompleted,
}: DashboardViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<GoalCategory | 'all'>('all');
  const [chartPeriod, setChartPeriod] = useState<'week' | 'month' | 'year'>('week');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const today = getTodayKey();
  const now = new Date();
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(today);

  const stats = useMemo(() => computeOverviewStats(goals), [goals]);
  const weekly = useMemo(() => computeWeeklyData(goals), [goals]);
  const monthly = useMemo(() => computeMonthlyData(goals, 6), [goals]);
  const yearly = useMemo(() => computeYearlyData(goals), [goals]);
  const upcoming = useMemo(() => getUpcomingTasks(goals, 4), [goals]);

  const calendarCells = useMemo(
    () => getMonthCalendarCells(calYear, calMonth),
    [calYear, calMonth]
  );

  // Tasks mapped by date for mini calendar
  const tasksByDate = useMemo(() => {
    const map = new Map<
      string,
      { goalId: string; goalColor: Goal['color']; taskId: string; title: string; completed: boolean }[]
    >();
    for (const g of goals) {
      for (const t of g.tasks) {
        if (!t.dueDate) continue;
        const list = map.get(t.dueDate) || [];
        list.push({
          goalId: g.id,
          goalColor: g.color,
          taskId: t.id,
          title: t.title,
          completed: t.completed,
        });
        map.set(t.dueDate, list);
      }
    }
    return map;
  }, [goals]);

  const selectedDayTasks = tasksByDate.get(selectedDate) || [];

  // Filtered goals for "Mening maqsadlarim"
  const displayedGoals = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return goals
      .filter((g) => {
        if (categoryFilter !== 'all' && g.category !== categoryFilter) return false;
        if (q) {
          const hay = `${g.title} ${g.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .slice()
      .sort((a, b) => {
        if (a.important !== b.important) return a.important ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      })
      .slice(0, 4);
  }, [goals, categoryFilter, globalSearch]);

  // Chart series for bottom-left "Statistika" spline chart
  const chartData = useMemo(() => {
    const raw = chartPeriod === 'week' ? weekly : chartPeriod === 'month' ? monthly : yearly;
    const totalDone = raw.reduce((s, x) => s + x.completed, 0);
    const totalSched = raw.reduce((s, x) => s + x.scheduled, 0);
    const donePercent = totalSched === 0 ? stats.overallProgress : Math.min(100, Math.round((totalDone / Math.max(totalDone, totalSched)) * 100));
    const leftPercent = Math.max(0, 100 - donePercent);

    const maxY = Math.max(2, ...raw.map((x) => Math.max(x.completed, x.scheduled)));
    const points = raw.map((item) => ({
      label: item.label,
      value: item.completed,
      scheduled: item.scheduled,
      pct: item.scheduled > 0 ? Math.min(100, Math.round((item.completed / item.scheduled) * 100)) : item.completed > 0 ? 100 : 0,
      norm: item.completed / maxY,
    }));

    return { points, donePercent, leftPercent };
  }, [chartPeriod, weekly, monthly, yearly, stats.overallProgress]);

  const svgW = 360;
  const svgH = 128;
  const padX = 16;
  const padTop = 26;
  const padBottom = 10;
  const chartH = svgH - padTop - padBottom;
  const chartCoords = chartData.points.map((pt, i) => {
    const x =
      chartData.points.length <= 1
        ? svgW / 2
        : padX + (i / (chartData.points.length - 1)) * (svgW - padX * 2);
    const y = padTop + chartH - pt.norm * chartH;
    return { x, y, ...pt };
  });
  const linePath = buildSmoothPath(chartCoords);
  const areaPath =
    chartCoords.length > 0
      ? `${linePath} L ${chartCoords[chartCoords.length - 1].x} ${svgH} L ${chartCoords[0].x} ${svgH} Z`
      : '';

  const activeIdx =
    hoveredIdx !== null
      ? hoveredIdx
      : chartCoords.reduce(
          (best, c, i) => (c.value > (chartCoords[best]?.value ?? -1) ? i : best),
          Math.max(0, chartCoords.length - 1)
        );
  const activePoint = chartCoords[activeIdx];

  // Top 3 achievements for compact showcase
  const showcaseAchievements = useMemo(() => {
    const core = achievements.slice(0, 3);
    const picked = achievements.filter((a) =>
      ['first-goal', 'five-tasks', 'weekly-plan'].includes(a.definition.id)
    );
    return picked.length === 3 ? picked : core;
  }, [achievements]);

  const formatCompactDate = (dateKey: string) => {
    if (!dateKey) return '';
    const [y, m, d] = dateKey.split('-');
    return `${d}.${m}.${y}`;
  };

  const goPrevMonth = () => {
    if (calMonth === 0) {
      setCalYear((y) => y - 1);
      setCalMonth(11);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (calMonth === 11) {
      setCalYear((y) => y + 1);
      setCalMonth(0);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const d = new Date();
    setCalYear(d.getFullYear());
    setCalMonth(d.getMonth());
    setSelectedDate(today);
  };

  const weekDone = weekly.reduce((s, d) => s + d.completed, 0);

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Cosmic Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-[#1C124A] via-[#241A66] to-[#132258] text-white shadow-[0_20px_50px_-24px_rgba(76,29,149,0.65)]">
        {/* Right-side SVG cosmic mountain + trophy artwork */}
        <div className="hidden md:block absolute right-0 inset-y-0 w-[62%] pointer-events-none">
          <HeroArtwork />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1C124A] via-[#1C124A]/55 to-transparent" />
        </div>

        {/* Soft bottom vignette so KPI row feels grounded */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#110C30]/80 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold font-display tracking-tight leading-tight">
                {profile.name.trim()
                  ? `Assalomu alaykum, ${profile.name.trim()}!`
                  : 'Assalomu alaykum!'}
              </h1>
              {!profile.name.trim() && (
                <button
                  type="button"
                  onClick={() => onNavigate('settings')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-violet-100 bg-white/10 hover:bg-white/20 border border-white/20 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Pencil className="w-3 h-3" />
                  Ismingizni kiriting
                </button>
              )}
            </div>
            <p className="inline-flex items-center gap-2 text-sm text-violet-200/95 mb-3">
              <CalendarIcon className="w-4 h-4 text-violet-300" />
              <span>Bugun — {formatUzbekDateWithYear(today)}</span>
            </p>
            <p className="text-sm sm:text-[15px] text-indigo-100/90 leading-relaxed mb-6">
              “{profile.quote}”
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenNewGoal}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#8B5CF6] via-[#7C3AED] to-[#6366F1] hover:brightness-110 transition-all active:scale-[0.98] shadow-[0_8px_24px_-6px_rgba(139,92,246,0.85)] whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                Yangi maqsad qo‘shish
                <ArrowRight className="w-4 h-4" />
              </button>
              {stats.completedGoals > 0 && onCelebrateCompleted && (
                <button
                  type="button"
                  onClick={onCelebrateCompleted}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold text-amber-200 bg-white/10 hover:bg-white/15 border border-amber-300/30 transition-all whitespace-nowrap cursor-pointer"
                >
                  <Trophy className="w-3.5 h-3.5 text-amber-300" />
                  {stats.completedGoals} ta yutuqli maqsad
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4 Colorful Gradient KPI Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <GradientStatCard
          label="Jami maqsadlar"
          value={stats.totalGoals}
          subText={`${stats.importantGoals} muhim`}
          icon={Target}
          gradientClass="bg-gradient-to-br from-[#6D28D9] via-[#5B36E8] to-[#3B26A8]"
          iconBgClass="bg-white/15"
          sparkColor="#C4B5FD"
          sparkPoints="4,22 20,18 34,20 48,12 62,15 76,6"
        />
        <GradientStatCard
          label="Bajarilgan maqsadlar"
          value={stats.completedGoals}
          subText={`${stats.totalGoals > 0 ? Math.round((stats.completedGoals / stats.totalGoals) * 100) : 0}%`}
          icon={Check}
          gradientClass="bg-gradient-to-br from-[#059669] via-[#0D9488] to-[#0E5E56]"
          iconBgClass="bg-white/15"
          sparkColor="#6EE7B7"
          sparkPoints="4,21 18,19 36,16 50,18 64,10 76,8"
        />
        <GradientStatCard
          label="Jarayondagi maqsadlar"
          value={stats.inProgressGoals}
          subText={`${stats.remainingTasks} qolgan`}
          icon={Clock}
          gradientClass="bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#1E3A8A]"
          iconBgClass="bg-white/15"
          sparkColor="#93C5FD"
          sparkPoints="4,23 18,17 34,19 48,11 62,14 76,7"
        />
        <GradientStatCard
          label="Bajarilgan vazifalar"
          value={stats.completedTasks}
          subText={`+${weekDone} hafta`}
          icon={ListChecks}
          gradientClass="bg-gradient-to-br from-[#EA580C] via-[#C2410C] to-[#7C2D12]"
          iconBgClass="bg-white/15"
          sparkColor="#FDBA74"
          sparkPoints="4,20 20,16 36,21 52,13 64,15 76,6"
        />
      </section>

      {/* Middle Row: Mening maqsadlarim (Left) + Kalendar (Right) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Left: Mening maqsadlarim */}
        <div className="xl:col-span-8 gt-surface rounded-3xl p-5 sm:p-6 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              Mening maqsadlarim
            </h2>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <div className="relative flex-1 sm:w-48">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => onGlobalSearchChange(e.target.value)}
                  placeholder="Maqsadlarni qidirish..."
                  className="w-full pl-8 pr-7 py-2 rounded-xl text-xs bg-slate-100 dark:bg-[#0F0C24] border border-slate-200 dark:border-violet-400/20 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-violet-500 outline-none transition-colors"
                />
                {globalSearch && (
                  <button
                    type="button"
                    onClick={() => onGlobalSearchChange('')}
                    aria-label="Tozalash"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <select
                aria-label="Kategoriya bo‘yicha filtrlash"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as GoalCategory | 'all')}
                className="px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-[#0F0C24] border border-slate-200 dark:border-violet-400/20 text-slate-700 dark:text-slate-200 focus:border-violet-500 outline-none cursor-pointer"
              >
                <option value="all">Barcha kategoriyalar</option>
                {GOAL_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {displayedGoals.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-center rounded-2xl border border-dashed border-slate-300 dark:border-violet-400/25">
              <div className="w-12 h-12 rounded-2xl bg-violet-500/15 text-violet-500 dark:text-violet-300 flex items-center justify-center mb-3">
                <Target className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {goals.length === 0 ? 'Hali maqsadlar yo‘q' : 'Mos maqsad topilmadi'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
                {goals.length === 0
                  ? 'Yangi maqsad qo‘shish tugmasini bosib rejangizni boshlang.'
                  : 'Qidiruv so‘zi yoki kategoriyani o‘zgartirib ko‘ring.'}
              </p>
              {goals.length === 0 && (
                <button
                  type="button"
                  onClick={onOpenNewGoal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:brightness-110 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Maqsad qo‘shish
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3 flex-1">
              {displayedGoals.map((goal) => {
                const theme = COLOR_MAP[goal.color];
                const cat = CATEGORY_MAP[goal.category];
                const progress = getGoalProgress(goal);
                const remainText = formatRemainingDaysLabel(goal.endDate, progress.isCompleted);

                return (
                  <article
                    key={goal.id}
                    onClick={() => onOpenGoal(goal.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenGoal(goal.id);
                      }
                    }}
                    className="group flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-slate-50/90 dark:bg-[#1E1945]/85 border border-slate-200/80 dark:border-violet-400/15 hover:border-violet-400/50 dark:hover:border-violet-400/45 transition-all duration-200 cursor-pointer"
                  >
                    {/* Gradient rounded icon square */}
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 text-white shadow-lg transition-transform duration-200 group-hover:scale-105"
                      style={{
                        background: `linear-gradient(135deg, ${theme.hex}, ${theme.hexEnd})`,
                        boxShadow: `0 10px 24px -8px ${theme.hex}99`,
                      }}
                    >
                      <GoalIcon icon={goal.icon} className="w-7 h-7" />
                    </div>

                    {/* Details + Progress */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-[15px] font-bold text-slate-900 dark:text-white leading-snug truncate group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors">
                            {goal.title}
                          </h3>
                          {goal.description && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                              {goal.description}
                            </p>
                          )}
                        </div>
                        {goal.important && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleImportant(goal.id);
                            }}
                            title="Muhim maqsad"
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-400/25 shrink-0 cursor-pointer"
                          >
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            Muhim
                          </button>
                        )}
                      </div>

                      {/* Category + Date + Progress Row */}
                      <div className="mt-2.5 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                        <div className="md:col-span-5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className={`font-semibold ${theme.text}`}>{cat.shortLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <CalendarIcon className="w-3 h-3 opacity-75" />
                            {formatCompactDate(goal.startDate)} – {formatCompactDate(goal.endDate)}
                          </span>
                        </div>

                        <div className="md:col-span-7 flex flex-col gap-1">
                          <div className="flex items-center gap-2.5">
                            <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full w-full rounded-full progress-fill-bar ${theme.barGradient}`}
                                style={{ transform: `scaleX(${progress.percent / 100})` }}
                              />
                            </div>
                            <span className="w-10 text-right text-xs font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                              {progress.percent}%
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Check className="w-3 h-3 text-emerald-500" />
                              {progress.completedTasks}/{progress.totalTasks} vazifa
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 ${
                                progress.isCompleted
                                  ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                                  : progress.isOverdue
                                  ? 'text-rose-600 dark:text-rose-400 font-medium'
                                  : ''
                              }`}
                            >
                              <Clock className="w-3 h-3" />
                              {remainText}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div
                      className="flex sm:flex-col items-center justify-end gap-1.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onEditGoal(goal)}
                        aria-label="Tahrirlash"
                        title="Tahrirlash"
                        className="w-8 h-8 rounded-full bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-200 hover:text-violet-600 dark:hover:text-white hover:bg-violet-50 dark:hover:bg-violet-500/30 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteGoal(goal)}
                        aria-label="O‘chirish"
                        title="O‘chirish"
                        className="w-8 h-8 rounded-full bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-200 hover:text-rose-600 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/25 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {goals.length > 4 && (
            <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-white/10 flex justify-end">
              <button
                type="button"
                onClick={() => onNavigate('goals')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-300 hover:underline cursor-pointer"
              >
                Barcha maqsadlarni ko‘rish ({goals.length})
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right: Kalendar + Bugungi vazifalar */}
        <div className="xl:col-span-4 gt-surface rounded-3xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
              Kalendar
            </h2>
            <button
              type="button"
              onClick={goToday}
              className="px-3 py-1 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:brightness-110 transition-all cursor-pointer"
            >
              Bugun
            </button>
          </div>

          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="Oldingi oy"
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
              {UZ_MONTHS[calMonth]} {calYear}
            </span>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Keyingi oy"
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1">
            {UZ_WEEKDAYS_MONDAY_SHORT.map((wd) => (
              <div
                key={wd}
                className="text-center text-[11px] font-medium text-slate-400 dark:text-slate-400 py-1"
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 mb-4">
            {calendarCells.map((cell) => {
              const items = tasksByDate.get(cell.dateKey) || [];
              const isToday = cell.dateKey === today;
              const isSelected = cell.dateKey === selectedDate;
              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateKey)}
                  className={`relative h-9 rounded-full flex flex-col items-center justify-center text-xs font-medium tabular-nums transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-br from-violet-500 to-indigo-600 text-white font-bold shadow-[0_6px_16px_-4px_rgba(124,58,237,0.8)]'
                      : isToday
                      ? 'ring-1 ring-violet-500 text-violet-600 dark:text-violet-300 font-bold'
                      : cell.inCurrentMonth
                      ? 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10'
                      : 'text-slate-300 dark:text-slate-600'
                  }`}
                >
                  <span>{cell.day}</span>
                  {items.length > 0 && !isSelected && (
                    <span className="w-1 h-1 rounded-full bg-violet-400 absolute bottom-1" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tasks for selected date */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 mt-auto">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                {selectedDate === today
                  ? `Bugungi vazifalar (${selectedDayTasks.length})`
                  : `${formatCompactDate(selectedDate)} vazifalari (${selectedDayTasks.length})`}
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="text-[11px] font-semibold text-violet-600 dark:text-violet-300 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
              >
                Barchasi
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {selectedDayTasks.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-3">
                Bu kunga rejalashtirilgan vazifa yo‘q.
              </p>
            ) : (
              <ul className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                {selectedDayTasks.slice(0, 4).map((t) => (
                  <li key={t.taskId} className="flex items-center gap-2.5 text-xs">
                    <button
                      type="button"
                      onClick={() => onToggleTask(t.goalId, t.taskId)}
                      aria-label={t.completed ? 'Bajarilmagan deb belgilash' : 'Bajarilgan deb belgilash'}
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-all cursor-pointer ${
                        t.completed
                          ? 'bg-sky-500 border-sky-500 text-white'
                          : 'border-slate-300 dark:border-violet-300/40 hover:border-violet-400'
                      }`}
                    >
                      {t.completed && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenGoal(t.goalId)}
                      className={`truncate text-left flex-1 cursor-pointer ${
                        t.completed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-700 dark:text-slate-200 hover:text-violet-600 dark:hover:text-violet-300'
                      }`}
                    >
                      {t.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Bottom 3-Column Bento Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Statistika Smooth Spline Area Chart */}
        <div className="lg:col-span-5 gt-surface rounded-3xl p-5 sm:p-6 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
              Statistika
            </h2>
            <div className="flex items-center gap-1 p-1 rounded-full bg-slate-100 dark:bg-[#0F0C24] border border-slate-200 dark:border-violet-400/15">
              {(
                [
                  { id: 'week', label: 'Hafta' },
                  { id: 'month', label: 'Oy' },
                  { id: 'year', label: 'Yil' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setChartPeriod(t.id);
                    setHoveredIdx(null);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    chartPeriod === t.id
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 flex-1">
            <div className="flex-1 min-w-0">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-[132px] overflow-visible"
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <defs>
                  <linearGradient id="gt-area-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.38" />
                    <stop offset="65%" stopColor="#6366F1" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="gt-line-grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#7C3AED" />
                    <stop offset="50%" stopColor="#22D3EE" />
                    <stop offset="100%" stopColor="#38BDF8" />
                  </linearGradient>
                </defs>

                {/* Subtle grid lines */}
                {[0.25, 0.5, 0.75].map((f) => (
                  <line
                    key={f}
                    x1={padX}
                    x2={svgW - padX}
                    y1={padTop + chartH * f}
                    y2={padTop + chartH * f}
                    stroke="currentColor"
                    strokeDasharray="3 4"
                    className="text-slate-200 dark:text-white/10"
                  />
                ))}

                {areaPath && <path d={areaPath} fill="url(#gt-area-grad)" />}
                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="url(#gt-line-grad)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                )}

                {chartCoords.map((pt, i) => {
                  const isActive = i === activeIdx;
                  return (
                    <g
                      key={pt.label + i}
                      onMouseEnter={() => setHoveredIdx(i)}
                      className="cursor-pointer"
                    >
                      <circle cx={pt.x} cy={pt.y} r="12" fill="transparent" />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive ? 5.5 : 3.2}
                        fill={isActive ? '#22D3EE' : '#818CF8'}
                        stroke="#120E2C"
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}

                {activePoint && (
                  <g transform={`translate(${Math.min(Math.max(activePoint.x, 30), svgW - 30)}, ${Math.max(activePoint.y - 24, 2)})`}>
                    <rect
                      x="-22"
                      y="-2"
                      width="44"
                      height="18"
                      rx="9"
                      fill="#06B6D4"
                    />
                    <text
                      x="0"
                      y="10.5"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#061224"
                      className="tabular-nums"
                    >
                      {activePoint.pct}%
                    </text>
                  </g>
                )}
              </svg>

              <div className="flex items-center justify-between px-1 mt-1">
                {chartCoords.map((pt, i) => (
                  <span
                    key={pt.label + i}
                    className={`text-[10px] font-medium ${
                      i === activeIdx
                        ? 'text-cyan-500 dark:text-cyan-300 font-bold'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {chartPeriod === 'year' && i % 2 === 1 ? '' : pt.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Right legend */}
            <div className="hidden sm:flex flex-col gap-3 shrink-0 pl-2 text-xs tabular-nums">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block leading-none">
                    Bajarilgan
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white text-sm">
                    {chartData.donePercent}%
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block leading-none">
                    Qolgan
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white text-sm">
                    {chartData.leftPercent}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Yaqinlashayotgan vazifalar */}
        <div className="lg:col-span-4 gt-surface rounded-3xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-rose-400" />
              Yaqinlashayotgan vazifalar
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="text-xs font-semibold text-violet-600 dark:text-violet-300 hover:underline inline-flex items-center gap-0.5 whitespace-nowrap cursor-pointer"
            >
              Barchasi
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {upcoming.length === 0 ? (
            <div className="flex-1 flex items-center justify-center py-8 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Yaqinlashayotgan vazifalar yo‘q — barchasi bajarilgan!
              </p>
            </div>
          ) : (
            <ul className="space-y-3 flex-1">
              {upcoming.map((item) => {
                const due = formatRelativeDueLabel(item.task.dueDate);
                const theme = COLOR_MAP[item.goalColor];
                return (
                  <li
                    key={item.task.id}
                    className="flex items-center gap-3 p-2 -mx-2 rounded-xl hover:bg-slate-100/80 dark:hover:bg-white/5 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTask(item.goalId, item.task.id)}
                      aria-label="Vazifani bajarilgan deb belgilash"
                      title="Bajarilgan deb belgilash"
                      className={`w-3 h-3 rounded-full shrink-0 transition-transform hover:scale-125 cursor-pointer ${theme.dot}`}
                    />
                    <button
                      type="button"
                      onClick={() => onOpenGoal(item.goalId)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                        {item.task.title}
                      </p>
                    </button>
                    <span
                      className={`text-xs whitespace-nowrap tabular-nums shrink-0 ${
                        due.isOverdue
                          ? 'text-rose-500 font-semibold'
                          : due.isToday
                          ? 'text-violet-600 dark:text-violet-300 font-medium'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {due.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Yutuqlar 3-Badge Card */}
        <div className="lg:col-span-3 gt-surface rounded-3xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              Yutuqlar
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('achievements')}
              className="text-xs font-semibold text-violet-600 dark:text-violet-300 hover:underline inline-flex items-center gap-0.5 whitespace-nowrap cursor-pointer"
            >
              Barchasi
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2.5 flex-1 items-center">
            {showcaseAchievements.map((item) => {
              const { definition, unlocked, unlockedAt } = item;
              const badgePalette =
                definition.id === 'first-goal'
                  ? 'from-amber-300 via-amber-400 to-orange-500 shadow-amber-500/40'
                  : definition.id === 'five-tasks'
                  ? 'from-violet-400 via-indigo-500 to-blue-600 shadow-violet-500/40'
                  : 'from-yellow-300 via-amber-400 to-orange-500 shadow-amber-500/40';

              return (
                <button
                  key={definition.id}
                  type="button"
                  onClick={() => onNavigate('achievements')}
                  className="flex flex-col items-center text-center group cursor-pointer"
                >
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-2 transition-transform duration-200 group-hover:scale-105 ${
                      unlocked
                        ? `bg-gradient-to-br text-white shadow-lg ${badgePalette}`
                        : 'bg-slate-200/80 dark:bg-white/10 text-slate-400 dark:text-slate-500 border border-slate-300/60 dark:border-white/10'
                    }`}
                  >
                    <AchievementIcon icon={definition.icon} className="w-7 h-7" />
                  </div>
                  <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-100 leading-tight line-clamp-2">
                    {definition.title}
                  </p>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 tabular-nums">
                    {unlocked && unlockedAt
                      ? formatCompactDate(toDateKey(new Date(unlockedAt)))
                      : `${item.progressPercent}%`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

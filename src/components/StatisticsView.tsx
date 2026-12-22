import { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Download,
  Target,
} from 'lucide-react';
import { CATEGORY_MAP, COLOR_MAP, type Goal } from '../types/goal';
import {
  computeCategoryBreakdown,
  computeMonthlyData,
  computeOverviewStats,
  computeWeeklyData,
  getGoalProgress,
} from '../utils/stats';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';

interface StatisticsViewProps {
  goals: Goal[];
  onOpenGoal: (goalId: string) => void;
  onExportJson: () => void;
}

function MetricBox({
  label,
  value,
  suffix = '',
  sub,
  icon: Icon,
  iconClass,
}: {
  label: string;
  value: number;
  suffix?: string;
  sub: string;
  icon: typeof Target;
  iconClass: string;
}) {
  const animated = useAnimatedNumber(value);
  return (
    <div className="gt-surface rounded-3xl p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</span>
        <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconClass}`}>
          <Icon className="w-[18px] h-[18px]" />
        </span>
      </div>
      <div className="text-3xl font-bold font-display tabular-nums text-slate-900 dark:text-white leading-none">
        {animated}
        {suffix}
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 tabular-nums">{sub}</p>
    </div>
  );
}

export function StatisticsView({
  goals,
  onOpenGoal,
  onExportJson,
}: StatisticsViewProps) {
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);

  const stats = useMemo(() => computeOverviewStats(goals), [goals]);
  const weekly = useMemo(() => computeWeeklyData(goals), [goals]);
  const monthly = useMemo(() => computeMonthlyData(goals, 6), [goals]);
  const categories = useMemo(() => computeCategoryBreakdown(goals), [goals]);

  const series = period === 'weekly' ? weekly : monthly;
  const maxVal = Math.max(2, ...series.map((p) => Math.max(p.completed, p.scheduled)));
  const totalPeriodDone = series.reduce((s, p) => s + p.completed, 0);
  const totalPeriodPlan = series.reduce((s, p) => s + p.scheduled, 0);

  // Build SVG Donut arcs
  const donutSize = 196;
  const strokeWidth = 26;
  const radius = (donutSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;

  const donutSegments = categories.map((item) => {
    const fraction = stats.totalGoals === 0 ? 0 : item.count / stats.totalGoals;
    const dashLength = fraction * circumference;
    const seg = {
      ...item,
      dashArray: `${dashLength} ${circumference - dashLength}`,
      dashOffset: -runningOffset,
    };
    runningOffset += dashLength;
    return seg;
  });

  const sortedGoals = useMemo(
    () =>
      goals
        .slice()
        .sort((a, b) => getGoalProgress(b).percent - getGoalProgress(a).percent),
    [goals]
  );

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Statistika va tahlil
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Maqsadlaringiz bo‘yicha haftalik, oylik va kategoriyalar kesimidagi natijalar.
          </p>
        </div>

        <button
          type="button"
          onClick={onExportJson}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
        >
          <Download className="w-4 h-4" />
          JSON eksport
        </button>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricBox
          label="Jami maqsadlar"
          value={stats.totalGoals}
          sub={`${stats.importantGoals} ta muhim`}
          icon={Target}
          iconClass="bg-indigo-500/10 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-400"
        />
        <MetricBox
          label="Bajarilgan maqsadlar"
          value={stats.completedGoals}
          sub={
            stats.totalGoals > 0
              ? `Umumiyning ${Math.round((stats.completedGoals / stats.totalGoals) * 100)}% qismi`
              : 'Hali maqsad yo‘q'
          }
          icon={CheckCircle2}
          iconClass="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400"
        />
        <MetricBox
          label="Jarayondagi maqsadlar"
          value={stats.inProgressGoals}
          sub={`${stats.remainingTasks} ta vazifa bajarilmagan`}
          icon={Activity}
          iconClass="bg-blue-500/10 text-blue-600 dark:bg-blue-400/15 dark:text-blue-400"
        />
        <MetricBox
          label="Bajarilgan vazifalar"
          value={stats.completedTasks}
          sub={`O‘rtacha bajarilish: ${stats.overallProgress}%`}
          icon={BarChart3}
          iconClass="bg-violet-500/10 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Weekly / Monthly Bar Chart */}
        <div className="lg:col-span-7 flex flex-col gt-surface rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {period === 'weekly' ? 'Haftalik natijalar' : 'Oylik natijalar (so‘nggi 6 oy)'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {totalPeriodDone} ta bajarilgan · {totalPeriodPlan} ta rejalashtirilgan
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => {
                  setPeriod('weekly');
                  setHoveredIdx(null);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  period === 'weekly'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Haftalik
              </button>
              <button
                type="button"
                onClick={() => {
                  setPeriod('monthly');
                  setHoveredIdx(null);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  period === 'monthly'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Oylik
              </button>
            </div>
          </div>

          <div className="relative flex-1 flex flex-col justify-end min-h-[240px]">
            {/* Subtle horizontal grid lines */}
            <div className="pointer-events-none absolute inset-x-0 top-0 bottom-8 flex flex-col justify-between">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="border-t border-dashed border-slate-200/80 dark:border-slate-800"
                />
              ))}
            </div>

            <div className="relative z-10 flex items-end justify-between gap-2 sm:gap-5 h-[210px] pt-4">
              {series.map((point, idx) => {
                const schedPct = Math.round((point.scheduled / maxVal) * 100);
                const donePct = Math.round((point.completed / maxVal) * 100);
                const isHovered = hoveredIdx === idx;
                return (
                  <div
                    key={point.label + idx}
                    className="relative flex-1 flex flex-col items-center h-full justify-end group"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    {isHovered && (
                      <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-20 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-[11px] font-medium whitespace-nowrap shadow-lg tabular-nums pointer-events-none">
                        {point.label}: {point.completed} bajarildi / {point.scheduled} reja
                      </div>
                    )}
                    <div className="w-full max-w-[52px] flex items-end justify-center gap-1.5 h-full">
                      <div
                        className="w-1/2 max-w-[18px] rounded-t-lg bg-slate-200/90 dark:bg-slate-700/80 transition-all duration-500"
                        style={{ height: `${point.scheduled > 0 ? Math.max(8, schedPct) : 3}%` }}
                      />
                      <div
                        className="w-1/2 max-w-[18px] rounded-t-lg bg-gradient-to-t from-indigo-600 via-violet-500 to-blue-500 transition-all duration-500 group-hover:brightness-110"
                        style={{ height: `${point.completed > 0 ? Math.max(8, donePct) : 3}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 sm:gap-5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
              {series.map((point, idx) => (
                <div key={point.label + idx} className="flex-1 text-center">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {point.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-5 mt-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-r from-indigo-600 to-violet-500" />
              Bajarilgan vazifalar
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-200 dark:bg-slate-700" />
              Rejalashtirilgan
            </span>
          </div>
        </div>

        {/* Category Donut Chart */}
        <div className="lg:col-span-5 flex flex-col gt-surface rounded-3xl p-6">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Kategoriyalar bo‘yicha
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Maqsadlarning yo‘nalishlar bo‘yicha taqsimoti
            </p>
          </div>

          {categories.length === 0 ? (
            <div className="flex-1 flex items-center justify-center py-10 text-sm text-slate-500 dark:text-slate-400">
              Diagramma uchun maqsadlar mavjud emas.
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-6">
              <div className="relative" style={{ width: donutSize, height: donutSize }}>
                <svg
                  width={donutSize}
                  height={donutSize}
                  viewBox={`0 0 ${donutSize} ${donutSize}`}
                  className="-rotate-90"
                >
                  <circle
                    cx={donutSize / 2}
                    cy={donutSize / 2}
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    className="text-slate-100 dark:text-slate-800"
                  />
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.category}
                      cx={donutSize / 2}
                      cy={donutSize / 2}
                      r={radius}
                      fill="none"
                      stroke={seg.hex}
                      strokeWidth={hoveredCat === seg.category ? strokeWidth + 4 : strokeWidth}
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      className="transition-all duration-300 cursor-pointer"
                      onMouseEnter={() => setHoveredCat(seg.category)}
                      onMouseLeave={() => setHoveredCat(null)}
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span className="text-3xl font-bold font-display tabular-nums text-slate-900 dark:text-white leading-none">
                    {hoveredCat
                      ? categories.find((c) => c.category === hoveredCat)?.count ?? stats.totalGoals
                      : stats.totalGoals}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 px-4 truncate max-w-full">
                    {hoveredCat
                      ? categories.find((c) => c.category === hoveredCat)?.shortLabel
                      : 'jami maqsad'}
                  </span>
                </div>
              </div>

              <ul className="w-full space-y-2">
                {categories.map((item) => (
                  <li
                    key={item.category}
                    onMouseEnter={() => setHoveredCat(item.category)}
                    onMouseLeave={() => setHoveredCat(null)}
                    className={`flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-lg text-sm transition-colors cursor-default ${
                      hoveredCat === item.category ? 'bg-slate-50 dark:bg-slate-800/70' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.hex }}
                      />
                      <span className="text-slate-700 dark:text-slate-300 truncate">
                        {item.label}
                      </span>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {item.count} ({item.percent}%)
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Per-goal progress table */}
      {sortedGoals.length > 0 && (
        <div className="gt-surface rounded-3xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Maqsadlar bo‘yicha natijalar
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-left text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-6">Maqsad</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Kategoriya</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Vazifalar</th>
                  <th className="py-3 px-6 w-44 sm:w-56">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sortedGoals.map((goal) => {
                  const p = getGoalProgress(goal);
                  const theme = COLOR_MAP[goal.color];
                  return (
                    <tr
                      key={goal.id}
                      onClick={() => onOpenGoal(goal.id)}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-6 font-medium text-slate-900 dark:text-slate-100">
                        <span className="line-clamp-1">{goal.title}</span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 hidden sm:table-cell whitespace-nowrap">
                        {CATEGORY_MAP[goal.category].shortLabel}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {p.completedTasks}/{p.totalTasks}
                      </td>
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full w-full rounded-full progress-fill-bar ${theme.barGradient}`}
                              style={{ transform: `scaleX(${p.percent / 100})` }}
                            />
                          </div>
                          <span className="w-10 text-right text-xs font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                            {p.percent}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

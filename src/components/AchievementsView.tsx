import { CheckCircle2, Lock, Trophy } from 'lucide-react';
import { COLOR_MAP, type AchievementStatus } from '../types/goal';
import { formatUzbekDateWithYear, toDateKey } from '../utils/date';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import { AchievementIcon } from './GoalIcon';

interface AchievementsViewProps {
  achievements: AchievementStatus[];
}

export function AchievementsView({ achievements }: AchievementsViewProps) {
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalCount = achievements.length;
  const overallPercent = totalCount === 0 ? 0 : Math.round((unlockedCount / totalCount) * 100);
  const animatedUnlocked = useAnimatedNumber(unlockedCount);
  const animatedPercent = useAnimatedNumber(overallPercent);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Yutuqlar
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Har bir muhim qadam uchun maxsus belgi va rag‘batlantiruvchi natijalar.
          </p>
        </div>
      </div>

      {/* Progress Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 text-white p-6 sm:p-7 shadow-lg shadow-indigo-600/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0">
              <Trophy className="w-7 h-7 text-amber-300" />
            </div>
            <div>
              <p className="text-sm text-indigo-100">Ochilgan yutuqlar</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-3xl font-bold font-display tabular-nums leading-none">
                  {animatedUnlocked} / {totalCount}
                </span>
                <span className="text-sm font-mono tabular-nums text-indigo-200">
                  ({animatedPercent}%)
                </span>
              </div>
            </div>
          </div>

          <div className="w-full sm:max-w-xs">
            <div className="h-2.5 w-full rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full w-full rounded-full bg-white progress-fill-bar"
                style={{ transform: `scaleX(${overallPercent / 100})` }}
              />
            </div>
            <p className="text-xs text-indigo-100 mt-2">
              {unlockedCount === totalCount
                ? "Barcha yutuqlar qo‘lga kiritildi — ajoyib natija!"
                : `Yana ${totalCount - unlockedCount} ta yutuq sizni kutmoqda.`}
            </p>
          </div>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {achievements.map((item) => {
          const { definition, unlocked, current, progressPercent, unlockedAt } = item;
          const theme = COLOR_MAP[definition.color];

          return (
            <article
              key={definition.id}
              className={`relative flex flex-col rounded-3xl border p-5 transition-all duration-200 ${
                unlocked
                  ? 'gt-surface hover:-translate-y-0.5 hover:border-violet-400/45'
                  : 'bg-slate-50/70 dark:bg-[#14102E]/60 border-slate-200/60 dark:border-violet-400/10 opacity-85'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform ${
                    unlocked
                      ? `${theme.softBg} ${theme.text} animate-badge-pop`
                      : 'bg-slate-200/70 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                  }`}
                >
                  <AchievementIcon icon={definition.icon} className="w-6 h-6" />
                </div>

                {unlocked ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Ochilgan
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                    <Lock className="w-3.5 h-3.5" />
                    Qulflangan
                  </span>
                )}
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug mb-1.5">
                {definition.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-5 flex-1">
                {definition.description}
              </p>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 mt-auto">
                <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                  <span className="text-slate-500 dark:text-slate-400">
                    {current} / {definition.target} {definition.unitLabel}
                  </span>
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                    {progressPercent}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full w-full rounded-full progress-fill-bar ${
                      unlocked ? theme.barGradient : 'bg-slate-400 dark:bg-slate-600'
                    }`}
                    style={{ transform: `scaleX(${progressPercent / 100})` }}
                  />
                </div>
                {unlocked && unlockedAt && (
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2 tabular-nums">
                    Qo‘lga kiritilgan: {formatUzbekDateWithYear(toDateKey(new Date(unlockedAt)))}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

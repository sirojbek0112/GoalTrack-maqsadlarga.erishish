import {
  ACHIEVEMENT_DEFINITIONS,
  CATEGORY_MAP,
  GOAL_CATEGORIES,
  type AchievementStatus,
  type Goal,
  type GoalCategory,
  type Task,
  type UnlockedAchievementRecord,
} from '../types/goal';
import {
  UZ_MONTHS_SHORT,
  UZ_WEEKDAYS_MONDAY_SHORT,
  getCurrentWeekKeys,
  getTodayKey,
  parseDateKey,
  toDateKey,
} from './date';

export function getGoalProgress(goal: Goal): {
  totalTasks: number;
  completedTasks: number;
  remainingTasks: number;
  percent: number;
  isCompleted: boolean;
  isOverdue: boolean;
} {
  const totalTasks = goal.tasks.length;
  const completedTasks = goal.tasks.filter((t) => t.completed).length;
  const remainingTasks = Math.max(0, totalTasks - completedTasks);
  const percent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  const isCompleted = totalTasks > 0 && completedTasks === totalTasks;
  const today = getTodayKey();
  const isOverdue = !isCompleted && Boolean(goal.endDate) && goal.endDate < today;

  return {
    totalTasks,
    completedTasks,
    remainingTasks,
    percent,
    isCompleted,
    isOverdue,
  };
}

export interface OverviewStats {
  totalGoals: number;
  completedGoals: number;
  inProgressGoals: number;
  importantGoals: number;
  totalTasks: number;
  completedTasks: number;
  remainingTasks: number;
  overallProgress: number;
}

export function computeOverviewStats(goals: Goal[]): OverviewStats {
  let completedGoals = 0;
  let totalTasks = 0;
  let completedTasks = 0;
  let importantGoals = 0;

  for (const goal of goals) {
    const p = getGoalProgress(goal);
    if (p.isCompleted) completedGoals++;
    if (goal.important) importantGoals++;
    totalTasks += p.totalTasks;
    completedTasks += p.completedTasks;
  }

  const totalGoals = goals.length;
  const inProgressGoals = Math.max(0, totalGoals - completedGoals);
  const remainingTasks = Math.max(0, totalTasks - completedTasks);
  const overallProgress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return {
    totalGoals,
    completedGoals,
    inProgressGoals,
    importantGoals,
    totalTasks,
    completedTasks,
    remainingTasks,
    overallProgress,
  };
}

export interface WeeklyDayPoint {
  dateKey: string;
  label: string;
  completed: number;
  scheduled: number;
  isToday: boolean;
}

export function computeWeeklyData(goals: Goal[]): WeeklyDayPoint[] {
  const weekKeys = getCurrentWeekKeys(new Date());
  const today = getTodayKey();

  const allTasks = goals.flatMap((g) => g.tasks);

  return weekKeys.map((dateKey, idx) => {
    const scheduled = allTasks.filter((t) => t.dueDate === dateKey).length;
    const completed = allTasks.filter((t) => {
      if (!t.completed) return false;
      const doneDate = t.completedAt ? toDateKey(new Date(t.completedAt)) : t.dueDate;
      return doneDate === dateKey;
    }).length;

    return {
      dateKey,
      label: UZ_WEEKDAYS_MONDAY_SHORT[idx],
      completed,
      scheduled,
      isToday: dateKey === today,
    };
  });
}

export interface MonthlyChartPoint {
  monthKey: string;
  label: string;
  completed: number;
  scheduled: number;
}

export function computeMonthlyData(goals: Goal[], monthsCount = 6): MonthlyChartPoint[] {
  const now = new Date();
  const allTasks = goals.flatMap((g) => g.tasks);
  const result: MonthlyChartPoint[] = [];

  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const monthKey = `${y}-${m}`;

    const scheduled = allTasks.filter((t) => t.dueDate && t.dueDate.startsWith(monthKey)).length;
    const completed = allTasks.filter((t) => {
      if (!t.completed) return false;
      const doneKey = t.completedAt ? toDateKey(new Date(t.completedAt)) : t.dueDate;
      return doneKey.startsWith(monthKey);
    }).length;

    result.push({
      monthKey,
      label: UZ_MONTHS_SHORT[d.getMonth()],
      completed,
      scheduled,
    });
  }

  return result;
}

export function computeYearlyData(goals: Goal[]): MonthlyChartPoint[] {
  const year = new Date().getFullYear();
  const allTasks = goals.flatMap((g) => g.tasks);
  const result: MonthlyChartPoint[] = [];

  for (let mIdx = 0; mIdx < 12; mIdx++) {
    const m = String(mIdx + 1).padStart(2, '0');
    const monthKey = `${year}-${m}`;
    const scheduled = allTasks.filter((t) => t.dueDate && t.dueDate.startsWith(monthKey)).length;
    const completed = allTasks.filter((t) => {
      if (!t.completed) return false;
      const doneKey = t.completedAt ? toDateKey(new Date(t.completedAt)) : t.dueDate;
      return doneKey.startsWith(monthKey);
    }).length;
    result.push({
      monthKey,
      label: UZ_MONTHS_SHORT[mIdx],
      completed,
      scheduled,
    });
  }

  return result;
}

export function formatRemainingDaysLabel(endDate: string, isCompleted: boolean): string {
  if (isCompleted) return 'Yakunlandi!';
  if (!endDate) return '';
  const today = parseDateKey(getTodayKey()).getTime();
  const end = parseDateKey(endDate).getTime();
  const diffDays = Math.round((end - today) / 86400000);
  if (diffDays < 0) return `${Math.abs(diffDays)} kun o‘tgan`;
  if (diffDays === 0) return 'Bugun oxirgi kun';
  if (diffDays >= 60) {
    const months = Math.round(diffDays / 30);
    return `${months} oy qoldi`;
  }
  return `${diffDays} kun qoldi`;
}

export interface CategoryBreakdownItem {
  category: GoalCategory;
  label: string;
  shortLabel: string;
  count: number;
  completedTasks: number;
  totalTasks: number;
  percent: number;
  hex: string;
}

export function computeCategoryBreakdown(goals: Goal[]): CategoryBreakdownItem[] {
  const palette: Record<GoalCategory, string> = {
    talim: '#6366F1',
    sport: '#10B981',
    shaxsiy: '#8B5CF6',
    ish: '#3B82F6',
    kitob: '#F59E0B',
    boshqa: '#06B6D4',
  };

  const totalGoals = goals.length;

  return GOAL_CATEGORIES.map((cat) => {
    const catGoals = goals.filter((g) => g.category === cat.id);
    const totalTasks = catGoals.reduce((sum, g) => sum + g.tasks.length, 0);
    const completedTasks = catGoals.reduce(
      (sum, g) => sum + g.tasks.filter((t) => t.completed).length,
      0
    );
    return {
      category: cat.id,
      label: CATEGORY_MAP[cat.id].label,
      shortLabel: cat.shortLabel,
      count: catGoals.length,
      completedTasks,
      totalTasks,
      percent: totalGoals === 0 ? 0 : Math.round((catGoals.length / totalGoals) * 100),
      hex: palette[cat.id],
    };
  }).filter((item) => item.count > 0);
}

export interface UpcomingTaskItem {
  goalId: string;
  goalTitle: string;
  goalColor: Goal['color'];
  goalIcon: Goal['icon'];
  task: Task;
}

export function getUpcomingTasks(goals: Goal[], limit = 6): UpcomingTaskItem[] {
  const items: UpcomingTaskItem[] = [];

  for (const goal of goals) {
    for (const task of goal.tasks) {
      if (!task.completed) {
        items.push({
          goalId: goal.id,
          goalTitle: goal.title,
          goalColor: goal.color,
          goalIcon: goal.icon,
          task,
        });
      }
    }
  }

  return items
    .sort((a, b) => {
      const da = parseDateKey(a.task.dueDate).getTime();
      const db = parseDateKey(b.task.dueDate).getTime();
      return da - db;
    })
    .slice(0, limit);
}

export function evaluateAchievements(
  goals: Goal[],
  savedRecords: UnlockedAchievementRecord[]
): AchievementStatus[] {
  const overview = computeOverviewStats(goals);
  const weekKeys = new Set(getCurrentWeekKeys(new Date()));
  const savedMap = new Map(savedRecords.map((r) => [r.id, r.unlockedAt]));

  const weeklyTasks = goals
    .flatMap((g) => g.tasks)
    .filter((t) => weekKeys.has(t.dueDate));
  const weeklyPlanDone =
    weeklyTasks.length > 0 && weeklyTasks.every((t) => t.completed);

  const completedImportantGoals = goals.filter(
    (g) => g.important && getGoalProgress(g).isCompleted
  ).length;

  return ACHIEVEMENT_DEFINITIONS.map((def) => {
    let current = 0;
    let unlocked = false;

    switch (def.id) {
      case 'first-goal':
        current = overview.totalGoals;
        unlocked = current >= 1;
        break;
      case 'first-task':
        current = overview.completedTasks;
        unlocked = current >= 1;
        break;
      case 'five-tasks':
        current = overview.completedTasks;
        unlocked = current >= 5;
        break;
      case 'weekly-plan':
        current = weeklyPlanDone ? 1 : 0;
        unlocked = weeklyPlanDone;
        break;
      case 'complete-goal':
        current = overview.completedGoals;
        unlocked = current >= 1;
        break;
      case 'ten-tasks':
        current = overview.completedTasks;
        unlocked = current >= 10;
        break;
      case 'important-goal':
        current = completedImportantGoals;
        unlocked = current >= 1;
        break;
      case 'three-goals':
        current = overview.completedGoals;
        unlocked = current >= 3;
        break;
    }

    // Once earned, keep record unlocked status visible if previously saved
    const previouslySaved = savedMap.get(def.id);
    const finalUnlocked = unlocked || Boolean(previouslySaved);
    const clampedCurrent = finalUnlocked ? Math.max(current, def.target) : Math.min(current, def.target);
    const progressPercent = Math.min(100, Math.round((clampedCurrent / def.target) * 100));

    return {
      definition: def,
      unlocked: finalUnlocked,
      current: clampedCurrent,
      progressPercent,
      unlockedAt: previouslySaved,
    };
  });
}

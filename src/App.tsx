import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  CalendarDays,
  Download,
  Home,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import type {
  AppPage,
  Goal,
  Task,
  UnlockedAchievementRecord,
  UserProfile,
} from './types/goal';
import { generateId, getTodayKey } from './utils/date';
import {
  exportGoalsToJson,
  loadGoals,
  loadProfile,
  loadTheme,
  loadUnlockedAchievements,
  parseImportedJson,
  saveGoals,
  saveProfile,
  saveTheme,
  saveUnlockedAchievements,
} from './utils/storage';
import {
  computeOverviewStats,
  computeWeeklyData,
  evaluateAchievements,
  getGoalProgress,
} from './utils/stats';
import { DashboardView } from './components/DashboardView';
import { GoalsView } from './components/GoalsView';
import { CalendarView } from './components/CalendarView';
import { StatisticsView } from './components/StatisticsView';
import { AchievementsView } from './components/AchievementsView';
import { SettingsView } from './components/SettingsView';
import { GoalModal, type GoalFormPayload } from './components/GoalModal';
import { TaskModal } from './components/TaskModal';
import { GoalDetailDrawer } from './components/GoalDetailDrawer';
import { ConfettiOverlay } from './components/ConfettiOverlay';
import { ConfirmDialog } from './components/ConfirmDialog';

const NAV_ITEMS: { id: AppPage; label: string; mobileLabel: string; icon: typeof Home }[] = [
  { id: 'dashboard', label: 'Bosh sahifa', mobileLabel: 'Asosiy', icon: Home },
  { id: 'goals', label: 'Maqsadlar', mobileLabel: 'Maqsad', icon: Target },
  { id: 'calendar', label: 'Kalendar', mobileLabel: 'Kalendar', icon: CalendarDays },
  { id: 'stats', label: 'Statistika', mobileLabel: 'Stat', icon: BarChart3 },
  { id: 'achievements', label: 'Yutuqlar', mobileLabel: 'Yutuq', icon: Trophy },
  { id: 'settings', label: 'Sozlamalar', mobileLabel: 'Sozlama', icon: Settings },
];

interface ToastState {
  id: string;
  title: string;
  subtitle?: string;
  kind: 'info' | 'achievement' | 'undo';
  onUndo?: () => void;
}

export default function App() {
  const [page, setPage] = useState<AppPage>('dashboard');
  const [goals, setGoals] = useState<Goal[]>(() => loadGoals());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [unlockedRecords, setUnlockedRecords] = useState<UnlockedAchievementRecord[]>(() =>
    loadUnlockedAchievements()
  );
  const [globalSearch, setGlobalSearch] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  // Active modals & drawers
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskDefaultDate, setTaskDefaultDate] = useState<string | undefined>(undefined);
  const [editingTaskCtx, setEditingTaskCtx] = useState<{ goalId: string; task: Task } | null>(null);

  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [celebratingGoal, setCelebratingGoal] = useState<Goal | null>(null);
  const [goalPendingDelete, setGoalPendingDelete] = useState<Goal | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const hasInitializedAchievements = useRef(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveGoals(goals);
  }, [goals]);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveUnlockedAchievements(unlockedRecords);
  }, [unlockedRecords]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    if (notifOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [notifOpen]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (next: Omit<ToastState, 'id'>, durationMs = 3600) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ ...next, id: generateId() });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, durationMs);
  };

  const overviewStats = useMemo(() => computeOverviewStats(goals), [goals]);
  const weeklyData = useMemo(() => computeWeeklyData(goals), [goals]);
  const weeklyDone = weeklyData.reduce((s, d) => s + d.completed, 0);
  const weeklyScheduled = weeklyData.reduce((s, d) => s + d.scheduled, 0);
  const weeklyPercent =
    weeklyScheduled === 0
      ? overviewStats.overallProgress
      : Math.min(100, Math.round((weeklyDone / Math.max(weeklyDone, weeklyScheduled)) * 100));

  // Evaluate achievements
  const achievements = useMemo(
    () => evaluateAchievements(goals, unlockedRecords),
    [goals, unlockedRecords]
  );

  useEffect(() => {
    const savedIds = new Set(unlockedRecords.map((r) => r.id));
    const newlyUnlocked = achievements.filter(
      (a) => a.unlocked && !savedIds.has(a.definition.id)
    );

    if (newlyUnlocked.length > 0) {
      const nowIso = new Date().toISOString();
      setUnlockedRecords((prev) => [
        ...prev,
        ...newlyUnlocked.map((a) => ({ id: a.definition.id, unlockedAt: nowIso })),
      ]);

      if (hasInitializedAchievements.current) {
        const first = newlyUnlocked[0].definition;
        showToast(
          {
            kind: 'achievement',
            title: `Yangi yutuq: ${first.title}!`,
            subtitle:
              newlyUnlocked.length > 1
                ? `Yana ${newlyUnlocked.length - 1} ta yutuq ochildi.`
                : first.description,
          },
          4500
        );
      }
    }

    if (!hasInitializedAchievements.current) {
      hasInitializedAchievements.current = true;
    }
  }, [achievements, unlockedRecords]);

  // Real notifications derived from today's / overdue tasks
  const notifications = useMemo(() => {
    const today = getTodayKey();
    const list: { id: string; title: string; subtitle: string; goalId: string; kind: 'today' | 'overdue' | 'done' }[] = [];

    for (const g of goals) {
      for (const t of g.tasks) {
        if (!t.completed && t.dueDate === today) {
          list.push({
            id: `today-${t.id}`,
            title: t.title,
            subtitle: `Bugungi vazifa · ${g.title}`,
            goalId: g.id,
            kind: 'today',
          });
        } else if (!t.completed && t.dueDate && t.dueDate < today) {
          list.push({
            id: `over-${t.id}`,
            title: t.title,
            subtitle: `Muddati o‘tgan · ${g.title}`,
            goalId: g.id,
            kind: 'overdue',
          });
        }
      }
    }

    return list.slice(0, 6);
  }, [goals]);

  const selectedGoal = useMemo(
    () => goals.find((g) => g.id === selectedGoalId) || null,
    [goals, selectedGoalId]
  );

  // Handlers
  const handleOpenNewGoal = () => {
    setEditingGoal(null);
    setGoalModalOpen(true);
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setGoalModalOpen(true);
  };

  const handleSaveGoal = (payload: GoalFormPayload) => {
    if (editingGoal) {
      setGoals((prev) =>
        prev.map((g) =>
          g.id === editingGoal.id
            ? {
                ...g,
                title: payload.title,
                description: payload.description,
                category: payload.category,
                color: payload.color,
                icon: payload.icon,
                startDate: payload.startDate,
                endDate: payload.endDate,
                important: payload.important,
              }
            : g
        )
      );
      showToast({ kind: 'info', title: 'Maqsad muvaffaqiyatli yangilandi!' });
    } else {
      const newGoal: Goal = {
        id: generateId(),
        title: payload.title,
        description: payload.description,
        category: payload.category,
        color: payload.color,
        icon: payload.icon,
        startDate: payload.startDate,
        endDate: payload.endDate,
        important: payload.important,
        tasks: [],
        createdAt: new Date().toISOString(),
      };
      setGoals((prev) => [newGoal, ...prev]);
      setSelectedGoalId(newGoal.id);
      showToast({
        kind: 'info',
        title: 'Maqsad muvaffaqiyatli saqlandi!',
        subtitle: 'Endi unga vazifalar biriktirishingiz mumkin.',
      });
    }
    setGoalModalOpen(false);
    setEditingGoal(null);
  };

  const handleConfirmDeleteGoal = () => {
    if (!goalPendingDelete) return;
    const deletedTitle = goalPendingDelete.title;
    setGoals((prev) => prev.filter((g) => g.id !== goalPendingDelete.id));
    if (selectedGoalId === goalPendingDelete.id) {
      setSelectedGoalId(null);
    }
    setGoalPendingDelete(null);
    showToast({ kind: 'info', title: `«${deletedTitle}» o‘chirildi.` });
  };

  const handleToggleImportant = (goalId: string) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === goalId ? { ...g, important: !g.important } : g))
    );
  };

  const handleAddTask = (goalId: string, title: string, dueDate: string) => {
    const newTask: Task = {
      id: generateId(),
      title,
      completed: false,
      dueDate,
      createdAt: new Date().toISOString(),
    };
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? { ...g, completedAt: undefined, tasks: [...g.tasks, newTask] }
          : g
      )
    );
  };

  const handleOpenNewTask = (dueDate?: string) => {
    setEditingTaskCtx(null);
    setTaskDefaultDate(dueDate);
    setTaskModalOpen(true);
  };

  const handleOpenEditTask = (goalId: string, task: Task) => {
    setEditingTaskCtx({ goalId, task });
    setTaskDefaultDate(undefined);
    setTaskModalOpen(true);
  };

  const handleSaveTaskModal = (payload: {
    goalId: string;
    title: string;
    dueDate: string;
    taskId?: string;
  }) => {
    if (payload.taskId) {
      setGoals((prev) =>
        prev.map((g) =>
          g.id === payload.goalId
            ? {
                ...g,
                tasks: g.tasks.map((t) =>
                  t.id === payload.taskId
                    ? { ...t, title: payload.title, dueDate: payload.dueDate }
                    : t
                ),
              }
            : g
        )
      );
      showToast({ kind: 'info', title: 'Vazifa yangilandi.' });
    } else {
      handleAddTask(payload.goalId, payload.title, payload.dueDate);
      showToast({ kind: 'info', title: 'Yangi vazifa qo‘shildi.' });
    }
    setTaskModalOpen(false);
    setEditingTaskCtx(null);
  };

  const handleToggleTask = (goalId: string, taskId: string) => {
    const currentGoal = goals.find((g) => g.id === goalId);
    if (!currentGoal) return;

    const wasCompleted = getGoalProgress(currentGoal).isCompleted;
    const updatedTasks = currentGoal.tasks.map((t) => {
      if (t.id !== taskId) return t;
      const nextDone = !t.completed;
      return {
        ...t,
        completed: nextDone,
        completedAt: nextDone ? new Date().toISOString() : undefined,
      };
    });

    const nextGoal: Goal = {
      ...currentGoal,
      tasks: updatedTasks,
    };
    const nowCompleted = getGoalProgress(nextGoal).isCompleted;
    nextGoal.completedAt = nowCompleted ? new Date().toISOString() : undefined;

    setGoals((prev) => prev.map((g) => (g.id === goalId ? nextGoal : g)));

    if (!wasCompleted && nowCompleted) {
      window.setTimeout(() => {
        setCelebratingGoal(nextGoal);
      }, 180);
    }
  };

  const handleDeleteTask = (goalId: string, taskId: string) => {
    const parent = goals.find((g) => g.id === goalId);
    const removed = parent?.tasks.find((t) => t.id === taskId);
    if (!removed) return;

    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? { ...g, tasks: g.tasks.filter((t) => t.id !== taskId) }
          : g
      )
    );

    showToast(
      {
        kind: 'undo',
        title: 'Vazifa o‘chirildi.',
        onUndo: () => {
          setGoals((prev) =>
            prev.map((g) =>
              g.id === goalId
                ? { ...g, tasks: [...g.tasks, removed] }
                : g
            )
          );
          setToast(null);
        },
      },
      4500
    );
  };

  const handleExportJson = () => {
    exportGoalsToJson(goals, unlockedRecords, profile);
    showToast({
      kind: 'info',
      title: 'Ma’lumotlar JSON faylga yuklandi.',
    });
  };

  const handleImportJson = (rawText: string) => {
    const parsed = parseImportedJson(rawText);
    if (!parsed) {
      showToast({
        kind: 'info',
        title: 'Fayl formati noto‘g‘ri.',
        subtitle: 'Iltimos, GoalTrack JSON eksport faylini tanlang.',
      });
      return;
    }
    setGoals(parsed.goals);
    if (parsed.achievements) setUnlockedRecords(parsed.achievements);
    if (parsed.profile) setProfile(parsed.profile);
    showToast({
      kind: 'info',
      title: `${parsed.goals.length} ta maqsad muvaffaqiyatli yuklandi!`,
    });
  };

  const handleNavigate = (next: AppPage) => {
    setPage(next);
    setMobileMenuOpen(false);
    setNotifOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCelebrateLatestCompleted = () => {
    const completed = goals.find((g) => getGoalProgress(g).isCompleted);
    if (completed) {
      setCelebratingGoal(completed);
    }
  };

  // Sidebar radial gauge math
  const gaugeR = 36;
  const gaugeC = 2 * Math.PI * gaugeR;
  const gaugeOffset = gaugeC - (weeklyPercent / 100) * gaugeC;

  const displayName = profile.name.trim() || 'Profilim';
  const initials = (profile.name.trim() || 'G').slice(0, 1).toUpperCase();

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full px-4 py-5 select-none">
      {/* Brand header */}
      <button
        type="button"
        onClick={() => handleNavigate('dashboard')}
        className="flex items-center gap-3 px-1.5 mb-7 text-left cursor-pointer group"
      >
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-fuchsia-500 via-violet-600 to-blue-600 flex items-center justify-center text-white shadow-[0_0_24px_rgba(139,92,246,0.6)] shrink-0 transition-transform group-hover:scale-105">
          <Target className="w-5 h-5 stroke-[2.4]" />
        </div>
        <div className="min-w-0">
          <span className="block text-lg font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
            GoalTrack
          </span>
          <span className="block text-[11px] text-slate-500 dark:text-violet-300/75 mt-1 truncate">
            Orzular sari qadam!
          </span>
        </div>
      </button>

      {/* Navigation items */}
      <nav aria-label="Asosiy menyu" className="space-y-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-[#5B3FF6] to-[#7C3AED] text-white shadow-[0_8px_22px_-6px_rgba(109,40,217,0.85)]'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-white' : 'text-slate-400 dark:text-violet-300/70'}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Weekly Progress Donut Card */}
      <div className="mt-6 rounded-2xl p-4 bg-slate-50 dark:bg-[#1A1540]/85 border border-slate-200/80 dark:border-violet-400/20 text-center">
        <div className="relative mx-auto w-[92px] h-[92px] flex items-center justify-center">
          <svg width="92" height="92" viewBox="0 0 92 92" className="-rotate-90">
            <defs>
              <linearGradient id="gt-gauge-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2DD4BF" />
                <stop offset="55%" stopColor="#22D3EE" />
                <stop offset="100%" stopColor="#818CF8" />
              </linearGradient>
            </defs>
            <circle
              cx="46"
              cy="46"
              r={gaugeR}
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-slate-200 dark:text-white/10"
            />
            <circle
              cx="46"
              cy="46"
              r={gaugeR}
              fill="none"
              stroke="url(#gt-gauge-grad)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={gaugeC}
              strokeDashoffset={gaugeOffset}
              className="transition-all duration-700"
            />
          </svg>
          <span className="absolute text-lg font-bold font-display tabular-nums text-slate-900 dark:text-white">
            {weeklyPercent}%
          </span>
        </div>
        <p className="text-xs font-semibold text-slate-800 dark:text-white mt-2">
          Haftalik progress
        </p>
        <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-nums">
          {weeklyDone}/{weeklyScheduled || overviewStats.totalTasks} vazifa bajarilgan
        </p>
      </div>

      {/* Bottom section: Light/Dark Switch + Profile + Export */}
      <div className="mt-auto pt-5 space-y-3">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-slate-100 dark:bg-[#0C0920] border border-slate-200 dark:border-violet-400/20">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              theme === 'light'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            Light
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            Dark
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleNavigate('settings')}
          className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors text-left cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-blue-500 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-sm">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate leading-tight">
              {displayName}
            </p>
            <p className="text-[11px] text-amber-600 dark:text-amber-300 truncate leading-tight mt-0.5">
              {profile.roleLabel}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={handleExportJson}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-violet-400/20 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          JSON eksport
        </button>
      </div>
    </div>
  );

  return (
    <div
      className={`min-h-screen flex text-slate-900 dark:text-slate-100 transition-colors duration-200 ${
        theme === 'dark' ? 'cosmic-canvas-dark' : 'cosmic-canvas-light'
      }`}
    >
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-[248px] shrink-0 gt-sidebar-surface sticky top-0 h-screen overflow-y-auto z-20">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm animate-fade-in flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-[264px] max-w-[82vw] h-full bg-white dark:bg-[#120E2C] border-r border-slate-200 dark:border-violet-400/20 overflow-y-auto animate-slide-left relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Menyuni yopish"
              className="absolute top-4 right-3 p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Search & Utility Bar */}
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 lg:px-7 flex items-center justify-between gap-3 sm:gap-4 bg-[#F3F2FC]/80 dark:bg-[#0B091A]/75 backdrop-blur-md border-b border-slate-200/70 dark:border-violet-400/10">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Menyu"
              className="lg:hidden w-9 h-9 rounded-xl bg-white dark:bg-[#171336] border border-slate-200 dark:border-violet-400/20 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Wide rounded search bar */}
            <div className="relative flex-1 max-w-xl">
              <Search className="w-4 h-4 text-slate-400 dark:text-violet-300/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  if (page !== 'dashboard' && page !== 'goals') {
                    setPage('goals');
                  }
                }}
                placeholder="Maqsadlarni qidirish... (masalan: o‘qish, sport)"
                className="w-full pl-10 pr-9 py-2 rounded-full text-sm bg-white dark:bg-[#1A1640]/90 border border-slate-200 dark:border-violet-400/20 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400/80 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none transition-all"
              />
              {globalSearch && (
                <button
                  type="button"
                  onClick={() => setGlobalSearch('')}
                  aria-label="Qidiruvni tozalash"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Notifications bell */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Bildirishnomalar"
                title="Bildirishnomalar"
                className="relative w-9 h-9 rounded-full bg-white dark:bg-[#1A1640] border border-slate-200 dark:border-violet-400/20 text-slate-600 dark:text-violet-200 hover:bg-slate-100 dark:hover:bg-violet-500/25 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                    {notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-white dark:bg-[#18143B] border border-slate-200 dark:border-violet-400/25 shadow-2xl overflow-hidden animate-scale-in z-40">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-white/10 flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      Bildirishnomalar
                    </span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {notifications.length} ta faol
                    </span>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="px-4 py-6 text-xs text-center text-slate-500 dark:text-slate-400">
                      Bugungi barcha vazifalar bajarilgan!
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-100 dark:divide-white/5 max-h-72 overflow-y-auto">
                      {notifications.map((n) => (
                        <li key={n.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedGoalId(n.goalId);
                              setNotifOpen(false);
                            }}
                            className="w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
                          >
                            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                              {n.title}
                            </p>
                            <p
                              className={`text-[11px] mt-0.5 truncate ${
                                n.kind === 'overdue'
                                  ? 'text-rose-500 font-medium'
                                  : 'text-violet-600 dark:text-violet-300'
                              }`}
                            >
                              {n.subtitle}
                            </p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Settings gear button */}
            <button
              type="button"
              onClick={() => handleNavigate('settings')}
              aria-label="Sozlamalar"
              title="Sozlamalar"
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                page === 'settings'
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-violet-500'
                  : 'bg-white dark:bg-[#1A1640] border-slate-200 dark:border-violet-400/20 text-slate-600 dark:text-violet-200 hover:bg-slate-100 dark:hover:bg-violet-500/25'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 pt-5 pb-24 lg:pb-10">
          {page === 'dashboard' && (
            <DashboardView
              key="dashboard"
              goals={goals}
              profile={profile}
              achievements={achievements}
              globalSearch={globalSearch}
              onGlobalSearchChange={setGlobalSearch}
              onOpenNewGoal={handleOpenNewGoal}
              onOpenGoal={(id) => setSelectedGoalId(id)}
              onToggleImportant={handleToggleImportant}
              onEditGoal={handleEditGoal}
              onDeleteGoal={(g) => setGoalPendingDelete(g)}
              onToggleTask={handleToggleTask}
              onNavigate={handleNavigate}
              onCelebrateCompleted={handleCelebrateLatestCompleted}
            />
          )}
          {page === 'goals' && (
            <GoalsView
              key="goals"
              goals={goals}
              externalSearch={globalSearch}
              onExternalSearchChange={setGlobalSearch}
              onOpenNewGoal={handleOpenNewGoal}
              onOpenGoal={(id) => setSelectedGoalId(id)}
              onToggleImportant={handleToggleImportant}
              onEditGoal={handleEditGoal}
              onDeleteGoal={(g) => setGoalPendingDelete(g)}
            />
          )}
          {page === 'calendar' && (
            <CalendarView
              key="calendar"
              goals={goals}
              onToggleTask={handleToggleTask}
              onAddTaskForDate={(dateKey) => handleOpenNewTask(dateKey)}
              onEditTask={handleOpenEditTask}
              onDeleteTask={handleDeleteTask}
              onOpenGoal={(id) => setSelectedGoalId(id)}
            />
          )}
          {page === 'stats' && (
            <StatisticsView
              key="stats"
              goals={goals}
              onOpenGoal={(id) => setSelectedGoalId(id)}
              onExportJson={handleExportJson}
            />
          )}
          {page === 'achievements' && (
            <AchievementsView key="achievements" achievements={achievements} />
          )}
          {page === 'settings' && (
            <SettingsView
              key="settings"
              profile={profile}
              theme={theme}
              totalGoals={goals.length}
              onSaveProfile={(next) => {
                setProfile(next);
                showToast({ kind: 'info', title: 'Profil sozlamalari saqlandi!' });
              }}
              onChangeTheme={setTheme}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onClearAllData={() => setConfirmClearAll(true)}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobil menyu"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 dark:bg-[#120E2C]/95 backdrop-blur-md border-t border-slate-200 dark:border-violet-400/20 px-1 flex items-center justify-around"
      >
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full min-w-0 transition-colors cursor-pointer ${
                active
                  ? 'text-violet-600 dark:text-violet-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.3]' : ''}`} />
              <span className="text-[10px] font-medium truncate max-w-full px-0.5">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Drawers */}
      <GoalModal
        open={goalModalOpen}
        editingGoal={editingGoal}
        onClose={() => {
          setGoalModalOpen(false);
          setEditingGoal(null);
        }}
        onSave={handleSaveGoal}
      />

      <TaskModal
        open={taskModalOpen}
        goals={goals}
        defaultGoalId={selectedGoalId || undefined}
        defaultDueDate={taskDefaultDate}
        editingTask={editingTaskCtx}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTaskCtx(null);
        }}
        onSave={handleSaveTaskModal}
      />

      <GoalDetailDrawer
        goal={selectedGoal}
        onClose={() => setSelectedGoalId(null)}
        onToggleImportant={handleToggleImportant}
        onEditGoal={handleEditGoal}
        onDeleteGoal={(g) => setGoalPendingDelete(g)}
        onAddTask={handleAddTask}
        onToggleTask={handleToggleTask}
        onEditTask={handleOpenEditTask}
        onDeleteTask={handleDeleteTask}
      />

      <ConfirmDialog
        open={Boolean(goalPendingDelete)}
        title="Maqsadni o‘chirish"
        description={
          goalPendingDelete
            ? `«${goalPendingDelete.title}» maqsadi va uning ${goalPendingDelete.tasks.length} ta vazifasi butunlay o‘chiriladi. Davom etasizmi?`
            : ''
        }
        onConfirm={handleConfirmDeleteGoal}
        onCancel={() => setGoalPendingDelete(null)}
      />

      <ConfirmDialog
        open={confirmClearAll}
        title="Barcha maqsadlarni tozalash"
        description="LocalStorage xotirasidagi barcha maqsadlar va vazifalar o‘chiriladi. Avval JSON eksport qilib olishni tavsiya etamiz."
        confirmLabel="Tozalash"
        onConfirm={() => {
          setGoals([]);
          setUnlockedRecords([]);
          setSelectedGoalId(null);
          setConfirmClearAll(false);
          showToast({ kind: 'info', title: 'Barcha maqsadlar tozalandi.' });
        }}
        onCancel={() => setConfirmClearAll(false)}
      />

      <ConfettiOverlay
        goal={celebratingGoal}
        completedGoalsCount={overviewStats.completedGoals}
        onClose={() => setCelebratingGoal(null)}
      />

      {/* Emerald Success / Achievement Toast */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 lg:bottom-6 left-4 right-4 sm:right-auto sm:left-6 z-50 rounded-2xl shadow-2xl px-4 py-3 flex items-center gap-3 animate-toast-in sm:max-w-sm border ${
            toast.kind === 'achievement'
              ? 'bg-gradient-to-r from-[#2D1A6E] to-[#1E1B4B] border-amber-400/40 text-white'
              : 'bg-gradient-to-r from-emerald-600/95 to-teal-700/95 border-emerald-400/40 text-white'
          }`}
        >
          {toast.kind === 'achievement' ? (
            <div className="w-8 h-8 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
          ) : (
            <div className="w-7 h-7 rounded-full bg-white/20 text-white flex items-center justify-center shrink-0">
              <Target className="w-4 h-4" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold leading-snug">{toast.title}</p>
            {toast.subtitle && (
              <p className="text-xs text-white/80 mt-0.5 leading-relaxed">
                {toast.subtitle}
              </p>
            )}
          </div>
          {toast.kind === 'undo' && toast.onUndo && (
            <button
              type="button"
              onClick={toast.onUndo}
              className="text-xs font-semibold text-white underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Bekor
            </button>
          )}
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Yopish"
            className="text-white/75 hover:text-white p-0.5 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

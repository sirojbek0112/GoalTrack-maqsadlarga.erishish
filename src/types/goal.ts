export type GoalCategory =
  | 'talim'
  | 'sport'
  | 'shaxsiy'
  | 'ish'
  | 'kitob'
  | 'boshqa';

export type GoalColor =
  | 'indigo'
  | 'violet'
  | 'blue'
  | 'cyan'
  | 'emerald'
  | 'rose'
  | 'amber';

export type GoalIconKey =
  | 'target'
  | 'graduation-cap'
  | 'dumbbell'
  | 'brain'
  | 'briefcase'
  | 'book-open'
  | 'rocket'
  | 'heart'
  | 'code'
  | 'trophy'
  | 'compass'
  | 'flame';

export type AppPage = 'dashboard' | 'goals' | 'calendar' | 'stats' | 'achievements' | 'settings';

export interface UserProfile {
  name: string;
  quote: string;
  roleLabel: string;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  dueDate: string; // YYYY-MM-DD
  createdAt: string; // ISO string
  completedAt?: string; // ISO string
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: GoalCategory;
  color: GoalColor;
  icon: GoalIconKey;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  important: boolean;
  tasks: Task[];
  createdAt: string; // ISO string
  completedAt?: string; // ISO string
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  icon: 'flag' | 'check-circle' | 'zap' | 'calendar-check' | 'trophy' | 'award' | 'star' | 'crown';
  color: GoalColor;
  target: number;
  unitLabel: string;
}

export interface AchievementStatus {
  definition: AchievementDefinition;
  unlocked: boolean;
  current: number;
  progressPercent: number;
  unlockedAt?: string;
}

export interface UnlockedAchievementRecord {
  id: string;
  unlockedAt: string;
}

export const GOAL_CATEGORIES: {
  id: GoalCategory;
  label: string;
  shortLabel: string;
  defaultIcon: GoalIconKey;
  defaultColor: GoalColor;
}[] = [
  { id: 'talim', label: "Ta'lim", shortLabel: "Ta'lim", defaultIcon: 'graduation-cap', defaultColor: 'indigo' },
  { id: 'sport', label: "Sport va sog‘lom turmush", shortLabel: 'Sport', defaultIcon: 'dumbbell', defaultColor: 'emerald' },
  { id: 'shaxsiy', label: 'Shaxsiy rivojlanish', shortLabel: 'Shaxsiy', defaultIcon: 'brain', defaultColor: 'violet' },
  { id: 'ish', label: 'Ish va loyihalar', shortLabel: 'Ish', defaultIcon: 'briefcase', defaultColor: 'blue' },
  { id: 'kitob', label: "Kitob o‘qish", shortLabel: "Kitob o‘qish", defaultIcon: 'book-open', defaultColor: 'amber' },
  { id: 'boshqa', label: 'Boshqa maqsadlar', shortLabel: 'Boshqa', defaultIcon: 'target', defaultColor: 'cyan' },
];

export const CATEGORY_MAP: Record<GoalCategory, (typeof GOAL_CATEGORIES)[number]> =
  GOAL_CATEGORIES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<GoalCategory, (typeof GOAL_CATEGORIES)[number]>);

export interface ColorTheme {
  id: GoalColor;
  label: string;
  hex: string;
  hexEnd: string;
  softBg: string;
  text: string;
  barGradient: string;
  ring: string;
  dot: string;
}

export const GOAL_COLORS: ColorTheme[] = [
  {
    id: 'indigo',
    label: "Ko‘k-binafsha",
    hex: '#6366F1',
    hexEnd: '#4F46E5',
    softBg: 'bg-indigo-500/10 dark:bg-indigo-400/15',
    text: 'text-indigo-600 dark:text-indigo-400',
    barGradient: 'bg-gradient-to-r from-indigo-500 to-violet-500',
    ring: 'ring-indigo-500/40',
    dot: 'bg-indigo-500',
  },
  {
    id: 'violet',
    label: 'Binafsha',
    hex: '#8B5CF6',
    hexEnd: '#6D28D9',
    softBg: 'bg-violet-500/10 dark:bg-violet-400/15',
    text: 'text-violet-600 dark:text-violet-400',
    barGradient: 'bg-gradient-to-r from-violet-500 to-purple-600',
    ring: 'ring-violet-500/40',
    dot: 'bg-violet-500',
  },
  {
    id: 'blue',
    label: "Ko‘k",
    hex: '#3B82F6',
    hexEnd: '#2563EB',
    softBg: 'bg-blue-500/10 dark:bg-blue-400/15',
    text: 'text-blue-600 dark:text-blue-400',
    barGradient: 'bg-gradient-to-r from-blue-500 to-indigo-500',
    ring: 'ring-blue-500/40',
    dot: 'bg-blue-500',
  },
  {
    id: 'cyan',
    label: 'Moviy',
    hex: '#06B6D4',
    hexEnd: '#0284C7',
    softBg: 'bg-cyan-500/10 dark:bg-cyan-400/15',
    text: 'text-cyan-600 dark:text-cyan-400',
    barGradient: 'bg-gradient-to-r from-cyan-500 to-blue-500',
    ring: 'ring-cyan-500/40',
    dot: 'bg-cyan-500',
  },
  {
    id: 'emerald',
    label: 'Zumrad',
    hex: '#10B981',
    hexEnd: '#059669',
    softBg: 'bg-emerald-500/10 dark:bg-emerald-400/15',
    text: 'text-emerald-600 dark:text-emerald-400',
    barGradient: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    ring: 'ring-emerald-500/40',
    dot: 'bg-emerald-500',
  },
  {
    id: 'amber',
    label: "Sariq-oltin",
    hex: '#F59E0B',
    hexEnd: '#D97706',
    softBg: 'bg-amber-500/10 dark:bg-amber-400/15',
    text: 'text-amber-600 dark:text-amber-400',
    barGradient: 'bg-gradient-to-r from-amber-500 to-orange-500',
    ring: 'ring-amber-500/40',
    dot: 'bg-amber-500',
  },
  {
    id: 'rose',
    label: 'Pushti',
    hex: '#F43F5E',
    hexEnd: '#E11D48',
    softBg: 'bg-rose-500/10 dark:bg-rose-400/15',
    text: 'text-rose-600 dark:text-rose-400',
    barGradient: 'bg-gradient-to-r from-rose-500 to-pink-500',
    ring: 'ring-rose-500/40',
    dot: 'bg-rose-500',
  },
];

export const COLOR_MAP: Record<GoalColor, ColorTheme> = GOAL_COLORS.reduce((acc, c) => {
  acc[c.id] = c;
  return acc;
}, {} as Record<GoalColor, ColorTheme>);

export const GOAL_ICONS: { key: GoalIconKey; label: string }[] = [
  { key: 'target', label: 'Nishon' },
  { key: 'graduation-cap', label: "Ta'lim" },
  { key: 'dumbbell', label: 'Sport' },
  { key: 'brain', label: 'Bilim' },
  { key: 'briefcase', label: 'Ish' },
  { key: 'book-open', label: 'Kitob' },
  { key: 'rocket', label: 'Raketa' },
  { key: 'heart', label: "Sog‘liq" },
  { key: 'code', label: 'Dasturlash' },
  { key: 'trophy', label: 'Kubok' },
  { key: 'compass', label: "Yo‘nalish" },
  { key: 'flame', label: 'Olov' },
];

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    id: 'first-goal',
    title: 'Ilk qadam',
    description: "Birinchi maqsadingizni yaratdingiz va rejangizga start berdingiz.",
    icon: 'flag',
    color: 'blue',
    target: 1,
    unitLabel: 'maqsad',
  },
  {
    id: 'first-task',
    title: 'Boshlanish muborak',
    description: 'Birinchi vazifani muvaffaqiyatli bajardingiz.',
    icon: 'check-circle',
    color: 'emerald',
    target: 1,
    unitLabel: 'vazifa',
  },
  {
    id: 'five-tasks',
    title: 'Faol intiluvchi',
    description: 'Jami 5 ta vazifani bajardingiz — barqaror sur’at!',
    icon: 'zap',
    color: 'violet',
    target: 5,
    unitLabel: 'vazifa',
  },
  {
    id: 'weekly-plan',
    title: 'Hafta qahramoni',
    description: "Joriy haftaga rejalashtirilgan barcha vazifalarni to‘liq bajardingiz.",
    icon: 'calendar-check',
    color: 'indigo',
    target: 1,
    unitLabel: 'haftalik reja',
  },
  {
    id: 'complete-goal',
    title: 'Chempion',
    description: "Biror maqsadning barcha vazifalarini 100% yakunladingiz.",
    icon: 'trophy',
    color: 'amber',
    target: 1,
    unitLabel: 'yakunlangan maqsad',
  },
  {
    id: 'ten-tasks',
    title: 'Intizom ustasi',
    description: 'Jami 10 ta vazifani muvaffaqiyatli yakunladingiz.',
    icon: 'award',
    color: 'cyan',
    target: 10,
    unitLabel: 'vazifa',
  },
  {
    id: 'important-goal',
    title: 'Ustuvor natija',
    description: "Muhim deb belgilangan maqsadni to‘liq amalga oshirdingiz.",
    icon: 'star',
    color: 'rose',
    target: 1,
    unitLabel: 'muhim maqsad',
  },
  {
    id: 'three-goals',
    title: 'Maqsadlar yetakchisi',
    description: '3 ta maqsadni to‘liq yakunlab, yuksak natija qayd etdingiz.',
    icon: 'crown',
    color: 'violet',
    target: 3,
    unitLabel: 'yakunlangan maqsad',
  },
];

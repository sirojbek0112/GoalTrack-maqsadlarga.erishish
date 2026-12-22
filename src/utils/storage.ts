import type { Goal, UnlockedAchievementRecord, UserProfile } from '../types/goal';
import { getTodayKey } from './date';

export const STORAGE_KEYS = {
  goals: 'goaltrack_goals_v1',
  theme: 'goaltrack_theme_v1',
  achievements: 'goaltrack_achievements_v1',
  profile: 'goaltrack_profile_v2',
};

export const DEFAULT_PROFILE: UserProfile = {
  name: '',
  quote: 'Katta orzular kichik qadamlar bilan boshlanadi!',
  roleLabel: 'Faol foydalanuvchi',
};

export function loadGoals(): Goal[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.goals);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    // Clean up any legacy pre-seeded sample goals while keeping every user-created goal
    const hadSeed = parsed.some((g) => g && typeof g.id === 'string' && g.id.startsWith('seed-'));
    const userGoals = parsed.filter((g) => g && typeof g.id === 'string' && !g.id.startsWith('seed-'));
    if (hadSeed) {
      localStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(userGoals));
      if (userGoals.length === 0) {
        localStorage.removeItem(STORAGE_KEYS.achievements);
      }
    }
    return userGoals;
  } catch {
    return [];
  }
}

export function saveGoals(goals: Goal[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(goals));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Fallback below
  }
  return 'dark';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {
    // Ignore
  }
}

export function loadProfile(): UserProfile {
  try {
    // Remove legacy profile key that previously stored a default name
    localStorage.removeItem('goaltrack_profile_v1');
    const raw = localStorage.getItem(STORAGE_KEYS.profile);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed?.name === 'string' && parsed.name.trim() ? parsed.name.trim() : '',
      quote: typeof parsed?.quote === 'string' && parsed.quote.trim() ? parsed.quote : DEFAULT_PROFILE.quote,
      roleLabel:
        typeof parsed?.roleLabel === 'string' && parsed.roleLabel.trim()
          ? parsed.roleLabel
          : DEFAULT_PROFILE.roleLabel,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  } catch {
    // Ignore
  }
}

export function loadUnlockedAchievements(): UnlockedAchievementRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.achievements);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUnlockedAchievements(records: UnlockedAchievementRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.achievements, JSON.stringify(records));
  } catch {
    // Ignore
  }
}

export function exportGoalsToJson(
  goals: Goal[],
  achievements: UnlockedAchievementRecord[],
  profile?: UserProfile
): void {
  const payload = {
    ilova: 'GoalTrack — Maqsadlar kuzatuvchisi',
    eksportSana: new Date().toISOString(),
    profil: profile,
    jamiMaqsadlar: goals.length,
    maqsadlar: goals,
    yutuqlar: achievements,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = getTodayKey();
  link.href = url;
  link.download = `goaltrack-malumotlar-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseImportedJson(rawText: string): {
  goals: Goal[];
  achievements?: UnlockedAchievementRecord[];
  profile?: UserProfile;
} | null {
  try {
    const parsed = JSON.parse(rawText);
    const list = Array.isArray(parsed?.maqsadlar)
      ? parsed.maqsadlar
      : Array.isArray(parsed)
      ? parsed
      : null;
    if (!list) return null;

    const validGoals: Goal[] = list.filter(
      (g: unknown): g is Goal =>
        Boolean(g) &&
        typeof g === 'object' &&
        typeof (g as Goal).id === 'string' &&
        typeof (g as Goal).title === 'string' &&
        Array.isArray((g as Goal).tasks)
    );

    const achievements = Array.isArray(parsed?.yutuqlar) ? parsed.yutuqlar : undefined;
    const profile =
      parsed?.profil && typeof parsed.profil.name === 'string'
        ? {
            name: parsed.profil.name,
            quote: parsed.profil.quote || DEFAULT_PROFILE.quote,
            roleLabel: parsed.profil.roleLabel || DEFAULT_PROFILE.roleLabel,
          }
        : undefined;

    return { goals: validGoals, achievements, profile };
  } catch {
    return null;
  }
}


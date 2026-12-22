export const UZ_MONTHS = [
  'Yanvar',
  'Fevral',
  'Mart',
  'Aprel',
  'May',
  'Iyun',
  'Iyul',
  'Avgust',
  'Sentabr',
  'Oktabr',
  'Noyabr',
  'Dekabr',
];

export const UZ_MONTHS_SHORT = [
  'Yan',
  'Fev',
  'Mar',
  'Apr',
  'May',
  'Iyn',
  'Iyl',
  'Avg',
  'Sen',
  'Okt',
  'Noy',
  'Dek',
];

export const UZ_WEEKDAYS_FULL = [
  'Yakshanba',
  'Dushanba',
  'Seshanba',
  'Chorshanba',
  'Payshanba',
  'Juma',
  'Shanba',
];

// Monday-first order for calendar header
export const UZ_WEEKDAYS_MONDAY_SHORT = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(dateKey: string, offset: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + offset);
  return toDateKey(d);
}

export function getGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return 'Xayrli tong!';
  if (hour >= 12 && hour < 18) return 'Xayrli kun!';
  if (hour >= 18 && hour < 22) return 'Xayrli kech!';
  return 'Yaxshi dam oling!';
}

export function formatUzbekFullDate(date: Date = new Date()): string {
  const day = date.getDate();
  const month = UZ_MONTHS[date.getMonth()].toLowerCase();
  const year = date.getFullYear();
  const weekday = UZ_WEEKDAYS_FULL[date.getDay()].toLowerCase();
  return `${day}-${month}, ${year}-yil, ${weekday}`;
}

export function formatUzbekShortDate(dateKey: string): string {
  if (!dateKey) return '';
  const d = parseDateKey(dateKey);
  return `${d.getDate()} ${UZ_MONTHS_SHORT[d.getMonth()].toLowerCase()}`;
}

export function formatUzbekDateWithYear(dateKey: string): string {
  if (!dateKey) return '';
  const d = parseDateKey(dateKey);
  return `${d.getDate()}-${UZ_MONTHS[d.getMonth()].toLowerCase()}, ${d.getFullYear()}`;
}

export function formatRelativeDueLabel(dateKey: string): { label: string; isOverdue: boolean; isToday: boolean } {
  const today = getTodayKey();
  if (dateKey === today) {
    return { label: 'Bugun', isOverdue: false, isToday: true };
  }
  const tomorrow = addDays(today, 1);
  if (dateKey === tomorrow) {
    return { label: 'Ertaga', isOverdue: false, isToday: false };
  }
  const yesterday = addDays(today, -1);
  if (dateKey === yesterday) {
    return { label: 'Kecha', isOverdue: true, isToday: false };
  }
  const diffMs = parseDateKey(dateKey).getTime() - parseDateKey(today).getTime();
  const diffDays = Math.round(diffMs / 86400000);
  if (diffDays < 0) {
    return { label: `${Math.abs(diffDays)} kun kechikdi`, isOverdue: true, isToday: false };
  }
  if (diffDays <= 6) {
    return { label: `${diffDays} kundan keyin`, isOverdue: false, isToday: false };
  }
  return { label: formatUzbekShortDate(dateKey), isOverdue: false, isToday: false };
}

/** Returns Monday..Sunday dateKeys for the week containing the reference date. */
export function getCurrentWeekKeys(reference: Date = new Date()): string[] {
  const day = reference.getDay(); // 0=Sun..6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate() + diffToMonday);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    return toDateKey(d);
  });
}

/** Returns 42 calendar cells (6 weeks × 7 days, Monday start) for a given month. */
export function getMonthCalendarCells(year: number, monthIndex: number): { dateKey: string; day: number; inCurrentMonth: boolean }[] {
  const firstDay = new Date(year, monthIndex, 1);
  const weekday = firstDay.getDay(); // 0=Sun..6=Sat
  const offset = weekday === 0 ? 6 : weekday - 1; // Monday = 0
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const cells: { dateKey: string; day: number; inCurrentMonth: boolean }[] = [];

  for (let i = offset; i > 0; i--) {
    const d = new Date(year, monthIndex, 1 - i);
    cells.push({ dateKey: toDateKey(d), day: d.getDate(), inCurrentMonth: false });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, monthIndex, day);
    cells.push({ dateKey: toDateKey(d), day, inCurrentMonth: true });
  }

  const remaining = (cells.length % 7 === 0 ? 0 : 7 - (cells.length % 7));
  for (let i = 1; i <= remaining; i++) {
    const d = new Date(year, monthIndex + 1, i);
    cells.push({ dateKey: toDateKey(d), day: d.getDate(), inCurrentMonth: false });
  }

  return cells;
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

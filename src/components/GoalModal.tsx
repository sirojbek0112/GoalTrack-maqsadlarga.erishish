import { useEffect, useState, type FormEvent } from 'react';
import { Star, X } from 'lucide-react';
import {
  GOAL_CATEGORIES,
  GOAL_COLORS,
  GOAL_ICONS,
  type Goal,
  type GoalCategory,
  type GoalColor,
  type GoalIconKey,
} from '../types/goal';
import { addDays, getTodayKey } from '../utils/date';
import { GoalIcon } from './GoalIcon';

export interface GoalFormPayload {
  title: string;
  description: string;
  category: GoalCategory;
  color: GoalColor;
  icon: GoalIconKey;
  startDate: string;
  endDate: string;
  important: boolean;
}

interface GoalModalProps {
  open: boolean;
  editingGoal: Goal | null;
  onClose: () => void;
  onSave: (payload: GoalFormPayload) => void;
}

export function GoalModal({ open, editingGoal, onClose, onSave }: GoalModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GoalCategory>('talim');
  const [color, setColor] = useState<GoalColor>('indigo');
  const [icon, setIcon] = useState<GoalIconKey>('graduation-cap');
  const [startDate, setStartDate] = useState(getTodayKey());
  const [endDate, setEndDate] = useState(addDays(getTodayKey(), 30));
  const [important, setImportant] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingGoal) {
      setTitle(editingGoal.title);
      setDescription(editingGoal.description);
      setCategory(editingGoal.category);
      setColor(editingGoal.color);
      setIcon(editingGoal.icon);
      setStartDate(editingGoal.startDate);
      setEndDate(editingGoal.endDate);
      setImportant(editingGoal.important);
    } else {
      const today = getTodayKey();
      setTitle('');
      setDescription('');
      setCategory('talim');
      setColor('indigo');
      setIcon('graduation-cap');
      setStartDate(today);
      setEndDate(addDays(today, 30));
      setImportant(false);
    }
    setError('');
  }, [open, editingGoal]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCategoryPick = (nextCat: GoalCategory) => {
    setCategory(nextCat);
    if (!editingGoal) {
      const meta = GOAL_CATEGORIES.find((c) => c.id === nextCat);
      if (meta) {
        setIcon(meta.defaultIcon);
        setColor(meta.defaultColor);
      }
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Iltimos, maqsad nomini kiriting.');
      return;
    }
    if (startDate && endDate && endDate < startDate) {
      setError('Tugash sanasi boshlanish sanasidan oldin bo‘lishi mumkin emas.');
      return;
    }
    onSave({
      title: trimmed,
      description: description.trim(),
      category,
      color,
      icon,
      startDate: startDate || getTodayKey(),
      endDate: endDate || addDays(startDate || getTodayKey(), 30),
      important,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/55 backdrop-blur-sm animate-fade-in overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="goal-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl my-auto rounded-3xl bg-white dark:bg-[#161238] border border-slate-200 dark:border-violet-400/25 shadow-2xl overflow-hidden animate-scale-in max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <h2
            id="goal-modal-title"
            className="text-lg font-bold text-slate-900 dark:text-white tracking-tight"
          >
            {editingGoal ? 'Maqsadni tahrirlash' : 'Yangi maqsad qo‘shish'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-5 flex-1">
          {error && (
            <div className="px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-300 text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="goal-title-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Maqsad nomi *
            </label>
            <input
              id="goal-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="Masalan: Ingliz tilini o‘rganish"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
            />
          </div>

          <div>
            <label htmlFor="goal-desc-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Tavsif
            </label>
            <textarea
              id="goal-desc-input"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ushbu maqsadga erishish uchun qisqacha reja yoki sabab..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="goal-start-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Boshlanish sanasi
              </label>
              <input
                id="goal-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="goal-end-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Tugash sanasi
              </label>
              <input
                id="goal-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all tabular-nums"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Kategoriya
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {GOAL_CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryPick(cat.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-left text-xs font-medium border transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-600/10 dark:bg-indigo-500/20 border-indigo-500 text-indigo-700 dark:text-indigo-300'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <GoalIcon icon={cat.defaultIcon} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{cat.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Rang
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {GOAL_COLORS.map((c) => {
                  const selected = color === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setColor(c.id)}
                      title={c.label}
                      aria-label={c.label}
                      className={`w-8 h-8 rounded-full transition-transform cursor-pointer ${
                        selected
                          ? 'scale-110 ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 ring-slate-900 dark:ring-white'
                          : 'hover:scale-105 opacity-85 hover:opacity-100'
                      }`}
                      style={{
                        background: `linear-gradient(135deg, ${c.hex}, ${c.hexEnd})`,
                      }}
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Belgi
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {GOAL_ICONS.map((item) => {
                  const selected = icon === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setIcon(item.key)}
                      title={item.label}
                      aria-label={item.label}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-all cursor-pointer ${
                        selected
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <GoalIcon icon={item.key} className="w-4 h-4" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setImportant((prev) => !prev)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all cursor-pointer ${
              important
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-700 dark:text-amber-300'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Star className={`w-4 h-4 ${important ? 'fill-amber-500 text-amber-500' : 'text-slate-400'}`} />
              <span className="text-sm font-medium">Muhim maqsad sifatida belgilash</span>
            </div>
            <span className="text-xs font-medium">{important ? 'Yoqilgan' : "O‘chiq"}</span>
          </button>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-all active:scale-[0.98] shadow-md shadow-indigo-500/20 cursor-pointer whitespace-nowrap"
            >
              {editingGoal ? 'Saqlash' : 'Maqsadni yaratish'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Download,
  Moon,
  Save,
  Sun,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import type { UserProfile } from '../types/goal';

interface SettingsViewProps {
  profile: UserProfile;
  theme: 'light' | 'dark';
  totalGoals: number;
  onSaveProfile: (next: UserProfile) => void;
  onChangeTheme: (theme: 'light' | 'dark') => void;
  onExportJson: () => void;
  onImportJson: (rawText: string) => void;
  onClearAllData: () => void;
}

export function SettingsView({
  profile,
  theme,
  totalGoals,
  onSaveProfile,
  onChangeTheme,
  onExportJson,
  onImportJson,
  onClearAllData,
}: SettingsViewProps) {
  const [name, setName] = useState(profile.name);
  const [quote, setQuote] = useState(profile.quote);
  const [roleLabel, setRoleLabel] = useState(profile.roleLabel);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setName(profile.name);
    setQuote(profile.quote);
    setRoleLabel(profile.roleLabel);
  }, [profile]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      name: name.trim(),
      quote: quote.trim() || 'Katta orzular kichik qadamlar bilan boshlanadi!',
      roleLabel: roleLabel.trim() || 'Faol foydalanuvchi',
    });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  return (
    <div className="space-y-6 animate-fade-up max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-slate-900 dark:text-white tracking-tight">
          Sozlamalar
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Profil ma’lumotlari, mavzu ko‘rinishi va ma’lumotlar zaxira nusxasini boshqaring.
        </p>
      </div>

      {/* Profile settings */}
      <form onSubmit={handleSubmit} className="gt-surface rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-200/80 dark:border-white/10">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Profil va salomlashuv
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Bosh sahifada va chap menyuda ko‘rinadigan ism va shior.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Ismingiz
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ismingizni kiriting"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0F0C24] border border-slate-200 dark:border-violet-400/20 text-sm text-slate-900 dark:text-white focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none"
            />
          </div>
          <div>
            <label htmlFor="profile-role" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Qisqa maqom
            </label>
            <input
              id="profile-role"
              type="text"
              value={roleLabel}
              onChange={(e) => setRoleLabel(e.target.value)}
              placeholder="Masalan: Faol foydalanuvchi"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0F0C24] border border-slate-200 dark:border-violet-400/20 text-sm text-slate-900 dark:text-white focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-quote" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Ilhomlantiruvchi shior
          </label>
          <input
            id="profile-quote"
            type="text"
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            placeholder="Katta orzular kichik qadamlar bilan boshlanadi!"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0F0C24] border border-slate-200 dark:border-violet-400/20 text-sm text-slate-900 dark:text-white focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:brightness-110 transition-all active:scale-[0.98] shadow-md shadow-violet-600/25 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Saqlash
          </button>
        </div>
      </form>

      {/* Appearance / Theme */}
      <div className="gt-surface rounded-3xl p-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
          Ko‘rinish rejimi
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Ko‘zingizga qulay bo‘lgan rang mavzusini tanlang.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onChangeTheme('light')}
            className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              theme === 'light'
                ? 'bg-violet-500/10 border-violet-500 text-violet-700 dark:text-violet-200'
                : 'bg-slate-50 dark:bg-[#0F0C24] border-slate-200 dark:border-violet-400/15 text-slate-700 dark:text-slate-300 hover:border-violet-400/40'
            }`}
          >
            <Sun className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Yorug‘ rejim (Light)</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Toza oq va yumshoq binafsha tus</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onChangeTheme('dark')}
            className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              theme === 'dark'
                ? 'bg-violet-500/20 border-violet-400 text-white'
                : 'bg-slate-50 dark:bg-[#0F0C24] border-slate-200 dark:border-violet-400/15 text-slate-700 dark:text-slate-300 hover:border-violet-400/40'
            }`}
          >
            <Moon className="w-5 h-5 text-violet-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Qorong‘i rejim (Dark)</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Chuqur ko‘k-binafsha zamonaviy tema</p>
            </div>
          </button>
        </div>
      </div>

      {/* Data Backup & Reset */}
      <div className="gt-surface rounded-3xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Ma’lumotlar boshqaruvi
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Hozirda LocalStorage xotirasida {totalGoals} ta maqsad saqlangan.
          </p>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={handleFileChange}
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-violet-500/10 text-violet-700 dark:text-violet-200 border border-violet-400/25 hover:bg-violet-500/20 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            JSON eksport
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-white/15 transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            JSON import
          </button>

          <button
            type="button"
            onClick={onClearAllData}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-rose-500/10 text-rose-600 dark:text-rose-300 border border-rose-500/25 hover:bg-rose-500/20 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Barcha maqsadlarni tozalash
          </button>
        </div>
      </div>
    </div>
  );
}

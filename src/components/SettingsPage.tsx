import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Database,
  Globe,
  RotateCcw,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { getTranslations } from '../i18n/translations';
import { Language } from '../types/mushroom';
import { PWAInstallButton } from './PWAInstallBanner';

interface SettingsPageProps {
  language: Language;
  batchCount: number;
  onChangeLanguage: (lang: Language) => void;
  onOpenFarm: () => void;
  onOpenGuide: () => void;
  onResetAllData: () => Promise<void>;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  language,
  batchCount,
  onChangeLanguage,
  onOpenFarm,
  onOpenGuide,
  onResetAllData,
}) => {
  const t = getTranslations(language);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#17231C]">{t.settings.pageTitle}</h1>

      {/* Language Selection */}
      <section className="rounded-3xl bg-white border border-[#DCE4D7] p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EFF3EC] text-[#1B4332] flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#17231C]">{t.settings.languageSection}</h2>
            <p className="mt-1 text-sm text-[#4A5A50]">{t.settings.languageDesc}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onChangeLanguage('en')}
            className={`min-h-[48px] px-4 py-3 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
              language === 'en'
                ? 'bg-[#1B4332] text-white border-[#1B4332]'
                : 'bg-[#FAFBF7] text-[#17231C] border-[#DCE4D7] hover:bg-[#EFF3EC]'
            }`}
          >
            {t.settings.english}
          </button>
          <button
            type="button"
            onClick={() => onChangeLanguage('mr')}
            className={`min-h-[48px] px-4 py-3 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
              language === 'mr'
                ? 'bg-[#1B4332] text-white border-[#1B4332]'
                : 'bg-[#FAFBF7] text-[#17231C] border-[#DCE4D7] hover:bg-[#EFF3EC]'
            }`}
          >
            {t.settings.marathi}
          </button>
        </div>
      </section>

      {/* Reference Guide & Saved Records */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="rounded-3xl bg-white border border-[#DCE4D7] p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EFF3EC] text-[#1B4332] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#17231C]">{t.settings.guideSection}</h2>
              <p className="mt-1 text-sm text-[#4A5A50]">{t.dashboard.cardGuideDesc}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenGuide}
            className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#EFF3EC] text-[#1B4332] text-sm font-bold hover:bg-[#DCE7D7] cursor-pointer"
          >
            {t.dashboard.cardGuide}
          </button>
        </section>

        <section className="rounded-3xl bg-white border border-[#DCE4D7] p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EFF3EC] text-[#1B4332] flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#17231C]">{t.settings.recordsSection}</h2>
              <p className="mt-1 text-sm text-[#4A5A50] tabular-nums">
                {t.settings.recordsCount}: <strong className="text-[#17231C]">{batchCount}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenFarm}
            className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#EFF3EC] text-[#1B4332] text-sm font-bold hover:bg-[#DCE7D7] cursor-pointer"
          >
            {t.settings.manageRecordsBtn}
          </button>
        </section>
      </div>

      {/* Offline Install & About */}
      <section className="rounded-3xl bg-white border border-[#DCE4D7] p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EFF3EC] text-[#1B4332] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#17231C]">{t.settings.aboutSection}</h2>
            <p className="mt-1 text-sm text-[#4A5A50] leading-relaxed">{t.settings.aboutDesc}</p>
          </div>
        </div>

        <ul className="space-y-2 pt-1">
          {t.settings.offlineChecklist.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm text-[#324238]">
              <CheckCircle2 className="w-4 h-4 text-[#2D6A4F] shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="pt-2">
          <PWAInstallButton
            label={t.settings.installAppBtn}
            installedLabel={t.settings.installedNote}
          />
        </div>
      </section>

      {/* Reset Application Data */}
      <section className="rounded-3xl bg-white border border-[#FECDCA] p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FFF5F2] text-[#B42318] flex items-center justify-center shrink-0">
            <RotateCcw className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#17231C]">{t.settings.resetSection}</h2>
            <p className="mt-1 text-sm text-[#4A5A50]">{t.settings.resetDesc}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="min-h-[46px] px-5 py-2.5 rounded-xl border border-[#FECDCA] bg-[#FFF5F2] text-[#B42318] text-sm font-bold hover:bg-[#FEE4E2] cursor-pointer"
        >
          {t.settings.resetBtn}
        </button>
      </section>

      {/* App Credit Footer */}
      <div className="flex items-center justify-center gap-2 py-2 text-xs text-[#5B6B61]">
        <Sprout className="w-4 h-4 text-[#2D6A4F]" />
        <span>{t.appName} · {t.offlineReady}</span>
      </div>

      {/* Reset Confirmation Modal */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-[#17231C]">{t.settings.resetConfirmTitle}</h3>
            <p className="text-sm text-[#4A5A50] leading-relaxed">
              {t.settings.resetConfirmDesc}
            </p>
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 min-h-[46px] rounded-xl border border-[#C6D3C1] text-sm font-semibold cursor-pointer"
              >
                {t.farm.cancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  setConfirmReset(false);
                  await onResetAllData();
                }}
                className="flex-1 min-h-[46px] rounded-xl bg-[#B42318] text-white text-sm font-bold cursor-pointer"
              >
                {t.settings.resetConfirmYes}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

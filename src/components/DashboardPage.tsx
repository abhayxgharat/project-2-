import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ClipboardList,
  Droplets,
  Eye,
  Images,
  Thermometer,
} from 'lucide-react';
import { getTranslations } from '../i18n/translations';
import {
  evaluateMetric,
  getDayInfo,
  getKnowledgeBase,
  getLifecycleDayClamped,
  getStageForDay,
} from '../services/knowledgeService';
import { CultivationBatch, Language, WeatherReading } from '../types/mushroom';
import { MushroomGrowthIllustration } from './MushroomGrowthIllustration';

export type AppRoute = 'home' | 'farm' | 'journey' | 'instructions' | 'settings' | 'visualizer' | 'guide';

interface DashboardPageProps {
  batch: CultivationBatch;
  language: Language;
  onNavigate: (route: AppRoute) => void;
  onUpdateWeather: (batchId: string, reading: WeatherReading) => Promise<void>;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  batch,
  language,
  onNavigate,
  onUpdateWeather,
}) => {
  const t = getTranslations(language);
  const kb = getKnowledgeBase(batch.variety);
  const { rawDay, displayDay, isBeyondCycle } = getLifecycleDayClamped(
    batch.variety,
    batch.plantationDate
  );
  const stage = getStageForDay(batch.variety, displayDay);
  const dayInfo = getDayInfo(batch.variety, displayDay);

  const [showWeatherModal, setShowWeatherModal] = useState(false);
  const [tempInput, setTempInput] = useState(String(batch.latestWeather.temperature));
  const [humInput, setHumInput] = useState(String(batch.latestWeather.humidity));
  const [sourceInput, setSourceInput] = useState<'outside_phone' | 'indoor_room'>(
    batch.latestWeather.source
  );
  const [errorMsg, setErrorMsg] = useState('');

  const tempStatus = evaluateMetric(batch.latestWeather.temperature, stage.tempMin, stage.tempMax);
  const humStatus = evaluateMetric(batch.latestWeather.humidity, stage.humidityMin, stage.humidityMax);

  const statusText = (s: 'suitable' | 'too_high' | 'too_low') =>
    s === 'suitable'
      ? t.instructions.statusSuitable
      : s === 'too_high'
      ? t.instructions.statusTooHigh
      : t.instructions.statusTooLow;

  const statusBadgeClass = (s: 'suitable' | 'too_high' | 'too_low') =>
    s === 'suitable'
      ? 'text-[#1B4332] bg-[#E3EFE6]'
      : s === 'too_high'
      ? 'text-[#9A3412] bg-[#FFEDD5]'
      : 'text-[#1E40AF] bg-[#DBEAFE]';

  const handleWeatherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const tVal = Number(tempInput);
    const hVal = Number(humInput);
    if (Number.isNaN(tVal) || tVal < -5 || tVal > 55) {
      setErrorMsg(t.weather.tempError);
      return;
    }
    if (Number.isNaN(hVal) || hVal < 5 || hVal > 100) {
      setErrorMsg(t.weather.humidityError);
      return;
    }
    setErrorMsg('');
    await onUpdateWeather(batch.id, {
      id: `w_${Date.now()}`,
      temperature: Math.round(tVal * 10) / 10,
      humidity: Math.round(hVal),
      recordedAt: new Date().toISOString(),
      source: sourceInput,
    });
    setShowWeatherModal(false);
  };

  const progressPct = Math.round((displayDay / kb.totalDays) * 100);

  return (
    <div className="space-y-6">
      {/* Main Hero Status Card + Today's Visual Preview */}
      <section className="rounded-3xl bg-white border border-[#DCE4D7] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Info Column */}
          <div className="lg:col-span-6 p-5 sm:p-7 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#4A5A50]">
                <span>{batch.batchName}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.dashboard.plantedOn}: <strong className="text-[#17231C] tabular-nums">{batch.plantationDate}</strong>
                </span>
              </div>

              <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-[#17231C] leading-tight text-balance">
                {language === 'en'
                  ? `Your ${kb.name.en}`
                  : `${t.dashboard.yourFarmPrefix} ${kb.name.mr}`}
              </h1>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-[#1B4332] tabular-nums">
                  {t.plantation.dayBadge} {displayDay}
                </span>
                <span className="text-sm font-medium text-[#4A5A50]">
                  {t.dashboard.dayOfCultivation} ({displayDay}/{kb.totalDays})
                </span>
              </div>

              {/* Lifecycle progress bar */}
              <div className="mt-3 w-full h-2.5 rounded-full bg-[#EFF3EC] overflow-hidden">
                <div
                  className="h-full bg-[#2D6A4F] rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="mt-4 pt-4 border-t border-[#E6ECE1]">
                <div className="text-xs font-medium text-[#4A5A50]">{t.dashboard.currentStage}</div>
                <div className="text-lg font-bold text-[#1B4332] mt-0.5">{stage.name[language]}</div>
                <p className="mt-1.5 text-sm text-[#4A5A50] leading-relaxed">
                  {dayInfo.description[language]}
                </p>
              </div>

              {isBeyondCycle && (
                <div className="mt-3 rounded-xl bg-[#EFF3EC] p-3 text-xs font-medium text-[#1B4332]">
                  {t.dashboard.cycleCompletedNotice} ({rawDay}d)
                </div>
              )}
            </div>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={() => onNavigate('visualizer')}
              className="w-full min-h-[52px] px-6 py-3.5 rounded-xl bg-[#1B4332] text-white text-base font-bold flex items-center justify-center gap-2.5 hover:bg-[#2D6A4F] active:scale-[0.99] transition-all cursor-pointer"
            >
              <Eye className="w-5 h-5 shrink-0" />
              <span>{t.dashboard.viewGrowthBtn}</span>
            </button>
          </div>

          {/* Right Visual Preview Column */}
          <div className="lg:col-span-6 p-4 sm:p-6 bg-[#F8FAF5] border-t lg:border-t-0 lg:border-l border-[#E6ECE1] flex flex-col justify-center">
            <MushroomGrowthIllustration variety={batch.variety} day={displayDay} compact />
            <div className="mt-3 flex items-center justify-between text-xs text-[#4A5A50] px-1">
              <span>{dayInfo.size[language]}</span>
              <span className="font-semibold text-[#2D6A4F] tabular-nums">
                {stage.tempMin}–{stage.tempMax}°C · {stage.humidityMin}–{stage.humidityMax}%
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Weather Readings Card */}
      <section className="rounded-2xl bg-white border border-[#DCE4D7] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-base font-bold text-[#17231C]">{t.weather.title}</h2>
          <button
            type="button"
            onClick={() => {
              setTempInput(String(batch.latestWeather.temperature));
              setHumInput(String(batch.latestWeather.humidity));
              setSourceInput(batch.latestWeather.source);
              setShowWeatherModal(true);
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#EFF3EC] text-[#1B4332] text-xs font-bold hover:bg-[#DCE7D7] transition-colors cursor-pointer"
          >
            {t.dashboard.updateWeatherBtn}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="rounded-xl bg-[#FAFBF7] border border-[#E6ECE1] p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#4A5A50]">
              <Thermometer className="w-4 h-4 text-[#2D6A4F]" />
              <span>{t.dashboard.todayTemp}</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2 flex-wrap">
              <span className="text-2xl font-extrabold text-[#17231C] tabular-nums">
                {batch.latestWeather.temperature}°C
              </span>
              <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${statusBadgeClass(tempStatus)}`}>
                {statusText(tempStatus)}
              </span>
            </div>
            <div className="mt-1.5 text-xs text-[#5B6B61] tabular-nums">
              {t.instructions.suitableRange}: {stage.tempMin}–{stage.tempMax}°C
            </div>
          </div>

          <div className="rounded-xl bg-[#FAFBF7] border border-[#E6ECE1] p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#4A5A50]">
              <Droplets className="w-4 h-4 text-[#2D6A4F]" />
              <span>{t.dashboard.todayHumidity}</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2 flex-wrap">
              <span className="text-2xl font-extrabold text-[#17231C] tabular-nums">
                {batch.latestWeather.humidity}%
              </span>
              <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${statusBadgeClass(humStatus)}`}>
                {statusText(humStatus)}
              </span>
            </div>
            <div className="mt-1.5 text-xs text-[#5B6B61] tabular-nums">
              {t.instructions.suitableRange}: {stage.humidityMin}–{stage.humidityMax}%
            </div>
          </div>
        </div>
      </section>

      {/* Quick Navigation Cards */}
      <section>
        <h2 className="text-base font-bold text-[#17231C] mb-3">{t.dashboard.quickAccess}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate('instructions')}
            className="text-left rounded-2xl bg-white border border-[#DCE4D7] p-5 hover:border-[#2D6A4F] transition-colors flex items-start justify-between gap-4 cursor-pointer min-h-[92px]"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#EFF3EC] text-[#1B4332] flex items-center justify-center shrink-0">
                <ClipboardList className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-[#17231C]">{t.dashboard.cardInstructions}</div>
                <div className="text-xs text-[#4A5A50] mt-1 leading-relaxed">
                  {t.dashboard.cardInstructionsDesc}
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#52796F] shrink-0 mt-1" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('journey')}
            className="text-left rounded-2xl bg-white border border-[#DCE4D7] p-5 hover:border-[#2D6A4F] transition-colors flex items-start justify-between gap-4 cursor-pointer min-h-[92px]"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#EFF3EC] text-[#1B4332] flex items-center justify-center shrink-0">
                <Images className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-[#17231C]">{t.dashboard.cardJourney}</div>
                <div className="text-xs text-[#4A5A50] mt-1 leading-relaxed">
                  {t.dashboard.cardJourneyDesc}
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#52796F] shrink-0 mt-1" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('guide')}
            className="text-left rounded-2xl bg-white border border-[#DCE4D7] p-5 hover:border-[#2D6A4F] transition-colors flex items-start justify-between gap-4 cursor-pointer min-h-[92px]"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#EFF3EC] text-[#1B4332] flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-[#17231C]">{t.dashboard.cardGuide}</div>
                <div className="text-xs text-[#4A5A50] mt-1 leading-relaxed">
                  {t.dashboard.cardGuideDesc}
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#52796F] shrink-0 mt-1" />
          </button>
        </div>
      </section>

      {/* Update Weather Modal */}
      {showWeatherModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <form
            onSubmit={handleWeatherSubmit}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#17231C]">{t.weather.title}</h3>
              <Calendar className="w-5 h-5 text-[#2D6A4F]" />
            </div>

            <p className="text-xs text-[#4A5A50] leading-relaxed">{t.weather.indoorNote}</p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#17231C] mb-1.5">
                  {t.weather.tempLabel}
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="-5"
                  max="55"
                  required
                  value={tempInput}
                  onChange={(e) => setTempInput(e.target.value)}
                  className="w-full min-h-[48px] px-3 rounded-xl border border-[#C6D3C1] text-base font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17231C] mb-1.5">
                  {t.weather.humidityLabel}
                </label>
                <input
                  type="number"
                  step="1"
                  min="5"
                  max="100"
                  required
                  value={humInput}
                  onChange={(e) => setHumInput(e.target.value)}
                  className="w-full min-h-[48px] px-3 rounded-xl border border-[#C6D3C1] text-base font-bold tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSourceInput('outside_phone')}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                  sourceInput === 'outside_phone'
                    ? 'bg-[#1B4332] text-white border-[#1B4332]'
                    : 'bg-[#FAFBF7] text-[#3C4F44] border-[#DCE4D7]'
                }`}
              >
                {t.weather.sourcePhone}
              </button>
              <button
                type="button"
                onClick={() => setSourceInput('indoor_room')}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                  sourceInput === 'indoor_room'
                    ? 'bg-[#1B4332] text-white border-[#1B4332]'
                    : 'bg-[#FAFBF7] text-[#3C4F44] border-[#DCE4D7]'
                }`}
              >
                {t.weather.sourceRoom}
              </button>
            </div>

            {errorMsg && <p className="text-xs font-semibold text-[#B42318]">{errorMsg}</p>}

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowWeatherModal(false)}
                className="flex-1 min-h-[46px] rounded-xl border border-[#C6D3C1] text-sm font-semibold text-[#17231C] cursor-pointer"
              >
                {t.farm.cancel}
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[46px] rounded-xl bg-[#1B4332] text-white text-sm font-bold cursor-pointer"
              >
                {t.farm.saveWeatherBtn}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

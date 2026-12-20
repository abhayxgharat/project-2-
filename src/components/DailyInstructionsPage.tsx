import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Eye,
  ShieldAlert,
  Sparkles,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import { getTranslations } from '../i18n/translations';
import {
  evaluateMetric,
  generateStageWarnings,
  getDayInfo,
  getKnowledgeBase,
  getLifecycleDayClamped,
  getStageForDay,
} from '../services/knowledgeService';
import { CultivationBatch, Language, WeatherReading } from '../types/mushroom';

interface DailyInstructionsPageProps {
  batch: CultivationBatch;
  language: Language;
  onUpdateWeather: (batchId: string, reading: WeatherReading) => Promise<void>;
}

export const DailyInstructionsPage: React.FC<DailyInstructionsPageProps> = ({
  batch,
  language,
  onUpdateWeather,
}) => {
  const t = getTranslations(language);
  const kb = getKnowledgeBase(batch.variety);
  const { displayDay } = getLifecycleDayClamped(batch.variety, batch.plantationDate);
  const stage = getStageForDay(batch.variety, displayDay);
  const dayInfo = getDayInfo(batch.variety, displayDay);

  const [editingWeather, setEditingWeather] = useState(false);
  const [tempInput, setTempInput] = useState(String(batch.latestWeather.temperature));
  const [humInput, setHumInput] = useState(String(batch.latestWeather.humidity));
  const [errorMsg, setErrorMsg] = useState('');

  const tempStatus = evaluateMetric(batch.latestWeather.temperature, stage.tempMin, stage.tempMax);
  const humStatus = evaluateMetric(batch.latestWeather.humidity, stage.humidityMin, stage.humidityMax);
  const warnings = generateStageWarnings(
    batch.variety,
    stage,
    batch.latestWeather.temperature,
    batch.latestWeather.humidity
  );

  const statusText = (s: 'suitable' | 'too_high' | 'too_low') =>
    s === 'suitable'
      ? t.instructions.statusSuitable
      : s === 'too_high'
      ? t.instructions.statusTooHigh
      : t.instructions.statusTooLow;

  const statusStyle = (s: 'suitable' | 'too_high' | 'too_low') =>
    s === 'suitable'
      ? 'text-[#1B4332] bg-[#E3EFE6]'
      : s === 'too_high'
      ? 'text-[#9A3412] bg-[#FFEDD5]'
      : 'text-[#1E40AF] bg-[#DBEAFE]';

  const tempInstruction =
    tempStatus === 'suitable'
      ? t.instructions.tempCareSuitable
      : tempStatus === 'too_high'
      ? t.instructions.tempCareHigh
      : t.instructions.tempCareLow;

  const humInstruction =
    humStatus === 'suitable'
      ? t.instructions.humCareSuitable
      : humStatus === 'too_high'
      ? t.instructions.humCareHigh
      : t.instructions.humCareLow;

  const handleSaveWeather = async (e: React.FormEvent) => {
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
      source: batch.latestWeather.source,
    });
    setEditingWeather(false);
  };

  const actionItems = [
    {
      icon: Thermometer,
      title: t.instructions.catTemp,
      body: `${tempInstruction} (${t.instructions.suitableRange}: ${stage.tempMin}–${stage.tempMax}°C)`,
    },
    {
      icon: Droplets,
      title: t.instructions.catHumidity,
      body: `${humInstruction} (${t.instructions.suitableRange}: ${stage.humidityMin}–${stage.humidityMax}%)`,
    },
    {
      icon: Droplets,
      title: t.instructions.catWater,
      body: stage.watering[language],
    },
    {
      icon: Wind,
      title: t.instructions.catVent,
      body: stage.ventilation[language],
    },
    {
      icon: Sun,
      title: t.instructions.catLight,
      body: stage.light[language],
    },
    {
      icon: ShieldAlert,
      title: t.instructions.catClean,
      body: stage.cleanliness[language],
    },
    {
      icon: Eye,
      title: t.instructions.catMonitor,
      body: stage.monitoring[language],
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs font-semibold text-[#2D6A4F]">
          {kb.name[language]} · {t.visualizer.dayHeading} {displayDay} · {stage.name[language]}
        </div>
        <h1 className="mt-1 text-2xl font-bold text-[#17231C]">{t.instructions.pageTitle}</h1>
      </div>

      {/* A. Today's Environmental Conditions */}
      <section className="rounded-3xl bg-white border border-[#DCE4D7] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#17231C]">{t.instructions.sectionEnv}</h2>
          <button
            type="button"
            onClick={() => {
              setTempInput(String(batch.latestWeather.temperature));
              setHumInput(String(batch.latestWeather.humidity));
              setEditingWeather((v) => !v);
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#EFF3EC] text-[#1B4332] text-xs font-bold hover:bg-[#DCE7D7] cursor-pointer"
          >
            {t.instructions.updateReadings}
          </button>
        </div>

        {editingWeather && (
          <form
            onSubmit={handleSaveWeather}
            className="rounded-2xl bg-[#F6F7F2] border border-[#DCE4D7] p-4 space-y-3"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#17231C] mb-1">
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
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#C6D3C1] bg-white font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17231C] mb-1">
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
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#C6D3C1] bg-white font-bold tabular-nums"
                />
              </div>
            </div>
            {errorMsg && <p className="text-xs font-semibold text-[#B42318]">{errorMsg}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingWeather(false)}
                className="min-h-[40px] px-4 rounded-xl border border-[#C6D3C1] bg-white text-xs font-semibold cursor-pointer"
              >
                {t.farm.cancel}
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
              >
                {t.farm.saveWeatherBtn}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#FAFBF7] border border-[#E6ECE1] p-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-[#4A5A50]">{t.instructions.enteredTemp}</div>
              <div className="mt-1 text-2xl font-extrabold text-[#17231C] tabular-nums">
                {batch.latestWeather.temperature}°C
              </div>
              <div className="mt-1 text-xs text-[#5B6B61] tabular-nums">
                {t.instructions.suitableRange}: {stage.tempMin}–{stage.tempMax}°C
              </div>
            </div>
            <span className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 ${statusStyle(tempStatus)}`}>
              {statusText(tempStatus)}
            </span>
          </div>

          <div className="rounded-2xl bg-[#FAFBF7] border border-[#E6ECE1] p-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-[#4A5A50]">{t.instructions.enteredHumidity}</div>
              <div className="mt-1 text-2xl font-extrabold text-[#17231C] tabular-nums">
                {batch.latestWeather.humidity}%
              </div>
              <div className="mt-1 text-xs text-[#5B6B61] tabular-nums">
                {t.instructions.suitableRange}: {stage.humidityMin}–{stage.humidityMax}%
              </div>
            </div>
            <span className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 ${statusStyle(humStatus)}`}>
              {statusText(humStatus)}
            </span>
          </div>
        </div>
      </section>

      {/* C. Important Warnings (Elevated right after status if present!) */}
      <section className="rounded-3xl bg-white border border-[#DCE4D7] p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold text-[#17231C]">{t.instructions.sectionWarnings}</h2>

        {warnings.length === 0 ? (
          <div className="rounded-2xl bg-[#EFF3EC] p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-[#1B4332]">{t.instructions.noWarningsTitle}</div>
              <p className="mt-1 text-sm text-[#3C4F44] leading-relaxed">
                {t.instructions.noWarningsDesc}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {warnings.map((w) => (
              <div
                key={w.id}
                className={`rounded-2xl p-4 border ${
                  w.severity === 'high'
                    ? 'bg-[#FFF5F2] border-[#FECDCA]'
                    : 'bg-[#FFFBEB] border-[#FDE68A]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      w.severity === 'high' ? 'text-[#B42318]' : 'text-[#B45309]'
                    }`}
                  />
                  <div className="space-y-1.5">
                    <div className="text-sm font-bold text-[#17231C]">{w.title[language]}</div>
                    <p className="text-sm text-[#4A5A50] leading-relaxed">
                      {w.explanation[language]}
                    </p>
                    <p className="text-sm font-semibold text-[#1B4332] leading-relaxed">
                      {w.action[language]}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* B. What Should You Do Today? */}
      <section className="rounded-3xl bg-white border border-[#DCE4D7] p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold text-[#17231C]">{t.instructions.sectionActions}</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {actionItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-[#FAFBF7] border border-[#E6ECE1] p-4 flex items-start gap-3.5"
              >
                <div className="w-10 h-10 rounded-xl bg-[#E3EFE6] text-[#1B4332] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#17231C]">{item.title}</h3>
                  <p className="mt-1 text-sm text-[#4A5A50] leading-relaxed">{item.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* D. Tomorrow's Expectations */}
      <section className="rounded-3xl bg-[#1B4332] text-white p-5 sm:p-6 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#B7E4C7]">
          <Sparkles className="w-4 h-4" />
          <span>{t.instructions.sectionTomorrow}</span>
        </div>
        <p className="text-base font-medium leading-relaxed">{dayInfo.nextExpect[language]}</p>
      </section>

      {/* Harvest Indicators & Common Mistakes */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-[#DCE4D7] p-5 space-y-3">
          <h3 className="text-base font-bold text-[#17231C]">{t.instructions.harvestTipsTitle}</h3>
          <ul className="space-y-2 text-sm text-[#4A5A50] leading-relaxed list-disc pl-5">
            {kb.harvestIndicators[language].map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-white border border-[#DCE4D7] p-5 space-y-3">
          <h3 className="text-base font-bold text-[#17231C]">{t.instructions.mistakesTitle}</h3>
          <ul className="space-y-2 text-sm text-[#4A5A50] leading-relaxed list-disc pl-5">
            {kb.commonMistakes[language].map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};

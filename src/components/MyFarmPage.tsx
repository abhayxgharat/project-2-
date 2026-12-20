import React, { useState } from 'react';
import {
  Check,
  Droplets,
  Plus,
  Sprout,
  Thermometer,
  Trash2,
} from 'lucide-react';
import { getTranslations } from '../i18n/translations';
import {
  getKnowledgeBase,
  getLifecycleDayClamped,
  getStageForDay,
} from '../services/knowledgeService';
import { CultivationBatch, Language, WeatherReading } from '../types/mushroom';

interface MyFarmPageProps {
  batches: CultivationBatch[];
  activeBatchId: string | null;
  language: Language;
  onSelectActiveBatch: (batchId: string) => void;
  onStartNewBatch: () => void;
  onUpdateWeather: (batchId: string, reading: WeatherReading) => Promise<void>;
  onDeleteBatch: (batchId: string) => Promise<void>;
}

export const MyFarmPage: React.FC<MyFarmPageProps> = ({
  batches,
  activeBatchId,
  language,
  onSelectActiveBatch,
  onStartNewBatch,
  onUpdateWeather,
  onDeleteBatch,
}) => {
  const t = getTranslations(language);
  const [weatherBatchId, setWeatherBatchId] = useState<string | null>(null);
  const [tempInput, setTempInput] = useState('23');
  const [humInput, setHumInput] = useState('85');
  const [weatherErr, setWeatherErr] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const openWeatherForm = (batch: CultivationBatch) => {
    setWeatherBatchId(batch.id);
    setTempInput(String(batch.latestWeather.temperature));
    setHumInput(String(batch.latestWeather.humidity));
    setWeatherErr('');
  };

  const handleSaveWeather = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weatherBatchId) return;
    const tVal = Number(tempInput);
    const hVal = Number(humInput);
    if (Number.isNaN(tVal) || tVal < -5 || tVal > 55) {
      setWeatherErr(t.weather.tempError);
      return;
    }
    if (Number.isNaN(hVal) || hVal < 5 || hVal > 100) {
      setWeatherErr(t.weather.humidityError);
      return;
    }
    await onUpdateWeather(weatherBatchId, {
      id: `w_${Date.now()}`,
      temperature: Math.round(tVal * 10) / 10,
      humidity: Math.round(hVal),
      recordedAt: new Date().toISOString(),
      source: 'outside_phone',
    });
    setWeatherBatchId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#17231C]">{t.farm.pageTitle}</h1>
          <p className="mt-1 text-sm text-[#4A5A50]">{t.farm.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onStartNewBatch}
          className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#1B4332] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#2D6A4F] cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t.farm.newBatchBtn}</span>
        </button>
      </div>

      {/* Empty State */}
      {batches.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#DCE4D7] p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#EFF3EC] text-[#1B4332] flex items-center justify-center mx-auto">
            <Sprout className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#17231C]">{t.farm.emptyTitle}</h2>
            <p className="mt-1 text-sm text-[#4A5A50]">{t.farm.emptyDesc}</p>
          </div>
          <button
            type="button"
            onClick={onStartNewBatch}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#1B4332] text-white text-sm font-bold cursor-pointer"
          >
            {t.farm.newBatchBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {batches.map((batch) => {
            const kb = getKnowledgeBase(batch.variety);
            const { displayDay } = getLifecycleDayClamped(batch.variety, batch.plantationDate);
            const stage = getStageForDay(batch.variety, displayDay);
            const isActive = batch.id === activeBatchId;

            return (
              <div
                key={batch.id}
                className={`rounded-3xl bg-white border p-5 sm:p-6 space-y-4 transition-all ${
                  isActive
                    ? 'border-[#1B4332] ring-2 ring-[#2D6A4F]/15'
                    : 'border-[#DCE4D7]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#2D6A4F]">
                      <span>{kb.name[language]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {t.dashboard.plantedOn} {batch.plantationDate}
                      </span>
                    </div>
                    <h2 className="mt-1 text-lg font-bold text-[#17231C]">{batch.batchName}</h2>
                    <div className="mt-1 text-sm text-[#4A5A50]">
                      <strong className="text-[#1B4332] tabular-nums">
                        {t.visualizer.dayHeading} {displayDay}/{kb.totalDays}
                      </strong>{' '}
                      · {stage.name[language]}
                    </div>
                  </div>

                  {isActive ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E3EFE6] text-[#1B4332] text-xs font-bold">
                      <Check className="w-3.5 h-3.5" />
                      <span>{t.farm.activeBadge}</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectActiveBatch(batch.id)}
                      className="min-h-[40px] px-4 py-2 rounded-xl border border-[#2D6A4F] text-[#1B4332] text-xs font-bold hover:bg-[#EFF3EC] cursor-pointer"
                    >
                      {t.farm.switchBtn}
                    </button>
                  )}
                </div>

                {/* Weather Summary Row */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-[#EFF3EC]">
                  <div className="flex items-center gap-2 text-sm">
                    <Thermometer className="w-4 h-4 text-[#2D6A4F]" />
                    <span className="font-bold text-[#17231C] tabular-nums">
                      {batch.latestWeather.temperature}°C
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Droplets className="w-4 h-4 text-[#2D6A4F]" />
                    <span className="font-bold text-[#17231C] tabular-nums">
                      {batch.latestWeather.humidity}%
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openWeatherForm(batch)}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#EFF3EC] text-[#1B4332] text-xs font-bold hover:bg-[#DCE7D7] cursor-pointer"
                    >
                      {t.farm.updateWeatherBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTargetId(batch.id)}
                      className="min-h-[40px] min-w-[40px] px-3 py-1.5 rounded-xl border border-[#FECDCA] text-[#B42318] text-xs font-bold hover:bg-[#FFF5F2] inline-flex items-center justify-center gap-1 cursor-pointer"
                      aria-label={t.farm.deleteBtn}
                    >
                      <Trash2 className="w-4 h-4" />
                      <span className="hidden sm:inline">{t.farm.deleteBtn}</span>
                    </button>
                  </div>
                </div>

                {/* Weather History Preview */}
                {batch.weatherHistory.length > 0 && (
                  <div className="pt-2 border-t border-[#EFF3EC]">
                    <div className="text-xs font-semibold text-[#4A5A50] mb-1.5">
                      {t.farm.weatherHistoryTitle}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#5B6B61] tabular-nums">
                      {batch.weatherHistory.slice(0, 4).map((w) => (
                        <span key={w.id}>
                          {new Date(w.recordedAt).toLocaleDateString()} — {w.temperature}°C ·{' '}
                          {w.humidity}%
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Update Weather Modal */}
      {weatherBatchId && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <form
            onSubmit={handleSaveWeather}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-[#17231C]">{t.farm.updateWeatherBtn}</h3>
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
                  className="w-full min-h-[48px] px-3 rounded-xl border border-[#C6D3C1] text-base font-bold tabular-nums"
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
                  className="w-full min-h-[48px] px-3 rounded-xl border border-[#C6D3C1] text-base font-bold tabular-nums"
                />
              </div>
            </div>
            {weatherErr && <p className="text-xs font-semibold text-[#B42318]">{weatherErr}</p>}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setWeatherBatchId(null)}
                className="flex-1 min-h-[46px] rounded-xl border border-[#C6D3C1] text-sm font-semibold cursor-pointer"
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

      {/* Delete Confirmation Modal */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-[#17231C]">{t.farm.confirmDeleteTitle}</h3>
            <p className="text-sm text-[#4A5A50] leading-relaxed">{t.farm.confirmDeleteDesc}</p>
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="flex-1 min-h-[46px] rounded-xl border border-[#C6D3C1] text-sm font-semibold cursor-pointer"
              >
                {t.farm.cancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = deleteTargetId;
                  setDeleteTargetId(null);
                  await onDeleteBatch(id);
                }}
                className="flex-1 min-h-[46px] rounded-xl bg-[#B42318] text-white text-sm font-bold cursor-pointer"
              >
                {t.farm.confirmDeleteYes}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Info, RotateCcw } from 'lucide-react';
import { getTranslations } from '../i18n/translations';
import {
  getDayInfo,
  getKnowledgeBase,
  getLifecycleDayClamped,
  getStageForDay,
} from '../services/knowledgeService';
import { CultivationBatch, Language } from '../types/mushroom';
import { MushroomGrowthIllustration } from './MushroomGrowthIllustration';

interface DailyVisualizerPageProps {
  batch: CultivationBatch;
  language: Language;
  initialDay?: number | null;
  onBack: () => void;
}

export const DailyVisualizerPage: React.FC<DailyVisualizerPageProps> = ({
  batch,
  language,
  initialDay,
  onBack,
}) => {
  const t = getTranslations(language);
  const kb = getKnowledgeBase(batch.variety);
  const { displayDay: actualTodayDay } = getLifecycleDayClamped(
    batch.variety,
    batch.plantationDate
  );

  const [viewedDay, setViewedDay] = useState<number>(initialDay ?? actualTodayDay);

  useEffect(() => {
    setViewedDay(initialDay ?? actualTodayDay);
  }, [initialDay, actualTodayDay, batch.id]);

  const dayInfo = getDayInfo(batch.variety, viewedDay);
  const stage = getStageForDay(batch.variety, viewedDay);

  const dayContextLabel =
    viewedDay === actualTodayDay
      ? t.visualizer.todayTag
      : viewedDay > actualTodayDay
      ? t.visualizer.futureTag
      : t.visualizer.pastTag;

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#DCE4D7] text-sm font-semibold text-[#17231C] hover:bg-[#EFF3EC] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.visualizer.backToHome}</span>
        </button>

        {viewedDay !== actualTodayDay && (
          <button
            type="button"
            onClick={() => setViewedDay(actualTodayDay)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EFF3EC] text-[#1B4332] text-xs font-bold hover:bg-[#DCE7D7] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {t.visualizer.jumpToToday} ({t.visualizer.dayHeading} {actualTodayDay})
            </span>
          </button>
        )}
      </div>

      {/* Main Illustration + Details Split */}
      <div className="rounded-3xl bg-white border border-[#DCE4D7] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Illustration Panel */}
          <div className="lg:col-span-7 p-4 sm:p-6 bg-[#F8FAF5] flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 mb-3 px-1">
              <div className="text-xs font-semibold text-[#2D6A4F]">
                {kb.name[language]} · {dayContextLabel}
              </div>
              <div className="text-xs font-semibold text-[#4A5A50] tabular-nums">
                {viewedDay} / {kb.totalDays}
              </div>
            </div>

            <div key={`${batch.variety}-${viewedDay}`} className="transition-opacity duration-200">
              <MushroomGrowthIllustration variety={batch.variety} day={viewedDay} />
            </div>

            <p className="mt-2.5 text-xs text-[#4A5A50] px-1">{t.visualizer.handScaleNote}</p>

            {/* Previous / Next Day Controls */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={viewedDay <= 1}
                onClick={() => setViewedDay((d) => Math.max(1, d - 1))}
                className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#C6D3C1] bg-white text-sm font-bold text-[#17231C] hover:bg-[#EFF3EC] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
                <span>{t.visualizer.prevDay}</span>
              </button>
              <button
                type="button"
                disabled={viewedDay >= kb.totalDays}
                onClick={() => setViewedDay((d) => Math.min(kb.totalDays, d + 1))}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#1B4332] text-white text-sm font-bold hover:bg-[#2D6A4F] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>{t.visualizer.nextDay}</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Explanation Panel */}
          <div className="lg:col-span-5 p-5 sm:p-7 flex flex-col justify-between space-y-5 border-t lg:border-t-0 lg:border-l border-[#E6ECE1]">
            <div className="space-y-4">
              <div>
                <div className="text-3xl font-extrabold text-[#1B4332] tabular-nums">
                  {t.visualizer.dayHeading} {viewedDay}
                </div>
                <div className="mt-1 text-sm font-medium text-[#4A5A50]">
                  {t.visualizer.stageLabel}:{' '}
                  <strong className="text-[#17231C]">{stage.name[language]}</strong>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F6F7F2] p-4">
                <div className="text-xs font-semibold text-[#4A5A50]">{t.visualizer.approxSize}</div>
                <div className="mt-1 text-base font-bold text-[#17231C]">
                  {dayInfo.size[language]}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-bold text-[#1B4332]">{t.visualizer.whatsHappening}</h2>
                <p className="mt-1.5 text-sm text-[#324238] leading-relaxed">
                  {dayInfo.description[language]}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E6ECE1]">
                <h2 className="text-sm font-bold text-[#1B4332]">{t.visualizer.expectNext}</h2>
                <p className="mt-1.5 text-sm text-[#324238] leading-relaxed">
                  {dayInfo.nextExpect[language]}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#EFF3EC] p-3.5 flex items-start gap-2.5 text-xs text-[#3C4F44] leading-relaxed">
              <Info className="w-4 h-4 text-[#2D6A4F] shrink-0 mt-0.5" />
              <span>{t.visualizer.representativeNote}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

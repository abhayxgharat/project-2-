import React, { useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import { getTranslations } from '../i18n/translations';
import {
  getDayInfo,
  getKnowledgeBase,
  getLifecycleDayClamped,
  getStageForDay,
} from '../services/knowledgeService';
import { CultivationBatch, Language } from '../types/mushroom';
import { MushroomGrowthIllustration } from './MushroomGrowthIllustration';

interface GrowthJourneyPageProps {
  batch: CultivationBatch;
  language: Language;
  onInspectDay: (day: number) => void;
}

export const GrowthJourneyPage: React.FC<GrowthJourneyPageProps> = ({
  batch,
  language,
  onInspectDay,
}) => {
  const t = getTranslations(language);
  const kb = getKnowledgeBase(batch.variety);
  const { displayDay: currentDay } = getLifecycleDayClamped(
    batch.variety,
    batch.plantationDate
  );

  const [filter, setFilter] = useState<'all' | 'observed' | 'upcoming'>('all');
  const [selectedCompareDay, setSelectedCompareDay] = useState<number>(
    Math.max(2, currentDay)
  );

  const filteredDays = useMemo(() => {
    return kb.days.filter((d) => {
      if (filter === 'observed') return d.day <= currentDay;
      if (filter === 'upcoming') return d.day > currentDay;
      return true;
    });
  }, [kb.days, filter, currentDay]);

  const prevDayNum = Math.max(1, selectedCompareDay - 1);
  const prevInfo = getDayInfo(batch.variety, prevDayNum);
  const currInfo = getDayInfo(batch.variety, selectedCompareDay);

  return (
    <div className="space-y-6">
      {/* Header + Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#17231C]">{t.journey.pageTitle}</h1>
          <p className="mt-1 text-sm text-[#4A5A50]">
            {kb.name[language]} · {t.journey.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#E9EFE6] rounded-xl self-start">
          {(['all', 'observed', 'upcoming'] as const).map((key) => {
            const label =
              key === 'all'
                ? t.journey.filterAll
                : key === 'observed'
                ? t.journey.filterObserved
                : t.journey.filterUpcoming;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filter === key
                    ? 'bg-white text-[#1B4332] shadow-sm'
                    : 'text-[#3C4F44] hover:text-[#17231C]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Horizontal Timeline Scrubber */}
      <div className="rounded-2xl bg-white border border-[#DCE4D7] p-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {kb.days.map((d) => {
            const isToday = d.day === currentDay;
            const isSelected = d.day === selectedCompareDay;
            const isObserved = d.day <= currentDay;
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => setSelectedCompareDay(d.day)}
                className={`min-h-[44px] min-w-[48px] px-2.5 py-1.5 rounded-xl text-xs font-bold tabular-nums shrink-0 transition-colors cursor-pointer border ${
                  isSelected
                    ? 'bg-[#1B4332] text-white border-[#1B4332]'
                    : isToday
                    ? 'bg-[#E3EFE6] text-[#1B4332] border-[#2D6A4F]'
                    : isObserved
                    ? 'bg-[#FAFBF7] text-[#17231C] border-[#DCE4D7] hover:bg-[#EFF3EC]'
                    : 'bg-white text-[#6A7970] border-dashed border-[#C6D3C1] hover:bg-[#FAFBF7]'
                }`}
              >
                D{d.day}
              </button>
            );
          })}
        </div>
      </div>

      {/* Previous Day vs Selected Day Comparison */}
      <section className="rounded-3xl bg-white border border-[#DCE4D7] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#17231C]">{t.journey.compareTitle}</h2>
          <button
            type="button"
            onClick={() => onInspectDay(selectedCompareDay)}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#2D6A4F] cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span>{t.journey.viewFullBtn}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#FAFBF7] border border-[#E6ECE1] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#4A5A50]">
                {t.journey.previousLabel}: {t.visualizer.dayHeading} {prevDayNum}
              </span>
              <span className="text-[#52796F] font-medium">{prevInfo.size[language]}</span>
            </div>
            <MushroomGrowthIllustration variety={batch.variety} day={prevDayNum} compact />
          </div>

          <div className="rounded-2xl bg-[#F4F8F2] border border-[#2D6A4F]/40 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#1B4332]">
                {t.journey.currentLabel}: {t.visualizer.dayHeading} {selectedCompareDay}
              </span>
              <span className="text-[#1B4332] font-semibold">{currInfo.size[language]}</span>
            </div>
            <MushroomGrowthIllustration variety={batch.variety} day={selectedCompareDay} compact />
          </div>
        </div>
      </section>

      {/* Chronological Gallery Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDays.map((d) => {
          const stage = getStageForDay(batch.variety, d.day);
          const isObserved = d.day <= currentDay;
          const isToday = d.day === currentDay;

          return (
            <button
              key={d.day}
              type="button"
              onClick={() => onInspectDay(d.day)}
              className={`text-left rounded-2xl overflow-hidden border transition-all bg-white flex flex-col cursor-pointer ${
                isToday
                  ? 'border-[#1B4332] ring-2 ring-[#2D6A4F]/20'
                  : isObserved
                  ? 'border-[#DCE4D7] hover:border-[#2D6A4F]'
                  : 'border-dashed border-[#C6D3C1] opacity-90 hover:opacity-100 hover:border-[#2D6A4F]'
              }`}
            >
              <div className="p-3 bg-[#F8FAF5]">
                <MushroomGrowthIllustration variety={batch.variety} day={d.day} compact />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-[#1B4332] tabular-nums">
                      {t.visualizer.dayHeading} {d.day}
                    </span>
                    <span
                      className={`font-semibold ${
                        isObserved ? 'text-[#2D6A4F]' : 'text-[#6A7970]'
                      }`}
                    >
                      {isToday
                        ? t.visualizer.todayTag
                        : isObserved
                        ? t.journey.observedBadge
                        : t.journey.futureBadge}
                    </span>
                  </div>
                  <div className="mt-1 font-bold text-sm text-[#17231C]">
                    {stage.name[language]}
                  </div>
                </div>
                <div className="text-xs text-[#4A5A50] pt-2 border-t border-[#EFF3EC]">
                  {d.size[language]}
                </div>
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
};

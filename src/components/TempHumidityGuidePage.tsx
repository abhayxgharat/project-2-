import React, { useState } from 'react';
import { ArrowLeft, Droplets, Thermometer, Wind } from 'lucide-react';
import { getTranslations } from '../i18n/translations';
import { getKnowledgeBase } from '../services/knowledgeService';
import { Language, MushroomVarietyId } from '../types/mushroom';

interface TempHumidityGuidePageProps {
  initialVariety: MushroomVarietyId;
  language: Language;
  onBack: () => void;
}

export const TempHumidityGuidePage: React.FC<TempHumidityGuidePageProps> = ({
  initialVariety,
  language,
  onBack,
}) => {
  const t = getTranslations(language);
  const [variety, setVariety] = useState<MushroomVarietyId>(initialVariety);
  const kb = getKnowledgeBase(variety);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#DCE4D7] text-sm font-semibold text-[#17231C] hover:bg-[#EFF3EC] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.visualizer.backToHome}</span>
        </button>

        {/* Variety Switch */}
        <div className="flex items-center gap-1 p-1 bg-[#E9EFE6] rounded-xl">
          {(['button', 'oyster'] as MushroomVarietyId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setVariety(id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                variety === id
                  ? 'bg-[#1B4332] text-white'
                  : 'text-[#3C4F44] hover:text-[#17231C]'
              }`}
            >
              {getKnowledgeBase(id).name[language]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-[#17231C]">{t.dashboard.cardGuide}</h1>
        <p className="mt-1 text-sm text-[#4A5A50] leading-relaxed">{kb.overview[language]}</p>
      </div>

      {/* Stage-by-stage target cards */}
      <div className="space-y-4">
        {kb.stages.map((st) => (
          <div
            key={st.id}
            className="rounded-2xl bg-white border border-[#DCE4D7] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFF3EC]">
              <div>
                <div className="text-xs font-bold text-[#2D6A4F] tabular-nums">
                  {t.visualizer.dayHeading} {st.dayStart}–{st.dayEnd}
                </div>
                <h2 className="text-lg font-bold text-[#17231C]">{st.name[language]}</h2>
              </div>
              <div className="flex items-center gap-3 text-sm font-bold text-[#1B4332] tabular-nums">
                <span className="inline-flex items-center gap-1 bg-[#EFF3EC] px-3 py-1.5 rounded-lg">
                  <Thermometer className="w-4 h-4 text-[#2D6A4F]" />
                  {st.tempMin}–{st.tempMax}°C
                </span>
                <span className="inline-flex items-center gap-1 bg-[#EFF3EC] px-3 py-1.5 rounded-lg">
                  <Droplets className="w-4 h-4 text-[#2D6A4F]" />
                  {st.humidityMin}–{st.humidityMax}%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-[#4A5A50]">
              <div>
                <span className="font-bold text-[#17231C] inline-flex items-center gap-1.5">
                  <Wind className="w-4 h-4 text-[#2D6A4F]" />
                  {t.instructions.catVent}:
                </span>{' '}
                {st.ventilation[language]}
              </div>
              <div>
                <span className="font-bold text-[#17231C] inline-flex items-center gap-1.5">
                  <Droplets className="w-4 h-4 text-[#2D6A4F]" />
                  {t.instructions.catWater}:
                </span>{' '}
                {st.watering[language]}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Contamination Warnings */}
      <section className="rounded-2xl bg-white border border-[#DCE4D7] p-5 space-y-3">
        <h3 className="text-base font-bold text-[#17231C]">{t.instructions.mistakesTitle}</h3>
        <ul className="space-y-2 text-sm text-[#4A5A50] leading-relaxed list-disc pl-5">
          {kb.contaminationWarnings[language].map((w, i) => (
            <li key={i}>{w}</li>
          ))}
        </ul>
      </section>
    </div>
  );
};

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CloudSun,
  Droplets,
  Home as HomeIcon,
  ShieldCheck,
  Thermometer,
} from 'lucide-react';
import { getTranslations } from '../i18n/translations';
import {
  calculateDaysSincePlantation,
  getKnowledgeBase,
  getTodayLocalISO,
} from '../services/knowledgeService';
import { Language, MushroomVarietyId, WeatherReading } from '../types/mushroom';

interface OnboardingWizardProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  isAddingNewBatch?: boolean;
  onCancelNewBatch?: () => void;
  onComplete: (payload: {
    variety: MushroomVarietyId;
    plantationDate: string;
    batchName: string;
    weather: WeatherReading;
  }) => void;
}

const VARIETY_IMAGES: Record<MushroomVarietyId, string> = {
  button: '/src/assets/images/button_mushroom_card_1797600543304.jpg',
  oyster: '/src/assets/images/oyster_mushroom_card_1797600542938.jpg',
};

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  language,
  onChangeLanguage,
  isAddingNewBatch = false,
  onCancelNewBatch,
  onComplete,
}) => {
  const t = getTranslations(language);
  const todayISO = getTodayLocalISO();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedVariety, setSelectedVariety] = useState<MushroomVarietyId | null>(null);
  const [plantationDate, setPlantationDate] = useState<string>(todayISO);
  const [batchName, setBatchName] = useState<string>('');
  const [dateError, setDateError] = useState<string>('');

  const [temperature, setTemperature] = useState<string>('23');
  const [humidity, setHumidity] = useState<string>('85');
  const [source, setSource] = useState<'outside_phone' | 'indoor_room'>('outside_phone');
  const [weatherError, setWeatherError] = useState<string>('');

  const handleDateChange = (val: string) => {
    setPlantationDate(val);
    if (!val) {
      setDateError(t.plantation.dateLabel);
      return;
    }
    if (val > todayISO) {
      setDateError(t.plantation.futureError);
    } else {
      setDateError('');
    }
  };

  const applyQuickDateOffset = (daysAgo: number) => {
    const now = new Date();
    now.setDate(now.getDate() - daysAgo);
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    handleDateChange(`${y}-${m}-${d}`);
  };

  const selectedKb = selectedVariety ? getKnowledgeBase(selectedVariety) : null;
  const calculatedDay = plantationDate && plantationDate <= todayISO
    ? calculateDaysSincePlantation(plantationDate)
    : 1;

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVariety) return;
    const tempNum = Number(temperature);
    const humNum = Number(humidity);
    if (Number.isNaN(tempNum) || tempNum < -5 || tempNum > 55) {
      setWeatherError(t.weather.tempError);
      return;
    }
    if (Number.isNaN(humNum) || humNum < 5 || humNum > 100) {
      setWeatherError(t.weather.humidityError);
      return;
    }
    setWeatherError('');

    const defaultName = `${getKnowledgeBase(selectedVariety).name[language]} · ${plantationDate}`;
    const reading: WeatherReading = {
      id: `w_${Date.now()}`,
      temperature: Math.round(tempNum * 10) / 10,
      humidity: Math.round(humNum),
      recordedAt: new Date().toISOString(),
      source,
    };

    onComplete({
      variety: selectedVariety,
      plantationDate,
      batchName: batchName.trim() || defaultName,
      weather: reading,
    });
  };

  return (
    <div className="min-h-screen bg-[#F6F7F2] text-[#17231C] flex flex-col">
      {/* Clean Top Bar */}
      <header className="w-full border-b border-[#DCE4D7] bg-white/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            {isAddingNewBatch && onCancelNewBatch && (
              <button
                type="button"
                onClick={onCancelNewBatch}
                className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#2D6A4F] hover:bg-[#EFF3EC] cursor-pointer"
                aria-label={t.plantation.backBtn}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <img
              src="/src/assets/images/mushroom_app_emblem_1797600545126.jpg"
              alt={t.appName}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover shrink-0"
            />
            <span className="font-bold text-base text-[#1B4332] truncate">{t.appName}</span>
          </div>

          {/* Language Switch */}
          <div className="flex items-center gap-1 p-1 bg-[#EFF3EC] rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                language === 'en'
                  ? 'bg-[#1B4332] text-white'
                  : 'text-[#3C4F44] hover:text-[#17231C]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('mr')}
              className={`px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                language === 'mr'
                  ? 'bg-[#1B4332] text-white'
                  : 'text-[#3C4F44] hover:text-[#17231C]'
              }`}
            >
              मराठी
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Progress Bar */}
        <div className="mb-6 flex items-center gap-2" aria-label={`Step ${step} of 3`}>
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-2 flex-1 rounded-full transition-colors ${
                s <= step ? 'bg-[#2D6A4F]' : 'bg-[#DCE4D7]'
              }`}
            />
          ))}
        </div>

        {/* PAGE 1: WELCOME AND MUSHROOM SELECTION */}
        {step === 1 && (
          <section className="space-y-6">
            {/* Hero Banner */}
            <div className="relative overflow-hidden rounded-3xl border border-[#DCE4D7] bg-white">
              <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#2D6A4F] mb-2">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>{t.welcome.offlineNote}</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#17231C] leading-tight text-balance">
                    {t.welcome.title}
                  </h1>
                  <p className="mt-3 text-base text-[#4A5A50] leading-relaxed">
                    {t.welcome.subtitle}
                  </p>
                </div>
                <div className="md:col-span-5 relative min-h-[170px] bg-[#E9EFE6]">
                  <img
                    src="/src/assets/images/farm_shed_banner_1797600542838.jpg"
                    alt="Mushroom cultivation shed"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold text-[#17231C] mb-4">{t.welcome.choosePrompt}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(['button', 'oyster'] as MushroomVarietyId[]).map((id) => {
                  const kb = getKnowledgeBase(id);
                  const isSelected = selectedVariety === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedVariety(id)}
                      className={`group text-left rounded-2xl overflow-hidden border-2 transition-all bg-white flex flex-col cursor-pointer ${
                        isSelected
                          ? 'border-[#1B4332] ring-4 ring-[#2D6A4F]/15'
                          : 'border-[#DCE4D7] hover:border-[#74A58B]'
                      }`}
                    >
                      <div className="relative aspect-[4/3] w-full bg-[#EFF3EC] overflow-hidden">
                        <img
                          src={VARIETY_IMAGES[id]}
                          alt={kb.name[language]}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        {isSelected && (
                          <div className="absolute top-3 right-3 bg-[#1B4332] text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm">
                            <Check className="w-3.5 h-3.5" />
                            <span>{t.welcome.selectedLabel}</span>
                          </div>
                        )}
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <div className="text-xl font-bold text-[#17231C]">{kb.name[language]}</div>
                        <div className="text-xs font-medium text-[#2D6A4F] mt-0.5 italic">
                          {kb.scientificName}
                        </div>
                        <p className="mt-2.5 text-sm text-[#4A5A50] leading-relaxed">
                          {kb.subtitle[language]}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                disabled={!selectedVariety}
                onClick={() => setStep(2)}
                className="w-full sm:w-auto min-h-[50px] px-8 py-3 rounded-xl bg-[#1B4332] text-white text-base font-bold flex items-center justify-center gap-2 hover:bg-[#2D6A4F] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <span>{t.welcome.continueBtn}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </section>
        )}

        {/* PAGE 2: PLANTATION DATE */}
        {step === 2 && selectedKb && (
          <section className="max-w-xl mx-auto bg-white rounded-3xl border border-[#DCE4D7] p-6 sm:p-8 space-y-6">
            <div>
              <div className="text-xs font-semibold text-[#2D6A4F]">
                {t.plantation.stepLabel} · {selectedKb.name[language]}
              </div>
              <h1 className="mt-1.5 text-2xl font-bold text-[#17231C] text-balance">
                {t.plantation.title}
              </h1>
              <p className="mt-2 text-sm text-[#4A5A50] leading-relaxed">
                {t.plantation.subtitle}
              </p>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyQuickDateOffset(0)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#DCE4D7] bg-[#F6F7F2] text-sm font-semibold text-[#17231C] hover:bg-[#E9EFE6] cursor-pointer"
              >
                {t.plantation.quickToday}
              </button>
              <button
                type="button"
                onClick={() => applyQuickDateOffset(1)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#DCE4D7] bg-[#F6F7F2] text-sm font-semibold text-[#17231C] hover:bg-[#E9EFE6] cursor-pointer"
              >
                {t.plantation.quickYesterday}
              </button>
              <button
                type="button"
                onClick={() => applyQuickDateOffset(7)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#DCE4D7] bg-[#F6F7F2] text-sm font-semibold text-[#17231C] hover:bg-[#E9EFE6] cursor-pointer"
              >
                {t.plantation.quickWeek}
              </button>
            </div>

            {/* Date Picker */}
            <div>
              <label
                htmlFor="plantation-date-input"
                className="block text-sm font-semibold text-[#17231C] mb-2"
              >
                {t.plantation.dateLabel}
              </label>
              <div className="relative">
                <Calendar className="w-5 h-5 text-[#2D6A4F] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="plantation-date-input"
                  type="date"
                  value={plantationDate}
                  max={todayISO}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="w-full min-h-[52px] pl-12 pr-4 rounded-xl border border-[#C6D3C1] bg-[#FAFBF7] text-base font-semibold text-[#17231C] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                />
              </div>
              {dateError && (
                <p className="mt-2 text-sm font-semibold text-[#B42318]">{dateError}</p>
              )}
            </div>

            {/* Optional Batch Name */}
            <div>
              <label
                htmlFor="batch-name-input"
                className="block text-sm font-semibold text-[#17231C] mb-2"
              >
                {t.farm.batchNameLabel}
              </label>
              <input
                id="batch-name-input"
                type="text"
                value={batchName}
                onChange={(e) => setBatchName(e.target.value)}
                placeholder={t.farm.batchNamePlaceholder}
                className="w-full min-h-[48px] px-4 rounded-xl border border-[#C6D3C1] bg-[#FAFBF7] text-base text-[#17231C] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              />
            </div>

            {/* Auto-calculated Days Box */}
            {!dateError && plantationDate && (
              <div className="rounded-2xl bg-[#EFF3EC] p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-[#4A5A50]">
                    {t.plantation.daysCalculated}
                  </div>
                  <div className="text-lg font-bold text-[#1B4332] tabular-nums mt-0.5">
                    {t.plantation.dayBadge} {Math.min(calculatedDay, selectedKb.totalDays)}{' '}
                    <span className="text-sm font-normal text-[#4A5A50]">
                      ({t.plantation.ofCycle} {selectedKb.totalDays})
                    </span>
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-[#2D6A4F] tabular-nums">
                  {calculatedDay}d
                </div>
              </div>
            )}

            <div className="pt-2 flex flex-col-reverse sm:flex-row gap-3 justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-h-[48px] px-5 py-3 rounded-xl border border-[#C6D3C1] text-sm font-semibold text-[#17231C] hover:bg-[#EFF3EC] flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.plantation.backBtn}</span>
              </button>
              <button
                type="button"
                disabled={!!dateError || !plantationDate}
                onClick={() => setStep(3)}
                className="min-h-[50px] px-6 py-3 rounded-xl bg-[#1B4332] text-white text-base font-bold hover:bg-[#2D6A4F] disabled:opacity-40 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{t.plantation.saveContinueBtn}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </section>
        )}

        {/* PAGE 3: CURRENT WEATHER INFORMATION */}
        {step === 3 && selectedKb && (
          <form
            onSubmit={handleFinish}
            className="max-w-xl mx-auto bg-white rounded-3xl border border-[#DCE4D7] p-6 sm:p-8 space-y-6"
          >
            <div>
              <div className="text-xs font-semibold text-[#2D6A4F]">
                {t.weather.stepLabel} · {selectedKb.name[language]}
              </div>
              <h1 className="mt-1.5 text-2xl font-bold text-[#17231C] text-balance">
                {t.weather.title}
              </h1>
              <p className="mt-2 text-sm text-[#4A5A50] leading-relaxed">
                {t.weather.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="temp-input"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#17231C] mb-2"
                >
                  <Thermometer className="w-4 h-4 text-[#2D6A4F]" />
                  <span>{t.weather.tempLabel}</span>
                </label>
                <input
                  id="temp-input"
                  type="number"
                  step="0.5"
                  min="-5"
                  max="55"
                  required
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  placeholder={t.weather.tempPlaceholder}
                  className="w-full min-h-[52px] px-4 rounded-xl border border-[#C6D3C1] bg-[#FAFBF7] text-lg font-bold text-[#17231C] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                />
              </div>

              <div>
                <label
                  htmlFor="humidity-input"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#17231C] mb-2"
                >
                  <Droplets className="w-4 h-4 text-[#2D6A4F]" />
                  <span>{t.weather.humidityLabel}</span>
                </label>
                <input
                  id="humidity-input"
                  type="number"
                  step="1"
                  min="5"
                  max="100"
                  required
                  value={humidity}
                  onChange={(e) => setHumidity(e.target.value)}
                  placeholder={t.weather.humidityPlaceholder}
                  className="w-full min-h-[52px] px-4 rounded-xl border border-[#C6D3C1] bg-[#FAFBF7] text-lg font-bold text-[#17231C] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                />
              </div>
            </div>

            {/* Source Selector */}
            <div>
              <span className="block text-sm font-semibold text-[#17231C] mb-2">
                {t.weather.sourceLabel}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSource('outside_phone')}
                  className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-sm font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                    source === 'outside_phone'
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-[#FAFBF7] text-[#3C4F44] border-[#DCE4D7] hover:bg-[#EFF3EC]'
                  }`}
                >
                  <CloudSun className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.weather.sourcePhone}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSource('indoor_room')}
                  className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-sm font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                    source === 'indoor_room'
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-[#FAFBF7] text-[#3C4F44] border-[#DCE4D7] hover:bg-[#EFF3EC]'
                  }`}
                >
                  <HomeIcon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.weather.sourceRoom}</span>
                </button>
              </div>
            </div>

            {/* Indoor vs Outside Advisory Note */}
            <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-4">
              <div className="text-sm font-bold text-[#92400E]">{t.weather.indoorNoteTitle}</div>
              <p className="mt-1 text-sm text-[#78350F] leading-relaxed">{t.weather.indoorNote}</p>
            </div>

            {weatherError && (
              <p className="text-sm font-semibold text-[#B42318]">{weatherError}</p>
            )}

            <div className="pt-2 flex flex-col-reverse sm:flex-row gap-3 justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[48px] px-5 py-3 rounded-xl border border-[#C6D3C1] text-sm font-semibold text-[#17231C] hover:bg-[#EFF3EC] flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.plantation.backBtn}</span>
              </button>
              <button
                type="submit"
                className="min-h-[50px] px-7 py-3 rounded-xl bg-[#1B4332] text-white text-base font-bold hover:bg-[#2D6A4F] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>{t.weather.completeBtn}</span>
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
};

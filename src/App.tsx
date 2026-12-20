import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ClipboardList,
  Home as HomeIcon,
  Images,
  Plus,
  Settings as SettingsIcon,
  Sprout,
} from 'lucide-react';
import { DailyInstructionsPage } from './components/DailyInstructionsPage';
import { DailyVisualizerPage } from './components/DailyVisualizerPage';
import { AppRoute, DashboardPage } from './components/DashboardPage';
import { GrowthJourneyPage } from './components/GrowthJourneyPage';
import { MyFarmPage } from './components/MyFarmPage';
import { OnboardingWizard } from './components/OnboardingWizard';
import { SettingsPage } from './components/SettingsPage';
import { TempHumidityGuidePage } from './components/TempHumidityGuidePage';
import { getTranslations } from './i18n/translations';
import {
  deleteBatchById,
  loadAppState,
  resetAllLocalData,
  saveBatch,
  saveSettings,
  updateBatchWeather,
} from './services/localDb';
import {
  AppSettings,
  CultivationBatch,
  Language,
  MushroomVarietyId,
  WeatherReading,
} from './types/mushroom';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<AppSettings>({
    id: 'app_settings',
    language: 'en',
    activeBatchId: null,
    onboardingCompleted: false,
  });
  const [batches, setBatches] = useState<CultivationBatch[]>([]);
  const [route, setRoute] = useState<AppRoute>('home');
  const [visualizerDay, setVisualizerDay] = useState<number | null>(null);
  const [isAddingBatch, setIsAddingBatch] = useState(false);

  useEffect(() => {
    let active = true;
    loadAppState().then(({ settings: loadedSettings, batches: loadedBatches }) => {
      if (!active) return;
      setSettings(loadedSettings);
      setBatches(loadedBatches);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const t = getTranslations(settings.language);

  const activeBatch = useMemo(() => {
    if (batches.length === 0) return null;
    return batches.find((b) => b.id === settings.activeBatchId) ?? batches[0];
  }, [batches, settings.activeBatchId]);

  const handleChangeLanguage = useCallback(
    async (lang: Language) => {
      const next: AppSettings = { ...settings, language: lang };
      setSettings(next);
      await saveSettings(next);
    },
    [settings]
  );

  const handleCompleteWizard = useCallback(
    async (payload: {
      variety: MushroomVarietyId;
      plantationDate: string;
      batchName: string;
      weather: WeatherReading;
    }) => {
      const newBatch: CultivationBatch = {
        id: `batch_${Date.now()}`,
        batchName: payload.batchName,
        variety: payload.variety,
        plantationDate: payload.plantationDate,
        createdAt: new Date().toISOString(),
        latestWeather: payload.weather,
        weatherHistory: [payload.weather],
      };

      await saveBatch(newBatch);
      const nextSettings: AppSettings = {
        ...settings,
        activeBatchId: newBatch.id,
        onboardingCompleted: true,
      };
      await saveSettings(nextSettings);

      setBatches((prev) => [newBatch, ...prev]);
      setSettings(nextSettings);
      setIsAddingBatch(false);
      setVisualizerDay(null);
      setRoute('home');
    },
    [settings]
  );

  const handleUpdateWeather = useCallback(
    async (batchId: string, reading: WeatherReading) => {
      const updated = await updateBatchWeather(batchId, reading);
      if (!updated) return;
      setBatches((prev) => prev.map((b) => (b.id === batchId ? updated : b)));
    },
    []
  );

  const handleSelectActiveBatch = useCallback(
    async (batchId: string) => {
      const nextSettings: AppSettings = { ...settings, activeBatchId: batchId };
      setSettings(nextSettings);
      await saveSettings(nextSettings);
      setVisualizerDay(null);
      setRoute('home');
    },
    [settings]
  );

  const handleDeleteBatch = useCallback(
    async (batchId: string) => {
      await deleteBatchById(batchId);
      const remaining = batches.filter((b) => b.id !== batchId);
      setBatches(remaining);
      const nextActive =
        settings.activeBatchId === batchId
          ? remaining[0]?.id ?? null
          : settings.activeBatchId;
      const nextSettings: AppSettings = {
        ...settings,
        activeBatchId: nextActive,
        onboardingCompleted: remaining.length > 0,
      };
      setSettings(nextSettings);
      await saveSettings(nextSettings);
    },
    [batches, settings]
  );

  const handleResetAllData = useCallback(async () => {
    const cleanSettings = await resetAllLocalData(settings.language);
    setBatches([]);
    setSettings(cleanSettings);
    setIsAddingBatch(false);
    setVisualizerDay(null);
    setRoute('home');
  }, [settings.language]);

  const navigateTo = useCallback((nextRoute: AppRoute) => {
    if (nextRoute === 'visualizer') {
      setVisualizerDay(null);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleInspectDay = useCallback((day: number) => {
    setVisualizerDay(day);
    setRoute('visualizer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F7F2] flex items-center justify-center">
        <div className="text-center space-y-3">
          <img
            src="/src/assets/images/mushroom_app_emblem_1797600545126.jpg"
            alt="Mushroom Growth Assistant"
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-2xl mx-auto object-cover"
          />
          <div className="text-sm font-semibold text-[#1B4332]">Mushroom Growth Assistant</div>
        </div>
      </div>
    );
  }

  // First-time setup OR creating a new farm batch
  if (!settings.onboardingCompleted || !activeBatch || isAddingBatch) {
    return (
      <OnboardingWizard
        language={settings.language}
        onChangeLanguage={handleChangeLanguage}
        isAddingNewBatch={isAddingBatch && batches.length > 0}
        onCancelNewBatch={() => setIsAddingBatch(false)}
        onComplete={handleCompleteWizard}
      />
    );
  }

  const navItems: { id: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: t.nav.home, icon: HomeIcon },
    { id: 'farm', label: t.nav.farm, icon: Sprout },
    { id: 'journey', label: t.nav.journey, icon: Images },
    { id: 'instructions', label: t.nav.instructions, icon: ClipboardList },
    { id: 'settings', label: t.nav.settings, icon: SettingsIcon },
  ];

  const activeNavTab: AppRoute =
    route === 'visualizer'
      ? 'journey'
      : route === 'guide'
      ? 'instructions'
      : route;

  return (
    <div className="min-h-screen bg-[#F6F7F2] text-[#17231C] flex flex-col pb-20 md:pb-8">
      {/* Top Bar: 3-zone contract on desktop; compact static title on mobile so mobile fixed surface stays < 15% */}
      <header className="bg-white/95 backdrop-blur-md border-b border-[#DCE4D7] md:sticky md:top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src="/src/assets/images/mushroom_app_emblem_1797600545126.jpg"
              alt={t.appName}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover shrink-0"
            />
            <span className="text-base sm:text-lg font-bold tracking-tight text-[#1B4332]">
              {t.appName}
            </span>
          </button>

          {/* Zone 2: Desktop Concise Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
            {navItems.map((item) => {
              const isCurrent = activeNavTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    isCurrent
                      ? 'text-[#1B4332] border-[#1B4332]'
                      : 'text-[#4A5A50] border-transparent hover:text-[#17231C]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsAddingBatch(true)}
              className="min-h-[40px] px-3.5 sm:px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold hover:bg-[#2D6A4F] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.farm.newBatchBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
        {route === 'home' && (
          <DashboardPage
            batch={activeBatch}
            language={settings.language}
            onNavigate={navigateTo}
            onUpdateWeather={handleUpdateWeather}
          />
        )}

        {route === 'visualizer' && (
          <DailyVisualizerPage
            batch={activeBatch}
            language={settings.language}
            initialDay={visualizerDay}
            onBack={() => navigateTo('home')}
          />
        )}

        {route === 'instructions' && (
          <DailyInstructionsPage
            batch={activeBatch}
            language={settings.language}
            onUpdateWeather={handleUpdateWeather}
          />
        )}

        {route === 'journey' && (
          <GrowthJourneyPage
            batch={activeBatch}
            language={settings.language}
            onInspectDay={handleInspectDay}
          />
        )}

        {route === 'guide' && (
          <TempHumidityGuidePage
            initialVariety={activeBatch.variety}
            language={settings.language}
            onBack={() => navigateTo('home')}
          />
        )}

        {route === 'farm' && (
          <MyFarmPage
            batches={batches}
            activeBatchId={activeBatch.id}
            language={settings.language}
            onSelectActiveBatch={handleSelectActiveBatch}
            onStartNewBatch={() => setIsAddingBatch(true)}
            onUpdateWeather={handleUpdateWeather}
            onDeleteBatch={handleDeleteBatch}
          />
        )}

        {route === 'settings' && (
          <SettingsPage
            language={settings.language}
            batchCount={batches.length}
            onChangeLanguage={handleChangeLanguage}
            onOpenFarm={() => navigateTo('farm')}
            onOpenGuide={() => navigateTo('guide')}
            onResetAllData={handleResetAllData}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (5 tabs, <= 64px height so < 10% viewport height) */}
      <nav
        aria-label="Primary navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DCE4D7]"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isCurrent = activeNavTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`min-h-[44px] h-full flex flex-col items-center justify-center gap-0.5 px-1 cursor-pointer transition-colors ${
                  isCurrent ? 'text-[#1B4332]' : 'text-[#5B6B61] hover:text-[#17231C]'
                }`}
              >
                <Icon className={`w-5 h-5 ${isCurrent ? 'stroke-[2.5]' : 'stroke-[1.9]'}`} />
                <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

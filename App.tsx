import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LunarDayInfo, UserSettings } from './types';
import { Navbar, ActiveTab, CalendarSubMode, EditorSubMode } from './components/Navbar';
import { MonthView } from './components/MonthView';
import { YearView } from './components/YearView';
import { DateRangeView } from './components/DateRangeView';
import { PosterGenerator } from './components/PosterGenerator';
import { StylesGallery } from './components/StylesGallery';
import { SettingsModal } from './components/SettingsModal';
import { DailyDetailModal } from './components/DailyDetailModal';
import { LunarStudioEditor } from './components/LunarStudioEditor';
import { MoonImageEditor } from './components/MoonImageEditor';
import { ResourcesDirectory } from './components/ResourcesDirectory';
import { MoonCatalogModal } from './components/MoonCatalogModal';
import { ShopView } from './components/ShopView';
import { LunarStatsView } from './components/LunarStatsView';
import { HelpCenter } from './components/help/HelpCenter';
import { LaunchGrowthHub } from './components/LaunchGrowthHub';
import { FeedbackModal } from './components/FeedbackModal';
import { SavedCalendarsModal } from './components/SavedCalendarsModal';
import { AdaptiveLunarEngine } from './components/AdaptiveLunarEngine';
import { CustomCursor } from './components/CustomCursor';
import { SocialAndContactBar } from './components/SocialAndContactBar';
import { getLunarDayInfo } from './utils/lunarCalculations';
import { BsSolidIcon } from './components/BootstrapIcons';
import { AuthProvider } from './contexts/AuthContext';
import { FirestoreSavedCalendar } from './lib/firebase';

const DEFAULT_SETTINGS: UserSettings = {
  hemisphere: 'north',
  timeZone: 'Europe/Madrid',
  locationName: 'Madrid, España',
  isDarkMode: true,
  notifyFullMoon: true,
  notifyNewMoon: true,
  notifyEclipses: true,
  preferredLanguage: 'es',
};

export function AppContent() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('editor');
  const [calendarSubMode, setCalendarSubMode] = useState<CalendarSubMode>('month');
  const [editorSubMode, setEditorSubMode] = useState<EditorSubMode>('studio');
  const [isCatalogOpen, setIsCatalogOpen] = useState<boolean>(true);
  const [isSavedModalOpen, setIsSavedModalOpen] = useState<boolean>(false);

  // Time state (defaults to August 2026)
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [currentMonth, setCurrentMonth] = useState<number>(7); // 0-indexed: 7 = August

  // Selected day for modal
  const [selectedDay, setSelectedDay] = useState<LunarDayInfo | null>(null);

  // Feedback Modal state
  const [isFeedbackOpen, setIsFeedbackOpen] = useState<boolean>(false);
  const [feedbackIntent, setFeedbackIntent] = useState<string>('Planificar sesión de astrofotografía');
  const [feedbackSource, setFeedbackSource] = useState<string>('floating_button');

  const handleOpenFeedback = (intent?: string, source = 'floating_button') => {
    if (intent) setFeedbackIntent(intent);
    setFeedbackSource(source);
    setIsFeedbackOpen(true);
  };

  // Generator preloaded arguments
  const [generatorArgs, setGeneratorArgs] = useState<{
    year: number;
    month?: number;
    rangeStart?: string;
    rangeEnd?: string;
    themeId?: string;
  }>({
    year: 2026,
    month: undefined,
  });

  // User Settings state with local storage
  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem('lunacal_user_settings');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return DEFAULT_SETTINGS;
  });

  // Keep HTML dark class in sync
  useEffect(() => {
    if (settings.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.isDarkMode]);

  // Jump to Generator from various views
  const handleOpenGenerator = (year: number, month?: number) => {
    setGeneratorArgs({ year, month });
    setActiveTab('generator');
  };

  const handleOpenGeneratorWithRange = (rangeStart: string, rangeEnd: string) => {
    setGeneratorArgs({
      year: new Date(rangeStart).getFullYear() || 2026,
      rangeStart,
      rangeEnd,
    });
    setActiveTab('generator');
  };

  const handleOpenGeneratorWithDate = (date: Date) => {
    setGeneratorArgs({
      year: date.getFullYear(),
      month: date.getMonth(),
    });
    setSelectedDay(null);
    setActiveTab('generator');
  };

  const handleSelectThemeFromGallery = (themeId: string) => {
    setGeneratorArgs((prev) => ({ ...prev, themeId }));
    setActiveTab('generator');
  };

  const handleLoadSavedCalendar = (cal: FirestoreSavedCalendar) => {
    setGeneratorArgs({
      year: cal.year,
      month: cal.month,
      rangeStart: cal.rangeStart,
      rangeEnd: cal.rangeEnd,
      themeId: cal.styleId,
    });
    setActiveTab('generator');
  };

  return (
    <div className="min-h-screen bg-deep-space text-[#ffffff] font-['Geist',_'Montserrat',_'Inter',_sans-serif] selection:bg-[#ff0033]/30 selection:text-white relative">
      {/* Custom Reactive Lunar Cursor */}
      <CustomCursor />

      {/* Top Navigation with Classic Solid Bootstrap Icons */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        calendarSubMode={calendarSubMode}
        setCalendarSubMode={setCalendarSubMode}
        editorSubMode={editorSubMode}
        setEditorSubMode={setEditorSubMode}
        settings={settings}
        setSettings={setSettings}
        onQuickGenerate={() => handleOpenGenerator(currentYear, currentMonth)}
        onOpenCatalog={() => setIsCatalogOpen(true)}
        onOpenSavedDesigns={() => setIsSavedModalOpen(true)}
      />

      {/* Main Animated View Switcher */}
      <AnimatePresence mode="wait">
        {activeTab === 'calendar' && (
          <motion.main
            key="tab-calendar"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-7xl px-2 sm:px-4 lg:px-6 py-2 sm:py-3 space-y-2.5 sm:space-y-3.5 pb-28 sm:pb-24 md:pb-8"
          >
            {/* Sub-header toggle ONLY for Calendario Tab */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#181818] pb-2 sm:pb-2.5">
              <div className="flex flex-col xs:flex-row xs:items-center gap-1.5 sm:gap-2.5">
                <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-widest text-[#888888]">
                  MODO:
                </span>
                <div className="flex items-center space-x-1 sm:space-x-1.5 rounded-xl bg-[#0a0a0a] p-1 border border-[#1a1a1a] text-xs font-medium overflow-x-auto max-w-full momentum-scroll">
                  <button
                    id="btn-submode-month"
                    onClick={() => setCalendarSubMode('month')}
                    className={`flex items-center space-x-1.5 rounded-lg px-3 py-2 transition text-xs whitespace-nowrap cursor-pointer min-h-[44px] ${
                      calendarSubMode === 'month'
                        ? 'bg-[#1a1a1a] text-white font-bold shadow-sm border border-[#2e2e2e]'
                        : 'text-[#a0a0a0] hover:text-white hover:bg-[#141414] border border-transparent'
                    }`}
                  >
                    <BsSolidIcon name="bi-calendar-month-fill" size={13} color="#ffffff" />
                    <span>Mensual</span>
                  </button>

                  <button
                    id="btn-submode-year"
                    onClick={() => setCalendarSubMode('year')}
                    className={`flex items-center space-x-1.5 rounded-lg px-3 py-2 transition text-xs whitespace-nowrap cursor-pointer min-h-[44px] ${
                      calendarSubMode === 'year'
                        ? 'bg-[#1a1a1a] text-white font-bold shadow-sm border border-[#2e2e2e]'
                        : 'text-[#a0a0a0] hover:text-white hover:bg-[#141414] border border-transparent'
                    }`}
                  >
                    <BsSolidIcon name="bi-grid-3x3-gap-fill" size={13} color="#ffffff" />
                    <span>Matriz Anual</span>
                  </button>

                  <button
                    id="btn-submode-seasons"
                    onClick={() => setCalendarSubMode('seasons')}
                    className={`flex items-center space-x-1.5 rounded-lg px-3 py-2 transition text-xs whitespace-nowrap cursor-pointer min-h-[44px] ${
                      calendarSubMode === 'seasons'
                        ? 'bg-[#1a1a1a] text-white font-bold shadow-sm border border-[#2e2e2e]'
                        : 'text-[#a0a0a0] hover:text-white hover:bg-[#141414] border border-transparent'
                    }`}
                  >
                    <BsSolidIcon name="bi-compass-fill" size={13} color="#ffffff" />
                    <span>Temporadas</span>
                  </button>

                  <button
                    id="btn-submode-engine"
                    onClick={() => setCalendarSubMode('engine')}
                    className={`flex items-center space-x-1.5 rounded-lg px-3 py-2 transition text-xs whitespace-nowrap cursor-pointer min-h-[44px] ${
                      calendarSubMode === 'engine'
                        ? 'bg-[#ff0033]/20 text-white font-bold shadow-sm border border-[#ff0033]/60'
                        : 'text-[#a0a0a0] hover:text-white hover:bg-[#141414] border border-transparent'
                    }`}
                  >
                    <BsSolidIcon name="bi-sliders" size={13} color="#ffffff" />
                    <span>Motor Adaptativo & Export</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#ff0033]/30 text-white font-bold">
                      v3.5
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex items-center space-x-2 text-[10px] sm:text-[11px] text-[#888888] font-mono">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff0033] shadow-[0_0_6px_#ff0033]"></span>
                <span>
                  Ciclo Sinódico: 29.53 días • Algoritmo J2000
                </span>
              </div>
            </div>

            {/* Sub-modes with smooth switch */}
            <AnimatePresence mode="wait">
              {calendarSubMode === 'month' && (
                <motion.div
                  key="submode-month"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  <MonthView
                    year={currentYear}
                    month={currentMonth}
                    setYear={setCurrentYear}
                    setMonth={setCurrentMonth}
                    onSelectDay={(day) => setSelectedDay(day)}
                    onOpenGenerator={handleOpenGenerator}
                    settings={settings}
                  />
                </motion.div>
              )}

              {calendarSubMode === 'year' && (
                <motion.div
                  key="submode-year"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  <YearView
                    year={currentYear}
                    setYear={setCurrentYear}
                    onSelectDay={(day) => setSelectedDay(day)}
                    onOpenGenerator={handleOpenGenerator}
                    settings={settings}
                  />
                </motion.div>
              )}

              {calendarSubMode === 'seasons' && (
                <motion.div
                  key="submode-seasons"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  <DateRangeView
                    onSelectDay={(day) => setSelectedDay(day)}
                    onOpenGeneratorWithRange={handleOpenGeneratorWithRange}
                    settings={settings}
                  />
                </motion.div>
              )}

              {calendarSubMode === 'engine' && (
                <motion.div
                  key="submode-engine"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  <AdaptiveLunarEngine userSettings={settings} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.main>
        )}

        {activeTab === 'resources' && (
          <motion.main
            key="tab-resources"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-7xl px-2 sm:px-4 lg:px-6 py-2 sm:py-3 space-y-2.5 sm:space-y-3.5 pb-28 sm:pb-24 md:pb-8"
          >
            <ResourcesDirectory
              settings={settings}
              onSelectTool={(toolId) => {
                console.log('Selected resource tool:', toolId);
              }}
            />
          </motion.main>
        )}

        {activeTab === 'generator' && (
          <motion.main
            key="tab-generator"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-7xl px-2 sm:px-4 lg:px-6 py-2 sm:py-3 space-y-2.5 sm:space-y-3.5 pb-28 sm:pb-24 md:pb-8"
          >
            <PosterGenerator
              initialYear={generatorArgs.year}
              initialMonth={generatorArgs.month}
              initialRangeStart={generatorArgs.rangeStart}
              initialRangeEnd={generatorArgs.rangeEnd}
              initialThemeId={generatorArgs.themeId}
              settings={settings}
            />
          </motion.main>
        )}

        {activeTab === 'gallery' && (
          <motion.main
            key="tab-gallery"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-7xl px-2 sm:px-4 lg:px-6 py-2 sm:py-3 space-y-2.5 sm:space-y-3.5 pb-28 sm:pb-24 md:pb-8"
          >
            <StylesGallery onSelectTheme={handleSelectThemeFromGallery} />
          </motion.main>
        )}

        {activeTab === 'settings' && (
          <motion.main
            key="tab-settings"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-7xl px-2 sm:px-4 lg:px-6 py-2 sm:py-3 space-y-2.5 sm:space-y-3.5 pb-28 sm:pb-24 md:pb-8"
          >
            <SettingsModal settings={settings} setSettings={setSettings} />
          </motion.main>
        )}

        {activeTab === 'stats' && (
          <motion.div
            key="tab-stats"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            <LunarStatsView settings={settings} />
          </motion.div>
        )}

        {activeTab === 'shop' && (
          <motion.div
            key="tab-shop"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            <ShopView />
          </motion.div>
        )}

        {activeTab === 'editor' && (
          <motion.div
            key="tab-editor"
            initial={{ opacity: 0, scale: 0.995 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.995 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            {/* Sub-header toggle for Editor Subcategories */}
            <div className="mx-auto max-w-7xl px-2.5 sm:px-6 lg:px-8 pt-2.5 pb-2">
              <div className="flex flex-col xs:flex-row items-start xs:items-center justify-between gap-2.5 rounded-2xl bg-[#09090c] border border-white/[0.08] p-2 sm:p-2.5 shadow-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-widest text-[#777777] hidden sm:inline">
                    SUBCATEGORÍA:
                  </span>
                  <div className="flex items-center space-x-1.5 p-1 rounded-xl bg-black/40 border border-white/5">
                    <button
                      id="btn-submode-editor-studio"
                      onClick={() => setEditorSubMode('studio')}
                      className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer min-h-[38px] ${
                        editorSubMode === 'studio'
                          ? 'bg-white text-black font-bold shadow-md'
                          : 'text-white/70 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <BsSolidIcon name="bi-brush-fill" size={12} color="currentColor" />
                      <span>Estudio Lunar Vectorial</span>
                    </button>

                    <button
                      id="btn-submode-editor-moonimage"
                      onClick={() => setEditorSubMode('moonimage')}
                      className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer min-h-[38px] ${
                        editorSubMode === 'moonimage'
                          ? 'bg-[#ff0033] text-white font-bold shadow-[0_0_15px_rgba(255,0,51,0.4)]'
                          : 'text-white/70 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <BsSolidIcon name="bi-sliders" size={12} color="currentColor" />
                      <span>MoonImage Pro Editor</span>
                      <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded uppercase font-extrabold ${
                        editorSubMode === 'moonimage' ? 'bg-white/20 text-white' : 'bg-[#ff0033]/20 text-[#ff0033]'
                      }`}>
                        PRO
                      </span>
                    </button>
                  </div>
                </div>

                <div className="hidden md:flex items-center space-x-2 text-[11px] font-mono text-white/40">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ff0033] animate-pulse" />
                  <span>
                    {editorSubMode === 'studio'
                      ? 'Lienzo SVG Interactivo • 8 Fases Sinódicas'
                      : 'Procesamiento de Imagen • Export UHD/8K • Print Ready'}
                  </span>
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {editorSubMode === 'studio' ? (
                <motion.div
                  key="submode-studio"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  <LunarStudioEditor settings={settings} onOpenCatalog={() => setIsCatalogOpen(true)} />
                </motion.div>
              ) : (
                <motion.div
                  key="submode-moonimage"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  <MoonImageEditor userSettings={settings} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {activeTab === 'help' && (
          <motion.div
            key="tab-help"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            <HelpCenter
              onClose={() => setActiveTab('editor')}
              onNavigateToTab={(tabId) => setActiveTab(tabId as ActiveTab)}
            />
          </motion.div>
        )}

        {activeTab === 'launch' && (
          <motion.div
            key="tab-launch"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            <LaunchGrowthHub
              settings={settings}
              onOpenFeedback={() => handleOpenFeedback('Pase Pro / Consulta de Difusión', 'launch_hub')}
              onNavigateTab={(tabId) => setActiveTab(tabId as ActiveTab)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Daily Detail Modal */}
      {selectedDay && (
        <DailyDetailModal
          dayInfo={selectedDay}
          onClose={() => setSelectedDay(null)}
          onSelectDate={(newDate) => setSelectedDay(getLunarDayInfo(newDate))}
          onOpenGeneratorWithDate={handleOpenGeneratorWithDate}
          settings={settings}
        />
      )}

      {/* MoonCalendar Catalog Popup Modal */}
      <MoonCatalogModal
        isOpen={isCatalogOpen}
        onClose={() => setIsCatalogOpen(false)}
      />

      {/* User Feedback Modal */}
      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        defaultIntent={feedbackIntent}
        source={feedbackSource}
      />

      {/* Cloud Saved Calendars Firestore Modal */}
      <SavedCalendarsModal
        isOpen={isSavedModalOpen}
        onClose={() => setIsSavedModalOpen(false)}
        onLoadCalendar={handleLoadSavedCalendar}
      />

      {/* Permanent Floating Feedback Button in Bottom-Right */}
      <button
        onClick={() => handleOpenFeedback('Feedback directo desde app', 'floating_pill')}
        className="fixed bottom-5 right-5 z-40 flex items-center space-x-2 rounded-full border border-white/20 bg-[#0d0d0d]/95 hover:bg-white hover:text-black px-3.5 py-2 text-xs font-semibold text-white shadow-2xl backdrop-blur-md transition-all duration-200 cursor-pointer active:scale-95 group"
        title="Enviar feedback o sugerencia"
      >
        <span className="flex h-2 w-2 rounded-full bg-[#ff0033] group-hover:bg-[#ff0033]" />
        <BsSolidIcon name="bi-chat-square-dots-fill" size={13} color="currentColor" />
        <span className="font-mono text-[11px] uppercase tracking-wider">Feedback</span>
      </button>

      {/* High-End Minimalist Editorial Footer with Social Links & Fast Email Clipboard Copy */}
      <footer className="mt-16 sm:mt-24 border-t border-[#161616] bg-[#050505]/95 py-10 sm:py-14 text-xs text-[#a0a0a0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Top Row: Brand + Social & Email Copy Bar */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6 pb-6 border-b border-[#151515]">
            <div className="flex items-center space-x-3 text-center sm:text-left">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#111111] border border-[#222222]">
                <BsSolidIcon name="bi-moon-stars-fill" size={15} color="#ffffff" />
              </span>
              <div>
                <span className="font-bold text-white font-['Montserrat',_sans-serif] tracking-wider text-sm">
                  LUNACAL™ PRO
                </span>
                <p className="text-[11px] text-[#777777]">
                  Motor Astronómico Lunar & Plataforma Creativa 2026 — ∞
                </p>
              </div>
            </div>

            {/* Social Links & Clipboard Copy */}
            <SocialAndContactBar email="contacto@lunacal.app" />
          </div>

          {/* Bottom Row: Badges & Features Specs */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-[#888888]">
            <div className="flex items-center space-x-3">
              <span className="flex items-center space-x-1.5">
                <span className="h-2 w-2 rounded-full bg-[#ff0033] animate-pulse" />
                <span className="text-white font-medium">Ciclo J2000 en Tiempo Real</span>
              </span>
              <span>•</span>
              <span>Desplazamiento Suave</span>
              <span>•</span>
              <span>Cursor Reactivo</span>
            </div>

            <div className="flex items-center space-x-4">
              <span>Exportación 8K / 4K UHD</span>
              <span>•</span>
              <span>Vector SVG Puro</span>
              <span>•</span>
              <span>PDF 300 DPI Imprenta</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}


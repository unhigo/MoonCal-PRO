import React, { useState } from 'react';
import { LunarDayInfo, UserSettings } from '../types';
import { getMonthLunarDays, MONTH_NAMES_ES, MONTH_NAMES_SHORT_ES, WEEKDAYS_SHORT_ES } from '../utils/lunarCalculations';
import { DynamicMoon } from '../utils/lunarIcons';
import { BsSolidIcon } from './BootstrapIcons';
import { DraggableValueSelector } from './DraggableValueSelector';
import { ExportCenterModal } from './export/ExportCenterModal';
import { createDocumentFromMonth } from '../export/documentModel';

type PhaseFilter = 'all' | 'full' | 'new' | 'quarters' | 'special';

interface MonthViewProps {
  year: number;
  month: number;
  setYear: (y: number) => void;
  setMonth: (m: number) => void;
  onSelectDay: (day: LunarDayInfo) => void;
  onOpenGenerator: (year: number, month?: number) => void;
  settings: UserSettings;
}

export const MonthView: React.FC<MonthViewProps> = ({
  year,
  month,
  setYear,
  setMonth,
  onSelectDay,
  onOpenGenerator,
  settings,
}) => {
  const [filter, setFilter] = useState<PhaseFilter>('all');
  const [isExportOpen, setIsExportOpen] = useState(false);

  const days = getMonthLunarDays(year, month);
  const firstDayOfWeek = days[0].dayOfWeek; // 0 = Sun

  const handleGoToToday = () => {
    const today = new Date();
    setYear(today.getFullYear());
    setMonth(today.getMonth());
  };

  const monthOptions = MONTH_NAMES_SHORT_ES.map((name, idx) => ({
    value: idx,
    label: name.toUpperCase(),
    sublabel: MONTH_NAMES_ES[idx],
  }));

  const yearOptions = Array.from({ length: 30 }, (_, i) => ({
    value: 2026 + i,
    label: String(2026 + i),
  }));

  // Determine if a day matches the active filter
  const matchesFilter = (day: LunarDayInfo): boolean => {
    if (filter === 'all') return true;
    if (filter === 'full') return day.phaseKey === 'full_moon';
    if (filter === 'new') return day.phaseKey === 'new_moon';
    if (filter === 'quarters') return day.phaseKey === 'first_quarter' || day.phaseKey === 'third_quarter';
    if (filter === 'special') return day.isSpecialEvent || day.isMajorPhase;
    return true;
  };

  const isToday = (day: LunarDayInfo) => {
    const today = new Date();
    return (
      day.year === today.getFullYear() &&
      day.month === today.getMonth() &&
      day.dayOfMonth === today.getDate()
    );
  };

  return (
    <div className="space-y-2.5 sm:space-y-3">
      {/* Top Controls Bar with Draggable Month & Year Selectors (Compact) */}
      <div className="flex flex-col gap-2 rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-2.5 sm:p-3 shadow-lg">
        {/* Row 1: Draggable Month and Year Controllers + Hoy + Poster */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 flex-1">
            {/* Draggable Month Selector */}
            <div className="sm:col-span-7">
              <DraggableValueSelector
                id="draggable-month-selector"
                value={month}
                onChange={(m) => setMonth(Number(m))}
                options={monthOptions}
                label="Mes Lunar"
                size="xs"
                itemWidth={48}
              />
            </div>

            {/* Draggable Year Selector */}
            <div className="sm:col-span-5">
              <DraggableValueSelector
                id="draggable-year-selector"
                value={year}
                onChange={(y) => setYear(Number(y))}
                options={yearOptions}
                label="Año"
                size="xs"
                itemWidth={54}
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-1.5 pt-0.5 lg:pt-0 shrink-0 flex-wrap gap-y-1.5">
            <button
              id="btn-jump-today"
              onClick={handleGoToToday}
              className="flex items-center space-x-1.5 rounded-xl border border-[#222222] bg-[#121212] px-3.5 py-2 text-xs font-mono font-medium text-[#a0a0a0] hover:text-white hover:border-[#383838] transition active:scale-95 cursor-pointer min-h-[44px]"
            >
              <span className="h-2 w-2 rounded-full bg-[#ff0033]" />
              <span>Hoy</span>
            </button>

            <button
              id="btn-generate-poster-from-month"
              onClick={() => onOpenGenerator(year, month)}
              className="flex items-center space-x-1.5 rounded-xl bg-[#141414] border border-[#262626] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1a1a1a] hover:border-[#ff0033]/60 transition shadow-sm active:scale-95 cursor-pointer min-h-[44px]"
            >
              <BsSolidIcon name="bi-stars" size={13} color="#ffffff" />
              <span>Diseñar Póster</span>
            </button>

            <button
              id="btn-export-from-month"
              onClick={() => setIsExportOpen(true)}
              className="flex items-center space-x-1.5 rounded-xl bg-[#ff0033]/15 border border-[#ff0033]/40 px-3.5 py-2 text-xs font-bold text-white hover:bg-[#ff0033]/25 transition shadow-sm active:scale-95 cursor-pointer min-h-[44px]"
              title="Exportar Mes (PNG, SVG, PDF, Tokens, Embed)"
            >
              <BsSolidIcon name="bi-download" size={13} color="#ffffff" />
              <span>Exportar</span>
            </button>
          </div>
        </div>

        {/* Row 2: Phase Filters */}
        <div className="flex items-center space-x-2 pt-1.5 border-t border-[#161616] overflow-x-auto momentum-scroll pb-0.5">
          <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-[#888888] shrink-0">
            Filtro:
          </span>
          <div className="flex items-center space-x-1 rounded-xl bg-[#111111] p-1 border border-[#1f1f1f] text-[11px] overflow-x-auto momentum-scroll">
            <button
              onClick={() => setFilter('all')}
              className={`rounded-lg px-3 py-2 transition font-medium whitespace-nowrap cursor-pointer min-h-[44px] ${
                filter === 'all'
                  ? 'bg-[#222222] text-white shadow-sm border border-[#333333]'
                  : 'text-[#888888] hover:text-white border border-transparent'
              }`}
            >
              Todas (30)
            </button>
            <button
              onClick={() => setFilter('full')}
              className={`rounded-lg px-3 py-2 transition font-medium whitespace-nowrap cursor-pointer min-h-[44px] ${
                filter === 'full'
                  ? 'bg-[#222222] text-white shadow-sm border border-[#333333]'
                  : 'text-[#888888] hover:text-white border border-transparent'
              }`}
            >
              🌕 Llenas
            </button>
            <button
              onClick={() => setFilter('new')}
              className={`rounded-lg px-3 py-2 transition font-medium whitespace-nowrap cursor-pointer min-h-[44px] ${
                filter === 'new'
                  ? 'bg-[#222222] text-white shadow-sm border border-[#333333]'
                  : 'text-[#888888] hover:text-white border border-transparent'
              }`}
            >
              🌑 Nuevas
            </button>
            <button
              onClick={() => setFilter('quarters')}
              className={`rounded-lg px-3 py-2 transition font-medium whitespace-nowrap cursor-pointer min-h-[44px] ${
                filter === 'quarters'
                  ? 'bg-[#222222] text-white shadow-sm border border-[#333333]'
                  : 'text-[#888888] hover:text-white border border-transparent'
              }`}
            >
              🌓 Cuartos
            </button>
            <button
              onClick={() => setFilter('special')}
              className={`rounded-lg px-3 py-2 transition font-medium whitespace-nowrap cursor-pointer min-h-[44px] ${
                filter === 'special'
                  ? 'bg-[#222222] text-white shadow-sm border border-[#333333]'
                  : 'text-[#888888] hover:text-white border border-transparent'
              }`}
            >
              ✨ Eventos
            </button>
          </div>
        </div>
      </div>

      {/* Weekdays Header Grid with mathematical alignment */}
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5 md:gap-2 text-center">
        {WEEKDAYS_SHORT_ES.map((day, idx) => (
          <div
            key={day}
            className={`py-1.5 text-[9px] sm:text-[10px] font-mono font-semibold uppercase tracking-wider rounded-md border border-[#161616] ${
              idx === 0 || idx === 6
                ? 'text-white bg-[#101010]'
                : 'text-[#888888] bg-[#0c0c0c]'
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Days Grid with ergonomic touch targets */}
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5 md:gap-2">
        {/* Empty slots for month offset */}
        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div
            key={`empty-${i}`}
            className="min-h-[56px] xs:min-h-[64px] sm:min-h-[72px] lg:min-h-[82px] rounded-lg sm:rounded-xl border border-[#141414] bg-[#080808]/40 opacity-20 pointer-events-none"
          />
        ))}

        {/* Days */}
        {days.map((day) => {
          const highlighted = matchesFilter(day);
          const currentDay = isToday(day);

          return (
            <div
              key={day.dateString}
              id={`calendar-day-cell-${day.dateString}`}
              onClick={() => onSelectDay(day)}
              className={`group relative flex flex-col justify-between rounded-lg sm:rounded-xl border p-1 sm:p-2 transition-all duration-150 cursor-pointer min-h-[56px] xs:min-h-[64px] sm:min-h-[72px] lg:min-h-[82px] touch-manipulation ${
                currentDay
                  ? 'border-[#ff0033] bg-[#110808] shadow-[0_0_10px_rgba(255,0,51,0.2)] ring-1 ring-[#ff0033]/60'
                  : day.isSpecialEvent
                  ? 'border-[#38204d] bg-[#0f0a14]'
                  : day.isMajorPhase
                  ? 'border-[#2a2a2a] bg-[#101010] hover:border-[#404040]'
                  : 'border-[#181818] bg-[#0a0a0a] hover:border-[#2b2b2b] hover:bg-[#0f0f0f]'
              } ${!highlighted ? 'opacity-25 grayscale' : 'opacity-100 hover:scale-[1.02] active:scale-95'}`}
            >
              {/* Day Header: Day Number & Zodiac */}
              <div className="flex items-center justify-between w-full">
                <span
                  className={`flex h-3.5 w-3.5 sm:h-4.5 sm:w-4.5 items-center justify-center rounded text-[9px] sm:text-[10px] font-mono font-bold ${
                    currentDay
                      ? 'bg-[#ff0033] text-white shadow-[0_0_5px_#ff0033]'
                      : day.isMajorPhase
                      ? 'text-white'
                      : 'text-[#888888]'
                  }`}
                >
                  {day.dayOfMonth}
                </span>

                <span
                  className="text-[8px] sm:text-[9px] font-mono text-[#777777] group-hover:text-white transition"
                  title={`${day.zodiacSign}`}
                >
                  {day.zodiacSignSymbol}
                </span>
              </div>

              {/* Center Moon Icon (Dynamic responsive size) */}
              <div className="flex flex-col items-center justify-center my-0.5">
                {/* Mobile icon */}
                <div className="sm:hidden">
                  <DynamicMoon
                    illumination={day.illumination}
                    phaseAngleRad={day.phaseAngleRad}
                    phaseKey={day.phaseKey}
                    hemisphere={settings.hemisphere}
                    size={18}
                    litColor={day.phaseKey === 'full_moon' ? '#ffffff' : '#f0f0f0'}
                    darkColor="#121212"
                    glow={day.phaseKey === 'full_moon' || day.isSpecialEvent}
                    glowColor={day.isSpecialEvent ? 'rgba(168, 85, 247, 0.4)' : 'rgba(255, 255, 255, 0.35)'}
                  />
                </div>
                {/* Desktop icon */}
                <div className="hidden sm:block">
                  <DynamicMoon
                    illumination={day.illumination}
                    phaseAngleRad={day.phaseAngleRad}
                    phaseKey={day.phaseKey}
                    hemisphere={settings.hemisphere}
                    size={26}
                    litColor={day.phaseKey === 'full_moon' ? '#ffffff' : '#f0f0f0'}
                    darkColor="#121212"
                    glow={day.phaseKey === 'full_moon' || day.isSpecialEvent}
                    glowColor={day.isSpecialEvent ? 'rgba(168, 85, 247, 0.4)' : 'rgba(255, 255, 255, 0.35)'}
                  />
                </div>
              </div>

              {/* Bottom Details: Phase Title & Illumination */}
              <div className="text-center w-full">
                <p
                  className={`truncate text-[7.5px] sm:text-[8.5px] font-medium leading-none ${
                    day.isMajorPhase ? 'text-white font-semibold' : 'text-[#888888]'
                  }`}
                >
                  {day.phaseName}
                </p>
                <p className="text-[7px] sm:text-[8px] font-mono text-[#666666] mt-0.5 leading-none">
                  {day.illuminationPercent}%
                </p>
              </div>

              {/* Special Event Tag */}
              {day.isSpecialEvent && (
                <div className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full bg-[#ff0033] text-[7px] text-white shadow">
                  ✨
                </div>
              )}
            </div>
          );
        })}
      </div>

      {isExportOpen && (
        <ExportCenterModal
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          documentModel={createDocumentFromMonth(year, month, days, settings.hemisphere)}
        />
      )}
    </div>
  );
};


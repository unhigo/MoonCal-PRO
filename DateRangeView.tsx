import React, { useState } from 'react';
import { LunarDayInfo, UserSettings } from '../types';
import { getDateRangeLunarDays } from '../utils/lunarCalculations';
import { DynamicMoon } from '../utils/lunarIcons';
import { BsSolidIcon } from './BootstrapIcons';
import { DraggableDatePicker } from './DraggableDatePicker';
import { ExportCenterModal } from './export/ExportCenterModal';
import { createDocumentFromMonth } from '../export/documentModel';

interface DateRangeViewProps {
  onSelectDay: (day: LunarDayInfo) => void;
  onOpenGeneratorWithRange: (start: string, end: string) => void;
  settings: UserSettings;
}

export const DateRangeView: React.FC<DateRangeViewProps> = ({
  onSelectDay,
  onOpenGeneratorWithRange,
  settings,
}) => {
  const [startDate, setStartDate] = useState('2026-06-21');
  const [endDate, setEndDate] = useState('2026-09-22');
  const [isExportOpen, setIsExportOpen] = useState(false);

  const startObj = new Date(startDate);
  const endObj = new Date(endDate);

  const days = startDate && endDate && startObj <= endObj
    ? getDateRangeLunarDays(startObj, endObj)
    : [];

  const fullMoons = days.filter((d) => d.phaseKey === 'full_moon');
  const newMoons = days.filter((d) => d.phaseKey === 'new_moon');
  const avgIllumination = days.length > 0
    ? Math.round(days.reduce((acc, d) => acc + d.illuminationPercent, 0) / days.length)
    : 0;

  // Preset buttons
  const setPreset = (s: string, e: string) => {
    setStartDate(s);
    setEndDate(e);
  };

  return (
    <div className="space-y-2.5 sm:space-y-3">
      {/* Top Banner / Range Form (Compact) */}
      <div className="rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-2.5 sm:p-3.5 shadow-lg space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <div className="flex items-center space-x-1.5 text-[#888888] font-mono text-[10px] uppercase font-semibold">
              <BsSolidIcon name="bi-calendar2-range-fill" size={11} color="#ffffff" />
              <span>Explorador de Temporadas & Periodos</span>
            </div>
            <div className="flex items-center space-x-1.5 mt-0.5">
              <h2 className="text-base sm:text-lg font-bold text-white font-['Montserrat',_'Geist',_sans-serif]">
                Rango de Fechas
              </h2>
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff0033]" />
            </div>
          </div>

          {/* Quick Presets & Poster Button in Header */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setPreset('2026-06-21', '2026-09-22')}
              className="rounded-lg bg-[#121212] border border-[#222222] px-3 py-2 text-xs font-medium text-[#a0a0a0] hover:border-[#383838] hover:text-white active:scale-95 transition cursor-pointer min-h-[44px]"
            >
              Verano '26
            </button>
            <button
              onClick={() => setPreset('2026-09-23', '2026-12-20')}
              className="rounded-lg bg-[#121212] border border-[#222222] px-3 py-2 text-xs font-medium text-[#a0a0a0] hover:border-[#383838] hover:text-white active:scale-95 transition cursor-pointer min-h-[44px]"
            >
              Otoño '26
            </button>
            <button
              onClick={() => setPreset('2026-12-21', '2027-03-20')}
              className="rounded-lg bg-[#121212] border border-[#222222] px-3 py-2 text-xs font-medium text-[#a0a0a0] hover:border-[#383838] hover:text-white active:scale-95 transition cursor-pointer min-h-[44px]"
            >
              Invierno '26
            </button>
            <button
              onClick={() => setPreset('2027-03-21', '2027-06-20')}
              className="rounded-lg bg-[#121212] border border-[#222222] px-3 py-2 text-xs font-medium text-[#a0a0a0] hover:border-[#383838] hover:text-white active:scale-95 transition cursor-pointer min-h-[44px]"
            >
              Primavera '27
            </button>

            <button
              id="btn-generate-poster-from-range"
              onClick={() => onOpenGeneratorWithRange(startDate, endDate)}
              disabled={days.length === 0}
              className="flex items-center space-x-1.5 rounded-xl bg-[#141414] border border-[#262626] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1a1a1a] hover:border-[#ff0033]/60 transition shadow-sm active:scale-95 disabled:opacity-40 cursor-pointer min-h-[44px]"
            >
              <BsSolidIcon name="bi-stars" size={13} color="#ffffff" />
              <span>Generar Póster</span>
            </button>

            <button
              id="btn-export-from-range"
              onClick={() => setIsExportOpen(true)}
              disabled={days.length === 0}
              className="flex items-center space-x-1.5 rounded-xl bg-[#ff0033]/15 border border-[#ff0033]/40 px-3.5 py-2 text-xs font-bold text-white hover:bg-[#ff0033]/25 transition shadow-sm active:scale-95 disabled:opacity-40 cursor-pointer min-h-[44px]"
              title="Exportar Rango Seleccionado (PNG, SVG, PDF, Tokens, Embed)"
            >
              <BsSolidIcon name="bi-download" size={13} color="#ffffff" />
              <span>Exportar</span>
            </button>
          </div>
        </div>

        {/* Draggable Date Pickers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
          <div className="p-2 rounded-lg bg-[#090909]">
            <DraggableDatePicker
              id="draggable-start-date"
              label="Desde (Fecha Inicial)"
              value={startDate}
              onChange={(_, str) => setStartDate(str)}
              minYear={2026}
              maxYear={2050}
              compact={true}
            />
          </div>

          <div className="p-2 rounded-lg bg-[#090909]">
            <DraggableDatePicker
              id="draggable-end-date"
              label="Hasta (Fecha Final)"
              value={endDate}
              onChange={(_, str) => setEndDate(str)}
              minYear={2026}
              maxYear={2050}
              compact={true}
            />
          </div>
        </div>

        {/* Summary Stats Grid (Compact) */}
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2 pt-1 border-t border-[#181818]">
          <div className="rounded-lg bg-[#101010] p-1.5 sm:p-2 border border-[#1c1c1c] text-center">
            <span className="text-[9px] sm:text-[10px] uppercase font-mono text-[#888888] block">Duración</span>
            <p className="text-xs sm:text-sm font-bold text-white font-mono mt-0.5">{days.length} <span className="text-[9px] font-normal text-[#888888]">días</span></p>
          </div>

          <div className="rounded-lg bg-[#101010] p-1.5 sm:p-2 border border-[#1c1c1c] text-center">
            <span className="text-[9px] sm:text-[10px] uppercase font-mono text-[#888888] block">Lunas Llenas</span>
            <p className="text-xs sm:text-sm font-bold text-white font-mono mt-0.5">{fullMoons.length} <span className="text-[9px] font-normal text-[#888888]">plenas</span></p>
          </div>

          <div className="rounded-lg bg-[#101010] p-1.5 sm:p-2 border border-[#1c1c1c] text-center">
            <span className="text-[9px] sm:text-[10px] uppercase font-mono text-[#888888] block">Lunas Nuevas</span>
            <p className="text-xs sm:text-sm font-bold text-white font-mono mt-0.5">{newMoons.length} <span className="text-[9px] font-normal text-[#888888]">nuevas</span></p>
          </div>

          <div className="rounded-lg bg-[#101010] p-1.5 sm:p-2 border border-[#1c1c1c] text-center">
            <span className="text-[9px] sm:text-[10px] uppercase font-mono text-[#888888] block">Iluminación Media</span>
            <p className="text-xs sm:text-sm font-bold text-white font-mono mt-0.5">{avgIllumination}%</p>
          </div>
        </div>
      </div>

      {/* Days Grid in Range */}
      <div className="grid grid-cols-4 xs:grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 xl:grid-cols-14 gap-1 sm:gap-1.5">
        {days.map((day) => (
          <div
            key={day.dateString}
            onClick={() => onSelectDay(day)}
            className={`group relative flex flex-col items-center justify-between rounded-lg border p-1 sm:p-1.5 transition-all cursor-pointer hover:scale-105 ${
              day.isSpecialEvent
                ? 'border-[#38204d] bg-[#0f0a14]'
                : day.isMajorPhase
                ? 'border-[#2a2a2a] bg-[#101010]'
                : 'border-[#181818] bg-[#0c0c0c] hover:border-[#2a2a2a]'
            }`}
          >
            <div className="flex items-center justify-between w-full text-[8px] sm:text-[9px] font-mono text-[#888888]">
              <span>{day.dayOfMonth}/{day.month + 1}</span>
              <span>{day.zodiacSignSymbol}</span>
            </div>

            <div className="my-0.5">
              <DynamicMoon
                illumination={day.illumination}
                phaseAngleRad={day.phaseAngleRad}
                phaseKey={day.phaseKey}
                hemisphere={settings.hemisphere}
                size={20}
                litColor={day.phaseKey === 'full_moon' ? '#ffffff' : '#f0f0f0'}
                darkColor="#121212"
                glow={day.phaseKey === 'full_moon' || day.isSpecialEvent}
              />
            </div>

            <span className="text-[7.5px] sm:text-[8px] font-mono text-[#777777]">
              {day.illuminationPercent}%
            </span>
          </div>
        ))}
      </div>

      {isExportOpen && (
        <ExportCenterModal
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          documentModel={createDocumentFromMonth(startObj.getFullYear(), startObj.getMonth(), days, settings.hemisphere)}
        />
      )}
    </div>
  );
};


import React, { useState } from 'react';
import { LunarDayInfo, UserSettings } from '../types';
import { getMonthLunarDays, MONTH_NAMES_ES } from '../utils/lunarCalculations';
import { DynamicMoon } from '../utils/lunarIcons';
import { BsSolidIcon } from './BootstrapIcons';
import { DraggableValueSelector } from './DraggableValueSelector';
import { ExportCenterModal } from './export/ExportCenterModal';
import { createDocumentFromMonth } from '../export/documentModel';

interface YearViewProps {
  year: number;
  setYear: (y: number) => void;
  onSelectDay: (day: LunarDayInfo) => void;
  onOpenGenerator: (year: number) => void;
  settings: UserSettings;
}

export const YearView: React.FC<YearViewProps> = ({
  year,
  setYear,
  onSelectDay,
  onOpenGenerator,
  settings,
}) => {
  const [layoutMode, setLayoutMode] = useState<'cards' | 'matrix'>('matrix');
  const [isExportOpen, setIsExportOpen] = useState(false);

  const yearOptions = Array.from({ length: 35 }, (_, i) => ({
    value: 2026 + i,
    label: String(2026 + i),
  }));

  return (
    <div className="space-y-2.5 sm:space-y-3">
      {/* Top Header Controls with Draggable Year Selector (Compact) */}
      <div className="flex flex-col gap-2 rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-2 sm:p-2.5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex-1 max-w-sm">
            <DraggableValueSelector
              id="draggable-yearview-selector"
              value={year}
              onChange={(y) => setYear(Number(y))}
              options={yearOptions}
              label="Año del Calendario"
              size="xs"
              itemWidth={62}
            />
          </div>

          {/* Layout Switcher & Actions */}
          <div className="flex items-center justify-between sm:justify-end space-x-1.5 pt-0.5 sm:pt-0 flex-wrap gap-y-1.5">
            {/* Mode Switcher */}
            <div className="flex items-center space-x-1 rounded-xl bg-[#111111] p-1 border border-[#1f1f1f] text-xs">
              <button
                onClick={() => setLayoutMode('matrix')}
                className={`flex items-center space-x-1.5 rounded-lg px-3 py-2 transition font-medium text-xs cursor-pointer min-h-[44px] ${
                  layoutMode === 'matrix'
                    ? 'bg-[#222222] text-white shadow-sm border border-[#333333]'
                    : 'text-[#888888] hover:text-white border border-transparent'
                }`}
                title="Matriz lineal (Meses como filas, Días como columnas)"
              >
                <BsSolidIcon name="bi-grid-3x3-gap-fill" size={13} color="#ffffff" />
                <span>Matriz</span>
              </button>

              <button
                onClick={() => setLayoutMode('cards')}
                className={`flex items-center space-x-1.5 rounded-lg px-3 py-2 transition font-medium text-xs cursor-pointer min-h-[44px] ${
                  layoutMode === 'cards'
                    ? 'bg-[#222222] text-white shadow-sm border border-[#333333]'
                    : 'text-[#888888] hover:text-white border border-transparent'
                }`}
                title="12 tarjetas de meses"
              >
                <BsSolidIcon name="bi-calendar2-range-fill" size={13} color="#ffffff" />
                <span>12 Meses</span>
              </button>
            </div>

            <button
              onClick={() => onOpenGenerator(year)}
              className="flex items-center space-x-1.5 rounded-xl bg-[#141414] border border-[#262626] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1a1a1a] hover:border-[#ff0033]/60 transition shadow-sm active:scale-95 cursor-pointer min-h-[44px]"
            >
              <BsSolidIcon name="bi-stars" size={13} color="#ffffff" />
              <span>Póster Anual</span>
            </button>

            <button
              onClick={() => setIsExportOpen(true)}
              className="flex items-center space-x-1.5 rounded-xl bg-[#ff0033]/15 border border-[#ff0033]/40 px-3.5 py-2 text-xs font-bold text-white hover:bg-[#ff0033]/25 transition shadow-sm active:scale-95 cursor-pointer min-h-[44px]"
              title="Exportar Año Completo (PNG, SVG, PDF, Tokens, Embed, ZIP)"
            >
              <BsSolidIcon name="bi-download" size={13} color="#ffffff" />
              <span>Exportar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mode 1: Continuous Matrix (Months as Rows, 1-31 as Columns) */}
      {layoutMode === 'matrix' ? (
        <div className="rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-2 sm:p-3 overflow-x-auto shadow-lg">
          {/* Mobile Swipe Hint */}
          <div className="sm:hidden flex items-center justify-between text-[9px] font-mono text-[#777777] mb-1 px-1">
            <span>← Desliza 31 días →</span>
            <span>Toca día para detalles</span>
          </div>

          <div className="min-w-[720px] sm:min-w-[840px] space-y-1">
            {/* Header: Column numbers 1 to 31 */}
            <div className="grid grid-cols-[65px_repeat(31,1fr)] sm:grid-cols-[80px_repeat(31,1fr)] gap-0.5 text-center pb-1 border-b border-[#1a1a1a]">
              <span className="text-[9px] sm:text-[10px] font-mono font-semibold text-[#888888] text-left pl-1 uppercase">Mes</span>
              {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                <span key={d} className="text-[8px] sm:text-[9px] font-mono text-[#777777] font-medium">
                  {d}
                </span>
              ))}
            </div>

            {/* Rows for 12 months */}
            {Array.from({ length: 12 }, (_, m) => {
              const monthDays = getMonthLunarDays(year, m);
              const daysInMonth = monthDays.length;

              return (
                <div
                  key={m}
                  className="grid grid-cols-[65px_repeat(31,1fr)] sm:grid-cols-[80px_repeat(31,1fr)] gap-0.5 items-center rounded hover:bg-[#121212] py-0.5 transition"
                >
                  <span className="text-[10px] sm:text-[11px] font-semibold text-white font-['Montserrat',_'Geist',_sans-serif] pl-1 truncate">
                    {MONTH_NAMES_ES[m]}
                  </span>

                  {Array.from({ length: 31 }, (_, dIdx) => {
                    const dayNumber = dIdx + 1;
                    if (dayNumber > daysInMonth) {
                      return (
                        <div
                          key={`empty-${dIdx}`}
                          className="h-4.5 w-4.5 sm:h-5 sm:w-5 rounded bg-[#111111]/30 opacity-10 mx-auto"
                        />
                      );
                    }

                    const day = monthDays[dIdx];
                    const isFull = day.phaseKey === 'full_moon';
                    const isNew = day.phaseKey === 'new_moon';

                    return (
                      <div
                        key={day.dateString}
                        onClick={() => onSelectDay(day)}
                        title={`${day.dateString}: ${day.phaseName} (${day.illuminationPercent}%)`}
                        className={`group relative flex h-4.5 w-4.5 sm:h-5.5 sm:w-5.5 items-center justify-center rounded cursor-pointer transition-all hover:scale-125 hover:z-20 hover:border-[#ff0033] border ${
                          isFull
                            ? 'bg-[#181818] border-[#383838]'
                            : isNew
                            ? 'bg-[#0e0e0e] border-[#181818]'
                            : day.isMajorPhase
                            ? 'bg-[#121212] border-[#222222]'
                            : 'bg-[#080808] border-[#141414]'
                        }`}
                      >
                        <DynamicMoon
                          illumination={day.illumination}
                          phaseAngleRad={day.phaseAngleRad}
                          phaseKey={day.phaseKey}
                          hemisphere={settings.hemisphere}
                          size={13}
                          litColor={isFull ? '#ffffff' : '#e6e6e6'}
                          darkColor="#121212"
                          glow={isFull}
                          glowColor="rgba(255, 255, 255, 0.4)"
                        />
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Mode 2: 12-Month Cards Grid (Responsive 1-4 columns) */
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-2.5">
          {Array.from({ length: 12 }, (_, m) => {
            const days = getMonthLunarDays(year, m);
            const firstDay = days[0].dayOfWeek;

            return (
              <div
                key={m}
                className="rounded-lg border border-[#1a1a1a] bg-[#0c0c0c] p-2 sm:p-2.5 shadow hover:border-[#2a2a2a] transition"
              >
                <h3 className="text-[10px] sm:text-xs font-bold text-white font-['Montserrat',_'Geist',_sans-serif] uppercase mb-1">
                  {MONTH_NAMES_ES[m]}
                </h3>

                {/* Weekday headers */}
                <div className="grid grid-cols-7 gap-0.5 text-center text-[8px] font-mono text-[#777777] mb-0.5">
                  <span>D</span><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span>
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-0.5">
                  {Array.from({ length: firstDay }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-4 w-4 opacity-0" />
                  ))}

                  {days.map((day) => (
                    <div
                      key={day.dateString}
                      onClick={() => onSelectDay(day)}
                      title={`${day.dateString}: ${day.phaseName} (${day.illuminationPercent}%)`}
                      className="flex h-5 w-5 sm:h-5.5 sm:w-5.5 items-center justify-center rounded cursor-pointer hover:scale-125 hover:bg-[#181818] active:scale-95 transition relative"
                    >
                      <DynamicMoon
                        illumination={day.illumination}
                        phaseAngleRad={day.phaseAngleRad}
                        phaseKey={day.phaseKey}
                        hemisphere={settings.hemisphere}
                        size={12}
                        litColor={day.phaseKey === 'full_moon' ? '#ffffff' : '#eaeaea'}
                        darkColor="#121212"
                        glow={day.phaseKey === 'full_moon'}
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isExportOpen && (
        <ExportCenterModal
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          documentModel={createDocumentFromMonth(year, 0, [], settings.hemisphere)}
        />
      )}
    </div>
  );
};


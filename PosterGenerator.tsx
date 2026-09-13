import React, { useState, useEffect, useRef } from 'react';
import {
  ExportFormat,
  ExportResolution,
  PosterConfig,
  PosterFormat,
  PosterOrientation,
  StyleTheme,
  UserSettings,
} from '../types';
import { POSTER_THEMES, getThemeById } from '../styles/posterThemes';
import {
  downloadPosterImage,
  downloadPosterPDF,
  downloadPosterSVG,
  renderPosterToCanvas,
} from '../utils/canvasRenderer';
import { MONTH_NAMES_ES, MONTH_NAMES_SHORT_ES } from '../utils/lunarCalculations';
import { BsSolidIcon } from './BootstrapIcons';
import { DraggableValueSelector } from './DraggableValueSelector';
import { useAuth } from '../contexts/AuthContext';
import { ExportCenterModal } from './export/ExportCenterModal';
import { createDocumentFromPoster } from '../export/documentModel';

interface PosterGeneratorProps {
  initialYear?: number;
  initialMonth?: number;
  initialRangeStart?: string;
  initialRangeEnd?: string;
  initialThemeId?: string;
  settings: UserSettings;
}

export const PosterGenerator: React.FC<PosterGeneratorProps> = ({
  initialYear = 2026,
  initialMonth,
  initialRangeStart,
  initialRangeEnd,
  initialThemeId,
  settings,
}) => {
  // Main Poster Configuration State
  const [config, setConfig] = useState<PosterConfig>({
    year: initialYear,
    month: initialMonth,
    rangeStart: initialRangeStart,
    rangeEnd: initialRangeEnd,
    isCustomRange: Boolean(initialRangeStart && initialRangeEnd),
    orientation: 'portrait',
    format: 'a4',
    themeId: initialThemeId || 'editorial-minimalist',
    hemisphere: settings.hemisphere,
    showPhaseNames: true,
    showIllumination: true,
    showTraditionalNames: true,
    showZodiac: true,
    showDayNumbers: true,
    showWeekdays: true,
    showGridLines: true,
    showConstellations: true,
    showNotesHighlight: false,
    language: 'es',
    title: 'CALENDARIO LUNAR',
    subtitle: '',
    quote: 'Sincroniza tus pasos con la danza eterna del cosmos.',
    bgOpacity: 85,
    bgBlur: 0,
    bgBrightness: 100,
    bgContrast: 100,
  });

  // Synchronize when initial props change
  useEffect(() => {
    if (initialThemeId) {
      setConfig((prev) => ({ ...prev, themeId: initialThemeId }));
    }
  }, [initialThemeId]);

  useEffect(() => {
    setConfig((prev) => ({
      ...prev,
      year: initialYear || prev.year,
      month: initialMonth,
      rangeStart: initialRangeStart,
      rangeEnd: initialRangeEnd,
      isCustomRange: Boolean(initialRangeStart && initialRangeEnd),
    }));
  }, [initialYear, initialMonth, initialRangeStart, initialRangeEnd]);

  // Active Tool Panel
  const [activePanel, setActivePanel] = useState<'theme' | 'format' | 'text' | 'image' | 'colors' | 'toggles'>('theme');

  // Export State
  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
  const [exportResolution, setExportResolution] = useState<ExportResolution>('hd');
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [isExportCenterOpen, setIsExportCenterOpen] = useState(false);

  // Cloud Save State
  const { user, login, saveCalendar } = useAuth();
  const [isSavingCloud, setIsSavingCloud] = useState(false);
  const [cloudSaveSuccess, setCloudSaveSuccess] = useState(false);
  const [cloudSaveError, setCloudSaveError] = useState<string | null>(null);

  // AI Generation State
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  // Preview Canvas Ref
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const exportCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  const activeTheme = getThemeById(config.themeId);

  const handleSaveToCloud = async () => {
    if (!user) {
      try {
        await login();
      } catch (err: any) {
        return;
      }
    }
    
    setIsSavingCloud(true);
    setCloudSaveError(null);
    try {
      await saveCalendar({
        title: config.title || `Calendario Lunar ${config.year}`,
        year: config.year,
        month: config.month,
        rangeStart: config.rangeStart,
        rangeEnd: config.rangeEnd,
        styleId: config.themeId,
        layoutId: config.format,
        showPhaseNames: config.showPhaseNames,
        showIllumination: config.showIllumination,
        showTraditionalNames: config.showTraditionalNames,
        showZodiac: config.showZodiac,
        showDayNumbers: config.showDayNumbers,
        showWeekdays: config.showWeekdays,
        showGridLines: config.showGridLines,
        showConstellations: config.showConstellations,
        quote: config.quote,
        bgOpacity: config.bgOpacity,
      });
      setCloudSaveSuccess(true);
      setTimeout(() => setCloudSaveSuccess(false), 3000);
    } catch (err: any) {
      setCloudSaveError(err?.message || 'Error al guardar en Firestore');
    } finally {
      setIsSavingCloud(false);
    }
  };

  // Re-render preview canvas whenever config changes
  useEffect(() => {
    let isMounted = true;
    const renderPreview = async () => {
      if (previewCanvasRef.current) {
        await renderPosterToCanvas(previewCanvasRef.current, config, activeTheme, 'hd');
      }
    };

    renderPreview();
    return () => {
      isMounted = false;
    };
  }, [config, activeTheme]);

  // Handle custom image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setConfig((prev) => ({
            ...prev,
            bgImage: event.target?.result as string,
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Generate AI Title or Quote via backend Gemini API
  const handleAiGenerate = async (type: 'quote' | 'title') => {
    setIsGeneratingAi(true);
    try {
      const res = await fetch('/api/lunar-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptType: type,
          year: config.year,
          month: config.month,
          themeName: activeTheme.name,
          language: config.language,
        }),
      });
      const data = await res.json();
      if (data.text) {
        if (type === 'quote') {
          setConfig((prev) => ({ ...prev, quote: data.text }));
        } else {
          setConfig((prev) => ({ ...prev, title: data.text }));
        }
      }
    } catch {
      // Fallback
      if (type === 'quote') {
        setConfig((prev) => ({
          ...prev,
          quote: 'Cada ciclo lunar es un recordatorio del renacer continuo del universo.',
        }));
      }
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // Execute High-Resolution Export
  const handleDownload = async () => {
    setIsExporting(true);
    setExportSuccess(false);

    try {
      // Create off-screen canvas for selected resolution (HD, 2K, 4K, 8K)
      const offscreen = document.createElement('canvas');
      await renderPosterToCanvas(offscreen, config, activeTheme, exportResolution);

      const filename = `LunaCal_${config.year}_${activeTheme.id}_${exportResolution}.${exportFormat}`;

      if (exportFormat === 'pdf') {
        downloadPosterPDF(offscreen, config, filename);
      } else if (exportFormat === 'svg') {
        downloadPosterSVG(config, activeTheme, filename);
      } else {
        downloadPosterImage(offscreen, exportFormat, filename);
      }

      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (e) {
      console.error('Error during poster export:', e);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6 pb-28 sm:pb-12">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-4 sm:p-5 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-[#a0a0a0] font-mono text-xs uppercase font-semibold">
            <BsSolidIcon name="bi-stars" size={13} color="#ffffff" />
            <span>Estudio de Diseño de Calendarios</span>
          </div>
          <div className="flex items-center space-x-2 mt-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-['Montserrat',_'Geist',_sans-serif]">
              Generador de Pósters Lunares
            </h2>
            <span className="h-2 w-2 rounded-full bg-[#ff0033]" />
          </div>
          <p className="text-xs text-[#a0a0a0] mt-0.5">
            Crea impresiones de arte astronómico en alta definición (hasta 8K), listas para enmarcar o compartir.
          </p>
        </div>

        {/* Quick Format & Orientation Toggles */}
        <div className="flex items-center space-x-2 flex-wrap gap-y-2">
          {/* Orientation Toggle */}
          <button
            id="btn-toggle-orientation"
            onClick={() =>
              setConfig((prev) => ({
                ...prev,
                orientation: prev.orientation === 'portrait' ? 'landscape' : 'portrait',
              }))
            }
            className="flex items-center space-x-1.5 rounded-lg border border-[#222222] bg-[#121212] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#181818] transition min-h-[44px] cursor-pointer"
          >
            <BsSolidIcon name="bi-arrow-clockwise" size={14} color="#ffffff" />
            <span className="capitalize">{config.orientation === 'portrait' ? 'Vertical' : 'Horizontal'}</span>
          </button>

          {/* Scope Selector: Year vs Month vs Range */}
          <select
            value={config.isCustomRange ? 'range' : config.month !== undefined ? 'month' : 'year'}
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'year') {
                setConfig((prev) => ({ ...prev, month: undefined, isCustomRange: false }));
              } else if (val === 'month') {
                setConfig((prev) => ({ ...prev, month: prev.month ?? 0, isCustomRange: false }));
              } else {
                setConfig((prev) => ({
                  ...prev,
                  isCustomRange: true,
                  rangeStart: prev.rangeStart || '2026-06-21',
                  rangeEnd: prev.rangeEnd || '2026-09-22',
                }));
              }
            }}
            className="rounded-lg border border-[#222222] bg-[#121212] px-3.5 py-2 text-xs font-semibold text-white focus:border-[#ff0033] focus:outline-none cursor-pointer font-mono min-h-[44px]"
          >
            <option value="year">📅 Año Completo ({config.year})</option>
            <option value="month">🗓️ Mes Específico</option>
            <option value="range">🧭 Rango / Temporada</option>
          </select>
        </div>
      </div>

      {/* Main Workspace: Left Controls Editor + Center Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Left Column: Canva-style Toolset Tabs & Panels */}
        <div className="lg:col-span-5 space-y-4">
          {/* Tool Switcher Tabs with 44px min-height */}
          <div className="flex items-center gap-1.5 rounded-xl bg-[#0e0e0e] p-1.5 border border-[#1a1a1a] text-xs font-medium overflow-x-auto momentum-scroll max-w-full pb-1.5">
            <button
              onClick={() => setActivePanel('theme')}
              className={`flex items-center space-x-1.5 rounded-lg px-3.5 py-2.5 transition whitespace-nowrap min-h-[44px] cursor-pointer ${
                activePanel === 'theme' ? 'bg-[#1e1e1e] text-white border border-[#333333] font-semibold' : 'text-[#888888] hover:text-white'
              }`}
            >
              <BsSolidIcon name="bi-palette-fill" size={14} color="#ffffff" />
              <span>Estilo</span>
            </button>

            <button
              onClick={() => setActivePanel('format')}
              className={`flex items-center space-x-1.5 rounded-lg px-3.5 py-2.5 transition whitespace-nowrap min-h-[44px] cursor-pointer ${
                activePanel === 'format' ? 'bg-[#1e1e1e] text-white border border-[#333333] font-semibold' : 'text-[#888888] hover:text-white'
              }`}
            >
              <BsSolidIcon name="bi-sliders" size={14} color="#ffffff" />
              <span>Formato</span>
            </button>

            <button
              onClick={() => setActivePanel('text')}
              className={`flex items-center space-x-1.5 rounded-lg px-3.5 py-2.5 transition whitespace-nowrap min-h-[44px] cursor-pointer ${
                activePanel === 'text' ? 'bg-[#1e1e1e] text-white border border-[#333333] font-semibold' : 'text-[#888888] hover:text-white'
              }`}
            >
              <BsSolidIcon name="bi-type" size={14} color="#ffffff" />
              <span>Textos & IA</span>
            </button>

            <button
              onClick={() => setActivePanel('image')}
              className={`flex items-center space-x-1.5 rounded-lg px-3.5 py-2.5 transition whitespace-nowrap min-h-[44px] cursor-pointer ${
                activePanel === 'image' ? 'bg-[#1e1e1e] text-white border border-[#333333] font-semibold' : 'text-[#888888] hover:text-white'
              }`}
            >
              <BsSolidIcon name="bi-image-fill" size={14} color="#ffffff" />
              <span>Fondo & Filtros</span>
            </button>

            <button
              onClick={() => setActivePanel('toggles')}
              className={`flex items-center space-x-1.5 rounded-lg px-3.5 py-2.5 transition whitespace-nowrap min-h-[44px] cursor-pointer ${
                activePanel === 'toggles' ? 'bg-[#1e1e1e] text-white border border-[#333333] font-semibold' : 'text-[#888888] hover:text-white'
              }`}
            >
              <BsSolidIcon name="bi-eye-fill" size={14} color="#ffffff" />
              <span>Capas</span>
            </button>
          </div>

          {/* Panel 1: Theme Selector (10 visual templates) */}
          {activePanel === 'theme' && (
            <div className="rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-4 sm:p-5 space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                10 Estilos Visuales Prémium
              </h3>

              <div className="grid grid-cols-2 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
                {POSTER_THEMES.map((theme) => {
                  const isSelected = theme.id === config.themeId;
                  return (
                    <div
                      key={theme.id}
                      onClick={() => setConfig((prev) => ({ ...prev, themeId: theme.id }))}
                      className={`relative flex flex-col justify-between rounded-lg border p-3 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-[#ff0033] bg-[#140808] shadow-md ring-1 ring-[#ff0033]/60'
                          : 'border-[#1e1e1e] bg-[#101010] hover:border-[#333333]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-bold text-white font-['Montserrat',_'Geist',_sans-serif]">
                            {theme.name}
                          </span>
                          {isSelected && <BsSolidIcon name="bi-check-lg" size={14} color="#ffffff" />}
                        </div>

                        {/* Color palette preview bubbles */}
                        <div className="flex items-center space-x-1 mb-2">
                          <span className="h-3 w-3 rounded-full border border-white/20" style={{ backgroundColor: theme.colors.bg }} />
                          <span className="h-3 w-3 rounded-full border border-white/20" style={{ backgroundColor: theme.colors.textPrimary }} />
                          <span className="h-3 w-3 rounded-full border border-white/20" style={{ backgroundColor: theme.colors.moonLit }} />
                          <span className="h-3 w-3 rounded-full border border-white/20" style={{ backgroundColor: theme.colors.accent }} />
                        </div>

                        <p className="text-[10px] text-[#888888] line-clamp-2 leading-relaxed">
                          {theme.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Panel 2: Formats, Year & Scope */}
          {activePanel === 'format' && (
            <div className="rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-4 sm:p-5 space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                Ajustes de Formato & Tiempo
              </h3>

              {/* Format selection */}
              <div>
                <label className="block text-xs font-medium text-[#a0a0a0] mb-2 font-mono">
                  Proporción y Formato de Impresión:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'a4', name: 'A4 Estándar' },
                    { id: 'a3', name: 'A3 Póster' },
                    { id: 'square', name: '1:1 Cuadrado' },
                    { id: 'wide169', name: '16:9 Banner' },
                    { id: 'mobile916', name: '9:16 Móvil' },
                  ].map((fmt) => (
                    <button
                      key={fmt.id}
                      onClick={() => setConfig((prev) => ({ ...prev, format: fmt.id as PosterFormat }))}
                      className={`rounded-lg border p-2 text-center text-xs font-medium transition ${
                        config.format === fmt.id
                          ? 'border-[#ff0033] bg-[#140808] text-white ring-1 ring-[#ff0033]/60'
                          : 'border-[#1e1e1e] bg-[#121212] text-[#888888] hover:text-white'
                      }`}
                    >
                      {fmt.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Year & Hemisphere Controls */}
              <div className="space-y-3">
                <DraggableValueSelector
                  id="draggable-poster-year"
                  value={config.year}
                  onChange={(y) => setConfig((prev) => ({ ...prev, year: Number(y) }))}
                  min={2026}
                  max={2060}
                  label="Año del Calendario"
                  size="sm"
                  itemWidth={64}
                />

                <div>
                  <label className="block text-xs font-medium text-[#a0a0a0] mb-1 font-mono">
                    Hemisferio de Observación:
                  </label>
                  <select
                    value={config.hemisphere}
                    onChange={(e) => setConfig((prev) => ({ ...prev, hemisphere: e.target.value as 'north' | 'south' }))}
                    className="w-full rounded-lg border border-[#222222] bg-[#121212] px-3 py-2 text-xs text-white focus:border-[#ff0033] focus:outline-none cursor-pointer"
                  >
                    <option value="north">Norte (Waxing derecha)</option>
                    <option value="south">Sur (Waxing izquierda)</option>
                  </select>
                </div>
              </div>

              {/* Specific Month if Month Mode */}
              {config.month !== undefined && !config.isCustomRange && (
                <div className="pt-1">
                  <DraggableValueSelector
                    id="draggable-poster-month"
                    value={config.month}
                    onChange={(m) => setConfig((prev) => ({ ...prev, month: Number(m) }))}
                    options={MONTH_NAMES_SHORT_ES.map((name, idx) => ({
                      value: idx,
                      label: name.toUpperCase(),
                      sublabel: MONTH_NAMES_ES[idx],
                    }))}
                    label="Mes a Visualizar"
                    size="sm"
                    itemWidth={58}
                  />
                </div>
              )}
            </div>
          )}

          {/* Panel 3: Typography & AI Generation */}
          {activePanel === 'text' && (
            <div className="rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Textos & Citas Cósmicas
                </h3>
                <span className="text-[10px] font-semibold text-white bg-[#181818] border border-[#282828] px-2 py-0.5 rounded flex items-center space-x-1">
                  <BsSolidIcon name="bi-stars" size={11} color="#ffffff" />
                  <span>Gemini AI</span>
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-[#a0a0a0] font-mono">Título Principal:</label>
                  <button
                    onClick={() => handleAiGenerate('title')}
                    disabled={isGeneratingAi}
                    className="text-[11px] text-white hover:text-[#a0a0a0] underline font-medium disabled:opacity-50"
                  >
                    {isGeneratingAi ? 'Pensando...' : '✨ Sugerir con IA'}
                  </button>
                </div>
                <input
                  type="text"
                  value={config.title}
                  onChange={(e) => setConfig((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="CALENDARIO LUNAR 2026"
                  className="w-full rounded-lg border border-[#222222] bg-[#121212] px-3 py-2 text-xs text-white focus:border-[#ff0033] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#a0a0a0] mb-1 font-mono">
                  Subtítulo personalizado (Opcional):
                </label>
                <input
                  type="text"
                  value={config.subtitle}
                  onChange={(e) => setConfig((prev) => ({ ...prev, subtitle: e.target.value }))}
                  placeholder="Dejar en blanco para auto-generar"
                  className="w-full rounded-lg border border-[#222222] bg-[#121212] px-3 py-2 text-xs text-white focus:border-[#ff0033] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-[#a0a0a0] font-mono">Cita o Reflexión Lunar:</label>
                  <button
                    onClick={() => handleAiGenerate('quote')}
                    disabled={isGeneratingAi}
                    className="text-[11px] text-white hover:text-[#a0a0a0] underline font-medium disabled:opacity-50"
                  >
                    {isGeneratingAi ? 'Generando...' : '✨ Generar Cita Poética'}
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={config.quote}
                  onChange={(e) => setConfig((prev) => ({ ...prev, quote: e.target.value }))}
                  placeholder="Frase inspiradora sobre los ciclos de la luna..."
                  className="w-full rounded-lg border border-[#222222] bg-[#121212] px-3 py-2 text-xs text-white focus:border-[#ff0033] focus:outline-none resize-none"
                />
              </div>
            </div>
          )}

          {/* Panel 4: Custom Image & Filters */}
          {activePanel === 'image' && (
            <div className="rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-4 sm:p-5 space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                Imagen de Fondo & Filtros de Estudio
              </h3>

              {/* Upload image */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#a0a0a0] font-mono">
                  Subir Imagen Propia (Texturas, Noches Estelares, Arte):
                </label>
                <div className="flex items-center space-x-2">
                  <label className="flex-1 flex items-center justify-center space-x-2 rounded-lg border border-dashed border-[#333333] bg-[#121212] px-4 py-3 cursor-pointer hover:border-white hover:bg-[#181818] transition text-xs text-white">
                    <BsSolidIcon name="bi-upload" size={13} color="#ffffff" />
                    <span>Seleccionar archivo PNG/JPG</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>

                  {config.bgImage && (
                    <button
                      onClick={() => setConfig((prev) => ({ ...prev, bgImage: undefined }))}
                      className="p-3 rounded-lg border border-[#222222] bg-[#121212] text-[#ff0033] hover:bg-[#1c1c1c] transition"
                      title="Eliminar fondo"
                    >
                      <BsSolidIcon name="bi-trash-fill" size={13} color="#ffffff" />
                    </button>
                  )}
                </div>
              </div>

              {/* Filter sliders */}
              <div className="space-y-3 pt-2">
                <div>
                  <div className="flex justify-between text-xs text-[#a0a0a0] mb-1 font-mono">
                    <span>Opacidad del Fondo</span>
                    <span className="text-white">{config.bgOpacity}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={config.bgOpacity}
                    onChange={(e) => setConfig((prev) => ({ ...prev, bgOpacity: Number(e.target.value) }))}
                    className="w-full accent-white cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-[#a0a0a0] mb-1 font-mono">
                    <span>Desenfoque (Blur)</span>
                    <span className="text-white">{config.bgBlur}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    value={config.bgBlur}
                    onChange={(e) => setConfig((prev) => ({ ...prev, bgBlur: Number(e.target.value) }))}
                    className="w-full accent-white cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-xs text-[#a0a0a0] mb-1 font-mono">
                      <span>Brillo</span>
                      <span className="text-white">{config.bgBrightness}%</span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={150}
                      value={config.bgBrightness}
                      onChange={(e) => setConfig((prev) => ({ ...prev, bgBrightness: Number(e.target.value) }))}
                      className="w-full accent-white cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-[#a0a0a0] mb-1 font-mono">
                      <span>Contraste</span>
                      <span className="text-white">{config.bgContrast}%</span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={150}
                      value={config.bgContrast}
                      onChange={(e) => setConfig((prev) => ({ ...prev, bgContrast: Number(e.target.value) }))}
                      className="w-full accent-white cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Panel 5: Layers & Display Toggles */}
          {activePanel === 'toggles' && (
            <div className="rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-4 sm:p-5 space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                Capas & Opciones de Visualización
              </h3>

              <div className="space-y-2">
                {[
                  { key: 'showDayNumbers', label: 'Mostrar números de días (1-31)' },
                  { key: 'showPhaseNames', label: 'Mostrar nombres de las fases' },
                  { key: 'showIllumination', label: 'Mostrar porcentaje de iluminación (%)' },
                  { key: 'showTraditionalNames', label: 'Mostrar nombres tradicionales (Luna de Lobo, etc.)' },
                  { key: 'showZodiac', label: 'Mostrar signos zodiacales lunares' },
                  { key: 'showGridLines', label: 'Mostrar marcos y líneas de cuadrícula' },
                  { key: 'showConstellations', label: 'Mostrar constelaciones estelares' },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between rounded-lg bg-[#111111] p-2.5 border border-[#1e1e1e] cursor-pointer hover:bg-[#161616] transition"
                  >
                    <span className="text-xs text-white">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={Boolean((config as any)[item.key])}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, [item.key]: e.target.checked }))
                      }
                      className="rounded border-[#333333] bg-[#0c0c0c] text-white focus:ring-0 h-4 w-4"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live Poster Stage & Export Hub */}
        <div className="lg:col-span-7 space-y-4">
          {/* Canvas Live Stage Preview */}
          <div className="rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-3 sm:p-5 shadow-2xl flex flex-col items-center justify-center relative overflow-hidden min-h-[360px] sm:min-h-[480px] lg:min-h-[520px]">
            {/* Stage controls bar */}
            <div className="w-full flex items-center justify-between pb-3 mb-3 border-b border-[#181818] text-xs flex-wrap gap-2">
              <div className="flex items-center space-x-2">
                <span className="inline-block h-2 w-2 rounded-full bg-[#ff0033] animate-pulse" />
                <span className="font-mono text-white font-semibold uppercase text-[11px] sm:text-xs">
                  Vista Previa en Vivo ({activeTheme.name})
                </span>
              </div>

              <div className="flex items-center space-x-1.5 text-[#a0a0a0]">
                <span className="font-mono text-[10px] sm:text-[11px] uppercase">
                  {config.orientation} • {config.format.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Rendered HTML5 Canvas Container */}
            <div className="relative w-full max-w-full flex items-center justify-center overflow-auto p-1 sm:p-2">
              <canvas
                id="poster-preview-canvas"
                ref={previewCanvasRef}
                className="max-h-[380px] sm:max-h-[500px] lg:max-h-[560px] w-auto max-w-full rounded border border-[#222222] shadow-2xl transition-all duration-300"
                style={{
                  maxWidth: '100%',
                  objectFit: 'contain',
                }}
              />
            </div>
          </div>

          {/* Export Controls Box */}
          <div className="rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-4 sm:p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Opciones de Exportación & Descarga
                </h4>
                <p className="text-xs text-[#a0a0a0]">
                  Selecciona la resolución y el formato deseado para obtener un archivo óptimo.
                </p>
              </div>

              {/* Format pills */}
              <div className="flex items-center space-x-1 rounded-lg bg-[#111111] p-1 border border-[#222222] text-xs overflow-x-auto momentum-scroll">
                {(['png', 'jpeg', 'webp', 'svg', 'pdf'] as ExportFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => setExportFormat(fmt)}
                    className={`rounded px-3 py-2 uppercase font-mono font-bold transition min-h-[36px] sm:min-h-[40px] cursor-pointer ${
                      exportFormat === fmt ? 'bg-white text-black shadow' : 'text-[#888888] hover:text-white'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            {/* Resolution Selector & Download Button */}
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 pt-1">
              {(['hd', '2k', '4k', '8k'] as ExportResolution[]).map((res) => (
                <button
                  key={res}
                  onClick={() => setExportResolution(res)}
                  className={`rounded-lg border p-2.5 sm:p-3 text-left transition min-h-[50px] cursor-pointer active:scale-95 ${
                    exportResolution === res
                      ? 'border-[#ff0033] bg-[#140808] text-white ring-1 ring-[#ff0033]/60'
                      : 'border-[#1e1e1e] bg-[#121212] text-[#888888] hover:text-white'
                  }`}
                >
                  <span className="block text-xs font-mono font-bold uppercase text-white">
                    {res === 'hd' ? 'HD (1080p)' : res === '2k' ? '2K QHD' : res === '4k' ? '4K UHD' : '8K Master'}
                  </span>
                  <span className="block text-[10px] text-[#777777] mt-0.5 font-mono">
                    {res === 'hd' ? '1080 × 1920' : res === '2k' ? '1440 × 2560' : res === '4k' ? '2160 × 3840' : '4320 × 7680 px'}
                  </span>
                </button>
              ))}
            </div>

            {/* Action Buttons: Guardar en Firebase + Centro Pro + Descargar Póster */}
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-4 gap-2.5 sm:gap-3">
              <button
                id="btn-save-cloud-poster"
                onClick={handleSaveToCloud}
                disabled={isSavingCloud}
                className="w-full sm:col-span-1 flex items-center justify-center space-x-2 rounded-lg bg-[#14141d] hover:bg-[#1f1f2d] border border-white/20 py-3 text-xs sm:text-sm font-bold text-white transition active:scale-[0.99] disabled:opacity-50 cursor-pointer shadow-md min-h-[46px]"
                title="Guardar este diseño en tu cuenta de Firebase"
              >
                {isSavingCloud ? (
                  <>
                    <BsSolidIcon name="bi-arrow-repeat" size={16} color="#ffffff" className="animate-spin" />
                    <span>Guardando...</span>
                  </>
                ) : cloudSaveSuccess ? (
                  <>
                    <BsSolidIcon name="bi-cloud-check-fill" size={16} color="#34d399" />
                    <span className="text-emerald-400">¡Guardado!</span>
                  </>
                ) : (
                  <>
                    <BsSolidIcon name="bi-cloud-arrow-up-fill" size={16} color="#ffffff" />
                    <span>En Firebase</span>
                  </>
                )}
              </button>

              <button
                id="btn-open-export-center"
                onClick={() => setIsExportCenterOpen(true)}
                className="w-full sm:col-span-1 flex items-center justify-center space-x-2 rounded-lg bg-gradient-to-r from-[#ff0033] to-[#ff4400] hover:from-[#e6002e] hover:to-[#e63b00] border border-[#ff0033]/40 py-3 text-xs sm:text-sm font-bold text-white transition active:scale-[0.99] cursor-pointer shadow-lg shadow-[#ff0033]/20 min-h-[46px]"
                title="Abrir Centro de Exportación Pro (8K, Impresión 300 DPI, Código, Embed, IA)"
              >
                <BsSolidIcon name="bi-lightning-charge-fill" size={15} color="#ffffff" />
                <span>Export Pro v2</span>
              </button>

              <button
                id="btn-download-poster-primary"
                onClick={handleDownload}
                disabled={isExporting}
                className="w-full sm:col-span-2 flex items-center justify-center space-x-2.5 rounded-lg bg-white py-3 text-xs sm:text-sm font-extrabold text-black hover:bg-[#eaeaea] active:scale-[0.99] transition disabled:opacity-50 cursor-pointer shadow-lg min-h-[46px]"
              >
                {isExporting ? (
                  <>
                    <BsSolidIcon name="bi-arrow-repeat" size={16} color="#000000" className="animate-spin" />
                    <span>Renderizando {exportResolution.toUpperCase()}...</span>
                  </>
                ) : exportSuccess ? (
                  <>
                    <BsSolidIcon name="bi-check-lg" size={16} color="#000000" />
                    <span>¡Descarga Completada!</span>
                  </>
                ) : (
                  <>
                    <BsSolidIcon name="bi-download" size={16} color="#000000" />
                    <span>Descarga Rápida ({exportFormat.toUpperCase()})</span>
                  </>
                )}
              </button>
            </div>

            {cloudSaveError && (
              <div className="p-2.5 rounded-lg bg-red-950/60 border border-red-500/30 text-xs text-red-300">
                {cloudSaveError}
              </div>
            )}
          </div>
        </div>
      </div>

      {isExportCenterOpen && (
        <ExportCenterModal
          isOpen={isExportCenterOpen}
          onClose={() => setIsExportCenterOpen(false)}
          documentModel={createDocumentFromPoster(config, activeTheme)}
          sourceElement={previewCanvasRef.current}
        />
      )}
    </div>
  );
};


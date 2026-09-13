import React from 'react';
import { POSTER_THEMES } from '../styles/posterThemes';
import { DynamicMoon } from '../utils/lunarIcons';
import { BsSolidIcon } from './BootstrapIcons';

interface StylesGalleryProps {
  onSelectTheme: (themeId: string) => void;
}

export const StylesGallery: React.FC<StylesGalleryProps> = ({ onSelectTheme }) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-5 sm:p-6 shadow-xl">
        <div className="flex items-center space-x-2 text-[#a0a0a0] font-mono text-xs uppercase font-semibold">
          <BsSolidIcon name="bi-palette-fill" size={13} color="#ffffff" />
          <span>Galería de Plantillas & Sistemas de Diseño</span>
        </div>
        <div className="flex items-center space-x-2 mt-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-['Montserrat',_'Geist',_sans-serif]">
            10 Estilos Visuales de Autor
          </h2>
          <span className="h-2 w-2 rounded-full bg-[#ff0033]" />
        </div>
        <p className="text-xs sm:text-sm text-[#a0a0a0] mt-1 max-w-2xl">
          Cada estilo ha sido creado con una cuidada dirección de arte: paletas de color armonizadas, tipografías distintivas y orbes lunares ajustados para calendarios de pared de alta gama.
        </p>
      </div>

      {/* Grid of 10 Themes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {POSTER_THEMES.map((theme) => {
          return (
            <div
              key={theme.id}
              className="group relative flex flex-col justify-between rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-5 shadow-xl transition-all duration-300 hover:border-[#333333] hover:shadow-2xl overflow-hidden"
            >
              {/* Top Accent Line */}
              <div
                className="absolute top-0 left-0 right-0 h-1"
                style={{ backgroundColor: theme.colors.accent || '#ff0033' }}
              />

              <div>
                {/* Theme Mockup Visual Header */}
                <div
                  className="relative h-44 w-full rounded-lg p-4 flex flex-col justify-between overflow-hidden mb-4 border border-white/10"
                  style={{
                    backgroundColor: theme.colors.bg,
                    color: theme.colors.textPrimary,
                  }}
                >
                  {/* Subtle border inside mockup */}
                  <div
                    className="absolute inset-2 border pointer-events-none opacity-40 rounded"
                    style={{ borderColor: theme.colors.border }}
                  />

                  {/* Header text in mockup */}
                  <div className="relative z-10 text-center">
                    <p
                      className="text-xs uppercase font-bold tracking-widest"
                      style={{ fontFamily: theme.fontHeading, color: theme.colors.textPrimary }}
                    >
                      CALENDARIO LUNAR
                    </p>
                    <p
                      className="text-[9px] opacity-75 mt-0.5"
                      style={{ fontFamily: theme.fontBody, color: theme.colors.textSecondary }}
                    >
                      2026 • EFEMÉRIDES CELESTES
                    </p>
                  </div>

                  {/* Moon phases demonstration in mockup */}
                  <div className="relative z-10 flex items-center justify-center space-x-3 py-2">
                    <DynamicMoon
                      illumination={0.0}
                      phaseAngleRad={0}
                      size={24}
                      litColor={theme.colors.moonLit}
                      darkColor={theme.colors.moonDark}
                    />
                    <DynamicMoon
                      illumination={0.5}
                      phaseAngleRad={Math.PI / 2}
                      size={28}
                      litColor={theme.colors.moonLit}
                      darkColor={theme.colors.moonDark}
                    />
                    <DynamicMoon
                      illumination={1.0}
                      phaseAngleRad={Math.PI}
                      size={34}
                      litColor={theme.colors.moonLit}
                      darkColor={theme.colors.moonDark}
                      glow={true}
                      glowColor={theme.colors.highlight}
                    />
                    <DynamicMoon
                      illumination={0.5}
                      phaseAngleRad={(3 * Math.PI) / 2}
                      size={28}
                      litColor={theme.colors.moonLit}
                      darkColor={theme.colors.moonDark}
                    />
                    <DynamicMoon
                      illumination={0.0}
                      phaseAngleRad={2 * Math.PI}
                      size={24}
                      litColor={theme.colors.moonLit}
                      darkColor={theme.colors.moonDark}
                    />
                  </div>

                  {/* Footer tag in mockup */}
                  <div className="relative z-10 text-center">
                    <span
                      className="text-[8px] font-mono opacity-60 uppercase"
                      style={{ color: theme.colors.textMuted }}
                    >
                      DISEÑO MATEMÁTICO DE ALTA PRECISIÓN
                    </span>
                  </div>
                </div>

                {/* Name & Description */}
                <h3 className="text-lg font-bold text-white font-['Montserrat',_'Geist',_sans-serif] mb-1">
                  {theme.name}
                </h3>
                <p className="text-xs text-[#a0a0a0] leading-relaxed min-h-[38px]">
                  {theme.description}
                </p>

                {/* Typography info */}
                <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-[#888888] py-2 border-t border-b border-[#181818]">
                  <span>Tipografía:</span>
                  <span className="text-white truncate max-w-[170px]">
                    {theme.fontHeading.replace(/['"]+/g, '').split(',')[0]}
                  </span>
                </div>

                {/* Color Palette Swatches */}
                <div className="mt-3 flex items-center space-x-2">
                  <span className="text-[10px] uppercase font-mono text-[#888888]">Paleta:</span>
                  <div className="flex items-center space-x-1.5">
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/20 shadow-sm"
                      style={{ backgroundColor: theme.colors.bg }}
                      title={`Fondo: ${theme.colors.bg}`}
                    />
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/20 shadow-sm"
                      style={{ backgroundColor: theme.colors.textPrimary }}
                      title={`Texto: ${theme.colors.textPrimary}`}
                    />
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/20 shadow-sm"
                      style={{ backgroundColor: theme.colors.moonLit }}
                      title={`Luna: ${theme.colors.moonLit}`}
                    />
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/20 shadow-sm"
                      style={{ backgroundColor: theme.colors.accent }}
                      title={`Acento: ${theme.colors.accent}`}
                    />
                  </div>
                </div>
              </div>

              {/* Action button */}
              <div className="mt-4 sm:mt-5 pt-3 border-t border-[#181818]">
                <button
                  onClick={() => onSelectTheme(theme.id)}
                  className="w-full flex items-center justify-center space-x-2 rounded-xl bg-[#141414] border border-[#242424] px-4 py-3 text-xs font-bold text-white hover:bg-[#1a1a1a] hover:border-[#ff0033]/60 active:scale-95 transition min-h-[44px]"
                >
                  <BsSolidIcon name="bi-stars" size={14} color="#ffffff" />
                  <span>Usar esta Plantilla</span>
                  <BsSolidIcon name="bi-arrow-right" size={14} color="#ffffff" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};


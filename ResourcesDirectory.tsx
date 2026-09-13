import React, { useState } from 'react';
import { UserSettings } from '../types';
import { BsSolidIcon } from './BootstrapIcons';
import { CosmosCompassTool } from './tools/CosmosCompassTool';
import { GeminiGuideTool } from './tools/GeminiGuideTool';
import { FishingPointsTool } from './tools/FishingPointsTool';
import { AstroDailyTool } from './tools/AstroDailyTool';
import { MareasTool } from './tools/MareasTool';
import { InteractiveLunarCalendarTool } from './tools/InteractiveLunarCalendarTool';
import { PhotoFoVTool } from './tools/PhotoFoVTool';
import { MoonSearchTool } from './tools/MoonSearchTool';
import { SimplePaintTool } from './tools/SimplePaintTool';
import { GridCraftProTool } from './tools/GridCraftProTool';
import { SnowCraftTool } from './tools/SnowCraftTool';
import { MareasDashboardTool } from './tools/MareasDashboardTool';
import { QuoteCraftStudioTool } from './tools/QuoteCraftStudioTool';
import { TwitchPanelStudioTool } from './tools/TwitchPanelStudioTool';
import { GradientCraftTool } from './tools/GradientCraftTool';
import { CalendarLinkProTool } from './tools/CalendarLinkProTool';
import { MoonCatalogTool } from './tools/MoonCatalogTool';
import { DeepSpaceWavesTool } from './tools/DeepSpaceWavesTool';
import { EarthSunMoon3DTool } from './tools/EarthSunMoon3DTool';
import { AstronomicalAtlasTool } from './tools/AstronomicalAtlasTool';
import { GravitationalForceTool } from './tools/GravitationalForceTool';
import { MagnetismCompassTool } from './tools/MagnetismCompassTool';
import { OrbitalLab3DTool } from './tools/OrbitalLab3DTool';
import { LunacalAllInOneTool } from './tools/LunacalAllInOneTool';

interface ResourcesDirectoryProps {
  settings: UserSettings;
  onSelectTool?: (toolId: string) => void;
}

interface ResourceItem {
  id: string;
  title: string;
  category: 'astronomia' | 'astrofisica' | 'astrologia' | 'simuladores' | 'visualizadores' | 'espacial';
  description: string;
  apiBadge: string;
  status: 'activo' | 'proximamente' | 'en_desarrollo';
  icon: string;
}

const INITIAL_RESOURCES: ResourceItem[] = [
  {
    id: 'moon-catalog',
    title: 'MoonCalendar Catalog // Telemetry Live',
    category: 'visualizadores',
    description: 'Catálogo de telemetría en tiempo real: proyección atmosférica RGB, prismas ópticos, letreros vintage espaciales, relojes magnéticos y equipamiento astronómico con carrusel inmersivo.',
    apiBadge: 'Telemetry Live v2.0',
    status: 'activo',
    icon: 'bi-broadcast-pin'
  },
  {
    id: 'calendarlink-pro',
    title: 'CalendarLink Pro // Deep Space Edition',
    category: 'visualizadores',
    description: 'Generador de enlaces estelares para Google Calendar, descarga de archivos .ICS (Apple Calendar/Outlook) y fragmentos HTML embebibles con estética editorial de alta gama.',
    apiBadge: 'CalendarLink Pro v1.0',
    status: 'activo',
    icon: 'bi-calendar3'
  },
  {
    id: 'gradient-craft',
    title: 'GradientCraft // Generador de Gradientes CSS | Espacio Profundo',
    category: 'visualizadores',
    description: 'Generador editorial de gradientes CSS lineales, radiales y cónicos. Rotación angular, puntos de color interactivos, presets estelares y copiado de CSS.',
    apiBadge: 'GradientCraft CSS v1.0',
    status: 'activo',
    icon: 'bi-stars'
  },
  {
    id: 'astrodaily',
    title: 'ASTRODAILY // Espacio Profundo Minimalista',
    category: 'astrologia',
    description: 'Plano cósmico diario, 12 arquetipos del zodíaco, tránsitos planetarios, oráculo de tarot diario con cartas reveladas y comprobador de sinergia cósmica.',
    apiBadge: 'AstroDaily Deep Space v1.0',
    status: 'activo',
    icon: 'bi-moon-stars-fill'
  },
  {
    id: 'quotecraft',
    title: 'QuoteCraft Studio // Espacio Profundo Minimalista',
    category: 'visualizadores',
    description: 'Generador editorial de citas y reflexiones en espacio profundo. Fondos degradados espaciales, texturas, polvo estelar interactivo, control tipográfico y exportación en alta calidad.',
    apiBadge: 'QuoteCraft Engine v1.0',
    status: 'activo',
    icon: 'bi-quote'
  },
  {
    id: 'twitch-panel',
    title: 'Twitch Panel Studio // Paneles Streamer Espacio Profundo',
    category: 'visualizadores',
    description: 'Generador profesional de paneles para Twitch (320x120px) con estilo espacio profundo. Plantillas rápidas, iconos espaciales y de streaming, patrones de rejilla/puntos, gradientes y exportación PNG/CSS.',
    apiBadge: 'Twitch Canvas Studio 320x120',
    status: 'activo',
    icon: 'bi-twitch'
  },
  {
    id: 'mareas-dashboard',
    title: 'MAREAS // Professional Marine & Astronomical Dashboard',
    category: 'astronomia',
    description: 'Previsiones marítimas profesionales, telemetría atmosférica, curvas armónicas de mareas con Chart.js, mapa táctico global Leaflet y exportación 4K.',
    apiBadge: 'Marine Telemetry Pro v2.4.1',
    status: 'activo',
    icon: 'bi-compass-fill'
  },
  {
    id: 'snowcraft',
    title: 'SnowCraft // Falling Snow Generator (Deep Space)',
    category: 'simuladores',
    description: 'Generador minimalista de efectos de nieve y partículas estelares. Configuración de densidad, velocidad, viento horizontal, desenfoque y exportación de código.',
    apiBadge: 'HTML5 Particle Engine',
    status: 'activo',
    icon: 'bi-snow'
  },
  {
    id: 'gridcraft-pro',
    title: 'GridCraft Pro // Deep Space Pattern Generator',
    category: 'visualizadores',
    description: 'Sintetizador de rejillas de transparencia y patrones en espacio profundo. Checkerboard, dots, mesh, exportación CSS, SVG y PNG HD/2K/4K/8K.',
    apiBadge: 'GridCraft 2.0 Engine',
    status: 'activo',
    icon: 'bi-grid-3x3'
  },
  {
    id: 'simple-paint',
    title: 'Pintura Sencilla // Espacio Profundo',
    category: 'visualizadores',
    description: 'Suite de dibujo y pintura minimalista en espacio profundo. Pincel, borrador, formas geométricas, colores y exportación a PNG.',
    apiBadge: 'HTML5 Canvas 2D',
    status: 'activo',
    icon: 'bi-palette-fill'
  },
  {
    id: 'lunar-ephemeris',
    title: 'Cosmos.Nav // Brújula & Efemérides Lunares',
    category: 'astronomia',
    description: 'Orientación magnética estelar, efemérides solares y fases lunares con iconos vectoriales de alta precisión.',
    apiBadge: 'NASA / J2000 API',
    status: 'activo',
    icon: 'bi-compass-fill'
  },
  {
    id: 'gemini-guide',
    title: 'Guía Lunar con Inteligencia Artificial (Gemini)',
    category: 'astrologia',
    description: 'Generación de guías lunares personalizadas según enfoque (jardinería, bienestar, astrología) y tono.',
    apiBadge: 'Google Gemini 2.5 Flash',
    status: 'activo',
    icon: 'bi-stars'
  },
  {
    id: 'fishing-points',
    title: 'Fishing Points Pro // Mapa & Bitácora',
    category: 'simuladores',
    description: 'Previsiones de pesca, mapa táctico interactivo con Leaflet, pronóstico solunar y registro de capturas.',
    apiBadge: 'Open-Meteo & Leaflet API',
    status: 'activo',
    icon: 'bi-water'
  },
  {
    id: 'mareas-marine',
    title: 'MAREAS // Marine & Astro Dashboard',
    category: 'astronomia',
    description: 'Tablas armónicas de mareas, coeficientes de actividad, oleaje y boyas telemétricas costeras.',
    apiBadge: 'Marine Telemetry API',
    status: 'activo',
    icon: 'bi-graph-up-arrow'
  },
  {
    id: 'interactive-lunar-calendar',
    title: 'Calendario Lunar Interactivo & Guías',
    category: 'astronomia',
    description: 'Cuadrícula lunar mensual precisa, cálculo de iluminación, edad lunar y guías para huerto y belleza.',
    apiBadge: 'Synodic Engine v2',
    status: 'activo',
    icon: 'bi-calendar-date-fill'
  },
  {
    id: 'photo-fov-3d',
    title: 'Photo Ephemeris // Simulador de FoV 3D',
    category: 'simuladores',
    description: 'Cálculo de campo de visión angular, cobertura de encuadre y perspectiva óptica para exteriores.',
    apiBadge: 'TPE Optics Engine',
    status: 'activo',
    icon: 'bi-camera-fill'
  },
  {
    id: 'moon-search',
    title: 'Moon Search // Espacio Profundo v3.1',
    category: 'astronomia',
    description: 'Búsqueda avanzada de efemérides lunares, posiciones zodiacales y matriz de eventos de espacio profundo.',
    apiBadge: 'J2000 Ephemeris Engine',
    status: 'activo',
    icon: 'bi-search'
  },
  {
    id: 'deep-space-waves',
    title: 'Ondas del Espacio Profundo // Lab Minimalista',
    category: 'simuladores',
    description: 'Laboratorio de física de ondas de agua, sonido acústico y radiación electromagnética de luz con fuentes interactivas.',
    apiBadge: 'Wave Physics Engine v2.6',
    status: 'activo',
    icon: 'bi-soundwave'
  },
  {
    id: 'earth-sun-moon-3d',
    title: 'Modelo Tierra, Sol y Luna // Observatorio 3D',
    category: 'astronomia',
    description: 'Observatorio astronómico 3D con iluminación solar dinámica, corona de plasma, rotación axial y ciclo de fases lunares.',
    apiBadge: 'Three.js Ephemeris 3D',
    status: 'activo',
    icon: 'bi-globe-americas'
  },
  {
    id: 'astronomical-atlas',
    title: 'Atlas Astronómico // Mecánica Orbital',
    category: 'astronomia',
    description: 'Simulador 3D de mecánica orbital: Sistema Solar, Apolo 16, satélites, lunas galileanas y perturbaciones gravitacionales.',
    apiBadge: 'Orbital Atlas Engine v3.2',
    status: 'activo',
    icon: 'bi-compass-fill'
  },
  {
    id: 'gravitational-force',
    title: 'Laboratorio de Fuerza Gravitacional // Dinámica Dual',
    category: 'astrofisica',
    description: 'Simulador de ley de gravitación universal con masas configurables, vectores de atracción mutua F12/F21 y cinta métrica.',
    apiBadge: 'Newtonian Gravity v1.4',
    status: 'activo',
    icon: 'bi-magnet-fill'
  },
  {
    id: 'magnetism-compass',
    title: 'Herramientas de Magnetismo y Brújula',
    category: 'astrofisica',
    description: 'Simulador interactivo de campo dipolar magnético, matriz de brújulas, líneas de flujo gaussiano y sonda telemétrica.',
    apiBadge: 'Magnetic Flux Dynamics',
    status: 'activo',
    icon: 'bi-compass'
  },
  {
    id: 'orbital-lab-3d',
    title: '3D ORBITAL LAB // Eclipses & Lagrange',
    category: 'astronomia',
    description: 'Laboratorio astronómico 3D: conos de sombra umbra/penumbra, alineación de eclipses, puntos de Lagrange y ciclo sinódico.',
    apiBadge: 'Celestial Mechanics 3D',
    status: 'activo',
    icon: 'bi-moon-stars-fill'
  },
  {
    id: 'lunacal-all-in-one',
    title: 'LUNACAL All-In-One // J2000 Pro Suite',
    category: 'simuladores',
    description: 'Generador de pósters editoriales, telemetría de fases lunares, distribución anual, temporadas y cálculo sinódico exacto.',
    apiBadge: 'J2000 Engine + Canvas 8K',
    status: 'activo',
    icon: 'bi-stars'
  },
  {
    id: 'iss-tracker',
    title: 'Rastreador de la Estación Espacial (ISS)',
    category: 'espacial',
    description: 'Ubicación en tiempo real, velocidad, altitud y trayectoria orbital sobre la Tierra.',
    apiBadge: 'WheresTheISS API',
    status: 'proximamente',
    icon: 'bi-rocket-takeoff-fill'
  }
];

const ACTIVE_TOOL_IDS = [
  'moon-catalog',
  'calendarlink-pro',
  'gradient-craft',
  'quotecraft',
  'twitch-panel',
  'mareas-dashboard',
  'snowcraft',
  'gridcraft-pro',
  'simple-paint',
  'lunar-ephemeris',
  'gemini-guide',
  'fishing-points',
  'astrodaily',
  'mareas-marine',
  'interactive-lunar-calendar',
  'photo-fov-3d',
  'moon-search',
  'deep-space-waves',
  'earth-sun-moon-3d',
  'astronomical-atlas',
  'gravitational-force',
  'magnetism-compass',
  'orbital-lab-3d',
  'lunacal-all-in-one'
];

export const ResourcesDirectory: React.FC<ResourcesDirectoryProps> = ({ settings }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [toast, setToast] = useState<{ msg: string; kind: 'ok' | 'error' } | null>(null);

  const showToast = (msg: string, kind: 'ok' | 'error') => {
    setToast({ msg, kind });
    setTimeout(() => setToast(null), 3500);
  };

  const filteredResources = INITIAL_RESOURCES.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-8rem)] w-full gap-6 relative">
      {toast && (
        <div className="fixed top-20 right-6 z-50 rounded-xl bg-[#111111] border border-[#333333] px-4 py-3 text-xs text-white shadow-2xl flex items-center space-x-2">
          <span className={`h-2 w-2 rounded-full ${toast.kind === 'ok' ? 'bg-[#ff0033]' : 'bg-red-500'}`} />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Sidebar Navigation Menu (Horizontal scrollable on mobile, sticky sidebar on desktop) */}
      <aside className={`flex-shrink-0 transition-all duration-300 ${sidebarOpen ? 'w-full lg:w-72' : 'w-full lg:w-16'} rounded-2xl border border-[#1a1a1a] bg-[#090909] p-3 sm:p-4 flex flex-col`}>
        <div className="flex items-center justify-between pb-3 border-b border-[#181818]">
          <div className="flex items-center space-x-2">
            <span className="flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center rounded-lg bg-[#141414] border border-[#262626]">
              <BsSolidIcon name="bi-grid-fill" size={13} color="#ffffff" />
            </span>
            <span className="text-xs font-bold uppercase tracking-widest text-white font-mono">Índice de Herramientas</span>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg border border-[#222222] bg-[#111111] text-[#a0a0a0] hover:text-white transition"
            title={sidebarOpen ? 'Colapsar menú' : 'Expandir menú'}
          >
            <BsSolidIcon name={sidebarOpen ? 'bi-chevron-left' : 'bi-chevron-right'} size={12} color="#ffffff" />
          </button>
        </div>

        <div className="mt-3 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-y-auto pb-1 lg:pb-0 flex-1 max-w-full">
          <button
            onClick={() => {
              setActiveToolId(null);
              setSelectedCategory('all');
            }}
            className={`flex items-center space-x-2.5 rounded-xl px-3 py-2.5 text-xs transition whitespace-nowrap min-h-[40px] flex-shrink-0 lg:w-full ${
              activeToolId === null && selectedCategory === 'all'
                ? 'bg-[#ff0033]/20 border border-[#ff0033]/50 text-white font-bold'
                : 'text-[#999999] hover:bg-[#121212] hover:text-white border border-transparent'
            }`}
          >
            <BsSolidIcon name="bi-boxes" size={15} color="#ff0033" />
            <span>Todas</span>
          </button>

          {[
            { id: 'moon-catalog', label: 'Catálogo Telemetría', icon: 'bi-broadcast-pin' },
            { id: 'calendarlink-pro', label: 'CalendarLink Pro', icon: 'bi-calendar3' },
            { id: 'gradient-craft', label: 'GradientCraft', icon: 'bi-stars' },
            { id: 'quotecraft', label: 'QuoteCraft Studio', icon: 'bi-quote' },
            { id: 'twitch-panel', label: 'Twitch Panels', icon: 'bi-twitch' },
            { id: 'mareas-dashboard', label: 'MAREAS Pro', icon: 'bi-compass-fill' },
            { id: 'snowcraft', label: 'SnowCraft', icon: 'bi-snow' },
            { id: 'gridcraft-pro', label: 'GridCraft Pro', icon: 'bi-grid-3x3' },
            { id: 'simple-paint', label: 'Pintura Sencilla', icon: 'bi-palette-fill' },
            { id: 'lunar-ephemeris', label: 'Cosmos.Nav', icon: 'bi-compass-fill' },
            { id: 'gemini-guide', label: 'Guía Gemini IA', icon: 'bi-stars' },
            { id: 'fishing-points', label: 'Fishing Points', icon: 'bi-water' },
            { id: 'astrodaily', label: 'AstroDaily', icon: 'bi-moon-stars-fill' },
            { id: 'mareas-marine', label: 'MAREAS', icon: 'bi-graph-up-arrow' },
            { id: 'interactive-lunar-calendar', label: 'Calendario Pro', icon: 'bi-calendar-date-fill' },
            { id: 'photo-fov-3d', label: 'Photo FoV', icon: 'bi-camera-fill' },
            { id: 'moon-search', label: 'Moon Search', icon: 'bi-search' },
            { id: 'deep-space-waves', label: 'Ondas Espacio', icon: 'bi-soundwave' },
            { id: 'earth-sun-moon-3d', label: 'Tierra Sol Luna 3D', icon: 'bi-globe-americas' },
            { id: 'astronomical-atlas', label: 'Atlas Orbital 3D', icon: 'bi-compass-fill' },
            { id: 'gravitational-force', label: 'Fuerza Gravitacional', icon: 'bi-magnet-fill' },
            { id: 'magnetism-compass', label: 'Magnetismo & Brújula', icon: 'bi-compass' },
            { id: 'orbital-lab-3d', label: '3D Orbital Lab', icon: 'bi-moon-stars-fill' },
            { id: 'lunacal-all-in-one', label: 'LUNACAL Suite J2000', icon: 'bi-stars' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                if (ACTIVE_TOOL_IDS.includes(cat.id)) {
                  setActiveToolId(cat.id);
                } else {
                  setActiveToolId(null);
                  setSelectedCategory(cat.id);
                }
              }}
              className={`flex items-center space-x-2.5 rounded-xl px-3 py-2.5 text-xs transition whitespace-nowrap min-h-[40px] flex-shrink-0 lg:w-full ${
                activeToolId === cat.id || (selectedCategory === cat.id && activeToolId === null)
                  ? 'bg-[#181818] border border-[#333333] text-white font-bold'
                  : 'text-[#999999] hover:bg-[#121212] hover:text-white border border-transparent'
              }`}
            >
              <BsSolidIcon name={cat.icon} size={15} color="#ffffff" />
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 space-y-6">
        {activeToolId !== null ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setActiveToolId(null)}
                className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#121212] border border-[#262626] text-xs text-white hover:border-[#ff0033] active:scale-95 transition min-h-[44px]"
              >
                <span>←</span>
                <span>Volver al Directorio</span>
              </button>
            </div>

            {activeToolId === 'moon-catalog' && <MoonCatalogTool />}
            {activeToolId === 'calendarlink-pro' && <CalendarLinkProTool settings={settings} />}
            {activeToolId === 'gradient-craft' && <GradientCraftTool settings={settings} />}
            {activeToolId === 'quotecraft' && <QuoteCraftStudioTool />}
            {activeToolId === 'twitch-panel' && <TwitchPanelStudioTool />}
            {activeToolId === 'mareas-dashboard' && <MareasDashboardTool />}
            {activeToolId === 'snowcraft' && <SnowCraftTool />}
            {activeToolId === 'gridcraft-pro' && <GridCraftProTool />}
            {activeToolId === 'simple-paint' && <SimplePaintTool />}
            {activeToolId === 'lunar-ephemeris' && <CosmosCompassTool settings={settings} />}
            {activeToolId === 'gemini-guide' && <GeminiGuideTool settings={settings} onToast={showToast} />}
            {activeToolId === 'fishing-points' && <FishingPointsTool settings={settings} />}
            {activeToolId === 'astrodaily' && <AstroDailyTool settings={settings} />}
            {activeToolId === 'mareas-marine' && <MareasTool settings={settings} />}
            {activeToolId === 'interactive-lunar-calendar' && <InteractiveLunarCalendarTool settings={settings} />}
            {activeToolId === 'photo-fov-3d' && <PhotoFoVTool settings={settings} />}
            {activeToolId === 'moon-search' && <MoonSearchTool settings={settings} />}
            {activeToolId === 'deep-space-waves' && <DeepSpaceWavesTool />}
            {activeToolId === 'earth-sun-moon-3d' && <EarthSunMoon3DTool />}
            {activeToolId === 'astronomical-atlas' && <AstronomicalAtlasTool />}
            {activeToolId === 'gravitational-force' && <GravitationalForceTool />}
            {activeToolId === 'magnetism-compass' && <MagnetismCompassTool />}
            {activeToolId === 'orbital-lab-3d' && <OrbitalLab3DTool />}
            {activeToolId === 'lunacal-all-in-one' && <LunacalAllInOneTool settings={settings} />}
          </div>
        ) : (
          <>
            {/* Top Header & Search Bar */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-2xl border border-[#1a1a1a] bg-[#0c0c0c] p-5 shadow-xl">
              <div>
                <div className="flex items-center space-x-2 text-[#a0a0a0] font-mono text-xs uppercase font-semibold">
                  <BsSolidIcon name="bi-terminal-fill" size={13} color="#ffffff" />
                  <span>Directorio de Recursos & APIs</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-['Montserrat',_'Geist',_sans-serif] mt-1">
                  Hub de Herramientas Astronómicas
                </h2>
                <p className="text-xs text-[#a0a0a0] mt-0.5">
                  Explora simuladores, widgets y visores conectados a datos espaciales y APIs en tiempo real.
                </p>
              </div>

              <div className="w-full md:w-72">
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[#666666]">
                    <BsSolidIcon name="bi-search" size={13} color="#888888" />
                  </span>
                  <input
                    type="text"
                    placeholder="Buscar herramienta..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-xl border border-[#222222] bg-[#121212] pl-9 pr-4 py-2.5 text-xs text-white placeholder-[#666666] focus:border-[#ff0033] focus:outline-none font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Tools Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredResources.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    if (ACTIVE_TOOL_IDS.includes(item.id)) {
                      setActiveToolId(item.id);
                    }
                  }}
                  className={`group relative flex flex-col justify-between rounded-2xl border ${
                    item.status === 'activo' ? 'border-[#262626] bg-[#0d0d0d] hover:border-[#ff0033] cursor-pointer' : 'border-[#1c1c1c] bg-[#0d0d0d]/60 opacity-80'
                  } p-5 shadow-xl transition-all`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#161616] border border-[#262626] text-white">
                        <BsSolidIcon name={item.icon} size={18} color="#ffffff" />
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-mono uppercase font-bold tracking-wider ${
                        item.status === 'activo'
                          ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/50'
                          : item.status === 'proximamente'
                          ? 'bg-amber-950/60 text-amber-300 border border-amber-800/50'
                          : 'bg-indigo-950/60 text-indigo-300 border border-indigo-800/50'
                      }`}>
                        {item.status === 'activo' ? 'Activo / API' : item.status === 'proximamente' ? 'Próximamente' : 'En Desarrollo'}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white font-['Montserrat',_'Geist',_sans-serif] group-hover:text-[#ff0033] transition">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#999999] mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#181818] flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#a0a0a0] flex items-center space-x-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#ff0033]" />
                      <span>{item.apiBadge}</span>
                    </span>
                    <span className="text-white font-bold group-hover:translate-x-1 transition flex items-center space-x-1">
                      <span>{item.status === 'activo' ? 'Abrir' : 'Pronto'}</span>
                      <span>→</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {filteredResources.length === 0 && (
              <div className="rounded-2xl border border-[#1c1c1c] bg-[#0c0c0c] p-12 text-center text-[#888888] font-mono text-xs">
                No se encontraron herramientas que coincidan con la búsqueda.
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

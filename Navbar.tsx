import React, { useState, useRef, useEffect } from 'react';
import { UserSettings } from '../types';
import { BsSolidIcon } from './BootstrapIcons';
import { UserAuthBadge } from './UserAuthBadge';

export type ActiveTab = 'editor' | 'calendar' | 'stats' | 'resources' | 'generator' | 'gallery' | 'settings' | 'shop' | 'help' | 'launch';
export type CalendarSubMode = 'month' | 'year' | 'seasons' | 'engine';
export type EditorSubMode = 'studio' | 'moonimage';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  calendarSubMode: CalendarSubMode;
  setCalendarSubMode: (mode: CalendarSubMode) => void;
  editorSubMode?: EditorSubMode;
  setEditorSubMode?: (mode: EditorSubMode) => void;
  settings: UserSettings;
  setSettings: React.Dispatch<React.SetStateAction<UserSettings>>;
  onQuickGenerate: () => void;
  onOpenCatalog?: () => void;
  onOpenSavedDesigns?: () => void;
}

const renderDockSolidIcon = (id: ActiveTab, isActive: boolean) => {
  const color = '#ffffff';
  const size = isActive ? 18 : 16;
  switch (id) {
    case 'editor':
      return <BsSolidIcon name="bi-brush-fill" size={size} color={color} />;
    case 'calendar':
      return <BsSolidIcon name="bi-calendar3-fill" size={size} color={color} />;
    case 'stats':
      return <BsSolidIcon name="bi-bar-chart-fill" size={size} color={color} />;
    case 'resources':
      return <BsSolidIcon name="bi-boxes" size={size} color={color} />;
    case 'generator':
      return <BsSolidIcon name="bi-stars" size={size} color={color} />;
    case 'gallery':
      return <BsSolidIcon name="bi-palette-fill" size={size} color={color} />;
    case 'help':
      return <BsSolidIcon name="bi-question-circle-fill" size={size} color={color} />;
    case 'settings':
      return <BsSolidIcon name="bi-gear-fill" size={size} color={color} />;
    case 'shop':
      return <BsSolidIcon name="bi-bag-fill" size={size} color={color} />;
    case 'launch':
      return <BsSolidIcon name="bi-rocket-takeoff-fill" size={size} color={color} />;
    default:
      return <BsSolidIcon name="bi-moon-stars-fill" size={size} color={color} />;
  }
};

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  calendarSubMode,
  setCalendarSubMode,
  editorSubMode = 'studio',
  setEditorSubMode,
  settings,
  setSettings,
  onQuickGenerate,
  onOpenCatalog,
  onOpenSavedDesigns,
}) => {
  const [isSpecialMenuOpen, setIsSpecialMenuOpen] = useState(false);
  const [editorMenuOpen, setEditorMenuOpen] = useState(false);
  const [calendarMenuOpen, setCalendarMenuOpen] = useState(false);
  const [generatorMenuOpen, setGeneratorMenuOpen] = useState(false);
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);
  const [utcTime, setUtcTime] = useState<string>('--:--:--');
  const editorMenuRef = useRef<HTMLDivElement>(null);
  const calendarMenuRef = useRef<HTMLDivElement>(null);
  const generatorMenuRef = useRef<HTMLDivElement>(null);
  const settingsMenuRef = useRef<HTMLDivElement>(null);

  const toggleDarkMode = () => {
    setSettings((prev) => {
      const next = !prev.isDarkMode;
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return { ...prev, isDarkMode: next };
    });
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (editorMenuRef.current && !editorMenuRef.current.contains(event.target as Node)) {
        setEditorMenuOpen(false);
      }
      if (calendarMenuRef.current && !calendarMenuRef.current.contains(event.target as Node)) {
        setCalendarMenuOpen(false);
      }
      if (generatorMenuRef.current && !generatorMenuRef.current.contains(event.target as Node)) {
        setGeneratorMenuOpen(false);
      }
      if (settingsMenuRef.current && !settingsMenuRef.current.contains(event.target as Node)) {
        setSettingsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Live UTC Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const h = String(now.getUTCHours()).padStart(2, '0');
      const m = String(now.getUTCMinutes()).padStart(2, '0');
      const s = String(now.getUTCSeconds()).padStart(2, '0');
      setUtcTime(`${h}:${m}:${s}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Lock body scroll when special menu overlay is open
  useEffect(() => {
    if (isSpecialMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isSpecialMenuOpen]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSpecialMenuOpen) {
        setIsSpecialMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSpecialMenuOpen]);

  const navItems: { id: ActiveTab; label: string; icon: string }[] = [
    { id: 'editor', label: 'Editor', icon: 'bi-brush-fill' },
    { id: 'calendar', label: 'Calendario', icon: 'bi-calendar3-fill' },
    { id: 'stats', label: 'Stats', icon: 'bi-bar-chart-fill' },
    { id: 'resources', label: 'Recursos', icon: 'bi-boxes' },
    { id: 'generator', label: 'Generador', icon: 'bi-stars' },
    { id: 'settings', label: 'Ajustes', icon: 'bi-gear-fill' },
  ];

  const mobileNavItems: { id: ActiveTab; label: string; icon: string }[] = [
    { id: 'editor', label: 'Editor', icon: 'bi-brush-fill' },
    { id: 'calendar', label: 'Calendario', icon: 'bi-calendar3-fill' },
    { id: 'stats', label: 'Stats', icon: 'bi-bar-chart-fill' },
    { id: 'generator', label: 'Generador', icon: 'bi-stars' },
    { id: 'launch', label: 'Difusión', icon: 'bi-rocket-takeoff-fill' },
    { id: 'help', label: 'Help', icon: 'bi-question-circle-fill' },
    { id: 'shop', label: 'Shop', icon: 'bi-bag-fill' },
    { id: 'settings', label: 'Ajustes', icon: 'bi-gear-fill' },
  ];

  const handleNavigate = (tab: ActiveTab) => {
    setActiveTab(tab);
    setIsSpecialMenuOpen(false);
    setCalendarMenuOpen(false);
    setGeneratorMenuOpen(false);
    setSettingsMenuOpen(false);
  };

  return (
    <>
      {/* 1. TOP STICKY NAVIGATION BAR WITH FULL DESKTOP MENU & SPECIAL MENU BUTTON */}
      <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#050505]/92 backdrop-blur-xl transition-all duration-300">
        <div className="mx-auto flex h-14 sm:h-16 md:h-20 max-w-7xl items-center justify-between px-2.5 sm:px-6 lg:px-8 relative">
          
          {/* LADO IZQUIERDO: Logotipo de la marca + Navegación Superior Desktop */}
          <div className="flex items-center space-x-2.5 sm:space-x-4 lg:space-x-8 shrink-0">
            <div
              id="brand-logo-btn"
              onClick={() => {
                setActiveTab('editor');
                setIsSpecialMenuOpen(false);
              }}
              className="flex cursor-pointer items-center space-x-2 sm:space-x-3 transition-opacity hover:opacity-85 group shrink-0"
            >
              <div className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-[#0e0e0e] border border-white/15 p-1 shadow-sm group-hover:border-white/30 transition-all shrink-0">
                <svg viewBox="0 0 100 100" className="h-4 w-4 sm:h-5 sm:w-5 text-white">
                  <circle cx="50" cy="50" r="42" fill="#141414" stroke="#444444" strokeWidth="2" />
                  <path d="M 50 8 A 42 42 0 0 1 50 92 A 20 42 0 0 0 50 8 Z" fill="#ffffff" />
                </svg>
                <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff0033] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ff0033]"></span>
                </span>
              </div>
              <div className="shrink-0">
                <div className="flex items-center space-x-1.5">
                  <span className="font-['Montserrat',_'Geist',_sans-serif] text-sm sm:text-base font-extrabold tracking-tight text-white">
                    LUNACAL
                  </span>
                  <span className="rounded bg-[#121212] border border-white/15 px-1 py-0.2 text-[8px] font-mono font-medium text-[#a0a0a0]">
                    v2.6
                  </span>
                </div>
                <p className="text-[8px] sm:text-[9px] text-[#777777] font-mono tracking-widest uppercase hidden sm:block">
                  Deep Space Editorial
                </p>
              </div>
            </div>

            {/* MENÚ SUPERIOR DE ESCRITORIO (Header Navigation Tabs) */}
            <nav className="hidden md:flex items-center space-x-1 lg:space-x-1.5">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                const isCalendar = item.id === 'calendar';
                const isEditor = item.id === 'editor';

                if (isEditor) {
                  return (
                    <div key={item.id} className="relative" ref={editorMenuRef}>
                      <div className="flex items-center">
                        <button
                          id={`nav-tab-${item.id}`}
                          onClick={() => {
                            setActiveTab('editor');
                          }}
                          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-l-xl text-xs font-medium transition-all cursor-pointer min-h-[36px] ${
                            isActive
                              ? 'bg-white text-black font-semibold shadow-sm'
                              : 'text-white/70 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          <BsSolidIcon name={item.icon} size={13} color="currentColor" />
                          <span>{item.label}</span>
                          {editorSubMode === 'moonimage' && isActive && (
                            <span className="text-[9px] font-mono uppercase px-1 py-0.2 rounded bg-black/10 text-black font-bold">
                              Pro
                            </span>
                          )}
                        </button>
                        <button
                          id="btn-editor-dropdown-toggle"
                          aria-label="Opciones de Editor"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditorMenuOpen(!editorMenuOpen);
                            setCalendarMenuOpen(false);
                            setGeneratorMenuOpen(false);
                          }}
                          className={`px-1.5 py-1.5 rounded-r-xl border-l text-xs transition-all cursor-pointer min-h-[36px] flex items-center justify-center ${
                            isActive
                              ? 'bg-white text-black border-black/10'
                              : 'text-white/70 hover:text-white hover:bg-white/5 border-white/10'
                          }`}
                        >
                          <svg
                            className={`w-3 h-3 transition-transform duration-200 ${editorMenuOpen ? 'rotate-180' : ''}`}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </button>
                      </div>

                      {/* Dropdown de Subcategorías de Editor */}
                      {editorMenuOpen && (
                        <div className="absolute top-full left-0 mt-2 w-56 rounded-2xl border border-white/15 bg-[#0a0a0f]/95 backdrop-blur-2xl p-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                          <div className="text-[9px] font-mono uppercase tracking-wider text-[#777777] px-2.5 py-1">
                            SUBCATEGORÍAS EDITOR
                          </div>
                          <button
                            onClick={() => {
                              setActiveTab('editor');
                              setEditorSubMode?.('studio');
                              setEditorMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition text-left cursor-pointer ${
                              activeTab === 'editor' && editorSubMode === 'studio'
                                ? 'bg-white/15 text-white font-medium'
                                : 'text-white/70 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            <div className="flex items-center space-x-2">
                              <BsSolidIcon name="bi-brush-fill" size={12} color="currentColor" />
                              <span>Estudio Lunar</span>
                            </div>
                            <span className="text-[10px] font-mono text-[#888888]">Vector</span>
                          </button>
                          <button
                            id="btn-subnav-editor-moonimage"
                            onClick={() => {
                              setActiveTab('editor');
                              setEditorSubMode?.('moonimage');
                              setEditorMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition text-left cursor-pointer mt-0.5 ${
                              activeTab === 'editor' && editorSubMode === 'moonimage'
                                ? 'bg-white/20 text-white font-semibold'
                                : 'text-white/80 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            <div className="flex items-center space-x-2">
                              <BsSolidIcon name="bi-sliders" size={12} color="#ff0033" />
                              <span>MoonImage Pro</span>
                            </div>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033]/30 font-bold">
                              Export/Print
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                }

                if (isCalendar) {
                  return (
                    <div key={item.id} className="relative" ref={calendarMenuRef}>
                      <div className="flex items-center">
                        <button
                          id={`nav-tab-${item.id}`}
                          onClick={() => {
                            setActiveTab('calendar');
                          }}
                          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-l-xl text-xs font-medium transition-all cursor-pointer min-h-[36px] ${
                            isActive
                              ? 'bg-white text-black font-semibold shadow-sm'
                              : 'text-white/70 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          <BsSolidIcon name={item.icon} size={13} color="currentColor" />
                          <span>{item.label}</span>
                        </button>
                        <button
                          id="btn-calendar-dropdown-toggle"
                          aria-label="Opciones de Calendario"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCalendarMenuOpen(!calendarMenuOpen);
                            setGeneratorMenuOpen(false);
                          }}
                          className={`px-1.5 py-1.5 rounded-r-xl border-l text-xs transition-all cursor-pointer min-h-[36px] flex items-center justify-center ${
                            isActive
                              ? 'bg-white text-black border-black/10'
                              : 'text-white/70 hover:text-white hover:bg-white/5 border-white/10'
                          }`}
                        >
                          <svg
                            className={`w-3 h-3 transition-transform duration-200 ${calendarMenuOpen ? 'rotate-180' : ''}`}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </button>
                      </div>

                      {/* Dropdown de Sub-vistas de Calendario */}
                      {calendarMenuOpen && (
                        <div className="absolute top-full left-0 mt-2 w-48 rounded-2xl border border-white/15 bg-[#0a0a0f]/95 backdrop-blur-2xl p-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                          <div className="text-[9px] font-mono uppercase tracking-wider text-[#777777] px-2.5 py-1">
                            VISTAS LUNARES
                          </div>
                          <button
                            onClick={() => {
                              setActiveTab('calendar');
                              setCalendarSubMode('month');
                              setCalendarMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition text-left cursor-pointer ${
                              activeTab === 'calendar' && calendarSubMode === 'month'
                                ? 'bg-white/15 text-white font-medium'
                                : 'text-white/70 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            <span>Vista Mensual</span>
                            <span className="text-[10px] font-mono text-[#888888]">1M</span>
                          </button>
                          <button
                            onClick={() => {
                              setActiveTab('calendar');
                              setCalendarSubMode('year');
                              setCalendarMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition text-left cursor-pointer ${
                              activeTab === 'calendar' && calendarSubMode === 'year'
                                ? 'bg-white/15 text-white font-medium'
                                : 'text-white/70 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            <span>Matriz Anual</span>
                            <span className="text-[10px] font-mono text-[#888888]">12M</span>
                          </button>
                          <button
                            onClick={() => {
                              setActiveTab('calendar');
                              setCalendarSubMode('seasons');
                              setCalendarMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition text-left cursor-pointer ${
                              activeTab === 'calendar' && calendarSubMode === 'seasons'
                                ? 'bg-white/15 text-white font-medium'
                                : 'text-white/70 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            <span>Temporadas</span>
                            <span className="text-[10px] font-mono text-[#888888]">4S</span>
                          </button>
                          <button
                            id="btn-subnav-calendar-engine"
                            onClick={() => {
                              setActiveTab('calendar');
                              setCalendarSubMode('engine');
                              setCalendarMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition text-left cursor-pointer mt-0.5 ${
                              activeTab === 'calendar' && calendarSubMode === 'engine'
                                ? 'bg-white/20 text-white font-semibold'
                                : 'text-white/80 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            <div className="flex items-center space-x-2">
                              <BsSolidIcon name="bi-sliders" size={12} color="#ff0033" />
                              <span>Motor Adaptativo</span>
                            </div>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033]/30 font-bold">
                              v3.5
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                }

                if (item.id === 'generator') {
                  const isGenOrGallery = activeTab === 'generator' || activeTab === 'gallery';
                  return (
                    <div key={item.id} className="relative" ref={generatorMenuRef}>
                      <div className="flex items-center">
                        <button
                          id={`nav-tab-${item.id}`}
                          onClick={() => {
                            setActiveTab('generator');
                          }}
                          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-l-xl text-xs font-medium transition-all cursor-pointer min-h-[36px] ${
                            isGenOrGallery
                              ? 'bg-white text-black font-semibold shadow-sm'
                              : 'text-white/70 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          <BsSolidIcon name={item.icon} size={13} color="currentColor" />
                          <span>{item.label}</span>
                          {activeTab === 'gallery' && (
                            <span className="text-[9px] font-mono uppercase px-1 py-0.2 rounded bg-black/10 text-black font-bold">
                              Estilos
                            </span>
                          )}
                        </button>
                        <button
                          id="btn-generator-dropdown-toggle"
                          aria-label="Opciones y Estilos de Generador"
                          onClick={(e) => {
                            e.stopPropagation();
                            setGeneratorMenuOpen(!generatorMenuOpen);
                            setCalendarMenuOpen(false);
                          }}
                          className={`px-1.5 py-1.5 rounded-r-xl border-l text-xs transition-all cursor-pointer min-h-[36px] flex items-center justify-center ${
                            isGenOrGallery
                              ? 'bg-white text-black border-black/10'
                              : 'text-white/70 hover:text-white hover:bg-white/5 border-white/10'
                          }`}
                        >
                          <svg
                            className={`w-3 h-3 transition-transform duration-200 ${generatorMenuOpen ? 'rotate-180' : ''}`}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </button>
                      </div>

                      {/* Dropdown de Subcategoría: Estilos debajo de Generador */}
                      {generatorMenuOpen && (
                        <div className="absolute top-full left-0 mt-2 w-56 rounded-2xl border border-white/15 bg-[#0a0a0f]/95 backdrop-blur-2xl p-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                          <div className="text-[9px] font-mono uppercase tracking-wider text-[#777777] px-2.5 py-1">
                            SUBCATEGORÍAS
                          </div>
                          
                          <button
                            onClick={() => {
                              setActiveTab('generator');
                              setGeneratorMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition text-left cursor-pointer ${
                              activeTab === 'generator'
                                ? 'bg-white/15 text-white font-medium'
                                : 'text-white/70 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            <div className="flex items-center space-x-2">
                              <BsSolidIcon name="bi-stars" size={12} color="currentColor" />
                              <span>Generador de Póster</span>
                            </div>
                            <span className="text-[10px] font-mono text-[#888888]">8K</span>
                          </button>

                          {/* Botón Estilos debajo de Generador */}
                          <button
                            id="btn-subnav-estilos"
                            onClick={() => {
                              setActiveTab('gallery');
                              setGeneratorMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition text-left cursor-pointer mt-0.5 ${
                              activeTab === 'gallery'
                                ? 'bg-white/20 text-white font-semibold'
                                : 'text-white/80 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            <div className="flex items-center space-x-2">
                              <BsSolidIcon name="bi-palette-fill" size={12} color="#ff0033" />
                              <span className="text-white font-medium">Estilos</span>
                            </div>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033]/30">
                              10 Plantillas
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                }

                if (item.id === 'settings') {
                  const isSettingsOrSub = activeTab === 'settings' || activeTab === 'launch' || activeTab === 'help';
                  const getSubLabel = () => {
                    if (activeTab === 'launch') return 'Pro';
                    if (activeTab === 'help') return 'Help';
                    return null;
                  };
                  const subLabel = getSubLabel();

                  return (
                    <div key={item.id} className="relative" ref={settingsMenuRef}>
                      <div className="flex items-center">
                        <button
                          id={`nav-tab-${item.id}`}
                          onClick={() => {
                            setActiveTab('settings');
                            setSettingsMenuOpen(false);
                          }}
                          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-l-xl text-xs font-medium transition-all cursor-pointer min-h-[36px] ${
                            isSettingsOrSub
                              ? 'bg-white text-black font-semibold shadow-sm'
                              : 'text-white/70 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          <BsSolidIcon name={item.icon} size={13} color="currentColor" />
                          <span>{item.label}</span>
                          {subLabel && (
                            <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 rounded bg-black/15 text-black font-bold border border-black/20">
                              {subLabel}
                            </span>
                          )}
                        </button>
                        <button
                          id="btn-settings-dropdown-toggle"
                          aria-label="Subcategorías de Ajustes (Difusión & Pro, Help, Configuración)"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSettingsMenuOpen(!settingsMenuOpen);
                            setCalendarMenuOpen(false);
                            setGeneratorMenuOpen(false);
                          }}
                          className={`px-1.5 py-1.5 rounded-r-xl border-l text-xs transition-all cursor-pointer min-h-[36px] flex items-center justify-center ${
                            isSettingsOrSub
                              ? 'bg-white text-black border-black/10'
                              : 'text-white/70 hover:text-white hover:bg-white/5 border-white/10'
                          }`}
                        >
                          <svg
                            className={`w-3 h-3 transition-transform duration-200 ${settingsMenuOpen ? 'rotate-180' : ''}`}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </button>
                      </div>

                      {/* Dropdown de Subcategorías de Ajustes: Configuración, Difusión & Pro, Help */}
                      {settingsMenuOpen && (
                        <div className="absolute top-full right-0 mt-2 w-64 rounded-2xl border border-white/15 bg-[#0a0a0f]/95 backdrop-blur-2xl p-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                          <div className="text-[9px] font-mono uppercase tracking-wider text-[#777777] px-2.5 py-1">
                            AJUSTES Y SUBCATEGORÍAS
                          </div>

                          {/* Opción 1: Configuración General */}
                          <button
                            id="btn-subnav-settings-general"
                            onClick={() => {
                              setActiveTab('settings');
                              setSettingsMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition text-left cursor-pointer ${
                              activeTab === 'settings'
                                ? 'bg-white/15 text-white font-medium'
                                : 'text-white/70 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            <div className="flex items-center space-x-2.5">
                              <BsSolidIcon name="bi-gear-fill" size={13} color="currentColor" />
                              <div>
                                <span className="block font-medium">Configuración</span>
                                <span className="block text-[10px] text-white/50">Hemisferio, zona y alertas</span>
                              </div>
                            </div>
                            <span className="text-[10px] font-mono text-[#888888]">GEN</span>
                          </button>

                          {/* Opción 2: Difusión & Pro (Subcategoría) */}
                          <button
                            id="btn-subnav-settings-launch"
                            onClick={() => {
                              setActiveTab('launch');
                              setSettingsMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition text-left cursor-pointer mt-0.5 ${
                              activeTab === 'launch'
                                ? 'bg-white/20 text-white font-semibold'
                                : 'text-white/80 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            <div className="flex items-center space-x-2.5">
                              <BsSolidIcon name="bi-rocket-takeoff-fill" size={13} color="#22c55e" />
                              <div>
                                <span className="block font-medium text-white">Difusión & Pro</span>
                                <span className="block text-[10px] text-white/50">Pase Pro, widgets y API</span>
                              </div>
                            </div>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-green-500/20 text-green-400 border border-green-500/30 font-bold">
                              PRO
                            </span>
                          </button>

                          {/* Opción 3: Help / Centro de Ayuda (Subcategoría) */}
                          <button
                            id="btn-subnav-settings-help"
                            onClick={() => {
                              setActiveTab('help');
                              setSettingsMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition text-left cursor-pointer mt-0.5 ${
                              activeTab === 'help'
                                ? 'bg-white/20 text-white font-semibold'
                                : 'text-white/80 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            <div className="flex items-center space-x-2.5">
                              <BsSolidIcon name="bi-question-circle-fill" size={13} color="#38bdf8" />
                              <div>
                                <span className="block font-medium text-white">Help</span>
                                <span className="block text-[10px] text-white/50">Guías, tutoriales y FAQs</span>
                              </div>
                            </div>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 font-bold">
                              HELP
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <button
                    key={item.id}
                    id={`nav-tab-${item.id}`}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer min-h-[36px] ${
                      isActive
                        ? 'bg-white text-black font-semibold shadow-sm'
                        : 'text-white/70 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <BsSolidIcon name={item.icon} size={13} color="currentColor" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* LADO DERECHO: Auth Google/Firebase + Modo Oscuro + SHOP + Botón "MENU" Especial */}
          <div className="flex items-center space-x-1 sm:space-x-2.5 shrink-0">
            
            {/* GOOGLE / FIREBASE AUTH BADGE */}
            <UserAuthBadge onOpenSavedDesigns={onOpenSavedDesigns} />

            <button
              id="btn-toggle-theme"
              onClick={toggleDarkMode}
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg sm:rounded-xl bg-[#0c0c0c] border border-white/10 text-white transition hover:bg-[#181818] active:scale-95 min-h-[36px] sm:min-h-[44px] min-w-[36px] sm:min-w-[44px] cursor-pointer"
              title="Alternar Modo Oscuro"
              aria-label="Alternar Modo Oscuro"
            >
              <BsSolidIcon
                name={settings.isDarkMode ? 'bi-moon-stars-fill' : 'bi-sun-fill'}
                size={13}
                color="#ffffff"
              />
            </button>

            {/* BOTÓN SHOP */}
            <button
              id="btn-header-cta-shop"
              onClick={() => setActiveTab('shop')}
              className={`group relative flex items-center space-x-1 sm:space-x-2 rounded-lg sm:rounded-xl px-2 sm:px-3.5 py-1.5 sm:py-2 text-xs font-bold transition-all active:scale-95 min-h-[36px] sm:min-h-[44px] cursor-pointer shrink-0 ${
                activeTab === 'shop'
                  ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.3)]'
                  : 'bg-[#111111] text-white hover:bg-[#181818] border border-white/10'
              }`}
              title="Visitar Tienda Oficial"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${activeTab === 'shop' ? 'bg-[#ff0033]' : 'bg-[#ff0033] group-hover:shadow-[0_0_6px_#ff0033]'} transition`} />
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span className="hidden xs:inline font-mono tracking-wider text-[10px] sm:text-[11px]">SHOP</span>
            </button>

            {/* BOTÓN ESPECIAL "MENU" (A la derecha de SHOP) */}
            <button
              id="btn-special-menu"
              onClick={() => setIsSpecialMenuOpen(!isSpecialMenuOpen)}
              aria-label={isSpecialMenuOpen ? 'Cerrar Menú Especial' : 'Abrir Menú Especial LunaCal'}
              aria-expanded={isSpecialMenuOpen}
              className="group flex items-center space-x-1.5 sm:space-x-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-[#0e0e0e]/90 hover:bg-[#161616] border border-white/10 text-white transition-all duration-300 shadow-sm active:scale-95 cursor-pointer min-h-[36px] sm:min-h-[44px] shrink-0"
            >
              <div className="flex flex-col justify-center items-center w-3.5 sm:w-4 h-3 sm:h-3.5 space-y-0.5 relative">
                <span
                  className={`block h-0.5 w-3.5 sm:w-4 bg-white rounded-full transition-all duration-300 ease-out origin-center ${
                    isSpecialMenuOpen ? 'rotate-45 translate-y-1 bg-[#ff0033]' : 'group-hover:w-3.5'
                  }`}
                />
                <span
                  className={`block h-0.5 w-2 sm:w-2.5 bg-white/80 rounded-full transition-all duration-300 ease-out ${
                    isSpecialMenuOpen ? 'opacity-0 scale-0' : 'group-hover:w-4 group-hover:bg-white'
                  }`}
                />
                <span
                  className={`block h-0.5 w-3.5 sm:w-4 bg-white rounded-full transition-all duration-300 ease-out origin-center ${
                    isSpecialMenuOpen ? '-rotate-45 -translate-y-1 bg-[#ff0033]' : 'group-hover:w-2.5'
                  }`}
                />
              </div>
              <span className="font-mono text-[9px] sm:text-[11px] font-bold tracking-[0.15em] sm:tracking-[0.2em] text-white uppercase">
                {isSpecialMenuOpen ? 'CERRAR' : 'MENU'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. MENÚ ESPECIAL "LUNACAL COSMIC HUB & TELEMETRY CENTER" */}
      {isSpecialMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 h-[100dvh] w-full bg-[#050508]/98 backdrop-blur-2xl text-white overflow-y-auto overscroll-contain animate-in fade-in duration-300 font-body-overlay momentum-scroll"
        >
          {/* Fondo estelar sutil y nebulosa ambiental */}
          <div className="fixed inset-0 pointer-events-none opacity-30 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:32px_32px] -z-10" />
          <div className="fixed top-1/4 right-1/4 w-[500px] h-[500px] bg-[#ff0033]/8 blur-[160px] pointer-events-none -z-10 rounded-full" />
          <div className="fixed bottom-1/4 left-1/4 w-[400px] h-[400px] bg-blue-500/5 blur-[160px] pointer-events-none -z-10 rounded-full" />

          <div className="min-h-full max-w-7xl mx-auto flex flex-col justify-between p-4 sm:p-6 lg:p-8 safe-pb safe-pt">
            {/* Header del Overlay con Tipografía de Utilidad */}
            <div className="flex items-center justify-between w-full border-b border-white/10 pb-3 sm:pb-4 shrink-0 relative">
              <div className="flex items-center space-x-2.5 sm:space-x-3">
                <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-[#111116] border border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.08)]">
                  <BsSolidIcon name="bi-compass-fill" size={15} color="#ffffff" />
                </div>
                <div>
                  <span className="text-[12px] sm:text-[14px] uppercase tracking-[0.14em] font-semibold text-white/90 font-mono block sm:inline">
                    LUNACAL <span className="text-white/40 hidden sm:inline">//</span> NAVEGACIÓN & TELEMETRÍA
                  </span>
                  <p className="text-[11px] sm:text-[13px] text-white/50 font-normal font-body-overlay">
                    Plataforma astronómica y generador editorial lunar
                  </p>
                </div>
              </div>

              {/* Botón de Cierre con Estilo de Utilidad */}
              <button
                onClick={() => setIsSpecialMenuOpen(false)}
                aria-label="Cerrar Menú"
                className="flex items-center space-x-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border border-white/20 bg-white/5 hover:bg-white hover:text-black text-white transition-all duration-200 cursor-pointer group active:scale-95 min-h-[40px]"
              >
                <span className="text-[11px] sm:text-[12px] font-mono font-medium tracking-[0.12em] uppercase">CERRAR</span>
                <span className="hidden sm:inline text-[10px] font-mono opacity-50">[ESC]</span>
                <BsSolidIcon name="bi-x-lg" size={11} color="currentColor" />
              </button>
            </div>

            {/* CUERPO PRINCIPAL DEL MENÚ: Tipografía Display Optimizada + Panel Secundario */}
            <div className="py-4 sm:py-6 lg:py-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
              
              {/* COLUMNA IZQUIERDA (7 cols): Enlaces Principales con Tipografía Display Ajustada */}
              <div className="lg:col-span-7 flex flex-col justify-center space-y-1 sm:space-y-1.5 menu-nav-group">
                <div className="text-[12px] sm:text-[13px] uppercase tracking-[0.14em] font-medium text-[#ff0033] mb-1.5 sm:mb-2 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#ff0033] animate-ping" />
                  <span>Exploración & Módulos Principales</span>
                </div>

                {/* 01. Editor Lunar */}
                <div className="flex flex-col space-y-1">
                  <button
                    onClick={() => {
                      setEditorSubMode?.('studio');
                      handleNavigate('editor');
                    }}
                    className="menu-nav-item group flex items-baseline space-x-3 sm:space-x-5 text-left cursor-pointer transition-all duration-200 py-1"
                  >
                    <span className="menu-nav-num font-mono text-xs sm:text-sm text-white/40 group-hover:text-[#ff0033] transition-colors duration-200 shrink-0">
                      01
                    </span>
                    <div className="flex flex-col">
                      <span className="menu-nav-label font-display-menu font-bold tracking-tight text-[clamp(1.5rem,3.2vw,2.75rem)] leading-[1.12] text-white transition-all duration-200">
                        Editor Lunar
                      </span>
                      <span className="text-[12px] sm:text-[13px] text-white/40 font-normal tracking-normal group-hover:text-white/70 transition-colors duration-200">
                        Estudio vectorial, composición astronómica y presets
                      </span>
                    </div>
                  </button>

                  {/* Subcategoría MoonImage Pro Editor */}
                  <button
                    id="btn-drawer-editor-moonimage"
                    onClick={() => {
                      setEditorSubMode?.('moonimage');
                      handleNavigate('editor');
                    }}
                    className="flex items-center justify-between ml-8 sm:ml-12 pl-3 sm:pl-4 py-1.5 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.07] hover:border-white/15 transition-all text-left group cursor-pointer"
                  >
                    <div className="flex items-center space-x-2">
                      <BsSolidIcon name="bi-sliders" size={11} color="#ff0033" />
                      <span className="text-xs sm:text-sm font-mono text-white/80 group-hover:text-white font-medium">
                        MoonImage Pro Editor
                      </span>
                    </div>
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033]/30 font-bold mr-2">
                      Engine + Print + API
                    </span>
                  </button>
                </div>

                {/* 02. Calendario & Efemérides */}
                <div className="flex flex-col space-y-1">
                  <button
                    onClick={() => handleNavigate('calendar')}
                    className="menu-nav-item group flex items-baseline space-x-3 sm:space-x-5 text-left cursor-pointer transition-all duration-200 py-1"
                  >
                    <span className="menu-nav-num font-mono text-xs sm:text-sm text-white/40 group-hover:text-[#ff0033] transition-colors duration-200 shrink-0">
                      02
                    </span>
                    <div className="flex flex-col">
                      <span className="menu-nav-label font-display-menu font-bold tracking-tight text-[clamp(1.5rem,3.2vw,2.75rem)] leading-[1.12] text-white transition-all duration-200">
                        Calendario Lunar
                      </span>
                      <span className="text-[12px] sm:text-[13px] text-white/40 font-normal tracking-normal group-hover:text-white/70 transition-colors duration-200">
                        Matriz anual continua, fases sinódicas y eventos 2026—∞
                      </span>
                    </div>
                  </button>

                  {/* Subcategoría Motor Adaptativo */}
                  <button
                    onClick={() => {
                      setActiveTab('calendar');
                      setCalendarSubMode('engine');
                      setIsSpecialMenuOpen(false);
                    }}
                    className="ml-6 sm:ml-9 flex items-center space-x-2 sm:space-x-3 px-3 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all text-left cursor-pointer w-fit group"
                  >
                    <span className="text-[10px] sm:text-[11px] font-mono text-[#ff0033] font-bold">↳ SUBCATEGORÍA:</span>
                    <span className="text-[12px] sm:text-[13px] font-medium text-white/90 group-hover:text-white flex items-center gap-2">
                      <span>Motor Adaptativo & Exportación</span>
                      <span className="text-[9px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033]/30">
                        Dynamic • Timeline • Pyramid (11 Formatos)
                      </span>
                    </span>
                  </button>
                </div>

                {/* 03. Estadísticas Lunares (Stats) */}
                <button
                  onClick={() => handleNavigate('stats')}
                  className="menu-nav-item group flex items-baseline space-x-3 sm:space-x-5 text-left cursor-pointer transition-all duration-200 py-1"
                >
                  <span className="menu-nav-num font-mono text-xs sm:text-sm text-white/40 group-hover:text-[#ff0033] transition-colors duration-200 shrink-0">
                    03
                  </span>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2.5">
                      <span className="menu-nav-label font-display-menu font-bold tracking-tight text-[clamp(1.5rem,3.2vw,2.75rem)] leading-[1.12] text-white transition-all duration-200">
                        Estadísticas Lunares
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033]/40 uppercase tracking-widest font-semibold">
                        STATS
                      </span>
                    </div>
                    <span className="text-[12px] sm:text-[13px] text-white/40 font-normal tracking-normal group-hover:text-white/70 transition-colors duration-200">
                      Telemetría orbital, edad lunar, recomendaciones biológicas y exportación TXT
                    </span>
                  </div>
                </button>

                {/* 04. Generador de Póster & Subcategoría Estilos */}
                <div className="flex flex-col space-y-1">
                  <button
                    onClick={() => handleNavigate('generator')}
                    className="menu-nav-item group flex items-baseline space-x-3 sm:space-x-5 text-left cursor-pointer transition-all duration-200 py-1"
                  >
                    <span className="menu-nav-num font-mono text-xs sm:text-sm text-white/40 group-hover:text-[#ff0033] transition-colors duration-200 shrink-0">
                      04
                    </span>
                    <div className="flex flex-col">
                      <span className="menu-nav-label font-display-menu font-bold tracking-tight text-[clamp(1.5rem,3.2vw,2.75rem)] leading-[1.12] text-white transition-all duration-200">
                        Generador
                      </span>
                      <span className="text-[12px] sm:text-[13px] text-white/40 font-normal tracking-normal group-hover:text-white/70 transition-colors duration-200">
                        Exportación editorial en PDF vectorial, SVG y PNG 8K
                      </span>
                    </div>
                  </button>

                  {/* Subcategoría Estilos */}
                  <button
                    onClick={() => handleNavigate('gallery')}
                    className="ml-6 sm:ml-9 flex items-center space-x-2 sm:space-x-3 px-3 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all text-left cursor-pointer w-fit group"
                  >
                    <span className="text-[10px] sm:text-[11px] font-mono text-[#ff0033] font-bold">↳ SUBCATEGORÍA:</span>
                    <span className="text-[12px] sm:text-[13px] font-medium text-white/90 group-hover:text-white flex items-center gap-2">
                      <span>Galería de Estilos & Plantillas</span>
                      <span className="text-[9px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033]/30">
                        10 Arquetipos
                      </span>
                    </span>
                  </button>
                </div>

                {/* 05. Recursos & Labs */}
                <button
                  onClick={() => handleNavigate('resources')}
                  className="menu-nav-item group flex items-baseline space-x-3 sm:space-x-5 text-left cursor-pointer transition-all duration-200 py-1"
                >
                  <span className="menu-nav-num font-mono text-xs sm:text-sm text-white/40 group-hover:text-[#ff0033] transition-colors duration-200 shrink-0">
                    05
                  </span>
                  <div className="flex flex-col">
                    <span className="menu-nav-label font-display-menu font-bold tracking-tight text-[clamp(1.5rem,3.2vw,2.75rem)] leading-[1.12] text-white transition-all duration-200">
                      Recursos & Labs
                    </span>
                    <span className="text-[12px] sm:text-[13px] text-white/40 font-normal tracking-normal group-hover:text-white/70 transition-colors duration-200">
                      Simulador 3D, cartas astronómicas y algoritmos de marea
                    </span>
                  </div>
                </button>

                {/* 06. Tienda Oficial SHOP */}
                <button
                  onClick={() => handleNavigate('shop')}
                  className="menu-nav-item group flex items-baseline space-x-3 sm:space-x-5 text-left cursor-pointer transition-all duration-200 py-1"
                >
                  <span className="menu-nav-num font-mono text-xs sm:text-sm text-[#ff0033] font-bold shrink-0">
                    06
                  </span>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2.5">
                      <span className="menu-nav-label font-display-menu font-bold tracking-tight text-[clamp(1.5rem,3.2vw,2.75rem)] leading-[1.12] text-white transition-all duration-200">
                        Tienda Oficial
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033]/40 uppercase tracking-widest font-semibold">
                        STORE
                      </span>
                    </div>
                    <span className="text-[12px] sm:text-[13px] text-white/40 font-normal tracking-normal group-hover:text-white/70 transition-colors duration-200">
                      Impresiones fine-art, visores astronómicos y merchandising
                    </span>
                  </div>
                </button>

                {/* 07. Ajustes & Subcategorías (Difusión & Pro, Help) */}
                <div className="flex flex-col space-y-1.5">
                  <button
                    onClick={() => handleNavigate('settings')}
                    className="menu-nav-item group flex items-baseline space-x-3 sm:space-x-5 text-left cursor-pointer transition-all duration-200 py-1"
                  >
                    <span className="menu-nav-num font-mono text-xs sm:text-sm text-white/40 group-hover:text-[#ff0033] transition-colors duration-200 shrink-0">
                      07
                    </span>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2.5">
                        <span className="menu-nav-label font-display-menu font-bold tracking-tight text-[clamp(1.5rem,3.2vw,2.75rem)] leading-[1.12] text-white transition-all duration-200">
                          Ajustes
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-white/80 border border-white/20 uppercase tracking-widest font-semibold">
                          SETTINGS
                        </span>
                      </div>
                      <span className="text-[12px] sm:text-[13px] text-white/40 font-normal tracking-normal group-hover:text-white/70 transition-colors duration-200">
                        Preferencias, hemisferio, zona horaria y sincronización en la nube
                      </span>
                    </div>
                  </button>

                  {/* Subcategorías de Ajustes */}
                  <div className="ml-6 sm:ml-9 flex flex-wrap gap-2 pt-0.5">
                    {/* Subcategoría: Difusión & Pro */}
                    <button
                      onClick={() => handleNavigate('launch')}
                      className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/10 border border-white/10 hover:border-green-500/40 transition-all text-left cursor-pointer group"
                    >
                      <span className="text-[10px] font-mono text-green-400 font-bold">↳ SUB:</span>
                      <span className="text-[12px] font-medium text-white/90 group-hover:text-white flex items-center gap-1.5">
                        <BsSolidIcon name="bi-rocket-takeoff-fill" size={11} color="#22c55e" />
                        <span>Difusión & Pro</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-green-500/20 text-green-400 border border-green-500/30 font-bold">
                          PRO
                        </span>
                      </span>
                    </button>

                    {/* Subcategoría: Help */}
                    <button
                      onClick={() => handleNavigate('help')}
                      className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/10 border border-white/10 hover:border-blue-500/40 transition-all text-left cursor-pointer group"
                    >
                      <span className="text-[10px] font-mono text-blue-400 font-bold">↳ SUB:</span>
                      <span className="text-[12px] font-medium text-white/90 group-hover:text-white flex items-center gap-1.5">
                        <BsSolidIcon name="bi-question-circle-fill" size={11} color="#38bdf8" />
                        <span>Help & Documentación</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 font-bold">
                          HELP
                        </span>
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* COLUMNA DERECHA (5 cols): Categorías de Utilidad, Telemetría y Enlaces Secundarios */}
              <div className="lg:col-span-5 flex flex-col space-y-4 sm:space-y-5">
                
                {/* Sección 1: Telemetría Cósmica */}
                <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white/[0.02] border border-white/10">
                  <div className="text-[12px] sm:text-[13px] uppercase tracking-[0.14em] font-medium text-white/80 mb-2.5 flex items-center justify-between">
                    <span>TELEMETRÍA ORBITAL</span>
                    <span className="px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/30 text-green-400 font-mono text-[9px] sm:text-[10px] uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                      29.53059 DÍAS
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 mb-3">
                    <div className="p-2.5 sm:p-3 rounded-xl bg-black/40 border border-white/5">
                      <div className="text-[10px] font-mono text-white/50 uppercase tracking-wider">Algoritmo</div>
                      <div className="text-[13px] sm:text-[14px] font-semibold text-white mt-0.5 font-body-overlay">Sinódico Puro</div>
                    </div>
                    <div className="p-2.5 sm:p-3 rounded-xl bg-black/40 border border-white/5">
                      <div className="text-[10px] font-mono text-white/50 uppercase tracking-wider">Hemisferio</div>
                      <button
                        onClick={() => {
                          setSettings((prev) => ({
                            ...prev,
                            hemisphere: prev.hemisphere === 'north' ? 'south' : 'north',
                          }));
                        }}
                        className="text-[12px] sm:text-[13px] font-medium text-[#ff0033] hover:underline mt-0.5 block cursor-pointer"
                      >
                        {settings.hemisphere === 'north' ? 'Norte (⇄ Sur)' : 'Sur (⇄ Norte)'}
                      </button>
                    </div>
                  </div>

                  {/* Lanzadores Rápidos */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div
                      onClick={() => {
                        handleNavigate('editor');
                        onQuickGenerate();
                      }}
                      className="p-3 rounded-xl bg-[#ff0033]/10 hover:bg-[#ff0033]/20 border border-[#ff0033]/30 transition cursor-pointer group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-medium tracking-wider text-[#ff0033] uppercase">
                          GENERAR CON IA
                        </span>
                        <BsSolidIcon name="bi-stars" size={12} color="#ff0033" />
                      </div>
                      <p className="text-[12px] text-white/80 mt-0.5 font-normal group-hover:text-white">
                        Diseño automático
                      </p>
                    </div>

                    <div
                      onClick={() => {
                        if (onOpenCatalog) {
                          setIsSpecialMenuOpen(false);
                          onOpenCatalog();
                        }
                      }}
                      className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 transition cursor-pointer group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-medium tracking-wider text-green-400 uppercase">
                          CATÁLOGO LIVE
                        </span>
                        <BsSolidIcon name="bi-activity" size={12} color="#22c55e" />
                      </div>
                      <p className="text-[12px] text-white/80 mt-0.5 font-normal group-hover:text-white">
                        Ver instrumentación
                      </p>
                    </div>
                  </div>
                </div>

                {/* Sección 2: Enlaces Secundarios & Recursos */}
                <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white/[0.02] border border-white/10">
                  <div className="text-[12px] sm:text-[13px] uppercase tracking-[0.14em] font-medium text-white/80 mb-2.5">
                    ENLACES SECUNDARIOS & RECURSOS
                  </div>

                  <div className="grid grid-cols-2 gap-y-2 gap-x-3 text-[13px] sm:text-[14px] font-normal">
                    <a
                      href="#manual"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('resources');
                      }}
                      className="text-white/60 hover:text-white transition-opacity duration-200 cursor-pointer flex items-center space-x-1.5"
                    >
                      <span>• Guía Astronómica</span>
                    </a>
                    <a
                      href="#api"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('resources');
                      }}
                      className="text-white/60 hover:text-white transition-opacity duration-200 cursor-pointer flex items-center space-x-1.5"
                    >
                      <span>• Motor Matemático</span>
                    </a>
                    <a
                      href="#fases"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('gallery');
                      }}
                      className="text-white/60 hover:text-white transition-opacity duration-200 cursor-pointer flex items-center space-x-1.5"
                    >
                      <span>• Nombres Tradicionales</span>
                    </a>
                    <button
                      onClick={() => handleNavigate('settings')}
                      className="text-left text-white/60 hover:text-white transition-opacity duration-200 cursor-pointer flex items-center space-x-1.5"
                    >
                      <span>• Configuración</span>
                    </button>
                  </div>

                  <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[13px]">
                    <span className="text-[11px] font-mono text-white/40 uppercase tracking-wider">CANALES</span>
                    <div className="flex items-center space-x-3 font-normal text-white/60 text-[12px] sm:text-[13px]">
                      <span className="hover:text-white cursor-pointer transition-opacity">Instagram</span>
                      <span className="hover:text-white cursor-pointer transition-opacity">X / Twitter</span>
                      <span className="hover:text-white cursor-pointer transition-opacity">GitHub</span>
                    </div>
                  </div>
                </div>

                {/* Atajos de Teclado */}
                <div className="hidden sm:flex px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 items-center justify-between text-[12px] text-white/60">
                  <div className="flex items-center space-x-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-white font-medium">ATAJOS:</span>
                    <span className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[10px] text-white">ESC</span>
                    <span className="text-[12px]">Cerrar</span>
                    <span className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[10px] text-white">1 - 6</span>
                    <span className="text-[12px]">Módulos</span>
                  </div>
                  <button
                    onClick={() => handleNavigate('settings')}
                    className="text-[12px] font-medium text-white/80 hover:text-white underline decoration-white/30 cursor-pointer"
                  >
                    Ajustes →
                  </button>
                </div>

              </div>

            </div>

            {/* Footer del Overlay con Tipografía de Utilidad */}
            <div className="w-full border-t border-white/10 pt-3 sm:pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] sm:text-[13px] font-mono text-white/50 shrink-0">
              <div className="flex items-center space-x-2.5">
                <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-white/80 uppercase tracking-wider text-[11px] sm:text-[12px] font-medium">
                  {settings.locationName} • {settings.hemisphere === 'north' ? 'HEMISFERIO NORTE' : 'HEMISFERIO SUR'}
                </span>
              </div>

              <div className="flex items-center space-x-3 text-[11px] sm:text-[12px]">
                <span>HORA UTC: <strong className="text-white font-mono font-medium">{utcTime}</strong></span>
                <span>•</span>
                <span className="text-white/70 font-mono">LUNACAL ENGINE // 2026 — ∞</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. MOBILE & TABLET BOTTOM DOCK NAVIGATION */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-50 flex justify-center w-full pointer-events-none pb-[env(safe-area-inset-bottom,0px)]">
        <nav
          aria-label="Navegación Móvil Principal"
          className="pointer-events-auto relative flex items-center justify-around w-full h-[52px] sm:h-[58px] px-0.5 sm:px-2 bg-[#0d0d0f]/95 backdrop-blur-2xl border-t border-white/10 shadow-[0_-4px_24px_rgba(0,0,0,0.85)]"
        >
          {mobileNavItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`dock-tab-${item.id}`}
                aria-label={item.label}
                title={item.label}
                onClick={() => {
                  if (item.id === 'calendar' && activeTab === 'calendar') {
                    const nextMode: CalendarSubMode = calendarSubMode === 'month' ? 'year' : calendarSubMode === 'year' ? 'seasons' : 'month';
                    setCalendarSubMode(nextMode);
                  } else {
                    setActiveTab(item.id);
                  }
                }}
                className="relative flex-1 flex flex-col items-center justify-center h-full min-h-[44px] min-w-[36px] sm:min-w-[44px] outline-none group select-none cursor-pointer py-0.5"
              >
                {isActive ? (
                  <div className="absolute -top-[10px] sm:-top-[12px] flex items-center justify-center w-[44px] h-[44px] sm:w-[48px] sm:h-[48px] rounded-full bg-[#111115] border border-white/25 shadow-[0_-4px_18px_rgba(255,255,255,0.12),0_0_12px_rgba(255,0,51,0.25)] transition-all duration-200 ease-out">
                    <svg
                      className="absolute -left-[6px] top-[10px] sm:top-[12px] w-[6px] h-[10px] pointer-events-none"
                      viewBox="0 0 8 11"
                      fill="none"
                    >
                      <path d="M0 11 C4 11 8 6.5 8 0 V11 H0 Z" fill="#111115" />
                    </svg>

                    <svg
                      className="absolute -right-[6px] top-[10px] sm:top-[12px] w-[6px] h-[10px] pointer-events-none"
                      viewBox="0 0 8 11"
                      fill="none"
                    >
                      <path d="M8 11 C4 11 0 6.5 0 0 V11 H8 Z" fill="#111115" />
                    </svg>

                    <div className="transition-transform duration-200 scale-100 sm:scale-105 flex items-center justify-center">
                      {renderDockSolidIcon(item.id, true)}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-0.5 transition-all duration-200 text-[#a0a0a0] hover:text-white active:scale-90">
                    <div className="flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7">
                      {renderDockSolidIcon(item.id, false)}
                    </div>
                    <span className="text-[8px] sm:text-[9px] font-mono tracking-tight text-white/70 leading-none truncate max-w-[46px]">
                      {item.label}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
};


import React, { useState, useEffect, useRef } from 'react';
import { UserSettings } from '../types';

interface LunarStatsViewProps {
  settings?: UserSettings;
}

const SYNODIC_MONTH = 29.53058867;
const NEW_MOON_EPOCH = Date.UTC(2000, 0, 6, 18, 14, 0);

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

interface MoonData {
  phase: number;
  fraction: number;
  illumination: number;
  age: string;
  distance: number;
  phaseName: string;
  recommendation: string;
}

export const LunarStatsView: React.FC<LunarStatsViewProps> = () => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [viewDate, setViewDate] = useState<Date>(new Date());
  const [activeSelectedDate, setActiveSelectedDate] = useState<Date>(new Date());
  const [utcTime, setUtcTime] = useState<string>('--:--:--');
  const [isDayModalOpen, setIsDayModalOpen] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [modalDate, setModalDate] = useState<Date>(new Date());
  const [modalData, setModalData] = useState<MoonData | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const selectedYear = viewDate.getFullYear();
  const selectedMonth = viewDate.getMonth();

  // UTC Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getUTCHours()).padStart(2, '0');
      const minutes = String(now.getUTCMinutes()).padStart(2, '0');
      const seconds = String(now.getUTCSeconds()).padStart(2, '0');
      setUtcTime(`${hours}:${minutes}:${seconds}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const showToast = (message: string) => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    setToastMessage(message);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const getMoonData = (date: Date): MoonData => {
    const targetTime = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
    const diffDays = (targetTime - NEW_MOON_EPOCH) / (1000 * 60 * 60 * 24);
    const phase = ((diffDays % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
    const fraction = phase / SYNODIC_MONTH;

    const illumination = Math.round(((1 - Math.cos(fraction * 2 * Math.PI)) / 2) * 100);
    const anomaly = fraction * 2 * Math.PI;
    const distance = Math.round(384400 - 21100 * Math.cos(anomaly));

    let phaseName = '';
    let recommendation = '';

    if (phase < 1.85 || phase >= 27.68) {
      phaseName = 'Luna Nueva';
      recommendation = 'Excelente momento para el descanso de la tierra, poda de limpieza y recolección de raíces medicinales. Evita sembrar en esta fase.';
    } else if (phase < 7.38) {
      phaseName = 'Luna Creciente';
      recommendation = 'Ideal para sembrar hortalizas de hoja y fruto que crecen sobre la tierra. La savia comienza a ascender con fuerza.';
    } else if (phase < 9.22) {
      phaseName = 'Cuarto Creciente';
      recommendation = 'Buen momento para trasplantes, injertos y abonado de superficie. El crecimiento de raíces y follaje se equilibra.';
    } else if (phase < 13.78) {
      phaseName = 'Gibosa Creciente';
      recommendation = 'Excelente para riego profundo y recolección de frutos carnosos. Gran vitalidad en las plantas.';
    } else if (phase < 15.65) {
      phaseName = 'Luna Llena';
      recommendation = 'Momento de máxima iluminación y flujo de savia hacia las partes aéreas. Ideal para cosechar frutos y plantas medicinales.';
    } else if (phase < 20.21) {
      phaseName = 'Gibosa Menguante';
      recommendation = 'Fase favorable para iniciar la poda de ramas secas y recolección de cosechas destinadas al almacenamiento.';
    } else if (phase < 22.05) {
      phaseName = 'Cuarto Menguante';
      recommendation = 'Perfecto para plantar hortalizas de raíz (zanahorias, patatas, rábanos) y para deshierbar. La savia desciende hacia las raíces.';
    } else {
      phaseName = 'Luna Menguante';
      recommendation = 'Ideal para trabajos de preparación del suelo, control de plagas y corte de madera o cabello para un crecimiento lento y fuerte.';
    }

    return {
      phase,
      fraction,
      illumination,
      age: phase.toFixed(1),
      distance,
      phaseName,
      recommendation,
    };
  };

  /**
   * Vector SVG Moon terminator
   */
  const renderMoonSvg = (fraction: number, size = 24) => {
    const cx = size / 2;
    const cy = size / 2;
    const radius = Math.min(cx, cy) - 2;
    const f = ((fraction % 1) + 1) % 1;
    const angle = f * 2 * Math.PI;
    const rx = Math.abs(radius * Math.cos(angle));
    const isWaxing = f <= 0.5;

    let litPathData = '';

    if (f < 0.01 || f > 0.99) {
      litPathData = '';
    } else if (Math.abs(f - 0.5) < 0.01) {
      return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible inline-block">
          <circle cx={cx} cy={cy} r={radius} fill="#1a1a1a" stroke="rgba(255,255,255,0.20)" strokeWidth="1" />
          <path d={`M ${cx} ${cy - radius} A ${radius} ${radius} 0 0 1 ${cx} ${cy + radius} Z`} fill="#ffffff" />
        </svg>
      );
    } else {
      const startY = cy - radius;
      const endY = cy + radius;
      const outerArcDir = isWaxing ? 1 : 0;
      let sweepTerminator = 0;

      if (isWaxing) {
        sweepTerminator = f <= 0.25 ? 0 : 1;
      } else {
        sweepTerminator = f <= 0.75 ? 1 : 0;
      }

      litPathData = `M ${cx} ${startY} A ${radius} ${radius} 0 0 ${outerArcDir} ${cx} ${endY} A ${rx} ${radius} 0 0 ${sweepTerminator} ${cx} ${startY} Z`;
    }

    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible inline-block">
        <circle cx={cx} cy={cy} r={radius} fill="#1a1a1a" stroke="rgba(255,255,255,0.20)" strokeWidth="1" />
        {litPathData && <path d={litPathData} fill="#ffffff" />}
      </svg>
    );
  };

  const todayData = getMoonData(currentDate);
  const activeSelectedData = getMoonData(activeSelectedDate);

  const isSameDay = (d1: Date, d2: Date) => {
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  };

  const changeMonth = (direction: number) => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + direction, 1));
  };

  const onMonthSelectChange = (mIndex: number) => {
    setViewDate((prev) => new Date(prev.getFullYear(), mIndex, 1));
  };

  const onYearSelectChange = (yr: number) => {
    setViewDate((prev) => new Date(yr, prev.getMonth(), 1));
  };

  const goToToday = () => {
    const now = new Date();
    setCurrentDate(now);
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setActiveSelectedDate(now);
    showToast('Navegando a la fecha actual');
  };

  const openDayModal = (date: Date) => {
    const data = getMoonData(date);
    setModalDate(date);
    setModalData(data);
    setIsDayModalOpen(true);
  };

  const copyToClipboardFallback = (text: string, successMessage: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast(successMessage);
      }).catch(() => {
        showToast('Error al copiar al portapapeles');
      });
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        showToast(successMessage);
      } catch {
        showToast('Error al copiar');
      }
      document.body.removeChild(textarea);
    }
  };

  const copyCurrentLunarSummary = () => {
    const data = getMoonData(new Date());
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateStr = new Date().toLocaleDateString('es-ES', options);

    const summary = `🌙 CALENDARIO LUNAR // REPORTE DIARIO\nFecha: ${dateStr}\nFase: ${data.phaseName}\nIluminación: ${data.illumination}%\nEdad Lunar: ${data.age} días\nDistancia: ${data.distance.toLocaleString()} km\nRecomendación: ${data.recommendation}`;

    setIsExportModalOpen(false);
    copyToClipboardFallback(summary, '¡Resumen copiado al portapapeles!');
  };

  const shareSelectedDay = () => {
    const date = modalDate;
    const data = modalData || getMoonData(date);
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateStr = date.toLocaleDateString('es-ES', options);

    const summary = `🌙 Calendario Lunar - ${dateStr}\nFase: ${data.phaseName} (${data.illumination}% iluminada).\nRecomendación: ${data.recommendation}`;

    if (navigator.share) {
      navigator.share({
        title: 'Calendario Lunar Interactivo',
        text: summary,
        url: window.location.href,
      }).catch(() => {});
    } else {
      setIsDayModalOpen(false);
      copyToClipboardFallback(summary, '¡Datos del día copiados al portapapeles!');
    }
  };

  const shareAppGeneral = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Calendario Lunar Interactivo',
        text: 'Explora las fases lunares, iluminación, distancias y guías biológicas con este calendario lunar minimalista.',
        url: window.location.href,
      }).catch(() => {});
    } else {
      copyToClipboardFallback(window.location.href, '¡Enlace copiado al portapapeles!');
    }
    setIsExportModalOpen(false);
  };

  const downloadMonthlyReport = () => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const totalDays = new Date(year, month + 1, 0).getDate();

    let report = `========================================\n`;
    report += ` REPORTE LUNAR MENSUAL: ${MONTH_NAMES[month].toUpperCase()} ${year}\n`;
    report += `========================================\n\n`;

    for (let day = 1; day <= totalDays; day++) {
      const d = new Date(year, month, day);
      const data = getMoonData(d);
      report += `Día ${String(day).padStart(2, '0')} de ${MONTH_NAMES[month]} ${year}:\n`;
      report += ` - Fase: ${data.phaseName}\n`;
      report += ` - Iluminación: ${data.illumination}%\n`;
      report += ` - Edad: ${data.age} días\n`;
      report += ` - Guía: ${data.recommendation}\n`;
      report += `----------------------------------------\n`;
    }

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Calendario_Lunar_${MONTH_NAMES[month]}_${year}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setIsExportModalOpen(false);
    showToast('¡Reporte mensual descargado con éxito!');
  };

  // Build grid days
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  let firstDayIndex = new Date(year, month, 1).getDay();
  firstDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1; // Mon = 0
  const totalDays = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const calendarCells: { date: Date; isOutside: boolean }[] = [];

  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const dayNum = prevMonthDays - i;
    calendarCells.push({ date: new Date(year, month - 1, dayNum), isOutside: true });
  }

  for (let day = 1; day <= totalDays; day++) {
    calendarCells.push({ date: new Date(year, month, day), isOutside: false });
  }

  const remainingCells = calendarCells.length <= 35 ? 35 - calendarCells.length : 42 - calendarCells.length;
  for (let day = 1; day <= remainingCells; day++) {
    calendarCells.push({ date: new Date(year, month + 1, day), isOutside: true });
  }

  const optionsLocalized: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-red-600 selection:text-white bg-[#000000] text-white relative z-10 font-sans pb-28 sm:pb-16">
      {/* 1. TOP HEADER ESTILO ESPACIO PROFUNDO */}
      <header className="relative z-10 bg-[#000000]/95 border-b border-[#141414]">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-12 h-14 sm:h-16 md:h-20 flex items-center justify-between">
          <div className="flex items-center space-x-2.5 sm:space-x-4">
            <span className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#a0a0a0] font-mono hidden sm:inline">01 // Sistema</span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white text-black flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z" />
              </svg>
            </div>
            <div>
              <h1 className="font-bold text-sm sm:text-lg tracking-tight text-white leading-tight font-['Montserrat',_sans-serif]">
                Estadísticas Lunares
              </h1>
              <p className="text-[9px] sm:text-[11px] text-[#a0a0a0] tracking-wider uppercase hidden xs:block font-mono">
                Espacio Profundo Minimalista
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-1.5 sm:space-x-3">
            <button
              onClick={goToToday}
              className="px-2.5 sm:px-4 py-1.5 sm:py-2.5 text-[11px] sm:text-xs uppercase tracking-widest font-semibold rounded-lg bg-white text-black hover:bg-[#ff0033] hover:text-white transition shadow-sm flex items-center space-x-1.5 sm:space-x-2 min-h-[36px] sm:min-h-[40px] cursor-pointer"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>Hoy</span>
            </button>

            <button
              onClick={() => setIsExportModalOpen(true)}
              className="px-2.5 sm:px-4 py-1.5 sm:py-2.5 text-[11px] sm:text-xs uppercase tracking-widest font-semibold rounded-lg bg-[#000000] hover:bg-white hover:text-black text-white border border-[#222222] transition shadow-sm flex items-center space-x-1.5 sm:space-x-2 min-h-[36px] sm:min-h-[40px] cursor-pointer"
              title="Exportar y Compartir"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
              <span className="hidden sm:inline">Exportar / Compartir</span>
            </button>

            <div className="text-xs font-mono text-[#a0a0a0] pl-2 border-l border-[#222222] hidden md:block">
              <span>{utcTime}</span> <span className="text-[10px]">UTC</span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. CONTENIDO PRINCIPAL */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-12 py-6 sm:py-12 space-y-8 sm:space-y-14">
        
        {/* HERO FEATURED SECTION (02 // Estado Actual) */}
        <section className="bg-[#000000] border border-[#141414] hover:border-[#222222] transition-colors p-6 sm:p-10 lg:p-12 relative overflow-hidden">
          <div className="absolute right-6 top-6 text-[10px] sm:text-xs font-mono text-[#a0a0a0] uppercase tracking-[0.2em]">
            02 // Estado Actual
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
            {/* Moon Visual & Phase Name */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center text-center p-6 sm:p-8 bg-[#000000] border border-[#141414]">
              <div className="mb-6 flex items-center justify-center">
                {renderMoonSvg(activeSelectedData.fraction, 110)}
              </div>
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.25em] text-[#a0a0a0] mb-2 font-mono">
                Fase Activa
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2 tracking-tight font-['Montserrat',_sans-serif]">
                {activeSelectedData.phaseName}
              </h2>
              <p className="text-xs sm:text-sm text-[#ff0033] font-medium mb-4 capitalize">
                {activeSelectedDate.toLocaleDateString('es-ES', optionsLocalized)}
              </p>
              <span className="px-4 py-1.5 text-[11px] sm:text-xs font-mono uppercase tracking-widest bg-white/5 text-white border border-white/10">
                Iluminación: {activeSelectedData.illumination}%
              </span>
            </div>

            {/* Detailed Metrics & Info */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="bg-[#000000] p-5 sm:p-6 border border-[#141414] flex items-start space-x-4">
                <div className="p-3 bg-white/5 text-white text-lg sm:text-xl shrink-0">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 22h14" />
                    <path d="M5 2h14" />
                    <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
                    <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
                  </svg>
                </div>
                <div>
                  <span className="text-[10px] sm:text-[11px] text-[#a0a0a0] uppercase tracking-wider block mb-1 font-mono">
                    Edad Lunar
                  </span>
                  <span className="text-lg sm:text-xl font-bold text-white font-mono">
                    {activeSelectedData.age} días
                  </span>
                  <p className="text-[11px] sm:text-xs text-[#a0a0a0] mt-2 leading-relaxed">
                    Ciclo transcurrido desde la última Luna Nueva.
                  </p>
                </div>
              </div>

              <div className="bg-[#000000] p-5 sm:p-6 border border-[#141414] flex items-start space-x-4">
                <div className="p-3 bg-white/5 text-white text-lg sm:text-xl shrink-0">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m2 22 1-1h3l9-9" />
                    <path d="M3 21v-3l9-9" />
                    <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l-3-3Z" />
                  </svg>
                </div>
                <div>
                  <span className="text-[10px] sm:text-[11px] text-[#a0a0a0] uppercase tracking-wider block mb-1 font-mono">
                    Distancia Geocéntrica
                  </span>
                  <span className="text-lg sm:text-xl font-bold text-white font-mono">
                    {activeSelectedData.distance.toLocaleString()} km
                  </span>
                  <p className="text-[11px] sm:text-xs text-[#a0a0a0] mt-2 leading-relaxed">
                    Distancia media estimada Tierra-Luna.
                  </p>
                </div>
              </div>

              <div className="bg-[#000000] p-5 sm:p-6 border border-[#141414] sm:col-span-2 flex items-start space-x-4">
                <div className="p-3 bg-[#ff0033]/10 text-[#ff0033] text-lg sm:text-xl shrink-0">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                </div>
                <div>
                  <span className="text-[10px] sm:text-[11px] text-[#a0a0a0] uppercase tracking-wider block mb-1 font-mono">
                    Guía Biológica & Agrícola
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-white mt-1 leading-relaxed">
                    {activeSelectedData.recommendation}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CALENDAR SECTION (03 // Calendario) */}
        <section className="bg-[#000000] border border-[#141414] hover:border-[#222222] transition-colors p-6 sm:p-10 lg:p-12 relative">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8 gap-6 border-b border-[#141414] pb-6">
            <div className="flex flex-wrap items-center justify-between w-full lg:w-auto gap-4">
              <div className="flex items-center space-x-3 sm:space-x-6">
                <span className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#a0a0a0] font-mono">
                  03 // Calendario
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight capitalize font-['Montserrat',_sans-serif]">
                  {MONTH_NAMES[month]} {year}
                </h3>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => changeMonth(-1)}
                  className="p-3 bg-[#000000] hover:bg-white hover:text-black text-white transition border border-[#141414] flex items-center justify-center min-h-[44px] min-w-[44px] cursor-pointer"
                  aria-label="Mes anterior"
                  title="Mes Anterior"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
                <button
                  onClick={() => changeMonth(1)}
                  className="p-3 bg-[#000000] hover:bg-white hover:text-black text-white transition border border-[#141414] flex items-center justify-center min-h-[44px] min-w-[44px] cursor-pointer"
                  aria-label="Mes siguiente"
                  title="Mes Siguiente"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Jump to Date Selectors */}
            <div className="flex items-center space-x-2 w-full lg:w-auto justify-start lg:justify-end">
              <span className="text-[11px] sm:text-xs text-[#a0a0a0] uppercase tracking-widest hidden sm:inline font-mono">
                Navegar:
              </span>
              <select
                value={selectedMonth}
                onChange={(e) => onMonthSelectChange(parseInt(e.target.value))}
                className="bg-[#000000] border border-[#141414] text-xs text-white uppercase tracking-wider px-3 sm:px-4 py-3 focus:outline-none focus:border-[#ff0033] flex-1 sm:flex-none cursor-pointer"
              >
                {MONTH_NAMES.map((mName, idx) => (
                  <option key={idx} value={idx}>
                    {mName}
                  </option>
                ))}
              </select>

              <select
                value={selectedYear}
                onChange={(e) => onYearSelectChange(parseInt(e.target.value))}
                className="bg-[#000000] border border-[#141414] text-xs text-white font-mono px-3 sm:px-4 py-3 focus:outline-none focus:border-[#ff0033] cursor-pointer"
              >
                {Array.from({ length: 25 }, (_, i) => 2026 + i).map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center font-mono uppercase tracking-widest text-[10px] sm:text-xs text-[#a0a0a0] mb-3">
            <div>Lun</div>
            <div>Mar</div>
            <div>Mié</div>
            <div>Jue</div>
            <div>Vie</div>
            <div>Sáb</div>
            <div>Dom</div>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {calendarCells.map((cell, idx) => {
              const cellData = getMoonData(cell.date);
              const isToday = isSameDay(cell.date, currentDate);
              const isSelected = isSameDay(cell.date, activeSelectedDate);

              return (
                <div
                  key={idx}
                  onClick={() => {
                    setActiveSelectedDate(cell.date);
                    openDayModal(cell.date);
                  }}
                  className={`min-h-[80px] sm:min-h-[105px] p-2 sm:p-3 transition-all duration-150 flex flex-col justify-between cursor-pointer border select-none group relative ${
                    cell.isOutside
                      ? 'bg-[#000000] border-[#0a0a0a] text-[#444444]'
                      : 'bg-[#000000] border-[#141414] hover:border-white/40 hover:bg-[#080808] text-white'
                  } ${isToday ? 'border-[#ff0033]/70 bg-[#ff0033]/5' : ''} ${
                    isSelected ? 'ring-2 ring-[#4DA3FF] ring-offset-2 ring-offset-[#000000]' : ''
                  }`}
                >
                  <div className="flex items-center justify-center mb-1">
                    <span className="font-mono text-[11px] font-medium text-white/70 group-hover:text-white">
                      {cell.date.getDate()}
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center my-auto">
                    <div className="transition-transform duration-150 group-hover:scale-110">
                      {renderMoonSvg(cellData.fraction, 22)}
                    </div>
                    <span className="text-[8px] sm:text-[9px] uppercase tracking-wider text-[#a0a0a0] truncate max-w-full text-center mt-1 font-mono">
                      {cellData.phaseName}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* GUIDES GRID (04, 05, 06 // Guías) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {/* Card 1: Huerto y Agricultura */}
          <div className="bg-[#000000] p-6 sm:p-8 border border-[#141414] hover:border-[#222222] transition-colors flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#a0a0a0] font-mono">
                  04 // Guía
                </span>
                <div className="w-10 h-10 bg-white/5 text-white flex items-center justify-center text-lg">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48 2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48 2.83-2.83" />
                  </svg>
                </div>
              </div>
              <h4 className="font-bold text-white text-lg mb-3 tracking-tight font-['Montserrat',_sans-serif]">
                Huerto & Agricultura
              </h4>
              <p className="text-xs text-[#a0a0a0] leading-relaxed">
                La savia vegetal responde a la atracción lunar. En luna creciente asciende hacia hojas y frutos; en menguante desciende hacia el sistema radicular para poda y trasplante.
              </p>
            </div>
          </div>

          {/* Card 2: Cabello y Belleza */}
          <div className="bg-[#000000] p-6 sm:p-8 border border-[#141414] hover:border-[#222222] transition-colors flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#a0a0a0] font-mono">
                  05 // Guía
                </span>
                <div className="w-10 h-10 bg-white/5 text-white flex items-center justify-center text-lg">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="6" cy="6" r="3" />
                    <circle cx="6" cy="18" r="3" />
                    <line x1="20" y1="4" x2="8.12" y2="15.88" />
                    <line x1="14.47" y1="14.48" x2="20" y2="20" />
                    <line x1="8.12" y1="8.12" x2="12" y2="12" />
                  </svg>
                </div>
              </div>
              <h4 className="font-bold text-white text-lg mb-3 tracking-tight font-['Montserrat',_sans-serif]">
                Ciclo Capilar
              </h4>
              <p className="text-xs text-[#a0a0a0] leading-relaxed">
                Cortar el cabello en fases de luna creciente estimula un crecimiento acelerado y vigoroso, mientras que el cuarto menguante consolida y fortalece la raíz capilar.
              </p>
            </div>
          </div>

          {/* Card 3: Pesca y Mareas */}
          <div className="bg-[#000000] p-6 sm:p-8 border border-[#141414] hover:border-[#222222] transition-colors flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#a0a0a0] font-mono">
                  06 // Guía
                </span>
                <div className="w-10 h-10 bg-white/5 text-white flex items-center justify-center text-lg">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
                    <path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
                    <path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
                  </svg>
                </div>
              </div>
              <h4 className="font-bold text-white text-lg mb-3 tracking-tight font-['Montserrat',_sans-serif]">
                Mareas & Actividad
              </h4>
              <p className="text-xs text-[#a0a0a0] leading-relaxed">
                La amplitud de mareas y la actividad biológica marina alcanzan máximos energéticos durante las fases de Luna Llena y Luna Nueva debido a la alineación gravitacional.
              </p>
            </div>
          </div>
        </div>

      </main>

      {/* 3. DAY DETAILS MODAL */}
      {isDayModalOpen && modalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-[#000000] max-w-md w-full p-6 sm:p-8 border border-[#222222] relative my-auto shadow-2xl">
            <button
              onClick={() => setIsDayModalOpen(false)}
              className="absolute top-6 right-6 text-[#a0a0a0] hover:text-white transition text-lg min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
              aria-label="Cerrar modal"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            <div className="text-center mb-6 sm:mb-8">
              <div className="mb-4 flex items-center justify-center">
                {renderMoonSvg(modalData.fraction, 80)}
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight capitalize font-['Montserrat',_sans-serif]">
                {modalDate.toLocaleDateString('es-ES', optionsLocalized)}
              </h3>
              <p className="text-[#ff0033] text-xs uppercase tracking-[0.2em] font-medium mt-1 font-mono">
                {modalData.phaseName}
              </p>
            </div>

            <div className="space-y-3 mb-6 sm:mb-8 bg-[#000000] p-5 sm:p-6 border border-[#141414] text-xs font-mono">
              <div className="flex justify-between border-b border-[#141414] pb-3">
                <span className="text-[#a0a0a0] uppercase tracking-wider">Iluminación</span>
                <span className="font-bold text-white">{modalData.illumination}%</span>
              </div>
              <div className="flex justify-between border-b border-[#141414] pb-3">
                <span className="text-[#a0a0a0] uppercase tracking-wider">Edad Lunar</span>
                <span className="font-bold text-white">{modalData.age} días</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#a0a0a0] uppercase tracking-wider">Distancia</span>
                <span className="font-bold text-white">{modalData.distance.toLocaleString()} km</span>
              </div>
            </div>

            <div className="mb-6 sm:mb-8">
              <span className="text-[11px] font-mono text-[#a0a0a0] uppercase tracking-widest block mb-2">
                Recomendación Astronómica:
              </span>
              <p className="text-xs text-white bg-[#000000] p-4 border border-[#141414] leading-relaxed">
                {modalData.recommendation}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={shareSelectedDay}
                className="flex-1 py-3.5 bg-[#0a0a0a] hover:bg-white hover:text-black text-white uppercase tracking-widest text-xs font-bold transition border border-[#222222] flex items-center justify-center space-x-2 min-h-[44px] cursor-pointer"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                <span>Compartir</span>
              </button>

              <button
                onClick={() => setIsDayModalOpen(false)}
                className="flex-1 py-3.5 bg-white hover:bg-[#ff0033] hover:text-white text-black uppercase tracking-widest text-xs font-bold transition min-h-[44px] cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. EXPORT & SHARE MODAL */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-[#000000] max-w-md w-full p-6 sm:p-8 border border-[#222222] relative my-auto shadow-2xl">
            <button
              onClick={() => setIsExportModalOpen(false)}
              className="absolute top-6 right-6 text-[#a0a0a0] hover:text-white transition text-lg min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
              aria-label="Cerrar panel"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            <div className="mb-6">
              <span className="text-[10px] sm:text-xs font-mono text-[#a0a0a0] uppercase tracking-widest block mb-1">
                07 // Utilidades
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight font-['Montserrat',_sans-serif]">
                Exportar & Compartir
              </h3>
              <p className="text-xs text-[#a0a0a0] mt-1">
                Seleccione el método de exportación para los datos del calendario lunar.
              </p>
            </div>

            <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
              <button
                onClick={shareAppGeneral}
                className="w-full p-4 bg-[#000000] hover:bg-[#0a0a0a] border border-[#141414] hover:border-white/30 transition flex items-center space-x-4 text-left group min-h-[44px] cursor-pointer"
              >
                <div className="p-3 bg-white/5 group-hover:bg-white group-hover:text-black transition text-white text-lg shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                </div>
                <div>
                  <span className="text-xs font-bold text-white uppercase tracking-wider block">
                    Compartir Enlace / Datos
                  </span>
                  <span className="text-[11px] text-[#a0a0a0] block mt-0.5">
                    Usa el sistema nativo de tu dispositivo.
                  </span>
                </div>
              </button>

              <button
                onClick={copyCurrentLunarSummary}
                className="w-full p-4 bg-[#000000] hover:bg-[#0a0a0a] border border-[#141414] hover:border-white/30 transition flex items-center space-x-4 text-left group min-h-[44px] cursor-pointer"
              >
                <div className="p-3 bg-white/5 group-hover:bg-white group-hover:text-black transition text-white text-lg shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 11 12 14 22 4" />
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                  </svg>
                </div>
                <div>
                  <span className="text-xs font-bold text-white uppercase tracking-wider block">
                    Copiar Resumen de Hoy
                  </span>
                  <span className="text-[11px] text-[#a0a0a0] block mt-0.5">
                    Copia el reporte lunar actual al portapapeles.
                  </span>
                </div>
              </button>

              <button
                onClick={downloadMonthlyReport}
                className="w-full p-4 bg-[#000000] hover:bg-[#0a0a0a] border border-[#141414] hover:border-white/30 transition flex items-center space-x-4 text-left group min-h-[44px] cursor-pointer"
              >
                <div className="p-3 bg-white/5 group-hover:bg-white group-hover:text-black transition text-white text-lg shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                </div>
                <div>
                  <span className="text-xs font-bold text-white uppercase tracking-wider block">
                    Descargar Reporte Mensual (.TXT)
                  </span>
                  <span className="text-[11px] text-[#a0a0a0] block mt-0.5">
                    Genera un archivo de texto con las fases del mes.
                  </span>
                </div>
              </button>
            </div>

            <button
              onClick={() => setIsExportModalOpen(false)}
              className="w-full py-3.5 bg-white hover:bg-[#ff0033] hover:text-white text-black uppercase tracking-widest text-xs font-bold transition min-h-[44px] cursor-pointer"
            >
              Cerrar Panel
            </button>
          </div>
        </div>
      )}

      {/* 5. TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-50 bg-[#0a0a0a] text-white border border-[#222222] px-5 py-3.5 text-xs font-mono tracking-wider shadow-2xl animate-in fade-in slide-in-from-bottom-5 duration-300 flex items-center space-x-3 max-w-xs sm:max-w-md">
          <span className="h-2 w-2 rounded-full bg-[#ff0033] shrink-0 animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

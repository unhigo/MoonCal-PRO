import React, { useState, useEffect, useMemo, useRef } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { BsSolidIcon } from './BootstrapIcons';
import { UserSettings } from '../types';

export interface AdaptiveTheme {
  name: string;
  bg: string;
  panel: string;
  panelBorder: string;
  accent: string;
  text: string;
  muted: string;
  moonBase: string;
}

export const ADAPTIVE_THEMES: Record<string, AdaptiveTheme> = {
  'Void': {
    name: 'Void',
    bg: '#050505',
    panel: '#111111',
    panelBorder: 'rgba(255,255,255,0.1)',
    accent: '#ff0033',
    text: '#ffffff',
    muted: '#a0a0a0',
    moonBase: '#232323'
  },
  'Charcoal': {
    name: 'Charcoal',
    bg: '#121212',
    panel: '#1e1e1e',
    panelBorder: 'rgba(255,255,255,0.12)',
    accent: '#3b82f6',
    text: '#f3f4f6',
    muted: '#9ca3af',
    moonBase: '#2d2d2d'
  },
  'Deep Space': {
    name: 'Deep Space',
    bg: '#030712',
    panel: '#0f172a',
    panelBorder: 'rgba(56, 189, 248, 0.2)',
    accent: '#38bdf8',
    text: '#e2e8f0',
    muted: '#64748b',
    moonBase: '#1e293b'
  },
  'Eclipse': {
    name: 'Eclipse',
    bg: '#1a051d',
    panel: '#2e0833',
    panelBorder: 'rgba(236, 72, 153, 0.25)',
    accent: '#ec4899',
    text: '#fce7f3',
    muted: '#d946ef',
    moonBase: '#3b0743'
  },
  'Nebula': {
    name: 'Nebula',
    bg: '#0d0221',
    panel: '#190b3b',
    panelBorder: 'rgba(168, 85, 247, 0.25)',
    accent: '#a855f7',
    text: '#f3e8ff',
    muted: '#c084fc',
    moonBase: '#2e1065'
  },
  'Gold Leaf': {
    name: 'Gold Leaf',
    bg: '#11100d',
    panel: '#1e1b12',
    panelBorder: 'rgba(234, 179, 8, 0.25)',
    accent: '#eab308',
    text: '#fef08a',
    muted: '#ca8a04',
    moonBase: '#382f13'
  }
};

export interface AdaptiveLunarDay {
  date: Date;
  phase: number;
  illumination: number;
  moonAge: number;
  distance: number;
  moonrise: string;
  moonset: string;
  id: string;
  isEclipse: boolean;
}

export interface AdaptiveEngineSettings {
  year: number;
  showLabels: boolean;
  zoom: number;
  animated: boolean;
  moonSize: number;
  padding: number;
  textSize: number;
  glow: number;
  hemisphere: 'Norte' | 'Sur';
  showEclipses: boolean;
  themeName: string;
}

const StarfieldCanvas: React.FC<{ animated: boolean; theme: AdaptiveTheme }> = ({ animated }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let animationFrameId: number;

    const resize = () => {
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };

    window.addEventListener('resize', resize);
    resize();

    const numStars = 160;
    const stars = Array.from({ length: numStars }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 1.5 + 0.3,
      opacity: Math.random() * 0.8 + 0.2,
      speed: Math.random() * 0.03 + 0.005,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach((star) => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.fill();

        if (animated) {
          star.y -= star.speed;
          if (star.y < 0) star.y = canvas.height;
        }
      });
      if (animated) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [animated]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute top-0 left-0 w-full h-full pointer-events-none z-0"
    />
  );
};

interface MoonPhaseIconProps {
  date: Date;
  phase: number;
  illumination: number;
  size?: number;
  selected?: boolean;
  onClick?: (date: Date, phase: number) => void;
  showDate?: boolean;
  hemisphere?: 'Norte' | 'Sur';
  glow?: number;
  textSize?: number;
  isEclipse?: boolean;
  theme: AdaptiveTheme;
}

const MoonPhaseIcon: React.FC<MoonPhaseIconProps> = ({
  date,
  phase,
  illumination,
  size = 16,
  selected = false,
  onClick,
  showDate = true,
  hemisphere = 'Norte',
  glow = 0,
  textSize = 12,
  isEclipse = false,
  theme,
}) => {
  const effectivePhase = hemisphere === 'Sur' ? (1 - phase) % 1 : phase;

  const getMoonPath = (p: number) => {
    const r = 12;
    const cosAngle = Math.cos(p * 2 * Math.PI);
    const rx = r * Math.abs(cosAngle);

    if (p <= 0.25) {
      return `M 12 0 A 12 12 0 0 1 12 24 A ${rx} 12 0 0 0 12 0 Z`;
    } else if (p <= 0.5) {
      return `M 12 0 A 12 12 0 0 1 12 24 A ${rx} 12 0 1 1 12 0 Z`;
    } else if (p <= 0.75) {
      return `M 12 24 A 12 12 0 0 1 12 0 A ${rx} 12 0 1 1 12 24 Z`;
    } else {
      return `M 12 24 A 12 12 0 0 1 12 0 A ${rx} 12 0 0 0 12 24 Z`;
    }
  };

  const dayNumber = date.getDate();
  const ariaLabel = `Día ${dayNumber}, Iluminación ${Math.round(illumination * 100)}%`;
  const filterStyle = glow > 0 ? { filter: `drop-shadow(0 0 ${glow}px ${theme.accent})` } : {};

  return (
    <div
      className={`group relative flex flex-col items-center cursor-pointer transition-transform duration-150 active:scale-95 ${
        selected ? 'scale-110' : 'hover:scale-110'
      }`}
      onClick={() => onClick && onClick(date, phase)}
      aria-label={ariaLabel}
      title={isEclipse ? `${ariaLabel} (¡Eclipse Lunar!)` : ariaLabel}
    >
      {showDate && (
        <span
          className="font-mono font-medium mb-0.5 tracking-wider select-none leading-none"
          style={{ fontSize: `${Math.max(8, textSize - 2)}pt`, color: theme.muted }}
        >
          {dayNumber.toString().padStart(2, '0')}
        </span>
      )}
      <div className="relative" style={{ width: size, height: size, ...filterStyle }}>
        <svg viewBox="0 0 24 24" width={size} height={size} className="rounded-full overflow-hidden shadow-sm">
          <circle cx="12" cy="12" r="11.5" fill={theme.moonBase} stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
          <path d={getMoonPath(effectivePhase)} fill="#FFFFFF" />
          <circle cx="12" cy="12" r="11.5" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
        </svg>
        {isEclipse && (
          <span
            className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-black animate-ping"
            title="Eclipse Detectado"
          />
        )}
        <div
          className="absolute -inset-1 rounded-full pointer-events-none transition-all duration-200"
          style={{
            border: selected ? `2px solid ${theme.accent}` : '2px solid transparent',
          }}
        />
      </div>
    </div>
  );
};

export const generateLunarData = (year: number): AdaptiveLunarDay[] => {
  const data: AdaptiveLunarDay[] = [];
  const startDate = new Date(year, 0, 1);
  const endDate = new Date(year, 11, 31);

  const refDate = new Date('2026-01-19T00:00:00Z').getTime();
  const LUNAR_CYCLE_MS = 29.53058867 * 24 * 60 * 60 * 1000;

  const eclipseDays: Record<number, string[]> = {
    2025: ['2025-03-14', '2025-03-29', '2025-09-07', '2025-09-21'],
    2026: ['2026-02-17', '2026-03-03', '2026-08-12', '2026-08-28'],
    2027: ['2027-02-06', '2027-02-20', '2027-08-02', '2027-08-17'],
    2028: ['2028-01-26', '2028-02-09', '2028-07-22', '2028-08-06'],
  };
  const yearEclipses = eclipseDays[year] || [];

  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const t = d.getTime();
    const diff = t - refDate;
    let phase = (diff % LUNAR_CYCLE_MS) / LUNAR_CYCLE_MS;
    if (phase < 0) phase += 1;

    const illumination = phase <= 0.5 ? phase * 2 : (1 - phase) * 2;
    const moonAge = phase * 29.53;
    const distance = Math.round(384400 + 21000 * Math.cos(phase * 2 * Math.PI));

    const baseHourRise = 6 + (phase * 24) % 24;
    const riseH = Math.floor(baseHourRise % 24);
    const riseM = Math.floor((baseHourRise % 1) * 60);
    const setH = (riseH + 12) % 24;

    const id = d.toISOString().split('T')[0];
    const isEclipse = yearEclipses.includes(id);

    data.push({
      date: new Date(d),
      phase,
      illumination,
      moonAge,
      distance,
      moonrise: `${riseH.toString().padStart(2, '0')}:${riseM.toString().padStart(2, '0')}`,
      moonset: `${setH.toString().padStart(2, '0')}:${riseM.toString().padStart(2, '0')}`,
      id,
      isEclipse,
    });
  }
  return data;
};

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: AdaptiveLunarDay[];
  settings: AdaptiveEngineSettings;
  theme: AdaptiveTheme;
  layoutName: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  data,
  settings,
  theme,
  layoutName,
}) => {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) return null;

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  // 1. PNG Export via html2canvas
  const exportPNG = async () => {
    setIsGenerating(true);
    notify('Generando imagen PNG de alta resolución (2x)...');
    try {
      const element = document.getElementById('adaptive-capture-area');
      if (!element) throw new Error('Contenedor de captura no encontrado');
      const canvas = await html2canvas(element, {
        backgroundColor: theme.bg,
        scale: 2,
        logging: false,
        useCORS: true,
      });
      const link = document.createElement('a');
      link.download = `LunaCal_${settings.year}_${layoutName}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      notify('¡PNG exportado con éxito!');
    } catch (err) {
      console.error(err);
      notify('Error al exportar imagen PNG');
    }
    setIsGenerating(false);
  };

  // 2. PDF Export via jsPDF & html2canvas
  const exportPDF = async () => {
    setIsGenerating(true);
    notify('Generando documento PDF de imprenta...');
    try {
      const element = document.getElementById('adaptive-capture-area');
      if (!element) throw new Error('Contenedor de captura no encontrado');
      const canvas = await html2canvas(element, {
        backgroundColor: theme.bg,
        scale: 2,
        logging: false,
        useCORS: true,
      });
      const imgData = canvas.toDataURL('image/png');
      const isLandscape = canvas.width > canvas.height;
      const pdf = new jsPDF({
        orientation: isLandscape ? 'landscape' : 'portrait',
        unit: 'px',
        format: [canvas.width / 2, canvas.height / 2],
      });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`LunaCal_${settings.year}_${layoutName}.pdf`);
      notify('¡Documento PDF exportado con éxito!');
    } catch (err) {
      console.error(err);
      notify('Error al exportar PDF');
    }
    setIsGenerating(false);
  };

  // 3. JSON Export
  const exportJSON = () => {
    const jsonStr = JSON.stringify(
      data,
      (key, value) => (key === 'date' ? new Date(value).toISOString() : value),
      2
    );
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `LunaCal_${settings.year}_Data.json`;
    link.href = url;
    link.click();
    notify('¡Archivo JSON descargado!');
  };

  // 4. CSV Export
  const exportCSV = () => {
    let csv = 'Fecha,Fase,Iluminacion(%),EdadLunar(d),Distancia(km),Salida,Puesta,Eclipse\n';
    data.forEach((d) => {
      csv += `${d.id},${d.phase.toFixed(4)},${(d.illumination * 100).toFixed(1)},${d.moonAge.toFixed(1)},${d.distance},${d.moonrise},${d.moonset},${d.isEclipse ? 'SI' : 'NO'}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `LunaCal_${settings.year}_Ephemeris.csv`;
    link.href = url;
    link.click();
    notify('¡Archivo CSV de Efemérides descargado!');
  };

  // 5. iCal (.ics) Export
  const exportICal = () => {
    let ics = 'BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//LunaCal Engine//ES\n';
    data.forEach((d) => {
      if (d.illumination > 0.98 || d.illumination < 0.02 || d.isEclipse) {
        const title = d.isEclipse
          ? `Eclipse Lunar - ${d.id}`
          : d.illumination > 0.98
          ? `Luna Llena - ${d.id}`
          : `Luna Nueva - ${d.id}`;
        ics += 'BEGIN:VEVENT\n';
        ics += `UID:lunacal-${d.id}@engine\n`;
        ics += `DTSTAMP:${d.id.replace(/-/g, '')}T000000Z\n`;
        ics += `DTSTART:${d.id.replace(/-/g, '')}\n`;
        ics += `SUMMARY:${title}\n`;
        ics += `DESCRIPTION:Fase lunar ${Math.round(d.illumination * 100)}%, edad ${d.moonAge.toFixed(1)} días.\n`;
        ics += 'END:VEVENT\n';
      }
    });
    ics += 'END:VCALENDAR';
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `LunaCal_${settings.year}_Fases_Calendario.ics`;
    link.href = url;
    link.click();
    notify('¡Calendario iCal (.ics) sincronizable descargado!');
  };

  // 6. Markdown Export
  const exportMarkdown = () => {
    let md = `# Calendario Lunar LunaCal ${settings.year}\n\n`;
    md += `Layout Activo: **${layoutName}** | Hemisferio: **${settings.hemisphere}**\n\n`;
    md += `| Fecha | Fase | Iluminación | Edad | Eclipse |\n|---|---|---|---|---|\n`;
    data
      .filter((_, i) => i % 15 === 0)
      .forEach((d) => {
        md += `| ${d.id} | ${(d.phase * 100).toFixed(0)}% | ${(d.illumination * 100).toFixed(0)}% | ${d.moonAge.toFixed(1)}d | ${d.isEclipse ? '✨ Sí' : 'No'} |\n`;
      });
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `LunaCal_${settings.year}_Resumen.md`;
    link.href = url;
    link.click();
    notify('¡Archivo Markdown (.md) descargado!');
  };

  // 7. TXT Export
  const exportTXT = () => {
    let txt = `LUNACAL ENGINE REPORT - AÑO ${settings.year}\n=========================================\n`;
    txt += `Configuración: Layout ${layoutName}, Hemisferio ${settings.hemisphere}\n\n`;
    data.forEach((d) => {
      txt += `[${d.id}] Fase: ${(d.phase * 100).toFixed(1)}% | Ilum: ${(d.illumination * 100).toFixed(1)}% | Edad: ${d.moonAge.toFixed(1)}d ${d.isEclipse ? '*** ECLIPSE ***' : ''}\n`;
    });
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `LunaCal_${settings.year}_Reporte.txt`;
    link.href = url;
    link.click();
    notify('¡Reporte TXT descargado!');
  };

  // 8. Copy to Clipboard
  const copyClipboard = () => {
    const summary = `LunaCal ${settings.year} (${layoutName}) - Total de días calculados: ${data.length}. Eclipses detectados: ${data.filter((d) => d.isEclipse).length}. Generado con LunaCal Engine.`;
    navigator.clipboard
      .writeText(summary)
      .then(() => notify('¡Resumen copiado al portapapeles!'))
      .catch(() => notify('Error al copiar al portapapeles'));
  };

  // 9. Eclipses CSV Export
  const exportEclipsesCSV = () => {
    let csv = 'Fecha,Tipo,Iluminacion(%),Distancia(km)\n';
    data
      .filter((d) => d.isEclipse)
      .forEach((d) => {
        csv += `${d.id},Eclipse Lunar,${(d.illumination * 100).toFixed(1)},${d.distance}\n`;
      });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `LunaCal_${settings.year}_Eclipses.csv`;
    link.href = url;
    link.click();
    notify('¡CSV de Eclipses descargado!');
  };

  // 10. Print View
  const handlePrint = () => {
    onClose();
    setTimeout(() => window.print(), 200);
  };

  // 11. Vector SVG Export
  const exportSVG = () => {
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <rect width="100%" height="100%" fill="${theme.bg}"/>
  <text x="600" y="60" fill="${theme.text}" font-size="26" font-family="Inter, sans-serif" text-anchor="middle" letter-spacing="4">LUNACAL ${settings.year} - ${layoutName.toUpperCase()}</text>
  <text x="600" y="95" fill="${theme.accent}" font-size="14" font-family="Inter, sans-serif" text-anchor="middle" letter-spacing="2">Hemisferio: ${settings.hemisphere}</text>
  <g transform="translate(100, 140)">
    ${data
      .slice(0, 100)
      .map((d, i) => {
        const x = (i % 10) * 100;
        const y = Math.floor(i / 10) * 60;
        return `<circle cx="${x}" cy="${y}" r="16" fill="${theme.moonBase}" stroke="${theme.panelBorder}" stroke-width="1"/>
                <circle cx="${x}" cy="${y}" r="16" fill="#FFF" opacity="${d.illumination}"/>
                <text x="${x}" y="${y + 26}" fill="${theme.muted}" font-size="10" font-family="Inter" text-anchor="middle">${d.id.slice(5)}</text>`;
      })
      .join('')}
  </g>
</svg>`;
    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `LunaCal_${settings.year}_Vector.svg`;
    link.href = url;
    link.click();
    notify('¡SVG Vectorial descargado!');
  };

  const shareWhatsApp = () => {
    const text = encodeURIComponent(
      `Explora el calendario lunar ${settings.year} con LunaCal Engine (${layoutName}): Fases, eclipses y diseño adaptativo.`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const shareTwitter = () => {
    const text = encodeURIComponent(
      `Calendario lunar interactivo ${settings.year} con LunaCal Engine. ¡Increíble precisión astronómica!`
    );
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
  };

  const shareEmail = () => {
    const subject = encodeURIComponent(`LunaCal Calendario Lunar ${settings.year}`);
    const body = encodeURIComponent(
      `Hola,\n\nTe comparto el calendario lunar ${settings.year} generado con LunaCal Engine (${layoutName}).\n\nDescubre las fases y eclipses.`
    );
    window.open(`mailto:?subject=${subject}&body=${body}`);
  };

  const shareNative = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `LunaCal ${settings.year}`,
          text: `Calendario lunar y efemérides ${settings.year}`,
          url: window.location.href,
        });
      } catch (err) {
        console.log(err);
      }
    } else {
      copyClipboard();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-4xl border rounded-3xl p-5 sm:p-7 shadow-2xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto"
        style={{
          backgroundColor: theme.panel,
          borderColor: theme.panelBorder,
          color: theme.text,
        }}
      >
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b pb-3.5" style={{ borderColor: theme.panelBorder }}>
          <div>
            <h3 className="text-base sm:text-lg font-light tracking-[0.25em] uppercase">
              Centro de Exportación &bull; {layoutName}
            </h3>
            <p className="text-xs tracking-wider mt-0.5" style={{ color: theme.muted }}>
              Selecciona un formato o método para exportar los datos del año {settings.year}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-lg font-bold border transition-transform hover:scale-110 cursor-pointer"
            style={{ borderColor: theme.panelBorder, color: theme.muted }}
          >
            &times;
          </button>
        </div>

        {statusMsg && (
          <div
            className="p-3 rounded-xl border text-xs tracking-widest uppercase font-bold text-center animate-pulse"
            style={{
              backgroundColor: `${theme.accent}20`,
              borderColor: theme.accent,
              color: theme.text,
            }}
          >
            {statusMsg}
          </div>
        )}

        {/* 11 Export Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          <button
            onClick={exportPNG}
            disabled={isGenerating}
            className="flex items-center gap-3 p-3 rounded-2xl border transition-all text-left hover:scale-[1.02] cursor-pointer min-h-[44px]"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: theme.panelBorder }}
          >
            <span className="text-xl">🖼️</span>
            <div>
              <div className="font-bold text-xs tracking-wider">Imagen PNG</div>
              <div className="text-[10px]" style={{ color: theme.muted }}>
                Captura de alta resolución
              </div>
            </div>
          </button>

          <button
            onClick={exportPDF}
            disabled={isGenerating}
            className="flex items-center gap-3 p-3 rounded-2xl border transition-all text-left hover:scale-[1.02] cursor-pointer min-h-[44px]"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: theme.panelBorder }}
          >
            <span className="text-xl">📄</span>
            <div>
              <div className="font-bold text-xs tracking-wider">Documento PDF</div>
              <div className="text-[10px]" style={{ color: theme.muted }}>
                Listo para imprimir (jsPDF)
              </div>
            </div>
          </button>

          <button
            onClick={exportJSON}
            className="flex items-center gap-3 p-3 rounded-2xl border transition-all text-left hover:scale-[1.02] cursor-pointer min-h-[44px]"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: theme.panelBorder }}
          >
            <span className="text-xl">📦</span>
            <div>
              <div className="font-bold text-xs tracking-wider">Datos JSON</div>
              <div className="text-[10px]" style={{ color: theme.muted }}>
                Estructura completa de datos
              </div>
            </div>
          </button>

          <button
            onClick={exportCSV}
            className="flex items-center gap-3 p-3 rounded-2xl border transition-all text-left hover:scale-[1.02] cursor-pointer min-h-[44px]"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: theme.panelBorder }}
          >
            <span className="text-xl">📊</span>
            <div>
              <div className="font-bold text-xs tracking-wider">Planilla CSV</div>
              <div className="text-[10px]" style={{ color: theme.muted }}>
                Excel, Sheets, análisis
              </div>
            </div>
          </button>

          <button
            onClick={exportICal}
            className="flex items-center gap-3 p-3 rounded-2xl border transition-all text-left hover:scale-[1.02] cursor-pointer min-h-[44px]"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: theme.panelBorder }}
          >
            <span className="text-xl">📅</span>
            <div>
              <div className="font-bold text-xs tracking-wider">Calendario iCal (.ics)</div>
              <div className="text-[10px]" style={{ color: theme.muted }}>
                Google Calendar, Apple, Outlook
              </div>
            </div>
          </button>

          <button
            onClick={exportMarkdown}
            className="flex items-center gap-3 p-3 rounded-2xl border transition-all text-left hover:scale-[1.02] cursor-pointer min-h-[44px]"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: theme.panelBorder }}
          >
            <span className="text-xl">📝</span>
            <div>
              <div className="font-bold text-xs tracking-wider">Markdown (.md)</div>
              <div className="text-[10px]" style={{ color: theme.muted }}>
                Notas, Notion, GitHub
              </div>
            </div>
          </button>

          <button
            onClick={exportTXT}
            className="flex items-center gap-3 p-3 rounded-2xl border transition-all text-left hover:scale-[1.02] cursor-pointer min-h-[44px]"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: theme.panelBorder }}
          >
            <span className="text-xl">📋</span>
            <div>
              <div className="font-bold text-xs tracking-wider">Texto Plano (.txt)</div>
              <div className="text-[10px]" style={{ color: theme.muted }}>
                Reporte detallado en texto
              </div>
            </div>
          </button>

          <button
            onClick={copyClipboard}
            className="flex items-center gap-3 p-3 rounded-2xl border transition-all text-left hover:scale-[1.02] cursor-pointer min-h-[44px]"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: theme.panelBorder }}
          >
            <span className="text-xl">📋</span>
            <div>
              <div className="font-bold text-xs tracking-wider">Copiar al Portapapeles</div>
              <div className="text-[10px]" style={{ color: theme.muted }}>
                Portapapeles instantáneo
              </div>
            </div>
          </button>

          <button
            onClick={exportEclipsesCSV}
            className="flex items-center gap-3 p-3 rounded-2xl border transition-all text-left hover:scale-[1.02] cursor-pointer min-h-[44px]"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: theme.panelBorder }}
          >
            <span className="text-xl">✨</span>
            <div>
              <div className="font-bold text-xs tracking-wider">Eclipses CSV</div>
              <div className="text-[10px]" style={{ color: theme.muted }}>
                Fechas y datos de eclipses
              </div>
            </div>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-3 p-3 rounded-2xl border transition-all text-left hover:scale-[1.02] cursor-pointer min-h-[44px]"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: theme.panelBorder }}
          >
            <span className="text-xl">🖨️</span>
            <div>
              <div className="font-bold text-xs tracking-wider">Vista de Impresión</div>
              <div className="text-[10px]" style={{ color: theme.muted }}>
                Formato optimizado papel
              </div>
            </div>
          </button>

          <button
            onClick={exportSVG}
            className="flex items-center gap-3 p-3 rounded-2xl border transition-all text-left hover:scale-[1.02] cursor-pointer min-h-[44px]"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: theme.panelBorder }}
          >
            <span className="text-xl">📐</span>
            <div>
              <div className="font-bold text-xs tracking-wider">SVG Vectorial</div>
              <div className="text-[10px]" style={{ color: theme.muted }}>
                Gráficos vectoriales escalables
              </div>
            </div>
          </button>
        </div>

        {/* Social Sharing & Send Options */}
        <div
          className="border-t pt-4 flex flex-col md:flex-row justify-between items-center gap-3"
          style={{ borderColor: theme.panelBorder }}
        >
          <div className="text-[11px] font-medium tracking-widest uppercase" style={{ color: theme.muted }}>
            Compartir y Enviar
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={shareWhatsApp}
              className="px-3.5 py-2 rounded-xl border text-xs tracking-wider font-bold transition-all hover:scale-105 cursor-pointer min-h-[40px]"
              style={{
                borderColor: theme.panelBorder,
                backgroundColor: '#25D36622',
                color: '#25D366',
              }}
            >
              WhatsApp
            </button>
            <button
              onClick={shareTwitter}
              className="px-3.5 py-2 rounded-xl border text-xs tracking-wider font-bold transition-all hover:scale-105 cursor-pointer min-h-[40px]"
              style={{
                borderColor: theme.panelBorder,
                backgroundColor: '#1DA1F222',
                color: '#1DA1F2',
              }}
            >
              Twitter / X
            </button>
            <button
              onClick={shareEmail}
              className="px-3.5 py-2 rounded-xl border text-xs tracking-wider font-bold transition-all hover:scale-105 cursor-pointer min-h-[40px]"
              style={{
                borderColor: theme.panelBorder,
                backgroundColor: `${theme.accent}22`,
                color: theme.accent,
              }}
            >
              Correo Electrónico
            </button>
            <button
              onClick={shareNative}
              className="px-3.5 py-2 rounded-xl border text-xs tracking-wider font-bold transition-all hover:scale-105 cursor-pointer min-h-[40px]"
              style={{ borderColor: theme.panelBorder, color: theme.text }}
            >
              Compartir Sistema...
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Dynamic Renderer
const DynamicRenderer: React.FC<{
  data: AdaptiveLunarDay[];
  onSelect: (id: string) => void;
  selectedId: string | null;
  settings: AdaptiveEngineSettings;
  theme: AdaptiveTheme;
}> = ({ data, onSelect, selectedId, settings, theme }) => {
  const [rangeDays, setRangeDays] = useState(30);
  const displayData = data.slice(0, rangeDays);
  const iconSize = Math.max(2, Math.min(40, settings.moonSize));

  const getLayoutStyle = () => {
    if (rangeDays <= 14) return 'flex flex-row flex-wrap justify-center gap-6';
    if (rangeDays <= 90) return 'grid grid-cols-[repeat(auto-fill,minmax(55px,1fr))] gap-3';
    return 'flex flex-wrap justify-center gap-1.5';
  };

  return (
    <div id="adaptive-capture-area" className="w-full h-full flex flex-col items-center justify-center p-4 overflow-auto">
      <div
        className="w-full max-w-xl mb-6 p-4 border backdrop-blur-md rounded-2xl flex flex-col gap-3 shadow-2xl"
        style={{ backgroundColor: `${theme.panel}e6`, borderColor: theme.panelBorder }}
      >
        <div className="flex justify-between text-[10px] tracking-widest uppercase" style={{ color: theme.muted }}>
          <span>Motor Adaptativo: Rango</span>
          <span className="font-bold" style={{ color: theme.accent }}>
            {rangeDays} días
          </span>
        </div>
        <input
          type="range"
          min="7"
          max="365"
          step="1"
          value={rangeDays}
          onChange={(e) => setRangeDays(Number(e.target.value))}
          className="w-full h-1 rounded-lg appearance-none cursor-pointer"
          style={{ accentColor: theme.accent, backgroundColor: theme.panelBorder }}
        />
        <div className="flex justify-between text-[9px] tracking-widest uppercase" style={{ color: theme.muted }}>
          <button onClick={() => setRangeDays(7)} className="cursor-pointer hover:text-white px-1.5 py-1">
            7D
          </button>
          <button onClick={() => setRangeDays(30)} className="cursor-pointer hover:text-white px-1.5 py-1">
            1M
          </button>
          <button onClick={() => setRangeDays(90)} className="cursor-pointer hover:text-white px-1.5 py-1">
            3M
          </button>
          <button onClick={() => setRangeDays(180)} className="cursor-pointer hover:text-white px-1.5 py-1">
            6M
          </button>
          <button onClick={() => setRangeDays(365)} className="cursor-pointer hover:text-white px-1.5 py-1">
            12M
          </button>
        </div>
      </div>

      <div
        className={`w-full max-w-6xl transition-all duration-300 ease-out ${getLayoutStyle()}`}
        style={{ transform: `scale(${settings.zoom})`, transformOrigin: 'top center' }}
      >
        {displayData.map((day) => (
          <div key={day.id} className="flex flex-col items-center p-1">
            <MoonPhaseIcon
              date={day.date}
              phase={day.phase}
              illumination={day.illumination}
              selected={selectedId === day.id}
              onClick={() => onSelect(day.id)}
              size={iconSize}
              showDate={settings.showLabels && rangeDays <= 60}
              hemisphere={settings.hemisphere}
              glow={settings.glow}
              textSize={settings.textSize}
              isEclipse={settings.showEclipses && day.isEclipse}
              theme={theme}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

// Timeline Renderer
const TimelineRenderer: React.FC<{
  data: AdaptiveLunarDay[];
  onSelect: (id: string) => void;
  selectedId: string | null;
  settings: AdaptiveEngineSettings;
  theme: AdaptiveTheme;
}> = ({ data, onSelect, selectedId, settings, theme }) => {
  const iconSize = Math.max(2, Math.min(40, settings.moonSize));

  return (
    <div id="adaptive-capture-area" className="w-full h-full flex flex-col items-center justify-center p-4 sm:p-8 overflow-hidden">
      <div className="text-xs uppercase tracking-[0.4em] mb-4 sm:mb-6" style={{ color: theme.muted }}>
        Línea de Tiempo Cinematográfica &bull; {settings.year}
      </div>
      <div
        className="w-full max-w-7xl overflow-x-auto border p-4 sm:p-6 rounded-2xl shadow-2xl flex items-center gap-3 sm:gap-4 backdrop-blur-md"
        style={{
          backgroundColor: `${theme.panel}e6`,
          borderColor: theme.panelBorder,
          transform: `scale(${settings.zoom})`,
          transformOrigin: 'center center',
        }}
      >
        {data.map((day) => (
          <div
            key={day.id}
            onClick={() => onSelect(day.id)}
            className="flex flex-col items-center gap-2 p-2.5 sm:p-3 rounded-xl cursor-pointer transition-all flex-shrink-0 w-16 border"
            style={{
              backgroundColor: selectedId === day.id ? `${theme.accent}33` : 'transparent',
              borderColor: selectedId === day.id ? theme.accent : theme.panelBorder,
            }}
          >
            <span
              className="font-mono text-center"
              style={{ color: theme.muted, fontSize: `${Math.max(7, settings.textSize - 3)}pt` }}
            >
              {day.date.toLocaleString('es-ES', { month: 'short' }).toUpperCase()} {day.date.getDate()}
            </span>
            <MoonPhaseIcon
              date={day.date}
              phase={day.phase}
              illumination={day.illumination}
              size={Math.max(20, iconSize)}
              showDate={false}
              hemisphere={settings.hemisphere}
              glow={settings.glow}
              textSize={settings.textSize}
              isEclipse={settings.showEclipses && day.isEclipse}
              theme={theme}
            />
            <span
              className="font-mono font-semibold"
              style={{ color: theme.accent, fontSize: `${Math.max(7, settings.textSize - 3)}pt` }}
            >
              {Math.round(day.illumination * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Pyramid Renderer
const PyramidRenderer: React.FC<{
  data: AdaptiveLunarDay[];
  onSelect: (id: string) => void;
  selectedId: string | null;
  settings: AdaptiveEngineSettings;
  theme: AdaptiveTheme;
}> = ({ data, onSelect, selectedId, settings, theme }) => {
  const tiers = [30, 60, 90, 120, 95];
  let pointer = 0;
  const tierGroups = tiers.map((count) => {
    const slice = data.slice(pointer, pointer + count);
    pointer += count;
    return slice;
  });
  const iconSize = Math.max(2, Math.min(40, settings.moonSize));

  return (
    <div id="adaptive-capture-area" className="w-full h-full flex flex-col items-center justify-center p-4 sm:p-6 overflow-auto">
      <div className="text-xs uppercase tracking-[0.4em] mb-4" style={{ color: theme.muted }}>
        Estructura Piramidal Lunar &bull; {settings.year}
      </div>
      <div
        className="flex flex-col items-center gap-3 w-full max-w-5xl"
        style={{ transform: `scale(${settings.zoom})`, transformOrigin: 'top center' }}
      >
        {tierGroups.map((tier, idx) => (
          <div
            key={idx}
            className="flex flex-wrap justify-center items-center gap-1.5 sm:gap-2 border p-2.5 sm:p-3 rounded-2xl w-full backdrop-blur-md"
            style={{ backgroundColor: `${theme.panel}e6`, borderColor: theme.panelBorder }}
          >
            {tier.map((day) => (
              <div
                key={day.id}
                className="cursor-pointer hover:scale-125 transition-transform"
                onClick={() => onSelect(day.id)}
              >
                <MoonPhaseIcon
                  date={day.date}
                  phase={day.phase}
                  illumination={day.illumination}
                  selected={selectedId === day.id}
                  size={iconSize}
                  showDate={false}
                  hemisphere={settings.hemisphere}
                  glow={settings.glow}
                  textSize={settings.textSize}
                  isEclipse={settings.showEclipses && day.isEclipse}
                  theme={theme}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdaptiveLunarEngine: React.FC<{
  userSettings?: UserSettings;
}> = ({ userSettings }) => {
  const [layout, setLayout] = useState<'DYNAMIC' | 'TIMELINE' | 'PYRAMID'>('DYNAMIC');
  const [selectedDateId, setSelectedDateId] = useState<string | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const [settings, setSettings] = useState<AdaptiveEngineSettings>({
    year: 2026,
    showLabels: true,
    zoom: 1,
    animated: true,
    moonSize: 16,
    padding: 6,
    textSize: 12,
    glow: 0,
    hemisphere: userSettings?.hemisphere === 'south' ? 'Sur' : 'Norte',
    showEclipses: true,
    themeName: 'Void',
  });

  const [showSettings, setShowSettings] = useState(true);

  const currentTheme = ADAPTIVE_THEMES[settings.themeName] || ADAPTIVE_THEMES['Void'];
  const yearData = useMemo(() => generateLunarData(settings.year), [settings.year]);

  const layouts: Array<'DYNAMIC' | 'TIMELINE' | 'PYRAMID'> = ['DYNAMIC', 'TIMELINE', 'PYRAMID'];

  const renderContent = () => {
    const props = {
      data: yearData,
      onSelect: (id: string) => setSelectedDateId(id),
      selectedId: selectedDateId,
      settings,
      theme: currentTheme,
    };
    switch (layout) {
      case 'DYNAMIC':
        return <DynamicRenderer {...props} />;
      case 'TIMELINE':
        return <TimelineRenderer {...props} />;
      case 'PYRAMID':
        return <PyramidRenderer {...props} />;
      default:
        return <DynamicRenderer {...props} />;
    }
  };

  const selectedDayData = yearData.find((d) => d.id === selectedDateId);

  return (
    <div
      className="w-full relative flex flex-col font-sans rounded-2xl border overflow-hidden transition-colors duration-300 min-h-[700px] shadow-2xl"
      style={{
        backgroundColor: currentTheme.bg,
        color: currentTheme.text,
        borderColor: currentTheme.panelBorder,
      }}
    >
      {/* Dynamic Starfield Canvas */}
      <StarfieldCanvas animated={settings.animated} theme={currentTheme} />

      {/* Header bar */}
      <header
        className="flex-shrink-0 z-20 backdrop-blur-md border-b px-4 sm:px-6 py-3 shadow-xl"
        style={{
          backgroundColor: `${currentTheme.bg}f2`,
          borderColor: currentTheme.panelBorder,
        }}
      >
        <div className="max-w-[1700px] mx-auto flex flex-col md:flex-row justify-between items-center gap-3 sm:gap-4">
          <div className="font-light text-sm sm:text-base tracking-[0.3em] flex items-center gap-2.5">
            <span className="font-bold">LUNACAL</span>
            <span style={{ color: currentTheme.accent }} className="text-sm">
              &bull;
            </span>
            <span
              className="text-[9px] uppercase tracking-widest border px-2 py-0.5 rounded-full"
              style={{ color: currentTheme.muted, borderColor: currentTheme.panelBorder }}
            >
              Engine Adaptativo v3.5
            </span>
          </div>

          {/* Layout switcher */}
          <nav className="flex flex-wrap justify-center gap-1.5">
            {layouts.map((l) => (
              <button
                key={l}
                onClick={() => setLayout(l)}
                className={`text-[10px] font-medium tracking-[0.2em] transition-all uppercase px-3.5 py-2 rounded-xl cursor-pointer min-h-[44px] flex items-center ${
                  layout === l ? 'shadow-md border font-bold' : 'border border-transparent'
                }`}
                style={{
                  backgroundColor: layout === l ? `${currentTheme.accent}33` : 'transparent',
                  color: layout === l ? currentTheme.text : currentTheme.muted,
                  borderColor: layout === l ? `${currentTheme.accent}80` : 'transparent',
                }}
              >
                {l}
              </button>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsExportModalOpen(true)}
              className="text-[10px] font-bold tracking-widest uppercase px-4 py-2.5 rounded-xl border transition-all shadow-md hover:scale-105 cursor-pointer flex items-center gap-2 min-h-[44px]"
              style={{
                backgroundColor: `${currentTheme.accent}33`,
                color: currentTheme.text,
                borderColor: currentTheme.accent,
              }}
            >
              <BsSolidIcon name="bi-download" size={13} color="#ffffff" />
              <span>Centro de Exportación (11)</span>
            </button>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="text-[10px] font-medium tracking-widest uppercase px-3.5 py-2.5 rounded-xl border transition-all cursor-pointer min-h-[44px] flex items-center gap-1.5"
              style={{
                backgroundColor: showSettings ? currentTheme.text : 'transparent',
                color: showSettings ? currentTheme.bg : currentTheme.muted,
                borderColor: showSettings ? currentTheme.text : currentTheme.panelBorder,
              }}
            >
              <BsSolidIcon name="bi-sliders" size={13} color={showSettings ? '#050505' : '#ffffff'} />
              <span>{showSettings ? 'Ocultar Ajustes' : 'Ajustes Pro'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Collapsible settings bar */}
      {showSettings && (
        <div
          className="flex-shrink-0 z-20 backdrop-blur-xl border-b px-4 sm:px-6 py-3.5 shadow-lg transition-all"
          style={{ backgroundColor: `${currentTheme.panel}f2`, borderColor: currentTheme.panelBorder }}
        >
          <div className="max-w-[1700px] mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 items-center">
            {/* 1. Palette & Year */}
            <div className="flex flex-col gap-1">
              <span className="text-[9px] uppercase tracking-widest" style={{ color: currentTheme.muted }}>
                Paleta & Año
              </span>
              <div className="flex gap-1.5">
                <select
                  value={settings.themeName}
                  onChange={(e) => setSettings((s) => ({ ...s, themeName: e.target.value }))}
                  className="bg-black/40 border text-[11px] tracking-wider font-bold uppercase p-1.5 rounded-lg outline-none cursor-pointer flex-1 min-h-[36px]"
                  style={{ borderColor: currentTheme.panelBorder, color: currentTheme.text }}
                >
                  {Object.keys(ADAPTIVE_THEMES).map((t) => (
                    <option key={t} value={t} className="bg-black text-white">
                      {t}
                    </option>
                  ))}
                </select>
                <select
                  value={settings.year}
                  onChange={(e) => setSettings((s) => ({ ...s, year: Number(e.target.value) }))}
                  className="bg-black/40 border text-[11px] tracking-wider font-bold uppercase p-1.5 rounded-lg outline-none cursor-pointer min-h-[36px]"
                  style={{ borderColor: currentTheme.panelBorder, color: currentTheme.text }}
                >
                  <option value={2025} className="bg-black text-white">2025</option>
                  <option value={2026} className="bg-black text-white">2026</option>
                  <option value={2027} className="bg-black text-white">2027</option>
                  <option value={2028} className="bg-black text-white">2028</option>
                </select>
              </div>
            </div>

            {/* 2. Moon size & padding */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[9px] uppercase tracking-widest" style={{ color: currentTheme.muted }}>
                <span>Tamaño Luna ({settings.moonSize}px)</span>
                <span>Padding ({settings.padding}px)</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="range"
                  min="4"
                  max="40"
                  step="1"
                  value={settings.moonSize}
                  onChange={(e) => setSettings((s) => ({ ...s, moonSize: Number(e.target.value) }))}
                  className="w-full h-1 rounded-lg appearance-none cursor-pointer"
                  style={{ accentColor: currentTheme.accent, backgroundColor: currentTheme.panelBorder }}
                />
                <input
                  type="range"
                  min="0"
                  max="30"
                  step="1"
                  value={settings.padding}
                  onChange={(e) => setSettings((s) => ({ ...s, padding: Number(e.target.value) }))}
                  className="w-full h-1 rounded-lg appearance-none cursor-pointer"
                  style={{ accentColor: currentTheme.accent, backgroundColor: currentTheme.panelBorder }}
                />
              </div>
            </div>

            {/* 3. Text size & Glow */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[9px] uppercase tracking-widest" style={{ color: currentTheme.muted }}>
                <span>Texto ({settings.textSize}pt)</span>
                <span>Glow ({settings.glow}px)</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="range"
                  min="8"
                  max="22"
                  step="1"
                  value={settings.textSize}
                  onChange={(e) => setSettings((s) => ({ ...s, textSize: Number(e.target.value) }))}
                  className="w-full h-1 rounded-lg appearance-none cursor-pointer"
                  style={{ accentColor: currentTheme.accent, backgroundColor: currentTheme.panelBorder }}
                />
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={settings.glow}
                  onChange={(e) => setSettings((s) => ({ ...s, glow: Number(e.target.value) }))}
                  className="w-full h-1 rounded-lg appearance-none cursor-pointer"
                  style={{ accentColor: currentTheme.accent, backgroundColor: currentTheme.panelBorder }}
                />
              </div>
            </div>

            {/* 4. Hemisphere & Eclipses */}
            <div className="flex flex-col gap-1">
              <span className="text-[9px] uppercase tracking-widest" style={{ color: currentTheme.muted }}>
                Hemisferio & Eclipses
              </span>
              <div className="flex gap-1.5">
                <select
                  value={settings.hemisphere}
                  onChange={(e) => setSettings((s) => ({ ...s, hemisphere: e.target.value as 'Norte' | 'Sur' }))}
                  className="bg-black/40 border text-[11px] tracking-wider uppercase p-1.5 rounded-lg outline-none cursor-pointer flex-1 min-h-[36px]"
                  style={{ borderColor: currentTheme.panelBorder, color: currentTheme.text }}
                >
                  <option value="Norte" className="bg-black text-white">Norte</option>
                  <option value="Sur" className="bg-black text-white">Sur</option>
                </select>
                <button
                  onClick={() => setSettings((s) => ({ ...s, showEclipses: !s.showEclipses }))}
                  className="px-2.5 py-1.5 border text-[10px] uppercase rounded-lg transition-all cursor-pointer min-h-[36px]"
                  style={{
                    backgroundColor: settings.showEclipses ? `${currentTheme.accent}33` : 'transparent',
                    borderColor: settings.showEclipses ? currentTheme.accent : currentTheme.panelBorder,
                    color: currentTheme.text,
                  }}
                  title="Activar Anotaciones de Eclipses"
                >
                  Eclipses
                </button>
              </div>
            </div>

            {/* 5. Zoom Global */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[9px] uppercase tracking-widest" style={{ color: currentTheme.muted }}>
                <span>Zoom Global</span>
                <span style={{ color: currentTheme.accent }}>{settings.zoom.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.6"
                max="1.6"
                step="0.1"
                value={settings.zoom}
                onChange={(e) => setSettings((s) => ({ ...s, zoom: Number(e.target.value) }))}
                className="w-full h-1 rounded-lg appearance-none cursor-pointer"
                style={{ accentColor: currentTheme.accent, backgroundColor: currentTheme.panelBorder }}
              />
            </div>

            {/* 6. Toggles */}
            <div
              className="flex items-center justify-around gap-2 bg-black/30 border p-2 rounded-xl"
              style={{ borderColor: currentTheme.panelBorder }}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] uppercase tracking-widest" style={{ color: currentTheme.muted }}>
                  Etiquetas
                </span>
                <button
                  onClick={() => setSettings((s) => ({ ...s, showLabels: !s.showLabels }))}
                  className="w-8 h-4 rounded-full relative transition-colors cursor-pointer"
                  style={{
                    backgroundColor: settings.showLabels ? currentTheme.accent : 'rgba(255,255,255,0.2)',
                  }}
                >
                  <div
                    className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white transition-all"
                    style={{ left: settings.showLabels ? '17px' : '2px' }}
                  />
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] uppercase tracking-widest" style={{ color: currentTheme.muted }}>
                  Stardust
                </span>
                <button
                  onClick={() => setSettings((s) => ({ ...s, animated: !s.animated }))}
                  className="w-8 h-4 rounded-full relative transition-colors cursor-pointer"
                  style={{
                    backgroundColor: settings.animated ? currentTheme.accent : 'rgba(255,255,255,0.2)',
                  }}
                >
                  <div
                    className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white transition-all"
                    style={{ left: settings.animated ? '17px' : '2px' }}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main interactive content */}
      <main className="flex-1 relative w-full h-full overflow-auto z-10 min-h-[500px]">{renderContent()}</main>

      {/* Selected day floating card */}
      {selectedDayData && (
        <div
          className="fixed sm:absolute bottom-20 sm:bottom-4 left-1/2 -translate-x-1/2 backdrop-blur-2xl border px-5 py-3.5 rounded-2xl flex flex-col md:flex-row items-center gap-4 shadow-2xl z-30 animate-in fade-in slide-in-from-bottom-3 duration-200 max-w-[92vw]"
          style={{
            backgroundColor: `${currentTheme.panel}f5`,
            borderColor: currentTheme.panelBorder,
          }}
        >
          <div className="flex flex-col text-center md:text-left">
            <span className="text-[9px] tracking-widest uppercase" style={{ color: currentTheme.muted }}>
              Fecha Seleccionada
            </span>
            <span className="text-xs font-bold tracking-wider uppercase mt-0.5" style={{ color: currentTheme.text }}>
              {selectedDayData.date.toLocaleDateString('es-ES', {
                weekday: 'short',
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })}
            </span>
          </div>

          <div className="hidden md:block w-[1px] h-8" style={{ backgroundColor: currentTheme.panelBorder }} />

          <div className="flex gap-3.5 items-center">
            <MoonPhaseIcon
              date={selectedDayData.date}
              phase={selectedDayData.phase}
              illumination={selectedDayData.illumination}
              size={32}
              showDate={false}
              hemisphere={settings.hemisphere}
              glow={settings.glow}
              theme={currentTheme}
            />
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[11px]">
              <div>
                <span style={{ color: currentTheme.muted }}>Iluminación: </span>
                <strong style={{ color: currentTheme.accent }}>
                  {Math.round(selectedDayData.illumination * 100)}%
                </strong>
              </div>
              <div>
                <span style={{ color: currentTheme.muted }}>Edad Lunar: </span>
                <strong style={{ color: currentTheme.text }}>{selectedDayData.moonAge.toFixed(1)}d</strong>
              </div>
              <div>
                <span style={{ color: currentTheme.muted }}>Distancia: </span>
                <strong style={{ color: currentTheme.text }}>{selectedDayData.distance.toLocaleString()} km</strong>
              </div>
              <div>
                <span style={{ color: currentTheme.muted }}>Salida/Puesta: </span>
                <strong style={{ color: currentTheme.text }}>
                  {selectedDayData.moonrise} / {selectedDayData.moonset}
                </strong>
              </div>
            </div>
          </div>

          {selectedDayData.isEclipse && (
            <div className="bg-amber-500/20 border border-amber-500 text-amber-300 text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider font-bold">
              ¡Efecto Eclipse Activo!
            </div>
          )}

          <button
            onClick={() => setSelectedDateId(null)}
            className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm hover:scale-110 transition-transform shadow-lg cursor-pointer"
            style={{ backgroundColor: currentTheme.accent, color: currentTheme.bg }}
          >
            &times;
          </button>
        </div>
      )}

      {/* Export Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        data={yearData}
        settings={settings}
        theme={currentTheme}
        layoutName={layout}
      />
    </div>
  );
};

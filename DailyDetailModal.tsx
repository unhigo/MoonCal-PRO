import React, { useState, useEffect } from 'react';
import { DayNote, LunarDayInfo, UserSettings } from '../types';
import { DynamicMoon } from '../utils/lunarIcons';
import { BsSolidIcon } from './BootstrapIcons';
import { auth, saveLunarNoteToFirestore } from '../lib/firebase';

interface DailyDetailModalProps {
  dayInfo: LunarDayInfo | null;
  onClose: () => void;
  onSelectDate: (date: Date) => void;
  onOpenGeneratorWithDate: (date: Date) => void;
  settings: UserSettings;
}

export const DailyDetailModal: React.FC<DailyDetailModalProps> = ({
  dayInfo,
  onClose,
  onSelectDate,
  onOpenGeneratorWithDate,
  settings,
}) => {
  if (!dayInfo) return null;

  // Local storage for notes & checklists
  const storageKey = `lunacal_note_${dayInfo.dateString}`;
  const [noteText, setNoteText] = useState('');
  const [checklist, setChecklist] = useState<{ id: string; text: string; done: boolean }[]>([]);
  const [newCheckItem, setNewCheckItem] = useState('');
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed: DayNote = JSON.parse(saved);
        setNoteText(parsed.notes || '');
        setChecklist(parsed.checklist || []);
      } else {
        setNoteText('');
        setChecklist([]);
      }
    } catch {
      setNoteText('');
      setChecklist([]);
    }
  }, [dayInfo.dateString, storageKey]);

  const saveToStorage = (updatedNotes: string, updatedChecklist: { id: string; text: string; done: boolean }[]) => {
    try {
      const payload: DayNote = {
        id: dayInfo.dateString,
        dateString: dayInfo.dateString,
        title: `${dayInfo.phaseName} - ${dayInfo.dateString}`,
        notes: updatedNotes,
        checklist: updatedChecklist,
        updatedAt: Date.now(),
      };
      localStorage.setItem(storageKey, JSON.stringify(payload));

      if (auth.currentUser) {
        saveLunarNoteToFirestore({
          dateString: dayInfo.dateString,
          noteText: updatedNotes,
          checklist: updatedChecklist,
          phaseIndex: dayInfo.phaseIndex,
          illuminationPercent: dayInfo.illuminationPercent,
        }).catch((err) => console.warn('Firestore note sync warning:', err));
      }
    } catch (e) {
      console.warn('Failed to save to localStorage', e);
    }
  };

  const handleNotesChange = (text: string) => {
    setNoteText(text);
    saveToStorage(text, checklist);
  };

  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCheckItem.trim()) return;
    const updated = [...checklist, { id: Date.now().toString(), text: newCheckItem.trim(), done: false }];
    setChecklist(updated);
    setNewCheckItem('');
    saveToStorage(noteText, updated);
  };

  const handleToggleCheck = (id: string) => {
    const updated = checklist.map((item) => (item.id === id ? { ...item, done: !item.done } : item));
    setChecklist(updated);
    saveToStorage(noteText, updated);
  };

  const handleDeleteCheck = (id: string) => {
    const updated = checklist.filter((item) => item.id !== id);
    setChecklist(updated);
    saveToStorage(noteText, updated);
  };

  const handleNavigateDay = (delta: number) => {
    const next = new Date(dayInfo.date);
    next.setDate(next.getDate() + delta);
    onSelectDate(next);
  };

  // Generate .ics download or Google Calendar Link
  const handleAddToCalendar = () => {
    const title = encodeURIComponent(`Fase Lunar: ${dayInfo.phaseName} (${dayInfo.illuminationPercent}%)`);
    const details = encodeURIComponent(
      `Evento Lunar LunaCal:\nFase: ${dayInfo.phaseName}\nIluminación: ${dayInfo.illuminationPercent}%\nEdad Lunar: ${dayInfo.moonAgeDays} días\nSigno: ${dayInfo.zodiacSign}\nNombre Tradicional: ${dayInfo.traditionalName}`
    );
    const startIso = dayInfo.dateString.replace(/-/g, '');
    const gCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startIso}/${startIso}&details=${details}`;
    window.open(gCalUrl, '_blank');
  };

  // Fetch AI astrological interpretation
  const fetchAiInsight = async () => {
    setIsLoadingAi(true);
    try {
      const res = await fetch('/api/lunar-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptType: 'daily_insight',
          phaseName: dayInfo.phaseName,
          zodiacSign: dayInfo.zodiacSign,
          language: settings.preferredLanguage || 'es',
        }),
      });
      const data = await res.json();
      if (data.text) {
        setAiInsight(data.text);
      }
    } catch {
      setAiInsight('Momento ideal para la contemplación, alinear intenciones y observar la claridad de la mente.');
    } finally {
      setIsLoadingAi(false);
    }
  };

  const formattedDate = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(dayInfo.date);

  return (
    <div
      id="daily-detail-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2 sm:p-6 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="daily-detail-modal-card"
        className="relative w-full max-w-3xl max-h-[94vh] overflow-y-auto rounded-2xl border border-[#1a1a1a] bg-[#0c0c0c] p-4 sm:p-8 shadow-2xl text-white my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          id="btn-close-detail-modal"
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-5 sm:right-5 flex h-10 w-10 items-center justify-center rounded-xl bg-[#141414] border border-[#222222] text-[#a0a0a0] hover:text-white hover:border-[#383838] active:scale-95 transition z-10"
        >
          <BsSolidIcon name="bi-x-lg" size={15} color="#ffffff" />
        </button>

        {/* Date Navigator Header */}
        <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-4 sm:pb-5 mb-4 sm:mb-6 pr-10 sm:pr-12">
          <div className="flex items-center space-x-2 sm:space-x-3">
            <button
              id="btn-prev-day"
              onClick={() => handleNavigateDay(-1)}
              className="flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[#222222] bg-[#111111] text-white hover:border-[#383838] active:scale-95 transition flex-shrink-0"
              title="Día anterior"
            >
              <BsSolidIcon name="bi-chevron-left" size={14} color="#ffffff" />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs uppercase font-mono text-[#a0a0a0] font-semibold tracking-wider truncate">
                {dayInfo.traditionalName}
              </p>
              <h2 className="text-base sm:text-2xl font-bold tracking-tight capitalize text-white font-['Montserrat',_'Geist',_sans-serif] truncate">
                {formattedDate}
              </h2>
            </div>
            <button
              id="btn-next-day"
              onClick={() => handleNavigateDay(1)}
              className="flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[#222222] bg-[#111111] text-white hover:border-[#383838] active:scale-95 transition flex-shrink-0"
              title="Día siguiente"
            >
              <BsSolidIcon name="bi-chevron-right" size={14} color="#ffffff" />
            </button>
          </div>

          {/* Celestial Event Tag */}
          {dayInfo.isSpecialEvent && (
            <div className="hidden sm:flex items-center space-x-1.5 rounded-full bg-[#161616] border border-[#ff0033]/60 px-3 py-1 text-xs font-semibold text-white flex-shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff0033] animate-pulse" />
              <span>{dayInfo.eventType === 'supermoon' ? 'Superluna' : 'Microluna'}</span>
            </div>
          )}
        </div>

        {/* Core Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-start">
          {/* Left Column: Realistic Moon Sphere & Phase info */}
          <div className="md:col-span-5 flex flex-col items-center justify-center rounded-xl bg-[#080808] p-4 sm:p-6 border border-[#1a1a1a] relative overflow-hidden">
            <div className="relative py-2 sm:py-3">
              <DynamicMoon
                illumination={dayInfo.illumination}
                phaseAngleRad={dayInfo.phaseAngleRad}
                phaseKey={dayInfo.phaseKey}
                hemisphere={settings.hemisphere}
                size={120}
                litColor="#ffffff"
                darkColor="#121212"
                glowColor="rgba(255, 255, 255, 0.4)"
                glow={true}
                showCraterTexture={true}
              />
            </div>

            <div className="mt-2 sm:mt-3 text-center">
              <span className="inline-block rounded-md bg-[#141414] border border-[#222222] px-2.5 py-0.5 text-[11px] sm:text-xs font-medium text-white mb-1">
                Fase {dayInfo.phaseIndex + 1} de 8
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-white font-['Montserrat',_'Geist',_sans-serif]">{dayInfo.phaseName}</h3>
              <p className="text-[11px] sm:text-xs text-[#a0a0a0] font-mono mt-0.5">
                {dayInfo.illuminationPercent}% iluminada • {settings.hemisphere === 'north' ? 'Hemisferio Norte' : 'Hemisferio Sur'}
              </p>
            </div>

            {/* Illumination Progress Bar */}
            <div className="w-full mt-3 sm:mt-4 bg-[#141414] border border-[#222222] rounded-full h-2 overflow-hidden">
              <div
                className="bg-white h-full rounded-full transition-all duration-500 shadow-[0_0_6px_#ffffff]"
                style={{ width: `${dayInfo.illuminationPercent}%` }}
              />
            </div>

            {/* Quick Actions */}
            <div className="mt-4 sm:mt-5 flex w-full flex-col space-y-2">
              <button
                id="btn-add-to-google-cal"
                onClick={handleAddToCalendar}
                className="flex w-full items-center justify-center space-x-2 rounded-xl bg-[#141414] border border-[#222222] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#1c1c1c] hover:border-[#383838] active:scale-95 transition min-h-[44px]"
              >
                <BsSolidIcon name="bi-calendar2-plus-fill" size={14} color="#ffffff" />
                <span>Agregar a Google Calendar</span>
              </button>

              <button
                id="btn-open-in-generator"
                onClick={() => onOpenGeneratorWithDate(dayInfo.date)}
                className="flex w-full items-center justify-center space-x-2 rounded-xl bg-[#181818] border border-[#2a2a2a] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#202020] hover:border-[#ff0033]/60 active:scale-95 transition min-h-[44px]"
              >
                <BsSolidIcon name="bi-stars" size={14} color="#ffffff" />
                <span>Crear Póster de esta Fecha</span>
              </button>
            </div>
          </div>

          {/* Right Column: Astronomical Data & Notes */}
          <div className="md:col-span-7 space-y-3 sm:space-y-4">
            {/* Ephemeris Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
              <div className="rounded-xl bg-[#0e0e0e] p-2.5 sm:p-3 border border-[#1a1a1a]">
                <span className="text-[10px] uppercase font-mono text-[#888888]">Edad Lunar</span>
                <p className="text-sm sm:text-base font-bold text-white font-mono mt-0.5">{dayInfo.moonAgeDays} <span className="text-xs font-normal text-[#888888]">días</span></p>
                <span className="text-[10px] text-[#777777]">Ciclo 29.53d</span>
              </div>

              <div className="rounded-xl bg-[#0e0e0e] p-2.5 sm:p-3 border border-[#1a1a1a]">
                <span className="text-[10px] uppercase font-mono text-[#888888]">Distancia</span>
                <p className="text-sm sm:text-base font-bold text-white font-mono mt-0.5">{dayInfo.distanceKm.toLocaleString()} <span className="text-xs font-normal text-[#888888]">km</span></p>
                <span className="text-[10px] text-[#a0a0a0] truncate block">{dayInfo.distanceKm < 370000 ? 'Perigeo' : 'Órbita normal'}</span>
              </div>

              <div className="rounded-xl bg-[#0e0e0e] p-2.5 sm:p-3 border border-[#1a1a1a] col-span-2 sm:col-span-1">
                <span className="text-[10px] uppercase font-mono text-[#888888]">Signo Lunar</span>
                <p className="text-sm sm:text-base font-bold text-white font-['Montserrat',_'Geist',_sans-serif] mt-0.5 flex items-center space-x-1">
                  <span>{dayInfo.zodiacSignSymbol}</span>
                  <span className="truncate">{dayInfo.zodiacSign}</span>
                </p>
                <span className="text-[10px] text-[#777777]">Tránsito celeste</span>
              </div>
            </div>

            {/* AI Astrological & Astronomical Insight */}
            <div className="rounded-xl border border-[#1e1e1e] bg-[#0d0d0d] p-3 sm:p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <BsSolidIcon name="bi-stars" size={13} color="#ffffff" />
                  <span className="text-xs font-semibold text-white">Interpretación Cósmica & Energía</span>
                </div>
                {!aiInsight && (
                  <button
                    id="btn-ask-gemini-daily"
                    onClick={fetchAiInsight}
                    disabled={isLoadingAi}
                    className="text-[11px] font-medium text-white hover:text-[#a0a0a0] underline disabled:opacity-50 min-h-[30px]"
                  >
                    {isLoadingAi ? 'Consultando IA...' : 'Generar con IA'}
                  </button>
                )}
              </div>
              <p className="text-xs text-[#a0a0a0] leading-relaxed italic">
                {aiInsight || 'La energía de esta fase lunar invita a sincronizarse con el ciclo cósmico, cultivar la claridad interior y manifestar nuevos comienzos conscientes.'}
              </p>
            </div>

            {/* Notes & Personal Intentions */}
            <div className="rounded-xl border border-[#1a1a1a] bg-[#0a0a0a] p-3 sm:p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white flex items-center space-x-2">
                  <BsSolidIcon name="bi-check2-square" size={13} color="#ffffff" />
                  <span>Notas & Checklist Lunar</span>
                </span>
                <span className="text-[10px] font-mono text-[#777777]">Auto-guardado</span>
              </div>

              {/* Note textarea */}
              <textarea
                id="input-day-note-text"
                rows={2}
                value={noteText}
                onChange={(e) => handleNotesChange(e.target.value)}
                placeholder="Escribe tus intenciones o reflexiones del día..."
                className="w-full rounded-xl border border-[#1f1f1f] bg-[#0e0e0e] p-2.5 sm:p-3 text-xs text-white placeholder-[#555555] focus:border-[#ff0033] focus:outline-none resize-none"
              />

              {/* Checklist */}
              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                {checklist.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg bg-[#121212] px-2.5 py-2 border border-[#1e1e1e]"
                  >
                    <label className="flex items-center space-x-2.5 cursor-pointer flex-1 min-w-0 min-h-[28px]">
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => handleToggleCheck(item.id)}
                        className="h-4 w-4 rounded border-[#333333] bg-[#0c0c0c] text-[#ff0033] focus:ring-0 cursor-pointer"
                      />
                      <span className={`text-xs truncate ${item.done ? 'line-through text-[#666666]' : 'text-white'}`}>
                        {item.text}
                      </span>
                    </label>
                    <button
                      onClick={() => handleDeleteCheck(item.id)}
                      className="text-[#666666] hover:text-[#ff0033] p-1.5 transition min-h-[32px] min-w-[32px] flex items-center justify-center"
                    >
                      <BsSolidIcon name="bi-trash-fill" size={13} color="#ffffff" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add check item form */}
              <form onSubmit={handleAddChecklist} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={newCheckItem}
                  onChange={(e) => setNewCheckItem(e.target.value)}
                  placeholder="Agregar tarea (ej. Meditación, Cargar cristales...)"
                  className="flex-1 rounded-xl border border-[#1f1f1f] bg-[#0e0e0e] px-3 py-2 text-xs text-white placeholder-[#555555] focus:border-[#ff0033] focus:outline-none min-h-[40px]"
                />
                <button
                  type="submit"
                  className="flex h-10 items-center space-x-1.5 rounded-xl bg-[#181818] border border-[#262626] px-3 text-xs font-medium text-white hover:bg-[#222222] active:scale-95 transition flex-shrink-0"
                >
                  <BsSolidIcon name="bi-plus-lg" size={13} color="#ffffff" />
                  <span>Añadir</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


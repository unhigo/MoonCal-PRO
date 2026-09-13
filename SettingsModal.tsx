import React, { useState } from 'react';
import { UserSettings } from '../types';
import { BsSolidIcon } from './BootstrapIcons';
import { useAuth } from '../contexts/AuthContext';

interface SettingsModalProps {
  settings: UserSettings;
  setSettings: React.Dispatch<React.SetStateAction<UserSettings>>;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  setSettings,
}) => {
  const { user, login, logout, savedCalendars, saveSettings } = useAuth();
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleUpdate = (partial: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      try {
        localStorage.setItem('lunacal_user_settings', JSON.stringify(next));
      } catch (e) {
        console.warn(e);
      }

      if (user) {
        saveSettings({
          hemisphere: next.hemisphere,
          timeZone: next.timeZone,
          locationName: next.locationName,
          isDarkMode: next.isDarkMode,
          notifyFullMoon: next.notifyFullMoon,
          notifyNewMoon: next.notifyNewMoon,
          notifyEclipses: next.notifyEclipses,
          preferredLanguage: next.preferredLanguage || 'es',
        }).catch((err) => console.warn('Failed saving settings to Firestore:', err));
      }

      return next;
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  // Generate 2026 iCalendar file with major full and new moons
  const handleDownloadAlertsIcs = () => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//LunaCal//Lunar Calendar Events 2026//ES
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:Fases Lunares y Plenilunios 2026
BEGIN:VEVENT
SUMMARY:🌕 Luna Llena (Luna de Lobo)
DTSTART:20260103T180000Z
DTEND:20260103T200000Z
DESCRIPTION:Plenilunio de Enero - Luna de Lobo
END:VEVENT
BEGIN:VEVENT
SUMMARY:🌑 Luna Nueva de Enero
DTSTART:20260118T120000Z
DTEND:20260118T140000Z
DESCRIPTION:Novilunio - Inicio de ciclo lunar
END:VEVENT
BEGIN:VEVENT
SUMMARY:🌕 Luna Llena (Luna de Nieve)
DTSTART:20260202T190000Z
DTEND:20260202T210000Z
DESCRIPTION:Plenilunio de Febrero - Luna de Nieve
END:VEVENT
BEGIN:VEVENT
SUMMARY:✨ Superluna Llena
DTSTART:20260828T160000Z
DTEND:20260828T180000Z
DESCRIPTION:Superluna en perigeo - Mayor brillo y tamaño aparente
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Eventos_Lunares_2026_LunaCal.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-[#a0a0a0] font-mono text-xs uppercase font-semibold">
            <BsSolidIcon name="bi-sliders" size={13} color="#ffffff" />
            <span>Preferencias & Calibración Astronómica</span>
          </div>
          <div className="flex items-center space-x-2 mt-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-['Montserrat',_'Geist',_sans-serif]">
              Configuración
            </h2>
            <span className="h-2 w-2 rounded-full bg-[#ff0033]" />
          </div>
          <p className="text-xs text-[#a0a0a0] mt-0.5">
            Personaliza el hemisferio, zona horaria y alertas celestiales para una experiencia astronómica exacta.
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center space-x-1.5 rounded-lg bg-[#181818] border border-[#2e2e2e] px-3 py-1.5 text-xs font-semibold text-white">
            <BsSolidIcon name="bi-check-lg" size={14} color="#ffffff" />
            <span>Guardado automáticamente</span>
          </div>
        )}
      </div>

      {/* Cloud Account & Firebase Sync Banner */}
      <div className="rounded-xl border border-white/10 bg-[#0e0e14] p-4 sm:p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <BsSolidIcon name="bi-cloud-check-fill" size={20} color="#34d399" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                Sincronización en la Nube
              </span>
              <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 text-[9px] font-mono border border-emerald-500/30">
                Firestore europe-west2
              </span>
            </div>
            {user ? (
              <p className="text-xs text-white/70 mt-0.5">
                Conectado como <strong className="text-white">{user.displayName || user.email}</strong> • {savedCalendars.length} calendarios guardados
              </p>
            ) : (
              <p className="text-xs text-white/50 mt-0.5">
                Inicia sesión con Google para sincronizar tus ajustes, notas y diseños en Firebase.
              </p>
            )}
          </div>
        </div>

        <div>
          {user ? (
            <button
              onClick={() => logout()}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-red-950/40 hover:text-red-300 border border-white/10 text-xs font-semibold text-white transition cursor-pointer"
            >
              Cerrar Sesión
            </button>
          ) : (
            <button
              onClick={() => login()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-black font-bold text-xs hover:bg-neutral-200 transition cursor-pointer active:scale-95 shadow-md"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.26 21.36 7.34 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.17 0 9.97 0 12s.46 3.83 1.26 5.42l4.02-3.15z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
              </svg>
              <span>Acceder con Google</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Section 1: Hemisphere & Location */}
        <div className="rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-5 space-y-4 shadow-xl">
          <div className="flex items-center space-x-2 border-b border-[#181818] pb-3">
            <BsSolidIcon name="bi-globe2" size={13} color="#ffffff" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Hemisferio & Coordenadas
            </h3>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#a0a0a0] mb-1.5 font-mono">
              Hemisferio de Observación:
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => handleUpdate({ hemisphere: 'north' })}
                className={`rounded-lg border p-3 text-left transition ${
                  settings.hemisphere === 'north'
                    ? 'border-[#ff0033] bg-[#140808] text-white ring-1 ring-[#ff0033]/60'
                    : 'border-[#1e1e1e] bg-[#121212] text-[#888888] hover:text-white'
                }`}
              >
                <span className="block text-xs font-bold text-white">Hemisferio Norte</span>
                <span className="block text-[10px] text-[#777777] mt-0.5">
                  Luna creciente por la derecha (D)
                </span>
              </button>

              <button
                onClick={() => handleUpdate({ hemisphere: 'south' })}
                className={`rounded-lg border p-3 text-left transition ${
                  settings.hemisphere === 'south'
                    ? 'border-[#ff0033] bg-[#140808] text-white ring-1 ring-[#ff0033]/60'
                    : 'border-[#1e1e1e] bg-[#121212] text-[#888888] hover:text-white'
                }`}
              >
                <span className="block text-xs font-bold text-white">Hemisferio Sur</span>
                <span className="block text-[10px] text-[#777777] mt-0.5">
                  Luna creciente por la izquierda (C)
                </span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#a0a0a0] mb-1 font-mono">
              Ubicación / Ciudad:
            </label>
            <input
              type="text"
              value={settings.locationName}
              onChange={(e) => handleUpdate({ locationName: e.target.value })}
              placeholder="Ej. Madrid, Ciudad de México, Buenos Aires, Bogotá"
              className="w-full rounded-xl border border-[#222222] bg-[#121212] px-3.5 py-2.5 text-xs text-white focus:border-[#ff0033] focus:outline-none min-h-[44px]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#a0a0a0] mb-1 font-mono">
              Zona Horaria:
            </label>
            <select
              value={settings.timeZone}
              onChange={(e) => handleUpdate({ timeZone: e.target.value })}
              className="w-full rounded-xl border border-[#222222] bg-[#121212] px-3.5 py-2.5 text-xs text-white focus:border-[#ff0033] focus:outline-none cursor-pointer min-h-[44px]"
            >
              <option value="UTC">UTC (Tiempo Universal Coordinado)</option>
              <option value="Europe/Madrid">Europe/Madrid (UTC+1/+2)</option>
              <option value="America/Mexico_City">America/Mexico_City (UTC-6)</option>
              <option value="America/Bogota">America/Bogota (UTC-5)</option>
              <option value="America/Argentina/Buenos_Aires">America/Buenos_Aires (UTC-3)</option>
              <option value="America/Santiago">America/Santiago (UTC-4/-3)</option>
              <option value="America/New_York">America/New_York (UTC-5/-4)</option>
            </select>
          </div>
        </div>

        {/* Section 2: Notifications & Calendar Reminders */}
        <div className="rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-4 sm:p-5 space-y-4 shadow-xl">
          <div className="flex items-center space-x-2 border-b border-[#181818] pb-3">
            <BsSolidIcon name="bi-bell-fill" size={13} color="#ffffff" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Notificaciones & Eventos
            </h3>
          </div>

          <div className="space-y-2.5">
            <label className="flex items-center justify-between rounded-xl bg-[#111111] p-3.5 border border-[#1e1e1e] cursor-pointer hover:bg-[#161616] transition min-h-[48px]">
              <div>
                <p className="text-xs font-semibold text-white">Alertas de Luna Llena 🌕</p>
                <p className="text-[10px] text-[#777777]">Recordatorio en días de plenilunio</p>
              </div>
              <input
                type="checkbox"
                checked={settings.notifyFullMoon}
                onChange={(e) => handleUpdate({ notifyFullMoon: e.target.checked })}
                className="rounded border-[#333333] bg-[#0c0c0c] text-[#ff0033] focus:ring-0 h-5 w-5 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl bg-[#111111] p-3.5 border border-[#1e1e1e] cursor-pointer hover:bg-[#161616] transition min-h-[48px]">
              <div>
                <p className="text-xs font-semibold text-white">Alertas de Luna Nueva 🌑</p>
                <p className="text-[10px] text-[#777777]">Recordatorio para siembras e intenciones</p>
              </div>
              <input
                type="checkbox"
                checked={settings.notifyNewMoon}
                onChange={(e) => handleUpdate({ notifyNewMoon: e.target.checked })}
                className="rounded border-[#333333] bg-[#0c0c0c] text-[#ff0033] focus:ring-0 h-5 w-5 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl bg-[#111111] p-3.5 border border-[#1e1e1e] cursor-pointer hover:bg-[#161616] transition min-h-[48px]">
              <div>
                <p className="text-xs font-semibold text-white">Superlunas y Eclipses ✨</p>
                <p className="text-[10px] text-[#777777]">Eventos astronómicos excepcionales</p>
              </div>
              <input
                type="checkbox"
                checked={settings.notifyEclipses}
                onChange={(e) => handleUpdate({ notifyEclipses: e.target.checked })}
                className="rounded border-[#333333] bg-[#0c0c0c] text-[#ff0033] focus:ring-0 h-5 w-5 cursor-pointer"
              />
            </label>
          </div>

          {/* Calendar Sync Download Button */}
          <div className="pt-2">
            <button
              onClick={handleDownloadAlertsIcs}
              className="w-full flex items-center justify-center space-x-2 rounded-xl bg-[#141414] border border-[#262626] p-3.5 text-xs font-bold text-white hover:bg-[#1c1c1c] active:scale-95 transition min-h-[48px]"
            >
              <BsSolidIcon name="bi-download" size={14} color="#ffffff" />
              <span>Descargar Calendario .ICS para Google/Apple Calendar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


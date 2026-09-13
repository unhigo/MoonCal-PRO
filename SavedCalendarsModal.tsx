import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FirestoreSavedCalendar } from '../lib/firebase';
import { BsSolidIcon } from './BootstrapIcons';

interface SavedCalendarsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadCalendar: (cal: FirestoreSavedCalendar) => void;
}

export const SavedCalendarsModal: React.FC<SavedCalendarsModalProps> = ({
  isOpen,
  onClose,
  onLoadCalendar,
}) => {
  const { user, savedCalendars, deleteCalendar, login } = useAuth();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200 font-sans">
      <div className="relative w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0b0b12] p-6 shadow-2xl space-y-5 text-white max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#ff0033]/10 border border-[#ff0033]/30 flex items-center justify-center">
              <BsSolidIcon name="bi-cloud-check-fill" size={18} color="#ff0033" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-['Montserrat',_sans-serif]">
                Mis Diseños en la Nube
              </h3>
              <p className="text-xs text-white/50 font-mono">
                Sincronizados en tiempo real con Firebase Firestore
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-white/10 p-2 text-white/60 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <BsSolidIcon name="bi-x-lg" size={14} color="currentColor" />
          </button>
        </div>

        {/* Content */}
        {!user ? (
          <div className="py-12 text-center space-y-4 my-auto">
            <div className="text-4xl">🌕</div>
            <div className="text-sm font-semibold text-white">Inicia sesión para sincronizar tus proyectos</div>
            <p className="text-xs text-white/50 max-w-sm mx-auto">
              Guarda tus calendarios personalizados, estilos y preferencias en tu cuenta de Firebase para acceder desde cualquier dispositivo.
            </p>
            <button
              onClick={() => login()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black font-bold text-xs hover:bg-neutral-200 transition cursor-pointer active:scale-95"
            >
              <span>Acceder con Google</span>
            </button>
          </div>
        ) : savedCalendars.length === 0 ? (
          <div className="py-12 text-center space-y-3 my-auto">
            <div className="text-3xl opacity-40">📂</div>
            <div className="text-sm font-semibold text-white/80">No tienes calendarios guardados aún</div>
            <p className="text-xs text-white/40 max-w-xs mx-auto">
              Personaliza tu calendario en el Generador o en el Editor y haz clic en &ldquo;Guardar en Firebase&rdquo;.
            </p>
          </div>
        ) : (
          <div className="overflow-y-auto space-y-3 flex-1 pr-1 custom-scrollbar">
            {savedCalendars.map((cal) => (
              <div
                key={cal.id}
                className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/20 transition gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{cal.title}</span>
                    <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono text-white/70">
                      {cal.year}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#ff0033]/20 border border-[#ff0033]/30 text-[10px] font-mono text-[#ff4d6d]">
                      {cal.layoutId || cal.styleId}
                    </span>
                  </div>
                  <div className="text-[11px] text-white/50 font-mono flex items-center gap-3">
                    <span>Actualizado: {new Date(cal.updatedAt).toLocaleDateString('es-ES')}</span>
                    {cal.month && <span>Mes: {cal.month}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      onLoadCalendar(cal);
                      onClose();
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-white text-black text-xs font-bold hover:bg-neutral-200 transition cursor-pointer flex items-center gap-1.5"
                  >
                    <BsSolidIcon name="bi-arrow-repeat" size={12} color="#000000" />
                    <span>Cargar</span>
                  </button>
                  <button
                    onClick={() => deleteCalendar(cal.id)}
                    className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-950/30 transition cursor-pointer"
                    title="Eliminar de Firestore"
                  >
                    <BsSolidIcon name="bi-trash3-fill" size={13} color="currentColor" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs font-mono text-white/40 shrink-0">
          <span>Base de datos: europe-west2</span>
          <span>{savedCalendars.length} proyectos guardados</span>
        </div>
      </div>
    </div>
  );
};

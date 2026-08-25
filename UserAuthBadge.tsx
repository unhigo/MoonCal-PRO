import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { BsSolidIcon } from './BootstrapIcons';

interface UserAuthBadgeProps {
  onOpenSavedDesigns?: () => void;
}

export const UserAuthBadge: React.FC<UserAuthBadgeProps> = ({ onOpenSavedDesigns }) => {
  const { user, loading, login, logout, savedCalendars } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignIn = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      await login();
      setIsOpen(false);
    } catch (err: any) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setAuthError(err.message || 'Error al iniciar sesión con Google');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      setIsOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-9 sm:h-10 items-center space-x-1.5 px-3 rounded-lg sm:rounded-xl bg-[#0e0e0e] border border-white/10 text-white/50 text-xs animate-pulse">
        <span className="h-2 w-2 rounded-full bg-white/20" />
        <span className="hidden sm:inline font-mono text-[10px]">Cargando...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative" ref={dropdownRef}>
        <button
          id="btn-google-login"
          onClick={handleSignIn}
          disabled={isLoggingIn}
          className="group flex h-9 sm:h-10 items-center space-x-2 px-2.5 sm:px-3.5 rounded-lg sm:rounded-xl bg-[#0f0f13] hover:bg-[#181822] border border-white/15 hover:border-white/30 text-white transition-all duration-200 active:scale-95 cursor-pointer shadow-sm disabled:opacity-50"
          title="Iniciar sesión con Google para sincronizar tus calendarios en Firebase"
        >
          {isLoggingIn ? (
            <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.26 21.36 7.34 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.17 0 9.97 0 12s.46 3.83 1.26 5.42l4.02-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
          )}
          <span className="hidden sm:inline font-sans text-xs font-semibold">
            {isLoggingIn ? 'Conectando...' : 'Acceder'}
          </span>
        </button>

        {authError && (
          <div className="absolute right-0 top-full mt-2 w-64 p-2.5 rounded-xl bg-red-950/90 border border-red-500/40 text-[11px] text-red-200 shadow-2xl z-50">
            {authError}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        id="btn-user-profile-menu"
        onClick={() => setIsOpen(!isOpen)}
        className="group flex h-9 sm:h-10 items-center space-x-2 pl-1.5 pr-2.5 sm:pr-3 rounded-lg sm:rounded-xl bg-[#0f0f14] hover:bg-[#181822] border border-white/15 hover:border-white/30 text-white transition-all duration-200 active:scale-95 cursor-pointer shadow-sm"
        title={user.displayName || user.email || 'Mi Cuenta'}
      >
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt={user.displayName || 'Avatar'}
            referrerPolicy="no-referrer"
            className="w-6 h-6 sm:w-7 sm:h-7 rounded-full object-cover border border-white/20"
          />
        ) : (
          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-tr from-[#ff0033] to-[#ff4d6d] flex items-center justify-center font-bold text-[11px] text-white">
            {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
          </div>
        )}

        <div className="hidden md:flex flex-col text-left">
          <span className="text-[11px] font-semibold text-white max-w-[90px] truncate leading-tight">
            {user.displayName?.split(' ')[0] || 'Astrónomo'}
          </span>
          <span className="text-[9px] font-mono text-emerald-400 flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Nube Activa
          </span>
        </div>

        <svg
          className={`w-3 h-3 text-white/60 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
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

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl border border-white/15 bg-[#09090f]/95 backdrop-blur-2xl p-4 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-white">
          {/* User Info Header */}
          <div className="flex items-center space-x-3 pb-3 border-b border-white/10">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt="Avatar"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full border border-white/20"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#ff0033] to-[#ff4d6d] flex items-center justify-center font-bold text-sm text-white">
                {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-white truncate">{user.displayName || 'Usuario LunaCal'}</div>
              <div className="text-[10px] font-mono text-white/50 truncate">{user.email}</div>
              <div className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-[9px] font-mono text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                Firestore Sincronizado
              </div>
            </div>
          </div>

          {/* Cloud Stats */}
          <div className="grid grid-cols-2 gap-2 my-3 p-2.5 rounded-xl bg-white/[0.03] border border-white/5 text-center">
            <div>
              <div className="text-[10px] font-mono text-white/50 uppercase">Calendarios</div>
              <div className="text-sm font-bold text-white font-mono">{savedCalendars.length}</div>
            </div>
            <div>
              <div className="text-[10px] font-mono text-white/50 uppercase">Base de Datos</div>
              <div className="text-[11px] font-bold text-emerald-400 font-mono">Firestore</div>
            </div>
          </div>

          {/* Action List */}
          <div className="space-y-1">
            {onOpenSavedDesigns && (
              <button
                onClick={() => {
                  setIsOpen(false);
                  onOpenSavedDesigns();
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <BsSolidIcon name="bi-folder2-open" size={13} color="#ffffff" />
                  <span>Mis Diseños Guardados</span>
                </div>
                <span className="text-[10px] font-mono text-white/40">{savedCalendars.length}</span>
              </button>
            )}

            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-red-400 hover:text-red-300 hover:bg-red-950/30 transition cursor-pointer"
            >
              <BsSolidIcon name="bi-box-arrow-right" size={13} color="#f87171" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

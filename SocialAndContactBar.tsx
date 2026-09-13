import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BsSolidIcon } from './BootstrapIcons';

interface SocialLink {
  name: string;
  url: string;
  iconName: string;
  colorHover: string;
  badge?: string;
}

const SOCIAL_LINKS: SocialLink[] = [
  {
    name: 'GitHub',
    url: 'https://github.com',
    iconName: 'bi-github',
    colorHover: 'hover:text-white hover:border-white/40',
  },
  {
    name: 'X (Twitter)',
    url: 'https://x.com',
    iconName: 'bi-twitter-x',
    colorHover: 'hover:text-sky-400 hover:border-sky-400/40',
  },
  {
    name: 'Instagram',
    url: 'https://instagram.com',
    iconName: 'bi-instagram',
    colorHover: 'hover:text-pink-400 hover:border-pink-400/40',
  },
  {
    name: 'Discord',
    url: 'https://discord.com',
    iconName: 'bi-discord',
    colorHover: 'hover:text-indigo-400 hover:border-indigo-400/40',
    badge: 'Comunidad',
  },
  {
    name: 'YouTube',
    url: 'https://youtube.com',
    iconName: 'bi-youtube',
    colorHover: 'hover:text-red-500 hover:border-red-500/40',
  },
  {
    name: 'LinkedIn',
    url: 'https://linkedin.com',
    iconName: 'bi-linkedin',
    colorHover: 'hover:text-blue-400 hover:border-blue-400/40',
  },
];

interface SocialAndContactBarProps {
  email?: string;
  compact?: boolean;
  className?: string;
}

export const SocialAndContactBar: React.FC<SocialAndContactBarProps> = ({
  email = 'contacto@lunacal.app',
  compact = false,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        // Fallback for non-secure or iframe contexts
        const textArea = document.createElement('textarea');
        textArea.value = email;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      }

      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch (err) {
      console.error('Failed to copy email:', err);
    }
  };

  return (
    <div className={`flex flex-col sm:flex-row items-center justify-between gap-4 ${className}`}>
      {/* Email Copy Pill */}
      <div className="relative flex items-center">
        <button
          onClick={handleCopyEmail}
          className={`group flex items-center space-x-2.5 rounded-full border px-4 py-2 text-xs font-mono transition-all duration-200 cursor-pointer active:scale-95 ${
            copied
              ? 'border-green-500/60 bg-green-950/40 text-green-300 shadow-[0_0_15px_rgba(34,197,94,0.2)]'
              : 'border-[#262626] bg-[#0d0d0d] hover:bg-[#161616] hover:border-[#383838] text-[#cccccc] hover:text-white'
          }`}
          title="Haz clic para copiar el correo electrónico"
          aria-label="Copiar correo electrónico al portapapeles"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/5 group-hover:bg-white/10 transition">
            {copied ? (
              <BsSolidIcon name="bi-check2" size={13} color="#22c55e" />
            ) : (
              <BsSolidIcon name="bi-envelope-fill" size={12} color="#ff0033" />
            )}
          </span>
          <span className="select-all font-medium tracking-wide">{email}</span>
          <span
            className={`flex items-center space-x-1 rounded-md px-1.5 py-0.5 text-[10px] font-sans font-semibold transition ${
              copied
                ? 'bg-green-500/20 text-green-300'
                : 'bg-white/5 text-[#888888] group-hover:text-white group-hover:bg-white/10'
            }`}
          >
            {copied ? '¡Copiado!' : 'Copiar'}
          </span>
        </button>

        {/* Animated Copied Floating Toast */}
        <AnimatePresence>
          {copied && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: -28, scale: 1 }}
              exit={{ opacity: 0, y: -38, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="absolute -top-2 left-1/2 -translate-x-1/2 pointer-events-none rounded-lg bg-green-600 text-white px-2.5 py-1 text-[11px] font-sans font-bold shadow-lg shadow-green-600/30 whitespace-nowrap z-50 flex items-center space-x-1"
            >
              <span>✨ ¡Copiado al portapapeles!</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Social Network Links */}
      <div className="flex items-center flex-wrap justify-center gap-1.5 sm:gap-2">
        {SOCIAL_LINKS.map((soc) => (
          <a
            key={soc.name}
            href={soc.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`group relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[#202020] bg-[#0c0c0c] text-[#909090] transition-all duration-200 hover:scale-105 active:scale-95 ${soc.colorHover}`}
            title={soc.name}
            aria-label={soc.name}
          >
            <BsSolidIcon name={soc.iconName} size={compact ? 13 : 15} color="currentColor" />
            {soc.badge && (
              <span className="absolute -top-1.5 -right-1.5 rounded-full bg-[#ff0033] px-1 text-[8px] font-bold text-white uppercase tracking-tighter">
                {soc.badge}
              </span>
            )}
          </a>
        ))}
      </div>
    </div>
  );
};

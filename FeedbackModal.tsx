import React, { useState } from 'react';
import { BsSolidIcon } from './BootstrapIcons';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultIntent?: string;
  source?: string;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  defaultIntent = '',
  source = 'user_button'
}) => {
  const [rating, setRating] = useState<number>(5);
  const [intent, setIntent] = useState<string>(defaultIntent || 'Planificar astrofotografía');
  const [notes, setNotes] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [allowInterview, setAllowInterview] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const intents = [
    'Planificar sesión de astrofotografía / cielo oscuro',
    'Observación astronómica con telescopio',
    'Crear calendario o póster para imprimir',
    'Material educativo para docencia / clase',
    'Curiosidad, bienestar y ciclos naturales',
    'Integración en blog / web / app',
    'Otro propósito'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intent,
          rating,
          email: email || undefined,
          allowInterview,
          notes: notes || undefined,
          source
        })
      });

      const data = await res.json();
      if (data.success) {
        // Save locally for activation tracking
        try {
          const stats = JSON.parse(localStorage.getItem('lunacal_activation_stats') || '{}');
          stats.feedbackGiven = true;
          stats.lastRating = rating;
          localStorage.setItem('lunacal_activation_stats', JSON.stringify(stats));
        } catch {
          // ignore
        }
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          onClose();
        }, 2200);
      } else {
        setError(data.error || 'No se pudo enviar el feedback.');
      }
    } catch (err: any) {
      setError('Error de conexión al enviar feedback.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in font-sans">
      <div className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-[#0c0c0c] p-6 shadow-2xl text-white">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#888888] hover:text-white transition p-1 cursor-pointer"
        >
          ✕
        </button>

        {success ? (
          <div className="py-8 text-center space-y-3 animate-fade-in">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-500/20 text-green-400 border border-green-500/40 text-2xl">
              ✓
            </div>
            <h3 className="text-xl font-bold text-white">¡Muchas gracias por tu feedback!</h3>
            <p className="text-xs text-[#a0a0a0] max-w-xs mx-auto">
              Tus comentarios ayudan directamente a perfeccionar la precisión astronómica y el diseño de LunaCal.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center space-x-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1a1a1a] border border-white/10 text-[#ff0033]">
                <BsSolidIcon name="bi-chat-square-quote-fill" size={14} color="#ff0033" />
              </span>
              <div>
                <h3 className="text-base font-bold text-white tracking-wide">Feedback & Experiencia LunaCal</h3>
                <p className="text-xs text-[#888888]">Ayúdanos a construir la mejor herramienta lunar</p>
              </div>
            </div>

            {/* Question 1: What were you trying to achieve? */}
            <div className="space-y-1.5 pt-1">
              <label className="text-xs font-semibold text-[#d4d4d4]">
                ¿Qué intentabas conseguir principalmente hoy?
              </label>
              <select
                value={intent}
                onChange={(e) => setIntent(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
              >
                {intents.map((it, idx) => (
                  <option key={idx} value={it} className="bg-[#161616] text-white">
                    {it}
                  </option>
                ))}
              </select>
            </div>

            {/* Question 2: Star rating (1 to 5) */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#d4d4d4]">
                ¿Cómo calificarías la utilidad de LunaCal? (1 a 5)
              </label>
              <div className="flex items-center space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border text-base transition cursor-pointer ${
                      rating >= star
                        ? 'border-yellow-500/60 bg-yellow-500/10 text-yellow-400 font-bold'
                        : 'border-white/10 bg-[#141414] text-[#666666] hover:text-white'
                    }`}
                  >
                    ★
                  </button>
                ))}
                <span className="text-xs font-mono text-[#a0a0a0] ml-2">
                  {rating === 5 ? '¡Excelente!' : rating >= 4 ? 'Muy útil' : rating >= 3 ? 'Aceptable' : 'Necesita mejoras'}
                </span>
              </div>
            </div>

            {/* Question 3: Optional notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#d4d4d4]">
                ¿Qué parte fue confusa o qué mejorarías? (Opcional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="Cuéntanos cualquier detalle que podamos pulir..."
                className="w-full rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs text-white placeholder-[#555555] focus:border-white focus:outline-none resize-none"
              />
            </div>

            {/* Question 4: Optional email & interview permission */}
            <div className="space-y-2 rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <div>
                <label className="text-[11px] font-semibold text-[#a0a0a0]">
                  Tu correo electrónico (Opcional si deseas soporte o pase Pro de agradecimiento):
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ejemplo@astronomia.com"
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#141414] px-2.5 py-1.5 text-xs text-white placeholder-[#555555] focus:border-white focus:outline-none"
                />
              </div>

              <label className="flex items-start space-x-2 text-[11px] text-[#888888] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={allowInterview}
                  onChange={(e) => setAllowInterview(e.target.checked)}
                  className="mt-0.5 rounded border-white/20 bg-[#161616] text-[#ff0033] focus:ring-0"
                />
                <span>
                  Acepto una breve charla/entrevista de 15 minutos para compartir mi experiencia (Incluye <strong className="text-white">Pase Pro Vitalicio gratuito</strong>).
                </span>
              </label>
            </div>

            {error && (
              <div className="text-xs text-red-400 bg-red-950/30 border border-red-500/20 p-2 rounded-lg">
                {error}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2 text-xs text-[#a0a0a0] hover:text-white hover:bg-white/5 transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-white px-5 py-2 text-xs font-bold text-black hover:bg-neutral-200 transition disabled:opacity-50 cursor-pointer shadow-lg"
              >
                {loading ? 'Enviando...' : 'Enviar Feedback'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

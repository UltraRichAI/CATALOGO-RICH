import React, { useState, useEffect } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { getGeneralWhatsAppUrl } from '../utils/whatsapp.ts';

const TOOLTIP_DISMISSED_KEY = 'og_rich_wa_tooltip_dismissed';

export const WhatsAppFloatingButton: React.FC = () => {
  const [showTooltip, setShowTooltip] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(TOOLTIP_DISMISSED_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const waUrl = getGeneralWhatsAppUrl();

  // Auto-hide the subtle tooltip after 6 seconds so it never obstructs mobile UI
  useEffect(() => {
    if (!showTooltip) return;
    const timer = window.setTimeout(() => {
      setShowTooltip(false);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [showTooltip]);

  const handleDismiss = () => {
    setShowTooltip(false);
    try {
      sessionStorage.setItem(TOOLTIP_DISMISSED_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div
      id="floating-whatsapp-container"
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex items-end gap-2.5 flex-col"
    >
      {showTooltip && (
        <div
          id="wa-floating-tooltip"
          className="relative bg-[#0f1019]/95 text-white text-xs px-3.5 py-2.5 rounded-2xl shadow-2xl border border-cyan-500/30 max-w-[215px] flex items-start justify-between gap-2 backdrop-blur-md animate-scale-in"
        >
          <div>
            <p className="font-bold text-cyan-300">¿Tienes dudas?</p>
            <p className="text-slate-300 text-[11px] leading-snug">
              Escríbenos a WhatsApp y activamos al instante
            </p>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            className="text-slate-400 hover:text-white transition-colors shrink-0 -mt-1 -mr-1 p-0.5 cursor-pointer"
            aria-label="Cerrar aviso"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <a
        id="btn-whatsapp-floating"
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-13 h-13 sm:w-14 sm:h-14 bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white rounded-full flex items-center justify-center shadow-[0_0_24px_rgba(16,185,129,0.45)] hover:shadow-[0_0_32px_rgba(34,211,238,0.6)] border border-emerald-300/40 transition-all duration-300 hover:scale-105 active:scale-95 group focus:outline-none focus:ring-4 focus:ring-cyan-500/30"
        aria-label="Contactar por WhatsApp"
      >
        <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7 fill-white group-hover:rotate-12 transition-transform duration-300" />
      </a>
    </div>
  );
};

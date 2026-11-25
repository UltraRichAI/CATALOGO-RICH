import React from 'react';
import { ShoppingBag, MessageCircle, ShieldCheck, Truck, Clock, Sparkles, Database, Lock } from 'lucide-react';
import { APP_CONFIG } from '../config/index.ts';
import { getGeneralWhatsAppUrl } from '../utils/whatsapp.ts';

interface FooterProps {
  navigate: (route: string) => void;
  isAdminLoggedIn?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ navigate, isAdminLoggedIn = false }) => {
  const waUrl = getGeneralWhatsAppUrl();

  return (
    <footer id="main-footer" className="bg-[#06060a] text-slate-400 pt-14 pb-10 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Value Propositions Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-12 mb-12 border-b border-white/10">
          <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#0f1019]/90 border border-white/10 hover:border-violet-500/30 transition-all">
            <div className="w-10 h-10 rounded-xl bg-violet-950/60 text-violet-400 flex items-center justify-center shrink-0 border border-violet-500/30">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Activaciones Inmediatas</h4>
              <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">
                Entrega rápida de tus cuentas Pro con soporte directo por WhatsApp.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#0f1019]/90 border border-white/10 hover:border-violet-500/30 transition-all">
            <div className="w-10 h-10 rounded-xl bg-violet-950/60 text-violet-400 flex items-center justify-center shrink-0 border border-violet-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Garantía 18 Meses</h4>
              <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">
                Soporte y garantía total durante todo el periodo en Canva Pro y Gemini Pro.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#0f1019]/90 border border-white/10 hover:border-violet-500/30 transition-all">
            <div className="w-10 h-10 rounded-xl bg-violet-950/60 text-violet-400 flex items-center justify-center shrink-0 border border-violet-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Cuentas 100% Originales</h4>
              <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">
                Acceso a funciones premium oficiales sin cortes ni interrupciones.
              </p>
            </div>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={APP_CONFIG.logoUrl}
                alt="OG. RICH Logo"
                className="w-11 h-11 rounded-xl object-cover shrink-0"
              />
              <div className="flex flex-col">
                <span className="text-xl font-extrabold tracking-tight text-white leading-tight">
                  OG. <span className="text-violet-400 font-black">RICH</span>
                </span>
                <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">
                  El Real Point Digital
                </span>
              </div>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              Catálogo oficial de suscripciones y licencias premium. Canva Pro 18 meses, Gemini Pro 18 meses, herramientas IA y suites de productividad con atención directa vía WhatsApp.
            </p>
            <div className="flex items-center gap-2 text-xs text-violet-400 font-medium">
              <Clock className="w-4 h-4" />
              <span>{APP_CONFIG.supportHours}</span>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white text-sm uppercase tracking-wider mb-4">
              Navegación
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="hover:text-violet-300 transition-colors cursor-pointer"
                >
                  Inicio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/productos')}
                  className="hover:text-violet-300 transition-colors cursor-pointer"
                >
                  Catálogo Pro
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/categorias')}
                  className="hover:text-violet-300 transition-colors cursor-pointer"
                >
                  Categorías
                </button>
              </li>
              {isAdminLoggedIn && (
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/admin')}
                    className="hover:text-violet-300 text-violet-400 transition-colors flex items-center gap-1 cursor-pointer font-bold"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Panel Administrador</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white text-sm uppercase tracking-wider mb-4">
              Contacto Directo
            </h4>
            <p className="text-slate-400 text-xs mb-3">
              ¿Deseas activar tu cuenta Pro o tienes preguntas antes de adquirirla?
            </p>
            <a
              id="footer-wa-direct-btn"
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl font-semibold text-sm transition-all shadow-[0_0_15px_rgba(139,92,246,0.3)] border border-violet-400/30 active:scale-95"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              Contactar por WhatsApp
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {APP_CONFIG.storeName} — {APP_CONFIG.storeSlogan}. Todos los derechos reservados.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              Pagos Verificados • Activación Inmediata
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

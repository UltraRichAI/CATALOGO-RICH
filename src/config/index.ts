// Helper to sanitize Supabase URL if full REST endpoint was entered
const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string) || 'https://yihkcjdgwvtfunlbocmb.supabase.co';
const cleanSupabaseUrl = rawSupabaseUrl
  ? rawSupabaseUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '')
  : 'https://yihkcjdgwvtfunlbocmb.supabase.co';

export const APP_CONFIG = {
  // Official Logo - OG. RICH (El Real Point Digital)
  logoUrl: '/assets/aistudio/WhatsApp_Image_2026-10-29_at_9.38.13_AM_94ddbadf.jpeg',

  // Supabase Configuration - Catalogo-Digital (ID: yihkcjdgwvtfunlbocmb)
  supabaseUrl: cleanSupabaseUrl,
  supabaseAnonKey: (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || 'sb_publishable_iTkqfYNnq7SRyzlxgX5gmg_-AIc5vK7',
  supabaseProjectId: 'yihkcjdgwvtfunlbocmb',
  supabaseProjectName: 'Catalogo-Digital',
  
  // WhatsApp business number in international format (e.g. 351923536606 for Portugal)
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER as string) || '351923536606',
  
  // Store Branding & Defaults - OG. RICH (El Real Point Digital)
  storeName: (import.meta.env.VITE_STORE_NAME as string) || 'OG. RICH',
  storeTagline: 'El Real Point Digital • Canva Pro S/ 5.00, Gemini Pro, Cuentas IA & Suscripciones',
  storeSlogan: 'EL REAL POINT DIGITAL',
  currencySymbol: (import.meta.env.VITE_CURRENCY_SYMBOL as string) || 'S/',
  currencyCode: 'PEN',
  supportHours: 'Atención 24/7 • Entregas digitales inmediatas',
  location: 'Activaciones garantizadas y soporte directo vía WhatsApp',
};

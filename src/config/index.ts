// Helper to sanitize Supabase URL if full REST endpoint was entered
const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string) || 'https://yihkcjdgwvtfunlbocmb.supabase.co';
const cleanSupabaseUrl = rawSupabaseUrl
  ? rawSupabaseUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '')
  : 'https://yihkcjdgwvtfunlbocmb.supabase.co';

export const APP_CONFIG = {
  // Official Logo - BLACK POINT SHOP
  logoUrl: '/assets/aistudio/file_00000000d0bc820ebdcb0851e28b5abe_38c748e4.png',

  // Supabase Configuration - Catalogo-Digital (ID: yihkcjdgwvtfunlbocmb)
  supabaseUrl: cleanSupabaseUrl,
  supabaseAnonKey: (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || 'sb_publishable_iTkqfYNnq7SRyzlxgX5gmg_-AIc5vK7',
  supabaseProjectId: 'yihkcjdgwvtfunlbocmb',
  supabaseProjectName: 'Catalogo-Digital',
  
  // Official WhatsApp business number in international format (+351 923536606)
  whatsappNumber: '351923536606',
  
  // Store Branding & Defaults - BLACK POINT SHOP
  storeName: 'BLACK POINT SHOP',
  storeTagline: 'BLACK POINT SHOP • Canva Pro S/ 5.00, Gemini Pro, Cuentas IA & Suscripciones',
  storeSlogan: 'TIENDA DIGITAL PREMIUM',
  currencySymbol: (import.meta.env.VITE_CURRENCY_SYMBOL as string) || 'S/',
  currencyCode: 'PEN',
  supportHours: 'Atención 24/7 • Entregas digitales inmediatas',
  location: 'Activaciones garantizadas y soporte directo vía WhatsApp',
};

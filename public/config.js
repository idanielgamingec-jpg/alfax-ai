// Configuración pública de Alfax AI.
// La anon key de Supabase está diseñada para usarse en el navegador.
// NUNCA pongas OPENAI_API_KEY aquí ni en ningún archivo público.
window.ALFAX_CONFIG = {
  supabaseUrl: '',       // Ejemplo: https://tu-proyecto.supabase.co
  supabaseAnonKey: '',   // Clave anon/public de Supabase
  backendBaseUrl: ''     // URL del backend seguro que ejecute las funciones / .netlify/functions.
};

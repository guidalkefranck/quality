/* ==========================================
   SUPABASE CONFIGURAÇÃO
   ========================================== */

// ⚠️ IMPORTANTE: Substitua estas variáveis pelos dados do seu projeto Supabase
const SUPABASE_URL = 'https://jmxjtzzdeyfynwkrxcsn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpteGp0enpkZXlmeW53a3J4Y3NuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ3NjIzNzAsImV4cCI6MjA4MDMzODM3MH0.f9gZJOpTJHu7dnS4zlPMvO7sCwMiP1AcWjxltSpyWGU';

var supabaseClient;

(function() {
  var lib = (typeof window !== 'undefined' && window.supabase)
    ? window.supabase
    : (typeof globalThis !== 'undefined' && globalThis.supabase)
      ? globalThis.supabase
      : typeof supabase !== 'undefined'
        ? supabase
        : null;
  if (lib && lib.createClient) {
    try {
      supabaseClient = lib.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    } catch (e) {
      console.error('Erro ao criar cliente Supabase:', e);
    }
  } else if (lib && lib.default && lib.default.createClient) {
    try {
      supabaseClient = lib.default.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    } catch (e) {
      console.error('Erro ao criar cliente Supabase:', e);
    }
  }
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { supabaseClient };
}
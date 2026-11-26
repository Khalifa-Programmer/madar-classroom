function readMetaEnv(key) {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
      return import.meta.env[key];
    }
  } catch (_) {}
  if (typeof window !== 'undefined' && window.__ENV__ && window.__ENV__[key]) {
    return window.__ENV__[key];
  }
  return '';
}

export const ENV = Object.freeze({
  SUPABASE_URL: readMetaEnv('VITE_SUPABASE_URL'),
  SUPABASE_ANON_KEY: readMetaEnv('VITE_SUPABASE_ANON_KEY'),
  FORCE_LOCAL_MODE: readMetaEnv('VITE_FORCE_LOCAL_MODE') === 'true'
});

export function isSupabaseConfigured() {
  return Boolean(
    !ENV.FORCE_LOCAL_MODE &&
    ENV.SUPABASE_URL &&
    ENV.SUPABASE_ANON_KEY &&
    !ENV.SUPABASE_URL.includes('YOUR_PROJECT_REF')
  );
}

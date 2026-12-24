// =========================================================================
// KOSMATE SUPABASE CLOUD SYNC (Opsional — fallback otomatis ke localStorage)
// 1. Buat project gratis di https://supabase.com
// 2. Jalankan file supabase-schema.sql di SQL Editor Supabase
// 3. Tempel Project URL & anon public key di bawah ini
// =========================================================================
const SUPABASE_URL = 'https://ereltxuvjxwumisvfwph.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_va7tT0s_GwA_3EO9Pv08zg_4B4-NQ-3';
const SUPABASE_TABLE = 'kosmate_user_data';

let _sbPushTimer = null;
let _sbHydrating = false;

function isSupabaseConfigured() {
  return Boolean(
    SUPABASE_URL.trim() &&
    SUPABASE_ANON_KEY.trim() &&
    /^https?:\/\//i.test(SUPABASE_URL.trim())
  );
}

function getSupabaseUserKey() {
  const email = (typeof state !== 'undefined' && state?.settings?.userEmail)
    ? state.settings.userEmail.trim().toLowerCase()
    : '';
  return email || '';
}

function getSupabaseHeaders(extra = {}) {
  const key = SUPABASE_ANON_KEY.trim();
  const headers = {
    'apikey': key,
    'Content-Type': 'application/json',
    ...extra
  };
  // Kunci JWT lama (eyJ...) butuh Bearer header; sb_publishable_... cukup pakai apikey
  if (key.startsWith('eyJ')) {
    headers['Authorization'] = `Bearer ${key}`;
  }
  return headers;
}

function sanitizeStateForCloud(rawState) {
  try {
    const copy = JSON.parse(JSON.stringify(rawState || {}));
    if (copy.settings) {
      delete copy.settings.password;
      delete copy.settings.gmailClientId;
      delete copy.settings.localAvatarData;
    }
    return copy;
  } catch (e) {
    return {};
  }
}

async function pullStateFromSupabase() {
  if (!isSupabaseConfigured()) return false;
  const userKey = getSupabaseUserKey();
  if (!userKey) return false;

  const base = SUPABASE_URL.trim().replace(/\/+$/, '');
  const url = `${base}/rest/v1/${SUPABASE_TABLE}?user_email=eq.${encodeURIComponent(userKey)}&select=data,updated_at`;
  try {
    const res = await fetch(url, { method: 'GET', headers: getSupabaseHeaders() });
    if (!res.ok) return false;
    const rows = await res.json();
    if (!Array.isArray(rows) || !rows.length || !rows[0]?.data) {
      // Belum ada data di cloud -> dorong data lokal saat ini sebagai backup awal
      pushStateToSupabaseNow();
      return false;
    }
    const cloud = rows[0].data;
    if (cloud && typeof cloud === 'object') {
      _sbHydrating = true;
      const keepPass = state.settings?.password || '';
      const keepClientId = state.settings?.gmailClientId || '';
      state = {
        ...state,
        ...cloud,
        settings: {
          ...state.settings,
          ...(cloud.settings || {}),
          password: keepPass,
          gmailClientId: keepClientId
        }
      };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      _sbHydrating = false;
      if (typeof navigateTo === 'function' && typeof activeTab === 'string') {
        navigateTo(activeTab);
      }
      return true;
    }
  } catch (e) {
    _sbHydrating = false;
  }
  return false;
}

async function pushStateToSupabaseNow() {
  if (!isSupabaseConfigured() || _sbHydrating) return false;
  const userKey = getSupabaseUserKey();
  if (!userKey) return false;

  const base = SUPABASE_URL.trim().replace(/\/+$/, '');
  const url = `${base}/rest/v1/${SUPABASE_TABLE}`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: getSupabaseHeaders({ 'Prefer': 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify({
        user_email: userKey,
        data: sanitizeStateForCloud(state),
        updated_at: new Date().toISOString()
      })
    });
    return res.ok;
  } catch (e) {
    return false;
  }
}

function pushStateToSupabaseDebounced() {
  if (!isSupabaseConfigured() || _sbHydrating) return;
  if (_sbPushTimer) clearTimeout(_sbPushTimer);
  _sbPushTimer = setTimeout(() => {
    _sbPushTimer = null;
    pushStateToSupabaseNow();
  }, 900);
}

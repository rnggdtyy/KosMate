// =========================================================================
// KOSMATE — GMAIL & EMAIL TRANSAKSI BERHASIL SYNC MODULE
// Pure parser (bisa dipakai ulang untuk Android NotificationListener / API)
// Privasi: hanya mengambil email transaksi/transfer berhasil lewat filter
// ketat Gmail API. Teks mentah email langsung dibuang setelah diparsing.
// =========================================================================

// [DEVELOPER] Tempel Google OAuth Client ID kamu 1x di sini sebelum deploy.
// Jika sudah diisi, tab "Setup (1x)" otomatis disembunyikan dari user biasa.
const DEFAULT_GMAIL_CLIENT_ID = '838918570150-gkuh61uqv93qa5rrqe8ffsparjm6a4k5.apps.googleusercontent.com';
const GMAIL_AUTO_SYNC_INTERVAL_MS = 5 * 60 * 1000; // 5 menit selama sesi aktif

const GMAIL_SCOPE = 'https://www.googleapis.com/auth/gmail.readonly';
const GOOGLE_LOGIN_SCOPES = 'openid email profile';
const GMAIL_API_BASE = 'https://gmail.googleapis.com/gmail/v1/users/me';

function getActiveGmailClientId() {
  return (DEFAULT_GMAIL_CLIENT_ID || state?.settings?.gmailClientId || '').trim();
}

function isDeveloperClientIdConfigured() {
  return Boolean(DEFAULT_GMAIL_CLIENT_ID.trim());
}

// Query ketat: hanya email konfirmasi pembayaran / transfer berhasil
function buildGmailTxQuery(daysBack = 30) {
  const days = Math.max(1, Math.min(365, Number(daysBack) || 30));
  const senders = [
    'mandiri', 'bankmandiri', 'livin',
    'bca', 'klikbca', 'mybca',
    'bri', 'brimo',
    'bni', 'wondr',
    'seabank', 'jago', 'gopay', 'gojek', 'dana', 'ovo', 'shopeepay'
  ].join(' OR ');
  const keywords = [
    '"Pembayaran Berhasil"',
    '"Transfer Berhasil"',
    '"Transaksi Berhasil"',
    '"Pembelian Berhasil"',
    '"Dana Diterima"',
    '"Uang Masuk"',
    '"Transfer Masuk"',
    '"Pembayaran QR"'
  ].join(' OR ');
  return `newer_than:${days}d (${senders}) (${keywords})`;
}

// Memori sesi saja — token OAuth TIDAK pernah disimpan ke localStorage
let gmailAccessToken = null;
let gmailTokenExpiry = 0;
let gmailTokenClient = null;
let gmailParsedPreview = [];
let gmailModalTab = 'gmail'; // 'gmail' | 'paste' | 'setup'
let gmailSyncBusy = false;
let gmailLastMessage = '';
let gmailAutoSyncTimer = null;

const ID_MONTH_MAP = {
  jan: '01', januari: '01', january: '01',
  feb: '02', februari: '02', february: '02',
  mar: '03', maret: '03', march: '03',
  apr: '04', april: '04',
  mei: '05', may: '05',
  jun: '06', juni: '06', june: '06',
  jul: '07', juli: '07', july: '07',
  agu: '08', agt: '08', agustus: '08', aug: '08', august: '08',
  sep: '09', sept: '09', september: '09',
  okt: '10', oktober: '10', oct: '10', october: '10',
  nov: '11', november: '11',
  des: '12', desember: '12', dec: '12', december: '12'
};

// Contoh anonim menyerupai format email QRIS Livin' by Mandiri (tanpa data pribadi)
const SAMPLE_LIVIN_EMAIL = `livin' by mandiri

Pembayaran Berhasil

Halo Pengguna Demo,

Berikut adalah detail transaksi Anda dengan QR:

Penerima
Soto Mie Bogor Pak Dani, C
TANGSEL - ID

Tanggal
18 Des 2026

Jam
12:29:52 WIB

Nominal Transaksi
Rp 20.000,00

No. Referensi
DEMO261218000199

No. Ref. QRIS
612589000001

Pengakuisisi
GoPay

Terminal ID
A01

Sumber Dana
PENGGUNA DEMO
****1234`;

const SAMPLE_TRANSFER_EMAIL = `Transfer Berhasil

Halo Pengguna Demo,
Anda telah berhasil melakukan transfer melalui BCA.

Tanggal Transaksi: 20 Des 2026 19:14:05 WIB
Penerima: Warung Kopi Senja
Total Transfer: Rp 18.000,00
No. Referensi: BCADEMO202612201914
Sumber Dana: Tahapan BCA ****5678`;

// -------------------------------------------------------------------------
// 1. HELPER PARSING (PURE FUNCTIONS)
// -------------------------------------------------------------------------
function stripHtmlToLines(html) {
  if (!html) return '';
  const cleaned = String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, '\n')
    .replace(/<script[\s\S]*?<\/script>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|tr|td|th|li|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
  return cleaned
    .split(/\r?\n/)
    .map(l => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

function parseIndoAmount(raw) {
  if (!raw) return 0;
  let s = String(raw).trim().replace(/[^\d.,]/g, '');
  if (!s) return 0;
  // Format Indonesia: 20.000,00 atau 20.000
  if (/\d+\.\d{3}(,\d{1,2})?$/.test(s)) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/,\d{2}$/.test(s) && !s.includes('.')) {
    s = s.replace(',', '.');
  } else if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(s)) {
    // Format internasional: 20,000.00
    s = s.replace(/,/g, '');
  } else {
    s = s.replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.');
  }
  const n = Math.round(parseFloat(s));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function parseIndoDateToISO(text) {
  const s = String(text || '');
  // YYYY-MM-DD
  let m = s.match(/\b(20\d{2})[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])\b/);
  if (m) {
    return `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}`;
  }
  // 18 Des 2026 / 18 Desember 2026
  m = s.match(/\b(0?[1-9]|[12]\d|3[01])\s+([A-Za-z]+)\s+(20\d{2})\b/);
  if (m) {
    const mon = ID_MONTH_MAP[m[2].toLowerCase()];
    if (mon) {
      return `${m[3]}-${mon}-${String(m[1]).padStart(2, '0')}`;
    }
  }
  // 18/12/2026 atau 18-12-2026
  m = s.match(/\b(0?[1-9]|[12]\d|3[01])[-/](0?[1-9]|1[0-2])[-/](20\d{2})\b/);
  if (m) {
    return `${m[3]}-${String(m[2]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`;
  }
  return '';
}

function extractLabelValue(lines, labelRegex) {
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const m = line.match(labelRegex);
    if (m) {
      const rest = line.slice(m[0].length).replace(/^[:\-\s]+/, '').trim();
      if (rest) return rest;
      // Nilai ada di baris berikutnya (umum pada tabel email Livin')
      for (let j = i + 1; j < Math.min(i + 3, lines.length); j++) {
        if (lines[j]) return lines[j];
      }
    }
  }
  return '';
}

function detectBankLabel(rawText, fromHeader = '') {
  const hay = `${fromHeader}\n${rawText.slice(0, 800)}`.toLowerCase();
  // Penting: cek bank penerbit dulu supaya baris "Pengakuisisi: GoPay" tidak menimpa Livin' Mandiri
  if (/livin['’]?\s*(by\s*)?mandiri|bank\s*mandiri|@bankmandiri|mandiri\.co\.id/.test(hay)) return 'Bank Mandiri';
  if (/mybca|klikbca|\bbca\b|bca\.co\.id/.test(hay)) return 'BCA';
  if (/brimo|\bbri\b|bri\.co\.id/.test(hay)) return 'BRI';
  if (/wondr|\bbni\b|bni\.co\.id/.test(hay)) return 'BNI';
  if (/seabank/.test(hay)) return 'SeaBank';
  if (/bank\s*jago|\bjago\.com\b/.test(hay)) return 'Bank Jago';
  // Untuk e-wallet, abaikan kata "pengakuisisi" serta frasa umum bahasa Indonesia yang mengandung "dana"
  const cleanedEwallet = hay
    .replace(/pengakuisisi[\s:\n]+[^\n]+/gi, '')
    .replace(/\b(dana\s+(diterima|masuk|keluar|anda|dikirim|dikembalikan|terkirim|berhasil|cair)|sumber\s+dana|penerima\s+dana|pengembalian\s+dana|kirim\s+dana|terima\s+dana|transfer\s+dana|saldo\s+anda|rekening\s+dana)\b/gi, '');
  if (/\bgopay\b|go-pay/.test(cleanedEwallet)) return 'GoPay';
  if (/dana\.id|@dana\.id|e-?wallet\s+dana|aplikasi\s+dana|dompet\s+dana|saldo\s+dana|dana\s+indonesia/.test(cleanedEwallet)) return 'DANA';
  if (/\bovo\b/.test(cleanedEwallet)) return 'OVO';
  if (/shopeepay/.test(cleanedEwallet)) return 'ShopeePay';
  return '';
}

function matchWalletId(bankLabel, wallets = []) {
  if (!wallets.length) return '';
  if (bankLabel) {
    const key = bankLabel.toLowerCase().replace(/^bank\s+/, '');
    const exact = wallets.find(w => w.name.toLowerCase().includes(key));
    if (exact) return exact.id;
  }
  return wallets[0].id;
}

function guessCategoryFromTitle(title, type = 'OUT') {
  if (type === 'IN') return 'Pemasukan';
  const t = String(title || '').toLowerCase();
  if (/soto|mie|bakso|warteg|nasi|ayam|bebek|geprek|kopi|coffee|teh|cafe|kafe|resto|warung|makan|food|gofood|grabfood|shopeefood|roti|bakery|martabak|es\s|indomaret|alfamart|kfc|mcd|mixue|chatime|janji\s*jiwa|kenangan/.test(t)) {
    return 'Makan & Minum';
  }
  if (/pln|listrik|token|wifi|indihome|biznet|myrepublic|telkomsel|indosat|xl\b|axis|smartfren|tri\b|pulsa|paket\s*data|pdam|air\s*bersih/.test(t)) {
    return 'Listrik & Utilitas';
  }
  if (/laundry|cuci|setrika/.test(t)) {
    return 'Laundry';
  }
  if (/gojek|goride|gocar|grab|maxim|indrive|bensin|pertalite|pertamax|spbu|pertamina|shell|parkir|tol\b|mrt|lrt|krl|commuter|kai\b|transjakarta|ojek|kereta|bus/.test(t)) {
    return 'Transport';
  }
  return 'Lainnya';
}

function isSuccessTxEmail(text, subject = '') {
  const hay = `${subject}\n${text}`.toLowerCase();
  // Tolak OTP / promo / gagal / pending secara tegas
  if (/\b(otp|kode\s+verifikasi|password|kata\s+sandi|promo|diskon|cashback\s+hingga|newsletter)\b/.test(hay) &&
      !/(pembayaran|transfer|transaksi|pembelian)\s+berhasil/.test(hay)) {
    return false;
  }
  if (/(pembayaran|transfer|transaksi|pembelian)\s+(gagal|dibatalkan|kadaluarsa|pending|menunggu)/.test(hay)) {
    return false;
  }
  return /(pembayaran\s+berhasil|transfer\s+berhasil|transaksi\s+berhasil|pembelian\s+berhasil|pembayaran\s+qr|dana\s+diterima|uang\s+masuk|transfer\s+masuk|berhasil\s+melakukan\s+transfer)/.test(hay);
}

/**
 * Parse teks email / notifikasi bank Indonesia menjadi objek transaksi KosMate.
 * Mengembalikan null bila bukan transaksi berhasil atau nominal tidak ditemukan.
 */
function parseBankEmailText(rawInput, options = {}) {
  if (!rawInput) return null;
  const fromHeader = options.from || '';
  const subject = options.subject || '';
  const wallets = Array.isArray(options.wallets) ? options.wallets : (typeof state !== 'undefined' ? state.wallets : []);
  const text = /<[a-z][\s\S]*>/i.test(rawInput) ? stripHtmlToLines(rawInput) : String(rawInput);
  const lines = text.split(/\r?\n/).map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  if (!lines.length) return null;

  if (!options.allowLoose && !isSuccessTxEmail(text, subject)) {
    return null;
  }

  // Deteksi tipe masuk/keluar
  const lowerAll = `${subject}\n${text}`.toLowerCase();
  const type = /(transfer\s+masuk|dana\s+diterima|uang\s+masuk|pembayaran\s+diterima|kredit\s+masuk|terima\s+dana|pengembalian\s+dana|refund\s+berhasil)/.test(lowerAll)
    ? 'IN'
    : 'OUT';

  // Nominal
  let rawAmt = extractLabelValue(lines, /^(nominal\s+transaksi|total\s+transaksi|total\s+pembayaran|total\s+transfer|nominal\s+transfer|jumlah\s+transaksi|jumlah\s+transfer|jumlah\s+bayar|total\s+bayar|nominal|jumlah|total)\b/i);
  let amount = parseIndoAmount(rawAmt);
  if (!amount) {
    const rpMatch = text.match(/(?:Rp\.?|IDR)\s*([\d.,]+)/i);
    if (rpMatch) amount = parseIndoAmount(rpMatch[1]);
  }
  if (!amount || amount <= 0) return null;

  // Penerima / Merchant / Pengirim
  let title = '';
  if (type === 'IN') {
    title = extractLabelValue(lines, /^(pengirim|dari|nama\s+pengirim|sumber\s+pengirim)\b/i);
  }
  if (!title) {
    title = extractLabelValue(lines, /^(penerima|merchant|nama\s+merchant|nama\s+penerima|kepada|dibayar\s+ke|tujuan|penyedia|produk)\b/i);
  }
  if (!title && subject) {
    title = subject.replace(/pembayaran\s+berhasil|transfer\s+berhasil|transaksi\s+berhasil/gi, '').replace(/^[:\-\s]+|[:\-\s]+$/g, '').trim();
  }
  if (!title) title = type === 'IN' ? 'Transfer masuk' : 'Pembayaran QRIS / Transfer';
  // Bersihkan spasi berlebih & potong rapi
  title = title.replace(/\s+/g, ' ').trim().slice(0, 80);

  // Tanggal
  const rawDate = extractLabelValue(lines, /^(tanggal\s+transaksi|tanggal|waktu\s+transaksi|waktu)\b/i);
  let date = parseIndoDateToISO(rawDate) || parseIndoDateToISO(text) || parseIndoDateToISO(options.fallbackDate || '');
  if (!date) {
    date = typeof todayISO === 'function' ? todayISO() : new Date().toISOString().slice(0, 10);
  }

  // No. Referensi (anti-duplikat)
  let refId = extractLabelValue(lines, /^(no\.?\s*referensi|nomor\s+referensi|id\s+transaksi|kode\s+referensi|no\.?\s*ref\.?\s*qris|no\.?\s*ref|ref\.?\s*no|rrn)\b/i);
  if (refId) {
    refId = refId.replace(/[^A-Za-z0-9\-_]/g, '').slice(0, 48);
  }

  const bankLabel = detectBankLabel(text, fromHeader);
  const walletId = matchWalletId(bankLabel, wallets);
  const category = guessCategoryFromTitle(title, type);

  // Jam opsional hanya untuk preview
  const timeMatch = text.match(/\b([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?\s*(WIB|WITA|WIT)?\b/i);
  const timeStr = timeMatch ? `${timeMatch[1]}:${timeMatch[2]}${timeMatch[4] ? ' ' + timeMatch[4].toUpperCase() : ''}` : '';

  return {
    title,
    amount,
    date,
    timeStr,
    type,
    category,
    bankLabel: bankLabel || 'Tidak terdeteksi',
    walletId,
    refId: refId || '',
    source: options.source || 'email',
    selected: true
  };
}

function isDuplicateTransaction(parsed) {
  if (!parsed || typeof state === 'undefined') return false;
  if (parsed.refId) {
    return state.transactions.some(t => t.refId && t.refId === parsed.refId);
  }
  return state.transactions.some(t =>
    t.date === parsed.date &&
    Number(t.amount) === Number(parsed.amount) &&
    t.type === parsed.type &&
    String(t.title || '').toLowerCase() === String(parsed.title || '').toLowerCase()
  );
}

// -------------------------------------------------------------------------
// 2. GOOGLE IDENTITY SERVICES & GMAIL API (READ-ONLY + STRICT FILTER)
// -------------------------------------------------------------------------
function loadGisScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve();
      return;
    }
    const existing = document.querySelector('script[data-kosmate-gis="1"]');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Gagal memuat Google Sign-In script.')));
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.defer = true;
    s.dataset.kosmateGis = '1';
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Tidak dapat terhubung ke layanan Google (cek koneksi internet).'));
    document.head.appendChild(s);
  });
}

function decodeBase64Url(data) {
  if (!data) return '';
  try {
    const base64 = data.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4 ? '='.repeat(4 - (base64.length % 4)) : '';
    const binary = atob(base64 + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes);
  } catch (e) {
    return '';
  }
}

function extractGmailBody(payload) {
  if (!payload) return '';
  // Prioritaskan text/plain agar ringan dan bersih
  let plain = '';
  let html = '';

  function walk(part) {
    if (!part) return;
    if (part.mimeType === 'text/plain' && part.body?.data && !plain) {
      plain = decodeBase64Url(part.body.data);
    } else if (part.mimeType === 'text/html' && part.body?.data && !html) {
      html = decodeBase64Url(part.body.data);
    }
    if (Array.isArray(part.parts)) {
      part.parts.forEach(walk);
    }
  }
  walk(payload);
  return plain || stripHtmlToLines(html);
}

function isGmailConnected() {
  return Boolean(gmailAccessToken && Date.now() < gmailTokenExpiry - 30000);
}

function stopGmailAutoSyncTimer() {
  if (gmailAutoSyncTimer) {
    clearInterval(gmailAutoSyncTimer);
    gmailAutoSyncTimer = null;
  }
}

function startGmailAutoSyncTimer() {
  stopGmailAutoSyncTimer();
  if (state?.settings?.gmailAutoSync === false) return;
  gmailAutoSyncTimer = setInterval(() => {
    if (!isGmailConnected()) {
      stopGmailAutoSyncTimer();
      return;
    }
    if (gmailSyncBusy) return;
    fetchGmailTransactions(Number(state.settings.gmailDaysBack) || 30, { silent: true });
  }, GMAIL_AUTO_SYNC_INTERVAL_MS);
}

function toggleGmailSetting(key, checked) {
  state.settings[key] = Boolean(checked);
  saveState();
  if (key === 'gmailAutoSync') {
    if (checked && isGmailConnected()) startGmailAutoSyncTimer();
    else stopGmailAutoSyncTimer();
  }
  showToast(
    key === 'gmailAutoSync'
      ? (checked ? 'Auto-cek tiap 5 menit diaktifkan.' : 'Auto-cek otomatis dimatikan.')
      : (checked ? 'Auto-simpan transaksi baru diaktifkan.' : 'Konfirmasi manual sebelum simpan diaktifkan.')
  );
  if (document.getElementById('gmail-sync-root')) renderGmailModalContent();
}

function disconnectGmail(silent = false, revokeRemote = false) {
  stopGmailAutoSyncTimer();
  if (revokeRemote) {
    try {
      if (gmailAccessToken && window.google?.accounts?.oauth2?.revoke) {
        window.google.accounts.oauth2.revoke(gmailAccessToken, () => {});
      }
    } catch (e) {}
  }
  gmailAccessToken = null;
  gmailTokenExpiry = 0;
  gmailParsedPreview = [];
  if (!silent) {
    gmailLastMessage = 'Sesi Gmail ditutup dari tab ini. Izin Google tetap tersimpan.';
    showToast('Sesi Gmail ditutup.');
  }
  if (document.getElementById('gmail-sync-root')) renderGmailModalContent();
  if (!silent && typeof activeTab !== 'undefined' && activeTab === 'profil') navigateTo('profil');
}

async function signInWithGoogleOAuth({ onSuccess, onError, onFallback } = {}) {
  const clientId = getActiveGmailClientId();
  if (!clientId || location.protocol === 'file:') {
    if (typeof onFallback === 'function') {
      onFallback(location.protocol === 'file:'
        ? 'Login Google asli memerlukan http://localhost atau https:// (buka lewat buka-kosmate.bat).'
        : 'Google OAuth Client ID belum dikonfigurasi.');
    }
    return;
  }

  try {
    await loadGisScript();
    const client = google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: GOOGLE_LOGIN_SCOPES,
      callback: async (resp) => {
        if (resp?.error) {
          if (typeof onError === 'function') onError(resp.error);
          return;
        }
        const loginToken = resp.access_token;

        let name = '';
        let email = '';
        let picture = '';
        try {
          const uRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${loginToken}` }
          });
          if (uRes.ok) {
            const u = await uRes.json();
            name = u.name || u.given_name || '';
            email = u.email || '';
            picture = u.picture || '';
          }
        } catch (e) {}

        if (!name && email) {
          name = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        }

        if (name) state.settings.userName = name;
        if (email) {
          state.settings.userEmail = email;
          state.settings.gmailEmail = email;
        }
        if (picture) state.settings.userAvatar = picture;
        saveState();

        if (typeof onSuccess === 'function') {
          onSuccess({ name: state.settings.userName, email: state.settings.userEmail, picture });
        }
      },
      error_callback: () => {
        if (typeof onError === 'function') onError('popup_closed_by_user');
      }
    });
    // Login Google bersih: hanya minta nama, email & foto profil (tanpa izin baca Gmail)
    client.requestAccessToken({ prompt: 'select_account' });
  } catch (err) {
    if (typeof onFallback === 'function') {
      onFallback(err?.message || 'Tidak bisa memuat layanan login Google (cek koneksi internet).');
    } else if (typeof onError === 'function') {
      onError(err?.message || 'Gagal memulai login Google.');
    }
  }
}

async function connectAndSyncGmail() {
  const clientIdInput = document.getElementById('gmail-client-id');
  const daysInput = document.getElementById('gmail-days-back');
  const clientId = (clientIdInput ? clientIdInput.value : getActiveGmailClientId()).trim();
  const daysBack = daysInput ? Number(daysInput.value) || 30 : (Number(state.settings.gmailDaysBack) || 30);

  if (!clientId) {
    gmailModalTab = 'setup';
    gmailLastMessage = 'Developer belum mengisi DEFAULT_GMAIL_CLIENT_ID. Isi dulu di tab Setup atau di js/gmail-sync.js.';
    renderGmailModalContent();
    showToast('Client ID Google belum diisi.', 'warning');
    return;
  }

  if (!isDeveloperClientIdConfigured()) {
    state.settings.gmailClientId = clientId;
  }
  state.settings.gmailDaysBack = daysBack;
  saveState();

  if (isGmailConnected()) {
    await fetchGmailTransactions(daysBack);
    return;
  }

  gmailSyncBusy = true;
  gmailLastMessage = 'Silakan pilih akun Gmail kamu di jendela Google yang muncul...';
  renderGmailModalContent();

  try {
    await loadGisScript();
    gmailTokenClient = google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: GMAIL_SCOPE,
      callback: async (resp) => {
        if (resp?.error) {
          gmailSyncBusy = false;
          gmailLastMessage = resp.error === 'access_denied'
            ? 'Tidak masalah — kamu tetap bisa pakai cara Tempel manual.'
            : 'Gagal terhubung ke Gmail. Silakan coba lagi.';
          renderGmailModalContent();
          return;
        }
        gmailAccessToken = resp.access_token;
        gmailTokenExpiry = Date.now() + (Number(resp.expires_in) || 3500) * 1000;
        await fetchGmailProfileEmail();
        await fetchGmailTransactions(daysBack);
        if (state.settings.gmailAutoSync !== false) startGmailAutoSyncTimer();
      },
      error_callback: () => {
        // User menutup popup Google atau diblokir browser — reset tombol supaya tidak stuck
        gmailSyncBusy = false;
        gmailLastMessage = 'Jendela Google ditutup sebelum selesai. Klik tombol di bawah kalau mau coba lagi.';
        if (document.getElementById('gmail-sync-root')) renderGmailModalContent();
      }
    });
    gmailTokenClient.requestAccessToken({ prompt: '' });
  } catch (err) {
    gmailSyncBusy = false;
    gmailLastMessage = 'Belum bisa terhubung ke Google. Pastikan koneksi internet aktif.';
    renderGmailModalContent();
    showToast('Gagal menghubungkan Gmail.', 'danger');
  }
}

async function fetchGmailProfileEmail() {
  try {
    const res = await fetch(`${GMAIL_API_BASE}/profile`, {
      headers: { Authorization: `Bearer ${gmailAccessToken}` }
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.emailAddress) {
        state.settings.gmailEmail = data.emailAddress;
        saveState();
      }
    }
  } catch (e) {}
}

async function fetchGmailTransactions(daysBack = 30, opts = {}) {
  const silent = Boolean(opts.silent);
  gmailSyncBusy = true;
  if (!silent) {
    gmailParsedPreview = [];
    gmailLastMessage = `Mencari email Pembayaran / Transfer Berhasil (${daysBack} hari terakhir)...`;
    renderGmailModalContent();
  }

  try {
    const q = encodeURIComponent(buildGmailTxQuery(daysBack));
    const listRes = await fetch(`${GMAIL_API_BASE}/messages?maxResults=25&q=${q}`, {
      headers: { Authorization: `Bearer ${gmailAccessToken}` }
    });
    if (!listRes.ok) {
      const errJson = await listRes.json().catch(() => ({}));
      throw new Error(errJson?.error?.message || `HTTP ${listRes.status} saat membaca daftar email.`);
    }

    const listData = await listRes.json();
    const msgs = Array.isArray(listData.messages) ? listData.messages : [];
    if (!msgs.length) {
      gmailSyncBusy = false;
      state.settings.gmailLastSync = todayISO();
      saveState();
      if (!silent) {
        gmailLastMessage = `Tidak ditemukan email Pembayaran/Transfer Berhasil dalam ${daysBack} hari terakhir.`;
        renderGmailModalContent();
      }
      return;
    }

    const results = [];
    for (const m of msgs) {
      const msgRes = await fetch(`${GMAIL_API_BASE}/messages/${m.id}?format=full`, {
        headers: { Authorization: `Bearer ${gmailAccessToken}` }
      });
      if (!msgRes.ok) continue;
      const msgData = await msgRes.json();
      const headers = Array.isArray(msgData.payload?.headers) ? msgData.payload.headers : [];
      const subject = headers.find(h => h.name?.toLowerCase() === 'subject')?.value || '';
      const from = headers.find(h => h.name?.toLowerCase() === 'from')?.value || '';
      const dateHeader = headers.find(h => h.name?.toLowerCase() === 'date')?.value || '';
      const parsedDateHeader = dateHeader ? new Date(dateHeader) : null;
      const fallbackDate = (parsedDateHeader && !isNaN(parsedDateHeader.getTime())) ? toLocalISO(parsedDateHeader) : '';

      // Ekstrak lalu langsung buang teks mentah dari memori setelah parsing
      let bodyText = extractGmailBody(msgData.payload);
      const parsed = parseBankEmailText(bodyText, {
        from,
        subject,
        fallbackDate,
        wallets: state.wallets,
        source: 'gmail'
      });
      bodyText = '';

      if (parsed) {
        parsed.isDup = isDuplicateTransaction(parsed);
        parsed.selected = !parsed.isDup;
        results.push(parsed);
      }
    }

    state.settings.gmailLastSync = todayISO();
    saveState();

    const newItems = results.filter(r => !r.isDup);
    const dupCount = results.length - newItems.length;

    // Auto-simpan jika toggle aktif dan ada transaksi baru yang belum duplikat
    if (state.settings.gmailAutoSave && newItems.length > 0) {
      const ordered = [...newItems].sort((a, b) => String(a.date).localeCompare(String(b.date)));
      ordered.forEach((item, idx) => {
        const tx = {
          id: `tx_gm_${Date.now()}_${idx}`,
          date: item.date,
          title: item.title,
          type: item.type,
          category: item.category,
          walletId: item.walletId || state.wallets[0]?.id,
          amount: Number(item.amount),
          source: 'gmail'
        };
        if (item.refId) tx.refId = item.refId;
        recordTransaction(tx);
      });
      gmailParsedPreview = [];
      gmailLastMessage = `Auto-simpan: ${newItems.length} transaksi baru langsung dicatat ke buku kas${dupCount ? ` (${dupCount} duplikat dilewati)` : ''}.`;
      showToast(`Auto-sinkron: ${newItems.length} transaksi baru tercatat!`);
      if (typeof activeTab !== 'undefined' && (activeTab === 'ringkasan' || activeTab === 'dompet')) {
        navigateTo(activeTab);
      }
      return;
    }

    gmailParsedPreview = results;
    gmailLastMessage = results.length
      ? `Ditemukan ${results.length} transaksi berhasil (${newItems.length} baru${dupCount ? `, ${dupCount} sudah ada` : ''}).`
      : 'Email ditemukan, tetapi tidak ada nominal transaksi berhasil yang terbaca.';
    if (!silent || newItems.length > 0) {
      showToast(newItems.length ? `${newItems.length} transaksi baru siap disimpan.` : 'Semua transaksi sudah tercatat.');
    }
  } catch (err) {
    if (!silent) {
      gmailLastMessage = `Gagal sinkronisasi: ${err?.message || String(err)}`;
      showToast('Gagal mengambil email transaksi.', 'danger');
    }
  } finally {
    gmailSyncBusy = false;
    if (document.getElementById('gmail-sync-root')) renderGmailModalContent();
    if (typeof activeTab !== 'undefined' && activeTab === 'profil') navigateTo('profil');
  }
}

// -------------------------------------------------------------------------
// 3. MODAL UI (3 TAB: SINKRON GMAIL · PASTE TEKS · SETUP CLIENT ID)
// -------------------------------------------------------------------------
function openGmailSyncModal(initialTab) {
  if (initialTab) gmailModalTab = initialTab;
  openModal(`<div id="gmail-sync-root" class="stack-16"></div>`);
  renderGmailModalContent();
}

function setGmailModalTab(tab) {
  gmailModalTab = tab;
  gmailLastMessage = '';
  renderGmailModalContent();
}

function runPasteParser(sampleText) {
  const ta = document.getElementById('gmail-paste-input');
  if (sampleText !== undefined && ta) ta.value = sampleText;
  const raw = (ta ? ta.value : (sampleText || '')).trim();
  if (!raw) {
    gmailLastMessage = 'Tempel teks email atau notifikasi transaksi terlebih dahulu.';
    renderGmailModalContent();
    return;
  }

  // Bisa menangani 1 email atau beberapa email dipisah baris "---"
  const chunks = raw.split(/\n\s*-{3,}\s*\n/).map(c => c.trim()).filter(Boolean);
  const parsedList = [];
  for (const chunk of chunks) {
    const parsed = parseBankEmailText(chunk, {
      wallets: state.wallets,
      source: 'email',
      allowLoose: chunks.length === 1
    });
    if (parsed) {
      parsed.isDup = isDuplicateTransaction(parsed);
      parsed.selected = !parsed.isDup;
      parsedList.push(parsed);
    }
  }

  gmailParsedPreview = parsedList;
  if (!parsedList.length) {
    gmailLastMessage = 'Belum terbaca. Pastikan teks memuat nominal (Rp ...) dan status Pembayaran/Transfer Berhasil.';
    showToast('Format transaksi belum terbaca.', 'warning');
  } else {
    const newCount = parsedList.filter(p => !p.isDup).length;
    gmailLastMessage = `${parsedList.length} transaksi terbaca (${newCount} baru). Cek kembali sebelum disimpan.`;
    showToast(`${parsedList.length} transaksi berhasil dibaca.`);
  }
  renderGmailModalContent();
}

function updatePreviewItem(idx, field, value) {
  const item = gmailParsedPreview[idx];
  if (!item) return;
  if (field === 'selected') item.selected = Boolean(value);
  else if (field === 'walletId') item.walletId = value;
  else if (field === 'category') item.category = value;
  else if (field === 'type') item.type = value;
  else if (field === 'amount') item.amount = Number(value) || item.amount;
  else if (field === 'title') item.title = String(value || '').trim();
}

function saveGmailPreviewItems() {
  const chosen = gmailParsedPreview.filter(i => i.selected && i.amount > 0 && i.title);
  if (!chosen.length) {
    showToast('Pilih minimal 1 transaksi baru untuk disimpan.', 'warning');
    return;
  }

  // Simpan urut dari terlama ke terbaru agar unshift menaruh terbaru di atas
  const ordered = [...chosen].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  ordered.forEach((item, idx) => {
    const tx = {
      id: `tx_gm_${Date.now()}_${idx}`,
      date: item.date,
      title: item.title,
      type: item.type,
      category: item.category,
      walletId: item.walletId || state.wallets[0]?.id,
      amount: Number(item.amount),
      source: item.source || 'gmail'
    };
    if (item.refId) tx.refId = item.refId;
    recordTransaction(tx);
  });

  gmailParsedPreview = [];
  closeModal();
  showToast(`${chosen.length} transaksi berhasil masuk ke buku kas.`);
  navigateTo(activeTab === 'ringkasan' || activeTab === 'dompet' ? activeTab : 'dompet');
}

function saveGmailSetupConfig(e) {
  e.preventDefault();
  const cid = (document.getElementById('gmail-client-id')?.value || '').trim();
  const days = Math.max(1, Math.min(365, Number(document.getElementById('gmail-days-back')?.value) || 30));
  state.settings.gmailClientId = cid;
  state.settings.gmailDaysBack = days;
  saveState();
  gmailLastMessage = cid ? 'Client ID tersimpan di perangkat ini.' : 'Client ID dikosongkan.';
  showToast('Pengaturan Gmail disimpan.');
  if (cid) gmailModalTab = 'gmail';
  renderGmailModalContent();
}

function buildPreviewListHTML() {
  if (!gmailParsedPreview.length) return '';
  const selectedCount = gmailParsedPreview.filter(x => x.selected).length;
  const cats = (typeof getExpenseCategories === 'function')
    ? getExpenseCategories(true)
    : ['Makan & Minum', 'Jajan & Kopi', 'Transport', 'Listrik & Air', 'WiFi & Kuota', 'Laundry', 'Kos & Sewa', 'Kuliah & Tugas', 'Kebutuhan Kamar', 'Hiburan & Nongkrong', 'Lainnya', 'Pemasukan'];

  return `
    <div class="stack-8 pt-2 border-t" style="border-color: var(--border);">
      <div class="flex items-center justify-between gap-2">
        <div class="text-[13px] font-semibold">Hasil baca (${gmailParsedPreview.length} transaksi)</div>
        <span class="badge font-mono">${selectedCount} dipilih</span>
      </div>
      <div class="stack-8 max-h-[280px] overflow-y-auto pr-1">
        ${gmailParsedPreview.map((item, idx) => `
          <div class="gmail-preview-row stack-8 ${item.isDup ? 'is-dup' : ''}">
            <div class="flex items-start justify-between gap-2">
              <label class="flex items-start gap-2 min-w-0 cursor-pointer">
                <input type="checkbox" ${item.selected ? 'checked' : ''} onchange="updatePreviewItem(${idx}, 'selected', this.checked); renderGmailModalContent();" class="mt-1" />
                <div class="min-w-0">
                  <div class="font-medium text-[13px] break-words">${esc(item.title)}</div>
                  <div class="text-[11px] font-mono" style="color: var(--muted);">
                    ${esc(item.date)}${item.timeStr ? ' · ' + esc(item.timeStr) : ''} · ${esc(item.bankLabel)}${item.refId ? ' · Ref ' + esc(item.refId) : ''}
                  </div>
                </div>
              </label>
              <div class="text-right shrink-0">
                <div class="font-semibold font-mono text-[13px]" style="color:${item.type === 'IN' ? 'var(--accent)' : 'var(--text)'};">
                  ${item.type === 'IN' ? '+' : '-'}${fmtRpPlain(item.amount)}
                </div>
                ${item.isDup ? `<span class="badge badge-warning mt-1">Duplikat</span>` : `<span class="badge badge-accent mt-1">Baru</span>`}
              </div>
            </div>
            <div>
              <select class="input-field text-[12px]" style="min-height:40px;" onchange="updatePreviewItem(${idx}, 'category', this.value)">
                ${cats.map(c => `<option value="${c}" ${item.category === c ? 'selected' : ''}>Kategori: ${c}</option>`).join('')}
              </select>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="row-8 justify-end pt-1">
        <button type="button" onclick="gmailParsedPreview=[]; renderGmailModalContent();" class="btn btn-secondary">Bersihkan</button>
        <button type="button" onclick="saveGmailPreviewItems()" class="btn btn-primary" ${selectedCount === 0 ? 'disabled' : ''}>
          Simpan ${selectedCount} ke buku kas
        </button>
      </div>
    </div>
  `;
}

function renderGmailModalContent() {
  const root = document.getElementById('gmail-sync-root');
  if (!root) return;
  const connected = isGmailConnected();
  const devConfigured = isDeveloperClientIdConfigured();
  const hasClientId = Boolean(getActiveGmailClientId());
  const daysBack = Number(state.settings.gmailDaysBack) || 30;
  const autoSyncOn = state.settings.gmailAutoSync !== false;
  const autoSaveOn = Boolean(state.settings.gmailAutoSave);
  const originHint = (location.origin && location.origin !== 'null') ? location.origin : 'https://kosmate-kamu.vercel.app';
  if (devConfigured && gmailModalTab === 'setup') gmailModalTab = 'gmail';

  root.innerHTML = `
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <h3 class="text-[17px] font-semibold">Catat otomatis dari Gmail</h3>
        <p class="text-[12px] mt-0.5" style="color: var(--muted);">Biar belanja &amp; transfer nggak perlu diketik satu-satu lagi.</p>
      </div>
      <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon shrink-0" aria-label="Tutup"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>

    <div class="gmail-tabs ${devConfigured ? 'is-two' : ''}" role="tablist">
      <button type="button" class="gmail-tab ${gmailModalTab === 'gmail' ? 'active' : ''}" onclick="setGmailModalTab('gmail')">Otomatis dari Gmail</button>
      <button type="button" class="gmail-tab ${gmailModalTab === 'paste' ? 'active' : ''}" onclick="setGmailModalTab('paste')">Tempel manual</button>
      ${devConfigured ? '' : `<button type="button" class="gmail-tab ${gmailModalTab === 'setup' ? 'active' : ''}" onclick="setGmailModalTab('setup')">Setup Dev (${hasClientId ? 'OK' : '1x'})</button>`}
    </div>

    ${gmailLastMessage ? `
      <div class="gmail-status-banner text-[12px]">
        <span>${esc(gmailLastMessage)}</span>
      </div>
    ` : ''}

    ${gmailModalTab === 'gmail' ? `
      <div class="stack-12">
        <div class="gmail-trust-card stack-8">
          <div class="flex items-center gap-2 font-semibold text-[13px]">
            <i data-lucide="shield-check" class="w-4 h-4 shrink-0" style="color: var(--accent);"></i>
            <span>Aman &amp; privat — data tetap milikmu</span>
          </div>
          <ul class="gmail-trust-list">
            <li>
              <i data-lucide="check" class="w-3.5 h-3.5 shrink-0" style="color: var(--accent);"></i>
              <span><strong>Cuma baca struk berhasil</strong> (QRIS &amp; transfer masuk/keluar)</span>
            </li>
            <li>
              <i data-lucide="check" class="w-3.5 h-3.5 shrink-0" style="color: var(--accent);"></i>
              <span><strong>Nggak bisa kirim atau hapus email</strong> — hanya izin baca saja</span>
            </li>
            <li>
              <i data-lucide="check" class="w-3.5 h-3.5 shrink-0" style="color: var(--accent);"></i>
              <span><strong>Email pribadi, OTP &amp; chat</strong> nggak pernah dibuka atau disimpan</span>
            </li>
            <li>
              <i data-lucide="check" class="w-3.5 h-3.5 shrink-0" style="color: var(--accent);"></i>
              <span><strong>Bebas berhenti kapan saja</strong> lewat tombol Putuskan atau akun Google</span>
            </li>
          </ul>
        </div>

        <div class="surface-subtle flex items-center justify-between gap-2" style="padding:12px 14px;">
          <div class="min-w-0">
            <div class="text-[12px] font-medium truncate">
              ${state.settings.gmailEmail ? esc(state.settings.gmailEmail) : 'Akun Gmail belum dipilih'}
            </div>
            <div class="text-[11px]" style="color: var(--muted);">
              ${connected
                ? `Mengecek struk ${daysBack} hari terakhir${state.settings.gmailLastSync ? ' · terakhir ' + esc(state.settings.gmailLastSync) : ''}`
                : 'Sekali klik, cukup pilih akun Gmail kamu.'}
            </div>
          </div>
          <span class="badge shrink-0 ${connected ? 'badge-accent' : 'badge-warning'}">${connected ? 'Aktif' : 'Belum aktif'}</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button type="button" onclick="connectAndSyncGmail()" class="btn btn-primary w-full" ${gmailSyncBusy ? 'disabled' : ''}>
            <i data-lucide="${gmailSyncBusy ? 'refresh-cw' : (connected ? 'refresh-cw' : 'shield-check')}" class="w-4 h-4"></i>
            <span>${gmailSyncBusy ? 'Memproses...' : (connected ? 'Cek transaksi baru' : 'Hubungkan Gmail')}</span>
          </button>
          ${connected
            ? `<button type="button" onclick="disconnectGmail()" class="btn btn-secondary w-full">Putuskan dulu</button>`
            : `<button type="button" onclick="setGmailModalTab('paste')" class="btn btn-secondary w-full">Tempel manual aja</button>`
          }
        </div>

        <details class="gmail-more">
          <summary class="text-[12px] font-medium cursor-pointer" style="color: var(--text-2);">Pengaturan tambahan</summary>
          <div class="stack-8 pt-2">
            <label class="surface-subtle flex items-center justify-between gap-2 cursor-pointer" style="padding:10px 12px;">
              <span class="text-[12px]">Cek otomatis setiap 5 menit saat dibuka</span>
              <input type="checkbox" ${autoSyncOn ? 'checked' : ''} onchange="toggleGmailSetting('gmailAutoSync', this.checked)" />
            </label>
            <label class="surface-subtle flex items-center justify-between gap-2 cursor-pointer" style="padding:10px 12px;">
              <span class="text-[12px]">Langsung simpan tanpa tanya dulu</span>
              <input type="checkbox" ${autoSaveOn ? 'checked' : ''} onchange="toggleGmailSetting('gmailAutoSave', this.checked)" />
            </label>
          </div>
        </details>

        ${!connected ? `
          <div class="text-[11px] leading-relaxed" style="color: var(--muted);">
            Info: kalau muncul pesan <em>"belum terverifikasi"</em> dari Google, itu wajar selama masa uji coba — cukup klik <strong>Lanjutkan</strong>. Ragu? Pakai <strong>Tempel manual</strong> dulu aja, nggak perlu sambung akun.
          </div>
        ` : ''}
        ${!hasClientId && !devConfigured ? `
          <div class="text-[12px]" style="color: var(--muted);">
            Mode developer: isi <span class="font-mono">DEFAULT_GMAIL_CLIENT_ID</span> di <span class="font-mono">js/gmail-sync.js</span> atau lewat tab <button type="button" onclick="setGmailModalTab('setup')" class="underline font-medium" style="color: var(--text); background:none; border:none; cursor:pointer; padding:0;">Setup Dev</button>.
          </div>
        ` : ''}
      </div>
    ` : ''}

    ${gmailModalTab === 'paste' ? `
      <div class="stack-8">
        <div class="surface-subtle text-[12px] leading-relaxed" style="color: var(--text-2);">
          <strong>Tanpa perlu sambung Gmail:</strong> salin isi email bukti bayar dari <em>Livin' Mandiri, BCA, BRImo, BNI, SeaBank, GoPay, DANA,</em> atau <em>OVO</em> lalu tempel di bawah. Kalau banyak, pisahkan pakai baris <span class="font-mono">---</span>.
        </div>
        <textarea id="gmail-paste-input" rows="6" class="input-field font-mono text-[12px]" placeholder="Tempel bukti Pembayaran Berhasil / Transfer Berhasil di sini..."></textarea>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="row-8">
            <button type="button" onclick="runPasteParser(SAMPLE_LIVIN_EMAIL)" class="btn btn-ghost text-[12px]" style="min-height:40px; padding:0 12px;">Coba contoh Livin'</button>
            <button type="button" onclick="runPasteParser(SAMPLE_TRANSFER_EMAIL)" class="btn btn-ghost text-[12px]" style="min-height:40px; padding:0 12px;">Contoh Transfer</button>
          </div>
          <button type="button" onclick="runPasteParser()" class="btn btn-primary">Baca bukti bayar</button>
        </div>
      </div>
    ` : ''}

    ${gmailModalTab === 'setup' ? `
      <form onsubmit="saveGmailSetupConfig(event)" class="stack-8">
        <div class="surface-subtle stack-8 text-[12px]" style="color: var(--text-2);">
          <div class="font-semibold" style="color: var(--text);">Setup 1x Google Cloud (Gratis, mode Testing ≤100 akun)</div>
          <ol class="gmail-steps">
            <li>Buka Google Cloud Console → aktifkan <strong>Gmail API</strong>.</li>
            <li>Di <strong>OAuth consent screen</strong> pilih <em>Testing</em>, tambahkan email Gmail pemakai di <em>Test users</em>, dan tambah scope <span class="font-mono">gmail.readonly</span>.</li>
            <li>Buat <strong>OAuth Client ID (Web application)</strong> → masukkan Authorized JavaScript Origin: <span class="font-mono">${esc(originHint)}</span>.</li>
          </ol>
        </div>
        <div class="stack-8">
          <label for="gmail-client-id" class="text-[12px]" style="color: var(--text-2);">Google OAuth Client ID</label>
          <input id="gmail-client-id" type="text" value="${esc(state.settings.gmailClientId || '')}" placeholder="1234567890-xxxx.apps.googleusercontent.com" class="input-field font-mono text-[12px]" />
        </div>
        <div class="stack-8">
          <label for="gmail-days-back" class="text-[12px]" style="color: var(--text-2);">Rentang baca email ke belakang (hari)</label>
          <select id="gmail-days-back" class="input-field font-mono">
            ${[7, 14, 30, 60].map(d => `<option value="${d}" ${daysBack === d ? 'selected' : ''}>${d} hari terakhir</option>`).join('')}
          </select>
        </div>
        <div class="text-[11px]" style="color: var(--muted);">
          Token login Google hanya disimpan sementara di memori tab browser dan tidak dikirim ke server pihak ketiga.
        </div>
        <div class="row-8 justify-end pt-1">
          <button type="submit" class="btn btn-primary">Simpan pengaturan</button>
        </div>
      </form>
    ` : ''}

    ${gmailModalTab !== 'setup' ? buildPreviewListHTML() : ''}
  `;
  safeIcons();
}

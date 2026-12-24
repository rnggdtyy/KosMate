// =========================================================================
    // 1. STATE & DEFENSIVE STORAGE (kosmate_v8_state)
    // =========================================================================
    const STORAGE_KEY = 'kosmate_v8_state';
    const GEMINI_API_KEY = ''; // Opsional, kosongkan jika tidak pakai Gemini API

    const DEFAULT_EXPENSE_CATEGORIES = [
      'Makan & Minum',
      'Jajan & Kopi',
      'Transport',
      'Listrik & Air',
      'WiFi & Kuota',
      'Laundry',
      'Kos & Sewa',
      'Kuliah & Tugas',
      'Kebutuhan Kamar',
      'Hiburan & Nongkrong',
      'Lainnya'
    ];

    function getExpenseCategories(includeIncome = false) {
      const custom = Array.isArray(state?.customCategories) ? state.customCategories : [];
      const base = DEFAULT_EXPENSE_CATEGORIES.filter(c => c !== 'Lainnya');
      const merged = [];
      for (const c of [...base, ...custom]) {
        const clean = String(c || '').trim();
        if (clean && !merged.includes(clean) && clean !== 'Lainnya' && clean !== 'Pemasukan') {
          merged.push(clean);
        }
      }
      merged.push('Lainnya');
      if (includeIncome) merged.push('Pemasukan');
      return merged;
    }

    function buildCategoryOptionsHTML(selected = '', includeIncome = false) {
      const cats = getExpenseCategories(includeIncome);
      if (selected && !cats.includes(selected)) cats.unshift(selected);
      return cats.map(c => `<option value="${esc(c)}" ${selected === c ? 'selected' : ''}>${esc(c)}</option>`).join('') +
        `<option value="__ADD_NEW__">+ Tambah kategori baru...</option>`;
    }

    function handleCategorySelectChange(selectEl, wrapId) {
      if (!selectEl) return;
      const wrap = document.getElementById(wrapId);
      if (selectEl.value === '__ADD_NEW__') {
        if (wrap) {
          wrap.classList.remove('hidden');
          wrap.querySelector('input')?.focus();
        }
      } else if (wrap) {
        wrap.classList.add('hidden');
      }
    }

    function addCustomCategoryFromInline(inputId, selectId, wrapId, includeIncome = false) {
      const inp = document.getElementById(inputId);
      const sel = document.getElementById(selectId);
      const wrap = document.getElementById(wrapId);
      const name = String(inp?.value || '').trim();
      if (!name) {
        showToast('Ketik nama kategorinya dulu ya.', 'warning');
        return;
      }
      if (!Array.isArray(state.customCategories)) state.customCategories = [];
      const exists = getExpenseCategories(true).find(c => c.toLowerCase() === name.toLowerCase());
      const finalName = exists || name;
      if (!exists) {
        state.customCategories.push(name);
        saveState();
        showToast(`Kategori "${name}" berhasil ditambah.`);
      }
      if (sel) {
        sel.innerHTML = buildCategoryOptionsHTML(finalName, includeIncome);
        sel.value = finalName;
      }
      if (inp) inp.value = '';
      if (wrap) wrap.classList.add('hidden');
    }

    const DEFAULT_STATE = {
      settings: {
        userName: 'Rangga Pratama',
        userEmail: 'rangga@kosmate.id',
        userAvatar: '',
        kosName: '',
        password: 'kosmate123',
        theme: 'light',
        privacyBlur: false,
        scrollReveal: true,
        inspectSpacing: false,
        cycleDay: 9,
        cycleLength: 30,
        cycleStartDay: 1,
        paydayDate: 1,
        autoRoundUp: true,
        parentPin: '1234',
        gmailClientId: '',
        gmailDaysBack: 30,
        gmailLastSync: '',
        gmailEmail: '',
        gmailAutoSync: true,
        gmailAutoSave: false,
        leaseEndDate: '2027-01-28',
        readNotifIds: []
      },
      wallets: [
        { id: 'w_utama', name: 'Saldo utama', type: 'Utama', balance: 1720000 }
      ],
      budgets: [
        { id: 'b_makan', category: 'Makan & Minum', limit: 900000 },
        { id: 'b_trans', category: 'Transport', limit: 250000 },
        { id: 'b_listrik', category: 'Listrik & Utilitas', limit: 300000 },
        { id: 'b_laundry', category: 'Laundry', limit: 120000 },
        { id: 'b_lain', category: 'Lainnya', limit: 350000 }
      ],
      transactions: [
        { id: 'tx_1', date: '2026-12-22', title: 'Warteg Kharisma Bahari', type: 'OUT', category: 'Makan & Minum', walletId: 'w_gopay', amount: 18000 },
        { id: 'tx_2', date: '2026-12-22', title: 'Isi bensin Pertalite', type: 'OUT', category: 'Transport', walletId: 'w_tunai', amount: 25000 },
        { id: 'tx_3', date: '2026-12-21', title: 'Belanja kebutuhan kamar', type: 'OUT', category: 'Lainnya', walletId: 'w_dana', amount: 54000 },
        { id: 'tx_4', date: '2026-12-20', title: 'Laundry kiloan 3.5 kg', type: 'OUT', category: 'Laundry', walletId: 'w_tunai', amount: 24500 },
        { id: 'tx_5', date: '2026-12-18', title: 'Token listrik PLN', type: 'OUT', category: 'Listrik & Utilitas', walletId: 'w_gopay', amount: 102500 },
        { id: 'tx_6', date: '2026-12-15', title: 'Kiriman bulanan', type: 'IN', category: 'Pemasukan', walletId: 'w_mandiri', amount: 2500000 }
      ],
      bills: [
        { id: 'bill_1', name: 'Sewa Kos Bulanan', amount: 850000, dueDay: 28, paid: false },
        { id: 'bill_2', name: 'Wi-Fi Kos', amount: 100000, dueDay: 25, paid: false },
        { id: 'bill_3', name: 'Paket Data', amount: 75000, dueDay: 24, paid: true },
        { id: 'bill_4', name: 'Cicilan Monitor (3/6)', amount: 185000, dueDay: 27, paid: false }
      ],
      splits: [
        { id: 'sp_1', title: 'Makan malam kelompok proyek', total: 120000, people: 'Rangga, Dimas, Nadia, Fajar', perPerson: 30000, paid: false },
        { id: 'sp_2', title: 'Patungan galon dan tisu', total: 42000, people: 'Rangga, Bima', perPerson: 21000, paid: true }
      ],
      electricity: {
        currentKwh: 38.4,
        dailyBurn: 3.2,
        lastUpdatedDate: '',
        history: [
          { id: 'el_1', date: '2026-12-18', nominal: 100000, kwh: 66.2 },
          { id: 'el_2', date: '2026-11-28', nominal: 100000, kwh: 66.0 }
        ]
      },
      inventory: [
        { id: 'inv_1', name: 'Air Galon 19L', qty: 1, minQty: 1, unit: 'galon' },
        { id: 'inv_2', name: 'Beras 5 kg', qty: 2, minQty: 1, unit: 'karung' },
        { id: 'inv_3', name: 'Mie Instan', qty: 4, minQty: 3, unit: 'bks' },
        { id: 'inv_4', name: 'Sabun & Deterjen', qty: 1, minQty: 2, unit: 'botol' },
        { id: 'inv_5', name: 'Kopi Bubuk', qty: 2, minQty: 1, unit: 'pak' }
      ],
      warranties: [
        { id: 'war_1', name: 'Laptop Kerja 14 inci', purchaseDate: '2026-03-10', expiryDate: '2027-03-10' },
        { id: 'war_2', name: 'Monitor IPS 24 inci', purchaseDate: '2026-09-12', expiryDate: '2027-09-12' },
        { id: 'war_3', name: 'Rice Cooker Mini', purchaseDate: '2026-08-05', expiryDate: '2027-02-05' }
      ],
      laundry: [
        { id: 'ld_1', shop: 'Laundry Kiloan Cepat', weight: 3.5, cost: 24500, pickupDate: '2026-12-24', status: 'Dicuci' },
        { id: 'ld_2', shop: 'Laundry Bersih Ciputat', weight: 4.0, cost: 28000, pickupDate: '2026-12-16', status: 'Selesai' }
      ],
      savedPins: [
        { id: 'pin_1', name: 'Depot Galon Mas Anto', cat: 'Pin pribadi', lat: -6.3064, lng: 106.7570, note: 'Antar cepat Rp 21.000/galon' },
        { id: 'pin_2', name: 'Warteg Langganan Gerbang', cat: 'Pin pribadi', lat: -6.3059, lng: 106.7555, note: 'Nasi ayam sayur Rp 15.000' }
      ],
      savingsGoal: {
        name: 'Dana Darurat Kos',
        target: 1500000,
        current: 850000
      }
    };

    const FALLBACK_POIS = [
      { id: 'fb_1', name: 'Indomaret Ir. H. Juanda Ciputat', cat: 'ATM & Minimarket', lat: -6.3069, lng: 106.7558, note: 'Minimarket 24 jam · Jl. Ir. H. Juanda' },
      { id: 'fb_2', name: 'Alfamart Ciputat Raya', cat: 'ATM & Minimarket', lat: -6.3056, lng: 106.7574, note: 'Minimarket dan tarik tunai' },
      { id: 'fb_3', name: 'Warteg Kharisma Bahari Ciputat', cat: 'Makan hemat', lat: -6.3052, lng: 106.7551, note: 'Paket makan harian Rp 14.000 - Rp 18.000' },
      { id: 'fb_4', name: 'Warung Geprek UIN', cat: 'Makan hemat', lat: -6.3074, lng: 106.7568, note: 'Ayam geprek mahasiswa Rp 15.000' },
      { id: 'fb_5', name: 'Laundry Kiloan Cepat Ciputat', cat: 'Laundry', lat: -6.3048, lng: 106.7568, note: 'Cuci setrika kiloan Rp 7.000/kg' },
      { id: 'fb_6', name: 'ATM Center UIN Jakarta', cat: 'ATM & Minimarket', lat: -6.3062, lng: 106.7563, note: 'ATM Mandiri, BRI, BNI, BCA' }
    ];

    function clone(obj) {
      return JSON.parse(JSON.stringify(obj));
    }

    function loadState() {
      const def = clone(DEFAULT_STATE);
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return def;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return def;

        const merged = {
          ...def,
          ...parsed,
          settings: { ...def.settings, ...(parsed.settings || {}) },
          electricity: {
            ...def.electricity,
            ...(parsed.electricity || {}),
            history: Array.isArray(parsed.electricity?.history) ? parsed.electricity.history : def.electricity.history
          },
          savingsGoal: { ...def.savingsGoal, ...(parsed.savingsGoal || {}) }
        };

        ['wallets', 'budgets', 'transactions', 'bills', 'splits', 'inventory', 'warranties', 'laundry', 'savedPins'].forEach(k => {
          if (!Array.isArray(merged[k])) merged[k] = def[k];
        });
        // Gabungkan dompet lama (Mandiri/GoPay/DANA/Tunai) menjadi 1 total saldo utama
        if (merged.wallets.length !== 1 || merged.wallets[0]?.id !== 'w_utama') {
          const totalBal = merged.wallets.reduce((sum, w) => sum + (Number(w.balance) || 0), 0);
          merged.wallets = [{ id: 'w_utama', name: 'Saldo utama', type: 'Utama', balance: totalBal }];
        }
        return merged;
      } catch (e) {
        return def;
      }
    }

    let state = loadState();
    let activeTab = 'ringkasan';
    let activeNavGroup = 'utama';
    let sidebarSubOpen = false;
    let authMode = 'login';
    let txSearchQuery = '';
    let selectedCalYear = new Date().getFullYear();
    let selectedCalMonth = new Date().getMonth();
    let selectedCalDay = new Date().getDate();
    let analyticsChartTab = 'kategori';
    let simBuyAmount = 50000;

    // Radar state
    let radarMap = null;
    let radarCircle = null;
    let radarMarkers = {};
    let radarCenter = { lat: -6.3065, lng: 106.7564 };
    let radarRadiusKm = 3;
    let radarLayer = 'street';
    let radarCategory = 'Semua';
    let radarAutoScan = false;
    let radarExpanded = false;
    let radarLivePOIs = [];
    let radarSelectedId = null;
    let radarGeoTried = false;
    let radarStatusMsg = 'Menampilkan titik sekitar Ciputat. Klik Scan area ini untuk data langsung.';
    let radarDebounceTimer = null;
    let radarResizeObs = null;

    // Scroll Reveal state
    let revealObserver = null;
    let revealFailsafeTimer = null;

    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {}
      if (typeof pushStateToSupabaseDebounced === 'function') pushStateToSupabaseDebounced();
    }

    // =========================================================================
    // 2. UTILITIES, FORMATTERS & FINANCIAL CALCULATIONS
    // =========================================================================
    function esc(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function fmtRpPlain(amount) {
      const n = Math.round(Number(amount) || 0);
      const sign = n < 0 ? '-' : '';
      return `${sign}Rp ${Math.abs(n).toLocaleString('id-ID')}`;
    }

    function fmtRp(amount) {
      return `<span class="money-val font-mono tabular">${esc(fmtRpPlain(amount))}</span>`;
    }

    function todayISO() {
      const d = new Date();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }

    function safeIcons() {
      try {
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
          window.lucide.createIcons();
        }
      } catch (e) {}
    }

    function showToast(message, type = 'accent') {
      const container = document.getElementById('toast-container');
      if (!container) return;
      const el = document.createElement('div');
      const dotColor = type === 'danger' ? 'var(--danger)' : (type === 'warning' ? 'var(--warning)' : 'var(--accent)');
      el.className = 'surface-card pointer-events-auto flex items-center gap-2 text-[13px] shadow-md';
      el.style.padding = '12px 16px';
      el.innerHTML = `
        <span class="w-2 h-2 rounded-full shrink-0" style="background-color:${dotColor};"></span>
        <span>${esc(message)}</span>
      `;
      container.appendChild(el);
      setTimeout(() => {
        el.style.opacity = '0';
        el.style.transition = 'opacity 200ms ease';
        setTimeout(() => el.remove(), 220);
      }, 2800);
    }

    function copyToClipboard(text, successMsg = 'Teks berhasil disalin.') {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast(successMsg);
      } catch (e) {
        showToast('Gagal menyalin teks.', 'danger');
      }
    }

    function getTotalBalance() {
      return state.wallets.reduce((sum, w) => sum + (Number(w.balance) || 0), 0);
    }

    function getUnpaidBillsTotal() {
      return state.bills.filter(b => !b.paid).reduce((sum, b) => sum + (Number(b.amount) || 0), 0);
    }

    function getRemainingDays() {
      const payday = Math.min(31, Math.max(1, Number(state.settings.paydayDate) || 1));
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
      // Hitung tanggal kiriman/gajian berikutnya dari tanggal hari ini
      let targetYear = now.getFullYear();
      let targetMonth = now.getMonth();
      if (now.getDate() >= payday) {
        targetMonth += 1;
        if (targetMonth > 11) {
          targetMonth = 0;
          targetYear += 1;
        }
      }
      const maxD = new Date(targetYear, targetMonth + 1, 0).getDate();
      const target = new Date(targetYear, targetMonth, Math.min(payday, maxD), 12, 0, 0);
      return Math.max(1, Math.round((target - today) / 86400000));
    }

    function getSafeToSpend() {
      const free = getTotalBalance() - getUnpaidBillsTotal();
      if (free <= 0) return 0;
      return Math.floor(free / getRemainingDays());
    }

    function getMonthlyIncome() {
      return state.transactions.filter(t => t.type === 'IN').reduce((s, t) => s + (Number(t.amount) || 0), 0);
    }

    function getMonthlyExpense() {
      return state.transactions.filter(t => t.type === 'OUT').reduce((s, t) => s + (Number(t.amount) || 0), 0);
    }

    function getCategorySpentMap() {
      const map = {};
      state.transactions.filter(t => t.type === 'OUT').forEach(t => {
        const cat = t.category || 'Lainnya';
        map[cat] = (map[cat] || 0) + (Number(t.amount) || 0);
      });
      return map;
    }

    function walletOptionsHTML(selectedId = '') {
      const defId = selectedId || state.wallets[0]?.id || '';
      return state.wallets.map(w =>
        `<option value="${w.id}" ${w.id === defId ? 'selected' : ''}>${esc(w.name)} (${fmtRpPlain(w.balance)})</option>`
      ).join('');
    }

    function getEstimatedKwhInfo() {
      const baseKwh = Math.max(0, Number(state.electricity.currentKwh) || 0);
      const burn = Math.max(0.1, Number(state.electricity.dailyBurn) || 3.2);
      const lastDateStr = state.electricity.lastUpdatedDate || todayISO();
      const todayDate = new Date(todayISO() + 'T12:00:00');
      const lastDate = new Date(lastDateStr + 'T12:00:00');
      const rawDiff = isNaN(lastDate.getTime()) ? 0 : Math.floor((todayDate - lastDate) / 86400000);
      const daysElapsed = Math.max(0, rawDiff);
      const usedSince = Number((daysElapsed * burn).toFixed(1));
      const estKwh = Math.max(0, Number((baseKwh - usedSince).toFixed(1)));
      const estDays = Math.floor(estKwh / burn);
      return { baseKwh, burn, lastDateStr, daysElapsed, usedSince, estKwh, estDays };
    }

    function parseInstallmentInfo(name) {
      const m = String(name || '').match(/\((\d+)\s*\/\s*(\d+)\)/);
      if (!m) return null;
      const cur = Number(m[1]);
      const total = Number(m[2]);
      if (!cur || !total || cur > total) return null;
      const next = Math.min(total, cur + 1);
      const hasNext = cur < total;
      const nextName = String(name).replace(/\(\d+\s*\/\s*\d+\)/, `(${next}/${total})`);
      return { cur, total, next, hasNext, nextName };
    }

    function diffDaysFromToday(isoDate) {
      if (!isoDate) return null;
      const target = new Date(isoDate + 'T12:00:00');
      const today = new Date(todayISO() + 'T12:00:00');
      if (isNaN(target.getTime())) return null;
      return Math.round((target - today) / 86400000);
    }

    function addDaysISO(isoDate, days) {
      const d = new Date((isoDate || todayISO()) + 'T12:00:00');
      if (isNaN(d.getTime())) return todayISO();
      d.setDate(d.getDate() + days);
      return toLocalISO(d);
    }

    function getBillNextDueISO(bill) {
      if (!bill) return todayISO();
      if (bill.cycle === 'weekly' && bill.nextDueDate) return bill.nextDueDate;
      const now = new Date();
      const y = now.getFullYear();
      const m = now.getMonth();
      const maxD = new Date(y, m + 1, 0).getDate();
      const day = Math.min(maxD, Math.max(1, Number(bill.dueDay) || 1));
      return `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }

    function formatFullDateID(dateObj = new Date()) {
      const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
      return `${days[dateObj.getDay()]}, ${dateObj.getDate()} ${months[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
    }

    function getGreetingText() {
      const h = new Date().getHours();
      const firstName = String(state.settings.userName || 'Rangga').trim().split(/\s+/)[0];
      let greet = 'Selamat malam';
      if (h >= 4 && h < 11) greet = 'Selamat pagi';
      else if (h >= 11 && h < 15) greet = 'Selamat siang';
      else if (h >= 15 && h < 18) greet = 'Selamat sore';
      return `${greet}, ${firstName}`;
    }

    function getActiveNotifications() {
      const list = [];
      const readIds = Array.isArray(state.settings.readNotifIds) ? state.settings.readNotifIds : [];

      // 1. Tagihan & langganan (bulanan maupun mingguan)
      state.bills.filter(b => !b.paid).forEach(b => {
        const dueISO = getBillNextDueISO(b);
        const diff = diffDaysFromToday(dueISO);
        if (diff !== null && diff <= 3) {
          const isWeekly = b.cycle === 'weekly';
          let badge = diff < 0 ? 'Terlambat' : (diff === 0 ? 'Hari ini' : (diff === 1 ? 'Besok' : `${diff} hari lagi`));
          list.push({
            id: `notif_bill_${b.id}_${dueISO}`,
            tab: 'tagihan',
            title: b.name,
            detail: `${isWeekly ? 'Langganan mingguan' : 'Tagihan rutin'} · ${fmtRpPlain(b.amount)}`,
            badge,
            level: diff <= 0 ? 'danger' : 'warning',
            priority: diff <= 0 ? 1 : 2
          });
        }
      });

      // 2. Laundry siap diambil / mendekati jadwal ambil
      state.laundry.filter(ld => ld.status !== 'Selesai').forEach(ld => {
        const diff = diffDaysFromToday(ld.pickupDate);
        if (ld.status === 'Siap diambil' || (diff !== null && diff <= 1)) {
          list.push({
            id: `notif_ld_${ld.id}_${ld.status}`,
            tab: 'laundry',
            title: `Laundry: ${ld.shop}`,
            detail: ld.status === 'Siap diambil' ? 'Cucian sudah siap diambil' : `Jadwal ambil ${ld.pickupDate} (${ld.weight} kg)`,
            badge: ld.status === 'Siap diambil' ? 'Siap' : (diff !== null && diff <= 0 ? 'Hari ini' : 'Besok'),
            level: ld.status === 'Siap diambil' || (diff !== null && diff <= 0) ? 'warning' : 'accent',
            priority: 2
          });
        }
      });

      // 3. Token listrik kritis (<= 4 hari)
      const kwhInfo = getEstimatedKwhInfo();
      if (kwhInfo.estDays <= 4) {
        list.push({
          id: `notif_kwh_${todayISO()}_${Math.round(kwhInfo.estKwh)}`,
          tab: 'listrik',
          title: `Token listrik menipis (${kwhInfo.estKwh.toFixed(1)} kWh)`,
          detail: `Perkiraan cukup ${kwhInfo.estDays} hari lagi`,
          badge: kwhInfo.estDays <= 1 ? 'Kritis' : `${kwhInfo.estDays} hari`,
          level: 'danger',
          priority: 1
        });
      }

      // 4. Daftar belanja belum dibeli
      const pendingBuy = state.inventory.filter(i => !i.bought);
      if (pendingBuy.length > 0) {
        list.push({
          id: `notif_buy_${pendingBuy.length}_${pendingBuy[0].id}`,
          tab: 'stok',
          title: `${pendingBuy.length} barang di daftar belanja`,
          detail: pendingBuy.slice(0, 4).map(s => s.name).join(', '),
          badge: 'Belanja',
          level: 'warning',
          priority: 3
        });
      }

      // 5. Garansi mendekati habis (<= 14 hari)
      state.warranties.forEach(w => {
        const diff = diffDaysFromToday(w.expiryDate);
        if (diff !== null && diff >= 0 && diff <= 14) {
          list.push({
            id: `notif_war_${w.id}_${w.expiryDate}`,
            tab: 'stok',
            title: `Garansi segera habis: ${w.name}`,
            detail: `Berakhir ${w.expiryDate}`,
            badge: diff === 0 ? 'Hari ini' : `${diff} hari`,
            level: 'warning',
            priority: 3
          });
        }
      });

      // 6. Kontrak sewa kos (<= 30 hari)
      const leaseDiff = diffDaysFromToday(state.settings.leaseEndDate);
      if (leaseDiff !== null && leaseDiff <= 30) {
        list.push({
          id: `notif_lease_${state.settings.leaseEndDate}`,
          tab: 'kalender',
          title: 'Kontrak sewa kos segera berakhir',
          detail: `Jatuh tempo ${state.settings.leaseEndDate}`,
          badge: leaseDiff < 0 ? 'Lewat' : (leaseDiff === 0 ? 'Hari ini' : `${leaseDiff} hari`),
          level: leaseDiff <= 7 ? 'danger' : 'warning',
          priority: leaseDiff <= 7 ? 1 : 3
        });
      }

      // 7. Patungan belum beres
      const openSplits = state.splits.filter(s => !s.paid);
      if (openSplits.length > 0) {
        list.push({
          id: `notif_split_${openSplits.length}_${openSplits[0].id}`,
          tab: 'patungan',
          title: `${openSplits.length} patungan menunggu lunas`,
          detail: openSplits.map(s => s.title).join(', '),
          badge: 'Patungan',
          level: 'accent',
          priority: 4
        });
      }

      return list
        .map(n => ({ ...n, unread: !readIds.includes(n.id) }))
        .sort((a, b) => Number(b.unread) - Number(a.unread) || a.priority - b.priority);
    }

    function updateNotifBadge() {
      const badge = document.getElementById('notif-badge');
      if (!badge) return;
      const unreadCount = getActiveNotifications().filter(n => n.unread).length;
      if (unreadCount > 0) {
        badge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
      // Sinkronkan angka notif di sidebar juga
      document.querySelectorAll('.sidebar-count-pill').forEach(el => {
        if (unreadCount > 0) {
          el.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
          el.style.display = 'inline-block';
        } else {
          el.style.display = 'none';
        }
      });
    }

    function markAllNotifsRead() {
      const allIds = getActiveNotifications().map(n => n.id);
      state.settings.readNotifIds = Array.from(new Set([...(state.settings.readNotifIds || []), ...allIds]));
      saveState();
      updateNotifBadge();
      openNotifModal();
      showToast('Semua notifikasi ditandai sudah dibaca.');
    }

    function openNotifItem(id, tab) {
      const readIds = Array.isArray(state.settings.readNotifIds) ? state.settings.readNotifIds : [];
      if (!readIds.includes(id)) {
        readIds.push(id);
        state.settings.readNotifIds = readIds;
        saveState();
      }
      closeModal();
      navigateTo(tab || 'ringkasan');
    }

    async function enableBrowserNotifs() {
      if (typeof Notification === 'undefined') {
        showToast('Browser ini belum mendukung notifikasi desktop.', 'warning');
        return;
      }
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        const urgent = getActiveNotifications().filter(n => n.priority <= 2);
        new Notification('KosMate — Pengingat aktif', {
          body: urgent.length > 0 ? `Ada ${urgent.length} pengingat penting menunggu.` : 'KosMate akan mengingatkan tagihan & langgananmu.'
        });
        showToast('Notifikasi browser aktif.');
      } else {
        showToast('Izin notifikasi ditolak di browser.', 'warning');
      }
    }

    function openNotifModal() {
      const items = getActiveNotifications();
      const unreadCount = items.filter(n => n.unread).length;
      openModal(`
        <div class="flex items-start justify-between gap-2">
          <div>
            <h3 class="text-[16px] font-semibold">Notifikasi &amp; pengingat</h3>
            <p class="text-[12px] mt-0.5" style="color: var(--muted);">${unreadCount > 0 ? `${unreadCount} pengingat belum dibaca` : 'Semua pengingat sudah dibaca'}</p>
          </div>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <div class="stack-8 max-h-[340px] overflow-y-auto">
          ${items.length === 0
            ? `<div class="surface-subtle text-[13px]" style="color: var(--accent);">Semua aman! Tidak ada tagihan, langganan mingguan, atau stok yang perlu diingatkan.</div>`
            : items.map(n => `
              <div class="notif-row ${n.unread ? 'is-unread' : ''}">
                <div class="min-w-0">
                  <div class="row-8">
                    <span class="font-medium text-[13px]">${esc(n.title)}</span>
                    <span class="badge ${n.level === 'danger' ? 'badge-danger' : (n.level === 'warning' ? 'badge-warning' : 'badge-accent')}">${esc(n.badge)}</span>
                  </div>
                  <div class="text-[12px] mt-1" style="color: var(--muted);">${esc(n.detail)}</div>
                </div>
                <button type="button" onclick="openNotifItem('${esc(n.id)}', '${esc(n.tab)}')" class="btn btn-secondary shrink-0" style="min-height:36px; padding:0 12px; font-size:12px;">Buka</button>
              </div>
            `).join('')
          }
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t" style="border-color: var(--border);">
          <button type="button" onclick="enableBrowserNotifs()" class="btn btn-ghost text-[12px]" style="min-height:40px; padding:0 12px;">
            <i data-lucide="bell-ring" class="w-4 h-4"></i>
            <span>Aktifkan notif browser</span>
          </button>
          <button type="button" onclick="markAllNotifsRead()" class="btn btn-secondary" ${unreadCount === 0 ? 'disabled' : ''}>Tandai dibaca semua</button>
        </div>
      `);
    }

    function recordTransaction(tx) {
      state.transactions.unshift(tx);
      const wallet = state.wallets.find(w => w.id === tx.walletId) || state.wallets[0];
      if (wallet) {
        const delta = tx.type === 'IN' ? (Number(tx.amount) || 0) : -(Number(tx.amount) || 0);
        wallet.balance = (Number(wallet.balance) || 0) + delta;
      }
      saveState();
    }

    function formatShortDateID(dateObj) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      return `${dateObj.getDate()} ${months[dateObj.getMonth()]}`;
    }

    function formatShortRp(n) {
      const val = Number(n) || 0;
      if (val >= 1000000) return (val / 1000000).toFixed(1).replace('.', ',') + 'jt';
      if (val >= 1000) return Math.round(val / 1000) + 'rb';
      return String(Math.round(val));
    }

    function toLocalISO(d) {
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function getLast7DaysSummary() {
      const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
      const baseDate = new Date('2026-12-22T12:00:00');
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(baseDate);
        d.setDate(baseDate.getDate() - i);
        const iso = toLocalISO(d);
        const dayTx = state.transactions.filter(t => t.type === 'OUT' && t.date === iso);
        const dailyOnly = dayTx.filter(t => (Number(t.amount) || 0) < 300000 && t.category !== 'Listrik & Utilitas');
        const fixedOnly = dayTx.filter(t => (Number(t.amount) || 0) >= 300000 || t.category === 'Listrik & Utilitas');
        days.push({
          iso,
          label: i === 0 ? 'Hari ini' : dayNames[d.getDay()],
          shortDate: formatShortDateID(d),
          spend: dailyOnly.reduce((s, t) => s + (Number(t.amount) || 0), 0),
          bill: fixedOnly.reduce((s, t) => s + (Number(t.amount) || 0), 0),
          count: dayTx.length,
          today: i === 0
        });
      }
      return days;
    }

    function buildDailyBarSVG() {
      const safeDaily = Math.max(10000, getSafeToSpend());
      const days = getLast7DaysSummary();
      const maxVal = Math.max(safeDaily * 1.45, ...days.map(d => d.spend), 50000);
      const w = 560, h = 172, padL = 48, padR = 14, padT = 18, padB = 28;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const yOf = (v) => padT + plotH * (1 - v / maxVal);
      const yLimit = yOf(safeDaily);
      const step = plotW / days.length;
      const totalWeekDaily = days.reduce((s, d) => s + d.spend, 0);

      const barsHtml = days.map((d, idx) => {
        const xc = padL + step * idx + step / 2;
        const bw = 32;
        const bx = xc - bw / 2;
        const by = yOf(d.spend);
        const bh = Math.max(d.spend > 0 ? 5 : 2, padT + plotH - by);
        const isOver = d.spend > safeDaily * 1.02;
        const fill = isOver ? 'var(--warning)' : (d.today ? 'var(--chart-bar-today)' : 'var(--chart-bar)');
        const tip = `${d.label} (${d.shortDate}): ${fmtRpPlain(d.spend)}${d.bill > 0 ? ' + Tagihan/Utilitas ' + fmtRpPlain(d.bill) : ''}`;
        return `
          <g class="chart-bar-hit">
            <title>${esc(tip)}</title>
            ${d.today ? `<rect x="${bx}" y="${yLimit}" width="${bw}" height="${Math.max(0, padT + plotH - yLimit)}" rx="5" fill="var(--chart-soft)" stroke="var(--muted)" stroke-dasharray="3 2" stroke-width="1" />` : ''}
            <rect class="bar-fill" x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="5" fill="${fill}" opacity="${d.today ? '1' : '0.84'}" />
            ${d.bill > 0 ? `<circle cx="${xc}" cy="${padT + 4}" r="3.5" fill="var(--text-2)" /><text x="${xc + 6}" y="${padT + 7}" font-size="9.5" fill="var(--muted)" font-family="JetBrains Mono, monospace">Kos</text>` : ''}
            <text x="${xc}" y="${h - 8}" text-anchor="middle" font-size="10.5" font-weight="${d.today ? '600' : '400'}" fill="${d.today ? 'var(--text)' : 'var(--muted)'}">${d.label}</text>
          </g>
        `;
      }).join('');

      return `
        <div class="stack-8">
          <div class="flex flex-wrap items-center justify-between gap-2 text-[12px]" style="color: var(--text-2);">
            <div class="chart-legend">
              <span class="inline-flex items-center gap-1.5"><span class="chart-dot" style="background-color: var(--chart-bar);"></span><span>Aman</span></span>
              <span class="inline-flex items-center gap-1.5"><span class="chart-dot" style="background-color: var(--chart-bar-today);"></span><span>Hari ini</span></span>
              <span class="inline-flex items-center gap-1.5"><span class="chart-dot" style="background-color: var(--warning);"></span><span>Lewat batas</span></span>
            </div>
            <span class="font-mono">7 hari: ${fmtRp(totalWeekDaily)}</span>
          </div>
          <div class="w-full overflow-x-auto">
            <svg viewBox="0 0 ${w} ${h}" class="w-full h-auto" role="img" aria-label="Grafik ritme jajan 7 hari">
              <rect x="${padL}" y="${yLimit}" width="${plotW}" height="${Math.max(0, padT + plotH - yLimit)}" fill="var(--chart-soft)" rx="4" />
              <line x1="${padL}" y1="${padT}" x2="${w - padR}" y2="${padT}" stroke="var(--border)" stroke-width="1" />
              <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="var(--border-strong)" stroke-width="1" />
              <text x="${padL - 6}" y="${padT + 4}" text-anchor="end" font-size="10" fill="var(--muted)" font-family="JetBrains Mono, monospace">${formatShortRp(maxVal)}</text>
              <text x="${padL - 6}" y="${yLimit + 3}" text-anchor="end" font-size="10" font-weight="600" fill="var(--text)" font-family="JetBrains Mono, monospace">${formatShortRp(safeDaily)}</text>
              <text x="${padL - 6}" y="${padT + plotH + 3}" text-anchor="end" font-size="10" fill="var(--muted)" font-family="JetBrains Mono, monospace">0</text>
              <line x1="${padL}" y1="${yLimit}" x2="${w - padR}" y2="${yLimit}" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="5 4" />
              ${barsHtml}
            </svg>
          </div>
          <div class="chart-tooltip-row">
            <span>Batas aman harian: <strong class="font-mono">${fmtRp(safeDaily)}/hari</strong></span>
            <span>Tagihan &amp; token listrik dipisah otomatis</span>
          </div>
        </div>
      `;
    }

    function buildDailyGaugeSVG() {
      const safeDaily = Math.max(10000, getSafeToSpend());
      const todayIso = '2026-12-22';
      const todaySpent = state.transactions
        .filter(t => t.type === 'OUT' && t.date === todayIso)
        .reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const remain = safeDaily - todaySpent;
      const isOver = remain < 0;
      const pct = Math.min(1, todaySpent / safeDaily);
      const r = 78, cx = 130, cy = 100;
      const circ = Math.PI * r;
      const dash = pct * circ;
      const arcColor = isOver ? 'var(--warning)' : 'var(--chart-bar-today)';

      return `
        <div class="gauge-layout">
          <svg viewBox="0 0 260 124" class="w-full max-w-[260px] h-auto" role="img" aria-label="Gauge jatah aman hari ini">
            <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="var(--chart-track)" stroke-width="16" stroke-linecap="round" />
            <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="${arcColor}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}" />
            <text x="${cx}" y="${cy - 22}" text-anchor="middle" font-size="10.5" fill="var(--muted)">${isOver ? 'Lewat jatah hari ini' : 'Sisa aman hari ini'}</text>
            <text x="${cx}" y="${cy + 1}" text-anchor="middle" font-size="17" font-weight="600" fill="${isOver ? 'var(--warning)' : 'var(--text)'}" font-family="JetBrains Mono, monospace">${fmtRpPlain(Math.abs(remain))}</text>
            <text x="${cx - r}" y="${cy + 18}" text-anchor="middle" font-size="9.5" fill="var(--muted)" font-family="JetBrains Mono, monospace">0</text>
            <text x="${cx + r}" y="${cy + 18}" text-anchor="middle" font-size="9.5" fill="var(--muted)" font-family="JetBrains Mono, monospace">${formatShortRp(safeDaily)}</text>
          </svg>
          <div class="gauge-stats">
            <div class="surface-subtle">
              <div class="text-[11px]" style="color: var(--muted);">Terpakai hari ini</div>
              <div class="font-semibold font-mono text-[13px]" style="color:${isOver ? 'var(--warning)' : 'var(--text)'};">${fmtRp(todaySpent)}</div>
            </div>
            <div class="surface-subtle">
              <div class="text-[11px]" style="color: var(--muted);">Pemakaian</div>
              <div class="font-semibold font-mono text-[13px]">${Math.round(pct * 100)}% dari jatah</div>
            </div>
          </div>
        </div>
      `;
    }

    function buildProjectionSVG() {
      const freeStart = Math.max(0, getTotalBalance() - getUnpaidBillsTotal());
      const daysPassed = Math.max(1, Number(state.settings.cycleDay) || 9);
      const remDays = getRemainingDays();
      const pureDailyOut = state.transactions
        .filter(t => t.type === 'OUT' && (Number(t.amount) || 0) < 300000 && t.category !== 'Listrik & Utilitas')
        .reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const avgDaily = Math.max(10000, Math.round((pureDailyOut > 0 ? pureDailyOut : getMonthlyExpense()) / Math.max(1, daysPassed)));
      const safeDaily = Math.max(10000, getSafeToSpend());
      const steps = 6;
      const w = 560, h = 186, padL = 50, padR = 18, padT = 18, padB = 30;
      const innerW = w - padL - padR;
      const innerH = h - padT - padB;
      const maxY = Math.max(freeStart, 200000);
      const baseDate = new Date('2026-12-22T12:00:00');

      const safePts = [];
      const actualPts = [];
      const labels = [];

      for (let i = 0; i <= steps; i++) {
        const frac = i / steps;
        const dOffset = Math.round(remDays * frac);
        const dt = new Date(baseDate);
        dt.setDate(baseDate.getDate() + dOffset);
        const x = padL + innerW * frac;
        const valSafe = Math.max(0, freeStart - safeDaily * dOffset);
        const valActual = Math.max(0, freeStart - avgDaily * dOffset);
        const ySafe = padT + innerH * (1 - valSafe / maxY);
        const yActual = padT + innerH * (1 - valActual / maxY);
        safePts.push(`${x.toFixed(1)},${ySafe.toFixed(1)}`);
        actualPts.push(`${x.toFixed(1)},${yActual.toFixed(1)}`);
        labels.push({ x, text: i === 0 ? 'Hari ini' : formatShortDateID(dt), isEnd: i === steps });
      }

      const endActual = Math.max(0, freeStart - avgDaily * remDays);
      const areaD = `M ${actualPts[0]} L ${actualPts.slice(1).join(' L ')} L ${(padL + innerW).toFixed(1)},${(padT + innerH).toFixed(1)} L ${padL.toFixed(1)},${(padT + innerH).toFixed(1)} Z`;

      return `
        <div class="stack-8">
          <div class="flex flex-wrap items-center justify-between gap-2 text-[12px]" style="color: var(--text-2);">
            <div class="chart-legend">
              <span class="inline-flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full" style="background-color: var(--chart-bar-today);"></span>
                <span>Laju jajan (${fmtRpPlain(avgDaily)}/hari)</span>
              </span>
              <span class="inline-flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full" style="background-color: var(--muted);"></span>
                <span>Batas aman (${fmtRpPlain(safeDaily)}/hari)</span>
              </span>
            </div>
            <span class="font-mono">Sisa akhir siklus: ${fmtRp(endActual)}</span>
          </div>
          <div class="w-full overflow-x-auto">
            <svg viewBox="0 0 ${w} ${h}" class="w-full h-auto" role="img" aria-label="Grafik runway saldo 30 hari">
              <line x1="${padL}" y1="${padT}" x2="${w - padR}" y2="${padT}" stroke="var(--border)" stroke-dasharray="3 3" />
              <line x1="${padL}" y1="${padT + innerH / 2}" x2="${w - padR}" y2="${padT + innerH / 2}" stroke="var(--border)" stroke-dasharray="3 3" />
              <line x1="${padL}" y1="${padT + innerH}" x2="${w - padR}" y2="${padT + innerH}" stroke="var(--border-strong)" />
              <text x="${padL - 8}" y="${padT + 4}" text-anchor="end" font-size="10" fill="var(--muted)" font-family="JetBrains Mono, monospace">${formatShortRp(maxY)}</text>
              <text x="${padL - 8}" y="${padT + innerH / 2 + 3}" text-anchor="end" font-size="10" fill="var(--muted)" font-family="JetBrains Mono, monospace">${formatShortRp(maxY / 2)}</text>
              <text x="${padL - 8}" y="${padT + innerH + 3}" text-anchor="end" font-size="10" fill="var(--muted)" font-family="JetBrains Mono, monospace">0</text>
              <path d="${areaD}" fill="var(--chart-soft)" />
              <polyline fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="5 4" points="${safePts.join(' ')}" />
              <polyline fill="none" stroke="var(--chart-bar-today)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${actualPts.join(' ')}" />
              <circle cx="${padL}" cy="${padT}" r="4.5" fill="var(--surface)" stroke="var(--chart-bar-today)" stroke-width="2.5" />
              ${labels.map(lb => `<text x="${lb.x.toFixed(1)}" y="${h - 8}" text-anchor="middle" font-size="10.5" font-weight="${lb.isEnd ? '600' : '400'}" fill="${lb.isEnd ? 'var(--text)' : 'var(--muted)'}" font-family="JetBrains Mono, monospace">${lb.text}</text>`).join('')}
            </svg>
          </div>
        </div>
      `;
    }

    function resetLocalData() {
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Reset data lokal?</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <p class="text-[13px]" style="color: var(--text-2);">Seluruh transaksi, dompet, tagihan, dan pengaturan akan dikembalikan ke data awal KosMate.</p>
        <div class="row-8 justify-end pt-2">
          <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
          <button type="button" onclick="confirmResetLocalData()" class="btn btn-danger">Ya, reset data</button>
        </div>
      `);
    }

    function confirmResetLocalData() {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      state = clone(DEFAULT_STATE);
      saveState();
      applyVisualSettings();
      closeModal();
      showToast('Data lokal dikembalikan ke pengaturan awal.');
      navigateTo(activeTab);
    }

    // =========================================================================
    // 3. VISUAL SETTINGS & AUTHENTICATION
    // =========================================================================
    function applyVisualSettings() {
      const isDark = state.settings.theme === 'dark';
      document.documentElement.classList.toggle('dark', isDark);
      document.documentElement.classList.toggle('light', !isDark);
      document.body.classList.toggle('privacy-blur', !!state.settings.privacyBlur);
      document.body.classList.toggle('inspect-spacing', !!state.settings.inspectSpacing);

      const themeIcon = isDark ? 'sun' : 'moon';
      const btnTheme = document.getElementById('btn-theme');
      const btnLoginTheme = document.getElementById('btn-login-theme');
      if (btnTheme) btnTheme.innerHTML = `<i data-lucide="${themeIcon}" class="w-4 h-4"></i>`;
      if (btnLoginTheme) btnLoginTheme.innerHTML = `<i data-lucide="${themeIcon}" class="w-4 h-4"></i>`;

      const btnPrivacy = document.getElementById('btn-privacy');
      if (btnPrivacy) {
        btnPrivacy.innerHTML = `<i data-lucide="${state.settings.privacyBlur ? 'eye-off' : 'eye'}" class="w-4 h-4"></i>`;
      }

      const nameEl = document.getElementById('sidebar-user-name');
      const emailEl = document.getElementById('sidebar-user-email');
      const displayName = state.settings.userName || 'Rangga Pratama';
      const displayEmail = state.settings.userEmail || 'rangga@kosmate.id';
      if (nameEl) nameEl.textContent = displayName;
      if (emailEl) emailEl.textContent = displayEmail;

      updateAvatarElements(displayName);
      updateNotifBadge();
      safeIcons();
    }

    function getUserInitials(name) {
      const parts = String(name || 'KM').trim().split(/\s+/).filter(Boolean);
      if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
      return (parts[0] || 'KM').slice(0, 2).toUpperCase();
    }

    function getEffectiveAvatarSrc() {
      const localPic = state.settings.localAvatarData || '';
      if (localPic && /^data:image\//i.test(localPic)) return localPic;
      const pic = state.settings.userAvatar || '';
      if (pic && /^https?:\/\//i.test(pic)) return pic;
      return '';
    }

    function renderAvatarContent(el, name) {
      if (!el) return;
      const src = getEffectiveAvatarSrc();
      if (src) {
        el.innerHTML = `<img src="${esc(src)}" alt="${esc(name)}" referrerpolicy="no-referrer" />`;
      } else {
        el.textContent = getUserInitials(name);
      }
    }

    function handleLocalAvatarUpload(file) {
      if (!file || !file.type.startsWith('image/')) {
        showToast('Pilih file gambar ya (JPG/PNG).', 'warning');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          try {
            const size = 256;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            const minSide = Math.min(img.width, img.height);
            const sx = (img.width - minSide) / 2;
            const sy = (img.height - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
            state.settings.localAvatarData = canvas.toDataURL('image/jpeg', 0.85);
            saveState();
            updateAvatarElements(state.settings.userName || 'Rangga Pratama');
            showToast('Foto profil web diperbarui (tersimpan di browser ini).');
            navigateTo('profil');
          } catch (e) {
            showToast('Gagal memproses foto.', 'danger');
          }
        };
        img.onerror = () => showToast('Foto tidak bisa dibaca.', 'danger');
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    }

    function removeLocalAvatar() {
      state.settings.localAvatarData = '';
      saveState();
      updateAvatarElements(state.settings.userName || 'Rangga Pratama');
      showToast('Foto lokal dihapus.');
      navigateTo('profil');
    }

    function updateAvatarElements(name) {
      const railBtn = document.getElementById('rail-avatar-btn');
      const sideAv = document.getElementById('sidebar-user-avatar');
      if (railBtn) {
        railBtn.classList.toggle('is-active', activeTab === 'profil');
        railBtn.title = `${name} — Profil & pengaturan`;
      }
      renderAvatarContent(sideAv, name);
    }

    function toggleTheme() {
      state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyVisualSettings();
    }

    function togglePrivacyBlur() {
      state.settings.privacyBlur = !state.settings.privacyBlur;
      saveState();
      applyVisualSettings();
      showToast(state.settings.privacyBlur ? 'Mode privasi aktif.' : 'Nominal ditampilkan.');
    }

    function setAuthMode(mode) {
      authMode = mode === 'register' ? 'register' : 'login';
      const isReg = authMode === 'register';
      const heading = document.getElementById('auth-heading');
      const hint = document.getElementById('auth-switch-hint');
      const action = document.getElementById('auth-switch-action');
      const tail = document.getElementById('auth-switch-tail');
      const nameWrap = document.getElementById('auth-name-wrap');
      const confirmWrap = document.getElementById('auth-confirm-wrap');
      const submitBtn = document.getElementById('auth-submit-btn');
      const googleTxt = document.getElementById('btn-google-auth-text');
      const forgotWrap = document.getElementById('auth-forgot-wrap');
      const errEl = document.getElementById('auth-error');

      if (heading) heading.textContent = isReg ? 'Buat akun KosMate' : 'Selamat datang kembali';
      if (hint) hint.textContent = isReg ? 'Sudah punya akun?' : 'Belum punya akun?';
      if (action) action.textContent = isReg ? 'Masuk di sini' : 'Buat akun baru sekarang';
      if (tail) tail.textContent = isReg ? ' untuk lanjut ke buku kasmu.' : ', prosesnya kurang dari satu menit.';
      if (nameWrap) nameWrap.classList.toggle('hidden', !isReg);
      if (confirmWrap) confirmWrap.classList.toggle('hidden', !isReg);
      if (submitBtn) submitBtn.textContent = isReg ? 'Daftar sekarang' : 'Masuk sekarang';
      if (googleTxt) googleTxt.textContent = isReg ? 'Daftar dengan Google' : 'Masuk dengan Google';
      if (forgotWrap) forgotWrap.classList.toggle('hidden', isReg);
      if (errEl) {
        errEl.textContent = '';
        errEl.classList.add('hidden');
      }
    }

    function showAuthError(msg) {
      const errEl = document.getElementById('auth-error');
      if (!errEl) return;
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
    }

    function toggleAuthPassword() {
      const inp = document.getElementById('auth-password');
      const btn = document.getElementById('btn-toggle-pass');
      if (!inp || !btn) return;
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      btn.innerHTML = `<i data-lucide="${show ? 'eye-off' : 'eye'}" class="w-4 h-4"></i>`;
      safeIcons();
    }

    function enterAppShell() {
      const loginEl = document.getElementById('login-screen');
      const appEl = document.getElementById('app-shell');
      if (loginEl) loginEl.classList.add('hidden');
      if (appEl) {
        appEl.classList.remove('hidden');
        appEl.classList.add('flex');
      }
      applyVisualSettings();
      navigateTo(activeTab || 'ringkasan');
      if (typeof pullStateFromSupabase === 'function') pullStateFromSupabase();
    }

    function toggleLoginDemo() {
      closeSubPanel();
      toggleDrawer(false);
      cleanupRadar();
      if (typeof disconnectGmail === 'function' && typeof isGmailConnected === 'function' && isGmailConnected()) {
        disconnectGmail(true);
      }
      const loginEl = document.getElementById('login-screen');
      const appEl = document.getElementById('app-shell');
      if (appEl) {
        appEl.classList.add('hidden');
        appEl.classList.remove('flex');
      }
      if (loginEl) loginEl.classList.remove('hidden');
      setAuthMode('login');
      showToast('Berhasil keluar dari sesi akun.');
    }

    function handleAuthSubmit(e) {
      e.preventDefault();
      const email = (document.getElementById('auth-email')?.value || '').trim().toLowerCase();
      const pass = (document.getElementById('auth-password')?.value || '').trim();
      const errEl = document.getElementById('auth-error');
      if (errEl) errEl.classList.add('hidden');

      if (!email || !email.includes('@')) {
        showAuthError('Masukkan alamat email yang valid.');
        return;
      }
      if (pass.length < 6) {
        showAuthError('Kata sandi minimal terdiri dari 6 karakter.');
        return;
      }

      if (authMode === 'register') {
        const name = (document.getElementById('auth-name')?.value || '').trim();
        const confirm = (document.getElementById('auth-confirm')?.value || '').trim();
        if (!name) {
          showAuthError('Masukkan nama lengkap terlebih dahulu.');
          return;
        }
        if (pass !== confirm) {
          showAuthError('Konfirmasi kata sandi tidak cocok.');
          return;
        }
        state.settings.userName = name;
        state.settings.userEmail = email;
        state.settings.password = pass;
        saveState();
        showToast(`Selamat datang, ${name}.`);
        enterAppShell();
        return;
      }

      const savedEmail = (state.settings.userEmail || 'rangga@kosmate.id').trim().toLowerCase();
      const savedPass = state.settings.password || 'kosmate123';
      if (email !== savedEmail || pass !== savedPass) {
        showAuthError(`Email atau kata sandi salah. Gunakan akun terdaftar (${savedEmail}) atau daftar akun baru.`);
        return;
      }
      showToast(`Masuk sebagai ${state.settings.userName}.`);
      enterAppShell();
    }

    function openGoogleAuthModal() {
      const btnText = document.getElementById('btn-google-auth-text');
      const prevLabel = btnText ? btnText.textContent : 'Masuk dengan Google';

      if (typeof signInWithGoogleOAuth === 'function') {
        if (btnText) btnText.textContent = 'Membuka Google...';
        signInWithGoogleOAuth({
          onSuccess: (user) => {
            if (btnText) btnText.textContent = prevLabel;
            showToast(`Masuk sebagai ${user.name || user.email}.`);
            enterAppShell();
          },
          onError: (errCode) => {
            if (btnText) btnText.textContent = prevLabel;
            if (errCode !== 'access_denied' && errCode !== 'popup_closed_by_user') {
              showAuthError(`Login Google gagal: ${errCode}`);
            }
          },
          onFallback: (reason) => {
            if (btnText) btnText.textContent = prevLabel;
            openGoogleDemoFallbackModal(reason);
          }
        });
        return;
      }
      openGoogleDemoFallbackModal('Layanan login Google belum termuat.');
    }

    function openGoogleDemoFallbackModal(reason = '') {
      const savedName = state.settings.userName || 'Rangga Pratama';
      const savedEmail = state.settings.userEmail || 'rangga@kosmate.id';
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Login Google offline / demo</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        ${reason ? `<div class="gmail-status-banner text-[12px]">${esc(reason)}</div>` : ''}
        <div class="stack-8">
          <button type="button" onclick="completeGoogleAuth('${esc(savedName)}', '${esc(savedEmail)}')" class="surface-subtle flex items-center justify-between gap-2 w-full text-left cursor-pointer">
            <div>
              <div class="font-semibold text-[14px]">${esc(savedName)}</div>
              <div class="text-[12px]" style="color: var(--muted);">${esc(savedEmail)}</div>
            </div>
            <span class="badge badge-accent">Mode demo</span>
          </button>
        </div>
        <form onsubmit="submitCustomGoogleAuth(event)" class="stack-8 pt-2 border-t" style="border-color: var(--border);">
          <div class="text-[12px]" style="color: var(--muted);">Atau masuk demo dengan nama &amp; email lain:</div>
          <input id="g-name" type="text" placeholder="Nama lengkap" class="input-field" required />
          <input id="g-email" type="email" placeholder="nama@gmail.com" class="input-field" required />
          <div class="row-8 justify-end">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Lanjutkan</button>
          </div>
        </form>
      `);
    }

    function completeGoogleAuth(name, email) {
      state.settings.userName = name;
      state.settings.userEmail = email;
      saveState();
      closeModal();
      showToast(`Masuk dengan Google (${email}).`);
      enterAppShell();
    }

    function submitCustomGoogleAuth(e) {
      e.preventDefault();
      const name = (document.getElementById('g-name')?.value || '').trim();
      const email = (document.getElementById('g-email')?.value || '').trim().toLowerCase();
      if (!name || !email) return;
      completeGoogleAuth(name, email);
    }

    function openForgotPasswordModal() {
      const loginEmail = (document.getElementById('auth-email')?.value || '').trim().toLowerCase();
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Atur ulang kata sandi</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <p class="text-[13px]" style="color: var(--text-2);">Masukkan email akun lokal yang terdaftar dan tentukan kata sandi baru.</p>
        <div id="fp-error" class="hidden rounded-lg px-3 py-2 text-[12px]" style="background: rgba(220,38,38,0.08); color: var(--danger); border: 1px solid rgba(220,38,38,0.25);"></div>
        <form onsubmit="submitForgotPassword(event)" class="stack-8">
          <input id="fp-email" type="email" value="${esc(loginEmail || state.settings.userEmail || 'rangga@kosmate.id')}" placeholder="Email terdaftar" class="input-field" required />
          <input id="fp-pass" type="password" minlength="6" placeholder="Kata sandi baru (min. 6 karakter)" class="input-field" required />
          <input id="fp-pass-confirm" type="password" minlength="6" placeholder="Ulangi kata sandi baru" class="input-field" required />
          <p class="text-[11px]" style="color: var(--muted);">Catatan: untuk login menggunakan Google, atur ulang kata sandi langsung melalui akun Google kamu.</p>
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan kata sandi</button>
          </div>
        </form>
      `);
    }

    function submitForgotPassword(e) {
      e.preventDefault();
      const email = (document.getElementById('fp-email')?.value || '').trim().toLowerCase();
      const pass = (document.getElementById('fp-pass')?.value || '').trim();
      const confirmPass = (document.getElementById('fp-pass-confirm')?.value || '').trim();
      const errEl = document.getElementById('fp-error');
      const showErr = (msg) => {
        if (errEl) {
          errEl.textContent = msg;
          errEl.classList.remove('hidden');
        } else {
          showToast(msg, 'danger');
        }
      };
      if (!email || !email.includes('@')) {
        showErr('Masukkan alamat email yang valid.');
        return;
      }
      if (email !== (state.settings.userEmail || 'rangga@kosmate.id').trim().toLowerCase()) {
        showErr('Email tidak ditemukan pada akun terdaftar.');
        return;
      }
      if (pass.length < 6) {
        showErr('Kata sandi minimal 6 karakter.');
        return;
      }
      if (pass !== confirmPass) {
        showErr('Konfirmasi kata sandi tidak sama.');
        return;
      }
      state.settings.password = pass;
      saveState();
      closeModal();
      const emailInput = document.getElementById('auth-email');
      const passInput = document.getElementById('auth-password');
      if (emailInput) emailInput.value = email;
      if (passInput) passInput.value = '';
      showToast('Kata sandi berhasil diperbarui. Silakan masuk.');
    }

    // =========================================================================
    // 4. TWO-LEVEL SIDEBAR, SCROLL REVEAL & NAVIGATION
    // =========================================================================
    const NAV_GROUPS = [
      {
        id: 'utama',
        label: 'Utama',
        icon: 'wallet',
        items: [
          { id: 'ringkasan', label: 'Ringkasan', icon: 'layout-grid' },
          { id: 'dompet', label: 'Uang dan anggaran', icon: 'wallet' },
          { id: 'tagihan', label: 'Tagihan dan cicilan', icon: 'receipt' },
          { id: 'patungan', label: 'Patungan', icon: 'users' }
        ]
      },
      {
        id: 'utilitas',
        label: 'Utilitas kos',
        icon: 'home',
        items: [
          { id: 'listrik', label: 'Token listrik', icon: 'zap' },
          { id: 'stok', label: 'Belanja dan garansi', icon: 'shopping-bag' },
          { id: 'laundry', label: 'Laundry', icon: 'shirt' },
          { id: 'kalender', label: 'Kalender', icon: 'calendar' },
          { id: 'radar', label: 'Radar sekitar', icon: 'map-pin' }
        ]
      },
      {
        id: 'evaluasi',
        label: 'Lainnya',
        icon: 'bar-chart-2',
        items: [
          { id: 'analitik', label: 'Analitik dan laporan', icon: 'bar-chart-2' }
        ]
      }
    ];

    function getGroupByTab(tabId) {
      if (tabId === 'profil') return { id: '' };
      return NAV_GROUPS.find(g => g.items.some(i => i.id === tabId)) || NAV_GROUPS[0];
    }

    function renderSidebar() {
      const openNav = document.getElementById('sidebar-open-nav');
      if (openNav) {
        const unreadCount = typeof getActiveNotifications === 'function'
          ? getActiveNotifications().filter(n => n.unread).length
          : 0;
        const groupLabels = {
          utama: 'Menu',
          utilitas: 'Utilitas kos',
          evaluasi: 'Lainnya'
        };
        openNav.innerHTML = NAV_GROUPS.map(g => {
          const itemsHtml = g.items.map(item => `
            <button
              type="button"
              onclick="navigateTo('${item.id}')"
              class="sidebar-link ${item.id === activeTab ? 'is-active' : ''}"
            >
              <span class="sidebar-link-main">
                <i data-lucide="${item.icon}" class="w-4 h-4 shrink-0"></i>
                <span class="truncate">${esc(item.label)}</span>
              </span>
            </button>
          `).join('');
          return `
            <div class="sidebar-group-block">
              <div class="sidebar-group-label">${groupLabels[g.id] || g.label}</div>
              ${itemsHtml}
            </div>
          `;
        }).join('');
      }
      safeIcons();
    }

    function selectNavGroup(groupId, evt) {
      if (evt && typeof evt.stopPropagation === 'function') evt.stopPropagation();
      if (sidebarSubOpen && activeNavGroup === groupId) {
        sidebarSubOpen = false;
        renderSidebar(false);
        return;
      }
      activeNavGroup = groupId;
      sidebarSubOpen = true;
      renderSidebar(true);
    }

    function closeSubPanel(evt) {
      if (evt && typeof evt.stopPropagation === 'function') evt.stopPropagation();
      if (!sidebarSubOpen) return;
      sidebarSubOpen = false;
      renderSidebar(false);
    }

    function toggleDrawer(open) {
      const sidebarEl = document.getElementById('sidebar');
      const backdrop = document.getElementById('mobile-backdrop');
      if (!sidebarEl || !backdrop) return;
      if (open) {
        sidebarEl.classList.remove('-translate-x-full');
        backdrop.classList.remove('hidden');
        sidebarSubOpen = true;
        renderSidebar(true);
      } else {
        sidebarEl.classList.add('-translate-x-full');
        backdrop.classList.add('hidden');
        sidebarSubOpen = false;
        renderSidebar(false);
      }
    }

    function cleanupScrollReveal() {
      if (revealObserver) {
        try { revealObserver.disconnect(); } catch (e) {}
        revealObserver = null;
      }
      if (revealFailsafeTimer) {
        clearTimeout(revealFailsafeTimer);
        revealFailsafeTimer = null;
      }
    }

    function initScrollReveal() {
      cleanupScrollReveal();
      const mainEl = document.getElementById('main-content');
      if (!mainEl) return;

      const targets = Array.from(mainEl.querySelectorAll('.surface-card, section > h2')).filter(el => {
        if (el.closest('#radar-map-shell')) return false;
        return true;
      });

      if (!state.settings.scrollReveal || typeof IntersectionObserver === 'undefined') {
        targets.forEach(el => {
          el.classList.remove('scroll-reveal');
          el.classList.add('is-revealed');
        });
        return;
      }

      targets.forEach((el, idx) => {
        el.classList.add('scroll-reveal');
        el.classList.remove('is-revealed');
        el.style.setProperty('--reveal-delay', `${Math.min(idx * 45, 220)}ms`);
      });

      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            if (revealObserver) revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });

      targets.forEach(el => revealObserver.observe(el));

      revealFailsafeTimer = setTimeout(() => {
        targets.forEach(el => el.classList.add('is-revealed'));
      }, 750);
    }

    function cleanupRadar() {
      radarScanSeq += 1;
      radarScanning = false;
      if (radarScanAbort) {
        try { radarScanAbort.abort(); } catch (e) {}
        radarScanAbort = null;
      }
      if (radarDebounceTimer) {
        clearTimeout(radarDebounceTimer);
        radarDebounceTimer = null;
      }
      if (radarResizeObs) {
        try { radarResizeObs.disconnect(); } catch (e) {}
        radarResizeObs = null;
      }
      if (radarMap) {
        try { radarMap.remove(); } catch (e) {}
        radarMap = null;
      }
      radarCircle = null;
      radarMarkers = {};
    }

    function navigateTo(tabId) {
      cleanupRadar();
      cleanupScrollReveal();

      const allItems = NAV_GROUPS.flatMap(g => g.items);
      const meta = tabId === 'profil'
        ? { id: 'profil', label: 'Profil dan pengaturan', icon: 'user' }
        : (allItems.find(i => i.id === tabId) || allItems[0]);
      activeTab = meta.id;
      activeNavGroup = getGroupByTab(activeTab).id;
      sidebarSubOpen = false;

      const titleEl = document.getElementById('page-title');
      if (titleEl) titleEl.textContent = meta.label;

      toggleDrawer(false);
      renderSidebar(true);

      const mainEl = document.getElementById('main-content');
      if (!mainEl) return;

      try {
        switch (activeTab) {
          case 'ringkasan': renderRingkasan(mainEl); break;
          case 'dompet': renderDompet(mainEl); break;
          case 'tagihan': renderTagihan(mainEl); break;
          case 'patungan': renderPatungan(mainEl); break;
          case 'listrik': renderListrik(mainEl); break;
          case 'stok': renderStok(mainEl); break;
          case 'laundry': renderLaundry(mainEl); break;
          case 'kalender': renderKalender(mainEl); break;
          case 'radar': renderRadar(mainEl); break;
          case 'analitik': renderAnalitik(mainEl); break;
          case 'profil': renderProfil(mainEl); break;
          default: renderRingkasan(mainEl);
        }
      } catch (err) {
        mainEl.innerHTML = `
          <div class="surface-card stack-8">
            <div class="font-semibold" style="color: var(--danger);">Terjadi kesalahan saat memuat modul</div>
            <div class="text-[13px] font-mono" style="color: var(--text-2);">${esc(err?.message || String(err))}</div>
          </div>
        `;
      }

      updateAvatarElements(state.settings.userName || 'Rangga Pratama');
      updateNotifBadge();
      safeIcons();
      initScrollReveal();
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    // =========================================================================
    // 5. MODULE 1: RINGKASAN
    // =========================================================================
    function buildCategoryDonutSVG() {
      const spentMap = getCategorySpentMap();
      const entries = Object.entries(spentMap)
        .filter(([, val]) => Number(val) > 0)
        .sort((a, b) => b[1] - a[1]);
      const total = entries.reduce((s, [, v]) => s + Number(v), 0);

      // Palet tenang selaras Slate Navy (adem di mata Light & Dark mode)
      const isDark = state.settings.theme === 'dark';
      const colors = isDark
        ? ['#98A9C4', '#6D9F97', '#E0A358', '#7F93B0', '#A58EBA', '#C48A8A']
        : ['#303D59', '#4E7D76', '#B87628', '#687C99', '#7D6A91', '#A66A6A'];

      const r = 56;
      const cx = 74;
      const cy = 74;
      const circ = 2 * Math.PI * r;
      let offset = 0;

      const arcs = total > 0
        ? entries.map(([cat, val], idx) => {
          const frac = val / total;
          const seg = frac * circ;
          const gap = entries.length > 1 ? 2 : 0;
          const drawLen = Math.max(1, seg - gap);
          const color = colors[idx % colors.length];
          const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="18" stroke-dasharray="${drawLen.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})" />`;
          offset += seg;
          return el;
        }).join('')
        : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--chart-track)" stroke-width="18" />`;

      const legendHtml = entries.length === 0
        ? `<div class="text-[12px]" style="color: var(--muted);">Belum ada pengeluaran tercatat.</div>`
        : entries.slice(0, 6).map(([cat, val], idx) => {
          const pct = Math.round((val / total) * 100);
          const color = colors[idx % colors.length];
          return `
            <div class="donut-legend-row">
              <span class="donut-legend-left">
                <span class="donut-swatch" style="background-color:${color};"></span>
                <span class="truncate">${esc(cat)}</span>
              </span>
              <span class="donut-legend-right">
                <span class="donut-pct">${pct}%</span>
                <span class="money-val font-semibold">${esc(formatShortRp(val))}</span>
              </span>
            </div>
          `;
        }).join('');

      return `
        <div class="donut-layout">
          <svg viewBox="0 0 148 148" width="142" height="142" class="shrink-0" role="img" aria-label="Pengeluaran per kategori">
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--chart-track)" stroke-width="18" />
            ${arcs}
            <text x="${cx}" y="${cy - 5}" text-anchor="middle" font-size="14" font-weight="600" fill="var(--text)" font-family="JetBrains Mono, monospace">${esc(formatShortRp(total))}</text>
            <text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="9.5" fill="var(--muted)">Total keluar</text>
          </svg>
          <div class="donut-legend">${legendHtml}</div>
        </div>
      `;
    }

    function renderRingkasan(el) {
      const safeDaily = getSafeToSpend();
      const totalBal = getTotalBalance();
      const unpaidBills = getUnpaidBillsTotal();
      const unpaidCount = state.bills.filter(b => !b.paid).length;
      const remDays = getRemainingDays();
      const kwhInfo = getEstimatedKwhInfo();
      const kwh = kwhInfo.estKwh;
      const estKwhDays = kwhInfo.estDays;
      const pendingBuy = state.inventory.filter(i => !i.bought);
      const recentTx = state.transactions.slice(0, 5);
      const upcomingBills = state.bills.filter(b => !b.paid).sort((a, b) => a.dueDay - b.dueDay).slice(0, 3);
      const notifs = getActiveNotifications();
      const unreadNotifs = notifs.filter(n => n.unread).length;

      el.innerHTML = `
        <section class="greeting-hero">
          <div class="min-w-0">
            <h2 class="greeting-title">${esc(getGreetingText())}</h2>
            <p class="greeting-sub">${esc(formatFullDateID())} · ${notifs.length > 0 ? `${notifs.length} pengingat menunggu di lonceng atas.` : 'Semua tagihan aman terkendali.'}</p>
          </div>
        </section>

        <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="surface-card stack-8">
            <div class="text-[12px]" style="color: var(--muted);">Safe-to-Spend hari ini</div>
            <div class="text-[24px] font-semibold" style="color: var(--accent);">${fmtRp(safeDaily)}</div>
            <div class="text-[12px]" style="color: var(--text-2);">Sisa ${remDays} hari dalam siklus</div>
          </div>
          <div class="surface-card stack-8">
            <div class="text-[12px]" style="color: var(--muted);">Total uang tersedia</div>
            <div class="text-[24px] font-semibold">${fmtRp(totalBal)}</div>
            <div class="text-[12px]" style="color: var(--text-2);">Saldo bulanan gabungan</div>
          </div>
          <div class="surface-card stack-8">
            <div class="text-[12px]" style="color: var(--muted);">Tagihan belum lunas</div>
            <div class="text-[24px] font-semibold" style="color:${unpaidCount > 0 ? 'var(--warning)' : 'var(--accent)'};">${fmtRp(unpaidBills)}</div>
            <div class="text-[12px]" style="color: var(--text-2);">${unpaidCount} tagihan menunggu</div>
          </div>
          <div class="surface-card stack-8">
            <div class="text-[12px]" style="color: var(--muted);">Sisa token listrik</div>
            <div class="text-[24px] font-semibold font-mono">${kwh.toFixed(1)} kWh</div>
            <div class="text-[12px]" style="color:${estKwhDays <= 4 ? 'var(--danger)' : 'var(--text-2)'};">Estimasi cukup ${estKwhDays} hari</div>
          </div>
        </section>

        <section class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div class="surface-card lg:col-span-5 stack-16">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-[15px] font-semibold">Ritme jajan 7 hari</h2>
              <button type="button" onclick="navigateTo('analitik')" class="btn btn-secondary" style="min-height:38px; padding:0 12px; font-size:12px;">Detail</button>
            </div>
            ${buildDailyBarSVG()}
          </div>

          <div class="surface-card lg:col-span-4 stack-16">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-[15px] font-semibold">Pengeluaran per kategori</h2>
              <button type="button" onclick="navigateTo('dompet')" class="btn btn-ghost text-[12px]" style="min-height:34px; padding:0 8px;">Lihat &rarr;</button>
            </div>
            ${buildCategoryDonutSVG()}
          </div>

          <div class="surface-card lg:col-span-3 stack-16">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-[15px] font-semibold">Jatah hari ini</h2>
              <span class="badge badge-accent font-mono">Safe</span>
            </div>
            ${buildDailyGaugeSVG()}
          </div>
        </section>

        <section class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div class="surface-card lg:col-span-5 stack-16">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-[15px] font-semibold">Perlu perhatian</h2>
              <button type="button" onclick="navigateTo('tagihan')" class="btn btn-secondary">Semua tagihan</button>
            </div>
            <div class="stack-8">
              ${upcomingBills.length === 0
                ? `<div class="surface-subtle text-[13px]" style="color: var(--accent);">Semua tagihan bulan ini sudah lunas.</div>`
                : upcomingBills.map(b => `
                  <div class="surface-subtle flex items-center justify-between gap-2">
                    <div class="min-w-0">
                      <div class="font-medium truncate">${esc(b.name)}</div>
                      <div class="text-[12px]" style="color: var(--muted);">Jatuh tempo tanggal ${b.dueDay}</div>
                    </div>
                    <div class="row-8 shrink-0">
                      <span class="font-semibold">${fmtRp(b.amount)}</span>
                      <button type="button" onclick="toggleBillPaid('${b.id}')" class="btn btn-primary">Bayar</button>
                    </div>
                  </div>
                `).join('')
              }
              ${pendingBuy.length > 0 ? `
                <div class="surface-subtle flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <div class="font-medium">Daftar belanja (${pendingBuy.length} barang)</div>
                    <div class="text-[12px] truncate" style="color: var(--muted);">${esc(pendingBuy.map(s => s.name).join(', '))}</div>
                  </div>
                  <button type="button" onclick="navigateTo('stok')" class="btn btn-secondary shrink-0">Buka daftar</button>
                </div>
              ` : ''}
            </div>
          </div>

          <div class="surface-card lg:col-span-7 stack-16">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-[15px] font-semibold">Mutasi terakhir</h2>
            <button type="button" onclick="navigateTo('dompet')" class="btn btn-secondary">Buka buku kas</button>
          </div>
          <div class="stack-8">
            ${recentTx.length === 0
              ? `<div class="surface-subtle text-[13px]" style="color: var(--muted);">Belum ada transaksi tercatat.</div>`
              : recentTx.map(t => {
                const w = state.wallets.find(x => x.id === t.walletId);
                return `
                  <div class="surface-subtle flex items-center justify-between gap-2">
                    <div class="min-w-0">
                      <div class="font-medium truncate">${esc(t.title)}</div>
                      <div class="text-[12px]" style="color: var(--muted);">${esc(t.category)} · <span class="font-mono">${esc(t.date)}</span></div>
                    </div>
                    <div class="font-semibold shrink-0" style="color:${t.type === 'IN' ? 'var(--accent)' : 'var(--text)'};">
                      ${t.type === 'IN' ? '+' : '-'}${fmtRp(t.amount)}
                    </div>
                  </div>
                `;
              }).join('')
            }
          </div>
          </div>
        </section>
      `;
    }

    // =========================================================================
    // 6. MODULE 2: DOMPET DAN ANGGARAN
    // =========================================================================
    function openAddWalletModal() {
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Tambah dompet</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="saveNewWallet(event)" class="stack-8">
          <input id="nw-name" type="text" placeholder="Nama dompet (misal: SeaBank / OVO)" class="input-field" required />
          <select id="nw-type" class="input-field">
            <option value="Bank">Bank</option>
            <option value="E-Wallet">E-Wallet</option>
            <option value="Tunai">Tunai</option>
          </select>
          <input id="nw-bal" type="number" min="0" value="0" placeholder="Saldo awal (Rp)" class="input-field font-mono" required />
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan dompet</button>
          </div>
        </form>
      `);
    }

    function saveNewWallet(e) {
      e.preventDefault();
      const name = document.getElementById('nw-name').value.trim();
      const type = document.getElementById('nw-type').value;
      const balance = Number(document.getElementById('nw-bal').value) || 0;
      if (!name) return;
      state.wallets.push({ id: 'w_' + Date.now(), name, type, balance });
      saveState();
      closeModal();
      showToast(`Dompet ${name} ditambahkan.`);
      navigateTo('dompet');
    }

    function openTransferModal() {
      if (state.wallets.length < 2) {
        showToast('Minimal butuh 2 dompet untuk pindah saldo.', 'warning');
        return;
      }
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Pindah saldo antar dompet</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="submitTransfer(event)" class="stack-8">
          <select id="tr-from" class="input-field">
            ${state.wallets.map(w => `<option value="${w.id}">Dari: ${esc(w.name)} (${fmtRpPlain(w.balance)})</option>`).join('')}
          </select>
          <select id="tr-to" class="input-field">
            ${state.wallets.map((w, i) => `<option value="${w.id}" ${i === 1 ? 'selected' : ''}>Ke: ${esc(w.name)}</option>`).join('')}
          </select>
          <input id="tr-amt" type="number" min="1000" step="1000" placeholder="Nominal pindah (Rp)" class="input-field font-mono" required />
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Pindahkan</button>
          </div>
        </form>
      `);
    }

    function submitTransfer(e) {
      e.preventDefault();
      const fromId = document.getElementById('tr-from').value;
      const toId = document.getElementById('tr-to').value;
      const amt = Number(document.getElementById('tr-amt').value) || 0;
      if (fromId === toId || amt <= 0) {
        showToast('Pilih dua dompet berbeda dan nominal valid.', 'warning');
        return;
      }
      const wFrom = state.wallets.find(w => w.id === fromId);
      const wTo = state.wallets.find(w => w.id === toId);
      if (!wFrom || !wTo) return;
      wFrom.balance -= amt;
      wTo.balance += amt;
      saveState();
      closeModal();
      showToast(`Saldo ${fmtRpPlain(amt)} dipindah ke ${wTo.name}.`);
      navigateTo('dompet');
    }

    function openEditBudgetModal(id) {
      const b = state.budgets.find(x => x.id === id);
      if (!b) return;
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Ubah batas: ${esc(b.category)}</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="saveBudgetEdit(event, '${b.id}')" class="stack-8">
          <input id="eb-limit" type="number" min="10000" step="10000" value="${b.limit}" class="input-field font-mono" required />
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan</button>
          </div>
        </form>
      `);
    }

    function saveBudgetEdit(e, id) {
      e.preventDefault();
      const b = state.budgets.find(x => x.id === id);
      const val = Number(document.getElementById('eb-limit').value) || 0;
      if (!b || val <= 0) return;
      b.limit = val;
      saveState();
      closeModal();
      showToast(`Batas ${b.category} diperbarui.`);
      navigateTo('dompet');
    }

    function deleteTx(id) {
      const idx = state.transactions.findIndex(t => t.id === id);
      if (idx === -1) return;
      const tx = state.transactions[idx];
      const w = state.wallets.find(x => x.id === tx.walletId) || state.wallets[0];
      if (w) {
        w.balance += tx.type === 'IN' ? -tx.amount : tx.amount;
      }
      state.transactions.splice(idx, 1);
      saveState();
      showToast('Transaksi dihapus dan saldo disesuaikan.');
      navigateTo('dompet');
    }

    function openEditWalletModal(id) {
      const w = state.wallets.find(x => x.id === id);
      if (!w) return;
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Edit dompet: ${esc(w.name)}</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="saveWalletEdit(event, '${w.id}')" class="stack-8">
          <p class="text-[12px]" style="color: var(--muted);">Sesuaikan saldo dengan angka asli di rekening/e-wallet kamu sekarang. Selanjutnya saldo ikut berubah otomatis setiap kali ada transaksi.</p>
          <div class="stack-8">
            <label for="ew-name" class="text-[12px]" style="color: var(--text-2);">Nama dompet</label>
            <input id="ew-name" type="text" value="${esc(w.name)}" class="input-field" required />
          </div>
          <div class="stack-8">
            <label for="ew-bal" class="text-[12px]" style="color: var(--text-2);">Saldo saat ini (Rp)</label>
            <input id="ew-bal" type="number" step="500" value="${Number(w.balance) || 0}" class="input-field font-mono" required />
          </div>
          <div class="row-8 justify-between pt-2">
            <button type="button" onclick="deleteWallet('${w.id}')" class="btn btn-danger" ${state.wallets.length <= 1 ? 'disabled' : ''}>Hapus</button>
            <div class="row-8">
              <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
              <button type="submit" class="btn btn-primary">Simpan</button>
            </div>
          </div>
        </form>
      `);
    }

    function saveWalletEdit(e, id) {
      e.preventDefault();
      const w = state.wallets.find(x => x.id === id);
      if (!w) return;
      const name = document.getElementById('ew-name')?.value.trim();
      const bal = Number(document.getElementById('ew-bal')?.value);
      if (!name || isNaN(bal)) return;
      w.name = name;
      w.balance = bal;
      saveState();
      closeModal();
      showToast(`Saldo ${name} diperbarui.`);
      navigateTo('dompet');
    }

    function deleteWallet(id) {
      if (state.wallets.length <= 1) return;
      state.wallets = state.wallets.filter(w => w.id !== id);
      saveState();
      closeModal();
      showToast('Dompet dihapus.');
      navigateTo('dompet');
    }

    function openEditMainBalanceModal() {
      const total = getTotalBalance();
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Edit total uang tersedia</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="saveMainBalanceEdit(event)" class="stack-8">
          <p class="text-[12px]" style="color: var(--muted);">Masukkan total uang bulanan / saldo kamu sekarang. Setiap transaksi otomatis mengurangi atau menambah angka ini.</p>
          <input id="eb-main-bal" type="number" step="500" value="${Math.round(total)}" placeholder="Total saldo (Rp)" class="input-field font-mono" required />
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan saldo</button>
          </div>
        </form>
      `);
    }

    function saveMainBalanceEdit(e) {
      e.preventDefault();
      const val = Number(document.getElementById('eb-main-bal')?.value);
      if (isNaN(val)) return;
      state.wallets = [{ id: 'w_utama', name: 'Saldo utama', type: 'Utama', balance: val }];
      saveState();
      closeModal();
      showToast('Total uang tersedia diperbarui.');
      navigateTo('dompet');
    }

    function renderDompet(el) {
      const spentMap = getCategorySpentMap();
      const totalBal = getTotalBalance();
      const totalIn = getMonthlyIncome();
      const totalOut = getMonthlyExpense();
      const afterBills = totalBal - getUnpaidBillsTotal();
      const q = txSearchQuery.trim().toLowerCase();
      const filteredTx = state.transactions.filter(t =>
        !q || t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
      );

      el.innerHTML = `
        <section class="surface-card stack-16">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-[15px] font-semibold">Total uang tersedia</h2>
              <p class="text-[12px]" style="color: var(--muted);">Satu saldo gabungan dari uang bulananmu — otomatis berubah setiap ada pemasukan atau pengeluaran.</p>
            </div>
            <button type="button" onclick="openEditMainBalanceModal()" class="btn btn-primary">Edit saldo</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="surface-subtle stack-8">
              <div class="text-[12px]" style="color: var(--muted);">Saldo saat ini</div>
              <div class="text-[22px] font-semibold">${fmtRp(totalBal)}</div>
            </div>
            <div class="surface-subtle stack-8">
              <div class="text-[12px]" style="color: var(--muted);">Total masuk</div>
              <div class="text-[20px] font-semibold" style="color: var(--accent);">${fmtRp(totalIn)}</div>
            </div>
            <div class="surface-subtle stack-8">
              <div class="text-[12px]" style="color: var(--muted);">Total keluar</div>
              <div class="text-[20px] font-semibold">${fmtRp(totalOut)}</div>
            </div>
            <div class="surface-subtle stack-8">
              <div class="text-[12px]" style="color: var(--muted);">Sisa setelah tagihan</div>
              <div class="text-[20px] font-semibold" style="color:${afterBills < 0 ? 'var(--danger)' : 'var(--text)'};">${fmtRp(afterBills)}</div>
            </div>
          </div>
        </section>

        <section class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div class="surface-card lg:col-span-5 stack-16">
            <h2 class="text-[15px] font-semibold">Batas anggaran bulanan</h2>
            <div class="stack-16">
              ${state.budgets.map(b => {
                const used = spentMap[b.category] || 0;
                const pct = Math.min(100, Math.round((used / Math.max(1, b.limit)) * 100));
                const over = used > b.limit;
                return `
                  <div class="stack-8">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-medium text-[13px]">${esc(b.category)}</span>
                      <button type="button" onclick="openEditBudgetModal('${b.id}')" class="text-[12px] font-mono underline" style="color: var(--text-2); background:none; border:none; cursor:pointer;">Ubah</button>
                    </div>
                    <div class="h-2 rounded-full overflow-hidden" style="background-color: var(--subtle);">
                      <div class="h-full rounded-full" style="width:${pct}%; background-color:${over ? 'var(--danger)' : 'var(--accent)'};"></div>
                    </div>
                    <div class="flex items-center justify-between text-[12px]" style="color: var(--muted);">
                      <span>Terpakai ${fmtRp(used)}</span>
                      <span>Batas ${fmtRp(b.limit)}</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="surface-card lg:col-span-7 stack-16">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="text-[15px] font-semibold">Buku kas transaksi</h2>
              <div class="row-8 w-full sm:w-auto">
                <input type="text" value="${esc(txSearchQuery)}" oninput="txSearchQuery=this.value; renderDompet(document.getElementById('main-content')); safeIcons();" placeholder="Cari transaksi..." class="input-field flex-1 sm:w-[200px]" />
                <button type="button" onclick="openGmailSyncModal('paste')" class="btn btn-secondary shrink-0" title="Import dari email bank atau QRIS">
                  <i data-lucide="mail" class="w-4 h-4"></i>
                  <span class="hidden sm:inline">Import</span>
                </button>
              </div>
            </div>
            <div class="stack-8">
              ${filteredTx.length === 0
                ? `<div class="surface-subtle text-[13px]" style="color: var(--muted);">Tidak ada transaksi yang cocok.</div>`
                : filteredTx.map(t => {
                  const w = state.wallets.find(x => x.id === t.walletId);
                  return `
                    <div class="surface-subtle flex items-center justify-between gap-2">
                      <div class="min-w-0">
                        <div class="row-8">
                          <span class="font-medium truncate">${esc(t.title)}</span>
                          ${t.source === 'gmail' || t.source === 'email' ? `<span class="badge font-mono">${t.source === 'gmail' ? 'Gmail' : 'Email'}</span>` : ''}
                        </div>
                        <div class="text-[12px]" style="color: var(--muted);">${esc(t.category)} · <span class="font-mono">${esc(t.date)}</span></div>
                      </div>
                      <div class="row-8 shrink-0">
                        <span class="font-semibold" style="color:${t.type === 'IN' ? 'var(--accent)' : 'var(--text)'};">${t.type === 'IN' ? '+' : '-'}${fmtRp(t.amount)}</span>
                        <button type="button" onclick="deleteTx('${t.id}')" class="btn btn-ghost btn-icon" title="Hapus"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                      </div>
                    </div>
                  `;
                }).join('')
              }
            </div>
          </div>
        </section>
      `;
    }

    // =========================================================================
    // 7. MODULE 3: TAGIHAN DAN CICILAN
    // =========================================================================
    function toggleBillPaid(id) {
      const b = state.bills.find(x => x.id === id);
      if (!b) return;
      if (b.paid) {
        b.paid = false;
        saveState();
        showToast(`${b.name} dikembalikan ke status belum lunas.`);
        navigateTo(activeTab);
        return;
      }
      const inst = parseInstallmentInfo(b.name);
      const isWeekly = b.cycle === 'weekly';
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Bayar tagihan</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="confirmBillPayment(event, '${b.id}')" class="stack-8">
          <div class="surface-subtle stack-8">
            <div class="font-medium">${esc(b.name)}</div>
            <div class="text-[20px] font-semibold font-mono" style="color: var(--accent);">${fmtRpPlain(b.amount)}</div>
          </div>
          <input id="bp-wallet" type="hidden" value="${state.wallets[0]?.id || 'w_utama'}" />
          ${inst ? `
            <label class="surface-subtle flex items-center justify-between gap-2 cursor-pointer" style="padding:10px 12px;">
              <span class="text-[12px]">
                ${inst.hasNext
                  ? `Naikkan cicilan otomatis ke <strong>(${inst.next}/${inst.total})</strong> setelah dibayar`
                  : `Ini cicilan terakhir (${inst.cur}/${inst.total}) — tandai lunas`}
              </span>
              <input id="bp-advance-inst" type="checkbox" ${inst.hasNext ? 'checked' : 'disabled'} />
            </label>
          ` : ''}
          ${isWeekly ? `
            <label class="surface-subtle flex items-center justify-between gap-2 cursor-pointer" style="padding:10px 12px;">
              <span class="text-[12px]">Geser jatuh tempo langganan mingguan <strong>+7 hari</strong> otomatis</span>
              <input id="bp-advance-weekly" type="checkbox" checked />
            </label>
          ` : ''}
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Konfirmasi bayar</button>
          </div>
        </form>
      `);
    }

    function confirmBillPayment(e, id) {
      e.preventDefault();
      const b = state.bills.find(x => x.id === id);
      if (!b) return;
      const walletId = document.getElementById('bp-wallet')?.value || state.wallets[0]?.id;
      const advanceInst = Boolean(document.getElementById('bp-advance-inst')?.checked);
      const advanceWeekly = Boolean(document.getElementById('bp-advance-weekly')?.checked);
      const paidName = b.name;
      const inst = parseInstallmentInfo(b.name);

      recordTransaction({
        id: 'tx_bill_' + Date.now(),
        date: todayISO(),
        title: `Bayar tagihan: ${paidName}`,
        type: 'OUT',
        category: 'Lainnya',
        walletId,
        amount: b.amount
      });

      if (inst && inst.hasNext && advanceInst) {
        b.name = inst.nextName;
        b.paid = false;
        saveState();
        showToast(`${paidName} lunas! Cicilan lanjut ke (${inst.next}/${inst.total}).`);
      } else if (b.cycle === 'weekly' && advanceWeekly) {
        b.nextDueDate = addDaysISO(b.nextDueDate || todayISO(), 7);
        b.paid = false;
        saveState();
        showToast(`${paidName} dibayar! Jadwal berikutnya ${b.nextDueDate}.`);
      } else {
        b.paid = true;
        saveState();
        showToast(`${paidName} ditandai lunas dan dicatat ke buku kas.`);
      }
      closeModal();
      navigateTo(activeTab);
    }

    function toggleNewBillCycleFields() {
      const cyc = document.getElementById('nb-cycle')?.value || 'monthly';
      const dayWrap = document.getElementById('nb-day-wrap');
      const dateWrap = document.getElementById('nb-date-wrap');
      const instWrap = document.getElementById('nb-inst-wrap');
      if (dayWrap) dayWrap.classList.toggle('hidden', cyc === 'weekly');
      if (dateWrap) dateWrap.classList.toggle('hidden', cyc !== 'weekly');
      if (instWrap) instWrap.classList.toggle('hidden', cyc !== 'installment');
      updateNewBillInstPreview();
    }

    function updateNewBillInstPreview() {
      const el = document.getElementById('nb-inst-preview');
      if (!el) return;
      const cur = Math.max(1, Number(document.getElementById('nb-inst-cur')?.value) || 1);
      const total = Math.max(cur, Number(document.getElementById('nb-inst-total')?.value) || 6);
      const amt = Math.max(0, Number(document.getElementById('nb-amt')?.value) || 0);
      const rawName = (document.getElementById('nb-name')?.value || '').trim().replace(/\s*\(\d+\s*\/\s*\d+\)\s*$/, '') || 'Cicilan';
      const rem = Math.max(0, total - cur + 1);
      el.textContent = amt > 0
        ? `Disimpan sebagai: ${rawName} (${cur}/${total}) — sisa ${rem} bulan (total sisa ${fmtRpPlain(rem * amt)})`
        : `Disimpan sebagai: ${rawName} (${cur}/${total}) — sisa ${rem} bulan.`;
    }

    function openAddBillModal() {
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Tambah tagihan / cicilan</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="saveNewBill(event)" class="stack-8">
          <input id="nb-name" type="text" oninput="updateNewBillInstPreview()" placeholder="Nama (misal: Sewa Kos / Cicilan HP / Spotify)" class="input-field" required />
          <div class="grid grid-cols-2 gap-2">
            <input id="nb-amt" type="number" min="1000" step="1000" oninput="updateNewBillInstPreview()" placeholder="Nominal / bulan (Rp)" class="input-field font-mono" required />
            <select id="nb-cycle" class="input-field" onchange="toggleNewBillCycleFields()">
              <option value="monthly">Bulanan</option>
              <option value="installment">Cicilan (tenor bulan)</option>
              <option value="weekly">Mingguan</option>
            </select>
          </div>
          <div id="nb-inst-wrap" class="surface-subtle stack-8 hidden">
            <div class="grid grid-cols-2 gap-2">
              <div class="stack-8">
                <label for="nb-inst-cur" class="text-[12px]" style="color: var(--text-2);">Mulai bulan ke-</label>
                <input id="nb-inst-cur" type="number" min="1" max="120" value="1" oninput="updateNewBillInstPreview()" class="input-field font-mono" />
              </div>
              <div class="stack-8">
                <label for="nb-inst-total" class="text-[12px]" style="color: var(--text-2);">Total berapa bulan?</label>
                <input id="nb-inst-total" type="number" min="1" max="120" value="6" oninput="updateNewBillInstPreview()" class="input-field font-mono" />
              </div>
            </div>
            <p id="nb-inst-preview" class="text-[12px]" style="color: var(--muted);">Disimpan sebagai: Cicilan (1/6) — sisa 6 bulan.</p>
          </div>
          <div id="nb-day-wrap" class="stack-8">
            <label for="nb-day" class="text-[12px]" style="color: var(--text-2);">Tanggal jatuh tempo tiap bulan (1 - 31)</label>
            <input id="nb-day" type="number" min="1" max="31" value="28" class="input-field font-mono" />
          </div>
          <div id="nb-date-wrap" class="stack-8 hidden">
            <label for="nb-date" class="text-[12px]" style="color: var(--text-2);">Jatuh tempo minggu ini / berikutnya</label>
            <input id="nb-date" type="date" value="${addDaysISO(todayISO(), 7)}" class="input-field font-mono" />
          </div>
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan</button>
          </div>
        </form>
      `);
    }

    function saveNewBill(e) {
      e.preventDefault();
      let name = document.getElementById('nb-name').value.trim();
      const amount = Number(document.getElementById('nb-amt').value) || 0;
      const cycle = document.getElementById('nb-cycle')?.value || 'monthly';
      const dueDay = Math.min(31, Math.max(1, Number(document.getElementById('nb-day')?.value) || 1));
      const nextDueDate = document.getElementById('nb-date')?.value || addDaysISO(todayISO(), 7);
      if (!name || amount <= 0) return;

      if (cycle === 'installment') {
        const cur = Math.max(1, Math.min(120, Number(document.getElementById('nb-inst-cur')?.value) || 1));
        const total = Math.max(cur, Math.min(120, Number(document.getElementById('nb-inst-total')?.value) || cur));
        const cleanBase = name.replace(/\s*\(\d+\s*\/\s*\d+\)\s*$/, '').trim() || name;
        name = `${cleanBase} (${cur}/${total})`;
      }

      const bill = { id: 'bill_' + Date.now(), name, amount, dueDay, paid: false, cycle: cycle === 'weekly' ? 'weekly' : 'monthly' };
      if (cycle === 'weekly') bill.nextDueDate = nextDueDate;
      state.bills.push(bill);
      saveState();
      closeModal();
      showToast(`${cycle === 'weekly' ? 'Langganan mingguan' : (cycle === 'installment' ? 'Cicilan' : 'Tagihan')} ${name} ditambahkan.`);
      navigateTo('tagihan');
    }

    function deleteBill(id) {
      state.bills = state.bills.filter(b => b.id !== id);
      saveState();
      showToast('Tagihan dihapus.');
      navigateTo('tagihan');
    }

    function renderTagihan(el) {
      const unpaidTotal = getUnpaidBillsTotal();
      const paidTotal = state.bills.filter(b => b.paid).reduce((s, b) => s + (Number(b.amount) || 0), 0);

      el.innerHTML = `
        <section class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="surface-card stack-8">
            <div class="text-[12px]" style="color: var(--muted);">Belum lunas bulan ini</div>
            <div class="text-[24px] font-semibold" style="color: var(--warning);">${fmtRp(unpaidTotal)}</div>
          </div>
          <div class="surface-card stack-8">
            <div class="text-[12px]" style="color: var(--muted);">Sudah dibayar</div>
            <div class="text-[24px] font-semibold" style="color: var(--accent);">${fmtRp(paidTotal)}</div>
          </div>
        </section>

        <section class="surface-card stack-16">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-[15px] font-semibold">Daftar tagihan &amp; cicilan</h2>
            <button type="button" onclick="openAddBillModal()" class="btn btn-primary">Tambah tagihan</button>
          </div>
          <div class="stack-8">
            ${state.bills.sort((a, b) => Number(a.paid) - Number(b.paid) || a.dueDay - b.dueDay).map(b => `
              <div class="surface-subtle flex flex-wrap items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="row-8">
                    <span class="font-medium">${esc(b.name)}</span>
                    ${b.cycle === 'weekly' ? `<span class="badge font-mono">Mingguan</span>` : ''}
                    <span class="badge ${b.paid ? 'badge-accent' : 'badge-warning'}">${b.paid ? 'Lunas' : (b.cycle === 'weekly' ? esc(b.nextDueDate || '') : `Tgl ${b.dueDay}`)}</span>
                  </div>
                  <div class="text-[13px] mt-1">${fmtRp(b.amount)}</div>
                </div>
                <div class="row-8">
                  <button type="button" onclick="toggleBillPaid('${b.id}')" class="btn ${b.paid ? 'btn-secondary' : 'btn-primary'}">${b.paid ? 'Batalkan' : 'Tandai lunas'}</button>
                  <button type="button" onclick="deleteBill('${b.id}')" class="btn btn-ghost btn-icon" title="Hapus"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    }

    // =========================================================================
    // 8. MODULE 4: PATUNGAN
    // =========================================================================
    function openAddSplitModal() {
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Buat patungan baru</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="saveNewSplit(event)" class="stack-8">
          <input id="sp-title" type="text" placeholder="Keperluan (misal: Makan bareng / Beli galon)" class="input-field" required />
          <input id="sp-total" type="number" min="1000" step="1000" placeholder="Total tagihan (Rp)" class="input-field font-mono" required />
          <input id="sp-people" type="text" placeholder="Peserta pisahkan koma (misal: Rangga, Dimas, Nadia)" class="input-field" required />
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan patungan</button>
          </div>
        </form>
      `);
    }

    function saveNewSplit(e) {
      e.preventDefault();
      const title = document.getElementById('sp-title').value.trim();
      const total = Number(document.getElementById('sp-total').value) || 0;
      const people = document.getElementById('sp-people').value.trim();
      const count = Math.max(1, people.split(',').filter(s => s.trim()).length);
      if (!title || total <= 0) return;
      state.splits.unshift({
        id: 'sp_' + Date.now(),
        title,
        total,
        people,
        perPerson: Math.ceil(total / count),
        paid: false
      });
      saveState();
      closeModal();
      showToast('Patungan berhasil dibuat.');
      navigateTo('patungan');
    }

    function toggleSplitPaid(id) {
      const sp = state.splits.find(x => x.id === id);
      if (!sp) return;
      sp.paid = !sp.paid;
      saveState();
      showToast(sp.paid ? 'Patungan ditandai beres.' : 'Status patungan dibuka kembali.');
      navigateTo('patungan');
    }

    function deleteSplit(id) {
      state.splits = state.splits.filter(x => x.id !== id);
      saveState();
      showToast('Catatan patungan dihapus.');
      navigateTo('patungan');
    }

    function copySplitReminder(id) {
      const sp = state.splits.find(x => x.id === id);
      if (!sp) return;
      copyToClipboard(
        `Halo teman-teman, rekap patungan "${sp.title}":\nTotal: ${fmtRpPlain(sp.total)}\nPeserta: ${sp.people}\nPatungan per orang: ${fmtRpPlain(sp.perPerson)}`,
        'Pesan tagihan patungan disalin.'
      );
    }

    function renderPatungan(el) {
      const pending = state.splits.filter(s => !s.paid);
      el.innerHTML = `
        <section class="surface-card stack-16">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-[15px] font-semibold">Patungan &amp; bagi tagihan</h2>
              <p class="text-[12px]" style="color: var(--muted);">${pending.length} patungan masih menunggu pelunasan</p>
            </div>
            <button type="button" onclick="openAddSplitModal()" class="btn btn-primary">Buat patungan</button>
          </div>
          <div class="stack-8">
            ${state.splits.map(sp => `
              <div class="surface-subtle flex flex-wrap items-center justify-between gap-2">
                <div class="min-w-0 stack-8">
                  <div class="row-8">
                    <span class="font-medium">${esc(sp.title)}</span>
                    <span class="badge ${sp.paid ? 'badge-accent' : 'badge-warning'}">${sp.paid ? 'Beres' : 'Menunggu'}</span>
                  </div>
                  <div class="text-[12px]" style="color: var(--muted);">Peserta: ${esc(sp.people)} · Total ${fmtRp(sp.total)}</div>
                  <div class="text-[13px] font-semibold" style="color: var(--accent);">Per orang: ${fmtRp(sp.perPerson)}</div>
                </div>
                <div class="row-8">
                  <button type="button" onclick="copySplitReminder('${sp.id}')" class="btn btn-secondary">Salin WA</button>
                  <button type="button" onclick="toggleSplitPaid('${sp.id}')" class="btn ${sp.paid ? 'btn-secondary' : 'btn-primary'}">${sp.paid ? 'Buka lagi' : 'Tandai beres'}</button>
                  <button type="button" onclick="deleteSplit('${sp.id}')" class="btn btn-ghost btn-icon"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    }

    // =========================================================================
    // 9. MODULE 5: TOKEN LISTRIK
    // =========================================================================
    function openTopupListrikModal() {
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Isi token listrik PLN</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="saveTopupListrik(event)" class="stack-8">
          <input id="el-nom" type="number" min="20000" step="10000" value="100000" placeholder="Nominal beli (Rp)" class="input-field font-mono" required />
          <input id="el-kwh" type="number" min="1" step="0.1" value="66.2" placeholder="Tambahan kWh" class="input-field font-mono" required />
          <input id="el-wallet" type="hidden" value="${state.wallets[0]?.id || 'w_utama'}" />
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan &amp; catat kas</button>
          </div>
        </form>
      `);
    }

    function openEditMeterModal() {
      const info = getEstimatedKwhInfo();
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Perbarui angka meteran PLN</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="saveManualMeter(event)" class="stack-8">
          <p class="text-[12px]" style="color: var(--muted);">Masukkan sisa kWh sesuai layar meteran hari ini. Estimasi harian akan dihitung ulang mulai hari ini.</p>
          <input id="em-kwh" type="number" min="0" step="0.1" value="${info.estKwh}" placeholder="Sisa kWh aktual" class="input-field font-mono" required />
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan meteran</button>
          </div>
        </form>
      `);
    }

    function saveManualMeter(e) {
      e.preventDefault();
      const val = Number(document.getElementById('em-kwh').value);
      if (isNaN(val) || val < 0) return;
      state.electricity.currentKwh = Number(val.toFixed(1));
      state.electricity.lastUpdatedDate = todayISO();
      saveState();
      closeModal();
      showToast(`Sisa meteran disetel ke ${val.toFixed(1)} kWh.`);
      navigateTo('listrik');
    }

    function saveTopupListrik(e) {
      e.preventDefault();
      const nominal = Number(document.getElementById('el-nom').value) || 0;
      const kwh = Number(document.getElementById('el-kwh').value) || 0;
      const walletId = document.getElementById('el-wallet')?.value || state.wallets[0]?.id;
      if (nominal <= 0 || kwh <= 0) return;
      const info = getEstimatedKwhInfo();
      state.electricity.currentKwh = Number((info.estKwh + kwh).toFixed(1));
      state.electricity.lastUpdatedDate = todayISO();
      state.electricity.history.unshift({ id: 'el_' + Date.now(), date: todayISO(), nominal, kwh });
      recordTransaction({
        id: 'tx_el_' + Date.now(),
        date: todayISO(),
        title: `Isi token listrik (${kwh} kWh)`,
        type: 'OUT',
        category: 'Listrik & Utilitas',
        walletId,
        amount: nominal
      });
      closeModal();
      showToast(`Token +${kwh} kWh berhasil ditambahkan.`);
      navigateTo('listrik');
    }

    function openKwhCalcModal() {
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Hitung pemakaian listrik / hari</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <p class="text-[13px]" style="color: var(--text-2);">Isi sesuai kWh yang tertulis di struk token kamu (Shopee, Tokopedia, PLN Mobile, dll.) lalu isi biasanya habis berapa hari.</p>
        <form onsubmit="applyKwhCalc(event)" class="stack-8">
          <div class="stack-8">
            <label for="kc-kwh" class="text-[12px]" style="color: var(--text-2);">Dapat berapa kWh dari token? (bebas ketik sesuai struk)</label>
            <input id="kc-kwh" type="number" min="0.1" step="0.1" value="67" oninput="updateKwhCalcPreview()" placeholder="Contoh: 66.2 atau 32.8" class="input-field font-mono" required />
            <div class="flex flex-wrap gap-1.5">
              <button type="button" onclick="setKwhPreset(13.5)" class="btn btn-secondary text-[11px]" style="min-height:26px; padding:0 8px;">~20rb</button>
              <button type="button" onclick="setKwhPreset(33.5)" class="btn btn-secondary text-[11px]" style="min-height:26px; padding:0 8px;">~50rb</button>
              <button type="button" onclick="setKwhPreset(67)" class="btn btn-secondary text-[11px]" style="min-height:26px; padding:0 8px;">~100rb</button>
              <button type="button" onclick="setKwhPreset(134)" class="btn btn-secondary text-[11px]" style="min-height:26px; padding:0 8px;">~200rb</button>
              <button type="button" onclick="setKwhPreset(335)" class="btn btn-secondary text-[11px]" style="min-height:26px; padding:0 8px;">~500rb</button>
              <button type="button" onclick="setKwhPreset(670)" class="btn btn-secondary text-[11px]" style="min-height:26px; padding:0 8px;">~1jt</button>
            </div>
            <p class="text-[11px]" style="color: var(--muted);">Tombol di atas cuma perkiraan cepat. Angka asli beda-beda tiap daya kamar (450/900/1300 VA) &amp; pajak daerah.</p>
          </div>
          <div class="stack-8">
            <label for="kc-days" class="text-[12px]" style="color: var(--text-2);">Biasanya habis dalam berapa hari?</label>
            <input id="kc-days" type="number" min="1" max="365" value="20" oninput="updateKwhCalcPreview()" class="input-field font-mono" required />
          </div>
          <div class="surface-subtle text-[13px]" id="kc-preview">Estimasi pemakaian: <strong>3.4 kWh / hari</strong></div>
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Pakai angka ini</button>
          </div>
        </form>
      `);
      updateKwhCalcPreview();
    }

    function setKwhPreset(val) {
      const inp = document.getElementById('kc-kwh');
      if (inp) {
        inp.value = val;
        updateKwhCalcPreview();
      }
    }

    function updateKwhCalcPreview() {
      const kwh = Math.max(0.1, Number(document.getElementById('kc-kwh')?.value) || 0);
      const days = Math.max(1, Number(document.getElementById('kc-days')?.value) || 1);
      const rate = Math.max(0.5, Number((kwh / days).toFixed(1)));
      const el = document.getElementById('kc-preview');
      if (el) el.innerHTML = `Estimasi pemakaian: <strong>${rate} kWh / hari</strong> (${kwh} kWh ÷ ${days} hari)`;
    }

    function applyKwhCalc(e) {
      e.preventDefault();
      const kwh = Math.max(0.1, Number(document.getElementById('kc-kwh')?.value) || 0);
      const days = Math.max(1, Number(document.getElementById('kc-days')?.value) || 1);
      const rate = Math.max(0.5, Number((kwh / days).toFixed(1)));
      state.electricity.dailyBurn = rate;
      saveState();
      closeModal();
      showToast(`Pemakaian harian diatur ke ${rate} kWh/hari.`);
      navigateTo('listrik');
    }

    function renderListrik(el) {
      const info = getEstimatedKwhInfo();
      const kwh = info.estKwh;
      const burn = info.burn;
      const estDays = info.estDays;

      el.innerHTML = `
        <section class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="surface-card stack-8">
            <div class="flex items-center justify-between gap-2">
              <div class="text-[12px]" style="color: var(--muted);">Estimasi sisa meteran</div>
              <button type="button" onclick="openEditMeterModal()" class="text-[12px] underline" style="color: var(--text-2); background:none; border:none; cursor:pointer; padding:0;">Sesuaikan</button>
            </div>
            <div class="text-[26px] font-semibold font-mono" style="color:${estDays <= 4 ? 'var(--danger)' : 'var(--accent)'};">${kwh.toFixed(1)} kWh</div>
            <div class="text-[12px]" style="color: var(--text-2);">
              Perkiraan habis dalam ${estDays} hari${info.daysElapsed > 0 ? ` · turun otomatis ${info.usedSince} kWh (${info.daysElapsed} hr)` : ''}
            </div>
          </div>
          <div class="surface-card stack-8">
            <div class="flex items-center justify-between gap-2">
              <div class="text-[12px]" style="color: var(--muted);">Rata-rata pemakaian / hari (kWh)</div>
              <button type="button" onclick="openKwhCalcModal()" class="text-[11px] font-semibold underline underline-offset-2" style="color: var(--text); background:none; border:none; cursor:pointer; padding:0;">Hitung otomatis</button>
            </div>
            <input type="number" step="0.1" min="0.5" value="${burn}" onchange="state.electricity.dailyBurn=Math.max(0.5,Number(this.value)||3.2); saveState(); navigateTo('listrik');" class="input-field font-mono" />
            <div class="flex flex-wrap gap-1.5">
              <button type="button" onclick="state.electricity.dailyBurn=2.0; saveState(); navigateTo('listrik');" class="btn ${Math.abs(burn - 2.0) < 0.05 ? 'btn-primary' : 'btn-secondary'} text-[11px]" style="min-height:28px; padding:0 8px;">Kipas / standar (~2)</button>
              <button type="button" onclick="state.electricity.dailyBurn=5.5; saveState(); navigateTo('listrik');" class="btn ${Math.abs(burn - 5.5) < 0.05 ? 'btn-primary' : 'btn-secondary'} text-[11px]" style="min-height:28px; padding:0 8px;">Pakai AC (~5.5)</button>
              <button type="button" onclick="state.electricity.dailyBurn=7.5; saveState(); navigateTo('listrik');" class="btn ${Math.abs(burn - 7.5) < 0.05 ? 'btn-primary' : 'btn-secondary'} text-[11px]" style="min-height:28px; padding:0 8px;">AC + kulkas (~7.5)</button>
            </div>
            <div class="text-[11px]" style="color: var(--muted);">Gak tau angkanya? Pilih tipe kamarmu aja di atas. Update <span class="font-mono">${esc(info.lastDateStr)}</span></div>
          </div>
          <div class="surface-card stack-8 justify-between">
            <div class="text-[12px]" style="color: var(--muted);">Aksi cepat meteran</div>
            <div class="row-8">
              <button type="button" onclick="openScannerModal('meter')" class="btn btn-secondary flex-1">Scan meteran</button>
              <button type="button" onclick="openTopupListrikModal()" class="btn btn-primary flex-1">Isi token</button>
            </div>
          </div>
        </section>

        <section class="surface-card stack-16">
          <h2 class="text-[15px] font-semibold">Riwayat pembelian token</h2>
          <div class="stack-8">
            ${state.electricity.history.map(h => `
              <div class="surface-subtle flex items-center justify-between gap-2">
                <div>
                  <div class="font-medium">Token PLN +${h.kwh} kWh</div>
                  <div class="text-[12px] font-mono" style="color: var(--muted);">${esc(h.date)}</div>
                </div>
                <div class="font-semibold">${fmtRp(h.nominal)}</div>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    }

    // =========================================================================
    // 10. MODULE 6: STOK DAN GARANSI
    // =========================================================================
    function getStockEstimateInfo(item) {
      const perUnit = Number(item?.estDaysPerUnit) || 0;
      const qty = Math.max(0, Number(item?.qty) || 0);
      if (perUnit <= 0 || qty <= 0) return null;
      const baseDate = item.lastRestockDate || todayISO();
      const elapsed = Math.max(0, -diffDaysFromToday(baseDate) || 0);
      const totalLife = qty * perUnit;
      const daysLeft = Math.max(0, Math.round(totalLife - elapsed));
      return { perUnit, baseDate, elapsed, daysLeft };
    }

    function adjustStock(id, delta) {
      const item = state.inventory.find(i => i.id === id);
      if (!item) return;
      item.qty = Math.max(0, (Number(item.qty) || 0) + delta);
      if (delta > 0) item.lastRestockDate = todayISO();
      saveState();
      navigateTo('stok');
    }

    function openRestockModal(id) {
      const item = state.inventory.find(i => i.id === id);
      if (!item) return;
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Beli / Restock: ${esc(item.name)}</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="saveRestock(event, '${item.id}')" class="stack-8">
          <p class="text-[12px]" style="color: var(--muted);">Stok otomatis bertambah, tanggal beli di-reset ke hari ini, dan biaya langsung tercatat ke buku kas.</p>
          <div class="grid grid-cols-2 gap-2">
            <div class="stack-8">
              <label for="rs-add" class="text-[12px]" style="color: var(--text-2);">Tambah (${esc(item.unit)})</label>
              <input id="rs-add" type="number" min="1" value="1" class="input-field font-mono" required />
            </div>
            <div class="stack-8">
              <label for="rs-cost" class="text-[12px]" style="color: var(--text-2);">Total harga (Rp)</label>
              <input id="rs-cost" type="number" min="0" step="500" placeholder="Misal: 21000" class="input-field font-mono" />
            </div>
          </div>
          <div class="stack-8">
            <label for="rs-days" class="text-[12px]" style="color: var(--text-2);">Perkiraan tahan berapa hari per 1 ${esc(item.unit)}? (opsional)</label>
            <input id="rs-days" type="number" min="0" value="${item.estDaysPerUnit || ''}" placeholder="Misal: 5 (kosongkan jika tidak perlu)" class="input-field font-mono" />
          </div>
          <input id="rs-wallet" type="hidden" value="${state.wallets[0]?.id || 'w_utama'}" />
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan restock</button>
          </div>
        </form>
      `);
    }

    function saveRestock(e, id) {
      e.preventDefault();
      const item = state.inventory.find(i => i.id === id);
      if (!item) return;
      const addQty = Math.max(1, Number(document.getElementById('rs-add')?.value) || 1);
      const cost = Math.max(0, Number(document.getElementById('rs-cost')?.value) || 0);
      const estDays = Math.max(0, Number(document.getElementById('rs-days')?.value) || 0);
      const walletId = document.getElementById('rs-wallet')?.value || state.wallets[0]?.id;

      item.qty = (Number(item.qty) || 0) + addQty;
      item.lastRestockDate = todayISO();
      if (estDays > 0) item.estDaysPerUnit = estDays;

      if (cost > 0) {
        recordTransaction({
          id: 'tx_rs_' + Date.now(),
          date: todayISO(),
          title: `Restock ${item.name} (+${addQty} ${item.unit})`,
          type: 'OUT',
          category: 'Lainnya',
          walletId,
          amount: cost
        });
      } else {
        saveState();
      }
      closeModal();
      showToast(`${item.name} ditambah +${addQty} ${item.unit}${cost > 0 ? ' & dicatat ke kas' : ''}.`);
      navigateTo('stok');
    }

    function openAddStockModal() {
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Tambah stok kamar</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="saveNewStock(event)" class="stack-8">
          <input id="st-name" type="text" placeholder="Nama barang (misal: Air Galon / Tisu gulung)" class="input-field" required />
          <div class="grid grid-cols-3 gap-2">
            <div class="stack-8">
              <label for="st-qty" class="text-[11px]" style="color: var(--muted);">Jumlah</label>
              <input id="st-qty" type="number" min="0" value="2" class="input-field font-mono" required />
            </div>
            <div class="stack-8">
              <label for="st-min" class="text-[11px]" style="color: var(--muted);">Ingatkan jika ≤</label>
              <input id="st-min" type="number" min="0" value="1" class="input-field font-mono" required />
            </div>
            <div class="stack-8">
              <label for="st-unit" class="text-[11px]" style="color: var(--muted);">Satuan</label>
              <input id="st-unit" type="text" value="pcs" placeholder="galon/pak" class="input-field" required />
            </div>
          </div>
          <div class="stack-8">
            <label for="st-est" class="text-[12px]" style="color: var(--text-2);">Perkiraan tahan berapa hari per 1 pcs? (opsional)</label>
            <input id="st-est" type="number" min="0" placeholder="Misal: galon = 5, beras = 25" class="input-field font-mono" />
          </div>
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan</button>
          </div>
        </form>
      `);
    }

    function saveNewStock(e) {
      e.preventDefault();
      const name = document.getElementById('st-name').value.trim();
      const qty = Number(document.getElementById('st-qty').value) || 0;
      const minQty = Number(document.getElementById('st-min').value) || 0;
      const unit = document.getElementById('st-unit').value.trim() || 'pcs';
      const estDaysPerUnit = Math.max(0, Number(document.getElementById('st-est')?.value) || 0);
      if (!name) return;
      const item = { id: 'inv_' + Date.now(), name, qty, minQty, unit, lastRestockDate: todayISO() };
      if (estDaysPerUnit > 0) item.estDaysPerUnit = estDaysPerUnit;
      state.inventory.push(item);
      saveState();
      closeModal();
      showToast(`${name} ditambahkan ke stok kamar.`);
      navigateTo('stok');
    }

    function deleteStock(id) {
      state.inventory = state.inventory.filter(i => i.id !== id);
      saveState();
      navigateTo('stok');
    }

    function openAddWarrantyModal() {
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Catat garansi perangkat</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="saveNewWarranty(event)" class="stack-8">
          <input id="wr-name" type="text" placeholder="Nama barang elektronik" class="input-field" required />
          <div class="grid grid-cols-2 gap-2">
            <input id="wr-buy" type="date" value="${todayISO()}" class="input-field" required />
            <input id="wr-exp" type="date" value="${addDaysISO(todayISO(), 365)}" class="input-field" required />
          </div>
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan</button>
          </div>
        </form>
      `);
    }

    function saveNewWarranty(e) {
      e.preventDefault();
      const name = document.getElementById('wr-name').value.trim();
      const purchaseDate = document.getElementById('wr-buy').value;
      const expiryDate = document.getElementById('wr-exp').value;
      if (!name) return;
      state.warranties.push({ id: 'war_' + Date.now(), name, purchaseDate, expiryDate });
      saveState();
      closeModal();
      showToast('Garansi perangkat tersimpan.');
      navigateTo('stok');
    }

    function deleteWarranty(id) {
      state.warranties = state.warranties.filter(w => w.id !== id);
      saveState();
      navigateTo('stok');
    }

    function addShoppingItem(e) {
      e.preventDefault();
      const inp = document.getElementById('buy-quick-name');
      const name = (inp?.value || '').trim();
      if (!name) return;
      state.inventory.unshift({ id: 'inv_' + Date.now(), name, bought: false, note: '' });
      saveState();
      showToast(`"${name}" masuk daftar belanja.`);
      navigateTo('stok');
    }

    function toggleShoppingItem(id) {
      const item = state.inventory.find(i => i.id === id);
      if (!item) return;
      if (item.bought) {
        item.bought = false;
        saveState();
        navigateTo('stok');
        return;
      }
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Sudah dibeli: ${esc(item.name)}</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="confirmShoppingBought(event, '${item.id}')" class="stack-8">
          <p class="text-[12px]" style="color: var(--muted);">Kalau mau langsung tercatat ke buku kas, isi harganya. Kalau tidak, kosongkan saja.</p>
          <div class="stack-8">
            <label for="buy-price" class="text-[12px]" style="color: var(--text-2);">Harga (Rp) — opsional</label>
            <input id="buy-price" type="number" min="0" step="500" placeholder="Misal: 21000" class="input-field font-mono" />
          </div>
          <input id="buy-wallet" type="hidden" value="${state.wallets[0]?.id || 'w_utama'}" />
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Tandai selesai</button>
          </div>
        </form>
      `);
    }

    function confirmShoppingBought(e, id) {
      e.preventDefault();
      const item = state.inventory.find(i => i.id === id);
      if (!item) return;
      const price = Math.max(0, Number(document.getElementById('buy-price')?.value) || 0);
      const walletId = document.getElementById('buy-wallet')?.value || state.wallets[0]?.id;
      item.bought = true;
      item.boughtDate = todayISO();
      if (price > 0) {
        item.lastPrice = price;
        recordTransaction({
          id: 'tx_buy_' + Date.now(),
          date: todayISO(),
          title: `Beli: ${item.name}`,
          type: 'OUT',
          category: 'Lainnya',
          walletId,
          amount: price
        });
      } else {
        saveState();
      }
      closeModal();
      showToast(price > 0 ? `${item.name} selesai & dicatat ke kas.` : `${item.name} ditandai sudah dibeli.`);
      navigateTo('stok');
    }

    function clearBoughtItems() {
      state.inventory = state.inventory.filter(i => !i.bought);
      saveState();
      showToast('Daftar barang yang sudah dibeli dibersihkan.');
      navigateTo('stok');
    }

    function renderStok(el) {
      const pending = state.inventory.filter(i => !i.bought);
      const done = state.inventory.filter(i => i.bought);

      el.innerHTML = `
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div class="surface-card lg:col-span-7 stack-16">
            <div>
              <h2 class="text-[15px] font-semibold">Daftar belanja kos</h2>
              <p class="text-[12px] mt-0.5" style="color: var(--muted);">Tulis barang yang perlu dibeli. Centang saat sudah dibeli — opsional langsung tercatat ke buku kas.</p>
            </div>

            <form onsubmit="addShoppingItem(event)" class="row-8">
              <input id="buy-quick-name" type="text" placeholder="Contoh: Air galon, sabun cuci, tisu..." class="input-field flex-1" required />
              <button type="submit" class="btn btn-primary shrink-0">Tambah</button>
            </form>

            <div class="stack-8">
              <div class="flex items-center justify-between text-[12px]" style="color: var(--muted);">
                <span class="font-medium">Perlu dibeli (${pending.length})</span>
              </div>
              ${pending.length === 0
                ? `<div class="surface-subtle text-[13px]" style="color: var(--accent);">Daftar kosong — belum ada barang yang perlu dibeli.</div>`
                : pending.map(item => `
                  <div class="surface-subtle flex items-center justify-between gap-2">
                    <label class="flex items-center gap-3 min-w-0 flex-1 cursor-pointer">
                      <input type="checkbox" onchange="toggleShoppingItem('${item.id}')" style="width:18px; height:18px; accent-color: var(--accent);" />
                      <span class="font-medium truncate">${esc(item.name)}</span>
                    </label>
                    <button type="button" onclick="deleteStock('${item.id}')" class="btn btn-ghost btn-icon shrink-0" style="min-height:38px; width:38px;" title="Hapus"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                  </div>
                `).join('')
              }
            </div>

            ${done.length > 0 ? `
              <div class="stack-8 pt-2 border-t" style="border-color: var(--border);">
                <div class="flex items-center justify-between gap-2 text-[12px]" style="color: var(--muted);">
                  <span class="font-medium">Sudah dibeli (${done.length})</span>
                  <button type="button" onclick="clearBoughtItems()" class="underline" style="background:none; border:none; color: var(--muted); cursor:pointer; padding:0;">Bersihkan</button>
                </div>
                ${done.map(item => `
                  <div class="surface-subtle flex items-center justify-between gap-2" style="opacity:0.72;">
                    <label class="flex items-center gap-3 min-w-0 flex-1 cursor-pointer">
                      <input type="checkbox" checked onchange="toggleShoppingItem('${item.id}')" style="width:18px; height:18px; accent-color: var(--accent);" />
                      <span class="truncate" style="text-decoration: line-through;">${esc(item.name)}</span>
                      ${item.lastPrice ? `<span class="badge font-mono shrink-0">${fmtRpPlain(item.lastPrice)}</span>` : ''}
                    </label>
                    <button type="button" onclick="deleteStock('${item.id}')" class="btn btn-ghost btn-icon shrink-0" style="min-height:38px; width:38px;" title="Hapus"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <div class="surface-card lg:col-span-5 stack-16">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-[15px] font-semibold">Arsip garansi barang</h2>
              <button type="button" onclick="openAddWarrantyModal()" class="btn btn-secondary">Tambah</button>
            </div>
            <div class="stack-8">
              ${state.warranties.map(w => `
                <div class="surface-subtle flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <div class="font-medium truncate">${esc(w.name)}</div>
                    <div class="text-[12px] font-mono" style="color: var(--muted);">Beli ${esc(w.purchaseDate)} · Habis ${esc(w.expiryDate)}</div>
                  </div>
                  <button type="button" onclick="deleteWarranty('${w.id}')" class="btn btn-ghost btn-icon"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      `;
    }

    // =========================================================================
    // 11. MODULE 7: LAUNDRY
    // =========================================================================
    function setLaundryQuickDays(days) {
      const inp = document.getElementById('ld-date');
      if (inp) inp.value = addDaysISO(todayISO(), days);
    }

    function openAddLaundryModal() {
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Catat cucian laundry</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="saveNewLaundry(event)" class="stack-8">
          <input id="ld-shop" type="text" placeholder="Nama tempat laundry" class="input-field" required />
          <div class="grid grid-cols-2 gap-2">
            <div class="stack-8">
              <label for="ld-weight" class="text-[11px]" style="color: var(--muted);">Berat (kg)</label>
              <input id="ld-weight" type="number" step="0.5" min="0.5" value="3.0" class="input-field font-mono" required />
            </div>
            <div class="stack-8">
              <label for="ld-cost" class="text-[11px]" style="color: var(--muted);">Biaya (Rp)</label>
              <input id="ld-cost" type="number" step="1000" min="1000" value="21000" class="input-field font-mono" required />
            </div>
          </div>
          <div class="stack-8">
            <label for="ld-date" class="text-[12px]" style="color: var(--text-2);">Kapan selesai / diambil? (sesuai nota toko)</label>
            <div class="grid grid-cols-3 gap-2">
              <button type="button" onclick="setLaundryQuickDays(1)" class="btn btn-secondary text-[12px]" style="min-height:38px; padding:0 8px;">Kilat (1 hr)</button>
              <button type="button" onclick="setLaundryQuickDays(2)" class="btn btn-secondary text-[12px]" style="min-height:38px; padding:0 8px;">Reguler (2 hr)</button>
              <button type="button" onclick="setLaundryQuickDays(3)" class="btn btn-secondary text-[12px]" style="min-height:38px; padding:0 8px;">Santai (3 hr)</button>
            </div>
            <input id="ld-date" type="date" value="${addDaysISO(todayISO(), 2)}" class="input-field font-mono" required />
          </div>
          <input id="ld-wallet" type="hidden" value="${state.wallets[0]?.id || 'w_utama'}" />
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan &amp; ingetin aku</button>
          </div>
        </form>
      `);
    }

    function saveNewLaundry(e) {
      e.preventDefault();
      const shop = document.getElementById('ld-shop').value.trim();
      const weight = Number(document.getElementById('ld-weight').value) || 1;
      const cost = Number(document.getElementById('ld-cost').value) || 0;
      const pickupDate = document.getElementById('ld-date').value || todayISO();
      const walletId = document.getElementById('ld-wallet')?.value || state.wallets[0]?.id;
      if (!shop || cost <= 0) return;
      state.laundry.unshift({ id: 'ld_' + Date.now(), shop, weight, cost, pickupDate, status: 'Dicuci' });
      recordTransaction({
        id: 'tx_ld_' + Date.now(),
        date: todayISO(),
        title: `${shop} (${weight} kg)`,
        type: 'OUT',
        category: 'Laundry',
        walletId,
        amount: cost
      });
      closeModal();
      showToast('Order laundry dicatat.');
      navigateTo('laundry');
    }

    function cycleLaundryStatus(id) {
      const ld = state.laundry.find(x => x.id === id);
      if (!ld) return;
      const order = ['Dicuci', 'Siap diambil', 'Selesai'];
      ld.status = order[(order.indexOf(ld.status) + 1) % order.length];
      saveState();
      showToast(`Status laundry: ${ld.status}.`);
      navigateTo('laundry');
    }

    function deleteLaundry(id) {
      state.laundry = state.laundry.filter(x => x.id !== id);
      saveState();
      navigateTo('laundry');
    }

    function renderLaundry(el) {
      const washingCount = state.laundry.filter(l => l.status === 'Dicuci').length;
      const readyCount = state.laundry.filter(l => l.status === 'Siap diambil').length;

      el.innerHTML = `
        <section class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="surface-card stack-8">
            <div class="text-[12px]" style="color: var(--muted);">Sedang dicuci</div>
            <div class="text-[24px] font-semibold font-mono">${washingCount} cucian</div>
          </div>
          <div class="surface-card stack-8">
            <div class="text-[12px]" style="color: var(--muted);">Siap diambil</div>
            <div class="text-[24px] font-semibold font-mono" style="color:${readyCount > 0 ? 'var(--warning)' : 'var(--accent)'};">${readyCount} cucian</div>
          </div>
        </section>

        <section class="surface-card stack-16">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-[15px] font-semibold">Pelacak laundry kiloan</h2>
              <p class="text-[12px] mt-0.5" style="color: var(--muted);">Catat pas nitip + pilih lama selesai dari nota toko. KosMate bakal ingetin di notifikasi &amp; kalender pas waktunya ambil.</p>
            </div>
            <button type="button" onclick="openAddLaundryModal()" class="btn btn-primary">Titip laundry</button>
          </div>
          <div class="stack-8">
            ${state.laundry.length === 0
              ? `<div class="surface-subtle text-[13px]" style="color: var(--muted);">Belum ada cucian tercatat. Klik <strong>Titip laundry</strong> pas antar cucian ke toko.</div>`
              : state.laundry.map(ld => {
                const diff = diffDaysFromToday(ld.pickupDate);
                const whenText = ld.status === 'Selesai'
                  ? `Selesai · ${ld.pickupDate}`
                  : (diff === null ? ld.pickupDate : (diff < 0 ? `Telat ${Math.abs(diff)} hr` : (diff === 0 ? 'Ambil hari ini' : (diff === 1 ? 'Besok' : `${diff} hari lagi`))));
                const nextBtnLabel = ld.status === 'Dicuci'
                  ? 'Tandai siap diambil'
                  : (ld.status === 'Siap diambil' ? 'Sudah diambil' : 'Buka lagi');
                return `
                  <div class="surface-subtle flex flex-wrap items-center justify-between gap-2">
                    <div class="min-w-0">
                      <div class="row-8">
                        <span class="font-medium">${esc(ld.shop)}</span>
                        <span class="badge ${ld.status === 'Selesai' ? 'badge-accent' : 'badge-warning'}">${esc(ld.status)}</span>
                        ${ld.status !== 'Selesai' ? `<span class="badge font-mono">${esc(whenText)}</span>` : ''}
                      </div>
                      <div class="text-[12px] mt-0.5" style="color: var(--muted);">${ld.weight} kg · Jadwal ambil <span class="font-mono">${esc(ld.pickupDate)}</span> · ${fmtRp(ld.cost)}</div>
                    </div>
                    <div class="row-8">
                      <button type="button" onclick="cycleLaundryStatus('${ld.id}')" class="btn ${ld.status === 'Siap diambil' ? 'btn-primary' : 'btn-secondary'}" style="min-height:40px; padding:0 12px; font-size:12px;">${nextBtnLabel}</button>
                      <button type="button" onclick="deleteLaundry('${ld.id}')" class="btn btn-ghost btn-icon" style="min-height:40px; width:40px;" title="Hapus"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                    </div>
                  </div>
                `;
              }).join('')
            }
          </div>
        </section>
      `;
    }

    // =========================================================================
    // 12. MODULE 8: KALENDER
    // =========================================================================
    function shiftCalendarMonth(delta) {
      const dt = new Date(selectedCalYear, selectedCalMonth + delta, 1);
      selectedCalYear = dt.getFullYear();
      selectedCalMonth = dt.getMonth();
      const maxD = new Date(selectedCalYear, selectedCalMonth + 1, 0).getDate();
      selectedCalDay = Math.min(selectedCalDay, maxD);
      navigateTo('kalender');
    }

    function jumpCalendarToday() {
      const now = new Date();
      selectedCalYear = now.getFullYear();
      selectedCalMonth = now.getMonth();
      selectedCalDay = now.getDate();
      navigateTo('kalender');
    }

    function buildCalendarTimelineEventsForDate(isoDate) {
      const events = [];
      const [yy, mm, dd] = isoDate.split('-').map(Number);
      const daysInTargetMonth = new Date(yy, mm, 0).getDate();
      const leaseEnd = state.settings.leaseEndDate || '';

      if (leaseEnd && leaseEnd === isoDate) {
        events.push({ title: 'Kontrak sewa kos berakhir', meta: 'Konfirmasi perpanjang ke pemilik kos', right: 'Kontrak', color: 'var(--danger)', cls: 'is-danger', isRp: false });
      }
      state.bills.forEach(b => {
        const matchWeekly = b.cycle === 'weekly' && b.nextDueDate === isoDate;
        const matchMonthly = b.cycle !== 'weekly' && Math.min(b.dueDay, daysInTargetMonth) === dd;
        if (matchWeekly || matchMonthly) {
          events.push({
            title: b.name,
            meta: b.paid ? 'Sudah lunas' : (b.cycle === 'weekly' ? 'Langganan mingguan' : 'Jatuh tempo bulanan'),
            right: fmtRpPlain(b.amount),
            color: b.paid ? 'var(--accent)' : 'var(--warning)',
            cls: b.paid ? '' : 'is-urgent',
            isRp: true
          });
        }
      });
      state.laundry.filter(ld => ld.pickupDate === isoDate).forEach(ld => {
        events.push({ title: `Ambil laundry: ${ld.shop}`, meta: `${ld.weight} kg · ${ld.status}`, right: ld.status, color: 'var(--text-2)', cls: '', isRp: false });
      });
      state.warranties.filter(w => w.expiryDate === isoDate).forEach(w => {
        events.push({ title: `Garansi habis: ${w.name}`, meta: `Beli ${w.purchaseDate}`, right: 'Garansi', color: 'var(--danger)', cls: 'is-danger', isRp: false });
      });
      state.transactions.filter(t => t.date === isoDate).forEach(t => {
        events.push({
          title: t.title,
          meta: t.category,
          right: `${t.type === 'IN' ? '+' : '-'}${fmtRpPlain(t.amount)}`,
          color: 'var(--accent)',
          cls: '',
          isRp: true
        });
      });
      return events;
    }

    function renderKalender(el) {
      const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
      const dayNamesLong = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      const daysInMonth = new Date(selectedCalYear, selectedCalMonth + 1, 0).getDate();
      const prevMonthDays = new Date(selectedCalYear, selectedCalMonth, 0).getDate();
      const firstOffset = (new Date(selectedCalYear, selectedCalMonth, 1).getDay() + 6) % 7;
      const monthPrefix = `${selectedCalYear}-${String(selectedCalMonth + 1).padStart(2, '0')}`;
      const realToday = todayISO();
      const leaseEnd = state.settings.leaseEndDate || '';

      const safeSelDay = Math.min(selectedCalDay, daysInMonth);
      selectedCalDay = safeSelDay;
      const selISO = `${monthPrefix}-${String(safeSelDay).padStart(2, '0')}`;
      const selDateObj = new Date(selectedCalYear, selectedCalMonth, safeSelDay, 12, 0, 0);
      const selEvents = buildCalendarTimelineEventsForDate(selISO);

      // Kumpulkan sel kalender termasuk tanggal pudar bulan sebelum & sesudah agar grid selalu penuh rapi
      const cells = [];
      for (let i = firstOffset - 1; i >= 0; i--) {
        cells.push({ day: prevMonthDays - i, outside: true });
      }
      for (let d = 1; d <= daysInMonth; d++) {
        cells.push({ day: d, outside: false });
      }
      const rem = cells.length % 7;
      if (rem !== 0) {
        for (let d = 1; d <= 7 - rem; d++) cells.push({ day: d, outside: true });
      }

      // Kumpulkan grup tanggal pengingat berikutnya dalam 14 hari ke depan dari hari ini
      const upcomingGroups = [];
      for (let i = 0; i <= 14; i++) {
        const iso = addDaysISO(realToday, i);
        if (iso === selISO) continue;
        const ev = buildCalendarTimelineEventsForDate(iso).filter(e => e.meta !== 'Makan & Minum' && e.meta !== 'Transport' && e.meta !== 'Lainnya' && e.meta !== 'Pemasukan');
        if (ev.length > 0) {
          const dt = new Date(iso + 'T12:00:00');
          const label = i === 0 ? 'Hari ini' : (i === 1 ? 'Besok' : `${dayNamesLong[dt.getDay()]}, ${dt.getDate()} ${monthNames[dt.getMonth()].slice(0, 3)}`);
          upcomingGroups.push({ iso, label, events: ev, count: ev.length });
        }
      }

      const activeSubsCount = state.bills.filter(b => !b.paid).length;
      const renderTimelineGroup = (heading, subTag, events) => `
        <div class="cal-tl-group">
          <div class="cal-tl-date-head">
            <span>${esc(heading)}</span>
            <span>${esc(subTag)}</span>
          </div>
          <div>
            ${events.map(ev => `
              <div class="cal-tl-row">
                <div class="cal-tl-rail">
                  <span class="cal-tl-node" style="border-color:${ev.color};"></span>
                  <span class="cal-tl-line"></span>
                </div>
                <div class="cal-tl-card ${ev.cls}" style="margin-bottom:8px;">
                  <div class="min-w-0">
                    <div class="font-medium text-[13px] truncate">${esc(ev.title)}</div>
                    <div class="text-[11px] mt-0.5" style="color: var(--muted);">${esc(ev.meta)}</div>
                  </div>
                  <div class="shrink-0 font-semibold ${ev.isRp ? 'font-mono text-[13px]' : 'text-[11px]'}">${ev.isRp ? `<span class="money-val">${esc(ev.right)}</span>` : `<span class="badge">${esc(ev.right)}</span>`}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      el.innerHTML = `
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div class="surface-card lg:col-span-7 stack-16">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 class="text-[16px] font-semibold">${monthNames[selectedCalMonth]} ${selectedCalYear}</h2>
                <p class="text-[12px]" style="color: var(--muted);">${activeSubsCount} tagihan &amp; langganan aktif</p>
              </div>
              <div class="row-8">
                <button type="button" onclick="shiftCalendarMonth(-1)" class="btn btn-secondary btn-icon" aria-label="Bulan sebelumnya" style="min-height:40px; width:40px; border-radius:9999px;"><i data-lucide="chevron-left" class="w-4 h-4"></i></button>
                <button type="button" onclick="shiftCalendarMonth(1)" class="btn btn-secondary btn-icon" aria-label="Bulan berikutnya" style="min-height:40px; width:40px; border-radius:9999px;"><i data-lucide="chevron-right" class="w-4 h-4"></i></button>
                <button type="button" onclick="jumpCalendarToday()" class="btn btn-secondary" style="min-height:40px; padding:0 14px; border-radius:9999px;">Hari ini</button>
              </div>
            </div>

            <div class="cal-soft-surface">
              <div class="grid grid-cols-7 gap-1">
                ${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(d => `<div class="cal-weekday">${d}</div>`).join('')}
                ${cells.map(c => {
                  if (c.outside) return `<div class="cal-cell is-outside" aria-hidden="true">${c.day}</div>`;
                  const d = c.day;
                  const dISO = `${monthPrefix}-${String(d).padStart(2, '0')}`;
                  const hasBill = state.bills.some(b => b.cycle === 'weekly' ? b.nextDueDate === dISO : Math.min(b.dueDay, daysInMonth) === d);
                  const hasTx = state.transactions.some(t => t.date === dISO);
                  const hasLaundry = state.laundry.some(ld => ld.pickupDate === dISO);
                  const hasAlert = state.warranties.some(w => w.expiryDate === dISO) || Boolean(leaseEnd && leaseEnd === dISO);
                  const isSel = d === safeSelDay;
                  const isToday = dISO === realToday;
                  return `
                    <button type="button" onclick="selectedCalDay=${d}; navigateTo('kalender')" class="cal-cell ${isSel ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}">
                      <span>${d}</span>
                      <span class="cal-cell-dots">
                        ${hasBill ? `<span class="cal-dot" style="background-color:${isSel ? 'var(--accent-fg)' : 'var(--warning)'};"></span>` : ''}
                        ${hasTx ? `<span class="cal-dot" style="background-color:${isSel ? 'var(--accent-fg)' : 'var(--accent)'};"></span>` : ''}
                        ${hasLaundry ? `<span class="cal-dot" style="background-color:${isSel ? 'var(--accent-fg)' : 'var(--text-2)'};"></span>` : ''}
                        ${hasAlert ? `<span class="cal-dot" style="background-color:${isSel ? 'var(--accent-fg)' : 'var(--danger)'};"></span>` : ''}
                      </span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="flex flex-wrap gap-3 text-[11px]" style="color: var(--muted);">
              <span class="inline-flex items-center gap-1.5"><span class="cal-dot" style="background-color: var(--warning); width:7px; height:7px;"></span>Tagihan / Weekly</span>
              <span class="inline-flex items-center gap-1.5"><span class="cal-dot" style="background-color: var(--accent); width:7px; height:7px;"></span>Transaksi</span>
              <span class="inline-flex items-center gap-1.5"><span class="cal-dot" style="background-color: var(--text-2); width:7px; height:7px;"></span>Ambil laundry</span>
              <span class="inline-flex items-center gap-1.5"><span class="cal-dot" style="background-color: var(--danger); width:7px; height:7px;"></span>Garansi / Kontrak</span>
            </div>
          </div>

          <div class="surface-card lg:col-span-5 stack-16">
            <div class="stack-16 max-h-[460px] overflow-y-auto pr-1">
              ${selEvents.length > 0
                ? renderTimelineGroup(`${dayNamesLong[selDateObj.getDay()]}, ${safeSelDay} ${monthNames[selectedCalMonth]}`, selISO === realToday ? 'Hari ini' : `${selEvents.length} agenda`, selEvents)
                : `
                  <div class="cal-tl-group">
                    <div class="cal-tl-date-head">
                      <span>${dayNamesLong[selDateObj.getDay()]}, ${safeSelDay} ${monthNames[selectedCalMonth]}</span>
                      <span>${selISO === realToday ? 'Hari ini' : 'Kosong'}</span>
                    </div>
                    <div class="surface-subtle text-[13px]" style="color: var(--muted);">Tidak ada jadwal di tanggal ini.</div>
                  </div>
                `
              }
              ${upcomingGroups.slice(0, 3).map(g => renderTimelineGroup(g.label, `${g.count} pengingat`, g.events)).join('')}
            </div>

            <div class="pt-2 border-t stack-8" style="border-color: var(--border);">
              <label for="cal-lease-date" class="text-[12px]" style="color: var(--text-2);">Tanggal habis kontrak kos</label>
              <input id="cal-lease-date" type="date" value="${esc(leaseEnd)}" onchange="state.settings.leaseEndDate=this.value; saveState(); showToast('Tanggal kontrak kos disimpan.'); navigateTo('kalender');" class="input-field font-mono" />
            </div>
          </div>
        </section>
      `;
    }

    // =========================================================================
    // 13. MODULE 9: RADAR SEKITAR (LEAFLET + OVERPASS API)
    // =========================================================================
    function distKm(lat1, lng1, lat2, lng2) {
      const R = 6371;
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLng = (lng2 - lng1) * Math.PI / 180;
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    function getFilteredRadarSpots() {
      const sourcePool = radarLivePOIs.length > 0 ? radarLivePOIs : FALLBACK_POIS;
      const base = [...state.savedPins, ...sourcePool];
      return base
        .map(s => ({ ...s, distance: distKm(radarCenter.lat, radarCenter.lng, s.lat, s.lng) }))
        .filter(s => s.distance <= radarRadiusKm && (radarCategory === 'Semua' || s.cat === radarCategory))
        .sort((a, b) => a.distance - b.distance);
    }

    function getRadarZoomForRadius(km) {
      if (km <= 1) return 15;
      if (km <= 3) return 14;
      if (km <= 5) return 13;
      return 12;
    }

    function buildOsmSpotNote(tags) {
      const parts = [];
      if (tags['addr:street']) parts.push(tags['addr:street']);
      if (tags.cuisine) parts.push(String(tags.cuisine).replace(/;/g, ', '));
      else if (tags.amenity === 'pharmacy') parts.push('Apotek');
      else if (tags.amenity === 'fuel') parts.push('SPBU');
      else if (tags.amenity === 'bank') parts.push('Bank');
      else if (tags.amenity === 'atm') parts.push('ATM');
      else if (tags.shop === 'convenience' || tags.shop === 'supermarket') parts.push('Minimarket');
      else if (tags.shop === 'laundry' || tags.shop === 'dry_cleaning' || tags.amenity === 'laundry') parts.push('Laundry');
      else if (tags.amenity === 'cafe' || tags.shop === 'coffee') parts.push('Kafe & Kopi');
      else if (tags.amenity === 'fast_food') parts.push('Makan cepat');
      if (tags.opening_hours) parts.push(tags.opening_hours);
      return parts.length ? parts.join(' · ') : 'Terdeteksi dari peta OpenStreetMap';
    }

    const RADAR_CAT_STYLE = {
      'Makan hemat': { cls: 'pin-food', color: '#C26D3A' },
      'ATM & Minimarket': { cls: 'pin-atm', color: '#2D6E7E' },
      'Laundry': { cls: 'pin-laundry', color: '#5B5B9A' },
      'Pin pribadi': { cls: 'pin-personal', color: '#3D7A5A' }
    };

    function renderRadarSpotsList() {
      const listEl = document.getElementById('radar-spots-list');
      const statusEl = document.getElementById('radar-status-text');
      const countEl = document.getElementById('radar-count-badge');
      if (statusEl) statusEl.textContent = radarStatusMsg;
      if (!listEl) return;

      const spots = getFilteredRadarSpots();
      if (countEl) countEl.textContent = `${spots.length} titik`;
      if (spots.length === 0) {
        listEl.innerHTML = `<div class="surface-subtle text-[13px]" style="color: var(--muted);">Belum ada tempat dalam radius ${radarRadiusKm} km untuk kategori ini. Coba klik <strong>Scan area ini</strong> atau perbesar radius.</div>`;
        return;
      }

      listEl.innerHTML = spots.map(s => {
        const isSel = s.id === radarSelectedId;
        const isCustom = state.savedPins.some(p => p.id === s.id);
        const st = RADAR_CAT_STYLE[s.cat] || { cls: 'pin-atm', color: '#2D6E7E' };
        return `
          <div onclick="focusRadarSpot('${s.id}')" class="surface-subtle stack-8 cursor-pointer" style="${isSel ? 'border-color: var(--accent); background-color: var(--accent-tint);' : ''}">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <span class="radar-cat-dot" style="background-color:${st.color};"></span>
                  <span class="font-medium truncate">${esc(s.name)}</span>
                </div>
                <div class="text-[12px]" style="color: var(--muted);">${esc(s.cat)} · ${s.distance.toFixed(2)} km</div>
              </div>
              ${isCustom ? `<button type="button" onclick="event.stopPropagation(); deletePin('${s.id}')" class="btn btn-ghost btn-icon"><i data-lucide="trash-2" class="w-4 h-4"></i></button>` : ''}
            </div>
            <div class="text-[12px]" style="color: var(--text-2);">${esc(s.note || 'Titik sekitar kos')}</div>
          </div>
        `;
      }).join('');
      safeIcons();
    }

    function renderRadarMarkers() {
      if (!radarMap || typeof L === 'undefined') return;
      Object.values(radarMarkers).forEach(m => { try { radarMap.removeLayer(m); } catch (e) {} });
      radarMarkers = {};

      if (radarCircle) { try { radarMap.removeLayer(radarCircle); } catch (e) {} }
      const accentHex = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#303D59';
      radarCircle = L.circle([radarCenter.lat, radarCenter.lng], {
        radius: radarRadiusKm * 1000,
        color: accentHex,
        weight: 1.5,
        fillColor: accentHex,
        fillOpacity: 0.08
      }).addTo(radarMap);

      const userIcon = L.divIcon({ className: '', html: '<div class="kosmate-user-pin"></div>', iconSize: [14, 14], iconAnchor: [7, 7] });
      radarMarkers.__center = L.marker([radarCenter.lat, radarCenter.lng], { icon: userIcon }).addTo(radarMap).bindPopup('Titik pusat radar');

      getFilteredRadarSpots().forEach(s => {
        const st = RADAR_CAT_STYLE[s.cat] || { cls: 'pin-atm', color: '#2D6E7E' };
        const isSel = s.id === radarSelectedId;
        const size = isSel ? 20 : 14;
        const icon = L.divIcon({
          className: '',
          html: `<div class="kosmate-spot-pin ${st.cls} ${isSel ? 'selected' : ''}"></div>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size]
        });
        const m = L.marker([s.lat, s.lng], { icon })
          .addTo(radarMap)
          .bindPopup(`<strong>${esc(s.name)}</strong><br/><span style="color:${st.color};font-weight:600;">${esc(s.cat)}</span> · ${s.distance.toFixed(2)} km`)
          .on('click', () => {
            radarSelectedId = s.id;
            renderRadarSpotsList();
          });
        radarMarkers[s.id] = m;
      });

      renderRadarSpotsList();
    }

    function initRadarMap() {
      const mapEl = document.getElementById('radar-map');
      if (!mapEl || typeof L === 'undefined') return;

      radarMap = L.map(mapEl, { zoomControl: true }).setView([radarCenter.lat, radarCenter.lng], getRadarZoomForRadius(radarRadiusKm));
      const tileUrl = radarLayer === 'sat'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      L.tileLayer(tileUrl, { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(radarMap);

      radarMap.on('moveend', () => {
        if (!radarAutoScan || !radarMap) return;
        const c = radarMap.getCenter();
        radarCenter = { lat: c.lat, lng: c.lng };
        clearTimeout(radarDebounceTimer);
        radarDebounceTimer = setTimeout(() => scanRadarArea(), 550);
      });

      if (typeof ResizeObserver !== 'undefined') {
        radarResizeObs = new ResizeObserver(() => {
          if (radarMap) radarMap.invalidateSize();
        });
        radarResizeObs.observe(mapEl);
      }

      renderRadarMarkers();
      setTimeout(() => {
        if (!radarMap) return;
        radarMap.invalidateSize();
        if (radarCircle) {
          try { radarMap.fitBounds(radarCircle.getBounds(), { padding: [16, 16], maxZoom: 15 }); } catch (e) {}
        }
      }, 250);

      // Coba deteksi lokasi GPS otomatis 1x saat pertama buka halaman Radar
      if (!radarGeoTried) {
        radarGeoTried = true;
        locateRadarUser(true);
      }
    }

    let radarScanning = false;
    let radarScanSeq = 0;
    let radarScanAbort = null;

    async function fetchOverpassWithMirrors(query, onProgress) {
      const endpoints = [
        'https://overpass-api.de/api/interpreter',
        'https://overpass.kumi.systems/api/interpreter',
        'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
        'https://lz4.overpass-api.de/api/interpreter'
      ];
      let lastErr = null;
      for (let i = 0; i < endpoints.length; i++) {
        const url = endpoints[i];
        if (onProgress) onProgress(i + 1, endpoints.length);
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        radarScanAbort = ctrl;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 8500) : null;
        try {
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
            body: 'data=' + encodeURIComponent(query),
            signal: ctrl ? ctrl.signal : undefined
          });
          if (timer) clearTimeout(timer);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          if (data && Array.isArray(data.elements)) return data;
          throw new Error('Respons server peta tidak lengkap');
        } catch (err) {
          if (timer) clearTimeout(timer);
          lastErr = err;
        }
      }
      throw lastErr || new Error('Semua server Overpass sibuk');
    }

    async function scanRadarArea() {
      if (radarScanning) return;
      if (radarMap) {
        const c = radarMap.getCenter();
        radarCenter = { lat: c.lat, lng: c.lng };
      }
      const mySeq = ++radarScanSeq;
      radarScanning = true;
      const setBtnBusy = (busy) => {
        const btn = document.getElementById('btn-radar-scan');
        if (!btn) return;
        btn.disabled = busy;
        btn.textContent = busy ? 'Memindai...' : 'Scan area ini';
      };
      setBtnBusy(true);

      const rMeters = Math.min(Math.max(500, radarRadiusKm * 1000), 10000);
      const lat = radarCenter.lat.toFixed(6);
      const lng = radarCenter.lng.toFixed(6);
      const nwrQuery = `[out:json][timeout:10];(nwr["amenity"~"restaurant|fast_food|cafe|food_court|atm|bank|pharmacy|fuel|laundry"](around:${rMeters},${lat},${lng});nwr["shop"~"convenience|supermarket|grocery|bakery|kiosk|laundry|dry_cleaning"](around:${rMeters},${lat},${lng}););out center 250;`;
      const nodeQuery = `[out:json][timeout:10];(node["amenity"~"restaurant|fast_food|cafe|atm|bank|pharmacy|fuel|laundry"](around:${rMeters},${lat},${lng});node["shop"~"convenience|supermarket|grocery|bakery|laundry"](around:${rMeters},${lat},${lng}););out 200;`;

      radarStatusMsg = `Memindai area radius ${radarRadiusKm} km...`;
      renderRadarSpotsList();

      try {
        let data;
        try {
          data = await fetchOverpassWithMirrors(nwrQuery, (idx, total) => {
            if (mySeq !== radarScanSeq) return;
            radarStatusMsg = `Memindai area radius ${radarRadiusKm} km (server ${idx}/${total})...`;
            renderRadarSpotsList();
          });
        } catch (nwrErr) {
          if (mySeq !== radarScanSeq) return;
          radarStatusMsg = `Mode cepat radius ${radarRadiusKm} km (server cadangan)...`;
          renderRadarSpotsList();
          data = await fetchOverpassWithMirrors(nodeQuery);
        }
        if (mySeq !== radarScanSeq) return;
        const seen = new Set();
        const items = [];
        for (const e of (data.elements || [])) {
          const t = e.tags || {};
          if (!t.name) continue;
          const eLat = e.lat ?? e.center?.lat;
          const eLng = e.lon ?? e.center?.lon;
          if (typeof eLat !== 'number' || typeof eLng !== 'number') continue;

          // Hilangkan duplikat nama sama di lokasi hampir berhimpitan
          const dedupKey = `${String(t.name).toLowerCase().trim()}_${eLat.toFixed(3)}_${eLng.toFixed(3)}`;
          if (seen.has(dedupKey)) continue;
          seen.add(dedupKey);

          let cat = 'Makan hemat';
          if (t.shop === 'laundry' || t.shop === 'dry_cleaning' || t.amenity === 'laundry') {
            cat = 'Laundry';
          } else if (
            t.amenity === 'atm' || t.amenity === 'bank' || t.amenity === 'pharmacy' || t.amenity === 'fuel' ||
            t.shop === 'convenience' || t.shop === 'supermarket' || t.shop === 'grocery' ||
            t.shop === 'kiosk' || t.shop === 'variety_store'
          ) {
            cat = 'ATM & Minimarket';
          }

          items.push({
            id: `osm_${e.type || 'n'}_${e.id}`,
            name: t.name,
            cat,
            lat: eLat,
            lng: eLng,
            note: buildOsmSpotNote(t)
          });
        }
        radarLivePOIs = items;
        radarStatusMsg = items.length > 0
          ? `Ketemu ${items.length} tempat aktif dalam radius ${radarRadiusKm} km.`
          : 'Belum ada titik baru di area ini; menampilkan pin tersimpan.';
        if (items.length > 0) showToast(`Ditemukan ${items.length} tempat di radius ${radarRadiusKm} km.`);
      } catch (err) {
        if (mySeq !== radarScanSeq) return;
        radarStatusMsg = 'Server peta lagi sibuk/timeout; menampilkan data lokal. Coba klik Scan lagi atau Buka Google Maps.';
        showToast('Server peta sibuk, coba scan ulang sebentar.', 'warning');
      } finally {
        if (mySeq === radarScanSeq) {
          radarScanning = false;
          radarScanAbort = null;
          setBtnBusy(false);
        }
      }
      renderRadarMarkers();
      if (radarMap && radarCircle) {
        try { radarMap.fitBounds(radarCircle.getBounds(), { padding: [16, 16], maxZoom: 15 }); } catch (e) {}
      }
    }

    function setRadarRadius(km) {
      radarRadiusKm = km;
      navigateTo('radar');
      setTimeout(() => scanRadarArea(), 120);
    }

    function setRadarCategory(cat) {
      radarCategory = cat;
      renderRadarMarkers();
    }

    function toggleRadarLayer() {
      radarLayer = radarLayer === 'street' ? 'sat' : 'street';
      navigateTo('radar');
    }

    function toggleRadarExpand() {
      radarExpanded = !radarExpanded;
      navigateTo('radar');
    }

    function focusRadarSpot(id) {
      radarSelectedId = id;
      const spot = getFilteredRadarSpots().find(s => s.id === id);
      if (spot && radarMap) {
        radarMap.setView([spot.lat, spot.lng], 16, { animate: true });
        if (radarMarkers[id]) radarMarkers[id].openPopup();
      }
      renderRadarSpotsList();
    }

    function locateRadarUser(silent = false) {
      if (!navigator.geolocation) {
        if (!silent) showToast('Browser tidak mendukung deteksi lokasi.', 'warning');
        return;
      }
      if (!silent) {
        radarStatusMsg = 'Mencari lokasi GPS kamu...';
        renderRadarSpotsList();
      }
      navigator.geolocation.getCurrentPosition(
        pos => {
          radarCenter = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          radarStatusMsg = 'Lokasi kamu ditemukan. Memindai area sekitar...';
          if (radarMap) radarMap.setView([radarCenter.lat, radarCenter.lng], getRadarZoomForRadius(radarRadiusKm));
          scanRadarArea();
        },
        () => {
          radarStatusMsg = 'Izin lokasi belum aktif. Izinkan lokasi di browser atau geser peta manual.';
          renderRadarSpotsList();
          if (!silent) showToast('Izin lokasi ditolak. Aktifkan ikon gembok di address bar.', 'warning');
        },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
      );
    }

    function openRadarInGoogleMaps() {
      const c = radarMap ? radarMap.getCenter() : radarCenter;
      const lat = c.lat.toFixed(6);
      const lng = c.lng.toFixed(6);
      const qMap = {
        'Semua': 'makan murah minimarket atm laundry',
        'Makan hemat': 'warteg makan murah',
        'ATM & Minimarket': 'ATM minimarket Indomaret Alfamart',
        'Laundry': 'laundry kiloan',
        'Pin pribadi': 'tempat makan terdekat'
      };
      const q = encodeURIComponent(qMap[radarCategory] || 'tempat makan terdekat');
      window.open(`https://www.google.com/maps/search/${q}/@${lat},${lng},15z`, '_blank', 'noopener,noreferrer');
    }

    function openAddPinModal() {
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Simpan pin tempat pribadi</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="saveNewPin(event)" class="stack-8">
          <input id="pin-name" type="text" placeholder="Nama tempat (misal: Warteg langganan)" class="input-field" required />
          <input id="pin-note" type="text" placeholder="Catatan harga / jam buka" class="input-field" />
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan di pusat peta</button>
          </div>
        </form>
      `);
    }

    function saveNewPin(e) {
      e.preventDefault();
      const name = document.getElementById('pin-name').value.trim();
      const note = document.getElementById('pin-note').value.trim();
      if (!name) return;
      const c = radarMap ? radarMap.getCenter() : radarCenter;
      state.savedPins.unshift({ id: 'pin_' + Date.now(), name, cat: 'Pin pribadi', lat: c.lat, lng: c.lng, note });
      saveState();
      closeModal();
      showToast(`Pin "${name}" disimpan.`);
      renderRadarMarkers();
    }

    function deletePin(id) {
      state.savedPins = state.savedPins.filter(p => p.id !== id);
      saveState();
      showToast('Pin pribadi dihapus.');
      renderRadarMarkers();
    }

    function renderRadar(el) {
      const cats = ['Semua', 'Makan hemat', 'ATM & Minimarket', 'Laundry', 'Pin pribadi'];
      el.innerHTML = `
        <section class="surface-card stack-16">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="row-8">
              ${[1, 3, 5, 10].map(r => `<button type="button" onclick="setRadarRadius(${r})" class="btn ${radarRadiusKm === r ? 'btn-primary' : 'btn-secondary'}">${r} km</button>`).join('')}
            </div>
            <div class="row-8">
              <button type="button" onclick="locateRadarUser(false)" class="btn btn-secondary">Lokasi saya</button>
              <button type="button" id="btn-radar-scan" onclick="scanRadarArea()" class="btn btn-primary">Scan area ini</button>
              <button type="button" onclick="openRadarInGoogleMaps()" class="btn btn-secondary" title="Buka langsung titik lengkap di Google Maps">Buka Google Maps</button>
              <button type="button" onclick="toggleRadarLayer()" class="btn btn-secondary">${radarLayer === 'street' ? 'Satelit' : 'Peta jalan'}</button>
              <button type="button" onclick="toggleRadarExpand()" class="btn btn-secondary">${radarExpanded ? 'Perkecil' : 'Perluas'}</button>
            </div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="row-8">
              ${cats.map(c => {
                const st = RADAR_CAT_STYLE[c];
                const dot = st ? `<span class="radar-cat-dot" style="background-color:${radarCategory === c ? '#FFFFFF' : st.color};"></span>` : '';
                return `<button type="button" onclick="setRadarCategory('${c}')" class="btn ${radarCategory === c ? 'btn-primary' : 'btn-secondary'}">${dot}<span>${c}</span></button>`;
              }).join('')}
            </div>
            <label class="row-8 text-[13px] cursor-pointer" style="color: var(--text-2);">
              <input type="checkbox" ${radarAutoScan ? 'checked' : ''} onchange="radarAutoScan=this.checked" />
              <span>Auto-scan saat geser</span>
            </label>
          </div>
        </section>

        <section class="radar-grid ${radarExpanded ? 'radar-expanded' : ''}">
          <div id="radar-map-shell" class="surface-card p-0 overflow-hidden">
            <div id="radar-map" style="width:100%; height:${radarExpanded ? '560px' : '460px'};"></div>
          </div>
          <div class="surface-card stack-16">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="row-8">
                  <h2 class="text-[15px] font-semibold">Titik sekitar kos</h2>
                  <span id="radar-count-badge" class="badge font-mono">0 titik</span>
                </div>
                <p id="radar-status-text" class="text-[12px] truncate" style="color: var(--muted);">${esc(radarStatusMsg)}</p>
              </div>
              <button type="button" onclick="openAddPinModal()" class="btn btn-secondary shrink-0">+ Pin</button>
            </div>
            <div id="radar-spots-list" class="stack-8 max-h-[380px] overflow-y-auto"></div>
          </div>
        </section>
      `;
      setTimeout(initRadarMap, 40);
    }

    // =========================================================================
    // 15. MODULE 10: ANALITIK DAN LAPORAN (FOKUS KEBUTUHAN HARIAN ANAK KOS)
    // =========================================================================
    function addSavingsQuick(amount) {
      const nominal = Number(amount) || 0;
      if (nominal <= 0) return;
      state.savingsGoal.current = (Number(state.savingsGoal.current) || 0) + nominal;
      saveState();
      showToast(`Tabungan bertambah ${fmtRpPlain(nominal)}.`);
      navigateTo('analitik');
    }

    function openEditSavingsModal() {
      openModal(`
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[16px] font-semibold">Ubah target tabungan</h3>
          <button type="button" onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="saveSavingsGoal(event)" class="stack-8">
          <input id="sg-name" type="text" value="${esc(state.savingsGoal.name)}" placeholder="Nama target (misal: Dana Darurat Kos)" class="input-field" required />
          <input id="sg-target" type="number" min="50000" step="50000" value="${state.savingsGoal.target}" placeholder="Target nominal (Rp)" class="input-field font-mono" required />
          <input id="sg-current" type="number" min="0" step="10000" value="${state.savingsGoal.current}" placeholder="Terkumpul saat ini (Rp)" class="input-field font-mono" required />
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan target</button>
          </div>
        </form>
      `);
    }

    function saveSavingsGoal(e) {
      e.preventDefault();
      const name = (document.getElementById('sg-name')?.value || '').trim();
      const target = Number(document.getElementById('sg-target')?.value) || 0;
      const current = Number(document.getElementById('sg-current')?.value) || 0;
      if (!name || target <= 0) return;
      state.savingsGoal = { name, target, current: Math.max(0, current) };
      saveState();
      closeModal();
      showToast('Target tabungan diperbarui.');
      navigateTo('analitik');
    }

    function buildWaReportText() {
      const freeMoney = Math.max(0, getTotalBalance() - getUnpaidBillsTotal());
      const spentMap = getCategorySpentMap();
      const topCat = Object.entries(spentMap).sort((a, b) => b[1] - a[1])[0];
      return [
        `Rekap Bulanan KosMate — ${state.settings.userName}`,
        `• Sisa saldo semua dompet: ${fmtRpPlain(getTotalBalance())}`,
        `• Tagihan belum lunas: ${fmtRpPlain(getUnpaidBillsTotal())}`,
        `• Sisa uang bebas: ${fmtRpPlain(freeMoney)} (${fmtRpPlain(getSafeToSpend())}/hari)`,
        `• Total terpakai bulan ini: ${fmtRpPlain(getMonthlyExpense())}`,
        topCat ? `• Pengeluaran terbesar: ${topCat[0]} (${fmtRpPlain(topCat[1])})` : null,
        `• Sisa token listrik: ${state.electricity.currentKwh} kWh`
      ].filter(Boolean).join('\n');
    }

    function copyMonthlyReport() {
      copyToClipboard(buildWaReportText(), 'Rekap WA disalin, siap ditempel.');
    }

    function buildBuyImpactHTML(planAmount) {
      const freeMoney = getTotalBalance() - getUnpaidBillsTotal();
      const remDays = getRemainingDays();
      const currentDaily = getSafeToSpend();
      const plan = Math.max(0, Number(planAmount) || 0);
      const afterFree = freeMoney - plan;
      const afterDaily = Math.max(0, Math.floor(afterFree / remDays));
      const drop = Math.max(0, currentDaily - afterDaily);

      if (plan <= 0) {
        return `
          <div class="surface-subtle text-[13px]" style="color: var(--text-2);">
            Isi nominal harga untuk lihat sisa uang harian setelah pembelian.
          </div>
        `;
      }

      let badgeCls = 'badge-accent';
      let badgeTxt = 'Aman';
      let verdict = `Sisa jatah harian masih ${fmtRpPlain(afterDaily)}/hari selama ${remDays} hari ke depan.`;

      if (afterFree < 0) {
        badgeCls = 'badge-danger';
        badgeTxt = 'Melebihi saldo';
        verdict = `Pembelian ini mengambil uang tagihan sebesar ${fmtRpPlain(Math.abs(afterFree))}.`;
      } else if (afterDaily < 15000) {
        badgeCls = 'badge-danger';
        badgeTxt = 'Sangat mepet';
        verdict = `Jatah harian turun ${fmtRpPlain(drop)}/hari menjadi ${fmtRpPlain(afterDaily)}/hari.`;
      } else if (afterDaily < 22000) {
        badgeCls = 'badge-warning';
        badgeTxt = 'Cukup mepet';
        verdict = `Jatah harian menjadi ${fmtRpPlain(afterDaily)}/hari. Perlu hemat di sisa bulan.`;
      }

      return `
        <div class="surface-subtle stack-16">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[12px] font-medium" style="color: var(--muted);">Estimasi sisa</span>
            <span class="badge ${badgeCls}">${badgeTxt}</span>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <div class="text-[12px]" style="color: var(--muted);">Jatah harian tersisa</div>
              <div class="text-[18px] font-semibold font-mono" style="color:${afterFree < 0 || afterDaily < 15000 ? 'var(--danger)' : 'var(--text)'};">${fmtRp(afterDaily)}</div>
            </div>
            <div>
              <div class="text-[12px]" style="color: var(--muted);">Sisa uang bebas</div>
              <div class="text-[18px] font-semibold font-mono">${fmtRp(Math.max(0, afterFree))}</div>
            </div>
          </div>
          <div class="text-[13px]" style="color: var(--text-2);">${esc(verdict)}</div>
          ${afterFree >= 0 ? `
            <button type="button" onclick="openTxModal({ type: 'OUT', amount: ${plan}, title: 'Belanja' })" class="btn btn-secondary w-full">
              Catat pengeluaran ${fmtRpPlain(plan)}
            </button>
          ` : ''}
        </div>
      `;
    }

    function setSimBuyAmount(val, syncInput = false) {
      simBuyAmount = Math.max(0, Number(val) || 0);
      if (syncInput) {
        const inp = document.getElementById('sim-buy-input');
        if (inp) inp.value = simBuyAmount || '';
      }
      const box = document.getElementById('sim-buy-result');
      if (box) box.innerHTML = buildBuyImpactHTML(simBuyAmount);
    }

    function exportCSV() {
      const rows = [['Tanggal', 'Keterangan', 'Tipe', 'Kategori', 'Nominal']];
      state.transactions.forEach(t => rows.push([t.date, `"${t.title}"`, t.type, t.category, t.amount]));
      const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'kosmate-transaksi.csv';
      a.click();
      showToast('CSV transaksi diunduh.');
    }

    function exportJSON() {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'kosmate-backup.json';
      a.click();
      showToast('Backup JSON diunduh.');
    }

    function importJSON(file) {
      if (!file) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const parsed = JSON.parse(r.result);
          if (!parsed || !Array.isArray(parsed.wallets)) throw new Error('Format tidak valid');
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          state = loadState();
          applyVisualSettings();
          showToast('Backup JSON berhasil dipulihkan.');
          navigateTo(activeTab);
        } catch (err) {
          showToast('Gagal memulihkan JSON.', 'danger');
        }
      };
      r.readAsText(file);
    }

    function renderAnalitik(el) {
      const totalBal = getTotalBalance();
      const unpaidBills = getUnpaidBillsTotal();
      const freeMoney = Math.max(0, totalBal - unpaidBills);
      const remDays = getRemainingDays();
      const safeDaily = getSafeToSpend();
      const totalOut = getMonthlyExpense();
      const daysPassed = Math.max(1, Number(state.settings.cycleDay) || 9);
      const avgDailySpend = Math.round(totalOut / daysPassed);
      const runwayDays = avgDailySpend > 0 ? Math.floor(freeMoney / avgDailySpend) : remDays;
      const isSafeRunway = runwayDays >= remDays;

      const spentMap = getCategorySpentMap();
      const categoryRows = state.budgets
        .map(b => ({
          category: b.category,
          spent: spentMap[b.category] || 0,
          limit: b.limit
        }))
        .sort((a, b) => b.spent - a.spent);
      const maxCatSpent = Math.max(1, ...categoryRows.map(r => r.spent));
      const topLeak = categoryRows[0];

      const topTransactions = state.transactions
        .filter(t => t.type === 'OUT')
        .sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0))
        .slice(0, 5);

      const goalPct = Math.min(100, Math.round((state.savingsGoal.current / Math.max(1, state.savingsGoal.target)) * 100));

      el.innerHTML = `
        <!-- Baris 1: 3 Jawaban Cepat Anak Kos -->
        <section class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="surface-card stack-8">
            <div class="text-[12px]" style="color: var(--muted);">Sisa uang bebas (di luar tagihan)</div>
            <div class="text-[24px] font-semibold" style="color: var(--accent);">${fmtRp(freeMoney)}</div>
            <div class="text-[12px]" style="color: var(--text-2);">Dari saldo ${fmtRpPlain(totalBal)} − tagihan ${fmtRpPlain(unpaidBills)}</div>
          </div>

          <div class="surface-card stack-8">
            <div class="text-[12px]" style="color: var(--muted);">Rata-rata pengeluaran / hari</div>
            <div class="text-[24px] font-semibold">${fmtRp(avgDailySpend)}</div>
            <div class="text-[12px]" style="color:${avgDailySpend <= safeDaily ? 'var(--accent)' : 'var(--danger)'};">
              ${avgDailySpend <= safeDaily ? `Masih di bawah batas aman (${fmtRpPlain(safeDaily)}/hari)` : `Melebihi batas aman (${fmtRpPlain(safeDaily)}/hari)`}
            </div>
          </div>

          <div class="surface-card stack-8">
            <div class="text-[12px]" style="color: var(--muted);">Prediksi bertahan sampai</div>
            <div class="text-[24px] font-semibold" style="color:${isSafeRunway ? 'var(--accent)' : 'var(--danger)'};">
              ${isSafeRunway ? 'Aman sampai akhir bulan' : `${runwayDays} hari lagi`}
            </div>
            <div class="text-[12px]" style="color: var(--text-2);">
              ${isSafeRunway ? `Tersisa ${remDays} hari · ada cadangan ±${Math.max(0, runwayDays - remDays)} hari` : `Kurang ${remDays - runwayDays} hari dari akhir siklus`}
            </div>
          </div>
        </section>

        <!-- Baris 2: Uang Lari ke Mana + Simulasi "Boleh Beli Nggak?" -->
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div class="surface-card lg:col-span-7 stack-16">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 class="text-[15px] font-semibold">Uangmu paling banyak lari ke mana</h2>
                <p class="text-[12px] mt-0.5" style="color: var(--muted);">
                  ${topLeak && topLeak.spent > 0 ? `Pos terbesar saat ini: ${esc(topLeak.category)} (${fmtRpPlain(topLeak.spent)})` : 'Belum ada pengeluaran tercatat'}
                </p>
              </div>
              <div class="row-8">
                <button type="button" onclick="analyticsChartTab='kategori'; navigateTo('analitik')" class="btn ${analyticsChartTab === 'kategori' ? 'btn-primary' : 'btn-secondary'}">Kategori</button>
                <button type="button" onclick="analyticsChartTab='terbesar'; navigateTo('analitik')" class="btn ${analyticsChartTab === 'terbesar' ? 'btn-primary' : 'btn-secondary'}">Terbesar</button>
                <button type="button" onclick="analyticsChartTab='proyeksi'; navigateTo('analitik')" class="btn ${analyticsChartTab === 'proyeksi' ? 'btn-primary' : 'btn-secondary'}">Grafik saldo</button>
              </div>
            </div>

            ${analyticsChartTab === 'kategori' ? `
              <div class="stack-16">
                ${categoryRows.map((row, idx) => {
                  const sharePct = totalOut > 0 ? Math.round((row.spent / totalOut) * 100) : 0;
                  const barPct = row.spent > 0 ? Math.max(4, Math.round((row.spent / maxCatSpent) * 100)) : 0;
                  const overBudget = row.spent > row.limit;
                  const barColor = overBudget ? 'var(--warning)' : (idx === 0 ? 'var(--chart-bar-today)' : 'var(--chart-bar)');
                  return `
                    <div class="stack-8">
                      <div class="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                        <div class="row-8">
                          <span class="font-medium">${esc(row.category)}</span>
                          <span class="font-mono text-[12px]" style="color: var(--muted);">${sharePct}%</span>
                        </div>
                        <div class="font-mono text-[13px]">
                          <span class="font-medium">${fmtRp(row.spent)}</span>
                          <span class="text-[12px]" style="color: var(--muted);"> / batas ${fmtRpPlain(row.limit)}</span>
                        </div>
                      </div>
                      <div class="h-2 rounded-full overflow-hidden" style="background-color: var(--subtle);">
                        <div class="h-full rounded-full" style="width:${barPct}%; background-color:${barColor};"></div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : analyticsChartTab === 'terbesar' ? `
              <div class="stack-8">
                ${topTransactions.length === 0
                  ? `<div class="surface-subtle text-[13px]" style="color: var(--muted);">Belum ada pengeluaran bulan ini.</div>`
                  : topTransactions.map((tx, i) => `
                    <div class="surface-subtle flex items-center justify-between gap-2">
                      <div class="min-w-0">
                        <div class="font-medium truncate">${i + 1}. ${esc(tx.title)}</div>
                        <div class="text-[12px]" style="color: var(--muted);">${esc(tx.category)} · <span class="font-mono">${esc(tx.date)}</span></div>
                      </div>
                      <div class="font-semibold shrink-0">${fmtRp(tx.amount)}</div>
                    </div>
                  `).join('')
                }
              </div>
            ` : buildProjectionSVG()}
          </div>

          <!-- Simulasi Belanja -->
          <div class="surface-card lg:col-span-5 stack-16">
            <div>
              <h2 class="text-[15px] font-semibold">Simulasi belanja</h2>
              <p class="text-[12px] mt-0.5" style="color: var(--muted);">Hitung pengaruh harga terhadap batas pengeluaran harian.</p>
            </div>

            <div class="stack-8">
              <input
                id="sim-buy-input"
                type="number"
                min="0"
                step="5000"
                value="${simBuyAmount || ''}"
                oninput="setSimBuyAmount(this.value, false)"
                placeholder="Masukkan harga (Rp)"
                class="input-field font-mono"
              />
              <div class="row-8">
                <button type="button" onclick="setSimBuyAmount(25000, true)" class="btn btn-secondary text-[13px]">25rb</button>
                <button type="button" onclick="setSimBuyAmount(75000, true)" class="btn btn-secondary text-[13px]">75rb</button>
                <button type="button" onclick="setSimBuyAmount(150000, true)" class="btn btn-secondary text-[13px]">150rb</button>
              </div>
            </div>

            <div id="sim-buy-result">
              ${buildBuyImpactHTML(simBuyAmount)}
            </div>
          </div>
        </section>

        <!-- Baris 3: Rekap Siap Kirim WA + Tabungan Darurat -->
        <section class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="surface-card stack-16 justify-between">
            <div class="stack-8">
              <h2 class="text-[15px] font-semibold">Rekap siap kirim (WA orang tua / arsip)</h2>
              <pre class="surface-subtle text-[12px] font-mono whitespace-pre-wrap leading-relaxed m-0" style="color: var(--text-2);">${esc(buildWaReportText())}</pre>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button type="button" onclick="copyMonthlyReport()" class="btn btn-primary w-full">
                <i data-lucide="copy" class="w-4 h-4"></i>
                <span>Salin untuk WhatsApp</span>
              </button>
              <button type="button" onclick="exportCSV()" class="btn btn-secondary w-full">
                <i data-lucide="download" class="w-4 h-4"></i>
                <span>Unduh tabel CSV</span>
              </button>
            </div>
          </div>

          <div class="surface-card stack-16 justify-between">
            <div class="stack-16">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <h2 class="text-[15px] font-semibold">Tabungan kos</h2>
                  <p class="text-[12px] mt-0.5" style="color: var(--muted);">Sisihkan dana darurat atau target beli barang</p>
                </div>
                <button type="button" onclick="openEditSavingsModal()" class="btn btn-secondary">Ubah target</button>
              </div>
              <div class="surface-subtle stack-8">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-medium">${esc(state.savingsGoal.name)}</span>
                  <span class="badge badge-accent font-mono">${goalPct}%</span>
                </div>
                <div class="h-2 rounded-full overflow-hidden" style="background-color: var(--border);">
                  <div class="h-full rounded-full" style="width:${goalPct}%; background-color: var(--accent);"></div>
                </div>
                <div class="flex flex-wrap items-center justify-between gap-2 text-[13px]" style="color: var(--text-2);">
                  <span>Terkumpul ${fmtRp(state.savingsGoal.current)}</span>
                  <span class="font-mono text-[12px]" style="color: var(--muted);">Kurang ${fmtRpPlain(Math.max(0, state.savingsGoal.target - state.savingsGoal.current))}</span>
                </div>
              </div>
            </div>

            <div class="stack-8">
              <div class="text-[12px]" style="color: var(--muted);">Sisihkan cepat hari ini:</div>
              <div class="grid grid-cols-3 gap-2">
                <button type="button" onclick="addSavingsQuick(20000)" class="btn btn-secondary w-full">+ 20rb</button>
                <button type="button" onclick="addSavingsQuick(50000)" class="btn btn-secondary w-full">+ 50rb</button>
                <button type="button" onclick="addSavingsQuick(100000)" class="btn btn-secondary w-full">+ 100rb</button>
              </div>
            </div>
          </div>
        </section>
      `;
    }

    // =========================================================================
    // 16. MODULE 11: PROFIL DAN KEAMANAN
    // =========================================================================
    function updateSecuritySettings(e) {
      e.preventDefault();
      const newPass = document.getElementById('sec-pass')?.value.trim();
      if (newPass && newPass.length >= 6) {
        state.settings.password = newPass;
        saveState();
        showToast('Kata sandi akun diperbarui.');
        navigateTo('profil');
      } else {
        showToast('Kata sandi minimal 6 karakter.', 'warning');
      }
    }

    function saveProfileBasics(e) {
      e.preventDefault();
      const newName = (document.getElementById('pf-name')?.value || '').trim();
      if (!newName) {
        showToast('Nama tidak boleh kosong.', 'warning');
        return;
      }
      state.settings.userName = newName;
      saveState();
      applyVisualSettings();
      showToast('Data profil berhasil disimpan.');
      navigateTo('profil');
    }

    function renderProfil(el) {
      const displayName = state.settings.userName || 'Rangga Pratama';
      const src = getEffectiveAvatarSrc();
      const hasLocalPic = Boolean(state.settings.localAvatarData && /^data:image\//i.test(state.settings.localAvatarData));
      const avatarHtml = src
        ? `<img src="${esc(src)}" alt="${esc(displayName)}" referrerpolicy="no-referrer" />`
        : esc(getUserInitials(displayName));

      el.innerHTML = `
        <section class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="surface-card stack-16">
            <div class="flex items-center gap-3">
              <div class="user-avatar-circle is-lg">${avatarHtml}</div>
              <div class="min-w-0">
                <h2 class="text-[16px] font-semibold truncate">${esc(displayName)}</h2>
                <div class="text-[13px] truncate" style="color: var(--muted);">${esc(state.settings.userEmail)}</div>
              </div>
            </div>

            <div class="stack-8 pt-2 border-t" style="border-color: var(--border);">
              <div class="text-[12px]" style="color: var(--text-2);">Foto profil (khusus di web ini)</div>
              <input id="pf-avatar-file" type="file" accept="image/*" class="hidden" onchange="if(this.files[0]) handleLocalAvatarUpload(this.files[0])" />
              <div class="row-8">
                <button type="button" onclick="document.getElementById('pf-avatar-file').click()" class="btn btn-secondary flex-1">Ubah foto</button>
                ${hasLocalPic ? `<button type="button" onclick="removeLocalAvatar()" class="btn btn-ghost">Hapus foto</button>` : ''}
              </div>
              <p class="text-[11px]" style="color: var(--muted);">Hanya tersimpan di browser ini — nggak ngubah foto akun Google kamu.</p>
            </div>

            <form onsubmit="saveProfileBasics(event)" class="stack-8 pt-2 border-t" style="border-color: var(--border);">
              <div class="stack-8">
                <label for="pf-name" class="text-[12px]" style="color: var(--text-2);">Nama panggilan / lengkap</label>
                <input id="pf-name" type="text" value="${esc(displayName)}" placeholder="Misal: Rangga Aditya" class="input-field" required />
              </div>
              <button type="submit" class="btn btn-primary w-full">Simpan nama</button>
            </form>

            <details class="gmail-more">
              <summary class="text-[13px] font-medium cursor-pointer" style="color: var(--text-2);">Ganti kata sandi login email</summary>
              <form onsubmit="updateSecuritySettings(event)" class="stack-8 pt-2">
                <input id="sec-pass" type="password" minlength="6" value="${esc(state.settings.password || 'kosmate123')}" placeholder="Kata sandi baru (minimal 6 karakter)" class="input-field" required />
                <button type="submit" class="btn btn-secondary w-full">Perbarui kata sandi</button>
              </form>
            </details>
          </div>

          <div class="surface-card stack-16">
            <h2 class="text-[15px] font-semibold">Pengaturan aplikasi</h2>
            <div class="stack-8">
              <label for="pf-payday" class="text-[12px]" style="color: var(--text-2);">Tanggal gajian / terima kiriman tiap bulan (1 - 31)</label>
              <input id="pf-payday" type="number" min="1" max="31" value="${Number(state.settings.paydayDate) || 1}" onchange="state.settings.paydayDate=Math.min(31,Math.max(1,Number(this.value)||1)); saveState(); applyVisualSettings(); showToast('Tanggal kiriman diperbarui.'); navigateTo('profil');" class="input-field font-mono" />
              <p class="text-[12px]" style="color: var(--muted);">Otomatis dipakai untuk menghitung sisa <strong>${getRemainingDays()} hari</strong> menuju kiriman berikutnya.</p>
            </div>
            <div class="stack-8 pt-2 border-t" style="border-color: var(--border);">
              <label class="surface-subtle flex items-center justify-between gap-2 cursor-pointer" style="padding:12px 14px;">
                <span>Mode gelap (nyaman di malam hari)</span>
                <input type="checkbox" ${state.settings.theme === 'dark' ? 'checked' : ''} onchange="toggleTheme()" />
              </label>
              <label class="surface-subtle flex items-center justify-between gap-2 cursor-pointer" style="padding:12px 14px;">
                <span>Sembunyikan angka saldo (Privasi)</span>
                <input type="checkbox" ${state.settings.privacyBlur ? 'checked' : ''} onchange="state.settings.privacyBlur=this.checked; saveState(); applyVisualSettings()" />
              </label>
              <label class="surface-subtle flex items-center justify-between gap-2 cursor-pointer" style="padding:12px 14px;">
                <span>Animasi tampilan halus</span>
                <input type="checkbox" ${state.settings.scrollReveal ? 'checked' : ''} onchange="state.settings.scrollReveal=this.checked; saveState(); showToast('Pengaturan animasi disimpan.')" />
              </label>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t" style="border-color: var(--border);">
              <button type="button" onclick="exportJSON()" class="btn btn-secondary w-full">Simpan cadangan</button>
              <label class="btn btn-secondary w-full cursor-pointer">
                <span>Pulihkan data</span>
                <input type="file" accept="application/json" class="hidden" onchange="if(this.files[0]) importJSON(this.files[0])" />
              </label>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button onclick="resetLocalData()" class="btn btn-danger w-full">Reset semua data</button>
              <button onclick="toggleLoginDemo()" class="btn btn-secondary w-full">
                <i data-lucide="log-out" class="w-4 h-4"></i>
                <span>Keluar akun</span>
              </button>
            </div>
          </div>
        </section>

        <section class="surface-card stack-16">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-[15px] font-semibold">Catat otomatis dari Gmail</h2>
              <p class="text-[12px] mt-0.5" style="color: var(--muted);">Aman &amp; privat — cuma baca struk pembayaran/transfer berhasil, email lain tidak pernah disentuh.</p>
            </div>
            <span class="badge ${typeof isGmailConnected === 'function' && isGmailConnected() ? 'badge-accent' : 'badge-warning'}">${typeof isGmailConnected === 'function' && isGmailConnected() ? 'Aktif' : 'Belum aktif'}</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px]">
            <div class="surface-subtle stack-8">
              <div style="color: var(--muted);">Status</div>
              <div class="font-medium">${(typeof getActiveGmailClientId === 'function' && getActiveGmailClientId()) ? 'Siap dipakai (sekali klik)' : 'Belum aktif'}</div>
            </div>
            <div class="surface-subtle stack-8">
              <div style="color: var(--muted);">Terakhir dicek</div>
              <div class="font-mono font-medium">${state.settings.gmailLastSync ? esc(state.settings.gmailLastSync) : 'Belum pernah'}</div>
            </div>
          </div>
          <div class="row-8">
            <button type="button" onclick="openGmailSyncModal('gmail')" class="btn btn-primary">Atur catat otomatis</button>
            <button type="button" onclick="openGmailSyncModal('paste')" class="btn btn-secondary">Tempel manual</button>
            ${typeof isGmailConnected === 'function' && isGmailConnected() ? `<button type="button" onclick="disconnectGmail()" class="btn btn-ghost">Putuskan dulu</button>` : ''}
          </div>
        </section>
      `;
    }

    // =========================================================================
    // 16B. EXPORT HTML & CSS BUNDLE FOR STATIC HOSTING (VERCEL / NETLIFY)
    // =========================================================================
    let pristineHTML = '';
    let pristineCSS = '';

    function capturePristineSource() {
      try {
        const cloneDoc = document.documentElement.cloneNode(true);
        const ownStyle = cloneDoc.querySelector('#kosmate-styles');
        pristineCSS = ownStyle ? ownStyle.textContent.trim() + '\n' : '';
        cloneDoc.querySelectorAll('head style').forEach(s => {
          if (s.id !== 'kosmate-styles') s.remove();
        });
        pristineHTML = '<!DOCTYPE html>\n' + cloneDoc.outerHTML;
      } catch (e) {}
    }

    function triggerTextDownload(filename, content, mimeType) {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function downloadDeployBundle(mode) {
      if (!pristineHTML) capturePristineSource();
      if (mode === 'single') {
        triggerTextDownload('index.html', pristineHTML, 'text/html;charset=utf-8');
        showToast('index.html (all-in-one) siap deploy diunduh.');
        return;
      }
      if (mode === 'split-css') {
        triggerTextDownload('styles.css', pristineCSS, 'text/css;charset=utf-8');
        showToast('styles.css berhasil diunduh.');
        return;
      }
      if (mode === 'split-html') {
        const linkedHTML = pristineHTML.replace(
          /<style id="kosmate-styles">[\s\S]*?<\/style>/i,
          '<link rel="stylesheet" href="styles.css" />'
        );
        triggerTextDownload('index.html', linkedHTML, 'text/html;charset=utf-8');
        showToast('index.html (terhubung ke styles.css) berhasil diunduh.');
      }
    }

    // =========================================================================
    // 17. MODALS: TRANSACTION, COMMAND PALETTE & AI SCANNER
    // =========================================================================
    function openModal(html) {
      const ov = document.getElementById('modal-overlay');
      const box = document.getElementById('modal-box');
      if (!ov || !box) return;
      box.innerHTML = html;
      ov.classList.remove('hidden');
      ov.classList.add('flex');
      safeIcons();
    }

    function closeModal() {
      const ov = document.getElementById('modal-overlay');
      if (!ov) return;
      ov.classList.add('hidden');
      ov.classList.remove('flex');
    }

    function openTxModal(prefill = {}) {
      openModal(`
        <div class="flex items-center justify-between">
          <h3 class="text-[16px] font-semibold">Catat transaksi</h3>
          <button onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="submitTx(event)" class="stack-8">
          <input id="tx-wallet" type="hidden" value="${state.wallets[0]?.id || 'w_utama'}" />
          <select id="tx-type" class="input-field">
            <option value="OUT" ${prefill.type !== 'IN' ? 'selected' : ''}>Pengeluaran</option>
            <option value="IN" ${prefill.type === 'IN' ? 'selected' : ''}>Pemasukan</option>
          </select>
          <input id="tx-title" type="text" value="${esc(prefill.title || '')}" placeholder="Keterangan transaksi" class="input-field" required />
          <input id="tx-amt" type="number" min="100" value="${prefill.amount || ''}" placeholder="Nominal (Rp)" class="input-field font-mono" required />
          <div class="stack-8">
            <select id="tx-cat" class="input-field" onchange="handleCategorySelectChange(this, 'tx-cat-new-wrap')">
              ${buildCategoryOptionsHTML(prefill.category || 'Makan & Minum', true)}
            </select>
            <div id="tx-cat-new-wrap" class="hidden row-8">
              <input id="tx-cat-new-input" type="text" placeholder="Contoh: Skincare, Gym, Kucing..." class="input-field flex-1" />
              <button type="button" onclick="addCustomCategoryFromInline('tx-cat-new-input', 'tx-cat', 'tx-cat-new-wrap', true)" class="btn btn-secondary shrink-0">Tambah</button>
            </div>
          </div>
          <div class="row-8 justify-end pt-2">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan</button>
          </div>
        </form>
      `);
    }

    function submitTx(e) {
      e.preventDefault();
      const type = document.getElementById('tx-type').value;
      const walletId = document.getElementById('tx-wallet').value;
      const title = document.getElementById('tx-title').value.trim();
      const amount = Number(document.getElementById('tx-amt').value) || 0;
      const category = document.getElementById('tx-cat').value === '__ADD_NEW__' ? 'Lainnya' : document.getElementById('tx-cat').value;
      if (!title || amount <= 0) return;
      recordTransaction({ id: 'tx_' + Date.now(), date: todayISO(), title, type, category, walletId, amount });
      closeModal();
      showToast('Transaksi berhasil dicatat.');
      navigateTo(activeTab);
    }

    function openCommandPalette() {
      openModal(`
        <div class="stack-8">
          <input type="text" oninput="filterCmd(this.value)" placeholder="Cari modul atau aksi..." class="input-field" autofocus />
          <div id="cmd-list" class="stack-8 max-h-[300px] overflow-y-auto">
            ${NAV_GROUPS.flatMap(g => g.items).map(i => `
              <button onclick="closeModal(); navigateTo('${i.id}')" class="nav-item">
                <i data-lucide="${i.icon}" class="w-4 h-4"></i>
                <span>${esc(i.label)}</span>
              </button>
            `).join('')}
            <button onclick="closeModal(); openGmailSyncModal('gmail')" class="nav-item"><i data-lucide="mail" class="w-4 h-4"></i><span>Catat otomatis dari Gmail</span></button>
            <button onclick="closeModal(); openScannerModal('receipt')" class="nav-item"><i data-lucide="scan-line" class="w-4 h-4"></i><span>Scan struk belanja</span></button>
            <button onclick="closeModal(); openTxModal()" class="nav-item"><i data-lucide="plus" class="w-4 h-4"></i><span>Catat transaksi baru</span></button>
          </div>
        </div>
      `);
    }

    function filterCmd(q) {
      const low = q.toLowerCase();
      document.querySelectorAll('#cmd-list button').forEach(b => {
        b.style.display = b.textContent.toLowerCase().includes(low) ? 'flex' : 'none';
      });
    }

    function openScannerModal(mode = 'receipt') {
      openModal(`
        <div class="flex items-center justify-between">
          <h3 class="text-[16px] font-semibold">${mode === 'meter' ? 'Scan meteran listrik' : 'Scan struk belanja'}</h3>
          <button onclick="closeModal()" class="btn btn-ghost btn-icon"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <div class="surface-subtle text-center stack-8 cursor-pointer" onclick="document.getElementById('ai-file').click()">
          <input id="ai-file" type="file" accept="image/*" class="hidden" onchange="if(this.files[0]) processScanFile(this.files[0], '${mode}')" />
          <div class="text-[13px]" style="color: var(--text-2);">Klik untuk memilih foto ${mode === 'meter' ? 'layar meteran PLN' : 'struk belanja'}</div>
          <img id="ai-preview" class="hidden max-h-40 mx-auto rounded-[8px]" alt="Pratinjau" />
        </div>
        <div id="ai-status" class="text-[12px]" style="color: var(--muted);">${mode === 'meter' ? 'Upload foto layar meteran listrik, angka kWh bakal otomatis diisi.' : 'Upload foto struk belanja, nanti nama toko &amp; totalnya otomatis diisi.'}</div>
        <form id="ai-form" onsubmit="saveScanResult(event, '${mode}')" class="stack-8">
          ${mode === 'meter' ? `
            <input id="ai-kwh" type="number" step="0.1" value="${state.electricity.currentKwh}" placeholder="Angka kWh" class="input-field font-mono" required />
          ` : `
            <input id="ai-merchant" type="text" placeholder="Nama toko / keterangan" class="input-field" required />
            <input id="ai-total" type="number" min="100" placeholder="Total nominal (Rp)" class="input-field font-mono" required />
            <div class="stack-8">
              <select id="ai-cat" class="input-field" onchange="handleCategorySelectChange(this, 'ai-cat-new-wrap')">
                ${buildCategoryOptionsHTML('Makan & Minum', false)}
              </select>
              <div id="ai-cat-new-wrap" class="hidden row-8">
                <input id="ai-cat-new-input" type="text" placeholder="Contoh: Skincare, Gym, Kucing..." class="input-field flex-1" />
                <button type="button" onclick="addCustomCategoryFromInline('ai-cat-new-input', 'ai-cat', 'ai-cat-new-wrap', false)" class="btn btn-secondary shrink-0">Tambah</button>
              </div>
            </div>
            <input id="ai-wallet" type="hidden" value="${state.wallets[0]?.id || 'w_utama'}" />
          `}
          <div class="row-8 justify-end">
            <button type="button" onclick="closeModal()" class="btn btn-secondary">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan hasil</button>
          </div>
        </form>
      `);
    }

    let tesseractLoadPromise = null;
    function loadTesseractScript() {
      if (window.Tesseract && typeof window.Tesseract.recognize === 'function') {
        return Promise.resolve(window.Tesseract);
      }
      if (tesseractLoadPromise) return tesseractLoadPromise;
      tesseractLoadPromise = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
        s.async = true;
        s.onload = () => window.Tesseract ? resolve(window.Tesseract) : reject(new Error('Tesseract gagal dimuat'));
        s.onerror = () => {
          tesseractLoadPromise = null;
          reject(new Error('Tidak bisa memuat modul OCR (cek koneksi internet).'));
        };
        document.head.appendChild(s);
      });
      return tesseractLoadPromise;
    }

    function preprocessReceiptImage(dataUrl) {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          try {
            const maxW = 1600;
            const scale = img.width < 900 ? Math.min(2, maxW / Math.max(img.width, 1)) : (img.width > maxW ? maxW / img.width : 1);
            const w = Math.max(1, Math.round(img.width * scale));
            const h = Math.max(1, Math.round(img.height * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            const imgData = ctx.getImageData(0, 0, w, h);
            const d = imgData.data;
            for (let i = 0; i < d.length; i += 4) {
              const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
              const enhanced = gray < 145 ? Math.max(0, gray * 0.65) : Math.min(255, gray * 1.15 + 15);
              d[i] = d[i + 1] = d[i + 2] = enhanced;
            }
            ctx.putImageData(imgData, 0, 0);
            resolve(canvas.toDataURL('image/png'));
          } catch (e) {
            resolve(dataUrl);
          }
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
      });
    }

    function parseOcrAmountToken(raw) {
      if (!raw) return 0;
      let s = String(raw).replace(/[^\d.,]/g, '');
      if (!s) return 0;
      // Hapus sen ",00" atau ".00" di akhir
      s = s.replace(/[.,]\d{2}$/, '');
      const num = Number(s.replace(/[.,]/g, ''));
      return isFinite(num) ? Math.round(num) : 0;
    }

    function parseReceiptOcrText(text) {
      const lines = String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const upperAll = lines.join(' ').toUpperCase();

      // 1. Deteksi nominal total (prioritaskan baris TOTAL, hindari TUNAI/KEMBALI/HEMAT/PPN)
      let total = 0;
      const totalPatterns = [
        /(?:GRAND\s*TOTAL|TOTAL\s*BAYAR|TOTAL\s*BELANJA|TOTAL\s*TAGIHAN|JUMLAH\s*BAYAR)\s*[:=]?\s*(?:RP\.?\s*)?([\d.,]{3,})/i,
        /(?:^|\s)TOTAL\s*[:=]?\s*(?:RP\.?\s*)?([\d.,]{3,})/i,
        /(?:HARGA\s*JUAL|SUB\s*TOTAL|SUBTOTAL)\s*[:=]?\s*(?:RP\.?\s*)?([\d.,]{3,})/i
      ];

      for (const pat of totalPatterns) {
        for (const line of lines) {
          if (/TUNAI|CASH|KEMBAL|CHANGE|HEMAT|DISKON|DISC|PPN|DPP|PAJAK/i.test(line)) continue;
          const m = line.match(pat);
          if (m && m[1]) {
            const val = parseOcrAmountToken(m[1]);
            if (val >= 500 && val <= 50000000) {
              total = val;
              break;
            }
          }
        }
        if (total > 0) break;
      }

      // Cadangan: ambil angka terbesar yang wajar jika label TOTAL kepotong
      if (!total) {
        let best = 0;
        for (const line of lines) {
          if (/TELP|PHONE|HP|SMS|NO\.|TGL|WIB|NPWP|KEMBAL|TUNAI|CASH|DPP|PPN|08\d{6,}/i.test(line)) continue;
          const matches = line.match(/\b\d{1,3}(?:[.,]\d{3})+\b/g) || [];
          for (const tok of matches) {
            const val = parseOcrAmountToken(tok);
            if (val >= 1000 && val <= 10000000 && val > best) best = val;
          }
        }
        total = best;
      }

      // 2. Deteksi nama toko
      const knownMerchants = [
        { re: /INDOMARET/i, name: 'Indomaret' },
        { re: /ALFAMART/i, name: 'Alfamart' },
        { re: /ALFAMIDI/i, name: 'Alfamidi' },
        { re: /SUPER\s*INDO|SUPERINDO/i, name: 'Super Indo' },
        { re: /LAWSON/i, name: 'Lawson' },
        { re: /FAMILY\s*MART/i, name: 'FamilyMart' },
        { re: /CIRCLE\s*K/i, name: 'Circle K' },
        { re: /MIXUE/i, name: 'Mixue' },
        { re: /MCDONALD|MC\s*D/i, name: "McDonald's" },
        { re: /\bKFC\b/i, name: 'KFC' },
        { re: /KOPI\s*KENANGAN/i, name: 'Kopi Kenangan' },
        { re: /STARBUCKS/i, name: 'Starbucks' },
        { re: /WARTEG/i, name: 'Warteg' },
        { re: /LAUNDRY/i, name: 'Laundry' },
        { re: /PERTAMINA|SPBU/i, name: 'SPBU Pertamina' },
        { re: /APOTEK|KIMIA\s*FARMA|GUARDIAN|WATSONS/i, name: 'Apotek' }
      ];
      let merchant = '';
      for (const km of knownMerchants) {
        if (km.re.test(upperAll)) {
          merchant = km.name;
          break;
        }
      }
      if (!merchant) {
        for (const line of lines.slice(0, 6)) {
          if (line.length < 3 || line.length > 40) continue;
          if (/^(JL\.?|JALAN|RT\b|RW\b|TELP|HP|NPWP|TGL|\d)/i.test(line)) continue;
          if ((line.match(/[A-Za-z]/g) || []).length >= 3) {
            merchant = line.replace(/\b0\d{7,}\b/g, '').replace(/[^A-Za-z0-9 &.'-]/g, '').replace(/\s+/g, ' ').trim();
            break;
          }
        }
      }
      if (!merchant) merchant = 'Belanja struk';

      // 3. Tebak kategori otomatis
      let category = 'Makan & Minum';
      if (/LAUNDRY|CUCI|SETRIKA/i.test(upperAll)) category = 'Laundry';
      else if (/PERTAMINA|SPBU|PERTALITE|PERTAMAX|GRAB|GOJEK|MRT|KRL|PARKIR|TOL/i.test(upperAll)) category = 'Transport';
      else if (/PLN|TOKEN|LISTRIK|PDAM|AIR/i.test(upperAll)) category = 'Listrik & Air';
      else if (/WIFI|INDIHOME|BIZNET|TELKOMSEL|INDOSAT|KUOTA|PULSA/i.test(upperAll)) category = 'WiFi & Kuota';
      else if (/KOPI|COFFEE|STARBUCKS|KENANGAN|MIXUE|BOBA|JANJI\s*JIWA/i.test(upperAll)) category = 'Jajan & Kopi';
      else if (/FOTOKOPI|PRINT|ATK|GRAMEDIA|KAMPUS|BUKU/i.test(upperAll)) category = 'Kuliah & Tugas';
      else if (/SABUN|DETERJEN|SHAMPOO|PASTA\s*GIGI|TISU|APOTEK|OBAT/i.test(upperAll)) category = 'Kebutuhan Kamar';

      return { merchant, total, category };
    }

    async function processScanFile(file, mode) {
      const status = document.getElementById('ai-status');
      const preview = document.getElementById('ai-preview');
      if (status) status.textContent = mode === 'meter' ? 'Lagi menyiapkan foto meteran...' : 'Lagi menyiapkan foto struk...';

      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = reader.result;
        if (preview) { preview.src = dataUrl; preview.classList.remove('hidden'); }
        const base64 = dataUrl.split(',')[1];

        // 1. Jika developer mengisi GEMINI_API_KEY, pakai Gemini Vision lebih dulu
        if (typeof GEMINI_API_KEY === 'string' && GEMINI_API_KEY.trim()) {
          const prompt = mode === 'meter'
            ? 'Baca angka sisa kWh dari foto meteran listrik ini dan kembalikan JSON {"kwh": number}.'
            : 'Ekstrak data struk belanja ini ke JSON {"merchant": string, "total": integer, "category": "Makan & Minum|Transport|Listrik & Utilitas|Laundry|Lainnya"}.';
          try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${GEMINI_API_KEY.trim()}`;
            const res = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType: file.type || 'image/jpeg', data: base64 } }] }],
                generationConfig: { responseMimeType: 'application/json' }
              })
            });
            if (res.ok) {
              const json = await res.json();
              const txt = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
              const parsed = JSON.parse(txt.replace(/```json|```/gi, '').trim());
              if (mode === 'meter' && parsed.kwh) {
                document.getElementById('ai-kwh').value = parsed.kwh;
                if (status) status.textContent = `Terbaca ${parsed.kwh} kWh oleh Vision AI.`;
                return;
              }
              if (mode === 'receipt' && (parsed.merchant || parsed.total)) {
                document.getElementById('ai-merchant').value = parsed.merchant || '';
                document.getElementById('ai-total').value = parsed.total || '';
                if (parsed.category) document.getElementById('ai-cat').value = parsed.category;
                if (status) status.textContent = 'Struk berhasil dibaca oleh Vision AI.';
                return;
              }
            }
          } catch (err) {}
        }

        // 2. OCR asli langsung di browser pakai Tesseract.js (gratis, tanpa API key!)
        try {
          if (status) status.textContent = 'Tunggu sebentar, lagi menyiapkan pembaca struk...';
          const TesseractLib = await loadTesseractScript();
          const processedImg = await preprocessReceiptImage(dataUrl);
          if (status) status.textContent = mode === 'meter' ? 'Lagi baca angka di meteran...' : 'Lagi baca tulisan di struk...';

          const result = await TesseractLib.recognize(processedImg, 'eng', {
            logger: (m) => {
              if (!status) return;
              if (m.status === 'recognizing text' && typeof m.progress === 'number') {
                status.textContent = mode === 'meter'
                  ? `Lagi baca angka di meteran... ${Math.round(m.progress * 100)}%`
                  : `Lagi baca tulisan di struk... ${Math.round(m.progress * 100)}%`;
              }
            }
          });
          const rawText = result?.data?.text || '';

          if (mode === 'meter') {
            const match = rawText.replace(/,/g, '.').match(/\b(\d{1,4}(?:\.\d{1,2})?)\b/);
            if (match && match[1]) {
              document.getElementById('ai-kwh').value = Number(match[1]);
              if (status) status.textContent = `Udah kebaca: ${match[1]} kWh. Cek lagi angkanya sebelum simpan ya.`;
              return;
            }
            if (status) status.textContent = 'Angka kWh kurang jelas. Ketik angkanya manual aja ya.';
            return;
          }

          const parsed = parseReceiptOcrText(rawText);
          if (parsed.merchant && document.getElementById('ai-merchant')) {
            document.getElementById('ai-merchant').value = parsed.merchant;
          }
          if (parsed.total > 0 && document.getElementById('ai-total')) {
            document.getElementById('ai-total').value = parsed.total;
          }
          if (parsed.category && document.getElementById('ai-cat')) {
            document.getElementById('ai-cat').value = parsed.category;
          }

          if (parsed.total > 0) {
            if (status) status.textContent = `Udah kebaca: ${parsed.merchant} — Rp ${parsed.total.toLocaleString('id-ID')}. Cek lagi sebelum simpan ya.`;
          } else {
            if (status) status.textContent = 'Foto struknya agak kurang jelas di bagian total. Isi angkanya manual aja ya.';
          }
        } catch (err) {
          if (status) status.textContent = 'Gagal baca foto (cek koneksi internet). Kamu tetap bisa isi manual di bawah.';
        }
      };
      reader.readAsDataURL(file);
    }

    function saveScanResult(e, mode) {
      e.preventDefault();
      if (mode === 'meter') {
        const kwh = Number(document.getElementById('ai-kwh').value);
        if (!isNaN(kwh) && kwh >= 0) {
          state.electricity.currentKwh = Number(kwh.toFixed(1));
          state.electricity.lastUpdatedDate = todayISO();
          saveState();
          closeModal();
          showToast(`Sisa meteran diperbarui ke ${kwh} kWh.`);
          navigateTo('listrik');
        }
      } else {
        const title = document.getElementById('ai-merchant').value.trim();
        const amount = Number(document.getElementById('ai-total').value) || 0;
        const rawCat = document.getElementById('ai-cat').value;
        const category = rawCat === '__ADD_NEW__' ? 'Lainnya' : rawCat;
        const walletId = document.getElementById('ai-wallet')?.value || state.wallets[0]?.id;
        if (!title || amount <= 0) return;
        recordTransaction({ id: 'tx_' + Date.now(), date: todayISO(), title, type: 'OUT', category, walletId, amount });
        closeModal();
        showToast(`Struk ${title} tersimpan.`);
        navigateTo(activeTab);
      }
    }

    // =========================================================================
    // 18. STARTUP & KEYBOARD SHORTCUTS
    // =========================================================================
    document.addEventListener('click', e => {
      if (!sidebarSubOpen) return;
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      const sidebarEl = document.getElementById('sidebar');
      const mobileBtn = document.getElementById('btn-mobile-menu');
      const insideSidebar = sidebarEl && (sidebarEl.contains(e.target) || path.includes(sidebarEl));
      const insideMobileBtn = mobileBtn && (mobileBtn.contains(e.target) || path.includes(mobileBtn));
      if (!insideSidebar && !insideMobileBtn) {
        closeSubPanel();
      }
    });

    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openCommandPalette();
      } else if (e.key === 'Escape') {
        closeModal();
        closeSubPanel();
      }
    });

    window.addEventListener('DOMContentLoaded', () => {
      capturePristineSource();
      applyVisualSettings();
      renderSidebar();
      setAuthMode('login');
      safeIcons();
    });

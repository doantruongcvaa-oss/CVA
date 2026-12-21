/**
 * ============================================================================
 * ĐOÀN TRƯỜNG THPT CHU VĂN AN A — SCANNER PRO & UI POLISH V38.6
 * - Giao diện gọn sạch, đồng bộ 6 chủ đề:
 *     + Thẻ "Quét thẻ tự động" nằm đầu tab Chụp / Quét thẻ (SVG chuẩn)
 *     + Ẩn 2 nút thừa (Bật Camera, Quét nhiều ảnh ở đáy), mở rộng 100% 2 ô chọn
 *     + Xóa thanh gạch xám cuộn ngang ở hàng Ngày/Giờ tab Nhập nhanh
 *     + Biến nút Camera cuối Ô 1 tab Nhập nhanh thành nút tròn đều 42x42px
 *     + Giữ nguyên icon tích xanh lồng 2 vòng ở mục Đã đồng bộ, bố cục 2 dòng
 *       không cắt chữ, bỏ giờ "Gửi", giữ đúng giờ đưa vào giỏ + nút Dọn lịch sử
 * - Camera Toàn màn hình 100% (0 nút Đồng ý) + Thác 3 tầng đọc 5 tín hiệu:
 *     Mã vạch + Mã QR + Họ tên chữ đỏ + Ngày sinh + Lớp / 4 số cuối
 * ============================================================================
 */
(function initCvaScannerProV386() {
  'use strict';

  const FALLBACK_GAS_URL = 'https://script.google.com/macros/s/AKfycbyva-bKyTZne9bCjjFqT-T00N4spYTqDqEH5iaoF4eSOXVxoqWOa8iILPC-Zi76u4ZCxg/exec';
  const K_LENS = 'CVA_V37_LENS_ID';
  const FMTS = ['code_128', 'qr_code', 'code_39', 'ean_13', 'itf'];
  const TESS_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
  const TESS_LANG_PATH = 'https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng/4.0.0_fast';

  const SVG_CAM_SCAN = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V6a2 2 0 0 1 2-2h2"/><path d="M16 4h2a2 2 0 0 1 2 2v2"/><path d="M20 16v2a2 2 0 0 1-2 2h-2"/><path d="M8 20H6a2 2 0 0 1-2-2v-2"/><rect x="7" y="9" width="10" height="7" rx="2"/><circle cx="12" cy="12.5" r="1.7"/></svg>';
  const SVG_BOLT = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>';
  const SVG_MODE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>';
  const SVG_TRASH = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
  const SVG_FLASH = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>';
  const SVG_SWITCH = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>';
  const SVG_CLOSE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
  const SVG_IMG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>';
  const SVG_TARGET = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>';
  const SVG_ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';

  const STATE = {
    active: false,
    busy: false,
    autoSnapping: false,
    ocrRunning: false,
    stream: null,
    track: null,
    loopTimer: null,
    nativeDet: null,
    wasmDet: null,
    wasmProm: null,
    ocrWorker: null,
    ocrProm: null,
    rearLenses: [],
    lensIdx: 0,
    zoom: 1.8,
    flash: false,
    passNum: 0,
    openedAt: 0,
    stableSince: 0,
    lastSnapAt: 0,
    lastOcrAt: 0,
    prevMotionBuf: null,
    recentScans: new Map(),
    audioCtx: null,
    undoTimer: null,
    lastAction: null,
    studentsCache: [],
    studentsLoadedAt: 0,
    clearConfirmUntil: 0
  };

  let workC = null, workX = null;
  let motC = null, motX = null;

  // ==================== 1. KHÓA GIỜ GIỎ HÀNG KHI ĐỒNG BỘ LÊN GOOGLE SHEETS ====================
  (function patchFetchPreserveCartTime() {
    if (window.__CVA_FETCH_TIME_LOCKED__ || typeof window.fetch !== 'function') return;
    window.__CVA_FETCH_TIME_LOCKED__ = true;
    const origFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      try {
        const url = typeof input === 'string' ? input : (input && input.url ? input.url : '');
        if (url && url.includes('script.google.com') && init && String(init.method || '').toUpperCase() === 'POST' && typeof init.body === 'string' && init.body.trim().startsWith('{')) {
          const body = JSON.parse(init.body);
          const cartTime = body.capturedTime || body.customTime || body.time || body.queuedTime || body.cartTime || '';
          const cartDate = body.capturedDate || body.customDate || body.date || '';
          let changed = false;
          if (cartTime) {
            if (body.capturedTime !== cartTime) { body.capturedTime = cartTime; changed = true; }
            if (body.customTime !== cartTime) { body.customTime = cartTime; changed = true; }
          }
          if (cartDate) {
            if (body.capturedDate !== cartDate) { body.capturedDate = cartDate; changed = true; }
            if (body.customDate !== cartDate) { body.customDate = cartDate; changed = true; }
          }
          if (changed) {
            init = Object.assign({}, init, { body: JSON.stringify(body) });
          }
        }
      } catch (e) {}
      return origFetch(input, init);
    };
  })();

  // ==================== 2. TIỆN ÍCH CHUẨN HÓA & TẢI 1.045 HỌC SINH OFFLINE ====================
  function normVN(str) {
    return String(str || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'D')
      .toLowerCase().replace(/[^a-z0-9\/\-\s]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  function stripLeadingEmoji(str) {
    return String(str || '')
      .replace(/^[\s\uFE0F\u200D\u2600-\u27BF\uD83C-\uDBFF\uDC00-\uDFFF+⚡📷🖼️🚪📌⭐➕✅]+/g, '')
      .trim();
  }

  function escHtml(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function readStudentsFromLocalStorage() {
    const out = [];
    const seen = new Set();
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !/cat|stu|off|v3/i.test(k)) continue;
        const raw = localStorage.getItem(k);
        if (!raw || raw.length < 500 || !raw.includes('studentsByClass')) continue;
        const obj = JSON.parse(raw);
        const byCls = obj && obj.studentsByClass ? obj.studentsByClass : (obj && obj.data && obj.data.studentsByClass ? obj.data.studentsByClass : null);
        if (!byCls) continue;
        Object.keys(byCls).forEach(lop => {
          (byCls[lop] || []).forEach(s => {
            const ma = String(s.maHS || '').trim();
            const key = lop + '|' + (ma || s.hoTen);
            if (seen.has(key)) return;
            seen.add(key);
            out.push({
              maHS: ma,
              hoTen: String(s.hoTen || '').trim(),
              ngaySinh: String(s.ngaySinh || '').trim(),
              lop: lop
            });
          });
        });
        if (out.length > 50) return out;
      }
    } catch (e) {}

    if (!out.length && window.APP && window.APP.studentsCache) {
      Object.keys(window.APP.studentsCache).forEach(lop => {
        (window.APP.studentsCache[lop] || []).forEach(s => {
          out.push({
            maHS: String(s.maHS || '').trim(),
            hoTen: String(s.hoTen || '').trim(),
            ngaySinh: String(s.ngaySinh || '').trim(),
            lop: lop
          });
        });
      });
    }
    return out;
  }

  function getStudents() {
    if (STATE.studentsCache.length > 50 && (Date.now() - STATE.studentsLoadedAt) < 120000) {
      return STATE.studentsCache;
    }
    const list = readStudentsFromLocalStorage();
    if (list.length) {
      STATE.studentsCache = list;
      STATE.studentsLoadedAt = Date.now();
    }
    return STATE.studentsCache;
  }

  async function ensureStudentsLoaded() {
    let list = getStudents();
    if (list.length > 50) return list;
    if (typeof window.syncOfflineCatalogV37 === 'function' && navigator.onLine) {
      try { await window.syncOfflineCatalogV37(false); } catch (e) {}
      list = getStudents();
      if (list.length > 50) return list;
    }
    if (navigator.onLine) {
      try {
        const res = await fetch(FALLBACK_GAS_URL + '?action=get_offline_catalog');
        const json = await res.json();
        if (json && json.studentsByClass) {
          const flat = [];
          Object.keys(json.studentsByClass).forEach(lop => {
            (json.studentsByClass[lop] || []).forEach(s => {
              flat.push({ maHS: String(s.maHS || ''), hoTen: String(s.hoTen || ''), ngaySinh: String(s.ngaySinh || ''), lop });
            });
          });
          STATE.studentsCache = flat;
          STATE.studentsLoadedAt = Date.now();
          return flat;
        }
      } catch (e) {}
    }
    return list;
  }

  function findStuByCode(raw) {
    const clean = String(raw || '').trim();
    if (!clean) return null;
    const list = getStudents();
    let hit = list.find(s => s.maHS && s.maHS === clean);
    if (hit) return hit;
    const matches = clean.match(/\d{6,15}/g) || [];
    for (const d of matches) {
      hit = list.find(s => s.maHS === d);
      if (hit) return hit;
    }
    const dig = clean.replace(/\D/g, '');
    if (dig.length >= 6) {
      const m = list.filter(s => s.maHS && s.maHS.endsWith(dig));
      if (m.length === 1) return m[0];
    }
    return null;
  }

  function warmAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!STATE.audioCtx) STATE.audioCtx = new AC();
      if (STATE.audioCtx.state === 'suspended') STATE.audioCtx.resume().catch(() => {});
    } catch (e) {}
  }

  function beep(ok) {
    try {
      warmAudio();
      if (STATE.audioCtx) {
        const o = STATE.audioCtx.createOscillator();
        const g = STATE.audioCtx.createGain();
        o.type = ok ? 'sine' : 'sawtooth';
        o.frequency.value = ok ? 1180 : 280;
        g.gain.value = 0.16;
        o.connect(g); g.connect(STATE.audioCtx.destination);
        o.start();
        setTimeout(() => { try { o.stop(); } catch (e) {} }, 125);
      }
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate(ok ? 65 : [45, 35, 45]); } catch (e) {}
  }

  function getWorkCanvas(w, h) {
    if (!workC) {
      workC = document.createElement('canvas');
      workX = workC.getContext('2d', { willReadFrequently: true });
    }
    if (workC.width !== w || workC.height !== h) {
      workC.width = w; workC.height = h;
    }
    return { c: workC, x: workX };
  }

  // ==================== 3. CSS TINH CHỈNH GIAO DIỆN ĐỒNG BỘ 6 CHỦ ĐỀ ====================
  function injectAllStyles() {
    if (document.getElementById('cvaProV386Style')) return;
    const st = document.createElement('style');
    st.id = 'cvaProV386Style';
    st.textContent = `
      /* 1. Ẩn 2 nút thừa trong tab Chụp / Quét thẻ */
      .cva-pro-hide { display: none !important; }

      /* 2. Thẻ Quét thẻ tự động (đặt đầu tab Chụp / Quét thẻ) */
      #cvaProAutoScanCard {
        display: flex; align-items: center; gap: 12px;
        width: 100%; padding: 12px 14px; margin-bottom: 10px;
        border-radius: var(--radius, 18px);
        background: var(--card, #FFFFFF);
        border: 2px solid var(--primary, #2563EB);
        box-shadow: var(--shadow, 0 6px 18px rgba(37,99,235,0.08));
        cursor: pointer; text-align: left;
        transition: transform .14s ease, box-shadow .14s ease;
      }
      #cvaProAutoScanCard:active { transform: scale(0.985); }
      .cva-pro-hero-ico {
        width: 46px; height: 46px; border-radius: 14px; flex-shrink: 0;
        background: var(--btn-grad, linear-gradient(135deg, #2563EB, #06B6D4));
        color: #FFFFFF;
        display: inline-flex; align-items: center; justify-content: center;
        box-shadow: var(--btn-shadow, 0 4px 12px rgba(37,99,235,0.24));
      }
      .cva-pro-hero-txt { flex: 1; min-width: 0; }
      .cva-pro-hero-title {
        font-family: var(--font-head, inherit);
        font-size: 15px; font-weight: 800; color: var(--ink, #0F172A);
        line-height: 1.25;
      }
      .cva-pro-hero-sub {
        font-size: 12px; color: var(--muted, #475569);
        line-height: 1.35; margin-top: 2px;
      }
      .cva-pro-hero-arrow {
        color: var(--primary, #2563EB); flex-shrink: 0;
        display: inline-flex; align-items: center;
      }

      /* Phân cấp dịu lại cho thẻ Chụp ảnh thẻ ngay bên dưới */
      .cva-pro-secondary-card {
        border-width: 1.5px !important;
        border-color: var(--soft-border, #D6E6FF) !important;
        background: var(--card-alt, #FAFCFF) !important;
      }

      /* 3. Mở rộng 100% 2 thanh Chế độ quét & Gõ 4 số cuối + icon SVG mảnh */
      .cva-pro-full-row {
        display: flex !important; align-items: center !important;
        width: 100% !important; gap: 0 !important;
      }
      .cva-pro-field-wrap {
        position: relative; display: flex; align-items: center;
        width: 100%; flex: 1 1 100% !important; min-width: 0;
      }
      .cva-pro-lead-ico {
        position: absolute; left: 12px; top: 50%; transform: translateY(-50%);
        color: var(--primary, #2563EB); pointer-events: none;
        display: inline-flex; align-items: center; justify-content: center;
        z-index: 2;
      }
      .cva-pro-field-wrap > select,
      .cva-pro-field-wrap > input {
        width: 100% !important; max-width: 100% !important;
        padding-left: 36px !important;
        font-size: 13.5px !important;
        border-radius: 13px !important;
      }

      /* 4. Xóa thanh gạch xám cuộn ngang ở hàng Ngày / Giờ tab Nhập nhanh */
      .cva-pro-noscrollbar {
        scrollbar-width: none !important;
        -ms-overflow-style: none !important;
        overflow-x: auto !important;
        display: flex !important; align-items: center !important;
        flex-wrap: nowrap !important; gap: 5px !important;
        padding-bottom: 2px !important;
      }
      .cva-pro-noscrollbar::-webkit-scrollbar {
        display: none !important; width: 0 !important; height: 0 !important;
      }
      .cva-pro-noscrollbar button {
        padding: 5px 9px !important; font-size: 12px !important;
        min-height: 34px !important; flex-shrink: 0 !important;
        white-space: nowrap !important;
      }
      .cva-pro-noscrollbar input[type="date"] {
        min-width: 0 !important; flex: 1 1 112px !important;
        padding: 4px 6px !important; font-size: 12px !important;
        min-height: 34px !important; height: 34px !important;
      }
      .cva-pro-noscrollbar input[type="time"] {
        min-width: 0 !important; flex: 0 1 82px !important;
        padding: 4px 6px !important; font-size: 12px !important;
        min-height: 34px !important; height: 34px !important;
      }

      /* 5. Nút Camera cuối ô "1. Học sinh / Lớp" thành hình tròn đều 42x42px */
      .cva-pro-circle-cam {
        width: 42px !important; height: 42px !important;
        min-width: 42px !important; max-width: 42px !important;
        min-height: 42px !important; max-height: 42px !important;
        padding: 0 !important; border-radius: 50% !important;
        flex-shrink: 0 !important;
        display: inline-flex !important; align-items: center !important; justify-content: center !important;
        background: var(--btn-grad, linear-gradient(135deg, #2563EB, #0EA5E9)) !important;
        color: #FFFFFF !important; border: none !important;
        box-shadow: var(--btn-shadow, 0 4px 12px rgba(37,99,235,0.24)) !important;
      }

      /* 6. Trang Hàng đợi & Đã đồng bộ hôm nay */
      .cva-pro-sync-hdr {
        display: flex !important; align-items: center !important;
        justify-content: space-between !important; gap: 8px !important;
        flex-wrap: nowrap !important;
      }
      .cva-pro-clear-btn {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 5px 11px; border-radius: 999px; cursor: pointer;
        font-family: var(--font-head, inherit); font-size: 11.5px; font-weight: 800;
        background: var(--btn-outline-bg, #EFF6FF);
        color: var(--btn-outline-text, #1E3A8A);
        border: 1.5px solid var(--btn-outline-bd, #3B82F6);
        white-space: nowrap; flex-shrink: 0;
        transition: background .15s ease, color .15s ease;
      }
      .cva-pro-clear-btn.confirm {
        background: #E11D48; color: #FFFFFF; border-color: #E11D48;
      }

      /* Giữ nguyên icon tích xanh lồng 2 vòng, chỉ khóa tròn đều 34x34px */
      .cva-pro-sync-card {
        display: flex !important; align-items: flex-start !important;
        gap: 10px !important; padding: 10px 12px !important;
      }
      .cva-pro-sync-badge {
        width: 34px !important; height: 34px !important;
        min-width: 34px !important; max-width: 34px !important;
        min-height: 34px !important; max-height: 34px !important;
        border-radius: 50% !important; flex-shrink: 0 !important;
        align-self: flex-start !important; margin-top: 2px !important;
        display: inline-flex !important; align-items: center !important; justify-content: center !important;
      }
      .cva-pro-sync-body {
        flex: 1 1 auto !important; min-width: 0 !important;
        display: flex !important; flex-direction: column !important; gap: 5px !important;
      }
      .cva-pro-sync-body .cva-pro-sync-pill {
        align-self: flex-start !important;
        max-width: 100% !important;
        white-space: normal !important;
        text-overflow: clip !important;
        overflow: visible !important;
        line-height: 1.35 !important;
        text-align: left !important;
      }

      /* 7. LỚP PHỦ CAMERA TOÀN MÀN HÌNH 100% CHUẨN APP NGÂN HÀNG */
      #cvaProCamOverlay {
        position: fixed; inset: 0; z-index: 9500;
        background: #020617; color: #FFFFFF;
        display: flex; flex-direction: column;
        width: 100vw; height: 100dvh; overflow: hidden;
        touch-action: manipulation; user-select: none;
      }
      #cvaProCamOverlay.hidden { display: none !important; }
      #cvaProCamVideo {
        position: absolute; inset: 0; width: 100%; height: 100%;
        object-fit: cover; z-index: 1; background: #000;
      }
      .cp-shade-layer {
        position: absolute; inset: 0; z-index: 2; pointer-events: none;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
      }
      .cp-card-frame {
        position: relative;
        width: min(88vw, 420px);
        aspect-ratio: 1.58 / 1;
        border-radius: 16px;
        box-shadow: 0 0 0 2000px rgba(2, 6, 23, 0.42);
        transition: box-shadow .18s ease;
      }
      .cp-card-frame.hit {
        box-shadow: 0 0 0 2000px rgba(2, 6, 23, 0.32), 0 0 0 3px #10B981, 0 0 26px rgba(16, 185, 129, 0.75);
      }
      .cp-corner {
        position: absolute; width: 28px; height: 28px;
        border-color: var(--primary, #38BDF8); border-style: solid; border-width: 0;
      }
      .cp-c-tl { top: -2px; left: -2px; border-top-width: 4px; border-left-width: 4px; border-top-left-radius: 16px; }
      .cp-c-tr { top: -2px; right: -2px; border-top-width: 4px; border-right-width: 4px; border-top-right-radius: 16px; }
      .cp-c-bl { bottom: -2px; left: -2px; border-bottom-width: 4px; border-left-width: 4px; border-bottom-left-radius: 16px; }
      .cp-c-br { bottom: -2px; right: -2px; border-bottom-width: 4px; border-right-width: 4px; border-bottom-right-radius: 16px; }
      .cp-card-frame.hit .cp-corner { border-color: #10B981; }
      .cp-laser {
        position: absolute; left: 12px; right: 12px; height: 2.5px; border-radius: 999px;
        background: var(--topbar-grad, linear-gradient(90deg, #38BDF8, #2563EB, #06B6D4));
        box-shadow: 0 0 10px var(--primary, #38BDF8);
        animation: cpLaserScan 1.35s ease-in-out infinite alternate;
      }
      @keyframes cpLaserScan { 0% { top: 10%; opacity: 0.75; } 100% { top: 88%; opacity: 1; } }
      .cp-right-hint {
        position: absolute; top: 8%; right: 4%; bottom: 10%; left: 34%;
        border: 1px dashed rgba(255,255,255,0.22); border-radius: 10px;
      }
      .cp-status-pill {
        margin-bottom: 14px; padding: 6px 14px; border-radius: 999px;
        background: rgba(15, 23, 42, 0.74); border: 1px solid rgba(255,255,255,0.24);
        font-size: 12.5px; font-weight: 700; color: #F8FAFC;
        backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
        max-width: 90vw; text-align: center;
      }
      .cp-sub-hint {
        margin-top: 10px; font-size: 11.5px; color: rgba(255,255,255,0.86);
        text-shadow: 0 1px 4px rgba(0,0,0,0.85); text-align: center; padding: 0 16px;
      }
      .cp-focus-ring {
        position: absolute; z-index: 4; width: 64px; height: 64px; margin: -32px 0 0 -32px;
        border: 2px solid #FACC15; border-radius: 50%; pointer-events: none;
        animation: cpFocusPop .55s ease-out forwards;
      }
      @keyframes cpFocusPop {
        0% { transform: scale(1.35); opacity: 1; }
        100% { transform: scale(0.88); opacity: 0; }
      }
      .cp-topbar {
        position: relative; z-index: 10;
        padding: calc(10px + env(safe-area-inset-top, 0px)) 12px 8px;
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        background: linear-gradient(180deg, rgba(2,6,23,0.78) 0%, rgba(2,6,23,0) 100%);
      }
      .cp-mode-sel {
        flex: 1; min-width: 0; max-width: 245px; height: 38px;
        border-radius: 999px; padding: 0 12px; font-size: 12.5px; font-weight: 800;
        background: rgba(15, 23, 42, 0.76); color: #FFF;
        border: 1.5px solid rgba(255,255,255,0.34); outline: none;
      }
      .cp-mode-sel option { background: #0F172A; color: #FFF; }
      .cp-top-tools { display: flex; align-items: center; gap: 7px; flex-shrink: 0; }
      .cp-icon-btn {
        width: 38px; height: 38px; border-radius: 50%;
        border: 1.5px solid rgba(255,255,255,0.34);
        background: rgba(15, 23, 42, 0.72); color: #FFF;
        cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
      }
      .cp-icon-btn.on { background: var(--primary, #2563EB); border-color: #FFF; }
      .cp-icon-btn.close { background: rgba(225, 29, 72, 0.92); border-color: #FFF; }
      .cp-icon-btn:disabled { opacity: 0.4; }
      .cp-zoom-float {
        position: relative; z-index: 10; align-self: center;
        display: inline-flex; gap: 5px; padding: 3px 6px; border-radius: 999px;
        background: rgba(15, 23, 42, 0.66); border: 1px solid rgba(255,255,255,0.22);
      }
      .cp-z-btn {
        border: none; border-radius: 999px; padding: 4px 10px;
        background: transparent; color: rgba(255,255,255,0.82);
        font-size: 11.5px; font-weight: 800; cursor: pointer;
      }
      .cp-z-btn.active { background: var(--primary, #2563EB); color: #FFF; }
      .cp-bottom {
        position: relative; z-index: 12; margin-top: auto;
        padding: 10px 12px calc(14px + env(safe-area-inset-bottom, 0px));
        background: linear-gradient(0deg, rgba(2,6,23,0.92) 45%, rgba(2,6,23,0) 100%);
        display: flex; flex-direction: column; gap: 8px;
      }
      .cp-suggest-wrap { display: flex; flex-direction: column; gap: 6px; }
      .cp-suggest-card {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 10px 13px; border-radius: 14px; cursor: pointer;
        background: rgba(15, 23, 42, 0.92); border: 2px solid #F59E0B;
        box-shadow: 0 8px 20px rgba(0,0,0,0.45);
      }
      .cp-toast-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 12px; border-radius: 14px;
        background: rgba(5, 150, 105, 0.95); border: 1.5px solid #A7F3D0;
        color: #FFF; font-size: 12.5px; font-weight: 700;
      }
      .cp-toast-bar.warn { background: rgba(217, 119, 6, 0.95); border-color: #FDE68A; }
      .cp-undo-btn {
        border: none; border-radius: 999px; padding: 5px 11px;
        background: #FFF; color: #065F46; font-size: 11.5px; font-weight: 900;
        cursor: pointer; flex-shrink: 0;
      }
      .cp-ctrl-row { display: flex; align-items: center; gap: 7px; }
      .cp-digits-inp {
        flex: 1; min-width: 0; height: 42px; border-radius: 999px;
        padding: 0 14px; font-size: 14px; font-weight: 700;
        background: rgba(255,255,255,0.16); color: #FFF;
        border: 1.5px solid rgba(255,255,255,0.34); outline: none;
      }
      .cp-digits-inp::placeholder { color: rgba(255,255,255,0.74); }
      .cp-digits-inp:focus { background: rgba(15,23,42,0.92); border-color: var(--primary, #38BDF8); }
      .cp-action-btn {
        height: 42px; padding: 0 13px; border-radius: 999px; border: none;
        background: var(--btn-grad, linear-gradient(135deg, #2563EB, #06B6D4));
        color: #FFF; font-size: 12.5px; font-weight: 800; cursor: pointer;
        display: inline-flex; align-items: center; gap: 5px; white-space: nowrap;
      }
      .cp-action-btn.ghost {
        width: 42px; padding: 0; justify-content: center;
        background: rgba(255,255,255,0.16); border: 1.5px solid rgba(255,255,255,0.3);
      }
      .cp-digits-drop {
        max-height: 165px; overflow-y: auto; border-radius: 14px;
        background: rgba(15, 23, 42, 0.96); border: 1.5px solid var(--primary, #38BDF8);
      }
      .cp-digits-row {
        display: flex; align-items: center; justify-content: space-between;
        padding: 10px 13px; border-bottom: 1px solid rgba(255,255,255,0.12); cursor: pointer;
      }
      .cp-digits-row:last-child { border-bottom: none; }
    `;
    document.head.appendChild(st);
  }

  // ==================== 4. TINH CHỈNH TỰ ĐỘNG 5 KHU VỰC GIAO DIỆN ====================
  function findNativeCamControls() {
    const camSel = document.getElementById('v37CamModeSel') ||
      Array.from(document.querySelectorAll('select')).find(s =>
        Array.from(s.options).some(o => /Quét nối thêm|Trực cổng|Ghim lỗi/i.test(o.textContent || ''))
      );
    const digitsInp = document.getElementById('v37CamDigits') ||
      Array.from(document.querySelectorAll('input')).find(i => /thẻ mờ|4 số cuối/i.test(i.placeholder || ''));
    const digitsDrop = document.getElementById('v37CamDigitsDrop') ||
      (digitsInp && digitsInp.parentElement && digitsInp.parentElement.parentElement
        ? Array.from(digitsInp.parentElement.parentElement.querySelectorAll('div')).find(d => /drop/i.test(d.id || d.className || ''))
        : null);
    return { camSel, digitsInp, digitsDrop };
  }

  function polishQuickScanTab() {
    // 1. Tìm thẻ "Chụp ảnh thẻ đọc nhanh học sinh" để chèn thẻ "Quét thẻ tự động" lên ngay phía trên
    const allClickables = Array.from(document.querySelectorAll('button, div[onclick], label'));
    const snapCard = allClickables.find(el => {
      if (el.id === 'cvaProAutoScanCard' || el.closest('#cvaProCamOverlay')) return false;
      const t = (el.textContent || '').trim();
      return t.includes('Chụp ảnh thẻ đọc nhanh học sinh') && t.length < 180;
    });

    if (snapCard && snapCard.parentElement) {
      snapCard.classList.add('cva-pro-secondary-card');
      if (!document.getElementById('cvaProAutoScanCard')) {
        const hero = document.createElement('button');
        hero.type = 'button';
        hero.id = 'cvaProAutoScanCard';
        hero.innerHTML = `
          <span class="cva-pro-hero-ico">${SVG_CAM_SCAN}</span>
          <span class="cva-pro-hero-txt">
            <div class="cva-pro-hero-title">Quét thẻ tự động</div>
            <div class="cva-pro-hero-sub">Camera toàn màn hình • Tự đọc Mã vạch, QR, Tên &amp; Ngày sinh</div>
          </span>
          <span class="cva-pro-hero-arrow">${SVG_ARROW}</span>
        `;
        hero.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openProCamera();
        });
        snapCard.parentElement.insertBefore(hero, snapCard);
      }
    }

    // 2. Ẩn 2 nút thừa ("Bật Camera" và nút "Quét nhiều ảnh" nằm cạnh ô 4 số) + mở rộng 100% 2 thanh
    const { camSel, digitsInp } = findNativeCamControls();

    if (camSel && !camSel.dataset.cvaPolished) {
      camSel.dataset.cvaPolished = '1';
      Array.from(camSel.options).forEach(opt => {
        opt.textContent = stripLeadingEmoji(opt.textContent);
      });
      const row = camSel.parentElement;
      if (row) {
        row.classList.add('cva-pro-full-row');
        Array.from(row.querySelectorAll('button')).forEach(b => {
          if (/Bật Camera/i.test(b.textContent || '')) b.classList.add('cva-pro-hide');
        });
        // Bọc select với icon SVG mảnh bên trái
        if (!camSel.parentElement.classList.contains('cva-pro-field-wrap')) {
          const wrap = document.createElement('div');
          wrap.className = 'cva-pro-field-wrap';
          wrap.innerHTML = `<span class="cva-pro-lead-ico">${SVG_MODE}</span>`;
          row.insertBefore(wrap, camSel);
          wrap.appendChild(camSel);
        }
      }
    }

    if (digitsInp && !digitsInp.dataset.cvaPolished) {
      digitsInp.dataset.cvaPolished = '1';
      digitsInp.placeholder = 'Thẻ mờ? Gõ 4 số cuối mã HS (vd: 0356)...';
      // Tìm hàng chứa ô 4 số và nút "Quét nhiều ảnh" thừa bên cạnh
      let row = digitsInp.parentElement;
      for (let hop = 0; hop < 2 && row; hop++) {
        const dupBtn = Array.from(row.children).find(el =>
          el.tagName === 'BUTTON' && /Quét nhiều ảnh/i.test(el.textContent || '') && !(el.textContent || '').includes('thư viện')
        );
        if (dupBtn) {
          dupBtn.classList.add('cva-pro-hide');
          row.classList.add('cva-pro-full-row');
          break;
        }
        row = row.parentElement;
      }
      // Xóa/thay thế emoji tia sét vàng đứng trước ô nhập nếu có
      const p = digitsInp.parentElement;
      if (p) {
        Array.from(p.children).forEach(ch => {
          if (ch !== digitsInp && /^[\s⚡]+$/.test(ch.textContent || '')) {
            ch.innerHTML = SVG_BOLT;
            ch.style.color = 'var(--primary, #2563EB)';
            ch.style.display = 'inline-flex';
          }
        });
      }
    }
  }

  function polishQuickEntryTab() {
    // 1. Nút Camera cuối Ô "1. Học sinh / Lớp" -> hình tròn đều 42x42px
    const stuInp = Array.from(document.querySelectorAll('input')).find(i =>
      /Gõ tên \(an 10a\)|4 số cuối mã HS/i.test(i.placeholder || '')
    );
    if (stuInp) {
      let row = stuInp.parentElement;
      for (let hop = 0; hop < 3 && row; hop++) {
        const camBtn = Array.from(row.children).find(el =>
          el.tagName === 'BUTTON' && el !== stuInp && !/Xóa|Hủy/i.test(el.textContent || '') && (el.querySelector('svg') || /📷/.test(el.textContent || ''))
        );
        if (camBtn && !camBtn.dataset.cvaCircle) {
          camBtn.dataset.cvaCircle = '1';
          camBtn.classList.add('cva-pro-circle-cam');
          camBtn.innerHTML = SVG_CAM_SCAN;
          camBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openProCamera('ADD_TO_BATCH');
          }, true);
          break;
        }
        row = row.parentElement;
      }
    }

    // 2. Xóa thanh gạch xám cuộn ngang ở hàng [Hôm nay] [Hôm qua] [Ngày] [Giờ]
    const todayBtn = Array.from(document.querySelectorAll('button')).find(b =>
      (b.textContent || '').trim() === 'Hôm nay' && b.parentElement && b.parentElement.querySelector('input[type="date"]')
    );
    if (todayBtn && todayBtn.parentElement && !todayBtn.parentElement.dataset.cvaBarFixed) {
      todayBtn.parentElement.dataset.cvaBarFixed = '1';
      todayBtn.parentElement.classList.add('cva-pro-noscrollbar');
    }
  }

  function clearSyncedHistoryLocal() {
    let clearedAny = false;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        // Chỉ dọn lịch sử ĐÃ ĐỒNG BỘ (tuyệt đối không đụng hàng đợi chờ gửi)
        if (/sync|sent|done|hist/i.test(k) && !/queue|pending|cat|stu|theme|lens|user|pin/i.test(k)) {
          const raw = localStorage.getItem(k);
          if (raw && raw.trim().startsWith('[')) {
            localStorage.setItem(k, '[]');
            clearedAny = true;
          }
        }
      }
    } catch (e) {}

    // Cập nhật ngay giao diện danh sách đã đồng bộ
    const hdr = findSyncedHeaderEl();
    if (hdr) {
      // Cập nhật số lượng về ( 0 )
      const walker = document.createTreeWalker(hdr, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        if (/\(\s*\d+\s*\)/.test(n.nodeValue || '')) {
          n.nodeValue = n.nodeValue.replace(/\(\s*\d+\s*\)/, '( 0 )');
        }
      }
      const listContainer = hdr.nextElementSibling;
      if (listContainer) {
        listContainer.innerHTML = '<div class="info-box text-center" style="margin-top:6px;">Đã dọn gọn danh sách hiển thị hôm nay (dữ liệu đã đồng bộ vẫn an toàn trên hệ thống).</div>';
      }
    }

    if (typeof window.showToast === 'function') {
      window.showToast(clearedAny ? 'Đã dọn gọn danh sách đã đồng bộ hôm nay.' : 'Danh sách đã đồng bộ đã được làm gọn.', 'ok');
    }
  }

  function findSyncedHeaderEl() {
    return Array.from(document.querySelectorAll('div, h3, h4, section')).find(el => {
      if (el.closest('#cvaProCamOverlay')) return false;
      const t = (el.textContent || '').trim();
      return t.startsWith('Đã đồng bộ thành công hôm nay') && el.children.length <= 4 && t.length < 90;
    }) || null;
  }

  function stripSentTimeFromNode(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && /Gửi\s+\d{1,2}[:h]\d{2}/i.test(node.nodeValue)) {
        node.nodeValue = node.nodeValue
          .replace(/\s*[•·\-|]\s*Gửi\s+\d{1,2}[:h]\d{2}/gi, '')
          .replace(/\s*Gửi\s+\d{1,2}[:h]\d{2}/gi, '')
          .trim();
      }
    }
  }

  function polishSyncedQueueList() {
    const hdr = findSyncedHeaderEl();
    if (!hdr) return;

    // 1. Gắn nút "Dọn lịch sử" ngay bên phải tiêu đề "Đã đồng bộ thành công hôm nay (...)"
    hdr.classList.add('cva-pro-sync-hdr');
    if (!document.getElementById('cvaProClearSyncedBtn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'cvaProClearSyncedBtn';
      btn.className = 'cva-pro-clear-btn';
      btn.innerHTML = `${SVG_TRASH}<span>Dọn lịch sử</span>`;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const now = Date.now();
        if (now < STATE.clearConfirmUntil) {
          STATE.clearConfirmUntil = 0;
          btn.classList.remove('confirm');
          btn.innerHTML = `${SVG_TRASH}<span>Dọn lịch sử</span>`;
          clearSyncedHistoryLocal();
        } else {
          STATE.clearConfirmUntil = now + 3500;
          btn.classList.add('confirm');
          btn.innerHTML = `${SVG_TRASH}<span>Bấm lại để dọn</span>`;
          setTimeout(() => {
            if (Date.now() >= STATE.clearConfirmUntil) {
              btn.classList.remove('confirm');
              btn.innerHTML = `${SVG_TRASH}<span>Dọn lịch sử</span>`;
            }
          }, 3600);
        }
      });
      hdr.appendChild(btn);
    }

    // 2. Chỉnh từng thẻ đã đồng bộ: giữ icon tích xanh lồng 2 vòng tròn đều, bỏ "Gửi HH:mm", chống ép cắt chữ
    const listWrap = hdr.nextElementSibling;
    if (!listWrap) return;
    Array.from(listWrap.children).forEach(card => {
      if (card.tagName !== 'DIV' || card.dataset.cvaSyncFixed) return;
      if (!card.querySelector('svg')) return;
      card.dataset.cvaSyncFixed = '1';

      // Xóa chữ "• Gửi 10:14", chỉ giữ đúng thời gian lúc đưa vào giỏ hàng
      stripSentTimeFromNode(card);

      // Giữ nguyên icon tích xanh lồng 2 vòng ở cột trái, chỉ khóa tròn đều 34x34px
      const children = Array.from(card.children);
      if (children.length >= 2) {
        const leftBadge = children[0];
        if (leftBadge.querySelector('svg')) {
          card.classList.add('cva-pro-sync-card');
          leftBadge.classList.add('cva-pro-sync-badge');

          // Gom phần tên + ngày giờ + nhãn lỗi vào 1 cột phải 2 dòng để không bị bóp nghẹt & không cắt chữ
          if (children.length >= 3 && !card.querySelector('.cva-pro-sync-body')) {
            const body = document.createElement('div');
            body.className = 'cva-pro-sync-body';
            for (let i = 1; i < children.length; i++) {
              const ch = children[i];
              if (i === children.length - 1) ch.classList.add('cva-pro-sync-pill');
              body.appendChild(ch);
            }
            card.appendChild(body);
          }
        }
      }
    });
  }

  let polishTimer = null;
  function schedulePolishUI() {
    clearTimeout(polishTimer);
    polishTimer = setTimeout(() => {
      try {
        polishQuickScanTab();
        polishQuickEntryTab();
        polishSyncedQueueList();
      } catch (e) {}
    }, 65);
  }

  // ==================== 5. GIAO DIỆN CAMERA TOÀN MÀN HÌNH 100% ====================
  function injectCameraOverlay() {
    if (document.getElementById('cvaProCamOverlay')) return;
    const el = document.createElement('div');
    el.id = 'cvaProCamOverlay';
    el.className = 'hidden';
    el.innerHTML = `
      <video id="cvaProCamVideo" playsinline webkit-playsinline muted autoplay></video>
      <div class="cp-shade-layer">
        <div id="cpStatusPill" class="cp-status-pill">Đưa thẻ ngang vào khung • Tự đọc 5 tín hiệu</div>
        <div id="cpCardFrame" class="cp-card-frame">
          <div class="cp-corner cp-c-tl"></div>
          <div class="cp-corner cp-c-tr"></div>
          <div class="cp-corner cp-c-bl"></div>
          <div class="cp-corner cp-c-br"></div>
          <div class="cp-right-hint"></div>
          <div class="cp-laser"></div>
        </div>
        <div class="cp-sub-hint">Chạm màn hình để lấy nét • Tự bắt nét &amp; đọc Tên đỏ + Ngày sinh</div>
      </div>

      <div class="cp-topbar">
        <select id="cpModeSel" class="cp-mode-sel">
          <option value="GATE">Trực cổng (Đi trễ -2đ)</option>
          <option value="ADD_TO_BATCH">Quét nối thêm vào Ô 1</option>
          <option value="PIN">Ghim lỗi cố định Ô 2</option>
          <option value="SAO_DO_ATT" id="cpOptSd" class="hidden">Điểm danh Sao đỏ</option>
        </select>
        <div class="cp-top-tools">
          <button type="button" id="cpBtnFlash" class="cp-icon-btn" title="Đèn Flash" disabled>${SVG_FLASH}</button>
          <button type="button" id="cpBtnLens" class="cp-icon-btn hidden" title="Đổi ống kính">${SVG_SWITCH}</button>
          <button type="button" id="cpBtnClose" class="cp-icon-btn close" title="Đóng Camera">${SVG_CLOSE}</button>
        </div>
      </div>

      <div id="cpZoomFloat" class="cp-zoom-float">
        <button type="button" class="cp-z-btn" data-z="1">1x</button>
        <button type="button" class="cp-z-btn active" data-z="1.8">1.8x</button>
        <button type="button" class="cp-z-btn" data-z="2.5">2.5x</button>
      </div>

      <div class="cp-bottom">
        <div id="cpSuggestWrap" class="cp-suggest-wrap hidden"></div>
        <div id="cpToastBar" class="cp-toast-bar hidden">
          <span id="cpToastTxt" style="flex:1;min-width:0;"></span>
          <button type="button" id="cpUndoBtn" class="cp-undo-btn hidden">Hoàn tác</button>
        </div>
        <div id="cpDigitsDrop" class="cp-digits-drop hidden"></div>
        <div class="cp-ctrl-row">
          <input id="cpDigitsInp" class="cp-digits-inp" type="tel" inputmode="numeric" maxlength="10" placeholder="Gõ 4 số cuối (vd: 0356)...">
          <button type="button" id="cpBtnScanNow" class="cp-action-btn">${SVG_TARGET}<span>Quét ngay</span></button>
          <button type="button" id="cpBtnGallery" class="cp-action-btn ghost" title="Đọc ảnh thư viện">${SVG_IMG}</button>
        </div>
      </div>
    `;
    document.body.appendChild(el);

    document.getElementById('cpBtnClose').addEventListener('click', () => stopProCamera());
    document.getElementById('cpBtnFlash').addEventListener('click', () => toggleProFlash());
    document.getElementById('cpBtnLens').addEventListener('click', () => switchProLens());
    document.getElementById('cpBtnScanNow').addEventListener('click', () => triggerManualSnapAndOcr());
    document.getElementById('cpBtnGallery').addEventListener('click', () => {
      const f = document.getElementById('v37BatchImg') || document.querySelector('input[type="file"][multiple]');
      if (f) f.click();
    });
    document.getElementById('cpDigitsInp').addEventListener('input', () => renderCamDigitsDrop());
    document.getElementById('cpModeSel').addEventListener('change', (e) => {
      const { camSel } = findNativeCamControls();
      if (camSel) {
        camSel.value = e.target.value;
        camSel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    document.querySelectorAll('#cpZoomFloat .cp-z-btn').forEach(btn => {
      btn.addEventListener('click', () => setProZoom(Number(btn.getAttribute('data-z'))));
    });
    document.getElementById('cvaProCamVideo').addEventListener('click', (ev) => {
      showFocusRing(ev.clientX, ev.clientY);
      retriggerFocus();
    });
  }

  function setStatus(txt) {
    const el = document.getElementById('cpStatusPill');
    if (el) el.textContent = txt;
  }

  function showFocusRing(x, y) {
    const ov = document.getElementById('cvaProCamOverlay');
    if (!ov) return;
    const ring = document.createElement('div');
    ring.className = 'cp-focus-ring';
    ring.style.left = x + 'px';
    ring.style.top = y + 'px';
    ov.appendChild(ring);
    setTimeout(() => ring.remove(), 580);
  }

  function retriggerFocus() {
    if (!STATE.track || !STATE.track.applyConstraints) return;
    try {
      const caps = STATE.track.getCapabilities ? STATE.track.getCapabilities() : {};
      if (caps.focusMode && caps.focusMode.includes('single-shot')) {
        STATE.track.applyConstraints({ advanced: [{ focusMode: 'single-shot' }] }).then(() => {
          if (caps.focusMode.includes('continuous')) {
            setTimeout(() => {
              if (STATE.track) STATE.track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
            }, 350);
          }
        }).catch(() => {});
      }
    } catch (e) {}
  }

  function flashCardFrameHit() {
    const f = document.getElementById('cpCardFrame');
    if (!f) return;
    f.classList.add('hit');
    setTimeout(() => f.classList.remove('hit'), 450);
  }

  function showInCamToast(msg, isWarn) {
    const bar = document.getElementById('cpToastBar');
    const txt = document.getElementById('cpToastTxt');
    if (!bar || !txt) return;
    txt.textContent = msg;
    bar.classList.toggle('warn', !!isWarn);
    bar.classList.remove('hidden');
    clearTimeout(STATE.undoTimer);
    STATE.undoTimer = setTimeout(() => bar.classList.add('hidden'), 3200);
  }

  function clearSuggestions() {
    const w = document.getElementById('cpSuggestWrap');
    if (w) { w.innerHTML = ''; w.classList.add('hidden'); }
  }

  function showSuggestions(candidates) {
    const w = document.getElementById('cpSuggestWrap');
    if (!w) return;
    if (!candidates || !candidates.length) { clearSuggestions(); return; }
    w.classList.remove('hidden');
    w.innerHTML = candidates.slice(0, 2).map((c, idx) => `
      <div class="cp-suggest-card" data-sidx="${idx}">
        <div style="min-width:0;flex:1;">
          <div style="font-weight:900;font-size:14px;color:#FEF3C7;">${escHtml(c.stu.hoTen)} <span style="color:#38BDF8;">(${escHtml(c.stu.lop)})</span></div>
          <div style="font-size:11.5px;color:#CBD5E1;">NS: ${escHtml(c.stu.ngaySinh || '---')} • Mã: ${escHtml(c.stu.maHS)} • Khớp ${c.score}%</div>
        </div>
        <span style="background:#10B981;color:#FFF;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:900;">Chốt</span>
      </div>
    `).join('');
    w.querySelectorAll('.cp-suggest-card').forEach(card => {
      card.addEventListener('click', () => {
        const c = candidates[Number(card.getAttribute('data-sidx'))];
        clearSuggestions();
        if (c && c.stu) commitMatchedStudent(c.stu, 'OCR Gợi ý');
      });
    });
  }

  function renderCamDigitsDrop() {
    const inp = document.getElementById('cpDigitsInp');
    const drop = document.getElementById('cpDigitsDrop');
    if (!inp || !drop) return;
    const dig = (inp.value || '').replace(/\D/g, '');
    if (dig.length < 3) { drop.classList.add('hidden'); return; }
    const hits = getStudents().filter(s => s.maHS && s.maHS.includes(dig)).slice(0, 6);
    drop.classList.remove('hidden');
    drop.innerHTML = hits.length
      ? hits.map((s, i) => `
          <div class="cp-digits-row" data-di="${i}">
            <div><b>${escHtml(s.hoTen)}</b><div style="font-size:11px;color:#94A3B8;">${escHtml(s.maHS)}${s.ngaySinh ? ' • ' + escHtml(s.ngaySinh) : ''}</div></div>
            <span style="background:#0284C7;color:#FFF;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:800;">${escHtml(s.lop)}</span>
          </div>`).join('')
      : `<div style="padding:10px;text-align:center;color:#94A3B8;font-size:12px;">Không tìm thấy mã chứa "${escHtml(dig)}"</div>`;
    drop.querySelectorAll('.cp-digits-row').forEach(el => {
      el.addEventListener('click', () => {
        const st = hits[Number(el.getAttribute('data-di'))];
        inp.value = '';
        drop.classList.add('hidden');
        if (st) commitMatchedStudent(st, '4 số cuối');
      });
    });
  }

  // ==================== 6. ĐẨY HỌC SINH VÀO HÀNG ĐỢI V38 (GIỮ ĐÚNG GIỜ GIỎ HÀNG) ====================
  function dispatchStudentIntoV38(stu) {
    const { camSel, digitsInp, digitsDrop } = findNativeCamControls();
    const cpSel = document.getElementById('cpModeSel');
    if (camSel && cpSel && camSel.value !== cpSel.value) {
      camSel.value = cpSel.value;
      camSel.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // Cách 1: Gọi thẳng vào ô 4 số gốc của V38 để chạy 100% đúng logic Hàng đợi / Ô 1 / Ghim / Sao đỏ của V38
    if (digitsInp) {
      const codeStr = (stu.maHS && stu.maHS.length >= 4) ? stu.maHS : '';
      const qVal = (digitsInp.maxLength > 0 && digitsInp.maxLength < codeStr.length) ? codeStr.slice(-digitsInp.maxLength) : codeStr;
      digitsInp.value = qVal;
      digitsInp.dispatchEvent(new Event('input', { bubbles: true }));
      if (typeof window.onV37CamDigits === 'function') {
        try { window.onV37CamDigits(); } catch (e) {}
      }

      setTimeout(() => {
        const drop = digitsDrop || document.getElementById('v37CamDigitsDrop');
        if (drop) {
          const rows = Array.from(drop.children);
          const matchRow = rows.find(r => (r.textContent || '').includes(stu.maHS) || (r.textContent || '').includes(stu.hoTen)) || rows[0];
          if (matchRow && typeof matchRow.click === 'function') {
            matchRow.click();
          }
          drop.classList.add('hidden');
        }
        digitsInp.value = '';
      }, 30);
      return true;
    }

    // Dự phòng: đẩy vào ô tìm học sinh ở Nhập nhanh (Ô 1)
    const stuInp = Array.from(document.querySelectorAll('input')).find(i => /Gõ tên \(an 10a\)/i.test(i.placeholder || ''));
    if (stuInp && stu.maHS) {
      stuInp.value = stu.maHS.slice(-4);
      stuInp.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    }
    return false;
  }

  function commitMatchedStudent(stu, sourceTag) {
    if (!stu) return false;
    const now = Date.now();
    if (now - (STATE.recentScans.get(stu.maHS) || 0) < 3800) return false;
    STATE.recentScans.set(stu.maHS, now);

    beep(true);
    flashCardFrameHit();
    clearSuggestions();

    const d = new Date();
    const hhmm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    dispatchStudentIntoV38(stu);
    showInCamToast(`${stu.hoTen} (${stu.lop}) • ${hhmm} [${sourceTag}]`, false);
    setStatus(`Đã thêm: ${stu.hoTen} (${stu.lop}) — Đưa thẻ tiếp theo`);
    return true;
  }

  // ==================== 7. LÕI TẦNG 1 & 2 (WASM + MLKIT + LỌC 1D + AUTO-SNAP) ====================
  async function ensureDetectors() {
    if (!STATE.nativeDet && 'BarcodeDetector' in window) {
      try {
        const fmts = await window.BarcodeDetector.getSupportedFormats();
        const use = FMTS.filter(x => fmts.includes(x));
        if (use.length) STATE.nativeDet = new window.BarcodeDetector({ formats: use });
      } catch (e) {}
    }
    if (!STATE.wasmDet && !STATE.wasmProm) {
      STATE.wasmProm = (async () => {
        for (const u of [
          'https://cdn.jsdelivr.net/npm/barcode-detector@2/dist/es/ponyfill.min.js',
          'https://fastly.jsdelivr.net/npm/barcode-detector@2/dist/es/ponyfill.min.js'
        ]) {
          try {
            const m = await import(u);
            const BD = m.BarcodeDetector || (m.default && m.default.BarcodeDetector) || m.default;
            if (typeof BD === 'function') {
              STATE.wasmDet = new BD({ formats: FMTS });
              return STATE.wasmDet;
            }
          } catch (e) {}
        }
        return null;
      })();
    }
    return STATE.wasmProm;
  }

  async function detectBarcodeOrQr(src, wasmFirst) {
    const order = wasmFirst ? [STATE.wasmDet, STATE.nativeDet] : [STATE.nativeDet, STATE.wasmDet];
    for (const det of order) {
      if (!det) continue;
      try {
        const list = await det.detect(src);
        if (list && list.length) {
          for (const it of list) {
            if (it && it.rawValue && findStuByCode(it.rawValue)) {
              return { raw: it.rawValue, fmt: it.format || 'CODE' };
            }
          }
          if (list[0] && list[0].rawValue) return { raw: list[0].rawValue, fmt: list[0].format || 'CODE' };
        }
      } catch (e) {}
    }
    return null;
  }

  function enhance1DStrip(ctx, w, h) {
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data, n = w * h, g = new Uint8Array(n);
    let mn = 255, mx = 0;
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      const y = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
      g[p] = y;
      if (y < mn) mn = y;
      if (y > mx) mx = y;
    }
    const sc = 255 / Math.max(24, mx - mn);
    const vs = new Uint8Array(n);
    for (let y = 1; y < h - 1; y++) {
      const r = y * w;
      for (let x = 0; x < w; x++) {
        const k = r + x;
        const s = (((g[k - w] + (g[k] << 1) + g[k + w]) >> 2) - mn) * sc;
        vs[k] = s < 0 ? 0 : (s > 255 ? 255 : s);
      }
    }
    for (let y = 1; y < h - 1; y++) {
      const r = y * w;
      for (let x = 1; x < w - 1; x++) {
        const k = r + x;
        let v = 3 * vs[k] - vs[k - 1] - vs[k + 1];
        v = v < 0 ? 0 : (v > 255 ? 255 : v);
        const o = k << 2;
        d[o] = d[o + 1] = d[o + 2] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function buildMicroQrCanvas(src, sx, sy, sw, sh, inv) {
    const pad = 24, inner = 380, tot = inner + pad * 2;
    const { c, x } = getWorkCanvas(tot, tot);
    x.fillStyle = '#FFF';
    x.fillRect(0, 0, tot, tot);
    x.drawImage(src, sx, sy, sw, sh, pad, pad, inner, inner);
    const img = x.getImageData(pad, pad, inner, inner);
    const d = img.data, n = inner * inner, g = new Uint8Array(n), hist = new Uint32Array(256);
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      const y = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
      g[p] = y; hist[y]++;
    }
    const cl = Math.floor(n * 0.03);
    let lo = 0, hi = 255, ac = 0;
    for (let i = 0; i < 256; i++) { ac += hist[i]; if (ac >= cl) { lo = i; break; } }
    ac = 0;
    for (let i = 255; i >= 0; i--) { ac += hist[i]; if (ac >= cl) { hi = i; break; } }
    const sc = 255 / Math.max(20, hi - lo);
    for (let p = 0; p < n; p++) {
      const s = (g[p] - lo) * sc;
      g[p] = s < 0 ? 0 : (s > 255 ? 255 : s);
    }
    for (let y = 1; y < inner - 1; y++) {
      const r = y * inner;
      for (let ix = 1; ix < inner - 1; ix++) {
        const k = r + ix;
        let v = 5 * g[k] - g[k - 1] - g[k + 1] - g[k - inner] - g[k + inner];
        v = v < 0 ? 0 : (v > 255 ? 255 : v);
        if (inv) v = 255 - v;
        const o = k << 2;
        d[o] = d[o + 1] = d[o + 2] = v;
      }
    }
    x.putImageData(img, pad, pad);
    return { c, x };
  }

  function getCardCropRect(vidW, vidH) {
    const vidEl = document.getElementById('cvaProCamVideo');
    const frameEl = document.getElementById('cpCardFrame');
    if (!vidEl || !frameEl || !vidEl.clientWidth || !vidEl.clientHeight) {
      const cw = Math.floor(vidW * 0.86);
      const ch = Math.min(vidH, Math.floor(cw / 1.58));
      return { x: Math.floor((vidW - cw) / 2), y: Math.floor((vidH - ch) / 2), w: cw, h: ch };
    }
    const vw = vidEl.clientWidth, vh = vidEl.clientHeight;
    const scale = Math.max(vw / vidW, vh / vidH);
    const offX = (vidW * scale - vw) / 2, offY = (vidH * scale - vh) / 2;
    const r = frameEl.getBoundingClientRect();
    const x = Math.max(0, Math.floor((r.left + offX) / scale));
    const y = Math.max(0, Math.floor((r.top + offY) / scale));
    const w = Math.min(vidW - x, Math.floor(r.width / scale));
    const h = Math.min(vidH - y, Math.floor(r.height / scale));
    return { x, y, w: Math.max(120, w), h: Math.max(80, h) };
  }

  function measureMotion(vid) {
    if (!motC) {
      motC = document.createElement('canvas');
      motC.width = 64; motC.height = 36;
      motX = motC.getContext('2d', { willReadFrequently: true });
    }
    const roi = getCardCropRect(vid.videoWidth, vid.videoHeight);
    motX.drawImage(vid, roi.x, roi.y, roi.w, roi.h, 0, 0, 64, 36);
    const d = motX.getImageData(0, 0, 64, 36).data;
    const cur = new Uint8Array(64 * 36);
    for (let i = 0, p = 0; i < d.length; i += 4, p++) cur[p] = d[i + 1];
    let diff = 99;
    if (STATE.prevMotionBuf) {
      let sum = 0;
      for (let i = 0; i < cur.length; i++) sum += Math.abs(cur[i] - STATE.prevMotionBuf[i]);
      diff = sum / cur.length;
    }
    STATE.prevMotionBuf = cur;
    return diff;
  }

  async function decodeStillCodes(src, sw, sh, roiOpt) {
    let hit = await detectBarcodeOrQr(src, true);
    if (hit && findStuByCode(hit.raw)) return hit;

    const roi = roiOpt || { x: Math.floor(sw * 0.04), y: Math.floor(sh * 0.14), w: Math.floor(sw * 0.92), h: Math.floor(sh * 0.72) };
    const bw = Math.min(1080, Math.max(320, roi.w));
    const bh = Math.max(160, Math.floor(bw * (roi.h / roi.w)));
    const { c: c1, x: x1 } = getWorkCanvas(bw, bh);
    x1.drawImage(src, roi.x, roi.y, roi.w, roi.h, 0, 0, bw, bh);
    enhance1DStrip(x1, bw, bh);
    hit = await detectBarcodeOrQr(c1, true);
    if (hit && findStuByCode(hit.raw)) return hit;

    const qrX = Math.floor(roi.x + roi.w * 0.65);
    const qrY = Math.floor(roi.y);
    const qrS = Math.max(110, Math.min(sw - qrX, Math.floor(roi.w * 0.35)));
    const { c: c2, x: x2 } = buildMicroQrCanvas(src, qrX, qrY, qrS, Math.min(sh - qrY, qrS), false);
    hit = await detectBarcodeOrQr(c2, true);
    if (hit && findStuByCode(hit.raw)) return hit;
    if (typeof window.jsQR === 'function') {
      try {
        const j = window.jsQR(x2.getImageData(0, 0, c2.width, c2.height).data, c2.width, c2.height, { inversionAttempts: 'attemptBoth' });
        if (j && j.data && findStuByCode(j.data)) return { raw: j.data, fmt: 'QR' };
      } catch (e) {}
    }

    const { c: c3 } = buildMicroQrCanvas(src, qrX, qrY, qrS, Math.min(sh - qrY, qrS), true);
    hit = await detectBarcodeOrQr(c3, true);
    if (hit && findStuByCode(hit.raw)) return hit;
    return null;
  }

  // ==================== 8. TẦNG 3: AI OCR NỬA PHẢI THẺ NGANG (TÊN ĐỎ + NGÀY SINH + LỚP + ĐUÔI MÃ) ====================
  function loadScriptOnce(url) {
    return new Promise((resolve, reject) => {
      if (window.Tesseract) { resolve(); return; }
      const existing = document.querySelector(`script[src="${url}"]`);
      if (existing) {
        existing.addEventListener('load', () => resolve());
        existing.addEventListener('error', reject);
        return;
      }
      const s = document.createElement('script');
      s.src = url; s.async = true;
      s.onload = () => resolve();
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function ensureOcrWorker() {
    if (STATE.ocrWorker) return STATE.ocrWorker;
    if (STATE.ocrProm) return STATE.ocrProm;
    STATE.ocrProm = (async () => {
      try {
        await loadScriptOnce(TESS_CDN);
        if (!window.Tesseract || typeof window.Tesseract.createWorker !== 'function') return null;
        const worker = await window.Tesseract.createWorker('eng', 1, {
          langPath: TESS_LANG_PATH,
          logger: () => {}
        });
        await worker.setParameters({
          tessedit_pageseg_mode: '6',
          tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/- '
        });
        STATE.ocrWorker = worker;
        return worker;
      } catch (e) {
        STATE.ocrProm = null;
        return null;
      }
    })();
    return STATE.ocrProm;
  }

  function buildRedNameCanvas(src, roi) {
    const sx = Math.floor(roi.x + roi.w * 0.34);
    const sy = Math.floor(roi.y + roi.h * 0.23);
    const sw = Math.max(80, Math.floor(roi.w * 0.62));
    const sh = Math.max(40, Math.floor(roi.h * 0.27));
    const tw = Math.min(680, Math.max(360, sw));
    const th = Math.max(90, Math.floor(tw * (sh / sw)));

    const c = document.createElement('canvas');
    c.width = tw; c.height = th;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(src, sx, sy, sw, sh, 0, 0, tw, th);

    const img = x.getImageData(0, 0, tw, th);
    const d = img.data, n = tw * th, redness = new Float32Array(n);
    let mx = 1;
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      const score = d[i] - 0.55 * d[i + 1] - 0.45 * d[i + 2];
      redness[p] = score > 0 ? score : 0;
      if (redness[p] > mx) mx = redness[p];
    }
    const thr = Math.max(24, mx * 0.42);
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      const val = redness[p] >= thr ? 0 : 255;
      d[i] = d[i + 1] = d[i + 2] = val;
      d[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return c;
  }

  function buildMetaInfoCanvas(src, roi) {
    const sx = Math.floor(roi.x + roi.w * 0.36);
    const sy = Math.floor(roi.y + roi.h * 0.48);
    const sw = Math.max(80, Math.floor(roi.w * 0.60));
    const sh = Math.max(50, Math.floor(roi.h * 0.42));
    const tw = Math.min(720, Math.max(400, sw));
    const th = Math.max(130, Math.floor(tw * (sh / sw)));

    const c = document.createElement('canvas');
    c.width = tw; c.height = th;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(src, sx, sy, sw, sh, 0, 0, tw, th);

    const img = x.getImageData(0, 0, tw, th);
    const d = img.data, n = tw * th, g = new Uint8Array(n);
    let sum = 0;
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      const y = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
      g[p] = y; sum += y;
    }
    const thr = Math.max(60, Math.min(185, (sum / n) * 0.78));
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      const v = g[p] < thr ? 0 : 255;
      d[i] = d[i + 1] = d[i + 2] = v;
      d[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return c;
  }

  function fixOcrDigits(s) {
    return String(s || '')
      .replace(/[OQ]/gi, '0')
      .replace(/[IL|]/g, '1')
      .replace(/S/gi, '5')
      .replace(/B/g, '8')
      .replace(/Z/gi, '2');
  }

  function extractCardSignals(nameRaw, metaRaw) {
    const cleanName = normVN(nameRaw).replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    const metaUp = String(metaRaw || '').toUpperCase();
    const metaDig = fixOcrDigits(metaUp);

    let dob = '';
    const dobM = metaDig.match(/\b([0-3]?\d)\s*[\/\-\.]\s*([01]?\d)\s*[\/\-\.]\s*(200\d|201\d)\b/);
    if (dobM) dob = dobM[1].padStart(2, '0') + '/' + dobM[2].padStart(2, '0') + '/' + dobM[3];

    let fullClass = '', subClass = '';
    const fullM = metaUp.match(/\b(1[0-2][A-E][1-3])\b/);
    if (fullM) fullClass = fullM[1];
    const subM = metaUp.match(/\b([A-E][1-3])\s*[- ]?\s*K\d{2}\b/);
    if (subM) subClass = subM[1];
    if (!fullClass && subClass) {
      const cohortM = metaDig.match(/\b(202[3-9])\s*[-–]\s*(202[6-9]|203\d)\b/);
      if (cohortM) {
        const syStr = (window.APP && window.APP.sysConfig && window.APP.sysConfig.SCHOOL_YEAR) || '2026 - 2027';
        const curSy = parseInt(String(syStr).slice(0, 4), 10) || 2026;
        const grade = 10 + (curSy - parseInt(cohortM[1], 10));
        if (grade >= 10 && grade <= 12) fullClass = String(grade) + subClass;
      }
    }

    const idCandidates = [];
    for (const nm of (metaDig.match(/\d{4,11}/g) || [])) {
      if (/^(200\d|201\d|202\d)$/.test(nm)) continue;
      if (nm.length === 10 && /^0[35789]/.test(nm)) continue;
      idCandidates.push(nm);
    }
    return { cleanName, dob, fullClass, subClass, idCandidates };
  }

  function diceSimilarity(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (a.length < 2 || b.length < 2) return 0;
    const bigrams = new Map();
    for (let i = 0; i < a.length - 1; i++) {
      const bg = a.slice(i, i + 2);
      bigrams.set(bg, (bigrams.get(bg) || 0) + 1);
    }
    let inter = 0;
    for (let i = 0; i < b.length - 1; i++) {
      const bg = b.slice(i, i + 2);
      const cnt = bigrams.get(bg) || 0;
      if (cnt > 0) { inter++; bigrams.set(bg, cnt - 1); }
    }
    return (2 * inter) / (a.length + b.length - 2);
  }

  function matchStudentBy5Signals(sig) {
    const students = getStudents();
    if (!students.length) return [];
    const nameTokens = sig.cleanName.split(' ').filter(t => t.length >= 2);
    if (!sig.dob && !sig.idCandidates.length && nameTokens.length < 2) return [];

    const scored = [];
    for (const s of students) {
      let score = 0;
      const stuName = normVN(s.hoTen);

      if (sig.dob && s.ngaySinh) {
        if (s.ngaySinh === sig.dob) score += 55;
        else if (s.ngaySinh.slice(0, 5) === sig.dob.slice(0, 5) || s.ngaySinh.slice(3) === sig.dob.slice(3)) score += 26;
      }
      if (sig.cleanName.length >= 4) {
        const sim = diceSimilarity(sig.cleanName.replace(/\s+/g, ''), stuName.replace(/\s+/g, ''));
        let tokHit = 0;
        for (const t of nameTokens) if (stuName.includes(t)) tokHit++;
        const tokRatio = nameTokens.length ? (tokHit / nameTokens.length) : 0;
        score += Math.round(Math.max(sim, tokRatio * 0.92) * 52);
      }
      if (sig.fullClass && s.lop === sig.fullClass) score += 20;
      else if (sig.subClass && s.lop && s.lop.endsWith(sig.subClass)) score += 12;

      if (s.maHS && sig.idCandidates.length) {
        for (const cand of sig.idCandidates) {
          if (s.maHS === cand) { score += 75; break; }
          if (cand.length >= 4 && s.maHS.endsWith(cand.slice(-4))) { score += 42; break; }
        }
      }
      if (score >= 58) scored.push({ stu: s, score: Math.min(100, score) });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 3);
  }

  async function runTier3OcrFusion(src, sw, sh, roi) {
    if (STATE.ocrRunning) return false;
    STATE.ocrRunning = true;
    try {
      setStatus('Đang đọc Họ tên chữ đỏ & Ngày sinh...');
      const worker = await ensureOcrWorker();
      if (!worker) {
        setStatus('Giữ thẻ thẳng để quét Mã vạch / QR hoặc gõ 4 số cuối');
        return false;
      }
      const [rName, rMeta] = await Promise.all([
        worker.recognize(buildRedNameCanvas(src, roi)),
        worker.recognize(buildMetaInfoCanvas(src, roi))
      ]);
      const sig = extractCardSignals(rName && rName.data ? rName.data.text : '', rMeta && rMeta.data ? rMeta.data.text : '');
      const top = matchStudentBy5Signals(sig);
      if (!top.length) {
        setStatus('Giữ thẻ thẳng, tránh lóa bóng nhựa hoặc gõ 4 số cuối');
        return false;
      }
      const best = top[0], second = top[1] || { score: 0 };
      if (best.score >= 90 && (best.score - second.score) >= 14) {
        commitMatchedStudent(best.stu, sig.dob ? 'Tên + Ngày sinh' : 'OCR Thẻ');
        return true;
      }
      if (best.score >= 65) {
        beep(true);
        showSuggestions(top);
        setStatus('Chạm vào học sinh đúng bên dưới để chốt ngay');
        return true;
      }
      return false;
    } catch (e) {
      return false;
    } finally {
      STATE.ocrRunning = false;
      STATE.lastOcrAt = Date.now();
    }
  }

  async function captureSharpFrameSource() {
    if (STATE.track && typeof window.ImageCapture === 'function') {
      try {
        const blob = await (new window.ImageCapture(STATE.track)).takePhoto();
        if (blob && typeof createImageBitmap === 'function') {
          const bmp = await createImageBitmap(blob);
          return { src: bmp, w: bmp.width, h: bmp.height, close: () => { try { bmp.close(); } catch (e) {} } };
        }
      } catch (e) {}
    }
    const vid = document.getElementById('cvaProCamVideo');
    if (!vid || !vid.videoWidth) return null;
    const roi = getCardCropRect(vid.videoWidth, vid.videoHeight);
    let bestC = null, bestScore = -1;
    for (let k = 0; k < 3; k++) {
      if (k > 0) await new Promise(r => setTimeout(r, 65));
      if (!STATE.active) return null;
      const c = document.createElement('canvas');
      c.width = vid.videoWidth; c.height = vid.videoHeight;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(vid, 0, 0);
      const d = x.getImageData(roi.x, roi.y, roi.w, roi.h).data;
      let sc = 0;
      for (let y = 0; y < roi.h; y += 6) {
        for (let ix = 2; ix < roi.w - 2; ix += 6) {
          const i = (y * roi.w + ix) << 2;
          const df = Math.abs(d[i + 1] - d[i - 7]);
          sc += df * df;
        }
      }
      if (sc > bestScore) { bestScore = sc; bestC = c; }
    }
    return bestC ? { src: bestC, w: bestC.width, h: bestC.height, roi, close: () => {} } : null;
  }

  async function runAutoSnapAndOcr(allowOcr) {
    if (STATE.autoSnapping || !STATE.active) return false;
    STATE.autoSnapping = true;
    STATE.lastSnapAt = Date.now();
    try {
      setStatus('Đang bắt nét tĩnh tự động...');
      const cap = await captureSharpFrameSource();
      if (!cap || !STATE.active) return false;
      try {
        const roi = cap.roi || {
          x: Math.floor(cap.w * 0.06),
          y: Math.floor(cap.h * 0.24),
          w: Math.floor(cap.w * 0.88),
          h: Math.min(Math.floor(cap.h * 0.52), Math.floor((cap.w * 0.88) / 1.58))
        };
        const codeHit = await decodeStillCodes(cap.src, cap.w, cap.h, roi);
        if (codeHit && codeHit.raw) {
          const st = findStuByCode(codeHit.raw);
          if (st) {
            commitMatchedStudent(st, 'Auto-Snap ' + (codeHit.fmt === 'qr_code' ? 'QR' : 'Mã vạch'));
            return true;
          }
        }
        if (allowOcr && (Date.now() - STATE.lastOcrAt > 1800)) {
          return await runTier3OcrFusion(cap.src, cap.w, cap.h, roi);
        }
      } finally {
        cap.close();
      }
      return false;
    } finally {
      STATE.autoSnapping = false;
      if (STATE.active && !STATE.ocrRunning) {
        setTimeout(() => {
          if (STATE.active && !STATE.autoSnapping && !STATE.ocrRunning) {
            setStatus('Đưa thẻ ngang vào khung • Tự đọc 5 tín hiệu');
          }
        }, 1200);
      }
    }
  }

  async function triggerManualSnapAndOcr() {
    const btn = document.getElementById('cpBtnScanNow');
    if (btn) { btn.disabled = true; btn.innerHTML = '<span>Đang đọc...</span>'; }
    try {
      STATE.lastOcrAt = 0;
      const ok = await runAutoSnapAndOcr(true);
      if (!ok) {
        beep(false);
        showInCamToast('Chưa đọc rõ — giữ thẻ thẳng, tránh lóa hoặc gõ 4 số cuối!', true);
      }
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = `${SVG_TARGET}<span>Quét ngay</span>`; }
    }
  }

  // ==================== 9. MỞ / ĐÓNG CAMERA & VÒNG LẶP QUÉT ====================
  async function openCameraStream(devId) {
    if (STATE.stream) {
      try { STATE.stream.getTracks().forEach(t => t.stop()); } catch (e) {}
      STATE.stream = null;
    }
    const idealC = { width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } };
    if (devId) idealC.deviceId = { exact: devId };
    else idealC.facingMode = { ideal: 'environment' };

    try {
      STATE.stream = await navigator.mediaDevices.getUserMedia({ video: idealC, audio: false });
    } catch (e1) {
      try {
        STATE.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false
        });
      } catch (e2) {
        STATE.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      }
    }

    if (!STATE.active) {
      STATE.stream.getTracks().forEach(t => t.stop());
      STATE.stream = null;
      return false;
    }

    STATE.track = STATE.stream.getVideoTracks()[0] || null;
    const vid = document.getElementById('cvaProCamVideo');
    vid.srcObject = STATE.stream;
    await vid.play();

    try {
      const caps = (STATE.track && STATE.track.getCapabilities) ? STATE.track.getCapabilities() : {};
      const flBtn = document.getElementById('cpBtnFlash');
      if (flBtn) flBtn.disabled = !caps.torch;
      if (caps.focusMode && caps.focusMode.includes('continuous')) {
        STATE.track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
      }
      if (caps.zoom) setProZoom(Math.min(Number(caps.zoom.max) || 2.5, 1.8));
      else setProZoom(1);

      const all = await navigator.mediaDevices.enumerateDevices();
      const backs = all.filter(d => d.kind === 'videoinput' && !/front|user|selfie|trước/i.test(d.label || ''));
      STATE.rearLenses = backs.length ? backs : all.filter(d => d.kind === 'videoinput');
      const bl = document.getElementById('cpBtnLens');
      if (bl) bl.classList.toggle('hidden', STATE.rearLenses.length <= 1);
    } catch (e) {}
    return true;
  }

  function startScanLoop() {
    STATE.passNum = 0;
    STATE.openedAt = Date.now();
    STATE.stableSince = 0;
    STATE.prevMotionBuf = null;

    const tick = async () => {
      if (!STATE.active) return;
      const vid = document.getElementById('cvaProCamVideo');
      let elapsed = 85;

      if (!STATE.busy && !STATE.autoSnapping && vid && vid.readyState >= 2 && vid.videoWidth > 0) {
        STATE.busy = true;
        const t0 = performance.now();
        STATE.passNum = (STATE.passNum + 1) % 3;

        try {
          const vw = vid.videoWidth, vh = vid.videoHeight;
          const roi = getCardCropRect(vw, vh);
          let hit = null;

          if (STATE.passNum === 0) {
            hit = await detectBarcodeOrQr(vid, false);
          } else if (STATE.passNum === 1) {
            const cw = Math.min(880, Math.max(300, roi.w));
            const ch = Math.max(150, Math.floor(cw * (roi.h / roi.w)));
            const { c, x } = getWorkCanvas(cw, ch);
            x.drawImage(vid, roi.x, roi.y, roi.w, roi.h, 0, 0, cw, ch);
            enhance1DStrip(x, cw, ch);
            hit = await detectBarcodeOrQr(c, true);
          } else {
            const qrX = Math.floor(roi.x + roi.w * 0.65);
            const qrS = Math.max(100, Math.min(vw - qrX, Math.floor(roi.w * 0.35)));
            const { c, x } = buildMicroQrCanvas(vid, qrX, roi.y, qrS, Math.min(vh - roi.y, qrS), false);
            hit = await detectBarcodeOrQr(c, true);
            if (!hit && typeof window.jsQR === 'function') {
              const j = window.jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' });
              if (j && j.data) hit = { raw: j.data, fmt: 'qr_code' };
            }
          }

          if (hit && hit.raw) {
            const st = findStuByCode(hit.raw);
            if (st) {
              STATE.stableSince = 0;
              commitMatchedStudent(st, hit.fmt === 'qr_code' ? 'QR Live' : 'Mã vạch');
            }
          } else {
            const mot = measureMotion(vid);
            const now = Date.now();
            if (mot < 9.5) {
              if (!STATE.stableSince) STATE.stableSince = now;
              if ((now - STATE.stableSince) >= 650 && (now - STATE.lastSnapAt) >= 1700 && (now - STATE.openedAt) >= 800) {
                STATE.stableSince = 0;
                STATE.busy = false;
                await runAutoSnapAndOcr(true);
              }
            } else {
              STATE.stableSince = 0;
            }
          }
        } catch (e) {}

        elapsed = performance.now() - t0;
        STATE.busy = false;
      }

      if (STATE.active) {
        STATE.loopTimer = setTimeout(tick, Math.max(85, Math.min(220, Math.round(elapsed * 1.1))));
      }
    };
    tick();
  }

  function stopProCamera() {
    STATE.active = false;
    STATE.busy = false;
    STATE.autoSnapping = false;
    STATE.flash = false;
    if (STATE.loopTimer) { clearTimeout(STATE.loopTimer); STATE.loopTimer = null; }
    if (STATE.stream) {
      try { STATE.stream.getTracks().forEach(t => t.stop()); } catch (e) {}
      STATE.stream = null;
    }
    STATE.track = null;
    const vid = document.getElementById('cvaProCamVideo');
    if (vid) vid.srcObject = null;
    const ov = document.getElementById('cvaProCamOverlay');
    if (ov) ov.classList.add('hidden');
    clearSuggestions();
  }

  async function openProCamera(forceMode) {
    if (window.APP && window.APP.user && window.APP.user.role === 'HOC_SINH') {
      if (typeof window.openHub === 'function') window.openHub(9);
      return;
    }
    warmAudio();
    injectCameraOverlay();

    // Tắt camera cũ của V38 nếu đang bật
    if (typeof window._origStopV37Camera === 'function') {
      try { window._origStopV37Camera(); } catch (e) {}
    }

    await ensureStudentsLoaded();

    // Đồng bộ danh sách chế độ từ select gốc của V38 (không emoji thô)
    const { camSel } = findNativeCamControls();
    const cpSel = document.getElementById('cpModeSel');
    if (camSel && cpSel) {
      cpSel.innerHTML = Array.from(camSel.options).map(o =>
        `<option value="${escHtml(o.value)}" ${o.hidden || o.classList.contains('hidden') ? 'class="hidden"' : ''}>${escHtml(stripLeadingEmoji(o.textContent))}</option>`
      ).join('');
      cpSel.value = forceMode || camSel.value || 'GATE';
      if (forceMode) {
        camSel.value = forceMode;
        camSel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    } else if (cpSel) {
      const isAdmin = !!(window.APP && window.APP.user && window.APP.user.role === 'ADMIN');
      const optSd = document.getElementById('cpOptSd');
      if (optSd) optSd.classList.toggle('hidden', !isAdmin);
      if (forceMode) cpSel.value = forceMode;
    }

    ensureDetectors();
    setTimeout(() => { if (STATE.active) ensureOcrWorker(); }, 1100);

    STATE.active = true;
    document.getElementById('cvaProCamOverlay').classList.remove('hidden');
    setStatus('Đang mở Camera HD...');

    try {
      const ok = await openCameraStream(localStorage.getItem(K_LENS) || '');
      if (!ok) return;
      setStatus('Đưa thẻ ngang vào khung • Tự đọc 5 tín hiệu');
      startScanLoop();
    } catch (err) {
      stopProCamera();
      if (typeof window.showToast === 'function') {
        window.showToast('Không mở được Camera! Hãy cấp quyền Máy ảnh trên Safari/Chrome.', 'err');
      }
    }
  }

  function setProZoom(z) {
    STATE.zoom = Number(z) || 1;
    document.querySelectorAll('#cpZoomFloat .cp-z-btn').forEach(b => {
      b.classList.toggle('active', Number(b.getAttribute('data-z')) === STATE.zoom);
    });
    if (STATE.track && STATE.track.getCapabilities) {
      const caps = STATE.track.getCapabilities();
      if (caps.zoom) {
        const cl = Math.max(Number(caps.zoom.min) || 1, Math.min(Number(caps.zoom.max) || 3, STATE.zoom));
        STATE.track.applyConstraints({ advanced: [{ zoom: cl }] }).catch(() => {});
      }
    }
  }

  function toggleProFlash() {
    if (!STATE.track) return;
    STATE.flash = !STATE.flash;
    STATE.track.applyConstraints({ advanced: [{ torch: STATE.flash }] }).catch(() => { STATE.flash = false; });
    const fl = document.getElementById('cpBtnFlash');
    if (fl) fl.classList.toggle('on', STATE.flash);
  }

  function switchProLens() {
    if (STATE.rearLenses.length <= 1) return;
    STATE.lensIdx = (STATE.lensIdx + 1) % STATE.rearLenses.length;
    const id = STATE.rearLenses[STATE.lensIdx].deviceId;
    try { localStorage.setItem(K_LENS, id); } catch (e) {}
    openCameraStream(id);
  }

  // ==================== 10. KHỞI ĐỘNG & NỐI MỀM VÀO HỆ THỐNG HIỆN TẠI ====================
  function hookGlobals() {
    if (typeof window.stopV37Camera === 'function' && !window._origStopV37Camera) {
      window._origStopV37Camera = window.stopV37Camera;
    }
    window.stopV37Camera = stopProCamera;
    window.toggleV37Camera = () => (STATE.active ? stopProCamera() : openProCamera());
    window.openV37CameraDirectly = () => openProCamera();
    window.openV37CamAddToBatch = () => openProCamera('ADD_TO_BATCH');
    window.v37SetZoom = setProZoom;
    window.v37ToggleFlash = toggleProFlash;
    window.v37SwitchLens = switchProLens;

    // Bắt nút Camera tròn giữa thanh đáy
    document.addEventListener('click', (e) => {
      const fab = e.target && e.target.closest ? e.target.closest('.v35-dfab') : null;
      if (fab) {
        e.preventDefault();
        e.stopPropagation();
        openProCamera();
      }
    }, true);
  }

  function boot() {
    injectAllStyles();
    hookGlobals();
    schedulePolishUI();

    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.target && m.target.closest && m.target.closest('#cvaProCamOverlay')) continue;
        schedulePolishUI();
        break;
      }
    });
    if (document.body) {
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

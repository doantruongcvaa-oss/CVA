/**
 * ============================================================================
 * ĐOÀN TRƯỜNG THPT CHU VĂN AN A — APP-CORE.JS (CLEAN V39.0 YOUTH PULSE UNIFIED)
 * - Cổng RPC trực tiếp HMAC-SHA256 + Tự cập nhật danh mục chuẩn NĐ 13
 * - Động cơ Tìm kiếm Ngữ nghĩa (45 mã) & Trọng số Học sinh (Tên / Khối / Mã HS)
 * - Voice Tiếng Việt toàn cục (0 trùng Micro) + Coachmark Kính lúp 2.5s
 * - Chấm nhanh 4 chế độ (Chụp/Quét -> Nhập nhanh -> Điểm danh lớp -> Tìm nhanh)
 * - 1 nút Lưu & Gửi thông minh + Tự động đồng bộ ngầm + Tự dọn rác bộ nhớ
 * ============================================================================
 */
'use strict';

const DEFAULT_GAS_API_URL = 'https://script.google.com/macros/s/AKfycbyva-bKyTZne9bCjjFqT-T00N4spYTqDqEH5iaoF4eSOXVxoqWOa8iILPC-Zi76u4ZCxg/exec';
const K_API       = 'CVA_V39_API_URL';
const K_SESSION   = 'CVA_V39_SESSION';
const K_CATALOG   = 'CVA_V39_CATALOG';
const K_QUEUE     = 'CVA_V39_QUEUE';
const K_HISTORY   = 'CVA_V39_HISTORY';
const K_LASTDAY   = 'CVA_V39_LASTDAY';
const K_PIN       = 'CVA_V39_PINNED_RULES';
const K_THEME     = 'CVAA_THEME_V335';
const K_THEME_OK  = 'CVAA_THEME_CONFIRMED_V35';
const K_COACH_DAY = 'CVA_V39_COACH_DAY';

const IS_NATIVE_GAS = (typeof google !== 'undefined' && google.script && google.script.run);

const THEME_LIST_V335 = ['theme-youth', 'theme-berry', 'theme-titanium', 'theme-prism', 'theme-calm', 'theme-gaming'];
const THEME_NAMES_V335 = {
  'theme-youth': '1. Xanh Thanh niên',
  'theme-berry': '2. Nữ tính Cá tính (Berry Pop)',
  'theme-titanium': '3. Nam tính Mạnh mẽ (Titanium Blaze)',
  'theme-prism': '4. Đa sắc Hòa nhập (Prism Harmony)',
  'theme-calm': '5. Hướng nội Dịu mắt (Calm Sage)',
  'theme-gaming': '6. Gaming / Esport (Cyber Arena Neon)'
};
const THEME_META_COLORS = {
  'theme-youth': '#2563EB', 'theme-berry': '#DB2777', 'theme-titanium': '#0F172A',
  'theme-prism': '#6D28D9', 'theme-calm': '#047857', 'theme-gaming': '#070B19'
};
const LAZY_FONT_URLS_V35 = {
  'theme-berry':  'https://fonts.googleapis.com/css2?family=Quicksand:wght@500;600;700&display=swap',
  'theme-prism':  'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap',
  'theme-calm':   'https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&display=swap',
  'theme-gaming': 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@600;700&display=swap'
};
const LOADED_FONTS_V35 = {};

const ICON_EDIT_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>';
const ICON_DEL_SVG  = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>';
const ICON_EYE_OPEN = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>';
const ICON_EYE_OFF  = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>';

const SVG_V39 = {
  s: (d, sz) => `<svg width="${sz||17}" height="${sz||17}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`,
  mic:     sz => SVG_V39.s('<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21m-3.5 0h7"/>', sz),
  x:       sz => SVG_V39.s('<path d="M18 6 6 18M6 6l12 12"/>', sz),
  pin:     sz => SVG_V39.s('<path d="M9 4h6l-1 5 3 3v2H7v-2l3-3-1-5Z"/><path d="M12 14v7"/>', sz),
  check:   sz => SVG_V39.s('<polyline points="20 6 9 17 4 12"/>', sz),
  vcp:     sz => SVG_V39.s('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/>', sz),
  key:     sz => SVG_V39.s('<circle cx="8" cy="14.5" r="4"/><path d="m11 11.5 8.5-8.5M16 6l2.5 2.5M18.5 3.5 21 6"/>', sz),
  palette: sz => SVG_V39.s('<path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 1.5-3.3 2 2 0 0 1 1.5-3.3H18a3 3 0 0 0 3-3A8.4 8.4 0 0 0 12 3Z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="10" r="1"/>', sz),
  rules:   sz => SVG_V39.s('<rect x="5" y="4" width="14" height="17" rx="2.2"/><path d="M9 2.5h6v3H9zM9 10h6M9 14h6M9 18h4"/>', sz),
  doc:     sz => SVG_V39.s('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>', sz),
  info:    sz => SVG_V39.s('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>', sz),
  logout:  sz => SVG_V39.s('<path d="M10 17l5-5-5-5M15 12H3M21 4v16"/>', sz)
};

// Từ điển ngữ nghĩa dự phòng (được hợp nhất cùng keywords từ Code.gs)
const RULE_SYNONYMS_V39 = {
  '2001': ['tre', 'di tre', 'muon', 'di muon', 'tre gio', 'vao lop tre', 'sau trong', 'ra choi', 'chao co tre', 'dt'],
  '2003': ['dp', 'dong phuc', 'bang ten', 'the ten', 'the hoc sinh', 'thieu the', 'bt', 'bt2', 'bt3', 'so vin', 'bo ao', 'dong thung', 'sv', 'dep le', 'dep lao', 'dap got', 'quai hau', 'giay dep', 'ao dai', 'ao doan', 'the duc', 'quan jean', 'quan bo', 'ong rong', 'huy hieu'],
  '2007': ['nql', 'noi quy', 've sinh', 'vs', 'do', 'ban', 'rac', 'chua quet', 'khong do rac', 'lop ban', 'lop do', 'dien', 'quat', 'tat dien', 'quen tat quat', 'do an', 'an vat', 'tra sua', 'noi chuyen', 'mat trat tu', 'mtt', 'on', 'ghe chao co', 'quen ghe', 'truc nhat'],
  '2019': ['dtdd', 'dien thoai', 'dung dien thoai', 'xai dien thoai', 'sai dien thoai', 'bam may', 'bam dien thoai', 'luot may', 'choi game', 'dt'],
  '2002': ['tp', 'tac phong', 'toc dai', 'nhuom toc', 'dau toc', 'son moi', 'danh son', 'trang diem', 'make up', 'bong tai', 'khuyen tai', 'khuyen mui', 'mong tay', 'son mong'],
  '2015': ['nsl', 'ngoi sai', 'sai hang', 'sai cho', 'hang ghe', 'chao co', 'sai lop'],
  '2017': ['ntct', 'nt', 'noi tuc', 'chui the', 'chui bay', 'vang tuc', 'noi bay', 'phat ngon', 'mang xa hoi', 'facebook', 'tiktok'],
  '2006': ['atgt', 'giao thong', 'an toan giao thong', 'vi pham giao thong', 'non bao hiem', 'mu bao hiem', 'khong doi non', 'khong doi mu', 'khong cai quai', 'xe may', 'phan khoi lon', '50cc', 'cho 3', 'cho ba', 'cho 4', 'kep 3', 'dan hang', 'di nguoc chieu'],
  '2016': ['kbtt', 'khai gian', 'gian doi', 'khai gia', 'gia ten', 'muon the', 'bao che', 'noi doi'],
  '2903': ['kltt', 'khien trach', 'tap the', 'bo truc', 'truc co', 'tre hen', 'thieu trach nhiem', 'bcs'],
  '2902': ['ctn', 'chua trach nhiem', 'vang truc', 'bo truc cong', 'sao do vang', 'tre truc'],
  '2004': ['htl', 'hut thuoc', 'thuoc la', 'vape', 'pod', 'dien tu', 'ruou', 'bia', 'nhau'],
  '2005': ['dn', 'vo le', 'hon', 'cai thay co', 'danh nhau', 'gay go', 'xo xat', 'bao luc'],
  '4002': ['kltc', 'lao dong', 'khong lao dong', 'bo lao dong', 'ren luyen', 'vinh quang'],
  '1007': ['sp', 'cp', 'co phep', 'nghi phep', 'vang phep', 'xin phep', 'om', 'benh', 'chuyen can'],
  '1009': ['sk', 'kp', 'khong phep', 'vang khong phep', 'nghi khong phep', 'cup hoc', 'bo hoc', 'chuyen can'],
  '1006': ['tt', 'tron tiet', 'bo tiet', 'cup tiet', 'tron hoc', 'chuyen can'],
  '1001': ['vbv', 'bv', 'benh vien', 'giay kham', 'nhap vien', 'y te', 'mien tru', 'chuyen can'],
  '1002': ['vdm', 'tang', 'tang che', 'dam ma', 'huu su', 'mien tru', 'chuyen can'],
  '1003': ['dd', 'dieu dong', 'trieu tap', 'doi tuyen', 'hsg', 'hoi thao', 'khkt', 'nvqs', 'nghia vu', 'mien tru', 'chuyen can'],
  '3902': ['cntt', 'trach nhiem', 'ho tro', 'tich cuc', 'su kien', 'cong', 'thuong', 'khen'],
  '3903': ['sdtn', 'sao do', 'truc cong dung gio', 'trach nhiem', 'cong', 'thuong'],
  '5001': ['tn', 'cn', 'chu nhat xanh', 'cnx', 'hien mau', 'thien nguyen', 'tinh nguyen', 'cong', 'thuong'],
  '3302': ['pt', 'phong trao', 'van nghe', 'bieu dien', 'the thao', 'cong', 'thuong'],
  '3001': ['ntvt', 'nguoi tot', 'viec tot', 'nhat cua roi', 'tra lai', 'giup ban', 'cong', 'thuong'],
  '3901': ['khtt', 'truc co', 'chuan bi le', 'ke hoach', 'tap the xuat sac', 'cong', 'thuong'],
  '3301': ['clb', 'cau lac bo', 'cong', 'thuong'],
  '3002': ['hdtc', 'hoat dong tich cuc', 'dong gop', 'hoi thi', 'cong', 'thuong'],
  '3010': ['dktt', 'tht', 'tiet hoc tot', 'dang ky tiet', 'cong', 'thuong']
};

const QUICK_RULE_CHIPS_V39 = [
  { code: '2001', detail: 'Đi học trễ', short: 'Đi trễ' },
  { code: '2001', detail: 'Vào lớp trễ sau trống / ra chơi', short: 'Vào lớp trễ' },
  { code: '2003', detail: 'Không đeo bảng tên / Thiếu bảng tên', short: 'Thiếu bảng tên' },
  { code: '2003', detail: 'Không đeo bảng tên / Thiếu bảng tên (Lần 2)', short: 'Bảng tên L2' },
  { code: '2003', detail: 'Không sơ vin (không bỏ áo vào quần)', short: 'Không sơ vin' },
  { code: '2003', detail: 'Đi dép lê / Đạp quai hậu / Sai giày dép', short: 'Dép lê (-3đ)' },
  { code: '2006', detail: 'Không đội mũ bảo hiểm / Không cài quai', short: 'Vi phạm ATGT (-15đ)' },
  { code: '2019', detail: 'Sử dụng điện thoại trong giờ học', short: 'Dùng ĐT (-20đ)' },
  { code: '2007', detail: 'Tập thể lớp vệ sinh bẩn / Chưa đổ rác', short: 'Vệ sinh bẩn' },
  { code: '2017', detail: 'Nói tục, chửi thề trong lớp học / sân trường', short: 'Nói tục' },
  { code: '1007', detail: 'Nghỉ học có phép buổi sáng (SP)', short: 'CP Sáng' },
  { code: '1009', detail: 'Nghỉ học không phép buổi sáng (SK)', short: 'KP Sáng' },
  { code: '5001', detail: 'Tham gia ngày Chủ nhật xanh', short: '+ CN Xanh', isPlus: true },
  { code: '3001', detail: 'Nhặt của rơi trả lại người mất', short: '+ Người tốt VT', isPlus: true },
  { code: '3902', detail: 'Cá nhân làm việc trách nhiệm, tích cực hỗ trợ công việc chung', short: '+ Trách nhiệm', isPlus: true }
];

const APP = {
  user: null, sessionToken: '', version: 'V39.0 Youth Pulse Unified Pro',
  currentTheme: 'theme-youth', pendingBcsIdentityAfterPicker: false, pendingLoginRes: null,
  logoUrl: 'logo.png?v=5', sysConfig: {},
  adminIssuers: [
    { name: 'PHAN THỤY KIM NGÂN', title: 'BÍ THƯ ĐOÀN TRƯỜNG' },
    { name: 'ĐẶNG NGỌC PHÚ', title: 'PHÓ BÍ THƯ ĐOÀN TRƯỜNG' },
    { name: 'VŨ KHƯƠNG DUY', title: 'PHÓ BÍ THƯ ĐOÀN TRƯỜNG' }
  ],
  nowInfo: null, currentWeek: 'Tuần 16', currentWeekNum: 16, previousWeek: 'Tuần 15', previousWeekNum: 15,
  weeks: [], classes: [], rules: [], lockedWeeks: {}, bcsPositions: [], pendingOverwrites: [], studentsCache: {},
  activeHub: 0, h1Panel: 'h1LessonPanel', recMode: '1_TRUC_TAI_CONG',
  recCollective: false, recSelectedStudents: [], recSelectedStackChips: [], multiRuleMode: false, quickRulesFilter: 'ALL',
  pendingConfirmFn: null, actionReasonCallback: null, pendingOverwrite: null,
  laborData: null, liveRankingData: null, rankingChart: null,
  currentDrilldownClass: null, drilldownData: null, drilldownTab: 'records',
  brightStarsData: null, lessonAuditData: null, laStatusFilter: 'ALL',
  gvcnWarningsData: null, vnEduData: null, appealCandidates: [], appealStudentInfo: null, appealsList: [],
  adminUsers: [], ruleEditorChips: [], saoDoPortal: null, docsData: null,
  currentDoc: { html: '', fileName: 'Bao_Cao_CVAA' }, lastDocRequest: null, undoState: null, undoTimer: null
};

const V39 = {
  mode: 'CAM', // Mặc định mở ngay Chụp / Quét thẻ ở hàng đầu tiên
  targets: [], rules: [],
  studentsFlat: [], studentByCode: new Map(),
  saoDoRoster: [], saoDoCfg: { ontimeCutoff: '06:40', lateAfter: '06:45' },
  searchableRules: [], rulesByCode: new Map(),
  pinnedRules: [{ code: '2001', detail: 'Đi học trễ', diem: -2 }], // Mặc định ghim Đi học trễ
  camOverrideRule: null,
  showBonusChips: false,
  queue: [], history: [], isSyncing: false, inFlightSave: false,
  attSelected: new Set(),
  attRule: { code: '1007', detail: 'Nghỉ học có phép buổi sáng (SP)', diem: -2 },
  lastScannedStu: null,
  clearHistConfirmUntil: 0,
  spotLimit: 30, tgtLimit: 30, ruleLimit: 30
};

// ============================================================================
// 1. TIỆN ÍCH CỐT LÕI, DỌN RÁC LOCALSTORAGE & GIAO DIỆN 6 CHỦ ĐỀ
// ============================================================================
function esc(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function normVN(str) {
  return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9\/\s-]/g, ' ').replace(/\s+/g, ' ').trim();
}

function getApiUrl() {
  try {
    const s = (localStorage.getItem(K_API) || '').trim();
    if (s && s.startsWith('https://script.google.com/')) return s;
  } catch (e) {}
  return DEFAULT_GAS_API_URL;
}

function todayInfo() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return {
    iso: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`,
    vn: `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`,
    hhmm: `${p(d.getHours())}:${p(d.getMinutes())}`
  };
}
function getTodayIso() { return (APP.nowInfo && APP.nowInfo.isoDate) ? APP.nowInfo.isoDate : todayInfo().iso; }
function getThisMonthYM() { return getTodayIso().slice(0, 7); }
function getNowTimeHHMM() { return todayInfo().hhmm; }
function isoToVN(iso) { const p = String(iso || '').split('-'); return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : (iso || ''); }
function isoToMidMs(iso) { const p = String(iso || '').split('-'); return p.length === 3 ? new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0).getTime() : 0; }
function vnToIsoSafe(vn) { const m = String(vn || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : getTodayIso(); }
function toMins(hhmm) { const m = String(hhmm || '').match(/(\d{1,2})[:hH](\d{2})/); return m ? (Number(m[1]) * 60 + Number(m[2])) : -1; }
function findWeekLocal(isoStr) {
  const ms = isoToMidMs(isoStr || todayInfo().iso);
  const found = (APP.weeks || []).find(w => ms >= w.startMs && ms <= w.endMs);
  return found ? found.name : (APP.currentWeek || 'Tuần 16');
}

// Dọn sạch các khóa rác localStorage đời cũ (giữ lại phiên, hàng đợi, chủ đề, ống kính)
function cleanupLegacyLocalStorageV39() {
  try {
    // Di chuyển dữ liệu hàng đợi V37 sang V39 nếu còn phiếu chưa gửi
    const oldQ = localStorage.getItem('CVA_V37_QUEUE');
    if (oldQ && !localStorage.getItem(K_QUEUE)) localStorage.setItem(K_QUEUE, oldQ);
    const oldSess = localStorage.getItem('CVA_V37_SESSION');
    if (oldSess && !localStorage.getItem(K_SESSION)) localStorage.setItem(K_SESSION, oldSess);

    const legacyKeys = [
      'CVA_V37_CATALOG', 'CVA_V37_HISTORY', 'CVA_V37_LASTDAY', 'CVA_V37_QUEUE',
      'CVA_V37_SESSION', 'CVA_V37_API_URL', 'CVA_V38_PINNED_RULES'
    ];
    legacyKeys.forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
  } catch (e) {}
}

function togglePinEyeVisibility() {
  const inp = document.getElementById('loginPinInput');
  const svg = document.getElementById('pinEyeSvg');
  if (!inp || !svg) return;
  const showing = inp.type === 'text';
  inp.type = showing ? 'password' : 'text';
  svg.innerHTML = showing ? ICON_EYE_OPEN : ICON_EYE_OFF;
}

function ensureLazyThemeFontV35(themeCls) {
  const url = LAZY_FONT_URLS_V35[themeCls];
  if (!url || LOADED_FONTS_V35[themeCls]) return;
  LOADED_FONTS_V35[themeCls] = true;
  const link = document.createElement('link');
  link.rel = 'stylesheet'; link.href = url;
  document.head.appendChild(link);
}

function setAppTheme(themeClass, announceToast) {
  const cls = THEME_LIST_V335.indexOf(themeClass) >= 0 ? themeClass : 'theme-youth';
  ensureLazyThemeFontV35(cls);
  APP.currentTheme = cls;
  THEME_LIST_V335.forEach(t => document.body.classList.remove(t));
  document.body.classList.add(cls);

  document.querySelectorAll('.theme-dot').forEach(d => d.classList.toggle('active', d.getAttribute('data-theme') === cls));
  document.querySelectorAll('.tp-card').forEach(c => c.classList.toggle('active', c.getAttribute('data-tp') === cls));
  try {
    localStorage.setItem(K_THEME, cls);
    if (announceToast) localStorage.setItem(K_THEME_OK, '1');
    const mc = document.querySelector('meta[name="theme-color"]');
    if (mc) mc.setAttribute('content', THEME_META_COLORS[cls] || '#2563EB');
  } catch (e) {}

  if (APP.liveRankingData && typeof updateRankingChartThemeSmooth === 'function') {
    try { updateRankingChartThemeSmooth(); } catch (e) {}
  }
  if (announceToast) showToast('Đã chuyển giao diện: ' + (THEME_NAMES_V335[cls] || cls), 'ok');
}

function openThemePicker(isPostLogin) {
  let alreadyPicked = false;
  try { alreadyPicked = localStorage.getItem(K_THEME_OK) === '1'; } catch (e) {}
  if (isPostLogin && alreadyPicked) { confirmThemePickerSelection(); return; }
  const badge = document.getElementById('tpWelcomeBadge');
  if (badge && APP.user) badge.textContent = isPostLogin ? ('Xin chào, ' + APP.user.name + ' • ' + APP.currentWeek) : ('Đổi giao diện • ' + APP.user.name);
  document.querySelectorAll('.tp-card').forEach(c => c.classList.toggle('active', c.getAttribute('data-tp') === APP.currentTheme));
  const ov = document.getElementById('themePickerOverlay');
  ov.classList.remove('hidden'); ov.scrollTop = 0;
  updateDockVisibility();
}
function previewThemeInPicker(themeClass) { setAppTheme(themeClass, false); }
function confirmThemePickerSelection() {
  try { localStorage.setItem(K_THEME_OK, '1'); } catch (e) {}
  document.getElementById('themePickerOverlay').classList.add('hidden');
  document.getElementById('appShell').classList.remove('hidden');
  updateDockVisibility();
  if (APP.pendingBcsIdentityAfterPicker && APP.pendingLoginRes) {
    APP.pendingBcsIdentityAfterPicker = false;
    openBcsIdentityModalWithData(APP.pendingLoginRes.classStudents || [], false);
  }
  showSearchCoachmarkOnce();
}

function showLoading(msg, sub) {
  document.getElementById('loadingText').textContent = msg || 'Đang xử lý dữ liệu...';
  document.getElementById('loadingSubText').textContent = sub || 'Chạm bất kỳ đâu để ẩn và tiếp tục thao tác (vẫn chạy ngầm)';
  document.getElementById('loadingOverlay').classList.remove('hidden');
}
function hideLoading() { document.getElementById('loadingOverlay').classList.add('hidden'); }

function showToast(msg, type) {
  const box = document.getElementById('toastBox'); if (!box) return;
  const item = document.createElement('div');
  item.className = 'toast-item ' + (type === 'err' ? 'toast-err' : (type === 'warn' ? 'toast-warn' : 'toast-ok'));
  item.innerHTML = `<span style="flex:1;">${esc(msg)}</span><span style="cursor:pointer;font-weight:800;padding-left:6px;" onclick="this.parentElement.remove()">✕</span>`;
  box.appendChild(item);
  setTimeout(() => { if (item.parentElement) item.remove(); }, 4500);
}

function openModal(id) { const el = document.getElementById(id); if (el) el.classList.remove('hidden'); }
function closeModal(id) { const el = document.getElementById(id); if (el) el.classList.add('hidden'); }

function openActionReasonModal(opts) {
  document.getElementById('arTitle').textContent = (opts && opts.title) || 'Xác nhận thao tác';
  document.getElementById('arMessage').innerHTML = (opts && opts.message) || '';
  document.getElementById('arLabel').textContent = (opts && opts.label) || 'Ghi chú / Lý do';
  const inp = document.getElementById('arInput');
  inp.value = (opts && opts.defaultVal) || '';
  inp.placeholder = (opts && opts.placeholder) || 'Nhập nội dung (tùy chọn)...';
  document.getElementById('arConfirmBtn').textContent = (opts && opts.btnText) || 'Xác nhận';
  APP.actionReasonCallback = (opts && opts.onConfirm) || null;
  openModal('modalActionReason');
}
function executeActionReasonModal() {
  const val = document.getElementById('arInput').value.trim();
  const cb = APP.actionReasonCallback; APP.actionReasonCallback = null;
  closeModal('modalActionReason');
  if (cb) cb(val);
}

function openFinalConfirm(title, bodyHtml, callback) {
  document.getElementById('fcTitle').textContent = title || 'Xác nhận trước khi lưu';
  document.getElementById('fcBody').innerHTML = bodyHtml;
  APP.pendingConfirmFn = callback;
  openModal('modalFinalConfirm');
}
function executeFinalConfirm() {
  const fn = APP.pendingConfirmFn; APP.pendingConfirmFn = null;
  closeModal('modalFinalConfirm');
  if (fn) fn();
}

function onGenericPeriodChange(p) {
  const val = document.getElementById(p + 'Period').value;
  const tg = (id, show) => { const el = document.getElementById(id); if (el) el.classList.toggle('hidden', !show); };
  tg(p + 'Week', val === 'WEEK'); tg(p + 'CompareW', val === 'WEEK');
  tg(p + 'Date', val === 'DAY'); tg(p + 'Month', val === 'MONTH');
  tg(p + 'FromW', val === 'RANGE'); tg(p + 'ToW', val === 'RANGE');
}

// ============================================================================
// 2. CỔNG RPC TRỰC TIẾP HMAC-SHA256 (0 IFRAME • CHẠY NGẦM KHÔNG CHE MÀN HÌNH)
// ============================================================================
const READ_ONLY_FNS = new Set([
  'getStudentsByClass', 'getLiveRankingForChartAndTable', 'getClassDrilldownDetail',
  'getWhereAreYouAndBrightStars', 'getProgressComparisonData', 'getLessonAuditOnlyV29',
  'getBcsWorkloadOnlyV29', 'getDailyReportData', 'getGvcnWarningCandidates',
  'getStudentAttendanceSummaryV32', 'exportVnEduSyncDataV29', 'getAppealCandidatesV29',
  'getAppealRequestsV29', 'getSaoDoAndDutyPortalV31', 'getSaoDoAttendancePortalV352',
  'getSaoDoAttendanceReportV352', 'getSaoDoDutyScheduleConfigV352', 'getRegulationsAndDocsV32',
  'getCompactSearchIndexV34', 'quickSpotlightLookupV34', 'getWeeklyLessonContext',
  'getLaborGloryCandidates', 'getAdminUsersList', 'getUserActivityLogsForAdmin',
  'getAcademicYearManagementV31', 'getManualWeek1To9ForEditor', 'refreshSessionStateV37',
  'consumeAutoCleanReportV351'
]);

const bgLoadState = { fg: 0, bg: 0, msg: 'Đang tải...', dismissed: false };
function syncLoadUI() {
  const ov = document.getElementById('loadingOverlay');
  const pill = document.getElementById('v39BgPill');
  const pTxt = document.getElementById('v39BgPillTxt');
  const total = bgLoadState.fg + bgLoadState.bg;
  if (total <= 0) {
    bgLoadState.fg = 0; bgLoadState.bg = 0; bgLoadState.dismissed = false;
    if (ov) ov.classList.add('hidden'); if (pill) pill.classList.add('hidden');
    return;
  }
  if (bgLoadState.fg > 0 && !bgLoadState.dismissed) {
    if (ov) ov.classList.remove('hidden'); if (pill) pill.classList.add('hidden');
  } else {
    if (ov) ov.classList.add('hidden');
    if (pill) { if (pTxt) pTxt.textContent = bgLoadState.msg; pill.classList.remove('hidden'); }
  }
}

function runServer(fnName, args, loadingMsg, onSuccess, onFail) {
  const showAny = loadingMsg !== false;
  const isBg = READ_ONLY_FNS.has(fnName);

  if (IS_NATIVE_GAS) {
    if (showAny) {
      bgLoadState.msg = loadingMsg || 'Đang xử lý...';
      if (isBg) bgLoadState.bg++; else { bgLoadState.fg++; bgLoadState.dismissed = false; showLoading(bgLoadState.msg); }
      syncLoadUI();
    }
    const done = () => { if (!showAny) return; if (isBg) bgLoadState.bg--; else bgLoadState.fg--; syncLoadUI(); };
    try {
      google.script.run
        .withSuccessHandler(res => { done(); if (onSuccess) onSuccess(res); })
        .withFailureHandler(err => { done(); showToast('Lỗi: ' + ((err && err.message) || err), 'err'); if (onFail) onFail(err); })[fnName].apply(null, args || []);
    } catch (ex) { done(); showToast('Lỗi gọi hàm: ' + ex.message, 'err'); }
    return;
  }

  if (!navigator.onLine) {
    if (showAny) showToast('Đang ngoại tuyến — thao tác của bạn sẽ tự lưu vào Hàng đợi!', 'warn');
    if (onFail) onFail(new Error('OFFLINE'));
    return;
  }

  if (showAny) {
    bgLoadState.msg = loadingMsg || 'Đang xử lý...';
    if (isBg) bgLoadState.bg++; else { bgLoadState.fg++; bgLoadState.dismissed = false; showLoading(bgLoadState.msg); }
    syncLoadUI();
  }
  const done = () => { if (!showAny) return; if (isBg) bgLoadState.bg--; else bgLoadState.fg--; syncLoadUI(); };

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 35000);
  fetch(getApiUrl(), {
    method: 'POST', credentials: 'omit', redirect: 'follow', cache: 'no-store',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ rpc: fnName, args: args || [], token: APP.sessionToken || '' }),
    signal: ctrl.signal
  })
    .then(r => {
      clearTimeout(timer);
      if ((r.headers.get('content-type') || '').toLowerCase().indexOf('text/html') >= 0) {
        throw new Error('Hãy mở bằng Chrome / Safari (không mở trong Zalo) để kết nối máy chủ.');
      }
      return r.json();
    })
    .then(res => {
      done();
      if (res && res.authExpired) {
        localStorage.removeItem(K_SESSION); APP.sessionToken = '';
        showToast(res.message || 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.', 'warn');
        doLogout(true);
        return;
      }
      if (fnName === 'verifyPinLogin' && res && res.success) {
        APP.sessionToken = res.sessionToken || '';
        saveSessionLocally(res);
        setTimeout(() => syncOfflineCatalogV39(true), 200);
      }
      if (onSuccess) onSuccess(res);
    })
    .catch(err => {
      clearTimeout(timer); done();
      const msg = (err && err.name === 'AbortError') ? 'Mạng chậm quá 35 giây — thử lại nhé!' : ((err && err.message) || 'Lỗi kết nối');
      if (showAny) showToast(msg, 'err');
      if (onFail) onFail(err);
    });
}

function fetchStudentsCached(cls, cb) {
  if (!cls) { if (cb) cb([]); return; }
  if (APP.studentsCache[cls] && APP.studentsCache[cls].length) { if (cb) cb(APP.studentsCache[cls]); return; }
  const fromFlat = V39.studentsFlat.filter(s => s.lop === cls);
  if (fromFlat.length) {
    APP.studentsCache[cls] = fromFlat.map((s, i) => ({ stt: i + 1, maHS: s.maHS, hoTen: s.hoTen, ngaySinh: s.ngaySinh || '' }));
    if (cb) cb(APP.studentsCache[cls]);
    return;
  }
  runServer('getStudentsByClass', [cls], false, res => {
    const list = (res && res.students) ? res.students : [];
    if (list.length) APP.studentsCache[cls] = list;
    if (cb) cb(list);
  }, () => { if (cb) cb([]); });
}

// ============================================================================
// 3. ĐỘNG CƠ TÌM KIẾM THÔNG MINH (NGỮ NGHĨA 45 MÃ + TRỌNG SỐ HỌ TÊN / KHỐI / MÃ)
// ============================================================================
const FILLER_WORDS_V39 = new Set(['hoc', 'sinh', 'em', 'ban', 'lop', 'khoi', 'chi', 'doan', 'thay', 'co', 'giao', 'vien']);

function buildLocalIndexes(catalogObj) {
  V39.studentsFlat = []; V39.studentByCode.clear();
  V39.searchableRules = []; V39.rulesByCode.clear();
  if (catalogObj && Array.isArray(catalogObj.saoDoRoster)) V39.saoDoRoster = catalogObj.saoDoRoster;
  if (catalogObj && catalogObj.saoDoScheduleConfig) V39.saoDoCfg = catalogObj.saoDoScheduleConfig;

  const byCls = (catalogObj && catalogObj.studentsByClass) ? catalogObj.studentsByClass : {};
  Object.keys(byCls).forEach(lop => {
    const list = byCls[lop] || [];
    if (list.length) {
      APP.studentsCache[lop] = list.map((s, i) => ({ stt: i + 1, maHS: s.maHS, hoTen: s.hoTen, ngaySinh: s.ngaySinh || '' }));
    }
    const khoi = String(lop).slice(0, 2);
    list.forEach(s => {
      const ma = String(s.maHS || '').replace(/\.0$/, '').trim();
      const hoTen = String(s.hoTen || '').trim();
      const nName = normVN(hoTen);
      const words = nName.split(' ').filter(Boolean);
      const lastName = words.length ? words[words.length - 1] : '';
      const middleLast = words.length >= 2 ? (words[words.length - 2] + ' ' + lastName) : lastName;
      const rec = {
        maHS: ma, maLast4: ma.slice(-4), hoTen: hoTen, lop: lop, khoi: khoi,
        ngaySinh: s.ngaySinh || '', gvcn: s.gvcn || '',
        nName: nName, words: words, lastName: lastName, middleLast: middleLast,
        lopNorm: normVN(lop)
      };
      V39.studentsFlat.push(rec);
      if (ma) { V39.studentByCode.set(ma, rec); const d = ma.replace(/\D/g, ''); if (d) V39.studentByCode.set(d, rec); }
    });
  });

  const rulesSrc = (catalogObj && Array.isArray(catalogObj.rules) && catalogObj.rules.length) ? catalogObj.rules : (APP.rules || []);
  const seen = new Set();
  rulesSrc.forEach(r => {
    const code = String(r.ma || '').trim(), ten = String(r.ten || '').trim(), diem = Number(r.diem) || 0;
    if (!code || !ten) return;
    const isAtt = String(r.phanHe || r.mode || '').indexOf('2_DIEM_DANH') >= 0 || /^100[1-9]$/.test(code);
    const kws = Array.from(new Set([].concat(r.keywords || [], RULE_SYNONYMS_V39[code] || [])));
    const kwStr = normVN(kws.join(' '));
    V39.rulesByCode.set(code, { code, ten, nhom: r.nhom || '', diem, isAtt, kwStr });

    const subs = Array.isArray(r.chiTietGoiY) ? r.chiTietGoiY : (Array.isArray(r.goiY) ? r.goiY : []);
    subs.forEach(sub => {
      const key = code + '|' + normVN(sub);
      if (seen.has(key)) return; seen.add(key);
      V39.searchableRules.push({
        code, detail: sub, nhom: r.nhom || '', diem, isAtt,
        kwList: kws, qKey: normVN(code + ' ' + sub + ' ' + (r.nhom || '') + ' ' + kwStr)
      });
    });
    const mainKey = code + '|MAIN';
    if (!seen.has(mainKey)) {
      seen.add(mainKey);
      V39.searchableRules.push({
        code, detail: ten, nhom: r.nhom || '', diem, isAtt,
        kwList: kws, qKey: normVN(code + ' ' + ten + ' ' + (r.nhom || '') + ' ' + kwStr)
      });
    }
  });

  const sub = document.getElementById('v39CatStatus');
  if (sub) sub.textContent = V39.studentsFlat.length ? (V39.studentsFlat.length + ' HS') : 'Nạp DS';
  renderQuickRuleChipsV39();
  initV39AttClassDropdown();
  renderV39CamOverrideChips();
}

// Tìm danh mục điểm theo ngữ nghĩa + lệnh nhanh (all / cộng / trừ / chuyên cần)
function searchRulesSmartV39(rawQuery, limitOpt) {
  const q = normVN(rawQuery);
  const lim = limitOpt || 35;
  if (!q) return { items: [], total: 0 };

  if (q === 'all' || q === 'tat ca' || q === 'toan bo' || q === 'mo het' || q === 'tat ca loi') {
    const all = V39.searchableRules.slice();
    return { items: all.slice(0, lim), total: all.length };
  }
  if (q === 'cong' || q === 'diem cong' || q === 'thuong' || q === 'khen' || q === 'khen thuong') {
    const plus = V39.searchableRules.filter(r => r.diem > 0);
    return { items: plus.slice(0, lim), total: plus.length };
  }
  if (q === 'tru' || q === 'diem tru' || q === 'loi' || q === 'vi pham') {
    const minus = V39.searchableRules.filter(r => r.diem < 0 && !r.isAtt);
    return { items: minus.slice(0, lim), total: minus.length };
  }
  if (q === 'chuyen can' || q === 'diem danh' || q === 'vang') {
    const att = V39.searchableRules.filter(r => r.isAtt);
    return { items: att.slice(0, lim), total: att.length };
  }

  const tokens = q.split(' ').filter(t => t && t !== 'loi' && t !== 'muc');
  const scored = [];
  V39.searchableRules.forEach(r => {
    let sc = 0;
    if (r.code === q) sc += 120;
    if (r.kwList && r.kwList.some(k => k === q)) sc += 100;
    else if (r.qKey.indexOf(q) >= 0) sc += 80;
    else if (tokens.length > 0 && tokens.every(t => r.qKey.indexOf(t) >= 0)) sc += 60;
    if (sc > 0) scored.push({ r, sc });
  });
  scored.sort((a, b) => (b.sc - a.sc) || a.r.code.localeCompare(b.r.code));
  const out = scored.map(x => x.r);
  return { items: out.slice(0, lim), total: out.length };
}

// Tìm học sinh theo trọng số: Tên cuối (+100) > Mã HS (+95) > Đệm+Tên (+85) > Từ khớp (+70) > Tiền tố (+40)
function searchStudentsSmartV39(rawQuery, limitOpt) {
  const qRaw = normVN(rawQuery);
  const lim = limitOpt || 30;
  if (!qRaw) return { items: [], total: 0 };

  if (qRaw === 'all' || qRaw === 'tat ca' || qRaw === 'toan bo') {
    return { items: V39.studentsFlat.slice(0, lim), total: V39.studentsFlat.length };
  }

  const rawTokens = qRaw.split(' ').filter(t => t && !FILLER_WORDS_V39.has(t));
  if (!rawTokens.length) return { items: [], total: 0 };

  let filterGrade = '', filterClass = '', digitToken = '';
  const nameTokens = [];
  rawTokens.forEach(t => {
    if (/^(10|11|12)$/.test(t)) filterGrade = t;
    else if (/^1[0-2][a-e][1-3]?$/.test(t)) filterClass = t;
    else if (/^\d{3,12}$/.test(t)) digitToken = t;
    else nameTokens.push(t);
  });

  const namePhrase = nameTokens.join(' ');
  const scored = [];

  for (let i = 0; i < V39.studentsFlat.length; i++) {
    const s = V39.studentsFlat[i];
    if (filterGrade && s.khoi !== filterGrade) continue;
    if (filterClass && s.lopNorm.indexOf(filterClass) !== 0) continue;
    if (digitToken && s.maHS.indexOf(digitToken) === -1) continue;

    let sc = 0;
    if (digitToken) {
      sc += (s.maHS === digitToken || s.maLast4 === digitToken) ? 95 : 75;
    }

    if (nameTokens.length > 0) {
      if (nameTokens.length === 1) {
        const tk = nameTokens[0];
        if (s.lastName === tk) sc += 100;
        else if (s.words.indexOf(tk) >= 0) sc += 72;
        else if (s.lastName.indexOf(tk) === 0) sc += 58;
        else if (s.words.some(w => w.indexOf(tk) === 0)) sc += 42;
        else if (s.nName.indexOf(tk) >= 0) sc += 20;
        else continue;
      } else {
        if (!nameTokens.every(tk => s.nName.indexOf(tk) >= 0)) continue;
        if (s.middleLast === namePhrase) sc += 98;
        else if (s.nName === namePhrase) sc += 105;
        else if (s.nName.indexOf(namePhrase) >= 0) sc += 85;
        else {
          let exactCnt = 0;
          nameTokens.forEach(tk => { if (s.words.indexOf(tk) >= 0) exactCnt++; });
          sc += 50 + exactCnt * 12 + (s.lastName === nameTokens[nameTokens.length - 1] ? 25 : 0);
        }
      }
    } else if (filterGrade || filterClass || digitToken) {
      sc += 50;
    }

    if (sc > 0) scored.push({ s, sc });
  }

  scored.sort((a, b) => (b.sc - a.sc) || a.s.lop.localeCompare(b.s.lop, 'vi') || a.s.lastName.localeCompare(b.s.lastName, 'vi'));
  const all = scored.map(x => x.s);
  return { items: all.slice(0, lim), total: all.length };
}

// ============================================================================
// 4. BỘ GIỌNG NÓI TIẾNG VIỆT TOÀN CỤC (0 TRÙNG MICRO, HIỂU LỚP & TỪ ĐỒNG NGHĨA)
// ============================================================================
const VOICE_NUM_WORDS = { 'khong':'0','linh':'0','mot':'1','hai':'2','ba':'3','bon':'4','tu':'4','nam':'5','lam':'5','sau':'6','bay':'7','tam':'8','chin':'9' };
const VOICE_PHRASE_MAP = [
  [/quên\s*(đeo\s*)?(bảng\s*tên|thẻ)/gi, 'Thiếu bảng tên'],
  [/(bấm|dùng|sài|xài|xem)\s*điện\s*thoại/gi, '2019'],
  [/không\s*bỏ\s*áo\s*vào\s*quần/gi, 'Không sơ vin'],
  [/nghỉ\s*(học\s*)?không\s*phép/gi, '1009'],
  [/nghỉ\s*(học\s*)?có\s*phép/gi, '1007'],
  [/giấy\s*(xác\s*nhận\s*)?bệnh\s*viện/gi, '1001'],
  [/chủ\s*nhật\s*xanh/gi, '5001']
];

function normalizeVoiceVietnamese(raw, isRuleBox) {
  let s = String(raw || '').replace(/[.,!?;:]+$/g, '').trim();
  s = s.replace(/\b(mười|10|mười một|11|mười hai|12)\s*(a|b|c|d|e|xê|sê|bê|đê)\s*(một|hai|ba|1|2|3)\b/gi, (_, g, l, n) => {
    const gm = { 'mười':'10', 'mười một':'11', 'mười hai':'12' }[g.toLowerCase()] || g;
    const lm = { 'xê':'C', 'sê':'C', 'bê':'B', 'đê':'D' }[l.toLowerCase()] || l.toUpperCase();
    const nm = { 'một':'1', 'hai':'2', 'ba':'3' }[n.toLowerCase()] || n;
    return gm + lm + nm;
  });
  s = s.replace(/\b(10|11|12)\s*([a-eA-E])\s*(\d)\b/g, (_, g, l, n) => g + l.toUpperCase() + n);
  const toks = normVN(s).split(' ');
  if (toks.length === 4 && toks.every(t => VOICE_NUM_WORDS[t] !== undefined)) {
    s = toks.map(t => VOICE_NUM_WORDS[t]).join('');
  }
  if (isRuleBox) VOICE_PHRASE_MAP.forEach(([re, rep]) => { if (re.test(s)) s = rep; });
  return s.replace(/\s+/g, ' ').trim();
}

let activeRecog = null, activeMicBtn = null, activeVoiceDeb = null;
function stopUniversalVoice() {
  if (activeRecog) { try { activeRecog.stop(); } catch (e) {} activeRecog = null; }
  if (activeMicBtn) { activeMicBtn.classList.remove('listening'); activeMicBtn = null; }
}

function startUniversalVoice(inp, btn, onCustomResult) {
  if (activeMicBtn === btn) { stopUniversalVoice(); return; }
  stopUniversalVoice();
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    if (inp) inp.focus();
    showToast('Trình duyệt chưa hỗ trợ giọng nói trực tiếp — hãy dùng phím Mic trên bàn phím.', 'warn');
    return;
  }
  try {
    const recog = new SR();
    recog.lang = 'vi-VN'; recog.interimResults = true; recog.continuous = false;
    activeRecog = recog; activeMicBtn = btn;
    btn.classList.add('listening');
    const isRule = !!(inp && /rule|qrSearch|PinSearch/i.test(inp.id || ''));
    recog.onresult = ev => {
      let txt = '';
      for (let i = 0; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
      const clean = normalizeVoiceVietnamese(txt, isRule);
      if (clean) {
        if (onCustomResult) {
          onCustomResult(clean, ev.results[ev.results.length - 1].isFinal);
        } else if (inp) {
          inp.value = clean;
          clearTimeout(activeVoiceDeb);
          activeVoiceDeb = setTimeout(() => inp.dispatchEvent(new Event('input', { bubbles: true })), 90);
        }
      }
    };
    recog.onerror = () => { stopUniversalVoice(); showToast('Vui lòng cấp quyền Micro để tìm nhanh bằng giọng nói.', 'warn'); };
    recog.onend = () => stopUniversalVoice();
    recog.start();
  } catch (e) { stopUniversalVoice(); }
}

function initAllVoiceBoxesOnce() {
  document.querySelectorAll('.v39-voice-box').forEach(box => {
    if (box.getAttribute('data-v39-mic')) return;
    const inp = box.querySelector('input');
    if (!inp) return;
    box.setAttribute('data-v39-mic', '1');
    const acts = document.createElement('div'); acts.className = 'v39-vb-acts';
    const clr = document.createElement('button'); clr.type = 'button'; clr.className = 'v39-vb-btn v39-vb-clear'; clr.innerHTML = SVG_V39.x(14); clr.title = 'Xóa nhanh';
    const mic = document.createElement('button'); mic.type = 'button'; mic.className = 'v39-vb-btn'; mic.innerHTML = SVG_V39.mic(15); mic.title = 'Nói để tìm nhanh';
    clr.onclick = () => { inp.value = ''; clr.classList.remove('show'); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus(); };
    mic.onclick = () => startUniversalVoice(inp, mic);
    inp.addEventListener('input', () => clr.classList.toggle('show', !!inp.value));
    acts.appendChild(clr); acts.appendChild(mic); box.appendChild(acts);
  });
}

// ============================================================================
// 5. ĐĂNG NHẬP, TỰ CẬP NHẬT DANH MỤC (CHUẨN NĐ 13) & COACHMARK KÍNH LÚP 2.5S
// ============================================================================
function saveSessionLocally(res) {
  try {
    const uSrc = (res && res.user) ? res.user : APP.user;
    if (!uSrc) return;
    const safeUser = Object.assign({}, uSrc);
    delete safeUser.pin; delete safeUser.pinRaw;
    localStorage.setItem(K_SESSION, JSON.stringify({
      sessionToken: (res && res.sessionToken) || APP.sessionToken || '',
      user: safeUser, sysConfig: (res && res.sysConfig) || APP.sysConfig,
      adminIssuers: (res && res.adminIssuers) || APP.adminIssuers,
      weeks: (res && res.weeks) || APP.weeks, classes: (res && res.classes) || APP.classes,
      rules: (res && res.rules) || APP.rules, lockedWeeks: (res && res.lockedWeeks) || APP.lockedWeeks,
      currentWeek: (res && res.currentWeek) || APP.currentWeek, currentWeekNum: (res && res.currentWeekNum) || APP.currentWeekNum,
      previousWeek: (res && res.previousWeek) || APP.previousWeek, previousWeekNum: (res && res.previousWeekNum) || APP.previousWeekNum,
      bcsPositions: (res && res.bcsPositions) || APP.bcsPositions, savedAt: Date.now()
    }));
  } catch (e) {}
}

// Tự động cập nhật danh mục: chưa đăng nhập -> công khai NĐ 13; đã đăng nhập Cán bộ -> đủ 1.045 HS & Sao đỏ
async function syncOfflineCatalogV39(silent, forcePublic) {
  if (!navigator.onLine) { if (!silent) showToast('Đang ngoại tuyến — dùng dữ liệu đã lưu trên máy!', 'warn'); return; }
  const isLoggedStaff = !forcePublic && !!(APP.sessionToken && APP.user && APP.user.role !== 'HOC_SINH');
  const action = isLoggedStaff ? 'get_offline_catalog' : 'get_public_catalog';
  if (!silent) showToast(isLoggedStaff ? 'Đang cập nhật 1.045 HS, Sao đỏ & Quy chế...' : 'Đang cập nhật Danh mục Quy chế & 25 Lớp...', 'warn');
  try {
    const qs = '?action=' + action + (!silent ? '&refresh=1' : '') + '&t=' + Date.now();
    const res = await fetch(getApiUrl() + qs, { method: 'GET', credentials: 'omit', redirect: 'follow', cache: 'no-store' });
    const data = await res.json();
    if (data && data.success) {
      data._savedAt = Date.now();
      if (isLoggedStaff && data.studentsByClass) {
        try { localStorage.setItem(K_CATALOG, JSON.stringify(data)); } catch (e) {}
        buildLocalIndexes(data);
        if (!silent) showToast('Đã cập nhật ' + V39.studentsFlat.length + ' HS & Đội Sao đỏ sẵn sàng Offline!', 'ok');
      } else if (data.rules) {
        if (!APP.rules.length) APP.rules = data.rules;
        if (data.saoDoScheduleConfig) V39.saoDoCfg = data.saoDoScheduleConfig;
        buildLocalIndexes(Object.assign({}, JSON.parse(localStorage.getItem(K_CATALOG) || '{}'), { rules: data.rules, saoDoScheduleConfig: data.saoDoScheduleConfig }));
        if (!silent) showToast('Đã cập nhật ' + data.rules.length + ' mục Quy chế mới nhất!', 'ok');
      }
    }
  } catch (e) {
    if (!silent) showToast('Không thể cập nhật dữ liệu lúc này — thử lại khi mạng ổn định.', 'err');
  }
}
window.syncOfflineCatalogV37 = syncOfflineCatalogV39;

let loginTapLock = false;
function quickStudentLogin() {
  document.getElementById('loginPinInput').value = '0000';
  doLogin();
}

function doLogin() {
  if (loginTapLock) return;
  const pinInp = document.getElementById('loginPinInput');
  const pin = pinInp ? pinInp.value.trim() : '';
  const msgEl = document.getElementById('loginMsg');
  if (msgEl) msgEl.textContent = '';
  if (!pin) { if (msgEl) msgEl.textContent = 'Vui lòng nhập Mã PIN / Mật khẩu.'; return; }
  if (pinInp) pinInp.blur();
  loginTapLock = true;

  runServer('verifyPinLogin', [pin], 'Đang xác thực tài khoản...', res => {
    loginTapLock = false;
    if (!res || !res.success) {
      if (msgEl) msgEl.textContent = (res && res.message) || 'Mã PIN không chính xác.';
      return;
    }
    applyLoginPayload(res);
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('appShell').classList.remove('hidden');
    APP.pendingBcsIdentityAfterPicker = !!res.needsIdentity;
    openThemePicker(true);
  }, () => { loginTapLock = false; });
}

function applyLoginPayload(res) {
  APP.user = res.user;
  APP.pendingLoginRes = res;
  APP.sessionToken = res.sessionToken || APP.sessionToken || '';
  APP.sysConfig = res.sysConfig || {};
  if (Array.isArray(res.adminIssuers) && res.adminIssuers.length) APP.adminIssuers = res.adminIssuers;
  APP.nowInfo = res.now || { isoDate: todayInfo().iso, dateVN: todayInfo().vn, fullStamp: todayInfo().vn + ' - ' + todayInfo().hhmm };
  APP.currentWeek = res.currentWeek || 'Tuần 16';
  APP.currentWeekNum = res.currentWeekNum || 16;
  APP.previousWeek = res.previousWeek || 'Tuần 15';
  APP.previousWeekNum = res.previousWeekNum || 15;
  APP.weeks = res.weeks || [];
  APP.classes = res.classes || [];
  APP.rules = res.rules || [];
  APP.lockedWeeks = res.lockedWeeks || {};
  APP.bcsPositions = res.bcsPositions || ['Sao đỏ 1', 'Sao đỏ 2', 'Bí thư Chi đoàn', 'Lớp trưởng'];
  APP.pendingOverwrites = res.pendingOverwrites || [];
  initAfterLogin(res);
}

function doLogout(forceSkipConfirm) {
  if (!forceSkipConfirm && V39.queue.length > 0 && !confirm('Còn ' + V39.queue.length + ' phiếu trong Hàng đợi chưa đồng bộ. Bạn vẫn muốn đăng xuất?')) return;
  if (typeof window.stopProCamera === 'function') window.stopProCamera();
  localStorage.removeItem(K_SESSION);
  APP.user = null; APP.sessionToken = ''; APP.pendingLoginRes = null; APP.studentsCache = {};
  document.getElementById('mobileStickySaveBar').classList.add('hidden');
  document.getElementById('v356SdFloatingBar').classList.add('hidden');
  document.getElementById('themePickerOverlay').classList.add('hidden');
  document.getElementById('v39SearchCoach').classList.add('hidden');
  document.getElementById('loginPinInput').value = '';
  document.getElementById('appShell').classList.add('hidden');
  document.getElementById('loginScreen').classList.remove('hidden');
  updateDockVisibility();
  openHub(0);
}

function initAfterLogin(res) {
  const u = APP.user;
  const isAdmin = u.role === 'ADMIN';
  const isStudent = u.role === 'HOC_SINH';
  const isGuard = u.role === 'BAO_VE';
  const isOnThi = u.role === 'GV_ON_THI';
  const isBcsOrSd = (u.role === 'BAN_CAN_SU' || u.role === 'SAO_DO') && u.scope && u.scope !== 'ALL';

  document.body.classList.toggle('role-hocsinh', isStudent);
  document.getElementById('topUserSub').textContent = `${u.name} • ${u.role}${u.scope && u.scope !== 'ALL' ? ' (' + u.scope + ')' : ''}`;
  document.getElementById('homeGreeting').textContent = `Xin chào, ${u.name}`;
  const metaFull = `${APP.nowInfo ? APP.nowInfo.fullStamp : ''} • ${APP.currentWeek}`;
  document.getElementById('homeDateWeekInfo').textContent = metaFull;

  document.getElementById('pwdRemindBanner').classList.toggle('hidden', !res.needsPasswordChange);
  document.querySelectorAll('.admin-only').forEach(el => el.classList.toggle('hidden', !isAdmin));
  document.querySelectorAll('.staff-only').forEach(el => el.classList.toggle('hidden', isStudent));
  document.getElementById('btnTabAdminManual').classList.toggle('hidden', !isAdmin);
  document.getElementById('btnAdminRunPa1').classList.toggle('hidden', !isAdmin);
  document.getElementById('btnAdminCleanDupLes').classList.toggle('hidden', !isAdmin);
  document.getElementById('btnSwitchBcsTop').classList.toggle('hidden', !isBcsOrSd);

  document.getElementById('v39QuickWorkspace').classList.toggle('hidden', isStudent);
  document.getElementById('tileHub1').classList.toggle('hidden', isStudent);
  document.getElementById('tileHub2').classList.toggle('hidden', isStudent || isGuard || isOnThi);
  document.getElementById('tileHub3').classList.remove('hidden');
  document.getElementById('tileHub4').classList.toggle('hidden', isStudent || isGuard);
  document.getElementById('tileHub5').classList.toggle('hidden', isGuard || isOnThi);
  document.getElementById('tileHub6').classList.toggle('hidden', isStudent);
  document.getElementById('tileHub7').classList.remove('hidden');
  document.getElementById('tileHub8').classList.remove('hidden');

  const optSd = document.getElementById('v39OptCamSd');
  if (optSd) optSd.classList.toggle('hidden', !isAdmin);
  const nav2 = document.getElementById('v39NavSecond');
  const nav2Lbl = document.getElementById('v39NavSecondLbl');
  if (nav2 && nav2Lbl) {
    nav2Lbl.textContent = isStudent ? 'Đối soát' : 'Hàng đợi';
    nav2.onclick = () => openHub(isStudent ? 5 : 10);
  }

  if (res.classStudents && u.scope) APP.studentsCache[u.scope] = res.classStudents;

  updateUrgentTopBadge();
  populateAllDropdowns();
  try { buildLocalIndexes(JSON.parse(localStorage.getItem(K_CATALOG) || 'null')); } catch (e) { buildLocalIndexes(null); }
  renderPinUI();
  updateNetworkAndBadges();
  switchV39QuickMode('CAM'); // Mặc định mở Chụp / Quét thẻ đầu tiên
  openHub(0);
  updateDockVisibility();

  if (isAdmin && APP.pendingOverwrites.length > 0) {
    showToast(`Có ${APP.pendingOverwrites.length} đề nghị đang chờ duyệt (bấm nút Duyệt trên thanh tiêu đề).`, 'warn');
  }
}

function showSearchCoachmarkOnce() {
  if (!APP.user) return;
  const coach = document.getElementById('v39SearchCoach');
  const btn = document.getElementById('v39TopSearchBtn');
  if (!coach || !btn) return;
  const isStu = APP.user.role === 'HOC_SINH';
  coach.innerHTML = isStu
    ? '<b>Tìm nhanh điểm cá nhân:</b> Chạm kính lúp để gõ/nói tên hoặc Mã HS xem điểm &amp; gửi đối soát.'
    : '<b>Tìm kiếm Vạn năng:</b> GVCN, BCS gõ hoặc nói nhanh tên HS / Lớp để xem điểm, cảnh báo &amp; đối soát.';
  coach.classList.remove('hidden');
  btn.classList.add('pulse-hint');
  setTimeout(() => {
    coach.classList.add('hidden');
    btn.classList.remove('pulse-hint');
  }, 2800);
}

function openBcsIdentityModalWithData(stuList, allowClose) {
  const u = APP.user; if (!u || !u.scope || u.scope === 'ALL') return;
  document.getElementById('bcsIdClassLbl').textContent = u.scope;
  document.getElementById('btnCloseBcsIdModal').classList.toggle('hidden', !allowClose);
  document.getElementById('bcsIdPos').innerHTML = APP.bcsPositions.map(p => `<option value="${esc(p)}">${esc(p)}</option>`).join('');
  document.getElementById('bcsIdStudent').innerHTML = `<option value="">-- Chọn Họ tên lớp ${esc(u.scope)} --</option>` +
    (stuList || []).map(s => `<option value="${esc(s.hoTen)}">${s.stt}. ${esc(s.hoTen)}</option>`).join('');
  document.getElementById('bcsIdCustomName').value = '';
  openModal('modalBcsIdentity');
}
function openBcsIdentityManual() {
  if (!APP.user || !APP.user.scope || APP.user.scope === 'ALL') return;
  fetchStudentsCached(APP.user.scope, list => openBcsIdentityModalWithData(list, true));
}
function confirmBcsIdentity() {
  const pos = document.getElementById('bcsIdPos').value;
  const finalName = document.getElementById('bcsIdCustomName').value.trim() || document.getElementById('bcsIdStudent').value.trim();
  if (!finalName) { showToast('Vui lòng chọn hoặc nhập Họ và tên.', 'warn'); return; }
  APP.user.name = `${pos} ${APP.user.scope} - ${finalName}`;
  document.getElementById('topUserSub').textContent = APP.user.name;
  document.getElementById('homeGreeting').textContent = `Xin chào, ${APP.user.name}`;
  saveSessionLocally({});
  closeModal('modalBcsIdentity');
  showToast('Đã định danh: ' + APP.user.name, 'ok');
}

function updateUrgentTopBadge() {
  const btn = document.getElementById('btnAdminUrgentTop');
  const cntEl = document.getElementById('urgentCountTop');
  if (!APP.user || APP.user.role !== 'ADMIN') { btn.classList.add('hidden'); return; }
  const cnt = (APP.pendingOverwrites || []).length;
  cntEl.textContent = cnt;
  btn.classList.toggle('hidden', cnt === 0);
}

// ============================================================================
// 6. ĐIỀU HƯỚNG 10 PHÂN HỆ, NẠP DROPDOWN & THANH ĐÁY 5 BIỂU TƯỢNG
// ============================================================================
function updateDockVisibility(hubNum) {
  const loggedIn = !!(APP.user && APP.user.name);
  const tpEl = document.getElementById('themePickerOverlay');
  const show = loggedIn && (!tpEl || tpEl.classList.contains('hidden'));
  const dock = document.getElementById('v39DockWrap');
  if (dock) dock.classList.toggle('hidden', !show);
  if (!show) return;
  const h = hubNum !== undefined ? hubNum : APP.activeHub;
  const isStu = APP.user && APP.user.role === 'HOC_SINH';
  document.getElementById('v39NavHome').classList.toggle('active', h === 0);
  document.getElementById('v39NavSecond').classList.toggle('active', h === (isStu ? 5 : 10));
  document.getElementById('v39NavRank').classList.toggle('active', h === 3);
  document.getElementById('v39NavSettings').classList.toggle('active', h === 6);
}

function openHub(num) {
  if (typeof window.stopProCamera === 'function') window.stopProCamera();
  APP.activeHub = num;
  for (let i = 0; i <= 10; i++) {
    const sec = document.getElementById('viewHub' + i);
    if (sec) sec.classList.toggle('hidden', i !== num);
  }
  updateDockVisibility(num);
  if (typeof updateMobileStickySaveBar === 'function') updateMobileStickySaveBar();
  if (typeof syncSdFloatingBar === 'function') syncSdFloatingBar();
  window.scrollTo(0, 0);

  if (num === 1) {
    const firstBtn = document.querySelector('#hub1Tabs .tab-btn[data-tab="h1Lesson"]');
    if (typeof switchHub1Tab === 'function') switchHub1Tab('h1LessonPanel', firstBtn);
  } else if (num === 2) {
    if (typeof loadLaborGloryList === 'function') loadLaborGloryList();
    if (typeof loadDvStudents === 'function') loadDvStudents();
  } else if (num === 3) {
    if (typeof loadRankingData === 'function') loadRankingData();
  } else if (num === 4) {
    if (typeof loadDailyReportData === 'function') loadDailyReportData();
  } else if (num === 5) {
    if (typeof initHub5ByRole === 'function') initHub5ByRole();
  } else if (num === 6) {
    if (typeof initHub6Admin === 'function') initHub6Admin();
  } else if (num === 7) {
    if (typeof openHub7Default === 'function') openHub7Default();
  } else if (num === 8) {
    if (typeof loadHub8DocsV32 === 'function') loadHub8DocsV32();
  } else if (num === 9) {
    if (typeof renderQuickRulesCatalog === 'function') renderQuickRulesCatalog();
  } else if (num === 10) {
    renderHub10Queue();
  }
}

function populateAllDropdowns() {
  const curW = APP.currentWeek, curWNum = APP.currentWeekNum, prevW = APP.previousWeek;
  const weekOpts = APP.weeks.map(w => `<option value="${esc(w.name)}">${esc(w.label)}</option>`).join('');
  const dutyWeekOpts = APP.weeks.filter(w => w.num >= 10).map(w => `<option value="${esc(w.name)}">${esc(w.label)}</option>`).join('');

  [
    'recWeek', 'lesWeek', 'manWeek', 'ldWeek', 'dvWeek', 'rkWeek', 'rkFromW', 'rkToW',
    'stWeek', 'stFromW', 'stToW', 'prWeek', 'prCompareW', 'prFromW', 'prToW',
    'laWeek', 'laFromW', 'laToW', 'bwWeek', 'bwFromW', 'bwToW', 'drWeek', 'drFromW', 'drToW',
    'gvWeek', 'gvFromW', 'gvToW', 'asWeek', 'asFromW', 'asToW', 'vnWeek', 'vnFromW', 'vnToW',
    'apStuWeek', 'apWeek', 'cfgRevSyncWeek', 'recalcFromW', 'recalcToW', 'sdRepWeek'
  ].forEach(id => { const el = document.getElementById(id); if (el) { el.innerHTML = weekOpts; el.value = curW; } });

  ['rkFromW', 'stFromW', 'prFromW', 'laFromW', 'bwFromW', 'drFromW', 'gvFromW', 'asFromW', 'vnFromW', 'recalcFromW'].forEach(id => {
    const el = document.getElementById(id); if (el) el.value = 'Tuần ' + Math.min(10, curWNum);
  });
  if (document.getElementById('prCompareW')) document.getElementById('prCompareW').value = prevW;
  if (document.getElementById('sdDutyWeek')) {
    document.getElementById('sdDutyWeek').innerHTML = dutyWeekOpts;
    document.getElementById('sdDutyWeek').value = 'Tuần ' + Math.max(10, curWNum);
  }

  const u = APP.user || {};
  const isScopedGvcn = u.role === 'GVCN' && u.scope && u.scope !== 'ALL';
  const isScopedBcs = (u.role === 'BAN_CAN_SU' || u.role === 'SAO_DO') && u.scope && u.scope !== 'ALL';
  const allClsOpts = APP.classes.map(c => `<option value="${esc(c.lop)}">${esc(c.lop)} — ${esc(c.gvcn)}</option>`).join('');
  const allWithAll = '<option value="ALL">Toàn trường (25 Chi đoàn)</option>' + allClsOpts;

  ['recClass', 'lesClass', 'lvClass', 'manClass', 'dvClass', 'w19AttClass', 'admStuClass', 'syImportClass', 'sdFormClass', 'bcsFormClass', 'h5bClass'].forEach(id => {
    const el = document.getElementById(id); if (!el) return;
    if (isScopedGvcn && (id === 'recClass' || id === 'lesClass' || id === 'h5bClass')) {
      el.innerHTML = APP.classes.filter(c => c.lop === u.scope).map(c => `<option value="${esc(c.lop)}">${esc(c.lop)} — ${esc(c.gvcn)}</option>`).join('');
    } else if (isScopedBcs && (id === 'sdFormClass' || id === 'bcsFormClass' || id === 'h5bClass')) {
      el.innerHTML = APP.classes.filter(c => c.lop === u.scope).map(c => `<option value="${esc(c.lop)}">${esc(c.lop)} — ${esc(c.gvcn)}</option>`).join('');
    } else {
      el.innerHTML = allClsOpts;
      if (isScopedBcs && (id === 'recClass' || id === 'lesClass')) el.value = u.scope;
    }
  });

  const rkExp = document.getElementById('rkExportClassSel');
  if (rkExp) rkExp.innerHTML = (isScopedGvcn || isScopedBcs) ? APP.classes.filter(c => c.lop === u.scope).map(c => `<option value="${esc(c.lop)}">${esc(c.lop)} — ${esc(c.gvcn)}</option>`).join('') : allClsOpts;
  const apCls = document.getElementById('apClass');
  if (apCls) apCls.innerHTML = ((isScopedGvcn || isScopedBcs) && u.role !== 'ADMIN') ? APP.classes.filter(c => c.lop === u.scope).map(c => `<option value="${esc(c.lop)}">${esc(c.lop)} — ${esc(c.gvcn)}</option>`).join('') : allClsOpts;

  ['stClass', 'bwClass', 'drClass', 'gvClass', 'asClass', 'vnClass', 'sdFilterClass', 'bcsFilterClass', 'sdRepClass'].forEach(id => {
    const el = document.getElementById(id); if (!el) return;
    el.innerHTML = allWithAll;
    if ((isScopedGvcn || isScopedBcs) && (id === 'gvClass' || id === 'drClass' || id === 'asClass')) el.value = u.scope;
  });

  const btvCls = document.getElementById('btvFormClass');
  if (btvCls) btvCls.innerHTML = '<option value="Giáo viên">Giáo viên / Cán bộ Đoàn trường</option>' + allClsOpts;

  const issSel = document.getElementById('docSignIssuerSel');
  if (issSel) {
    issSel.innerHTML = (APP.adminIssuers || []).map((ad, idx) => `<option value="${idx}">${esc(ad.name)} (${esc(ad.title)})</option>`).join('');
    const myIdx = (APP.adminIssuers || []).findIndex(a => String(u.name || '').toUpperCase().indexOf(a.name) >= 0);
    if (myIdx >= 0) issSel.value = String(myIdx);
  }

  const today = getTodayIso(), thisM = getThisMonthYM(), nowT = getNowTimeHHMM();
  ['v39QuickDate', 'v39AttDate', 'recDate', 'lesDate', 'lvDate', 'dvFromDate', 'dvToDate', 'rkDate', 'stDate', 'laDate', 'bwDate', 'drDate', 'gvDate', 'vnDate', 'sdDutyDate', 'sdAttDate', 'sdRepDate', 'docUpDate', 'h5bDate'].forEach(id => {
    const el = document.getElementById(id); if (el) el.value = today;
  });
  ['apDate', 'apStuDate'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  ['stMonth', 'laMonth', 'bwMonth', 'drMonth', 'gvMonth', 'vnMonth', 'sdExportMonth', 'sdRepMonth'].forEach(id => {
    const el = document.getElementById(id); if (el) el.value = thisM;
  });
  ['v39QuickTime', 'recTime', 'lvTime', 'sdAttTime'].forEach(id => { const el = document.getElementById(id); if (el) el.value = nowT; });
}

// ============================================================================
// 7. KHÔNG GIAN CHẤM NHANH 4 CHẾ ĐỘ (CHỤP/QUÉT -> NHẬP NHANH -> ĐIỂM DANH -> TÌM)
// ============================================================================
function switchV39QuickMode(m) {
  if (m === 'SEARCH') { openV35SearchModal(); return; }
  V39.mode = m;
  ['Cam', 'Quick', 'Att'].forEach(k => {
    const up = k.toUpperCase();
    const btn = document.getElementById('v39Mode' + k); if (btn) btn.classList.toggle('active', m === up);
    const pane = document.getElementById('v39Pane' + k); if (pane) pane.classList.toggle('hidden', m !== up);
  });
  if (m === 'ATT') { initV39AttClassDropdown(); renderV39AttList(); }
  if (m === 'CAM') renderPinUI();
}

// --- 7A. TAB 1: CHỤP / QUÉT THẺ + GHIM MẶC ĐỊNH ĐI TRỄ + Ô GÕ LỖI/THƯỞNG NHANH ---
function loadSavedPinsV39() {
  try {
    const saved = JSON.parse(localStorage.getItem(K_PIN) || 'null');
    if (Array.isArray(saved) && saved.length > 0) V39.pinnedRules = saved;
    else V39.pinnedRules = [{ code: '2001', detail: 'Đi học trễ', diem: -2 }];
  } catch (e) { V39.pinnedRules = [{ code: '2001', detail: 'Đi học trễ', diem: -2 }]; }
}
function savePinsV39() {
  try { localStorage.setItem(K_PIN, JSON.stringify(V39.pinnedRules)); } catch (e) {}
  renderPinUI();
}
function resetV39PinDefault() {
  V39.pinnedRules = [{ code: '2001', detail: 'Đi học trễ', diem: -2 }];
  savePinsV39(); renderV39PinList();
  showToast('Đã đặt mặc định ghim lỗi: Đi học trễ (-2đ).', 'ok');
}
function openV39PinPicker() { renderV39PinList(); openModal('modalV39PinPicker'); }
function toggleV39PinRule(code, detail, diem) {
  const idx = V39.pinnedRules.findIndex(x => x.code === String(code) && x.detail === detail);
  if (idx >= 0) V39.pinnedRules.splice(idx, 1);
  else V39.pinnedRules.push({ code: String(code), detail: detail, diem: Number(diem) || 0 });
  savePinsV39(); renderV39PinList();
}
function renderV39PinList() {
  const tags = document.getElementById('v39PinPickedTags');
  const box = document.getElementById('v39PinRuleList');
  if (tags) {
    tags.innerHTML = V39.pinnedRules.map((r, i) => `<span class="v39-tag ${r.diem < 0 ? 'neg' : 'pos'}" onclick="V39.pinnedRules.splice(${i},1);savePinsV39();renderV39PinList();">${esc(r.detail)} (${r.diem > 0 ? '+' : ''}${r.diem}đ) ✕</span>`).join('');
  }
  if (!box) return;
  const q = (document.getElementById('v39PinSearchInp') || {}).value || '';
  const res = q.trim() ? searchRulesSmartV39(q, 45) : { items: V39.searchableRules.slice(0, 45) };
  box.innerHTML = res.items.map(it => {
    const active = V39.pinnedRules.some(x => x.code === it.code && x.detail === it.detail);
    return `<div class="stu-item ${active ? 'selected' : ''}" onclick="toggleV39PinRule('${esc(it.code)}','${esc(it.detail).replace(/'/g, "\\'")}',${it.diem})">
      <span style="flex:1;"><b>[${esc(it.code)}]</b> ${esc(it.detail)}</span>
      <b class="${it.diem < 0 ? 'text-err' : 'text-ok'}">${it.diem > 0 ? '+' : ''}${it.diem}đ</b>
    </div>`;
  }).join('') || '<div class="text-muted text-center" style="padding:10px;">Không thấy nội dung phù hợp.</div>';
}
function renderPinUI() {
  const bar = document.getElementById('v39ActivePinBar');
  const tile = document.getElementById('v39TilePin');
  const sub = document.getElementById('v39TilePinSub');
  const has = V39.pinnedRules.length > 0;
  if (bar) {
    bar.classList.toggle('hidden', !has);
    if (has) {
      const lbl = V39.pinnedRules.map(x => `[${x.code}] ${x.detail}`).join(' + ');
      bar.innerHTML = `<div class="flex" style="min-width:0;flex:1;color:var(--primary-dark);">${SVG_V39.pin(15)}<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><b>Đang ghim:</b> ${esc(lbl)}</span></div>
        <button type="button" class="v39-clear-mini" onclick="openV39PinPicker()">Đổi lỗi</button>`;
    }
  }
  if (tile) tile.classList.toggle('pinned-on', has);
  if (sub) sub.textContent = has ? V39.pinnedRules[0].detail : 'Chưa ghim lỗi';
}

// Ô gõ lỗi/thưởng bất kỳ áp dụng nhanh ngay trong Tab Chụp/Quét thẻ
function renderV39CamOverrideChips() {
  const box = document.getElementById('v39CamOverrideChips'); if (!box) return;
  const picks = [
    { code: '2003', detail: 'Không đeo bảng tên / Thiếu bảng tên', short: 'Bảng tên (-3đ)', diem: -3 },
    { code: '2003', detail: 'Đi dép lê / Đạp quai hậu / Sai giày dép', short: 'Dép lê (-3đ)', diem: -3 },
    { code: '2006', detail: 'Không đội mũ bảo hiểm / Không cài quai', short: 'ATGT (-15đ)', diem: -15 },
    { code: '2019', detail: 'Sử dụng điện thoại trong giờ học', short: 'Dùng ĐT (-20đ)', diem: -20 },
    { code: '3001', detail: 'Nhặt của rơi trả lại người mất', short: '+ Người tốt VT', diem: 10 }
  ];
  box.innerHTML = picks.map(c =>
    `<span class="chip ${c.diem < 0 ? 'minus' : 'plus'}" onclick="setV39CamOverrideRule('${c.code}','${esc(c.detail).replace(/'/g, "\\'")}',${c.diem})">${esc(c.short)}</span>`
  ).join('');
}
function setV39CamOverrideRule(code, detail, diem) {
  V39.camOverrideRule = { code: String(code), detail: detail, diem: Number(diem) || 0 };
  const tag = document.getElementById('v39CamOverrideTag');
  if (tag) {
    tag.innerHTML = `<span class="v39-tag ${diem < 0 ? 'neg' : 'pos'}" onclick="clearV39CamOverride()">Đang chọn cho lượt quét: [${esc(code)}] ${esc(detail)} (${diem > 0 ? '+' : ''}${diem}đ) ✕</span>`;
  }
  const inp = document.getElementById('v39CamOverrideInp'); if (inp) inp.value = '';
  const drop = document.getElementById('v39CamOverrideDrop'); if (drop) drop.classList.add('hidden');
}
function clearV39CamOverride() {
  V39.camOverrideRule = null;
  const tag = document.getElementById('v39CamOverrideTag'); if (tag) tag.innerHTML = '';
}
function onV39CamOverrideInput() {
  const raw = (document.getElementById('v39CamOverrideInp') || {}).value || '';
  const drop = document.getElementById('v39CamOverrideDrop'); if (!drop) return;
  if (!raw.trim()) { drop.classList.add('hidden'); return; }
  const res = searchRulesSmartV39(raw, 25);
  drop.classList.remove('hidden');
  if (!res.items.length) { drop.innerHTML = `<div class="text-muted text-center" style="padding:9px;">Không thấy mục điểm khớp "${esc(raw)}"</div>`; return; }
  drop.innerHTML = res.items.map((r, i) =>
    `<div class="v39-drop-row" data-coi="${i}"><div><b>${esc(r.detail)}</b><div class="text-muted" style="font-size:11px;">[${esc(r.code)}] ${esc(r.nhom)}</div></div><span class="pill ${r.diem > 0 ? 'pill-green' : (r.diem < 0 ? 'pill-red' : 'pill-cyan')}">${r.diem > 0 ? '+' : ''}${r.diem}đ</span></div>`
  ).join('');
  drop.querySelectorAll('.v39-drop-row').forEach((el, i) => {
    el.onclick = () => setV39CamOverrideRule(res.items[i].code, res.items[i].detail, res.items[i].diem);
  });
}

function getActiveRulesForScanV39() {
  if (V39.camOverrideRule) {
    const r = [Object.assign({}, V39.camOverrideRule)];
    const oneShot = document.getElementById('v39CamOverrideOnce');
    if (oneShot && oneShot.checked) clearV39CamOverride();
    return r;
  }
  return V39.pinnedRules.length ? V39.pinnedRules.slice() : [{ code: '2001', detail: 'Đi học trễ', diem: -2 }];
}

function onV39CamDigits() {
  const inp = document.getElementById('v39CamDigits'), drop = document.getElementById('v39CamDigitsDrop');
  const dig = (inp.value || '').replace(/\D/g, '');
  if (dig.length < 3) { drop.classList.add('hidden'); return; }
  const hits = V39.studentsFlat.filter(s => s.maHS && s.maHS.includes(dig)).slice(0, 12);
  drop.classList.remove('hidden');
  drop.innerHTML = hits.length
    ? hits.map((s, i) => `<div class="v39-drop-row" data-ci="${i}"><div><b>${esc(s.hoTen)}</b><div class="text-muted" style="font-size:11px;">${esc(s.maHS)}${s.ngaySinh ? ' • ' + esc(s.ngaySinh) : ''}</div></div><span class="pill pill-cyan">${esc(s.lop)}</span></div>`).join('')
    : `<div class="text-muted text-center" style="padding:8px;">Không thấy mã chứa "${esc(dig)}"</div>`;
  drop.querySelectorAll('.v39-drop-row').forEach((el, i) => {
    el.onclick = () => { inp.value = ''; drop.classList.add('hidden'); handleScannedStudentV39(hits[i], 'Gõ 4 số'); };
  });
}

function handleScannedStudentV39(st, sourceTag, modeOverride) {
  if (!st) return false;
  V39.lastScannedStu = st;
  const mode = modeOverride || (document.getElementById('v39CamModeSel') || {}).value || 'PIN';
  const td = todayInfo();

  if (mode === 'SAO_DO_ATT') {
    const sdMatch = V39.saoDoRoster.find(m => String(m.maHS || '') === st.maHS || (m.lop === st.lop && normVN(m.hoTen) === normVN(st.hoTen)));
    const chucDanh = sdMatch ? (sdMatch.chucDanh || 'Sao đỏ') : 'Sao đỏ / Trực thay';
    const cutOn = toMins((V39.saoDoCfg && V39.saoDoCfg.ontimeCutoff) || '06:40');
    const cutLate = toMins((V39.saoDoCfg && V39.saoDoCfg.lateAfter) || '06:45');
    const curM = toMins(td.hhmm);
    const pts = (curM >= 0 && curM <= cutOn) ? 5 : 0;
    const tier = pts > 0 ? 'Đúng giờ (+5đ)' : (curM <= cutLate ? 'Sát giờ (0đ)' : 'Trễ trực (0đ)');
    enqueueV39Batch(
      [{ lop: st.lop, maHS: st.maHS, hoTen: st.hoTen, chucDanh: chucDanh, isCollective: false }],
      [{ code: 'SD_ATT', detail: 'Điểm danh Sao đỏ — ' + tier, diem: pts }],
      td.iso, td.hhmm, 'Quét QR', 'SAO_DO_ATTENDANCE'
    );
    showToast(`${st.hoTen} (${st.lop}) — ${tier} lúc ${td.hhmm}`, 'ok');
    if (navigator.onLine) setTimeout(() => syncV39QueueAll(true), 400);
    return true;
  }

  if (mode === 'ADD_TO_BATCH') {
    addV39Target({ lop: st.lop, maHS: st.maHS, hoTen: st.hoTen, isCollective: false });
    showToast(`Đã thêm ${st.hoTen} (${st.lop}) vào Nhập nhanh (tổng ${V39.targets.length} em)!`, 'ok');
    return true;
  }

  if (mode === 'SHEET' && !V39.camOverrideRule) {
    v39OpenCardSheetForStudent(st);
    return true;
  }

  const rulesToUse = getActiveRulesForScanV39();
  enqueueV39Batch([{ lop: st.lop, maHS: st.maHS, hoTen: st.hoTen, isCollective: false }], rulesToUse, td.iso, td.hhmm, sourceTag || 'Quét thẻ', 'DISCIPLINE');
  showToast(`Đã ghi [${rulesToUse.map(r => r.detail).join(', ')}] cho ${st.hoTen} (${st.lop})!`, 'ok');
  if (navigator.onLine) setTimeout(() => syncV39QueueAll(true), 500);
  return true;
}

function v39OpenCardSheetForStudent(st) {
  if (!st) return;
  V39.lastScannedStu = st;
  document.getElementById('v39SheetStuTitle').textContent = `${st.hoTen} • ${st.lop}`;
  document.getElementById('v39SheetStuMeta').innerHTML = `Mã VnEdu: <b>${esc(st.maHS)}</b> • Ngày sinh: <b class="text-royal">${esc(st.ngaySinh || '---')}</b> • GVCN: <b>${esc(st.gvcn || '---')}</b>`;
  const quick = [
    { code: '2001', detail: 'Đi học trễ', diem: -2 },
    { code: '2003', detail: 'Không đeo bảng tên / Thiếu bảng tên', diem: -3 },
    { code: '2003', detail: 'Không sơ vin (không bỏ áo vào quần)', diem: -3 },
    { code: '2003', detail: 'Đi dép lê / Đạp quai hậu / Sai giày dép', diem: -3 },
    { code: '2006', detail: 'Không đội mũ bảo hiểm / Không cài quai', diem: -15 },
    { code: '2019', detail: 'Sử dụng điện thoại trong giờ học', diem: -20 },
    { code: '2017', detail: 'Nói tục, chửi thề trong lớp học / sân trường', diem: -10 },
    { code: '1007', detail: 'Nghỉ học có phép buổi sáng (SP)', diem: -2 },
    { code: '1009', detail: 'Nghỉ học không phép buổi sáng (SK)', diem: -5 },
    { code: '3001', detail: 'Nhặt của rơi trả lại người mất', diem: 10 }
  ];
  document.getElementById('v39SheetQuickChips').innerHTML = quick.map(c =>
    `<span class="chip ${c.diem < 0 ? 'minus' : 'plus'}" onclick="saveOneTapCardSheet('${c.code}','${esc(c.detail).replace(/'/g, "\\'")}',${c.diem})">${esc(c.detail)} (${c.diem > 0 ? '+' : ''}${c.diem}đ)</span>`
  ).join('');
  openModal('v39CardSheetBg');
}
function saveOneTapCardSheet(code, detail, diem) {
  const st = V39.lastScannedStu; if (!st) return;
  const td = todayInfo();
  enqueueV39Batch([{ lop: st.lop, maHS: st.maHS, hoTen: st.hoTen, isCollective: false }], [{ code, detail, diem }], td.iso, td.hhmm, 'Đọc thẻ V39', 'DISCIPLINE');
  closeModal('v39CardSheetBg');
  showToast(`Đã ghi [${detail}] cho ${st.hoTen} (${st.lop})!`, 'ok');
  if (navigator.onLine) setTimeout(() => syncV39QueueAll(true), 400);
}
function addScannedStuToQuickBox() {
  const st = V39.lastScannedStu; if (!st) return;
  closeModal('v39CardSheetBg');
  addV39Target({ lop: st.lop, maHS: st.maHS, hoTen: st.hoTen, isCollective: false });
  switchV39QuickMode('QUICK');
}

// --- 7B. TAB 2: NHẬP NHANH ĐA LỚP + 1 NÚT LƯU & GỬI THÔNG MINH ---
function renderV39Targets() {
  document.getElementById('v39TgtCnt').textContent = V39.targets.length;
  document.getElementById('v39TgtTags').innerHTML = V39.targets.map((t, i) =>
    `<span class="v39-tag" onclick="removeV39Target(${i})">${esc(t.isCollective ? ('Tập thể ' + t.lop) : (t.hoTen + ' • ' + t.lop))} ✕</span>`
  ).join('');
}
function removeV39Target(i) { V39.targets.splice(i, 1); renderV39Targets(); }
function clearV39Targets() { V39.targets = []; renderV39Targets(); }
function addV39Target(obj) {
  if (!V39.targets.some(x => x.lop === obj.lop && x.maHS === obj.maHS)) {
    V39.targets.push(obj); renderV39Targets();
  }
}

function onV39TgtInput(expandMore) {
  const raw = (document.getElementById('v39TgtInp') || {}).value || '';
  const drop = document.getElementById('v39TgtDrop'); if (!drop) return;
  const q = normVN(raw);
  if (q.length < 1) { drop.classList.add('hidden'); V39.tgtLimit = 30; return; }
  if (!expandMore) V39.tgtLimit = 30;

  const hits = [];
  const qNoSp = q.replace(/\s+/g, '');
  (APP.classes || []).filter(c => normVN(c.lop).indexOf(qNoSp) >= 0 || normVN(c.gvcn).indexOf(q) >= 0).slice(0, 4).forEach(c => {
    hits.push({ lop: c.lop, maHS: 'TT-' + c.lop, hoTen: 'Tập thể Chi đoàn ' + c.lop, isCollective: true, sub: 'GVCN: ' + c.gvcn });
  });
  const sRes = searchStudentsSmartV39(raw, V39.tgtLimit);
  sRes.items.forEach(s => {
    hits.push({ lop: s.lop, maHS: s.maHS, hoTen: s.hoTen, isCollective: false, sub: 'Mã: ' + s.maHS + (s.ngaySinh ? (' • NS: ' + s.ngaySinh) : '') });
  });

  drop.classList.remove('hidden');
  if (!hits.length) { drop.innerHTML = `<div class="text-muted text-center" style="padding:10px;">Không tìm thấy "${esc(raw)}"</div>`; return; }
  const moreBtn = sRes.total > sRes.items.length
    ? `<button type="button" class="v39-drop-more" onclick="V39.tgtLimit+=30;onV39TgtInput(true)">Xem thêm (+${sRes.total - sRes.items.length} học sinh)</button>` : '';
  drop.innerHTML = hits.map((h, i) =>
    `<div class="v39-drop-row" data-ti="${i}"><div><b>${esc(h.hoTen)}</b><div class="text-muted" style="font-size:11px;">${esc(h.sub)}</div></div><span class="pill pill-cyan">${esc(h.lop)}</span></div>`
  ).join('') + moreBtn;
  drop.querySelectorAll('.v39-drop-row').forEach((el, i) => {
    el.onclick = () => {
      addV39Target(hits[i]);
      const inp = document.getElementById('v39TgtInp');
      inp.value = ''; drop.classList.add('hidden'); inp.focus();
    };
  });
}

function renderV39Rules() {
  document.getElementById('v39RuleCnt').textContent = V39.rules.length;
  document.getElementById('v39RuleTags').innerHTML = V39.rules.map((r, i) => {
    const cls = r.diem > 0 ? 'pos' : (r.diem < 0 ? 'neg' : '');
    return `<span class="v39-tag ${cls}" onclick="removeV39Rule(${i})">${esc(r.detail)} (${r.diem > 0 ? '+' : ''}${r.diem}đ) ✕</span>`;
  }).join('');
}
function removeV39Rule(i) { V39.rules.splice(i, 1); renderV39Rules(); }
function clearV39Rules() { V39.rules = []; renderV39Rules(); }
function addV39Rule(code, detail) {
  const base = V39.rulesByCode.get(String(code)) || { code: String(code), ten: detail, diem: 0 };
  const det = detail || base.ten;
  if (!V39.rules.some(x => x.code === base.code && x.detail === det)) {
    V39.rules.push({ code: base.code, detail: det, diem: base.diem });
    renderV39Rules();
  }
}

function renderQuickRuleChipsV39() {
  const box = document.getElementById('v39QuickRuleChips'); if (!box) return;
  const chipsHtml = QUICK_RULE_CHIPS_V39.map(sc => {
    if (sc.isPlus && !V39.showBonusChips) return '';
    const base = V39.rulesByCode.get(sc.code);
    const pts = base ? base.diem : (sc.isPlus ? 10 : -2);
    const tone = pts > 0 ? 'plus' : (pts < 0 ? 'minus' : '');
    return `<span class="chip ${tone}" onclick="addV39Rule('${esc(sc.code)}','${esc(sc.detail).replace(/'/g, "\\'")}')">${esc(sc.short)}</span>`;
  }).join('');
  const togBtn = `<span class="chip" onclick="V39.showBonusChips=!V39.showBonusChips;renderQuickRuleChipsV39()">${V39.showBonusChips ? 'Thu gọn điểm cộng ▴' : '+ Điểm cộng ▾'}</span>`;
  box.innerHTML = chipsHtml + togBtn;
}

function onV39RuleInput(expandMore) {
  const raw = (document.getElementById('v39RuleInp') || {}).value || '';
  const drop = document.getElementById('v39RuleDrop'); if (!drop) return;
  if (!raw.trim()) { drop.classList.add('hidden'); V39.ruleLimit = 30; return; }
  if (!expandMore) V39.ruleLimit = 30;
  const res = searchRulesSmartV39(raw, V39.ruleLimit);
  drop.classList.remove('hidden');
  if (!res.items.length) { drop.innerHTML = `<div class="text-muted text-center" style="padding:10px;">Không thấy mục điểm khớp "${esc(raw)}"</div>`; return; }
  const moreBtn = res.total > res.items.length
    ? `<button type="button" class="v39-drop-more" onclick="V39.ruleLimit+=30;onV39RuleInput(true)">Xem thêm (+${res.total - res.items.length} mục)</button>` : '';
  drop.innerHTML = res.items.map((r, i) =>
    `<div class="v39-drop-row" data-ri="${i}"><div><b>${esc(r.detail)}</b><div class="text-muted" style="font-size:11px;">[${esc(r.code)}] ${esc(r.nhom)}</div></div><span class="pill ${r.diem > 0 ? 'pill-green' : (r.diem < 0 ? 'pill-red' : 'pill-cyan')}">${r.diem > 0 ? '+' : ''}${r.diem}đ</span></div>`
  ).join('') + moreBtn;
  drop.querySelectorAll('.v39-drop-row').forEach((el, i) => {
    el.onclick = () => {
      addV39Rule(res.items[i].code, res.items[i].detail);
      const inp = document.getElementById('v39RuleInp');
      inp.value = ''; drop.classList.add('hidden'); inp.focus();
    };
  });
}

function setV39DateOffset(off) {
  const d = new Date(); d.setDate(d.getDate() + off);
  const p = n => String(n).padStart(2, '0');
  const el = document.getElementById('v39QuickDate');
  if (el) el.value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// 1 nút Lưu & Gửi thông minh (có mạng gửi ngay; mất mạng/lỗi mạng tự đưa Hàng đợi & tự đồng bộ)
function submitV39SmartSave() {
  if (V39.inFlightSave) { showToast('Đang gửi dữ liệu, vui lòng chờ 1 giây...', 'warn'); return; }
  if (!V39.targets.length) { showToast('Vui lòng chọn ít nhất 1 học sinh hoặc tập thể lớp ở Ô 1.', 'warn'); return; }
  if (!V39.rules.length) { showToast('Vui lòng chọn ít nhất 1 nội dung cộng/trừ ở Ô 2.', 'warn'); return; }

  const isoDate = (document.getElementById('v39QuickDate') || {}).value || todayInfo().iso;
  const hhmm = (document.getElementById('v39QuickTime') || {}).value || todayInfo().hhmm;
  const note = ((document.getElementById('v39QuickNote') || {}).value || '').trim();
  const targetsSnap = V39.targets.slice(), rulesSnap = V39.rules.slice();

  if (!navigator.onLine) {
    enqueueV39Batch(targetsSnap, rulesSnap, isoDate, hhmm, note, 'DISCIPLINE');
    V39.targets = []; V39.rules = []; renderV39Targets(); renderV39Rules();
    const qn = document.getElementById('v39QuickNote'); if (qn) qn.value = '';
    showToast('Đang mất mạng — đã lưu Hàng đợi, hệ thống sẽ tự gửi lên ngay khi có sóng!', 'ok');
    return;
  }

  V39.inFlightSave = true;
  const btn = document.getElementById('v39BtnSmartSave');
  if (btn) btn.disabled = true;

  const payload = {
    clientTxId: 'QB39_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    userName: APP.user.name, userRole: APP.user.role,
    week: findWeekLocal(isoDate), capturedDate: isoToVN(isoDate), capturedTime: hhmm,
    targets: targetsSnap, rules: rulesSnap, note: note
  };

  runServer('submitQuickBatchV37', [payload], 'Đang lưu & gửi dữ liệu...', res => {
    V39.inFlightSave = false; if (btn) btn.disabled = false;
    if (res && res.success) {
      showToast(res.message || 'Đã lưu & gửi thành công!', 'ok');
      if (res.writtenRows && res.writtenRows.length) showUndoBanner(res, res.message);
      V39.history.unshift({ dateVN: payload.capturedDate, timeHHMM: hhmm, targets: targetsSnap, rules: rulesSnap, syncedAt: todayInfo().hhmm });
      try { localStorage.setItem(K_HISTORY, JSON.stringify(V39.history.slice(0, 80))); } catch (e) {}
      V39.targets = []; V39.rules = []; renderV39Targets(); renderV39Rules();
      const qn = document.getElementById('v39QuickNote'); if (qn) qn.value = '';
    } else {
      showToast((res && res.message) || 'Máy chủ từ chối — kiểm tra lại thông tin.', 'err');
    }
  }, () => {
    V39.inFlightSave = false; if (btn) btn.disabled = false;
    enqueueV39Batch(targetsSnap, rulesSnap, isoDate, hhmm, note, 'DISCIPLINE');
    V39.targets = []; V39.rules = []; renderV39Targets(); renderV39Rules();
    const qn = document.getElementById('v39QuickNote'); if (qn) qn.value = '';
    showToast('Sóng yếu — đã tự lưu vào Hàng đợi và sẽ tự gửi khi ổn định!', 'warn');
  });
}

// --- 7C. TAB 3: ĐIỂM DANH LỚP NÂNG CẤP (VOICE CHỌN LỚP • 100% MÃ • MẶC ĐỊNH TẬP THỂ • GHIM HS) ---
const ATT_QUICK_CHIPS_V39 = [
  { code: '1007', detail: 'Nghỉ học có phép buổi sáng (SP)', lbl: 'CP Sáng (-2đ)', diem: -2 },
  { code: '1009', detail: 'Nghỉ học không phép buổi sáng (SK)', lbl: 'KP Sáng (-5đ)', diem: -5 },
  { code: '1006', detail: 'Trốn tiết / Bỏ tiết học', lbl: 'Trốn tiết (-5đ)', diem: -5 },
  { code: '2001', detail: 'Đi học trễ', lbl: 'Đi trễ (-2đ)', diem: -2 },
  { code: '2007', detail: 'Tập thể lớp vệ sinh bẩn / Chưa đổ rác', lbl: 'Vệ sinh bẩn (-5đ)', diem: -5 },
  { code: '1001', detail: 'Vắng có giấy xác nhận của Bệnh viện (Miễn trừ 0đ)', lbl: 'Miễn BV (0đ)', diem: 0 },
  { code: '1003', detail: 'Vắng làm nhiệm vụ trường / Đoàn / HSG (Miễn trừ 0đ)', lbl: 'Miễn Đoàn (0đ)', diem: 0 }
];

function initV39AttClassDropdown() {
  const sel = document.getElementById('v39AttCls'); if (!sel || !APP.classes.length) return;
  const prev = sel.value;
  const def = prev || ((APP.user && APP.user.scope && APP.user.scope !== 'ALL') ? APP.user.scope : APP.classes[0].lop);
  sel.innerHTML = APP.classes.map(c => `<option value="${esc(c.lop)}" ${c.lop === def ? 'selected' : ''}>${esc(c.lop)} — ${esc(c.gvcn)}</option>`).join('');
  updateV39AttGvcnBanner();
  renderV39AttRuleChips();
}

function updateV39AttGvcnBanner() {
  const cls = (document.getElementById('v39AttCls') || {}).value;
  const cObj = (APP.classes || []).find(c => c.lop === cls);
  const el = document.getElementById('v39AttGvcnLbl');
  if (el && cObj) el.innerHTML = `Lớp <b>${esc(cObj.lop)}</b> • GVCN: <b class="text-royal">${esc(cObj.gvcn)}</b>`;
}

function onV39AttClassChanged() {
  V39.attSelected.clear();
  updateV39AttGvcnBanner();
  renderV39AttList();
}

function startV39VoiceClassSelect(btn) {
  startUniversalVoice(null, btn, (spoken, isFinal) => {
    const q = normVN(spoken).replace(/\s+/g, '');
    const qFull = normVN(spoken);
    const hit = (APP.classes || []).find(c => normVN(c.lop) === q || normVN(c.gvcn).indexOf(qFull) >= 0) ||
      (APP.classes || []).find(c => normVN(c.lop).indexOf(q) >= 0);
    if (hit) {
      const sel = document.getElementById('v39AttCls');
      if (sel) { sel.value = hit.lop; onV39AttClassChanged(); }
      if (isFinal) showToast(`Đã chuyển sang ${hit.lop} — GVCN: ${hit.gvcn}`, 'ok');
    } else if (isFinal) {
      showToast(`Chưa khớp lớp "${spoken}" — hãy đọc ví dụ "10A1" hoặc tên GVCN.`, 'warn');
    }
  });
}

function renderV39AttRuleChips() {
  const box = document.getElementById('v39AttRuleChips'); if (!box) return;
  box.innerHTML = ATT_QUICK_CHIPS_V39.map(c => {
    const active = V39.attRule && V39.attRule.code === c.code && V39.attRule.detail === c.detail;
    return `<span class="chip ${active ? 'active' : ''}" onclick="pickV39AttRule('${c.code}','${esc(c.detail).replace(/'/g, "\\'")}',${c.diem})">${esc(c.lbl)}</span>`;
  }).join('');
  updateV39AttTargetBar();
}

function pickV39AttRule(code, detail, diem) {
  V39.attRule = { code: String(code), detail: detail, diem: Number(diem) || 0 };
  const inp = document.getElementById('v39AttRuleInp'); if (inp) inp.value = '';
  const drop = document.getElementById('v39AttRuleDrop'); if (drop) drop.classList.add('hidden');
  renderV39AttRuleChips();
}

function onV39AttRuleInput() {
  const raw = (document.getElementById('v39AttRuleInp') || {}).value || '';
  const drop = document.getElementById('v39AttRuleDrop'); if (!drop) return;
  if (!raw.trim()) { drop.classList.add('hidden'); return; }
  const res = searchRulesSmartV39(raw, 25);
  drop.classList.remove('hidden');
  if (!res.items.length) { drop.innerHTML = `<div class="text-muted text-center" style="padding:9px;">Không thấy mục điểm khớp "${esc(raw)}"</div>`; return; }
  drop.innerHTML = res.items.map((r, i) =>
    `<div class="v39-drop-row" data-ari="${i}"><div><b>${esc(r.detail)}</b><div class="text-muted" style="font-size:11px;">[${esc(r.code)}] ${esc(r.nhom)}</div></div><span class="pill ${r.diem > 0 ? 'pill-green' : (r.diem < 0 ? 'pill-red' : 'pill-cyan')}">${r.diem > 0 ? '+' : ''}${r.diem}đ</span></div>`
  ).join('');
  drop.querySelectorAll('.v39-drop-row').forEach((el, i) => {
    el.onclick = () => pickV39AttRule(res.items[i].code, res.items[i].detail, res.items[i].diem);
  });
}

function updateV39AttTargetBar() {
  const cls = (document.getElementById('v39AttCls') || {}).value || '';
  const bar = document.getElementById('v39AttTargetBar');
  const pinBox = document.getElementById('v39AttPinnedTags');
  const r = V39.attRule || { code: '1007', detail: 'Nghỉ có phép sáng', diem: -2 };
  const cnt = V39.attSelected.size;
  if (bar) {
    bar.innerHTML = `<span>${cnt === 0 ? `Mặc định: <b class="text-royal">Tập thể Chi đoàn ${esc(cls)}</b>` : `Đã chọn: <b class="text-ok">${cnt} học sinh</b> (${esc(cls)})`} • <b>[${esc(r.code)}] ${esc(r.detail)} (${r.diem > 0 ? '+' : ''}${r.diem}đ)</b></span>` +
      (cnt > 0 ? '<button type="button" class="v39-clear-mini" onclick="V39.attSelected.clear();renderV39AttList()">Về Tập thể lớp</button>' : '');
  }
  if (pinBox) {
    if (cnt === 0) { pinBox.innerHTML = ''; return; }
    const picked = V39.studentsFlat.filter(s => s.lop === cls && V39.attSelected.has(s.maHS));
    pinBox.innerHTML = picked.map(s => `<span class="v39-tag" onclick="toggleV39Att('${esc(s.maHS)}')">${esc(s.hoTen)} ✕</span>`).join('');
  }
}

function renderV39AttList() {
  const cls = (document.getElementById('v39AttCls') || {}).value;
  const q = normVN((document.getElementById('v39AttFilter') || {}).value || '');
  const box = document.getElementById('v39AttList'); if (!box || !cls) return;
  updateV39AttTargetBar();
  const list = V39.studentsFlat.filter(s => s.lop === cls && (!q || s.nName.indexOf(q) >= 0 || s.maHS.indexOf(q) >= 0));
  if (!list.length) {
    box.innerHTML = `<div class="text-muted text-center" style="padding:12px;">Chưa có DS lớp ${esc(cls)} — bấm <b>Cập nhật DS</b> khi có mạng.</div>`;
    return;
  }
  box.innerHTML = list.map((s, idx) => {
    const ck = V39.attSelected.has(s.maHS);
    return `<label class="stu-item ${ck ? 'selected' : ''}"><input type="checkbox" ${ck ? 'checked' : ''} onchange="toggleV39Att('${esc(s.maHS)}')"><span style="flex:1;">${idx + 1}. ${esc(s.hoTen)}</span><span class="text-muted" style="font-size:11px;">${esc(s.maHS)}</span></label>`;
  }).join('');
}

function toggleV39Att(ma) {
  if (V39.attSelected.has(ma)) V39.attSelected.delete(ma); else V39.attSelected.add(ma);
  renderV39AttList();
}

function submitV39ClassAttSmart() {
  if (V39.inFlightSave) return;
  const cls = (document.getElementById('v39AttCls') || {}).value;
  if (!cls) return;
  const picked = V39.studentsFlat.filter(s => s.lop === cls && V39.attSelected.has(s.maHS));
  const targets = picked.length > 0
    ? picked.map(s => ({ lop: s.lop, maHS: s.maHS, hoTen: s.hoTen, isCollective: false }))
    : [{ lop: cls, maHS: 'TT-' + cls, hoTen: 'Tập thể Chi đoàn ' + cls, isCollective: true }];
  const rule = V39.attRule || { code: '1007', detail: 'Nghỉ học có phép buổi sáng (SP)', diem: -2 };
  const iso = (document.getElementById('v39AttDate') || {}).value || todayInfo().iso;
  const hhmm = todayInfo().hhmm;

  V39.attSelected.clear(); renderV39AttList();

  if (!navigator.onLine) {
    enqueueV39Batch(targets, [rule], iso, hhmm, '', 'DISCIPLINE');
    showToast(`Đang mất mạng — đã lưu ${targets.length === 1 && targets[0].isCollective ? ('Tập thể ' + cls) : (targets.length + ' HS lớp ' + cls)} vào Hàng đợi!`, 'ok');
    return;
  }

  V39.inFlightSave = true;
  const btn = document.getElementById('v39BtnAttSmartSave'); if (btn) btn.disabled = true;
  runServer('submitQuickBatchV37', [{
    clientTxId: 'ATT39_' + Date.now(), userName: APP.user.name, userRole: APP.user.role,
    week: findWeekLocal(iso), capturedDate: isoToVN(iso), capturedTime: hhmm,
    modeTab: /^100[1-9]$/.test(rule.code) ? '2_DIEM_DANH' : '3_CAP_NHAT_DOT_XUAT',
    targets: targets, rules: [rule]
  }], 'Đang lưu & gửi...', res => {
    V39.inFlightSave = false; if (btn) btn.disabled = false;
    if (res && res.success) {
      showToast(res.message, 'ok');
      if (res.writtenRows && res.writtenRows.length) showUndoBanner(res, res.message);
      V39.history.unshift({ dateVN: isoToVN(iso), timeHHMM: hhmm, targets: targets, rules: [rule], syncedAt: todayInfo().hhmm });
      try { localStorage.setItem(K_HISTORY, JSON.stringify(V39.history.slice(0, 80))); } catch (e) {}
    } else showToast((res && res.message) || 'Lỗi lưu điểm danh.', 'err');
  }, () => {
    V39.inFlightSave = false; if (btn) btn.disabled = false;
    enqueueV39Batch(targets, [rule], iso, hhmm, '', 'DISCIPLINE');
    showToast('Sóng yếu — đã tự lưu Hàng đợi và sẽ tự gửi khi ổn định!', 'warn');
  });
}

// ============================================================================
// 8. HÀNG ĐỢI OFFLINE, TỰ ĐỘNG ĐỒNG BỘ NGẦM & DỌN LỊCH SỬ KHÔNG HỒI SINH
// ============================================================================
function loadQueueAndHistory() {
  try { V39.queue = JSON.parse(localStorage.getItem(K_QUEUE) || '[]'); } catch (e) { V39.queue = []; }
  try { V39.history = JSON.parse(localStorage.getItem(K_HISTORY) || '[]'); } catch (e) { V39.history = []; }
  const td = todayInfo().vn;
  if (localStorage.getItem(K_LASTDAY) && localStorage.getItem(K_LASTDAY) !== td) {
    V39.history = []; localStorage.setItem(K_HISTORY, '[]');
  }
  localStorage.setItem(K_LASTDAY, td);
}

function saveQueue() {
  try { localStorage.setItem(K_QUEUE, JSON.stringify(V39.queue)); } catch (e) {}
  updateNetworkAndBadges();
  renderHub10Queue();
}

function enqueueV39Batch(targets, rules, isoDate, hhmm, note, kind) {
  const item = {
    id: 'Q39_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    kind: kind || 'DISCIPLINE',
    dateVN: isoToVN(isoDate || todayInfo().iso),
    timeHHMM: hhmm || todayInfo().hhmm,
    week: findWeekLocal(isoDate || todayInfo().iso),
    targets: targets.map(t => ({ lop: t.lop, maHS: t.maHS, hoTen: t.hoTen, chucDanh: t.chucDanh || '', isCollective: !!t.isCollective })),
    rules: rules.map(r => ({ code: r.code, detail: r.detail, diem: r.diem })),
    note: (note || '').trim(),
    userName: (APP.user && APP.user.name) || 'Cán bộ Đoàn',
    lastError: ''
  };
  V39.queue.unshift(item);
  saveQueue();
  return item;
}

function updateNetworkAndBadges() {
  const on = navigator.onLine;
  const p = document.getElementById('v39NetPill');
  if (p) { p.className = 'v39-net-pill' + (on ? '' : ' off'); p.textContent = on ? '● Trực tuyến' : '● Ngoại tuyến (Tự lưu)'; }
  const n = V39.queue.length;
  const h = document.getElementById('v39HdrQueueCnt'); if (h) h.textContent = n;
  const b = document.getElementById('v39DockQueueBadge');
  const isStu = APP.user && APP.user.role === 'HOC_SINH';
  if (b) { b.textContent = n; b.classList.toggle('hidden', isStu || n === 0); }
}

function renderHub10Queue() {
  const qWrap = document.getElementById('v39QueueListWrap'); if (!qWrap) return;
  const sum = document.getElementById('v39QueueSummary'); if (sum) sum.textContent = V39.queue.length + ' phiếu chờ đồng bộ';
  const hCnt = document.getElementById('v39HistCnt'); if (hCnt) hCnt.textContent = V39.history.length;
  const btn = document.getElementById('v39BtnSyncAll'); if (btn) btn.disabled = V39.isSyncing || V39.queue.length === 0;

  qWrap.innerHTML = !V39.queue.length
    ? '<div class="info-box text-center" style="padding:16px;"><b>Hàng đợi đang trống</b> — Mọi phiếu điểm đã được đồng bộ sạch sẽ lên hệ thống.</div>'
    : V39.queue.map((q, i) => `
        <div class="card" style="padding:10px;margin-bottom:8px;border-left:4px solid var(--warn);">
          <div class="flex-between">
            <b>${i + 1}. ${esc(q.targets.map(t => t.hoTen + ' (' + t.lop + ')').join(', '))}</b>
            <button type="button" class="icon-btn icon-btn-del" onclick="removeV39QueueItem('${esc(q.id)}')">${ICON_DEL_SVG}</button>
          </div>
          <div class="text-muted" style="font-size:11.5px;">${esc(q.dateVN)} lúc ${esc(q.timeHHMM)} • ${esc(q.week)}</div>
          <div class="v39-tags mt-1">${q.rules.map(r => `<span class="v39-tag ${r.diem > 0 ? 'pos' : (r.diem < 0 ? 'neg' : '')}">${esc(r.detail)} (${r.diem > 0 ? '+' : ''}${r.diem}đ)</span>`).join('')}</div>
          ${q.lastError ? `<div class="text-err" style="font-size:11.5px;">${esc(q.lastError)}</div>` : ''}
        </div>`).join('');

  const hWrap = document.getElementById('v39HistListWrap');
  if (hWrap) {
    hWrap.innerHTML = !V39.history.length
      ? '<div class="text-muted text-center" style="padding:10px;">Chưa có lượt nào gửi hôm nay.</div>'
      : V39.history.slice(0, 40).map((h, i) => {
          const tgts = h.targets || [], rls = h.rules || [];
          const cls = tgts[0] ? tgts[0].lop : '';
          const firstR = rls[0] || { detail: '', diem: 0 };
          const pillTone = (Number(firstR.diem) || 0) < 0 ? 'pill-red' : ((Number(firstR.diem) || 0) > 0 ? 'pill-green' : 'pill-cyan');
          return `<div class="v39-hist-card">
            <div class="v39-hist-sq">${SVG_V39.check(17)}</div>
            <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;">
              <div style="font-weight:800;font-size:13px;">${i + 1}. ${esc(tgts.map(t => t.hoTen).join(', '))} ${cls ? `<span class="pill pill-cyan" style="font-size:10.5px;padding:1px 7px;">${esc(cls)}</span>` : ''}</div>
              <div class="text-muted" style="font-size:11.5px;">${esc(h.dateVN || '')} (${esc(h.timeHHMM || '')})</div>
              ${firstR.detail ? `<div><span class="pill ${pillTone}" style="font-size:11px;white-space:normal;">${esc(firstR.detail)}</span></div>` : ''}
            </div>
          </div>`;
        }).join('');
  }
}

function removeV39QueueItem(id) { V39.queue = V39.queue.filter(x => x.id !== id); saveQueue(); }
function clearV39QueueConfirm() {
  if (!V39.queue.length) return;
  openFinalConfirm('Xóa hàng đợi Offline', `<div class="warn-box">Xóa toàn bộ ${V39.queue.length} phiếu chưa đồng bộ?</div>`, () => { V39.queue = []; saveQueue(); });
}

// Dọn lịch sử đồng bộ hôm nay sạch cả RAM lẫn localStorage (không bao giờ hồi sinh)
function clearV39HistorySmart() {
  const btn = document.getElementById('btnV39ClearHist');
  const now = Date.now();
  if (now < V39.clearHistConfirmUntil) {
    V39.clearHistConfirmUntil = 0;
    V39.history = [];
    try { localStorage.setItem(K_HISTORY, '[]'); } catch (e) {}
    if (btn) { btn.className = 'btn btn-outline btn-sm'; btn.textContent = 'Dọn lịch sử'; }
    renderHub10Queue();
    showToast('Đã dọn gọn lịch sử hôm nay (dữ liệu trên Google Sheets vẫn nguyên vẹn).', 'ok');
  } else {
    V39.clearHistConfirmUntil = now + 3500;
    if (btn) { btn.className = 'btn btn-err btn-sm'; btn.textContent = 'Bấm lại để dọn'; }
    setTimeout(() => {
      if (Date.now() >= V39.clearHistConfirmUntil && btn) {
        btn.className = 'btn btn-outline btn-sm'; btn.textContent = 'Dọn lịch sử';
      }
    }, 3600);
  }
}

async function syncV39QueueAll(silent) {
  if (V39.isSyncing || !V39.queue.length || !APP.sessionToken) return;
  if (!navigator.onLine) { if (!silent) showToast('Đang mất mạng — sẽ tự đồng bộ khi có sóng!', 'warn'); return; }
  V39.isSyncing = true;
  const prog = document.getElementById('v39SyncProgBox');
  if (prog) { prog.classList.remove('hidden'); prog.textContent = `Đang đồng bộ ${V39.queue.length} phiếu lên Google Sheets...`; }

  const remaining = [], okItems = [];
  for (let i = 0; i < V39.queue.length; i++) {
    const it = V39.queue[i];
    if (prog) prog.textContent = `Đang đồng bộ phiếu ${i + 1}/${V39.queue.length}...`;
    try {
      const bodyObj = (it.kind === 'SAO_DO_ATTENDANCE')
        ? {
            actionType: 'SAO_DO_ATTENDANCE', token: APP.sessionToken, clientTxId: it.id,
            userName: it.userName || (APP.user && APP.user.name) || 'Admin',
            entries: (it.targets || []).map(t => ({
              date: it.dateVN, timeHHMM: it.timeHHMM, lop: t.lop, maHS: t.maHS,
              hoTen: t.hoTen, chucDanh: t.chucDanh || 'Sao đỏ', status: 'CO_MAT', note: 'Quét QR V39'
            }))
          }
        : {
            actionType: 'QUICK_BATCH_V37', token: APP.sessionToken, clientTxId: it.id,
            userName: it.userName || (APP.user && APP.user.name), week: it.week,
            capturedDate: it.dateVN, capturedTime: it.timeHHMM,
            targets: it.targets, rules: it.rules, note: it.note || ''
          };
      const res = await fetch(getApiUrl(), {
        method: 'POST', credentials: 'omit', redirect: 'follow', cache: 'no-store',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(bodyObj)
      });
      const d = await res.json();
      if (d && (d.success || d.duplicateIgnored)) {
        okItems.push(Object.assign({}, it, { syncedAt: todayInfo().hhmm }));
      } else {
        it.lastError = (d && d.message) || 'Máy chủ từ chối';
        remaining.push(it);
      }
    } catch (e) { it.lastError = 'Lỗi mạng khi đồng bộ'; remaining.push(it); }
  }

  V39.queue = remaining;
  V39.history = okItems.concat(V39.history).slice(0, 80);
  try { localStorage.setItem(K_HISTORY, JSON.stringify(V39.history)); } catch (e) {}
  V39.isSyncing = false;
  if (prog) prog.classList.add('hidden');
  saveQueue();
  if (okItems.length) showToast(`Đã tự động đồng bộ ${okItems.length} phiếu lên hệ thống!`, 'ok');
  else if (!silent && remaining.length) showToast(`Còn ${remaining.length} phiếu chưa đồng bộ được.`, 'warn');
}

// ============================================================================
// 9. TÌM KIẾM VẠN NĂNG, SỬA/CHUYỂN LỖI, CÀI ĐẶT & BANNER THU HỒI 5 PHÚT
// ============================================================================
const SPOT = { targetType: 'STUDENT', studentObj: null, className: '', periodType: 'WEEK' };

function openV35SearchModal() {
  openModal('modalV35Search');
  const inp = document.getElementById('v35SpotInput');
  if (inp) { inp.focus(); onV35SpotInput(); }
}

function onV35SpotInput(expandMore) {
  const raw = (document.getElementById('v35SpotInput') || {}).value || '';
  const box = document.getElementById('v35SpotResults'); if (!box) return;
  const q = normVN(raw);
  if (!expandMore) V39.spotLimit = 30;
  if (!q) {
    box.innerHTML = '<div class="info-box">Gõ hoặc bấm Micro đọc: <b>tên học sinh</b> (vd: <i>vy 10</i>, <i>hoài duy</i>), <b>4 số cuối Mã HS</b>, <b>tên lớp</b> (<i>10A1</i>), <b>cảnh báo</b>, <b>giao thông</b>, <b>cộng</b> hoặc <b>tất cả</b>.</div>';
    return;
  }

  const isStuRole = APP.user && APP.user.role === 'HOC_SINH';
  const parts = [];

  if (!isStuRole && (q.indexOf('canh bao') >= 0 || q.indexOf('phoi hop') >= 0 || q.indexOf('tru nhieu') >= 0 || q === 'gvcn')) {
    parts.push(`<div class="stu-item" onclick="closeModal('modalV35Search');openAlertsSpotlightV34('')"><span style="flex:1;"><b>Học sinh cần phối hợp toàn trường (25 Chi đoàn)</b></span><span class="pill pill-red">Cảnh báo</span></div>`);
    parts.push(`<div class="stu-item" onclick="closeModal('modalV35Search');openNativeHub4V34('','ALERT')"><span style="flex:1;"><b>Mở Tab Cảnh báo GVCN gốc (Phân hệ 4)</b></span><span class="pill pill-cyan">Mẫu gốc</span></div>`);
  }

  const qNoSp = q.replace(/\s+/g, '');
  if (!isStuRole) {
    (APP.classes || []).filter(c => normVN(c.lop).indexOf(qNoSp) >= 0 || normVN(c.gvcn).indexOf(q) >= 0).slice(0, 3).forEach(c => {
      parts.push(`<div class="stu-item" onclick="closeModal('modalV35Search');openNativeHub3ClassV34('${esc(c.lop)}')"><span style="flex:1;"><b>Chi tiết &amp; Xuất Báo cáo Chi đoàn ${esc(c.lop)}</b><div class="text-muted">GVCN: ${esc(c.gvcn)}</div></span><span class="pill pill-cyan">BXH gốc</span></div>`);
      parts.push(`<div class="stu-item" onclick="closeModal('modalV35Search');openNativeHub4V34('${esc(c.lop)}','DAILY')"><span style="flex:1;"><b>Báo cáo Ngày lớp ${esc(c.lop)}</b></span><span class="pill pill-green">BC Ngày</span></div>`);
      parts.push(`<div class="stu-item" onclick="closeModal('modalV35Search');openAlertsSpotlightV34('${esc(c.lop)}')"><span style="flex:1;"><b>Học sinh cần phối hợp (${esc(c.lop)})</b></span><span class="pill pill-red">Cảnh báo</span></div>`);
    });
  }

  const sRes = searchStudentsSmartV39(raw, V39.spotLimit);
  sRes.items.forEach((s, i) => {
    parts.push(`<div class="stu-item" data-si="${i}"><span style="flex:1;"><b>${esc(s.hoTen)}</b> <span class="pill pill-cyan">${esc(s.lop)}</span><div class="text-muted">Mã: ${esc(s.maHS)}${s.ngaySinh ? ' • NS: ' + esc(s.ngaySinh) : ''}</div></span><b class="text-royal">Hồ sơ →</b></div>`);
  });
  if (sRes.total > sRes.items.length) {
    parts.push(`<button type="button" class="v39-drop-more" onclick="V39.spotLimit+=30;onV35SpotInput(true)">Xem thêm (+${sRes.total - sRes.items.length} học sinh)</button>`);
  }

  const rRes = searchRulesSmartV39(raw, 10);
  rRes.items.forEach(r => {
    parts.push(`<div class="stu-item"><span style="flex:1;"><b>[${esc(r.code)}]</b> ${esc(r.detail)}</span><b class="${r.diem < 0 ? 'text-err' : 'text-ok'}">${r.diem > 0 ? '+' : ''}${r.diem}đ</b></div>`);
  });

  box.innerHTML = parts.length ? parts.join('') : `<div class="info-box text-center">Không thấy dữ liệu khớp "${esc(raw)}".</div>`;
  box.querySelectorAll('.stu-item[data-si]').forEach(el => {
    el.onclick = () => { closeModal('modalV35Search'); openStudentSpotlightV34(sRes.items[Number(el.getAttribute('data-si'))]); };
  });
}

function openNativeHub3ClassV34(cls) { openHub(3); setTimeout(() => { const sel = document.getElementById('rkExportClassSel'); if (sel) sel.value = cls; if (typeof openClassDrilldown === 'function') openClassDrilldown(cls); }, 120); }
function openNativeHub4V34(cls, kind) {
  closeModal('modalSpotlightV34'); openHub(4);
  setTimeout(() => {
    const btn = document.querySelector(kind === 'ALERT' ? '#viewHub4 .tab-btn:nth-child(2)' : '#viewHub4 .tab-btn:nth-child(1)');
    if (typeof switchHub4Tab === 'function') switchHub4Tab(kind === 'ALERT' ? 'h4Gvcn' : 'h4Daily', btn);
    if (cls) {
      const sel = document.getElementById(kind === 'ALERT' ? 'gvClass' : 'drClass');
      if (sel) sel.value = cls;
      if (kind === 'ALERT' && typeof loadGvcnWarningsData === 'function') loadGvcnWarningsData();
      else if (typeof loadDailyReportData === 'function') loadDailyReportData();
    }
  }, 120);
}

function openStudentSpotlightV34(stObj) {
  SPOT.targetType = 'STUDENT'; SPOT.studentObj = stObj; SPOT.className = stObj.lop || ''; SPOT.periodType = 'WEEK';
  document.getElementById('spotModalTitle').textContent = 'Hồ sơ Thi đua: ' + stObj.hoTen + ' (' + stObj.lop + ')';
  const b = document.getElementById('btnSpotGoNativeV34'); b.textContent = 'Báo cáo gốc ' + stObj.lop; b.classList.toggle('hidden', APP.user && APP.user.role === 'HOC_SINH');
  openModal('modalSpotlightV34'); renderSpotSubFilter(); fetchSpotData();
}
function openAlertsSpotlightV34(cls) {
  SPOT.targetType = 'ALERTS'; SPOT.className = cls || ''; SPOT.periodType = 'WEEK';
  document.getElementById('spotModalTitle').textContent = cls ? ('HS cần phối hợp — Lớp ' + cls) : 'HS cần phối hợp toàn trường';
  const b = document.getElementById('btnSpotGoNativeV34'); b.textContent = 'Tab Cảnh báo GVCN gốc'; b.classList.remove('hidden');
  openModal('modalSpotlightV34'); renderSpotSubFilter(); fetchSpotData();
}
function triggerSpotNativeJumpV34() { openNativeHub4V34(SPOT.className, SPOT.targetType === 'ALERTS' ? 'ALERT' : 'DAILY'); }
function switchSpotlightPeriodV34(p) { SPOT.periodType = p; renderSpotSubFilter(); fetchSpotData(); }

function renderSpotSubFilter() {
  document.querySelectorAll('#spotPeriodTabs button').forEach(b => { b.className = b.getAttribute('data-p') === SPOT.periodType ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm'; });
  const row = document.getElementById('spotSubFilterRow');
  if (SPOT.periodType === 'DAY') row.innerHTML = `<input type="date" id="spotDateVal" class="inp" value="${getTodayIso()}" style="flex:1;" onchange="fetchSpotData()">`;
  else if (SPOT.periodType === 'WEEK') {
    row.innerHTML = `<select id="spotWeekVal" class="inp" style="flex:1;" onchange="fetchSpotData()">` +
      Array.from({ length: 35 }, (_, i) => `<option value="Tuần ${i + 1}" ${('Tuần ' + (i + 1)) === APP.currentWeek ? 'selected' : ''}>Tuần ${i + 1}</option>`).join('') + `</select>`;
  } else if (SPOT.periodType === 'MONTH') row.innerHTML = `<input type="month" id="spotMonthVal" class="inp" value="${getThisMonthYM()}" style="flex:1;" onchange="fetchSpotData()">`;
  else row.innerHTML = '';
}

function fetchSpotData() {
  const body = document.getElementById('spotModalBody');
  body.innerHTML = '<div class="text-muted text-center" style="padding:16px;">Đang tổng hợp dữ liệu...</div>';
  const payload = { targetType: SPOT.targetType, periodType: SPOT.periodType, userRole: APP.user ? APP.user.role : 'HOC_SINH' };
  if (SPOT.periodType === 'DAY') payload.date = (document.getElementById('spotDateVal') || {}).value || '';
  if (SPOT.periodType === 'WEEK') payload.week = (document.getElementById('spotWeekVal') || {}).value || APP.currentWeek;
  if (SPOT.periodType === 'MONTH') payload.month = (document.getElementById('spotMonthVal') || {}).value || '';
  if (SPOT.targetType === 'STUDENT' && SPOT.studentObj) {
    payload.maHS = SPOT.studentObj.maHS; payload.hoTen = SPOT.studentObj.hoTen; payload.className = SPOT.studentObj.lop; payload.ngaySinh = SPOT.studentObj.ngaySinh || '';
  } else payload.className = SPOT.className || '';

  runServer('quickSpotlightLookupV34', [payload], false, res => {
    if (!res || !res.success) { body.innerHTML = `<div class="text-err text-center">${esc((res && res.message) || 'Lỗi tải dữ liệu.')}</div>`; return; }
    if (res.targetType === 'ALERTS') {
      const list = res.alerts || [];
      body.innerHTML = `<div class="info-box mb-2">${res.className ? ('Lớp <b>' + esc(res.className) + '</b> (GVCN: ' + esc(res.gvcn) + ')') : 'Toàn trường 25 Chi đoàn'} • ${esc(res.periodLabel)} — <b class="text-err">${list.length} học sinh</b> cần phối hợp.</div>` +
        (!list.length ? '<div class="info-box text-center text-ok">Không có học sinh vượt ngưỡng cảnh báo.</div>' :
        `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Học sinh</th><th>Mức cảnh báo &amp; Lý do</th><th>Điểm trừ</th></tr></thead><tbody>` +
        list.map(st => `<tr style="cursor:pointer;" onclick="openStudentSpotlightV34({maHS:'${esc(st.maHS)}',hoTen:'${esc(st.hoTen).replace(/'/g, "\\'")}',lop:'${esc(st.lop)}'})">
          <td><b>${esc(st.hoTen)}</b> <span class="pill pill-cyan">${esc(st.lop)}</span><div class="text-muted" style="font-size:11px;">GVCN: ${esc(st.gvcn)}</div></td>
          <td><span class="pill ${st.level >= 2 ? 'pill-red' : 'pill-amber'}">${esc(st.levelLabel)}</span><div style="font-size:11.5px;margin-top:3px;">${esc((st.tags || []).join(' • '))}</div></td>
          <td class="text-err"><b>${st.minusPts}đ</b><div class="text-muted" style="font-size:11px;">${st.minusCnt} lượt</div></td></tr>`).join('') + `</tbody></table></div>`);
    } else {
      const s = res.summary || {}, st = res.student || {}, rows = res.rows || [];
      const isStu = APP.user && APP.user.role === 'HOC_SINH';
      body.innerHTML = `<div class="text-muted mb-1">Mã VnEdu: <b>${esc(st.maHS || '---')}</b> • GVCN: <b>${esc(st.gvcn || '---')}</b></div>` +
        `<div class="stat-grid"><div class="stat-card sc-plus"><div class="stat-val">+${s.plusPts || 0}</div><div class="stat-lbl">Điểm cộng</div></div>` +
        `<div class="stat-card sc-minus"><div class="stat-val">${s.minusPts || 0}</div><div class="stat-lbl">Điểm trừ</div></div>` +
        `<div class="stat-card"><div class="stat-val">${s.cpCnt || 0}/${s.kpCnt || 0}</div><div class="stat-lbl">CP / KP</div></div>` +
        `<div class="stat-card"><div class="stat-val">${s.lateCnt || 0}</div><div class="stat-lbl">Đi trễ</div></div></div>` +
        (!rows.length ? `<div class="info-box text-center">Không có lượt ghi nhận nào trong ${esc(res.periodLabel)}.</div>` :
        `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ngày</th><th>Nội dung</th><th>Điểm</th>${isStu ? '' : '<th>Sửa</th>'}</tr></thead><tbody>` +
        rows.map(r => `<tr><td style="font-size:12px;"><b>${esc(r.dateVN)}</b><div class="text-muted">${esc(r.weekStr)}</div></td><td>[${esc(r.maLoi)}] ${esc(r.noiDung)}<div class="text-muted" style="font-size:11px;">${esc(r.nguoiGhi)}</div></td><td class="${r.diem < 0 ? 'text-err' : 'text-ok'}"><b>${r.diem > 0 ? '+' : ''}${r.diem}đ</b></td>${isStu ? '' : `<td><button type="button" class="icon-btn icon-btn-edit" onclick="openEditScoreModalV34(${r.rowIdx},this.closest('tr'))">${ICON_EDIT_SVG}</button></td>`}</tr>`).join('') + `</tbody></table></div>`);
    }
  });
}

// Hộp thoại Sửa / Chuyển lỗi / Đổi ngày / Nhiều HS nâng cao (Phương án 1)
const ED = { rowIdx: 0, students: [], ruleCode: '' };
function setEditScoreQuickDateV34(off) {
  const d = new Date(); d.setDate(d.getDate() + off);
  const p = n => String(n).padStart(2, '0');
  document.getElementById('edScoreDateInp').value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function openEditScoreModalV34(rowIdx, trEl) {
  if (APP.user && APP.user.role === 'HOC_SINH') { showToast('Học sinh vui lòng dùng mục 5 (Đối soát & Phản hồi).', 'warn'); return; }
  ED.rowIdx = Number(rowIdx) || 0; ED.students = []; ED.ruleCode = '';
  const isAdmin = APP.user && APP.user.role === 'ADMIN';
  const txt = trEl ? (trEl.innerText || String(trEl)).replace(/\s+/g, ' ').trim() : ('Dòng #' + ED.rowIdx);
  document.getElementById('edScoreOrigBox').innerHTML = '<b>Bản ghi gốc:</b> ' + esc(txt.slice(0, 160)) +
    (isAdmin ? '' : '<div class="text-warn mt-1" style="font-size:11.5px;">Sau 5 phút thu hồi, đề nghị Sửa/Xóa sẽ được gửi lên mục <b>Duyệt</b> của Admin.</div>');
  const dm = txt.match(/\b\d{1,2}\/\d{1,2}\/\d{4}\b/);
  document.getElementById('edScoreDateInp').value = dm ? vnToIsoSafe(dm[0]) : getTodayIso();
  ['edStuSearchInp', 'edRuleSearchInp', 'edRuleDetailInp'].forEach(id => { document.getElementById(id).value = ''; });
  document.getElementById('edStuPickBox').classList.add('hidden');
  document.getElementById('edRulePickBox').classList.add('hidden');
  document.getElementById('edScoreReasonInp').value = 'Cập nhật lại thông tin / chuyển mã lỗi đúng';
  document.getElementById('btnEdModalDel').textContent = isAdmin ? 'Xóa lỗi này' : 'Gửi Admin duyệt xóa';
  document.getElementById('btnEdModalSave').textContent = isAdmin ? 'Lưu thay đổi' : 'Gửi Admin duyệt sửa';
  renderEdStuChips();
  openModal('modalEditScoreV34');
}
function openEditScoreModal(rowIdx, infoStr, pts, detail) { openEditScoreModalV34(rowIdx, infoStr + ' — ' + detail + ' (' + pts + 'đ)'); }
function renderEdStuChips() {
  document.getElementById('edSelectedStuChips').innerHTML = !ED.students.length
    ? '<span class="text-muted" style="font-size:12px;">Giữ nguyên đối tượng gốc</span>'
    : ED.students.map((s, i) => `<span class="v39-tag" onclick="ED.students.splice(${i},1);renderEdStuChips();">${esc(s.hoTen)} (${esc(s.lop)}) ✕</span>`).join('');
}
function renderEditStuPickerV34() {
  const q = document.getElementById('edStuSearchInp').value, box = document.getElementById('edStuPickBox');
  if (!q.trim()) { box.classList.add('hidden'); return; }
  const res = searchStudentsSmartV39(q, 20);
  box.classList.remove('hidden');
  box.innerHTML = !res.items.length ? '<div class="text-muted text-center" style="padding:8px;">Không tìm thấy học sinh.</div>' :
    res.items.map((s, i) => `<div class="stu-item" data-ei="${i}"><span style="flex:1;"><b>${esc(s.hoTen)}</b> (${esc(s.lop)} • ${esc(s.maHS)})</span><span class="text-royal">+ Chọn</span></div>`).join('');
  box.querySelectorAll('.stu-item').forEach((el, i) => {
    el.onclick = () => {
      const st = res.items[i];
      if (!ED.students.some(x => x.maHS === st.maHS && x.lop === st.lop)) ED.students.push({ maHS: st.maHS, hoTen: st.hoTen, lop: st.lop });
      renderEdStuChips();
    };
  });
}
function renderEditRulePickerV34() {
  const q = document.getElementById('edRuleSearchInp').value, box = document.getElementById('edRulePickBox');
  if (!q.trim()) { box.classList.add('hidden'); return; }
  const res = searchRulesSmartV39(q, 20);
  box.classList.remove('hidden');
  box.innerHTML = !res.items.length ? '<div class="text-muted text-center" style="padding:8px;">Không thấy mã điểm phù hợp.</div>' :
    res.items.map(r => `<div class="stu-item ${ED.ruleCode === r.code ? 'selected' : ''}" onclick="ED.ruleCode=(ED.ruleCode==='${esc(r.code)}'?'':'${esc(r.code)}');renderEditRulePickerV34();"><span style="flex:1;">[${esc(r.code)}] ${esc(r.detail)}</span><b class="${r.diem < 0 ? 'text-err' : 'text-ok'}">${r.diem > 0 ? '+' : ''}${r.diem}đ</b></div>`).join('');
}
function refreshAfterEdit() {
  if (APP.currentDrilldownClass && !document.getElementById('modalDrilldown').classList.contains('hidden') && typeof openClassDrilldown === 'function') openClassDrilldown(APP.currentDrilldownClass);
  if (!document.getElementById('modalSpotlightV34').classList.contains('hidden')) fetchSpotData();
}
function submitEditScoreV34() {
  const payload = {
    rowIdx: ED.rowIdx, action: ED.ruleCode ? 'SWITCH_RULE' : 'EDIT',
    reason: document.getElementById('edScoreReasonInp').value.trim() || 'Cập nhật lại thông tin',
    userName: APP.user.name, userRole: APP.user.role, userScope: APP.user.scope
  };
  const det = document.getElementById('edRuleDetailInp').value.trim(), dt = document.getElementById('edScoreDateInp').value;
  if (ED.ruleCode) payload.newCode = ED.ruleCode;
  if (det) payload.newDetail = det;
  if (dt) payload.newDate = dt;
  if (ED.students.length) payload.students = ED.students;
  runServer('editOrDeleteScoreRecord', [payload], 'Đang lưu & đồng bộ...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) { closeModal('modalEditScoreV34'); refreshAfterEdit(); }
  });
}
function submitDeleteFromEditModalV34() {
  openFinalConfirm('Xóa bản ghi điểm', '<div class="warn-box">Xác nhận xóa (hoặc gửi Admin duyệt xóa) bản ghi này?</div>', () => {
    runServer('editOrDeleteScoreRecord', [{
      rowIdx: ED.rowIdx, action: 'DELETE',
      reason: document.getElementById('edScoreReasonInp').value.trim() || 'Xóa lỗi nhập nhầm',
      userName: APP.user.name, userRole: APP.user.role, userScope: APP.user.scope
    }], 'Đang xử lý...', res => {
      showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
      if (res && res.success) { closeModal('modalEditScoreV34'); refreshAfterEdit(); }
    });
  });
}

function openV35AuthorModal() { openModal('modalAuthorInfoV34'); }
function openV35SettingsSheet() {
  const bd = document.getElementById('v35SettingsBody');
  if (bd && APP.user) {
    const u = APP.user;
    bd.innerHTML =
      `<div class="info-box mb-2"><b>${esc(u.name)}</b><div class="text-muted" style="font-size:12px;">Vai trò: ${esc(u.role)}${u.scope && u.scope !== 'ALL' ? (' • Lớp ' + esc(u.scope)) : ''}</div></div>` +
      `<div class="v39-set-group">` +
        (u.role !== 'HOC_SINH' ? `<button type="button" class="v39-set-row" onclick="closeModal('v35SettingsSheet');openHub(6);"><span class="v39-sq">${SVG_V39.key(17)}</span><span style="flex:1;font-weight:700;">Đổi mật khẩu &amp; Cấu hình Động</span><span class="v39-bt-arrow">›</span></button>` : '') +
        `<button type="button" class="v39-set-row" onclick="closeModal('v35SettingsSheet');openThemePicker(false);"><span class="v39-sq">${SVG_V39.palette(17)}</span><span style="flex:1;font-weight:700;">Chọn 6 phong cách giao diện</span><span class="v39-bt-arrow">›</span></button>` +
        `<button type="button" class="v39-set-row" onclick="closeModal('v35SettingsSheet');openHub(9);"><span class="v39-sq">${SVG_V39.rules(17)}</span><span style="flex:1;font-weight:700;">Quy chế điểm thi đua</span><span class="v39-bt-arrow">›</span></button>` +
        `<button type="button" class="v39-set-row" onclick="closeModal('v35SettingsSheet');openHub(8);"><span class="v39-sq">${SVG_V39.doc(17)}</span><span style="flex:1;font-weight:700;">Thư viện Văn bản dấu mộc</span><span class="v39-bt-arrow">›</span></button>` +
        `<button type="button" class="v39-set-row" onclick="closeModal('v35SettingsSheet');openV35AuthorModal();"><span class="v39-sq">${SVG_V39.info(17)}</span><span style="flex:1;font-weight:700;">Thông tin V39.0 &amp; Bản quyền</span><span class="v39-bt-arrow">›</span></button>` +
      `</div>` +
      `<button type="button" class="btn btn-err btn-block" onclick="closeModal('v35SettingsSheet');doLogout();">${SVG_V39.logout(17)} Đăng xuất tài khoản</button>`;
  }
  openModal('v35SettingsSheet');
}

// Banner Thu hồi nhanh 5 phút
function showUndoBanner(res, summaryMsg) {
  APP.undoState = {
    writtenRows: (res && res.writtenRows) ? res.writtenRows : [],
    savedAt: (res && res.savedAt) ? res.savedAt : Date.now(),
    expiresAt: Date.now() + 5 * 60 * 1000
  };
  document.getElementById('undoDesc').textContent = summaryMsg || 'Vừa lưu dữ liệu thành công';
  document.getElementById('undoBanner').classList.remove('hidden');
  document.getElementById('undoPillBtn').classList.add('hidden');
  clearInterval(APP.undoTimer);
  APP.undoTimer = setInterval(() => {
    if (!APP.undoState) { clearInterval(APP.undoTimer); return; }
    const rem = Math.max(0, Math.floor((APP.undoState.expiresAt - Date.now()) / 1000));
    const txt = String(Math.floor(rem / 60)).padStart(2, '0') + ':' + String(rem % 60).padStart(2, '0');
    document.getElementById('undoCountdown').textContent = txt;
    document.getElementById('undoPillTimer').textContent = txt;
    if (rem <= 0) hideUndoBannerV35();
  }, 1000);
}
function hideUndoBannerV35() {
  clearInterval(APP.undoTimer); APP.undoState = null;
  document.getElementById('undoBanner').classList.add('hidden');
  document.getElementById('undoPillBtn').classList.add('hidden');
}
function minimizeUndoBannerV31() { if (!APP.undoState) return; document.getElementById('undoBanner').classList.add('hidden'); document.getElementById('undoPillBtn').classList.remove('hidden'); }
function restoreUndoBannerV31() { if (!APP.undoState) return; document.getElementById('undoBanner').classList.remove('hidden'); document.getElementById('undoPillBtn').classList.add('hidden'); }
function triggerUndoRecent() {
  if (!APP.undoState) return;
  runServer('undoRecentSubmission', [{
    userName: APP.user.name, userRole: APP.user.role,
    writtenRows: APP.undoState.writtenRows, savedAt: APP.undoState.savedAt
  }], 'Đang thu hồi bản ghi vừa lưu...', res => {
    showToast((res && res.message) || 'Không thể thu hồi.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) hideUndoBannerV35();
  });
}

// Cầu nối trực tiếp cho scanner_pro.js (0 giả lập DOM)
window.V39_CORE = {
  getStudentsFlat: () => V39.studentsFlat,
  findStuByCode: raw => {
    const clean = String(raw || '').trim();
    if (!clean) return null;
    if (V39.studentByCode.has(clean)) return V39.studentByCode.get(clean);
    for (const d of (clean.match(/\d{6,15}/g) || [])) if (V39.studentByCode.has(d)) return V39.studentByCode.get(d);
    const dig = clean.replace(/\D/g, '');
    if (dig && V39.studentByCode.has(dig)) return V39.studentByCode.get(dig);
    if (dig.length >= 6) { const m = V39.studentsFlat.filter(s => s.maHS && s.maHS.endsWith(dig)); if (m.length === 1) return m[0]; }
    return null;
  },
  commitStudent: (stu, sourceTag, modeOverride) => handleScannedStudentV39(stu, sourceTag, modeOverride),
  ensureCatalogReady: () => V39.studentsFlat.length > 50 ? Promise.resolve(V39.studentsFlat) : syncOfflineCatalogV39(true).then(() => V39.studentsFlat)
};

// ============================================================================
// 10. KHỞI ĐỘNG ỨNG DỤNG (PWA SERVICE WORKER + KHÔI PHỤC PHIÊN + AUTO-SYNC 45S)
// ============================================================================
window.addEventListener('DOMContentLoaded', () => {
  cleanupLegacyLocalStorageV39();
  try { setAppTheme(localStorage.getItem(K_THEME) || 'theme-youth', false); } catch (e) { setAppTheme('theme-youth', false); }
  loadSavedPinsV39();
  loadQueueAndHistory();
  initAllVoiceBoxesOnce();

  // Chạm vào màn hình loading để ẩn chạy ngầm
  const ovEl = document.getElementById('loadingOverlay');
  if (ovEl) ovEl.addEventListener('click', () => { bgLoadState.dismissed = true; syncLoadUI(); });

  if (!IS_NATIVE_GAS && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  if (!IS_NATIVE_GAS && /Zalo|FBAN|FBAV|Messenger/i.test(navigator.userAgent || '')) {
    const bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#DC2626;color:#FFF;padding:9px 12px;font-size:12.5px;display:flex;align-items:center;gap:8px;';
    bar.innerHTML = '<div style="flex:1;"><b>Đang mở trong Zalo/Facebook:</b> Hãy bấm dấu <b>⋮ / ⋯</b> góc trên rồi chọn <b>Mở bằng Chrome / Safari</b> để bật Camera và lưu phiên ổn định.</div><button type="button" onclick="this.parentElement.remove()" style="background:#FFF;color:#DC2626;border:none;border-radius:8px;padding:5px 9px;font-weight:800;">Đã hiểu</button>';
    document.body.appendChild(bar);
  }

  // Khôi phục phiên tự động (Offline & Online)
  try {
    const savedSess = JSON.parse(localStorage.getItem(K_SESSION) || 'null');
    if (savedSess && savedSess.user && savedSess.sessionToken) {
      applyLoginPayload(savedSess);
      APP.currentWeek = findWeekLocal(todayInfo().iso);
      APP.currentWeekNum = parseInt(String(APP.currentWeek).replace(/\D/g, ''), 10) || 16;
      APP.previousWeek = 'Tuần ' + Math.max(1, APP.currentWeekNum - 1);
      document.getElementById('loginScreen').classList.add('hidden');
      document.getElementById('themePickerOverlay').classList.add('hidden');
      document.getElementById('appShell').classList.remove('hidden');
      updateDockVisibility(0);
      showSearchCoachmarkOnce();

      if (!navigator.onLine) {
        showToast('Đang ngoại tuyến — đã mở sẵn Chụp/Quét thẻ & Nhập nhanh!', 'warn');
      } else {
        runServer('refreshSessionStateV37', [{ userRole: APP.user.role }], false, r => {
          if (r && r.success) {
            APP.sysConfig = r.sysConfig || APP.sysConfig;
            APP.currentWeek = r.currentWeek || APP.currentWeek;
            APP.weeks = r.weeks || APP.weeks;
            APP.rules = r.rules || APP.rules;
            APP.lockedWeeks = r.lockedWeeks || APP.lockedWeeks;
            APP.pendingOverwrites = r.pendingOverwrites || [];
            updateUrgentTopBadge();
            saveSessionLocally(Object.assign({}, savedSess, r));
          }
        });
        const cat = JSON.parse(localStorage.getItem(K_CATALOG) || 'null');
        if (!cat || !cat._savedAt || (Date.now() - cat._savedAt) > 3 * 3600 * 1000) syncOfflineCatalogV39(true);
        if (V39.queue.length > 0) setTimeout(() => syncV39QueueAll(true), 1200);
      }
    } else if (navigator.onLine) {
      // Chưa đăng nhập: tự cập nhật danh mục công khai (45 mã điểm + 25 lớp, không lộ PII HS)
      syncOfflineCatalogV39(true, true);
    }
  } catch (e) {}

  window.addEventListener('online', () => {
    updateNetworkAndBadges();
    if (APP.sessionToken && V39.queue.length > 0) syncV39QueueAll(true);
  });
  window.addEventListener('offline', updateNetworkAndBadges);

  // Tự động đồng bộ ngầm định kỳ mỗi 45 giây nếu còn phiếu trong Hàng đợi
  setInterval(() => {
    if (navigator.onLine && APP.sessionToken && V39.queue.length > 0 && !V39.isSyncing) {
      syncV39QueueAll(true);
    }
  }, 45000);
});

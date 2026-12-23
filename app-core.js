/**
 * ============================================================================
 * ĐOÀN TRƯỜNG THPT CHU VĂN AN A — APP-CORE.JS (CLEAN V39.5 YOUTH PULSE UNIFIED)
 * PHẦN 4A: CẤU HÌNH, TỰ CẬP NHẬT PWA, NHẬN DIỆN THIẾT BỊ & CỔNG RPC HMAC-SHA256
 * ============================================================================
 */
'use strict';

const DEFAULT_GAS_API_URL = 'https://script.google.com/macros/s/AKfycbyva-bKyTZne9bCjjFqT-T00N4spYTqDqEH5iaoF4eSOXVxoqWOa8iILPC-Zi76u4ZCxg/exec';
const APP_VER_SHORT = 'V39.5';
const APP_BUILD_ID  = '20261224-01';

const K_API         = 'CVA_V39_API_URL';
const K_SESSION     = 'CVA_V39_SESSION';
const K_CATALOG     = 'CVA_V39_CATALOG';
const K_QUEUE       = 'CVA_V39_QUEUE';
const K_HISTORY     = 'CVA_V39_HISTORY';
const K_LASTDAY     = 'CVA_V39_LASTDAY';
const K_PIN         = 'CVA_V39_PINNED_RULES';
const K_THEME       = 'CVAA_THEME_V335';
const K_THEME_OK    = 'CVAA_THEME_CONFIRMED_V35';
const K_DEVICE_ID   = 'CVA_V395_DEVICE_ID';
const K_DEV_OWNERS  = 'CVA_V395_DEVICE_OWNERS';
const K_LOCAL_TRASH = 'CVA_V395_LOCAL_TRASH';
const K_AUTOSYNC    = 'CVA_V395_AUTOSYNC';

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
  logout:  sz => SVG_V39.s('<path d="M10 17l5-5-5-5M15 12H3M21 4v16"/>', sz),
  trash:   sz => SVG_V39.s('<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>', sz),
  update:  sz => SVG_V39.s('<path d="M21 12a9 9 0 0 0-15.5-6.3L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 15.5 6.3L21 16"/><path d="M16 16h5v5"/>', sz)
};

// Từ điển từ khóa ngữ nghĩa cho 45 mã điểm
const RULE_SYNONYMS_V39 = {
  '2001': ['tre', 'di tre', 'muon', 'di muon', 'tre gio', 'vao lop tre', 'sau trong', 'ra choi', 'chao co tre', 'dt'],
  '2003': ['dp', 'dong phuc', 'bang ten', 'the ten', 'the hoc sinh', 'thieu the', 'bt', 'bt2', 'bt3', 'so vin', 'bo ao', 'dong thung', 'sv', 'dep le', 'dep lao', 'dap got', 'quai hau', 'giay dep', 'ao dai', 'ao doan', 'the duc', 'quan jean', 'quan bo', 'ong rong', 'huy hieu'],
  '2007': ['nql', 'noi quy', 've sinh', 'vs', 'do', 'ban', 'rac', 'chua quet', 'khong do rac', 'lop ban', 'lop do', 'dien', 'quat', 'tat dien', 'quen tat quat', 'do an', 'an vat', 'tra sua', 'noi chuyen', 'mat trat tu', 'mtt', 'on', 'ghe chao co', 'quen ghe', 'truc nhat'],
  '2019': ['dtdd', 'dien thoai', 'dung dien thoai', 'xai dien thoai', 'sai dien thoai', 'bam may', 'bam dien thoai', 'luot may', 'choi game', 'dt'],
  '2002': ['tp', 'tac phong', 'toc dai', 'nhuom toc', 'dau toc', 'son moi', 'danh son', 'trang diem', 'make up', 'bong tai', 'khuyen tai', 'khuyen mui', 'mong tay', 'son mong'],
  '2015': ['nsl', 'ngoi sai', 'sai hang', 'sai cho', 'hang ghe', 'chao co', 'sai lop'],
  '2017': ['ntct', 'nt', 'noi tuc', 'chui the', 'chui bay', 'vang tuc', 'noi bay', 'phat ngon', 'mang xa hoi', 'facebook', 'tiktok'],
  '2006': ['atgt', 'giao thong', 'an toan giao thong', 'vi pham giao thong', 'non bao hiem', 'mu bao hiem', 'khong doi non', 'khong doi mu', 'khong cai quai', 'cai quai', 'cai qua', 'xe may', 'phan khoi lon', '50cc', 'cho 3', 'cho ba', 'cho 4', 'kep 3', 'dan hang', 'di nguoc chieu'],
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
  '1003': ['dd', 'dieu dong', 'trieu tap', 'doi tuyen', 'hsg', 'hoi thao', 'khkt', 'nvqs', 'nghia vu', 'quan su', 'mien tru', 'chuyen can'],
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

// Suy luận ngữ nghĩa đa vùng miền cho Ghi chú bổ sung & Đọc nhanh 1 lèo
const SEMANTIC_NOTE_RULES_V395 = [
  { code: '1003', label: 'Vắng làm nhiệm vụ / Nghĩa vụ / Điều động (0đ)', re: /(nghia vu|quan su|nvqs|bo doi|kham suc khoe|dieu dong|trieu tap|doi tuyen|hsg|hoc sinh gioi|khkt|hoi thao|thi dau|nhiem vu|cong an|huyen doan|tinh doan|phuong doan)/ },
  { code: '1001', label: 'Vắng có giấy Bệnh viện / Y tế (0đ)', re: /(benh vien|nhap vien|cap cuu|giay kham|kham benh|phau thuat|mo|tiem chung|chich ngua|sot xuat huyet|tai nan)/ },
  { code: '1002', label: 'Vắng hữu sự / Tang chế (0đ)', re: /(dam tang|tang che|dam ma|huu su|ong mat|ba mat|nguoi than mat)/ },
  { code: '1009', label: 'Nghỉ không phép buổi sáng (-5đ)', re: /(khong phep|bo hoc|cup hoc)/ },
  { code: '1006', label: 'Trốn tiết / Bỏ tiết (-5đ)', re: /(tron tiet|bo tiet|cup tiet)/ },
  { code: '1007', label: 'Nghỉ có phép buổi sáng (-2đ)', re: /(co phep|xin phep|nghi phep|vang phep|bi om|bi benh)/ },
  { code: '2001', label: 'Đi học trễ (-2đ)', re: /(di tre|tre gio|di muon|vao lop tre)/ },
  { code: '2006', label: 'Vi phạm ATGT (-15đ)', re: /(mu bao hiem|non bao hiem|cai quai|cai qua|xe may|phan khoi|cho ba|cho 3|dan hang|giao thong)/ },
  { code: '2019', label: 'Sử dụng điện thoại (-20đ)', re: /(dien thoai|bam may|luot may)/ },
  { code: '2003', label: 'Đồng phục / Bảng tên / Dép lê (-3đ)', re: /(bang ten|the ten|thieu the|so vin|dep le|dap got|ao dai|ao doan|quan jean|dong phuc)/ },
  { code: '5001', label: 'Chủ nhật xanh / Thiện nguyện (+30đ)', re: /(chu nhat xanh|hien mau|thien nguyen|tinh nguyen)/ },
  { code: '3001', label: 'Người tốt Việc tốt (+10đ)', re: /(nhat cua roi|nhat duoc|tra lai|nguoi tot|viec tot)/ }
];

const QUICK_RULE_CHIPS_V39 = [
  { code: '2001', detail: 'Đi học trễ', short: 'Đi trễ' },
  { code: '2001', detail: 'Vào lớp trễ sau trống / ra chơi', short: 'Vào lớp trễ' },
  { code: '2003', detail: 'Không đeo bảng tên / Thiếu bảng tên', short: 'Thiếu bảng tên' },
  { code: '2003', detail: 'Không đeo bảng tên / Thiếu bảng tên (Lần 2)', short: 'Bảng tên L2' },
  { code: '2003', detail: 'Không sơ vin (không bỏ áo vào quần)', short: 'Không sơ vin' },
  { code: '2003', detail: 'Đi dép lê / Đạp quai hậu / Sai giày dép', short: 'Dép lê (-3đ)' },
  { code: '2006', detail: 'Không đội mũ bảo hiểm / Không cài quai', short: 'Mũ BH / Cài quai' },
  { code: '2019', detail: 'Sử dụng điện thoại trong giờ học', short: 'Dùng ĐT (-20đ)' },
  { code: '2007', detail: 'Tập thể lớp vệ sinh bẩn / Chưa đổ rác', short: 'Vệ sinh bẩn' },
  { code: '2017', detail: 'Nói tục, chửi thề trong lớp học / sân trường', short: 'Nói tục' },
  { code: '1007', detail: 'Nghỉ học có phép buổi sáng (SP)', short: 'CP Sáng' },
  { code: '1009', detail: 'Nghỉ học không phép buổi sáng (SK)', short: 'KP Sáng' },
  { code: '1003', detail: 'Vắng làm nhiệm vụ trường / Đoàn / HSG (Miễn trừ 0đ)', short: 'Miễn NV (0đ)' },
  { code: '5001', detail: 'Tham gia ngày Chủ nhật xanh', short: '+ CN Xanh', isPlus: true },
  { code: '3001', detail: 'Nhặt của rơi trả lại người mất', short: '+ Người tốt VT', isPlus: true },
  { code: '3902', detail: 'Cá nhân làm việc trách nhiệm, tích cực hỗ trợ công việc chung', short: '+ Trách nhiệm', isPlus: true }
];

const APP = {
  user: null, sessionToken: '', version: 'V39.5 Youth Pulse Unified Pro',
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
  mode: 'CAM',
  targets: [], rules: [],
  studentsFlat: [], studentByCode: new Map(),
  saoDoRoster: [], saoDoCfg: { ontimeCutoff: '06:40', lateAfter: '06:45' },
  searchableRules: [], rulesByCode: new Map(),
  pinnedRules: [{ code: '2001', detail: 'Đi học trễ', diem: -2 }],
  camOverrideRule: null,
  showBonusChips: false,
  queue: [], history: [], localTrash: [],
  autoSync: true,
  pinnedNoteQ: false, pinnedNoteA: false, pinnedNoteR: false,
  deviceId: '',
  editingQueueId: '', eqTargets: [], eqRules: [],
  isSyncing: false, inFlightSave: false,
  attSelected: new Set(),
  attRule: { code: '1007', detail: 'Nghỉ học có phép buổi sáng (SP)', diem: -2 },
  lastScannedStu: null,
  clearHistConfirmUntil: 0,
  spotLimit: 30, tgtLimit: 30, ruleLimit: 30
};

// ============================================================================
// 1. TIỆN ÍCH CỐT LÕI, ÂM BÁO VOICE & 6 CHỦ ĐỀ
// ============================================================================
function esc(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function normVN(str) {
  return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9\/\s-]/g, ' ').replace(/\s+/g, ' ').trim();
}
function toTitleCaseVN(str) {
  return String(str || '').trim().split(/\s+/).filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}
function getApiUrl() {
  try { const s = (localStorage.getItem(K_API) || '').trim(); if (s && s.startsWith('https://script.google.com/')) return s; } catch (e) {}
  return DEFAULT_GAS_API_URL;
}
function todayInfo() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return { iso: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, vn: `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`, hhmm: `${p(d.getHours())}:${p(d.getMinutes())}` };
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
function flashFieldEl(el) {
  if (!el) return;
  el.classList.remove('v395-flash-fill');
  void el.offsetWidth;
  el.classList.add('v395-flash-fill');
}
function playVoiceConfirmBeep(ok) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ctx = new AC(), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = ok ? 'sine' : 'triangle'; o.frequency.value = ok ? 960 : 320; g.gain.value = 0.12;
    o.connect(g); g.connect(ctx.destination); o.start();
    setTimeout(() => { try { o.stop(); ctx.close(); } catch (e) {} }, 110);
  } catch (e) {}
}

function cleanupLegacyLocalStorageV39() {
  try {
    const oldQ = localStorage.getItem('CVA_V37_QUEUE');
    if (oldQ && !localStorage.getItem(K_QUEUE)) localStorage.setItem(K_QUEUE, oldQ);
    const oldSess = localStorage.getItem('CVA_V37_SESSION');
    if (oldSess && !localStorage.getItem(K_SESSION)) localStorage.setItem(K_SESSION, oldSess);
    ['CVA_V37_CATALOG', 'CVA_V37_HISTORY', 'CVA_V37_LASTDAY', 'CVA_V37_QUEUE', 'CVA_V37_SESSION', 'CVA_V37_API_URL', 'CVA_V38_PINNED_RULES']
      .forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
  } catch (e) {}
}

function togglePinEyeVisibility() {
  const inp = document.getElementById('loginPinInput'), svg = document.getElementById('pinEyeSvg');
  if (!inp || !svg) return;
  const showing = inp.type === 'text';
  inp.type = showing ? 'password' : 'text';
  svg.innerHTML = showing ? ICON_EYE_OPEN : ICON_EYE_OFF;
}

// ============================================================================
// 2. CƠ CHẾ TỰ ĐỘNG CẬP NHẬT PWA KHÔNG KẸT BẢN CŨ (BẢO TOÀN PHIÊN & HÀNG ĐỢI)
// ============================================================================
function isUserBusyEditingV395() {
  const cam = document.getElementById('cvaProCamOverlay');
  if (cam && !cam.classList.contains('hidden')) return true;
  if (V39.targets.length > 0 || V39.rules.length > 0 || V39.attSelected.size > 0) return true;
  if (APP.activeHub > 0 && APP.activeHub !== 9) return true;
  return false;
}

async function applyAppUpdateNowV395() {
  showLoading('Đang cập nhật lên phiên bản mới nhất...', 'Phiên đăng nhập và Hàng đợi Offline vẫn được giữ nguyên 100%');
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      for (const r of regs) {
        try { if (r.waiting) r.waiting.postMessage({ type: 'SKIP_WAITING' }); await r.unregister(); } catch (e) {}
      }
    }
  } catch (e) {}
  setTimeout(() => {
    const cleanUrl = window.location.origin + window.location.pathname + '?v=' + Date.now();
    window.location.replace(cleanUrl);
  }, 350);
}

let updateCheckInFlight = false;
async function checkAppUpdateV395(manualClick) {
  if (IS_NATIVE_GAS || updateCheckInFlight) return;
  if (!navigator.onLine) {
    if (manualClick) showToast('Đang ngoại tuyến — không thể kiểm tra bản mới lúc này.', 'warn');
    return;
  }
  updateCheckInFlight = true;
  try {
    const res = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) throw new Error('no-ver');
    const info = await res.json();
    const hasNew = !!(info && info.build && info.build !== APP_BUILD_ID);

    if (!hasNew) {
      if (manualClick) showToast(`Bạn đang dùng phiên bản mới nhất (${APP_VER_SHORT})!`, 'ok');
      return;
    }

    // Nếu người dùng bấm thủ công hoặc đang ở màn hình nhàn rỗi -> tự cập nhật ngay
    if (manualClick || !isUserBusyEditingV395()) {
      showToast(`Phát hiện bản mới ${info.version || ''} — đang tự động cập nhật...`, 'ok');
      setTimeout(() => applyAppUpdateNowV395(), 700);
      return;
    }

    // Đang nhập liệu dở -> hiện thanh thông báo 1 chạm, không làm mất bài đang gõ
    const ban = document.getElementById('v395UpdateBanner');
    if (ban) {
      document.getElementById('v395UpdTitle').textContent = `Đã có phiên bản mới ${info.version || 'V39.5'}!`;
      document.getElementById('v395UpdSub').textContent = info.summary || 'Bấm Cập nhật để nhận tính năng mới (giữ nguyên Hàng đợi).';
      ban.classList.remove('hidden');
    }
  } catch (e) {
    if (manualClick) showToast('Không kết nối được máy chủ cập nhật — thử lại sau nhé.', 'warn');
  } finally {
    updateCheckInFlight = false;
  }
}

// ============================================================================
// 3. GIÁM SÁT THIẾT BỊ CHỐNG MẠO DANH (DEVICE BINDING — LOCALSTORAGE + IDB)
// ============================================================================
function openSecIdbV395() {
  return new Promise(resolve => {
    try {
      const req = indexedDB.open('cva_v395_sec', 1);
      req.onupgradeneeded = () => { try { req.result.createObjectStore('kv'); } catch (e) {} };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (e) { resolve(null); }
  });
}

async function initDeviceIdentityV395() {
  let id = '';
  try { id = localStorage.getItem(K_DEVICE_ID) || ''; } catch (e) {}
  const db = await openSecIdbV395();
  if (!id && db) {
    id = await new Promise(res => {
      try {
        const r = db.transaction('kv', 'readonly').objectStore('kv').get('dev_id');
        r.onsuccess = () => res(r.result || ''); r.onerror = () => res('');
      } catch (e) { res(''); }
    });
  }
  if (!id) id = 'DEV-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  V39.deviceId = id;
  try { localStorage.setItem(K_DEVICE_ID, id); } catch (e) {}
  if (db) {
    try { db.transaction('kv', 'readwrite').objectStore('kv').put(id, 'dev_id'); } catch (e) {}
  }
}

function getDeviceOwnersMapV395() {
  try { return JSON.parse(localStorage.getItem(K_DEV_OWNERS) || '{}') || {}; } catch (e) { return {}; }
}
function recordDeviceOwnerV395(scope, cleanName) {
  if (!scope || !cleanName) return;
  const map = getDeviceOwnersMapV395();
  if (!map[scope]) {
    map[scope] = cleanName;
    try { localStorage.setItem(K_DEV_OWNERS, JSON.stringify(map)); } catch (e) {}
  }
}
function checkBcsDeviceIdentityPreviewV395() {
  const warnBox = document.getElementById('bcsDeviceWarnBox');
  if (!warnBox || !APP.user || !APP.user.scope) return;
  const picked = (document.getElementById('bcsIdCustomName').value || '').trim() || (document.getElementById('bcsIdStudent').value || '').trim();
  const prev = getDeviceOwnersMapV395()[APP.user.scope] || '';
  if (prev && picked && normVN(prev) !== normVN(picked)) {
    warnBox.classList.remove('hidden');
    warnBox.innerHTML = `<b>Cảnh báo thiết bị:</b> Máy này trước đó định danh là <b>${esc(prev)}</b>. Nếu bạn tiếp tục chọn tên <b>${esc(picked)}</b>, hệ thống sẽ tự động ghi nhật ký và gửi báo cáo bảo mật về Admin Đoàn trường!`;
  } else {
    warnBox.classList.add('hidden');
  }
}

function ensureLazyThemeFontV35(themeCls) {
  const url = LAZY_FONT_URLS_V35[themeCls];
  if (!url || LOADED_FONTS_V35[themeCls]) return;
  LOADED_FONTS_V35[themeCls] = true;
  const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = url;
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
  if (APP.liveRankingData && typeof updateRankingChartThemeSmooth === 'function') { try { updateRankingChartThemeSmooth(); } catch (e) {} }
  if (announceToast) showToast('Đã chuyển giao diện: ' + (THEME_NAMES_V335[cls] || cls), 'ok');
}
function openThemePicker(isPostLogin) {
  let alreadyPicked = false;
  try { alreadyPicked = localStorage.getItem(K_THEME_OK) === '1'; } catch (e) {}
  if (isPostLogin && alreadyPicked) { confirmThemePickerSelection(); return; }
  const badge = document.getElementById('tpWelcomeBadge');
  if (badge && APP.user) badge.textContent = isPostLogin ? ('Xin chào, ' + APP.user.name + ' • ' + APP.currentWeek) : ('Đổi giao diện • ' + APP.user.name);
  document.querySelectorAll('.tp-card').forEach(c => c.classList.toggle('active', c.getAttribute('data-tp') === APP.currentTheme));
  const ov = document.getElementById('themePickerOverlay'); ov.classList.remove('hidden'); ov.scrollTop = 0;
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
// 4. CỔNG RPC TRỰC TIẾP HMAC-SHA256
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
  'consumeAutoCleanReportV351', 'getTrashBinItemsV395', 'getDeviceSecurityAlertsV395', 'omniSearchServerV395'
]);

const bgLoadState = { fg: 0, bg: 0, msg: 'Đang tải...', dismissed: false };
function syncLoadUI() {
  const ov = document.getElementById('loadingOverlay'), pill = document.getElementById('v39BgPill'), pTxt = document.getElementById('v39BgPillTxt');
  if (bgLoadState.fg + bgLoadState.bg <= 0) {
    bgLoadState.fg = 0; bgLoadState.bg = 0; bgLoadState.dismissed = false;
    if (ov) ov.classList.add('hidden'); if (pill) pill.classList.add('hidden');
    return;
  }
  if (bgLoadState.fg > 0 && !bgLoadState.dismissed) { if (ov) ov.classList.remove('hidden'); if (pill) pill.classList.add('hidden'); }
  else { if (ov) ov.classList.add('hidden'); if (pill) { if (pTxt) pTxt.textContent = bgLoadState.msg; pill.classList.remove('hidden'); } }
}

function runServer(fnName, args, loadingMsg, onSuccess, onFail) {
  const showAny = loadingMsg !== false, isBg = READ_ONLY_FNS.has(fnName);
  if (IS_NATIVE_GAS) {
    if (showAny) { bgLoadState.msg = loadingMsg || 'Đang xử lý...'; if (isBg) bgLoadState.bg++; else { bgLoadState.fg++; bgLoadState.dismissed = false; showLoading(bgLoadState.msg); } syncLoadUI(); }
    const done = () => { if (!showAny) return; if (isBg) bgLoadState.bg--; else bgLoadState.fg--; syncLoadUI(); };
    try {
      google.script.run.withSuccessHandler(res => { done(); if (onSuccess) onSuccess(res); })
        .withFailureHandler(err => { done(); showToast('Lỗi: ' + ((err && err.message) || err), 'err'); if (onFail) onFail(err); })[fnName].apply(null, args || []);
    } catch (ex) { done(); showToast('Lỗi gọi hàm: ' + ex.message, 'err'); }
    return;
  }
  if (!navigator.onLine) {
    if (showAny) showToast('Đang ngoại tuyến — thao tác sẽ lưu vào Hàng đợi!', 'warn');
    if (onFail) onFail(new Error('OFFLINE'));
    return;
  }
  if (showAny) { bgLoadState.msg = loadingMsg || 'Đang xử lý...'; if (isBg) bgLoadState.bg++; else { bgLoadState.fg++; bgLoadState.dismissed = false; showLoading(bgLoadState.msg); } syncLoadUI(); }
  const done = () => { if (!showAny) return; if (isBg) bgLoadState.bg--; else bgLoadState.fg--; syncLoadUI(); };
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 35000);
  fetch(getApiUrl(), {
    method: 'POST', credentials: 'omit', redirect: 'follow', cache: 'no-store',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ rpc: fnName, args: args || [], token: APP.sessionToken || '' }),
    signal: ctrl.signal
  })
    .then(r => {
      clearTimeout(timer);
      if ((r.headers.get('content-type') || '').toLowerCase().indexOf('text/html') >= 0) throw new Error('Hãy mở bằng Chrome / Safari (không mở trong Zalo).');
      return r.json();
    })
    .then(res => {
      done();
      if (res && res.authExpired) {
        localStorage.removeItem(K_SESSION); APP.sessionToken = '';
        showToast(res.message || 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.', 'warn');
        doLogout(true); return;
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
      if (showAny) showToast((err && err.name === 'AbortError') ? 'Mạng chậm quá 35 giây — thử lại nhé!' : ((err && err.message) || 'Lỗi kết nối'), 'err');
      if (onFail) onFail(err);
    });
}

function fetchStudentsCached(cls, cb) {
  if (!cls) { if (cb) cb([]); return; }
  if (APP.studentsCache[cls] && APP.studentsCache[cls].length) { if (cb) cb(APP.studentsCache[cls]); return; }
  const fromFlat = V39.studentsFlat.filter(s => s.lop === cls);
  if (fromFlat.length) {
    APP.studentsCache[cls] = fromFlat.map((s, i) => ({ stt: i + 1, maHS: s.maHS, hoTen: s.hoTen, ngaySinh: s.ngaySinh || '' }));
    if (cb) cb(APP.studentsCache[cls]); return;
  }
  runServer('getStudentsByClass', [cls], false, res => {
    const list = (res && res.students) ? res.students : [];
    if (list.length) APP.studentsCache[cls] = list;
    if (cb) cb(list);
  }, () => { if (cb) cb([]); });
}
// === HẾT PHẦN 4A — DÁN TIẾP PHẦN 4B NGAY DƯỚI DÒNG NÀY ===
// ============================================================================
// 5. TÌM KIẾM NGỮ NGHĨA (VÁ LỖI XẾP HẠNG "CÀI QUAI") & TRỌNG SỐ HỌC SINH
// ============================================================================
const FILLER_WORDS_V39 = new Set(['hoc', 'sinh', 'em', 'ban', 'lop', 'khoi', 'chi', 'doan', 'thay', 'co', 'giao', 'vien']);

function normalizePhoneticV395(q) {
  return normVN(q)
    .replace(/\bcai qua\b/g, 'cai quai')
    .replace(/\bnon bao hiem\b/g, 'mu bao hiem')
    .replace(/\bkhong cai\b/g, 'cai quai')
    .replace(/\bmuoi xe\b/g, '10c')
    .replace(/\bmuoi be\b/g, '10b');
}

function buildLocalIndexes(catalogObj) {
  V39.studentsFlat = []; V39.studentByCode.clear();
  V39.searchableRules = []; V39.rulesByCode.clear();
  if (catalogObj && Array.isArray(catalogObj.saoDoRoster)) V39.saoDoRoster = catalogObj.saoDoRoster;
  if (catalogObj && catalogObj.saoDoScheduleConfig) V39.saoDoCfg = catalogObj.saoDoScheduleConfig;

  const byCls = (catalogObj && catalogObj.studentsByClass) ? catalogObj.studentsByClass : {};
  Object.keys(byCls).forEach(lop => {
    const list = byCls[lop] || [];
    if (list.length) APP.studentsCache[lop] = list.map((s, i) => ({ stt: i + 1, maHS: s.maHS, hoTen: s.hoTen, ngaySinh: s.ngaySinh || '' }));
    const khoi = String(lop).slice(0, 2);
    list.forEach(s => {
      const ma = String(s.maHS || '').replace(/\.0$/, '').trim(), hoTen = String(s.hoTen || '').trim();
      const nName = normVN(hoTen), words = nName.split(' ').filter(Boolean);
      const lastName = words.length ? words[words.length - 1] : '';
      const middleLast = words.length >= 2 ? (words[words.length - 2] + ' ' + lastName) : lastName;
      const rec = { maHS: ma, maLast4: ma.slice(-4), hoTen, lop, khoi, ngaySinh: s.ngaySinh || '', gvcn: s.gvcn || '', nName, words, lastName, middleLast, lopNorm: normVN(lop) };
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
      const dNorm = normVN(sub), key = code + '|' + dNorm;
      if (seen.has(key)) return; seen.add(key);
      V39.searchableRules.push({
        code, detail: sub, detailNorm: dNorm, nhom: r.nhom || '', diem, isAtt, isMain: false,
        kwList: kws, parentKey: normVN(code + ' ' + (r.nhom || '') + ' ' + kwStr)
      });
    });
    const mainKey = code + '|MAIN';
    if (!seen.has(mainKey)) {
      seen.add(mainKey);
      V39.searchableRules.push({
        code, detail: ten, detailNorm: normVN(ten), nhom: r.nhom || '', diem, isAtt, isMain: true,
        kwList: kws, parentKey: normVN(code + ' ' + (r.nhom || '') + ' ' + kwStr)
      });
    }
  });

  const sub = document.getElementById('v39CatStatus');
  if (sub) sub.textContent = V39.studentsFlat.length ? (V39.studentsFlat.length + ' HS') : 'Nạp DS';
  renderQuickRuleChipsV39(); initV39AttClassDropdown(); renderV39CamOverrideChips();
}

// Ưu tiên +125 cho hành vi con khớp trực tiếp, +45 cho từ khóa mã cha (sửa lỗi gõ "cài quai")
function searchRulesSmartV39(rawQuery, limitOpt) {
  const qRaw = normVN(rawQuery);
  const q = normalizePhoneticV395(rawQuery);
  const lim = limitOpt || 35;
  if (!qRaw) return { items: [], total: 0 };

  if (qRaw === 'all' || qRaw === 'tat ca' || qRaw === 'toan bo' || qRaw === 'mo het') {
    const all = V39.searchableRules.slice(); return { items: all.slice(0, lim), total: all.length };
  }
  if (qRaw === 'cong' || qRaw === 'diem cong' || qRaw === 'thuong' || qRaw === 'khen') {
    const plus = V39.searchableRules.filter(r => r.diem > 0); return { items: plus.slice(0, lim), total: plus.length };
  }
  if (qRaw === 'tru' || qRaw === 'diem tru' || qRaw === 'loi' || qRaw === 'vi pham') {
    const minus = V39.searchableRules.filter(r => r.diem < 0 && !r.isAtt); return { items: minus.slice(0, lim), total: minus.length };
  }
  if (qRaw === 'chuyen can' || qRaw === 'diem danh' || qRaw === 'vang') {
    const att = V39.searchableRules.filter(r => r.isAtt); return { items: att.slice(0, lim), total: att.length };
  }

  const tokens = q.split(' ').filter(t => t && t !== 'loi' && t !== 'muc');
  const rawTokens = qRaw.split(' ').filter(t => t && t !== 'loi' && t !== 'muc');
  const scored = [];

  V39.searchableRules.forEach(r => {
    let sc = 0;
    const dn = r.detailNorm || normVN(r.detail);
    const full = dn + ' ' + r.parentKey;
    if (r.code === qRaw) sc += 140;
    if (dn.indexOf(q) >= 0 || dn.indexOf(qRaw) >= 0) sc += 125;
    else if (tokens.length > 0 && tokens.every(t => dn.indexOf(t) >= 0)) sc += 105;
    else if (rawTokens.length > 0 && rawTokens.every(t => dn.indexOf(t) >= 0)) sc += 100;
    else if (r.kwList && r.kwList.some(k => k === q || k === qRaw)) sc += (r.isMain ? 62 : 45);
    else if (full.indexOf(q) >= 0) sc += (r.isMain ? 55 : 40);
    else if (tokens.length > 0 && tokens.every(t => full.indexOf(t) >= 0)) sc += (r.isMain ? 48 : 32);

    if (sc > 0) scored.push({ r, sc });
  });
  scored.sort((a, b) => (b.sc - a.sc) || a.r.code.localeCompare(b.r.code));
  const out = scored.map(x => x.r);
  return { items: out.slice(0, lim), total: out.length };
}

function searchStudentsSmartV39(rawQuery, limitOpt) {
  const qRaw = normVN(rawQuery);
  const lim = limitOpt || 30;
  if (!qRaw) return { items: [], total: 0 };
  if (qRaw === 'all' || qRaw === 'tat ca' || qRaw === 'toan bo') return { items: V39.studentsFlat.slice(0, lim), total: V39.studentsFlat.length };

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

  const namePhrase = nameTokens.join(' '), scored = [];
  for (let i = 0; i < V39.studentsFlat.length; i++) {
    const s = V39.studentsFlat[i];
    if (filterGrade && s.khoi !== filterGrade) continue;
    if (filterClass && s.lopNorm.indexOf(filterClass) !== 0) continue;
    if (digitToken && s.maHS.indexOf(digitToken) === -1) continue;

    let sc = 0;
    if (digitToken) sc += (s.maHS === digitToken || s.maLast4 === digitToken) ? 95 : 75;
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
        if (s.nName === namePhrase) sc += 110;
        else if (s.middleLast === namePhrase) sc += 98;
        else if (s.nName.indexOf(namePhrase) >= 0) sc += 85;
        else {
          let exactCnt = 0; nameTokens.forEach(tk => { if (s.words.indexOf(tk) >= 0) exactCnt++; });
          sc += 50 + exactCnt * 12 + (s.lastName === nameTokens[nameTokens.length - 1] ? 25 : 0);
        }
      }
    } else if (filterGrade || filterClass || digitToken) sc += 50;

    if (sc > 0) scored.push({ s, sc });
  }
  scored.sort((a, b) => (b.sc - a.sc) || a.s.lop.localeCompare(b.s.lop, 'vi') || a.s.lastName.localeCompare(b.s.lastName, 'vi'));
  const all = scored.map(x => x.s);
  return { items: all.slice(0, lim), total: all.length };
}

// ============================================================================
// 6. VOICE CHỐNG ỒN, NGỮ ÂM 3 MIỀN, ĐỌC NHANH 1 LÈO & GHIM GHI CHÚ NGỮ NGHĨA
// ============================================================================
const VOICE_NUM_WORDS = { 'khong':'0','linh':'0','mot':'1','hai':'2','ba':'3','bon':'4','tu':'4','nam':'5','lam':'5','sau':'6','bay':'7','tam':'8','chin':'9','muoi':'10' };
const VOICE_PHRASE_MAP = [
  [/quên\s*(đeo\s*)?(bảng\s*tên|thẻ)/gi, 'Thiếu bảng tên'],
  [/(bấm|dùng|sài|xài|xem)\s*điện\s*thoại/gi, '2019'],
  [/không\s*bỏ\s*áo\s*vào\s*quần/gi, 'Không sơ vin'],
  [/không\s*cài\s*qua(i)?/gi, 'Không cài quai'],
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
  if (toks.length === 4 && toks.every(t => VOICE_NUM_WORDS[t] !== undefined)) s = toks.map(t => VOICE_NUM_WORDS[t]).join('');
  if (isRuleBox) VOICE_PHRASE_MAP.forEach(([re, rep]) => { if (re.test(s)) s = rep; });
  return s.replace(/\s+/g, ' ').trim();
}

let activeRecog = null, activeMicBtn = null, activeVoiceDeb = null, dspMicWarmed = false;
function warmHardwareNoiseSuppressionOnce() {
  if (dspMicWarmed || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
  dspMicWarmed = true;
  navigator.mediaDevices.getUserMedia({ audio: { noiseSuppression: true, echoCancellation: true, autoGainControl: true } })
    .then(st => { try { st.getTracks().forEach(t => t.stop()); } catch (e) {} }).catch(() => {});
}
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
    showToast('Trình duyệt chưa hỗ trợ giọng nói — hãy dùng nút Mic trên bàn phím.', 'warn');
    return;
  }
  warmHardwareNoiseSuppressionOnce();
  try {
    const recog = new SR();
    recog.lang = 'vi-VN'; recog.interimResults = true; recog.continuous = false; recog.maxAlternatives = 3;
    activeRecog = recog; activeMicBtn = btn;
    if (btn) btn.classList.add('listening');
    const isRule = !!(inp && /rule|qrSearch|PinSearch/i.test(inp.id || ''));
    recog.onresult = ev => {
      let txt = '', bestConf = 1;
      for (let i = 0; i < ev.results.length; i++) {
        txt += ev.results[i][0].transcript;
        if (typeof ev.results[i][0].confidence === 'number' && ev.results[i][0].confidence > 0) bestConf = ev.results[i][0].confidence;
      }
      const isFinal = ev.results[ev.results.length - 1].isFinal;
      if (isFinal && bestConf > 0 && bestConf < 0.32 && txt.trim().length < 4) return;
      const clean = normalizeVoiceVietnamese(txt, isRule);
      if (clean) {
        if (onCustomResult) onCustomResult(clean, isFinal);
        else if (inp) {
          inp.value = clean;
          clearTimeout(activeVoiceDeb);
          activeVoiceDeb = setTimeout(() => inp.dispatchEvent(new Event('input', { bubbles: true })), 85);
        }
      }
    };
    recog.onerror = () => { stopUniversalVoice(); showToast('Vui lòng cấp quyền Micro để đọc giọng nói.', 'warn'); };
    recog.onend = () => stopUniversalVoice();
    recog.start();
  } catch (e) { stopUniversalVoice(); }
}

function initAllVoiceBoxesOnce() {
  document.querySelectorAll('.v39-voice-box').forEach(box => {
    if (box.getAttribute('data-v39-mic')) return;
    const inp = box.querySelector('input, textarea');
    if (!inp) return;
    box.setAttribute('data-v39-mic', '1');
    const acts = document.createElement('div'); acts.className = 'v39-vb-acts';
    const clr = document.createElement('button'); clr.type = 'button'; clr.className = 'v39-vb-btn v39-vb-clear'; clr.innerHTML = SVG_V39.x(14); clr.title = 'Xóa nhanh';
    const mic = document.createElement('button'); mic.type = 'button'; mic.className = 'v39-vb-btn'; mic.innerHTML = SVG_V39.mic(15); mic.title = 'Nói để nhập nhanh';
    clr.onclick = () => { inp.value = ''; clr.classList.remove('show'); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus(); };
    mic.onclick = () => startUniversalVoice(inp, mic);
    inp.addEventListener('input', () => clr.classList.toggle('show', !!inp.value));
    acts.appendChild(clr); acts.appendChild(mic); box.appendChild(acts);
  });
}

function inferSemanticRuleFromNoteV395(noteText) {
  const n = normVN(noteText);
  if (n.length < 4) return null;
  for (const item of SEMANTIC_NOTE_RULES_V395) {
    if (item.re.test(n)) {
      const base = V39.rulesByCode.get(item.code);
      return { code: item.code, detail: base ? base.ten : item.label, diem: base ? base.diem : 0, label: item.label };
    }
  }
  return null;
}

function togglePinNoteV395(ctx) {
  if (ctx === 'QUICK') {
    V39.pinnedNoteQ = !V39.pinnedNoteQ;
    const b = document.getElementById('btnPinNoteQuick'); if (b) b.classList.toggle('pinned', V39.pinnedNoteQ);
    showToast(V39.pinnedNoteQ ? 'Đã ghim ghi chú để nhập liên tiếp nhiều HS!' : 'Đã bỏ ghim ghi chú.', 'ok');
  } else if (ctx === 'ATT') {
    V39.pinnedNoteA = !V39.pinnedNoteA;
    const b = document.getElementById('btnPinNoteAtt'); if (b) b.classList.toggle('pinned', V39.pinnedNoteA);
    showToast(V39.pinnedNoteA ? 'Đã ghim ghi chú Điểm danh!' : 'Đã bỏ ghim ghi chú.', 'ok');
  } else if (ctx === 'REC') {
    V39.pinnedNoteR = !V39.pinnedNoteR;
    const b = document.getElementById('btnPinNoteRec'); if (b) b.classList.toggle('pinned', V39.pinnedNoteR);
    showToast(V39.pinnedNoteR ? 'Đã ghim chi tiết bổ sung!' : 'Đã bỏ ghim.', 'ok');
  }
}

function onV395SemanticNoteInput(ctx) {
  const inpId = ctx === 'QUICK' ? 'v39QuickNote' : 'v39AttNote';
  const hintId = ctx === 'QUICK' ? 'v395NoteSemanticHintQ' : 'v395NoteSemanticHintA';
  const txt = ((document.getElementById(inpId) || {}).value || '').trim();
  const hintBox = document.getElementById(hintId); if (!hintBox) return;
  const inf = inferSemanticRuleFromNoteV395(txt);
  if (!inf) { hintBox.classList.add('hidden'); return; }
  hintBox.classList.remove('hidden');
  hintBox.innerHTML = `<div class="flex-between"><span>Gợi ý tự động: <b>[${esc(inf.code)}] ${esc(inf.label)}</b></span>
    <button type="button" class="btn btn-primary btn-sm" style="min-height:28px;padding:2px 10px;font-size:11.5px;" onclick="applySemanticHintV395('${ctx}','${inf.code}','${esc(inf.detail).replace(/'/g, "\\'")}',${inf.diem})">Áp dụng mã [${esc(inf.code)}]</button></div>`;
  if (ctx === 'QUICK' && V39.rules.length === 0) addV39Rule(inf.code, inf.detail);
  if (ctx === 'ATT') pickV39AttRule(inf.code, inf.detail, inf.diem);
}
function applySemanticHintV395(ctx, code, detail, diem) {
  if (ctx === 'QUICK') addV39Rule(code, detail); else pickV39AttRule(code, detail, diem);
  showToast(`Đã gán mã [${code}] theo ngữ nghĩa ghi chú!`, 'ok');
}

function parseSpokenScoreCommandV395(spoken) {
  const clean = normalizeVoiceVietnamese(spoken, false);
  const norm = normVN(clean);
  let cls = '', dateOff = null;
  if (norm.indexOf('hom qua') >= 0) dateOff = -1;
  else if (norm.indexOf('hom kia') >= 0) dateOff = -2;
  else if (norm.indexOf('hom nay') >= 0) dateOff = 0;

  const mCls = clean.toUpperCase().match(/\b(1[0-2][A-E][1-3])\b/);
  if (mCls) cls = mCls[1];

  let matchedRule = null, remainForName = norm.replace(/\b(1[0-2][a-e][1-3]|hom qua|hom kia|hom nay|em|ban|hoc sinh|lop|bi|mac loi|vi pham)\b/g, ' ');
  const semRule = inferSemanticRuleFromNoteV395(clean);
  if (semRule) matchedRule = { code: semRule.code, detail: semRule.detail, diem: semRule.diem };

  if (!matchedRule) {
    const toks = remainForName.split(' ').filter(Boolean);
    for (let len = Math.min(4, toks.length); len >= 2; len--) {
      for (let i = toks.length - len; i >= 0; i--) {
        const sub = toks.slice(i, i + len).join(' ');
        const rHit = searchRulesSmartV39(sub, 1);
        if (rHit.items.length) { matchedRule = rHit.items[0]; remainForName = toks.slice(0, i).join(' '); break; }
      }
      if (matchedRule) break;
    }
  } else {
    const cutIdx = remainForName.search(/(vang|nghi|kham|di tre|tre|benh vien|tang|nghia vu|dien thoai|mu bao hiem|cai quai|nhat|chu nhat|dep le|bang ten)/);
    if (cutIdx > 2) remainForName = remainForName.slice(0, cutIdx);
  }

  const nameQuery = (cls ? (cls + ' ') : '') + remainForName.trim();
  const stuHits = nameQuery.trim() ? searchStudentsSmartV39(nameQuery, 5).items : [];
  return { raw: clean, cls, dateOff, matchedRule, stuHits, extraNote: semRule ? clean : '' };
}

function parseSpokenLessonsV395(spoken) {
  const clean = normalizeVoiceVietnamese(spoken, false);
  let norm = normVN(clean);
  const wMap = { 'khong': 0, 'mot': 1, 'hai': 2, 'ba': 3, 'bon': 4, 'tu': 4, 'nam': 5, 'sau': 6, 'bay': 7, 'tam': 8, 'chin': 9, 'muoi': 10 };
  Object.keys(wMap).forEach(w => { norm = norm.replace(new RegExp('\\b' + w + '\\b', 'g'), String(wMap[w])); });

  const mCls = clean.toUpperCase().match(/\b(1[0-2][A-E][1-3])\b/);
  let dateOff = null;
  if (norm.indexOf('hom qua') >= 0) dateOff = -1;
  else if (norm.indexOf('hom kia') >= 0) dateOff = -2;
  else if (norm.indexOf('hom nay') >= 0) dateOff = 0;

  const grab = re => { const m = norm.match(re); return m ? Math.min(10, Math.max(0, Number(m[1]))) : 0; };
  const tot = grab(/(\d+)\s*(?:tiet\s*)?tot\b/), kha = grab(/(\d+)\s*(?:tiet\s*)?kha\b/),
    tb = grab(/(\d+)\s*(?:tiet\s*)?(?:trung binh|tb)\b/), yeu = grab(/(\d+)\s*(?:tiet\s*)?yeu\b/), kem = grab(/(\d+)\s*(?:tiet\s*)?kem\b/);
  return { cls: mCls ? mCls[1] : '', dateOff, tot, kha, tb, yeu, kem, hasAny: (tot + kha + tb + yeu + kem) > 0 };
}

function parseSpokenStudentBioV395(spoken) {
  const clean = normalizeVoiceVietnamese(spoken, false);
  let dob = '', code = '';
  const mDob1 = clean.match(/ngày\s*(\d{1,2})\s*tháng\s*(\d{1,2})\s*năm\s*(\d{4})/i);
  const mDob2 = clean.match(/\b(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})\b/);
  if (mDob1) dob = `${mDob1[1].padStart(2, '0')}/${mDob1[2].padStart(2, '0')}/${mDob1[3]}`;
  else if (mDob2) dob = `${mDob2[1].padStart(2, '0')}/${mDob2[2].padStart(2, '0')}/${mDob2[3]}`;

  const strippedDob = clean.replace(/ngày\s*\d{1,2}\s*tháng\s*\d{1,2}\s*năm\s*\d{4}/gi, '').replace(/\b\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{4}\b/g, '');
  const mCode = strippedDob.replace(/\s+(?=\d)/g, '').match(/\d{6,14}/);
  if (mCode) code = mCode[0];

  const nameOnly = strippedDob.replace(/\d+/g, '').replace(/\b(mã|vnedu|học sinh|ngày sinh|sinh|tên)\b/gi, '').replace(/\s+/g, ' ').trim();
  return { hoTen: toTitleCaseVN(nameOnly), maHS: code, ngaySinh: dob };
}

function startV395SmartVoiceFill(ctx, btn) {
  startUniversalVoice(null, btn, (spoken, isFinal) => {
    if (!isFinal) return;

    if (ctx === 'LESSON') {
      const p = parseSpokenLessonsV395(spoken);
      if (p.cls && document.getElementById('lesClass')) document.getElementById('lesClass').value = p.cls;
      if (p.dateOff !== null && document.getElementById('lesDate')) {
        const d = new Date(); d.setDate(d.getDate() + p.dateOff); const pad = n => String(n).padStart(2, '0');
        document.getElementById('lesDate').value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
        if (typeof onLesDateChangedV395 === 'function') onLesDateChangedV395();
      }
      if (p.hasAny) {
        [['lesTot', p.tot], ['lesKha', p.kha], ['lesTb', p.tb], ['lesYeu', p.yeu], ['lesKem', p.kem]].forEach(([id, v]) => {
          const el = document.getElementById(id); if (el) { el.value = v; flashFieldEl(el); }
        });
        if (typeof previewLessonCalc === 'function') previewLessonCalc();
        playVoiceConfirmBeep(true);
        showToast(`Đã điền: Tốt ${p.tot} • Khá ${p.kha} • TB ${p.tb} • Yếu ${p.yeu} • Kém ${p.kem} (${p.cls || document.getElementById('lesClass').value})`, 'ok');
      } else { playVoiceConfirmBeep(false); showToast(`Chưa nghe rõ số tiết trong "${spoken}" — thử nói "4 tốt 1 khá"`, 'warn'); }
      return;
    }

    if (ctx === 'ADM_STU') {
      const bio = parseSpokenStudentBioV395(spoken);
      if (bio.hoTen) { const e = document.getElementById('admStuName'); e.value = bio.hoTen; flashFieldEl(e); }
      if (bio.maHS)  { const e = document.getElementById('admStuCode'); e.value = bio.maHS; flashFieldEl(e); }
      if (bio.ngaySinh) { const e = document.getElementById('admStuDob'); e.value = bio.ngaySinh; flashFieldEl(e); }
      playVoiceConfirmBeep(true);
      showToast(`Đã tách: ${bio.hoTen || '---'} • Mã: ${bio.maHS || '---'} • NS: ${bio.ngaySinh || '---'}`, 'ok');
      return;
    }

    const cmd = parseSpokenScoreCommandV395(spoken);
    if (ctx === 'QUICK') {
      if (cmd.dateOff !== null) setV39DateOffset(cmd.dateOff);
      if (cmd.matchedRule) addV39Rule(cmd.matchedRule.code, cmd.matchedRule.detail);
      if (cmd.extraNote && cmd.matchedRule && /^100[1-3]$/.test(cmd.matchedRule.code)) {
        const qn = document.getElementById('v39QuickNote'); if (qn && !V39.pinnedNoteQ) { qn.value = cmd.raw; flashFieldEl(qn); }
      }
      const pickBox = document.getElementById('v395QuickVoicePick');
      if (cmd.stuHits.length === 1) {
        addV39Target({ lop: cmd.stuHits[0].lop, maHS: cmd.stuHits[0].maHS, hoTen: cmd.stuHits[0].hoTen, isCollective: false });
        if (pickBox) pickBox.classList.add('hidden');
        playVoiceConfirmBeep(true);
        showToast(`Đã gán: ${cmd.stuHits[0].hoTen} (${cmd.stuHits[0].lop})${cmd.matchedRule ? ' • ' + cmd.matchedRule.detail : ''}`, 'ok');
      } else if (cmd.stuHits.length > 1) {
        if (pickBox) {
          pickBox.classList.remove('hidden');
          pickBox.innerHTML = `<div class="text-muted" style="padding:6px 10px;font-size:11.5px;">Có ${cmd.stuHits.length} HS khớp "${esc(spoken)}" — chạm đúng em cần chấm:</div>` +
            cmd.stuHits.map((s, i) => `<div class="v39-drop-row" data-vpi="${i}"><div><b>${esc(s.hoTen)}</b><div class="text-muted" style="font-size:11px;">${esc(s.maHS)}${s.ngaySinh ? ' • ' + esc(s.ngaySinh) : ''}</div></div><span class="pill pill-cyan">${esc(s.lop)}</span></div>`).join('');
          pickBox.querySelectorAll('.v39-drop-row').forEach((el, i) => {
            el.onclick = () => { addV39Target({ lop: cmd.stuHits[i].lop, maHS: cmd.stuHits[i].maHS, hoTen: cmd.stuHits[i].hoTen, isCollective: false }); pickBox.classList.add('hidden'); };
          });
        }
        playVoiceConfirmBeep(true);
      } else if (cmd.cls) {
        addV39Target({ lop: cmd.cls, maHS: 'TT-' + cmd.cls, hoTen: 'Tập thể Chi đoàn ' + cmd.cls, isCollective: true });
        playVoiceConfirmBeep(true);
        showToast(`Đã gán Tập thể ${cmd.cls}${cmd.matchedRule ? ' • ' + cmd.matchedRule.detail : ''}`, 'ok');
      } else { playVoiceConfirmBeep(false); showToast(`Đã nhận: "${spoken}" — hãy kiểm tra lại tên HS / lớp.`, 'warn'); }
      return;
    }

    if (ctx === 'ATT') {
      const targetCls = cmd.cls || (cmd.stuHits[0] ? cmd.stuHits[0].lop : '');
      if (targetCls && document.getElementById('v39AttCls')) { document.getElementById('v39AttCls').value = targetCls; updateV39AttGvcnBanner(); }
      if (cmd.stuHits[0]) V39.attSelected.add(cmd.stuHits[0].maHS);
      if (cmd.matchedRule) pickV39AttRule(cmd.matchedRule.code, cmd.matchedRule.detail, cmd.matchedRule.diem);
      if (cmd.extraNote && !V39.pinnedNoteA) { const an = document.getElementById('v39AttNote'); if (an) { an.value = cmd.raw; flashFieldEl(an); } }
      renderV39AttList(); playVoiceConfirmBeep(true);
      showToast(`Đã gán: ${cmd.stuHits[0] ? (cmd.stuHits[0].hoTen + ' (' + cmd.stuHits[0].lop + ')') : ('Lớp ' + targetCls)}${cmd.matchedRule ? ' • ' + cmd.matchedRule.detail : ''}`, 'ok');
      return;
    }

    if (ctx === 'LEAVE') {
      const targetCls = cmd.cls || (cmd.stuHits[0] ? cmd.stuHits[0].lop : '');
      if (targetCls && document.getElementById('lvClass')) {
        document.getElementById('lvClass').value = targetCls;
        fetchStudentsCached(targetCls, list => {
          const sel = document.getElementById('lvStudent');
          if (sel) {
            sel.innerHTML = list.map(s => `<option value="${esc(s.maHS)}" data-name="${esc(s.hoTen)}">${s.stt}. ${esc(s.hoTen)} (${esc(s.maHS)})</option>`).join('');
            if (cmd.stuHits[0]) { sel.value = cmd.stuHits[0].maHS; flashFieldEl(sel); }
          }
        });
      }
      const mT = normVN(spoken).match(/([1-4]|ca buoi)\s*(tiet)?/);
      if (mT && document.getElementById('lvLessons')) document.getElementById('lvLessons').value = mT[1] === 'ca buoi' ? 'Cả buổi' : (mT[1] + ' tiết');
      const rInp = document.getElementById('lvReason'); if (rInp) { rInp.value = cmd.raw; flashFieldEl(rInp); }
      playVoiceConfirmBeep(true);
      showToast(`Đã điền Xin về: ${cmd.stuHits[0] ? cmd.stuHits[0].hoTen : targetCls}`, 'ok');
      return;
    }

    if (ctx === 'REC') {
      const targetCls = cmd.cls || (cmd.stuHits[0] ? cmd.stuHits[0].lop : '');
      if (targetCls && document.getElementById('recClass')) {
        document.getElementById('recClass').value = targetCls;
        fetchStudentsCached(targetCls, list => {
          if (typeof renderRecStudentBox === 'function') renderRecStudentBox(list);
          if (cmd.stuHits[0]) {
            const cb = document.querySelector(`#recStudentBox .rec-stu-cb[value="${cmd.stuHits[0].maHS}"]`);
            if (cb) { cb.checked = true; if (typeof syncRecSelectedStudents === 'function') syncRecSelectedStudents(); }
          }
        });
      }
      if (cmd.matchedRule && document.getElementById('recRule')) {
        document.getElementById('recRule').value = cmd.matchedRule.code;
        if (typeof onRecRuleChanged === 'function') onRecRuleChanged();
      }
      playVoiceConfirmBeep(true);
      showToast(`Đã điền: ${cmd.stuHits[0] ? cmd.stuHits[0].hoTen : targetCls}${cmd.matchedRule ? ' • ' + cmd.matchedRule.detail : ''}`, 'ok');
    }
  });
}

// ============================================================================
// 7. ĐĂNG NHẬP, TỰ CẬP NHẬT DANH MỤC (CHUẨN NĐ 13) & ĐỊNH DANH CÓ CẢNH BÁO MÁY
// ============================================================================
function saveSessionLocally(res) {
  try {
    const uSrc = (res && res.user) ? res.user : APP.user; if (!uSrc) return;
    const safeUser = Object.assign({}, uSrc); delete safeUser.pin; delete safeUser.pinRaw;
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

async function syncOfflineCatalogV39(silent, forcePublic) {
  if (!navigator.onLine) { if (!silent) showToast('Đang ngoại tuyến — dùng dữ liệu đã lưu trên máy!', 'warn'); return; }
  const isLoggedStaff = !forcePublic && !!(APP.sessionToken && APP.user && APP.user.role !== 'HOC_SINH');
  const action = isLoggedStaff ? 'get_offline_catalog' : 'get_public_catalog';
  if (!silent) showToast(isLoggedStaff ? 'Đang cập nhật 1.045 HS, Sao đỏ & Quy chế...' : 'Đang cập nhật Danh mục Quy chế & 25 Lớp...', 'warn');
  try {
    const res = await fetch(getApiUrl() + '?action=' + action + (!silent ? '&refresh=1' : '') + '&t=' + Date.now(), { method: 'GET', credentials: 'omit', redirect: 'follow', cache: 'no-store' });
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
      }
    }
  } catch (e) { if (!silent) showToast('Không thể cập nhật dữ liệu lúc này.', 'err'); }
}
window.syncOfflineCatalogV37 = syncOfflineCatalogV39;

let loginTapLock = false;
function quickStudentLogin() { document.getElementById('loginPinInput').value = '0000'; doLogin(); }
function doLogin() {
  if (loginTapLock) return;
  const pinInp = document.getElementById('loginPinInput'), pin = pinInp ? pinInp.value.trim() : '', msgEl = document.getElementById('loginMsg');
  if (msgEl) msgEl.textContent = '';
  if (!pin) { if (msgEl) msgEl.textContent = 'Vui lòng nhập Mã PIN / Mật khẩu.'; return; }
  if (pinInp) pinInp.blur();
  loginTapLock = true;
  runServer('verifyPinLogin', [pin], 'Đang xác thực tài khoản...', res => {
    loginTapLock = false;
    if (!res || !res.success) { if (msgEl) msgEl.textContent = (res && res.message) || 'Mã PIN không chính xác.'; return; }
    applyLoginPayload(res);
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('appShell').classList.remove('hidden');
    APP.pendingBcsIdentityAfterPicker = !!res.needsIdentity;
    openThemePicker(true);
  }, () => { loginTapLock = false; });
}

function applyLoginPayload(res) {
  APP.user = res.user; APP.pendingLoginRes = res;
  APP.sessionToken = res.sessionToken || APP.sessionToken || '';
  APP.sysConfig = res.sysConfig || {};
  if (Array.isArray(res.adminIssuers) && res.adminIssuers.length) APP.adminIssuers = res.adminIssuers;
  APP.nowInfo = res.now || { isoDate: todayInfo().iso, dateVN: todayInfo().vn, fullStamp: todayInfo().vn + ' - ' + todayInfo().hhmm };
  APP.currentWeek = res.currentWeek || 'Tuần 16'; APP.currentWeekNum = res.currentWeekNum || 16;
  APP.previousWeek = res.previousWeek || 'Tuần 15'; APP.previousWeekNum = res.previousWeekNum || 15;
  APP.weeks = res.weeks || []; APP.classes = res.classes || []; APP.rules = res.rules || [];
  APP.lockedWeeks = res.lockedWeeks || {}; APP.bcsPositions = res.bcsPositions || ['Sao đỏ 1', 'Sao đỏ 2', 'Bí thư Chi đoàn', 'Lớp trưởng'];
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
  updateDockVisibility(); openHub(0);
}

function initAfterLogin(res) {
  const u = APP.user;
  const isAdmin = u.role === 'ADMIN', isStudent = u.role === 'HOC_SINH', isGuard = u.role === 'BAO_VE', isOnThi = u.role === 'GV_ON_THI';
  const isBcsOrSd = (u.role === 'BAN_CAN_SU' || u.role === 'SAO_DO') && u.scope && u.scope !== 'ALL';

  document.body.classList.toggle('role-hocsinh', isStudent);
  document.getElementById('topUserSub').textContent = `${u.name} • ${u.role}${u.scope && u.scope !== 'ALL' ? ' (' + u.scope + ')' : ''}`;
  document.getElementById('homeGreeting').textContent = `Xin chào, ${u.name}`;
  document.getElementById('homeDateWeekInfo').textContent = `${APP.nowInfo ? APP.nowInfo.fullStamp : ''} • ${APP.currentWeek}`;
  document.getElementById('pwdRemindBanner').classList.toggle('hidden', !res.needsPasswordChange);

  document.querySelectorAll('.admin-only').forEach(el => el.classList.toggle('hidden', !isAdmin));
  document.querySelectorAll('.staff-only').forEach(el => el.classList.toggle('hidden', isStudent));
  ['btnTabAdminManual', 'btnAdminRunPa1', 'btnAdminCleanDupLes'].forEach(id => { const e = document.getElementById(id); if (e) e.classList.toggle('hidden', !isAdmin); });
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

  const optSd = document.getElementById('v39OptCamSd'); if (optSd) optSd.classList.toggle('hidden', !isAdmin);
  const nav2 = document.getElementById('v39NavSecond'), nav2Lbl = document.getElementById('v39NavSecondLbl');
  if (nav2 && nav2Lbl) { nav2Lbl.textContent = isStudent ? 'Đối soát' : 'Hàng đợi'; nav2.onclick = () => openHub(isStudent ? 5 : 10); }
  if (res.classStudents && u.scope) APP.studentsCache[u.scope] = res.classStudents;

  updateUrgentTopBadge(); populateAllDropdowns();
  try { buildLocalIndexes(JSON.parse(localStorage.getItem(K_CATALOG) || 'null')); } catch (e) { buildLocalIndexes(null); }
  renderPinUI(); updateNetworkAndBadges(); switchV39QuickMode('CAM'); openHub(0); updateDockVisibility();
  if (isAdmin && APP.pendingOverwrites.length > 0) showToast(`Có ${APP.pendingOverwrites.length} đề nghị / cảnh báo đang chờ duyệt.`, 'warn');
}

function showSearchCoachmarkOnce() {
  if (!APP.user) return;
  const coach = document.getElementById('v39SearchCoach'), btn = document.getElementById('v39TopSearchBtn');
  if (!coach || !btn) return;
  coach.innerHTML = APP.user.role === 'HOC_SINH'
    ? '<b>Tìm nhanh điểm cá nhân:</b> Chạm kính lúp để gõ/nói tên hoặc Mã HS, quy chế, gương sáng.'
    : '<b>Tìm kiếm Vạn năng:</b> Nói/gõ bất cứ gì: <i>báo cáo</i>, <i>10A1</i>, <i>người tốt</i>, <i>quy chế</i>, <i>thùng rác</i>...';
  coach.classList.remove('hidden'); btn.classList.add('pulse-hint');
  setTimeout(() => { coach.classList.add('hidden'); btn.classList.remove('pulse-hint'); }, 2800);
}

function openBcsIdentityModalWithData(stuList, allowClose) {
  const u = APP.user; if (!u || !u.scope || u.scope === 'ALL') return;
  document.getElementById('bcsIdClassLbl').textContent = u.scope;
  document.getElementById('btnCloseBcsIdModal').classList.toggle('hidden', !allowClose);
  document.getElementById('bcsIdPos').innerHTML = APP.bcsPositions.map(p => `<option value="${esc(p)}">${esc(p)}</option>`).join('');
  document.getElementById('bcsIdStudent').innerHTML = `<option value="">-- Chọn Họ tên lớp ${esc(u.scope)} --</option>` +
    (stuList || []).map(s => `<option value="${esc(s.hoTen)}">${s.stt}. ${esc(s.hoTen)}</option>`).join('');
  document.getElementById('bcsIdCustomName').value = '';
  const warnBox = document.getElementById('bcsDeviceWarnBox'); if (warnBox) warnBox.classList.add('hidden');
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

  const scope = APP.user.scope || 'ALL';
  const owners = getDeviceOwnersMapV395();
  const prevBound = owners[scope] || '';
  const fullDisplay = `${pos} ${scope} - ${finalName}`;

  if (prevBound && normVN(prevBound) !== normVN(finalName)) {
    showToast(`Cảnh báo: Máy này đã gắn tên ${prevBound}. Hệ thống đã ghi nhận và gửi báo cáo bảo mật về Admin!`, 'warn');
    runServer('reportDeviceIdentityMismatchV395', [{
      deviceId: V39.deviceId || 'DEV-UNKNOWN', previousName: prevBound, newName: fullDisplay,
      classScope: scope, userRole: APP.user.role,
      actionContext: 'Đổi tên định danh trên PIN chung lớp ' + scope,
      userAgent: navigator.userAgent || '', escalateToAdmin: true
    }], false);
  }
  recordDeviceOwnerV395(scope, finalName);

  APP.user.name = fullDisplay;
  document.getElementById('topUserSub').textContent = APP.user.name;
  document.getElementById('homeGreeting').textContent = `Xin chào, ${APP.user.name}`;
  saveSessionLocally({});
  closeModal('modalBcsIdentity');
  showToast('Đã định danh: ' + APP.user.name, 'ok');
}

function updateUrgentTopBadge() {
  const btn = document.getElementById('btnAdminUrgentTop'), cntEl = document.getElementById('urgentCountTop');
  if (!APP.user || APP.user.role !== 'ADMIN') { btn.classList.add('hidden'); return; }
  const cnt = (APP.pendingOverwrites || []).length;
  cntEl.textContent = cnt; btn.classList.toggle('hidden', cnt === 0);
}

// ============================================================================
// 8. ĐIỀU HƯỚNG 10 PHÂN HỆ & DROPDOWN
// ============================================================================
function updateDockVisibility(hubNum) {
  const loggedIn = !!(APP.user && APP.user.name), tpEl = document.getElementById('themePickerOverlay');
  const show = loggedIn && (!tpEl || tpEl.classList.contains('hidden'));
  const dock = document.getElementById('v39DockWrap'); if (dock) dock.classList.toggle('hidden', !show);
  if (!show) return;
  const h = hubNum !== undefined ? hubNum : APP.activeHub, isStu = APP.user && APP.user.role === 'HOC_SINH';
  document.getElementById('v39NavHome').classList.toggle('active', h === 0);
  document.getElementById('v39NavSecond').classList.toggle('active', h === (isStu ? 5 : 10));
  document.getElementById('v39NavRank').classList.toggle('active', h === 3);
  document.getElementById('v39NavSettings').classList.toggle('active', h === 6);
}
function openHub(num) {
  if (typeof window.stopProCamera === 'function') window.stopProCamera();
  APP.activeHub = num;
  for (let i = 0; i <= 10; i++) { const sec = document.getElementById('viewHub' + i); if (sec) sec.classList.toggle('hidden', i !== num); }
  updateDockVisibility(num);
  if (typeof updateMobileStickySaveBar === 'function') updateMobileStickySaveBar();
  if (typeof syncSdFloatingBar === 'function') syncSdFloatingBar();
  window.scrollTo(0, 0);
  if (num === 1) { const b = document.querySelector('#hub1Tabs .tab-btn[data-tab="h1Lesson"]'); if (typeof switchHub1Tab === 'function') switchHub1Tab('h1LessonPanel', b); }
  else if (num === 2) { if (typeof loadLaborGloryList === 'function') loadLaborGloryList(); if (typeof loadDvStudents === 'function') loadDvStudents(); }
  else if (num === 3) { if (typeof loadRankingData === 'function') loadRankingData(); }
  else if (num === 4) { if (typeof loadDailyReportData === 'function') loadDailyReportData(); }
  else if (num === 5) { if (typeof initHub5ByRole === 'function') initHub5ByRole(); }
  else if (num === 6) { if (typeof initHub6Admin === 'function') initHub6Admin(); }
  else if (num === 7) { if (typeof openHub7Default === 'function') openHub7Default(); }
  else if (num === 8) { if (typeof loadHub8DocsV32 === 'function') loadHub8DocsV32(); }
  else if (num === 9) { if (typeof renderQuickRulesCatalog === 'function') renderQuickRulesCatalog(); }
  else if (num === 10) renderHub10Queue();
}

function populateAllDropdowns() {
  const curW = APP.currentWeek, curWNum = APP.currentWeekNum, prevW = APP.previousWeek;
  const weekOpts = APP.weeks.map(w => `<option value="${esc(w.name)}">${esc(w.label)}</option>`).join('');
  const dutyWeekOpts = APP.weeks.filter(w => w.num >= 10).map(w => `<option value="${esc(w.name)}">${esc(w.label)}</option>`).join('');

  ['recWeek', 'lesWeek', 'manWeek', 'ldWeek', 'dvWeek', 'rkWeek', 'rkFromW', 'rkToW', 'stWeek', 'stFromW', 'stToW',
   'prWeek', 'prCompareW', 'prFromW', 'prToW', 'laWeek', 'laFromW', 'laToW', 'bwWeek', 'bwFromW', 'bwToW',
   'drWeek', 'drFromW', 'drToW', 'gvWeek', 'gvFromW', 'gvToW', 'asWeek', 'asFromW', 'asToW', 'vnWeek', 'vnFromW', 'vnToW',
   'apStuWeek', 'apWeek', 'cfgRevSyncWeek', 'recalcFromW', 'recalcToW', 'sdRepWeek']
    .forEach(id => { const el = document.getElementById(id); if (el) { el.innerHTML = weekOpts; el.value = curW; } });

  ['rkFromW', 'stFromW', 'prFromW', 'laFromW', 'bwFromW', 'drFromW', 'gvFromW', 'asFromW', 'vnFromW', 'recalcFromW']
    .forEach(id => { const el = document.getElementById(id); if (el) el.value = 'Tuần ' + Math.min(10, curWNum); });
  if (document.getElementById('prCompareW')) document.getElementById('prCompareW').value = prevW;
  if (document.getElementById('sdDutyWeek')) { document.getElementById('sdDutyWeek').innerHTML = dutyWeekOpts; document.getElementById('sdDutyWeek').value = 'Tuần ' + Math.max(10, curWNum); }

  const u = APP.user || {}, isScopedGvcn = u.role === 'GVCN' && u.scope && u.scope !== 'ALL', isScopedBcs = (u.role === 'BAN_CAN_SU' || u.role === 'SAO_DO') && u.scope && u.scope !== 'ALL';
  const allClsOpts = APP.classes.map(c => `<option value="${esc(c.lop)}">${esc(c.lop)} — ${esc(c.gvcn)}</option>`).join('');
  const allWithAll = '<option value="ALL">Toàn trường (25 Chi đoàn)</option>' + allClsOpts;

  ['recClass', 'lesClass', 'lvClass', 'manClass', 'dvClass', 'w19AttClass', 'admStuClass', 'syImportClass', 'sdFormClass', 'bcsFormClass', 'h5bClass'].forEach(id => {
    const el = document.getElementById(id); if (!el) return;
    if (isScopedGvcn && (id === 'recClass' || id === 'lesClass' || id === 'h5bClass')) el.innerHTML = APP.classes.filter(c => c.lop === u.scope).map(c => `<option value="${esc(c.lop)}">${esc(c.lop)} — ${esc(c.gvcn)}</option>`).join('');
    else if (isScopedBcs && (id === 'sdFormClass' || id === 'bcsFormClass' || id === 'h5bClass')) el.innerHTML = APP.classes.filter(c => c.lop === u.scope).map(c => `<option value="${esc(c.lop)}">${esc(c.lop)} — ${esc(c.gvcn)}</option>`).join('');
    else { el.innerHTML = allClsOpts; if (isScopedBcs && (id === 'recClass' || id === 'lesClass')) el.value = u.scope; }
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
  const btvCls = document.getElementById('btvFormClass'); if (btvCls) btvCls.innerHTML = '<option value="Giáo viên">Giáo viên / Cán bộ Đoàn trường</option>' + allClsOpts;
  const issSel = document.getElementById('docSignIssuerSel');
  if (issSel) {
    issSel.innerHTML = (APP.adminIssuers || []).map((ad, idx) => `<option value="${idx}">${esc(ad.name)} (${esc(ad.title)})</option>`).join('');
    const myIdx = (APP.adminIssuers || []).findIndex(a => String(u.name || '').toUpperCase().indexOf(a.name) >= 0);
    if (myIdx >= 0) issSel.value = String(myIdx);
  }
  const today = getTodayIso(), thisM = getThisMonthYM(), nowT = getNowTimeHHMM();
  ['v39QuickDate', 'v39AttDate', 'recDate', 'lesDate', 'lvDate', 'dvFromDate', 'dvToDate', 'rkDate', 'stDate', 'laDate', 'bwDate', 'drDate', 'gvDate', 'vnDate', 'sdDutyDate', 'sdAttDate', 'sdRepDate', 'docUpDate', 'h5bDate'].forEach(id => { const el = document.getElementById(id); if (el) el.value = today; });
  ['apDate', 'apStuDate'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  ['stMonth', 'laMonth', 'bwMonth', 'drMonth', 'gvMonth', 'vnMonth', 'sdExportMonth', 'sdRepMonth'].forEach(id => { const el = document.getElementById(id); if (el) el.value = thisM; });
  ['v39QuickTime', 'recTime', 'lvTime', 'sdAttTime'].forEach(id => { const el = document.getElementById(id); if (el) el.value = nowT; });
}
// === HẾT PHẦN 4B-1 — DÁN TIẾP PHẦN 4B-2 (PHẦN CUỐI app-core.js) NGAY DƯỚI DÒNG NÀY ===
// ============================================================================
// 9. CHẤM NHANH 4 CHẾ ĐỘ (CHỤP/QUÉT -> NHẬP NHANH -> ĐIỂM DANH -> TÌM NHANH)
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

function loadSavedPinsV39() {
  try {
    const saved = JSON.parse(localStorage.getItem(K_PIN) || 'null');
    V39.pinnedRules = (Array.isArray(saved) && saved.length > 0) ? saved : [{ code: '2001', detail: 'Đi học trễ', diem: -2 }];
  } catch (e) { V39.pinnedRules = [{ code: '2001', detail: 'Đi học trễ', diem: -2 }]; }
}
function savePinsV39() { try { localStorage.setItem(K_PIN, JSON.stringify(V39.pinnedRules)); } catch (e) {} renderPinUI(); }
function resetV39PinDefault() { V39.pinnedRules = [{ code: '2001', detail: 'Đi học trễ', diem: -2 }]; savePinsV39(); renderV39PinList(); showToast('Đã đặt mặc định ghim lỗi: Đi học trễ (-2đ).', 'ok'); }
function openV39PinPicker() { renderV39PinList(); openModal('modalV39PinPicker'); }
function toggleV39PinRule(code, detail, diem) {
  const idx = V39.pinnedRules.findIndex(x => x.code === String(code) && x.detail === detail);
  if (idx >= 0) V39.pinnedRules.splice(idx, 1); else V39.pinnedRules.push({ code: String(code), detail, diem: Number(diem) || 0 });
  savePinsV39(); renderV39PinList();
}
function renderV39PinList() {
  const tags = document.getElementById('v39PinPickedTags'), box = document.getElementById('v39PinRuleList');
  if (tags) tags.innerHTML = V39.pinnedRules.map((r, i) => `<span class="v39-tag ${r.diem < 0 ? 'neg' : 'pos'}" onclick="V39.pinnedRules.splice(${i},1);savePinsV39();renderV39PinList();">${esc(r.detail)} (${r.diem > 0 ? '+' : ''}${r.diem}đ) ✕</span>`).join('');
  if (!box) return;
  const q = (document.getElementById('v39PinSearchInp') || {}).value || '';
  const res = q.trim() ? searchRulesSmartV39(q, 45) : { items: V39.searchableRules.slice(0, 45) };
  box.innerHTML = res.items.map(it => {
    const active = V39.pinnedRules.some(x => x.code === it.code && x.detail === it.detail);
    return `<div class="stu-item ${active ? 'selected' : ''}" onclick="toggleV39PinRule('${esc(it.code)}','${esc(it.detail).replace(/'/g, "\\'")}',${it.diem})"><span style="flex:1;"><b>[${esc(it.code)}]</b> ${esc(it.detail)}</span><b class="${it.diem < 0 ? 'text-err' : 'text-ok'}">${it.diem > 0 ? '+' : ''}${it.diem}đ</b></div>`;
  }).join('') || '<div class="text-muted text-center" style="padding:10px;">Không thấy nội dung phù hợp.</div>';
}
function renderPinUI() {
  const bar = document.getElementById('v39ActivePinBar'), tile = document.getElementById('v39TilePin'), sub = document.getElementById('v39TilePinSub');
  const has = V39.pinnedRules.length > 0;
  if (bar) {
    bar.classList.toggle('hidden', !has);
    if (has) bar.innerHTML = `<div class="flex" style="min-width:0;flex:1;color:var(--primary-dark);">${SVG_V39.pin(15)}<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><b>Đang ghim:</b> ${esc(V39.pinnedRules.map(x => `[${x.code}] ${x.detail}`).join(' + '))}</span></div><button type="button" class="v39-clear-mini" onclick="openV39PinPicker()">Đổi lỗi</button>`;
  }
  if (tile) tile.classList.toggle('pinned-on', has);
  if (sub) sub.textContent = has ? V39.pinnedRules[0].detail : 'Chưa ghim lỗi';
}

function renderV39CamOverrideChips() {
  const box = document.getElementById('v39CamOverrideChips'); if (!box) return;
  const picks = [
    { code: '2003', detail: 'Không đeo bảng tên / Thiếu bảng tên', short: 'Bảng tên (-3đ)', diem: -3 },
    { code: '2003', detail: 'Đi dép lê / Đạp quai hậu / Sai giày dép', short: 'Dép lê (-3đ)', diem: -3 },
    { code: '2006', detail: 'Không đội mũ bảo hiểm / Không cài quai', short: 'ATGT (-15đ)', diem: -15 },
    { code: '2019', detail: 'Sử dụng điện thoại trong giờ học', short: 'Dùng ĐT (-20đ)', diem: -20 },
    { code: '3001', detail: 'Nhặt của rơi trả lại người mất', short: '+ Người tốt VT', diem: 10 }
  ];
  box.innerHTML = picks.map(c => `<span class="chip ${c.diem < 0 ? 'minus' : 'plus'}" onclick="setV39CamOverrideRule('${c.code}','${esc(c.detail).replace(/'/g, "\\'")}',${c.diem})">${esc(c.short)}</span>`).join('');
}
function setV39CamOverrideRule(code, detail, diem) {
  V39.camOverrideRule = { code: String(code), detail, diem: Number(diem) || 0 };
  const tag = document.getElementById('v39CamOverrideTag');
  if (tag) tag.innerHTML = `<span class="v39-tag ${diem < 0 ? 'neg' : 'pos'}" onclick="clearV39CamOverride()">Áp dụng lượt quét: [${esc(code)}] ${esc(detail)} (${diem > 0 ? '+' : ''}${diem}đ) ✕</span>`;
  const inp = document.getElementById('v39CamOverrideInp'); if (inp) inp.value = '';
  const drop = document.getElementById('v39CamOverrideDrop'); if (drop) drop.classList.add('hidden');
}
function clearV39CamOverride() { V39.camOverrideRule = null; const tag = document.getElementById('v39CamOverrideTag'); if (tag) tag.innerHTML = ''; }
function onV39CamOverrideInput() {
  const raw = (document.getElementById('v39CamOverrideInp') || {}).value || '', drop = document.getElementById('v39CamOverrideDrop');
  if (!drop) return; if (!raw.trim()) { drop.classList.add('hidden'); return; }
  const res = searchRulesSmartV39(raw, 25); drop.classList.remove('hidden');
  if (!res.items.length) { drop.innerHTML = `<div class="text-muted text-center" style="padding:9px;">Không thấy mục điểm khớp "${esc(raw)}"</div>`; return; }
  drop.innerHTML = res.items.map((r, i) => `<div class="v39-drop-row" data-coi="${i}"><div><b>${esc(r.detail)}</b><div class="text-muted" style="font-size:11px;">[${esc(r.code)}] ${esc(r.nhom)}</div></div><span class="pill ${r.diem > 0 ? 'pill-green' : (r.diem < 0 ? 'pill-red' : 'pill-cyan')}">${r.diem > 0 ? '+' : ''}${r.diem}đ</span></div>`).join('');
  drop.querySelectorAll('.v39-drop-row').forEach((el, i) => { el.onclick = () => setV39CamOverrideRule(res.items[i].code, res.items[i].detail, res.items[i].diem); });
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
  drop.querySelectorAll('.v39-drop-row').forEach((el, i) => { el.onclick = () => { inp.value = ''; drop.classList.add('hidden'); handleScannedStudentV39(hits[i], 'Gõ 4 số'); }; });
}

function handleScannedStudentV39(st, sourceTag, modeOverride) {
  if (!st) return false;
  V39.lastScannedStu = st;
  const mode = modeOverride || (document.getElementById('v39CamModeSel') || {}).value || 'PIN', td = todayInfo();
  if (mode === 'SAO_DO_ATT') {
    const sdMatch = V39.saoDoRoster.find(m => String(m.maHS || '') === st.maHS || (m.lop === st.lop && normVN(m.hoTen) === normVN(st.hoTen)));
    const cutOn = toMins((V39.saoDoCfg && V39.saoDoCfg.ontimeCutoff) || '06:40'), cutLate = toMins((V39.saoDoCfg && V39.saoDoCfg.lateAfter) || '06:45'), curM = toMins(td.hhmm);
    const pts = (curM >= 0 && curM <= cutOn) ? 5 : 0;
    const tier = pts > 0 ? 'Đúng giờ (+5đ)' : (curM <= cutLate ? 'Sát giờ (0đ)' : 'Trễ trực (0đ)');
    enqueueV39Batch([{ lop: st.lop, maHS: st.maHS, hoTen: st.hoTen, chucDanh: sdMatch ? (sdMatch.chucDanh || 'Sao đỏ') : 'Sao đỏ', isCollective: false }], [{ code: 'SD_ATT', detail: 'Điểm danh Sao đỏ — ' + tier, diem: pts }], td.iso, td.hhmm, 'Quét QR', 'SAO_DO_ATTENDANCE');
    showToast(`${st.hoTen} (${st.lop}) — ${tier} lúc ${td.hhmm}`, 'ok');
    if (navigator.onLine && V39.autoSync) setTimeout(() => syncV39QueueAll(true), 400);
    return true;
  }
  if (mode === 'ADD_TO_BATCH') {
    addV39Target({ lop: st.lop, maHS: st.maHS, hoTen: st.hoTen, isCollective: false });
    showToast(`Đã thêm ${st.hoTen} (${st.lop}) vào Nhập nhanh (tổng ${V39.targets.length} em)!`, 'ok'); return true;
  }
  if (mode === 'SHEET' && !V39.camOverrideRule) { v39OpenCardSheetForStudent(st); return true; }
  const rulesToUse = getActiveRulesForScanV39();
  enqueueV39Batch([{ lop: st.lop, maHS: st.maHS, hoTen: st.hoTen, isCollective: false }], rulesToUse, td.iso, td.hhmm, sourceTag || 'Quét thẻ', 'DISCIPLINE');
  showToast(`Đã ghi [${rulesToUse.map(r => r.detail).join(', ')}] cho ${st.hoTen} (${st.lop})!`, 'ok');
  if (navigator.onLine && V39.autoSync) setTimeout(() => syncV39QueueAll(true), 500);
  return true;
}

function v39OpenCardSheetForStudent(st) {
  if (!st) return; V39.lastScannedStu = st;
  document.getElementById('v39SheetStuTitle').textContent = `${st.hoTen} • ${st.lop}`;
  document.getElementById('v39SheetStuMeta').innerHTML = `Mã VnEdu: <b>${esc(st.maHS)}</b> • Ngày sinh: <b class="text-royal">${esc(st.ngaySinh || '---')}</b> • GVCN: <b>${esc(st.gvcn || '---')}</b>`;
  const quick = [
    { code: '2001', detail: 'Đi học trễ', diem: -2 }, { code: '2003', detail: 'Không đeo bảng tên / Thiếu bảng tên', diem: -3 },
    { code: '2003', detail: 'Không sơ vin (không bỏ áo vào quần)', diem: -3 }, { code: '2003', detail: 'Đi dép lê / Đạp quai hậu / Sai giày dép', diem: -3 },
    { code: '2006', detail: 'Không đội mũ bảo hiểm / Không cài quai', diem: -15 }, { code: '2019', detail: 'Sử dụng điện thoại trong giờ học', diem: -20 },
    { code: '2017', detail: 'Nói tục, chửi thề trong lớp học / sân trường', diem: -10 }, { code: '1007', detail: 'Nghỉ học có phép buổi sáng (SP)', diem: -2 },
    { code: '1009', detail: 'Nghỉ học không phép buổi sáng (SK)', diem: -5 }, { code: '3001', detail: 'Nhặt của rơi trả lại người mất', diem: 10 }
  ];
  document.getElementById('v39SheetQuickChips').innerHTML = quick.map(c => `<span class="chip ${c.diem < 0 ? 'minus' : 'plus'}" onclick="saveOneTapCardSheet('${c.code}','${esc(c.detail).replace(/'/g, "\\'")}',${c.diem})">${esc(c.detail)} (${c.diem > 0 ? '+' : ''}${c.diem}đ)</span>`).join('');
  openModal('v39CardSheetBg');
}
function saveOneTapCardSheet(code, detail, diem) {
  const st = V39.lastScannedStu; if (!st) return; const td = todayInfo();
  enqueueV39Batch([{ lop: st.lop, maHS: st.maHS, hoTen: st.hoTen, isCollective: false }], [{ code, detail, diem }], td.iso, td.hhmm, 'Đọc thẻ V39.5', 'DISCIPLINE');
  closeModal('v39CardSheetBg'); showToast(`Đã ghi [${detail}] cho ${st.hoTen} (${st.lop})!`, 'ok');
  if (navigator.onLine && V39.autoSync) setTimeout(() => syncV39QueueAll(true), 400);
}
function addScannedStuToQuickBox() { const st = V39.lastScannedStu; if (!st) return; closeModal('v39CardSheetBg'); addV39Target({ lop: st.lop, maHS: st.maHS, hoTen: st.hoTen, isCollective: false }); switchV39QuickMode('QUICK'); }

// Nhập nhanh + 2 nút Lưu Hàng đợi / Lưu & Gửi ngay
function renderV39Targets() {
  document.getElementById('v39TgtCnt').textContent = V39.targets.length;
  document.getElementById('v39TgtTags').innerHTML = V39.targets.map((t, i) => `<span class="v39-tag" onclick="removeV39Target(${i})">${esc(t.isCollective ? ('Tập thể ' + t.lop) : (t.hoTen + ' • ' + t.lop))} ✕</span>`).join('');
}
function removeV39Target(i) { V39.targets.splice(i, 1); renderV39Targets(); }
function clearV39Targets() { V39.targets = []; renderV39Targets(); }
function addV39Target(obj) { if (!V39.targets.some(x => x.lop === obj.lop && x.maHS === obj.maHS)) { V39.targets.push(obj); renderV39Targets(); } }
function onV39TgtInput(expandMore) {
  const raw = (document.getElementById('v39TgtInp') || {}).value || '', drop = document.getElementById('v39TgtDrop');
  if (!drop) return; const q = normVN(raw); if (q.length < 1) { drop.classList.add('hidden'); V39.tgtLimit = 30; return; }
  if (!expandMore) V39.tgtLimit = 30;
  const hits = [], qNoSp = q.replace(/\s+/g, '');
  (APP.classes || []).filter(c => normVN(c.lop).indexOf(qNoSp) >= 0 || normVN(c.gvcn).indexOf(q) >= 0).slice(0, 4).forEach(c => {
    hits.push({ lop: c.lop, maHS: 'TT-' + c.lop, hoTen: 'Tập thể Chi đoàn ' + c.lop, isCollective: true, sub: 'GVCN: ' + c.gvcn });
  });
  const sRes = searchStudentsSmartV39(raw, V39.tgtLimit);
  sRes.items.forEach(s => hits.push({ lop: s.lop, maHS: s.maHS, hoTen: s.hoTen, isCollective: false, sub: 'Mã: ' + s.maHS + (s.ngaySinh ? (' • NS: ' + s.ngaySinh) : '') }));
  drop.classList.remove('hidden');
  if (!hits.length) { drop.innerHTML = `<div class="text-muted text-center" style="padding:10px;">Không tìm thấy "${esc(raw)}"</div>`; return; }
  const moreBtn = sRes.total > sRes.items.length ? `<button type="button" class="v39-drop-more" onclick="V39.tgtLimit+=30;onV39TgtInput(true)">Xem thêm (+${sRes.total - sRes.items.length} HS)</button>` : '';
  drop.innerHTML = hits.map((h, i) => `<div class="v39-drop-row" data-ti="${i}"><div><b>${esc(h.hoTen)}</b><div class="text-muted" style="font-size:11px;">${esc(h.sub)}</div></div><span class="pill pill-cyan">${esc(h.lop)}</span></div>`).join('') + moreBtn;
  drop.querySelectorAll('.v39-drop-row').forEach((el, i) => { el.onclick = () => { addV39Target(hits[i]); const inp = document.getElementById('v39TgtInp'); inp.value = ''; drop.classList.add('hidden'); inp.focus(); }; });
}

function renderV39Rules() {
  document.getElementById('v39RuleCnt').textContent = V39.rules.length;
  document.getElementById('v39RuleTags').innerHTML = V39.rules.map((r, i) => `<span class="v39-tag ${r.diem > 0 ? 'pos' : (r.diem < 0 ? 'neg' : '')}" onclick="removeV39Rule(${i})">${esc(r.detail)} (${r.diem > 0 ? '+' : ''}${r.diem}đ) ✕</span>`).join('');
}
function removeV39Rule(i) { V39.rules.splice(i, 1); renderV39Rules(); }
function clearV39Rules() { V39.rules = []; renderV39Rules(); }
function addV39Rule(code, detail) {
  const base = V39.rulesByCode.get(String(code)) || { code: String(code), ten: detail, diem: 0 }, det = detail || base.ten;
  if (!V39.rules.some(x => x.code === base.code && x.detail === det)) { V39.rules.push({ code: base.code, detail: det, diem: base.diem }); renderV39Rules(); }
}
function renderQuickRuleChipsV39() {
  const box = document.getElementById('v39QuickRuleChips'); if (!box) return;
  const html = QUICK_RULE_CHIPS_V39.map(sc => {
    if (sc.isPlus && !V39.showBonusChips) return '';
    const base = V39.rulesByCode.get(sc.code), pts = base ? base.diem : (sc.isPlus ? 10 : -2);
    return `<span class="chip ${pts > 0 ? 'plus' : (pts < 0 ? 'minus' : '')}" onclick="addV39Rule('${esc(sc.code)}','${esc(sc.detail).replace(/'/g, "\\'")}')">${esc(sc.short)}</span>`;
  }).join('');
  box.innerHTML = html + `<span class="chip" onclick="V39.showBonusChips=!V39.showBonusChips;renderQuickRuleChipsV39()">${V39.showBonusChips ? 'Thu gọn điểm cộng ▴' : '+ Điểm cộng ▾'}</span>`;
}
function onV39RuleInput(expandMore) {
  const raw = (document.getElementById('v39RuleInp') || {}).value || '', drop = document.getElementById('v39RuleDrop');
  if (!drop) return; if (!raw.trim()) { drop.classList.add('hidden'); V39.ruleLimit = 30; return; }
  if (!expandMore) V39.ruleLimit = 30;
  const res = searchRulesSmartV39(raw, V39.ruleLimit); drop.classList.remove('hidden');
  if (!res.items.length) { drop.innerHTML = `<div class="text-muted text-center" style="padding:10px;">Không thấy mục điểm khớp "${esc(raw)}"</div>`; return; }
  const moreBtn = res.total > res.items.length ? `<button type="button" class="v39-drop-more" onclick="V39.ruleLimit+=30;onV39RuleInput(true)">Xem thêm (+${res.total - res.items.length} mục)</button>` : '';
  drop.innerHTML = res.items.map((r, i) => `<div class="v39-drop-row" data-ri="${i}"><div><b>${esc(r.detail)}</b><div class="text-muted" style="font-size:11px;">[${esc(r.code)}] ${esc(r.nhom)}</div></div><span class="pill ${r.diem > 0 ? 'pill-green' : (r.diem < 0 ? 'pill-red' : 'pill-cyan')}">${r.diem > 0 ? '+' : ''}${r.diem}đ</span></div>`).join('') + moreBtn;
  drop.querySelectorAll('.v39-drop-row').forEach((el, i) => { el.onclick = () => { addV39Rule(res.items[i].code, res.items[i].detail); const inp = document.getElementById('v39RuleInp'); inp.value = ''; drop.classList.add('hidden'); inp.focus(); }; });
}
function setV39DateOffset(off) {
  const d = new Date(); d.setDate(d.getDate() + off); const p = n => String(n).padStart(2, '0');
  const el = document.getElementById('v39QuickDate'); if (el) el.value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function submitV39SmartSave(queueOnly) {
  if (!queueOnly && V39.inFlightSave) { showToast('Đang gửi dữ liệu, vui lòng chờ 1 giây...', 'warn'); return; }
  if (!V39.targets.length) { showToast('Vui lòng chọn ít nhất 1 học sinh hoặc tập thể lớp.', 'warn'); return; }
  if (!V39.rules.length) { showToast('Vui lòng chọn ít nhất 1 nội dung cộng/trừ.', 'warn'); return; }

  const isoDate = (document.getElementById('v39QuickDate') || {}).value || todayInfo().iso;
  const hhmm = (document.getElementById('v39QuickTime') || {}).value || todayInfo().hhmm;
  const qn = document.getElementById('v39QuickNote');
  const note = (qn ? qn.value : '').trim();
  const targetsSnap = V39.targets.slice(), rulesSnap = V39.rules.slice();

  const clearAfter = () => {
    V39.targets = []; renderV39Targets();
    if (!V39.pinnedNoteQ) {
      V39.rules = []; renderV39Rules();
      if (qn) qn.value = '';
      const h = document.getElementById('v395NoteSemanticHintQ'); if (h) h.classList.add('hidden');
    }
  };

  if (queueOnly || !navigator.onLine) {
    enqueueV39Batch(targetsSnap, rulesSnap, isoDate, hhmm, note, 'DISCIPLINE');
    clearAfter();
    playVoiceConfirmBeep(true);
    showToast(queueOnly ? `Đã lưu vào Hàng đợi (${V39.queue.length} phiếu) — nhập tiếp HS khác ngay!` : 'Đang mất mạng — đã lưu Hàng đợi, sẽ tự gửi khi có sóng!', 'ok');
    return;
  }

  V39.inFlightSave = true; const btn = document.getElementById('v39BtnSmartSave'); if (btn) btn.disabled = true;
  const payload = { clientTxId: 'QB395_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6), userName: APP.user.name, userRole: APP.user.role, week: findWeekLocal(isoDate), capturedDate: isoToVN(isoDate), capturedTime: hhmm, targets: targetsSnap, rules: rulesSnap, note };
  runServer('submitQuickBatchV37', [payload], 'Đang lưu & gửi dữ liệu...', res => {
    V39.inFlightSave = false; if (btn) btn.disabled = false;
    if (res && res.success) {
      showToast(res.message || 'Đã lưu & gửi thành công!', 'ok');
      if (res.writtenRows && res.writtenRows.length) showUndoBanner(res, res.message);
      V39.history.unshift({ dateVN: payload.capturedDate, timeHHMM: hhmm, targets: targetsSnap, rules: rulesSnap, syncedAt: todayInfo().hhmm });
      try { localStorage.setItem(K_HISTORY, JSON.stringify(V39.history.slice(0, 80))); } catch (e) {}
      clearAfter();
    } else showToast((res && res.message) || 'Máy chủ từ chối.', 'err');
  }, () => {
    V39.inFlightSave = false; if (btn) btn.disabled = false;
    enqueueV39Batch(targetsSnap, rulesSnap, isoDate, hhmm, note, 'DISCIPLINE');
    clearAfter(); showToast('Sóng yếu — đã tự lưu vào Hàng đợi!', 'warn');
  });
}

// Điểm danh lớp + Ghi chú ghim + 2 nút Lưu
const ATT_QUICK_CHIPS_V39 = [
  { code: '1007', detail: 'Nghỉ học có phép buổi sáng (SP)', lbl: 'CP Sáng (-2đ)', diem: -2 },
  { code: '1009', detail: 'Nghỉ học không phép buổi sáng (SK)', lbl: 'KP Sáng (-5đ)', diem: -5 },
  { code: '1006', detail: 'Trốn tiết / Bỏ tiết học', lbl: 'Trốn tiết (-5đ)', diem: -5 },
  { code: '2001', detail: 'Đi học trễ', lbl: 'Đi trễ (-2đ)', diem: -2 },
  { code: '2007', detail: 'Tập thể lớp vệ sinh bẩn / Chưa đổ rác', lbl: 'Vệ sinh bẩn (-5đ)', diem: -5 },
  { code: '1001', detail: 'Vắng có giấy xác nhận của Bệnh viện (Miễn trừ 0đ)', lbl: 'Miễn BV (0đ)', diem: 0 },
  { code: '1003', detail: 'Vắng làm nhiệm vụ trường / Đoàn / HSG (Miễn trừ 0đ)', lbl: 'Miễn NV (0đ)', diem: 0 }
];
function initV39AttClassDropdown() {
  const sel = document.getElementById('v39AttCls'); if (!sel || !APP.classes.length) return;
  const def = sel.value || ((APP.user && APP.user.scope && APP.user.scope !== 'ALL') ? APP.user.scope : APP.classes[0].lop);
  sel.innerHTML = APP.classes.map(c => `<option value="${esc(c.lop)}" ${c.lop === def ? 'selected' : ''}>${esc(c.lop)} — ${esc(c.gvcn)}</option>`).join('');
  updateV39AttGvcnBanner(); renderV39AttRuleChips();
}
function updateV39AttGvcnBanner() {
  const cls = (document.getElementById('v39AttCls') || {}).value, cObj = (APP.classes || []).find(c => c.lop === cls), el = document.getElementById('v39AttGvcnLbl');
  if (el && cObj) el.innerHTML = `Lớp <b>${esc(cObj.lop)}</b> • GVCN: <b class="text-royal">${esc(cObj.gvcn)}</b>`;
}
function onV39AttClassChanged() { V39.attSelected.clear(); updateV39AttGvcnBanner(); renderV39AttList(); }
function startV39VoiceClassSelect(btn) {
  startUniversalVoice(null, btn, (spoken, isFinal) => {
    const q = normVN(spoken).replace(/\s+/g, ''), qFull = normVN(spoken);
    const hit = (APP.classes || []).find(c => normVN(c.lop) === q || normVN(c.gvcn).indexOf(qFull) >= 0) || (APP.classes || []).find(c => normVN(c.lop).indexOf(q) >= 0);
    if (hit) { const sel = document.getElementById('v39AttCls'); if (sel) { sel.value = hit.lop; onV39AttClassChanged(); } if (isFinal) showToast(`Đã chuyển sang ${hit.lop} — GVCN: ${hit.gvcn}`, 'ok'); }
    else if (isFinal) showToast(`Chưa khớp lớp "${spoken}".`, 'warn');
  });
}
function renderV39AttRuleChips() {
  const box = document.getElementById('v39AttRuleChips'); if (!box) return;
  box.innerHTML = ATT_QUICK_CHIPS_V39.map(c => `<span class="chip ${V39.attRule && V39.attRule.code === c.code && V39.attRule.detail === c.detail ? 'active' : ''}" onclick="pickV39AttRule('${c.code}','${esc(c.detail).replace(/'/g, "\\'")}',${c.diem})">${esc(c.lbl)}</span>`).join('');
  updateV39AttTargetBar();
}
function pickV39AttRule(code, detail, diem) {
  V39.attRule = { code: String(code), detail, diem: Number(diem) || 0 };
  const inp = document.getElementById('v39AttRuleInp'); if (inp) inp.value = '';
  const drop = document.getElementById('v39AttRuleDrop'); if (drop) drop.classList.add('hidden');
  renderV39AttRuleChips();
}
function onV39AttRuleInput() {
  const raw = (document.getElementById('v39AttRuleInp') || {}).value || '', drop = document.getElementById('v39AttRuleDrop');
  if (!drop) return; if (!raw.trim()) { drop.classList.add('hidden'); return; }
  const res = searchRulesSmartV39(raw, 25); drop.classList.remove('hidden');
  drop.innerHTML = res.items.map((r, i) => `<div class="v39-drop-row" data-ari="${i}"><div><b>${esc(r.detail)}</b><div class="text-muted" style="font-size:11px;">[${esc(r.code)}] ${esc(r.nhom)}</div></div><span class="pill ${r.diem > 0 ? 'pill-green' : (r.diem < 0 ? 'pill-red' : 'pill-cyan')}">${r.diem > 0 ? '+' : ''}${r.diem}đ</span></div>`).join('') || '<div class="text-muted text-center" style="padding:9px;">Không thấy mục điểm phù hợp.</div>';
  drop.querySelectorAll('.v39-drop-row').forEach((el, i) => { el.onclick = () => pickV39AttRule(res.items[i].code, res.items[i].detail, res.items[i].diem); });
}
function updateV39AttTargetBar() {
  const cls = (document.getElementById('v39AttCls') || {}).value || '', bar = document.getElementById('v39AttTargetBar'), pinBox = document.getElementById('v39AttPinnedTags');
  const r = V39.attRule || { code: '1007', detail: 'Nghỉ có phép sáng', diem: -2 }, cnt = V39.attSelected.size;
  if (bar) bar.innerHTML = `<span>${cnt === 0 ? `Mặc định: <b class="text-royal">Tập thể Chi đoàn ${esc(cls)}</b>` : `Đã chọn: <b class="text-ok">${cnt} học sinh</b> (${esc(cls)})`} • <b>[${esc(r.code)}] ${esc(r.detail)} (${r.diem > 0 ? '+' : ''}${r.diem}đ)</b></span>` + (cnt > 0 ? '<button type="button" class="v39-clear-mini" onclick="V39.attSelected.clear();renderV39AttList()">Về Tập thể lớp</button>' : '');
  if (pinBox) pinBox.innerHTML = cnt === 0 ? '' : V39.studentsFlat.filter(s => s.lop === cls && V39.attSelected.has(s.maHS)).map(s => `<span class="v39-tag" onclick="toggleV39Att('${esc(s.maHS)}')">${esc(s.hoTen)} ✕</span>`).join('');
}
function renderV39AttList() {
  const cls = (document.getElementById('v39AttCls') || {}).value, q = normVN((document.getElementById('v39AttFilter') || {}).value || ''), box = document.getElementById('v39AttList');
  if (!box || !cls) return; updateV39AttTargetBar();
  const list = V39.studentsFlat.filter(s => s.lop === cls && (!q || s.nName.indexOf(q) >= 0 || s.maHS.indexOf(q) >= 0));
  box.innerHTML = !list.length ? `<div class="text-muted text-center" style="padding:12px;">Chưa có DS lớp ${esc(cls)} — bấm <b>Cập nhật DS</b>.</div>`
    : list.map((s, idx) => `<label class="stu-item ${V39.attSelected.has(s.maHS) ? 'selected' : ''}"><input type="checkbox" ${V39.attSelected.has(s.maHS) ? 'checked' : ''} onchange="toggleV39Att('${esc(s.maHS)}')"><span style="flex:1;">${idx + 1}. ${esc(s.hoTen)}</span><span class="text-muted" style="font-size:11px;">${esc(s.maHS)}</span></label>`).join('');
}
function toggleV39Att(ma) { if (V39.attSelected.has(ma)) V39.attSelected.delete(ma); else V39.attSelected.add(ma); renderV39AttList(); }

function submitV39ClassAttSmart(queueOnly) {
  if (!queueOnly && V39.inFlightSave) return;
  const cls = (document.getElementById('v39AttCls') || {}).value; if (!cls) return;
  const picked = V39.studentsFlat.filter(s => s.lop === cls && V39.attSelected.has(s.maHS));
  const targets = picked.length > 0 ? picked.map(s => ({ lop: s.lop, maHS: s.maHS, hoTen: s.hoTen, isCollective: false })) : [{ lop: cls, maHS: 'TT-' + cls, hoTen: 'Tập thể Chi đoàn ' + cls, isCollective: true }];
  const rule = V39.attRule || { code: '1007', detail: 'Nghỉ học có phép buổi sáng (SP)', diem: -2 };
  const iso = (document.getElementById('v39AttDate') || {}).value || todayInfo().iso, hhmm = todayInfo().hhmm;
  const an = document.getElementById('v39AttNote'), note = (an ? an.value : '').trim();

  V39.attSelected.clear(); renderV39AttList();
  if (!V39.pinnedNoteA && an) an.value = '';

  if (queueOnly || !navigator.onLine) {
    enqueueV39Batch(targets, [rule], iso, hhmm, note, 'DISCIPLINE');
    playVoiceConfirmBeep(true);
    showToast(queueOnly ? `Đã lưu vào Hàng đợi (${V39.queue.length} phiếu)!` : 'Đang mất mạng — đã lưu Hàng đợi!', 'ok');
    return;
  }
  V39.inFlightSave = true; const btn = document.getElementById('v39BtnAttSmartSave'); if (btn) btn.disabled = true;
  runServer('submitQuickBatchV37', [{
    clientTxId: 'ATT395_' + Date.now(), userName: APP.user.name, userRole: APP.user.role,
    week: findWeekLocal(iso), capturedDate: isoToVN(iso), capturedTime: hhmm,
    modeTab: /^100[1-9]$/.test(rule.code) ? '2_DIEM_DANH' : '3_CAP_NHAT_DOT_XUAT', targets, rules: [rule], note
  }], 'Đang lưu & gửi...', res => {
    V39.inFlightSave = false; if (btn) btn.disabled = false;
    if (res && res.success) {
      showToast(res.message, 'ok');
      if (res.writtenRows && res.writtenRows.length) showUndoBanner(res, res.message);
      V39.history.unshift({ dateVN: isoToVN(iso), timeHHMM: hhmm, targets, rules: [rule], syncedAt: todayInfo().hhmm });
      try { localStorage.setItem(K_HISTORY, JSON.stringify(V39.history.slice(0, 80))); } catch (e) {}
    } else showToast((res && res.message) || 'Lỗi lưu.', 'err');
  }, () => {
    V39.inFlightSave = false; if (btn) btn.disabled = false;
    enqueueV39Batch(targets, [rule], iso, hhmm, note, 'DISCIPLINE');
    showToast('Sóng yếu — đã tự lưu Hàng đợi!', 'warn');
  });
}

// ============================================================================
// 10. HÀNG ĐỢI OFFLINE (TÌM VOICE • SỬA/XÓA TỪNG PHIẾU • THÙNG RÁC CỤC BỘ 24H)
// ============================================================================
function loadQueueAndHistory() {
  try { V39.queue = JSON.parse(localStorage.getItem(K_QUEUE) || '[]'); } catch (e) { V39.queue = []; }
  try { V39.history = JSON.parse(localStorage.getItem(K_HISTORY) || '[]'); } catch (e) { V39.history = []; }
  try {
    const rawLT = JSON.parse(localStorage.getItem(K_LOCAL_TRASH) || '[]');
    V39.localTrash = rawLT.filter(x => (Date.now() - (x.deletedAtMs || 0)) < 24 * 3600 * 1000);
    localStorage.setItem(K_LOCAL_TRASH, JSON.stringify(V39.localTrash));
  } catch (e) { V39.localTrash = []; }
  try { V39.autoSync = localStorage.getItem(K_AUTOSYNC) !== '0'; } catch (e) { V39.autoSync = true; }
  const chk = document.getElementById('chkV395AutoSync'); if (chk) chk.checked = V39.autoSync;
  const td = todayInfo().vn;
  if (localStorage.getItem(K_LASTDAY) && localStorage.getItem(K_LASTDAY) !== td) { V39.history = []; localStorage.setItem(K_HISTORY, '[]'); }
  localStorage.setItem(K_LASTDAY, td);
}
function toggleV395AutoSync(val) {
  V39.autoSync = !!val;
  try { localStorage.setItem(K_AUTOSYNC, val ? '1' : '0'); } catch (e) {}
  showToast(val ? 'Đã bật tự động đồng bộ khi có mạng.' : 'Đã tạm tắt tự đồng bộ — bạn tự bấm Đồng bộ ngay sau khi rà soát.', 'ok');
}
function saveQueue() { try { localStorage.setItem(K_QUEUE, JSON.stringify(V39.queue)); } catch (e) {} updateNetworkAndBadges(); renderHub10Queue(); }
function saveLocalTrash() { try { localStorage.setItem(K_LOCAL_TRASH, JSON.stringify(V39.localTrash.slice(0, 60))); } catch (e) {} }

function enqueueV39Batch(targets, rules, isoDate, hhmm, note, kind, extraPayload) {
  const item = {
    id: 'Q395_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    kind: kind || 'DISCIPLINE',
    dateVN: isoToVN(isoDate || todayInfo().iso), timeHHMM: hhmm || todayInfo().hhmm,
    week: findWeekLocal(isoDate || todayInfo().iso),
    targets: (targets || []).map(t => ({ lop: t.lop, maHS: t.maHS, hoTen: t.hoTen, chucDanh: t.chucDanh || '', isCollective: !!t.isCollective })),
    rules: (rules || []).map(r => ({ code: r.code, detail: r.detail, diem: r.diem })),
    note: (note || '').trim(), extraPayload: extraPayload || null,
    userName: (APP.user && APP.user.name) || 'Cán bộ Đoàn', lastError: ''
  };
  V39.queue.unshift(item); saveQueue(); return item;
}

function updateNetworkAndBadges() {
  const on = navigator.onLine, p = document.getElementById('v39NetPill');
  if (p) { p.className = 'v39-net-pill' + (on ? '' : ' off'); p.textContent = on ? '● Trực tuyến' : '● Ngoại tuyến (Tự lưu)'; }
  const n = V39.queue.length;
  const h = document.getElementById('v39HdrQueueCnt'); if (h) h.textContent = n;
  const b = document.getElementById('v39DockQueueBadge'), isStu = APP.user && APP.user.role === 'HOC_SINH';
  if (b) { b.textContent = n; b.classList.toggle('hidden', isStu || n === 0); }
}

function renderHub10Queue() {
  const qWrap = document.getElementById('v39QueueListWrap'); if (!qWrap) return;
  const qStr = normVN((document.getElementById('v395QueueSearchInp') || {}).value || '');
  const filteredQ = !qStr ? V39.queue : V39.queue.filter(q => {
    const tStr = (q.targets || []).map(t => {
      const stu = V39.studentByCode.get(t.maHS);
      return `${t.hoTen} ${t.lop} ${t.maHS} ${stu ? stu.ngaySinh : ''}`;
    }).join(' ');
    const rStr = (q.rules || []).map(r => `${r.code} ${r.detail}`).join(' ');
    return normVN(`${tStr} ${rStr} ${q.note || ''} ${q.dateVN}`).indexOf(qStr) >= 0;
  });

  const sum = document.getElementById('v39QueueSummary'); if (sum) sum.textContent = `${filteredQ.length}/${V39.queue.length} phiếu chờ đồng bộ`;
  const hCnt = document.getElementById('v39HistCnt'); if (hCnt) hCnt.textContent = V39.history.length;
  const btn = document.getElementById('v39BtnSyncAll'); if (btn) btn.disabled = V39.isSyncing || V39.queue.length === 0;

  qWrap.innerHTML = !filteredQ.length
    ? `<div class="info-box text-center" style="padding:16px;">${V39.queue.length ? 'Không có phiếu nào khớp từ khóa tìm kiếm.' : '<b>Hàng đợi đang trống</b> — Mọi phiếu điểm đã được đồng bộ sạch sẽ.'}</div>`
    : filteredQ.map((q, i) => `
        <div class="card" style="padding:10px;margin-bottom:8px;border-left:4px solid var(--warn);">
          <div class="flex-between">
            <b style="flex:1;min-width:0;">${i + 1}. ${esc((q.targets || []).map(t => t.hoTen + ' (' + t.lop + ')').join(', '))}</b>
            <div class="icon-act-group">
              ${q.kind === 'DISCIPLINE' ? `<button type="button" class="icon-btn icon-btn-edit" title="Sửa / Chuyển lỗi" onclick="openEditQueueModalV395('${esc(q.id)}')">${ICON_EDIT_SVG}</button>` : ''}
              <button type="button" class="icon-btn icon-btn-del" title="Chuyển vào Thùng rác" onclick="removeV39QueueItem('${esc(q.id)}')">${ICON_DEL_SVG}</button>
            </div>
          </div>
          <div class="text-muted" style="font-size:11.5px;">${esc(q.dateVN)} lúc ${esc(q.timeHHMM)} • ${esc(q.week)}${q.note ? (' • Ghi chú: ' + esc(q.note)) : ''}</div>
          <div class="v39-tags mt-1">${(q.rules || []).map(r => `<span class="v39-tag ${r.diem > 0 ? 'pos' : (r.diem < 0 ? 'neg' : '')}">${esc(r.detail)} (${r.diem > 0 ? '+' : ''}${r.diem}đ)</span>`).join('')}</div>
          ${q.lastError ? `<div class="text-err" style="font-size:11.5px;">${esc(q.lastError)}</div>` : ''}
        </div>`).join('');

  const hWrap = document.getElementById('v39HistListWrap');
  if (hWrap) {
    hWrap.innerHTML = !V39.history.length ? '<div class="text-muted text-center" style="padding:10px;">Chưa có lượt nào gửi hôm nay.</div>'
      : V39.history.slice(0, 40).map((h, i) => {
          const tgts = h.targets || [], rls = h.rules || [], cls = tgts[0] ? tgts[0].lop : '', firstR = rls[0] || { detail: '', diem: 0 };
          const pillTone = (Number(firstR.diem) || 0) < 0 ? 'pill-red' : ((Number(firstR.diem) || 0) > 0 ? 'pill-green' : 'pill-cyan');
          return `<div class="v39-hist-card"><div class="v39-hist-sq">${SVG_V39.check(17)}</div>
            <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;">
              <div style="font-weight:800;font-size:13px;">${i + 1}. ${esc(tgts.map(t => t.hoTen).join(', '))} ${cls ? `<span class="pill pill-cyan" style="font-size:10.5px;padding:1px 7px;">${esc(cls)}</span>` : ''}</div>
              <div class="text-muted" style="font-size:11.5px;">${esc(h.dateVN || '')} (${esc(h.timeHHMM || '')})</div>
              ${firstR.detail ? `<div><span class="pill ${pillTone}" style="font-size:11px;white-space:normal;">${esc(firstR.detail)}</span></div>` : ''}
            </div></div>`;
        }).join('');
  }
}

function openEditQueueModalV395(qId) {
  const item = V39.queue.find(x => x.id === qId); if (!item) return;
  V39.editingQueueId = qId;
  V39.eqTargets = (item.targets || []).map(t => Object.assign({}, t));
  V39.eqRules = (item.rules || []).map(r => Object.assign({}, r));
  document.getElementById('eqOrigInfo').innerHTML = `<b>Phiếu:</b> ${esc(item.dateVN)} lúc ${esc(item.timeHHMM)} • ${esc(item.week)}`;
  document.getElementById('eqDateInp').value = vnToIsoSafe(item.dateVN);
  document.getElementById('eqTimeInp').value = item.timeHHMM || getNowTimeHHMM();
  document.getElementById('eqNoteInp').value = item.note || '';
  document.getElementById('eqStuSearch').value = ''; document.getElementById('eqRuleSearch').value = '';
  document.getElementById('eqStuDrop').classList.add('hidden'); document.getElementById('eqRuleDrop').classList.add('hidden');
  renderEqPickedTagsV395(); openModal('modalEditQueueV395');
}
function renderEqPickedTagsV395() {
  document.getElementById('eqPickedStuTags').innerHTML = V39.eqTargets.map((t, i) => `<span class="v39-tag" onclick="V39.eqTargets.splice(${i},1);renderEqPickedTagsV395();">${esc(t.hoTen)} (${esc(t.lop)}) ✕</span>`).join('');
  document.getElementById('eqPickedRuleTags').innerHTML = V39.eqRules.map((r, i) => `<span class="v39-tag ${r.diem < 0 ? 'neg' : 'pos'}" onclick="V39.eqRules.splice(${i},1);renderEqPickedTagsV395();">[${esc(r.code)}] ${esc(r.detail)} (${r.diem > 0 ? '+' : ''}${r.diem}đ) ✕</span>`).join('');
}
function renderEqStuPickerV395() {
  const q = document.getElementById('eqStuSearch').value, box = document.getElementById('eqStuDrop');
  if (!q.trim()) { box.classList.add('hidden'); return; }
  const hits = searchStudentsSmartV39(q, 15).items; box.classList.remove('hidden');
  box.innerHTML = hits.map((s, i) => `<div class="stu-item" data-eqs="${i}"><b>${esc(s.hoTen)}</b> <span class="pill pill-cyan">${esc(s.lop)}</span></div>`).join('') || '<div class="text-muted text-center">Không thấy HS.</div>';
  box.querySelectorAll('.stu-item').forEach((el, i) => {
    el.onclick = () => { const s = hits[i]; if (!V39.eqTargets.some(x => x.maHS === s.maHS)) V39.eqTargets.push({ lop: s.lop, maHS: s.maHS, hoTen: s.hoTen, isCollective: false }); renderEqPickedTagsV395(); box.classList.add('hidden'); document.getElementById('eqStuSearch').value = ''; };
  });
}
function renderEqRulePickerV395() {
  const q = document.getElementById('eqRuleSearch').value, box = document.getElementById('eqRuleDrop');
  if (!q.trim()) { box.classList.add('hidden'); return; }
  const hits = searchRulesSmartV39(q, 15).items; box.classList.remove('hidden');
  box.innerHTML = hits.map((r, i) => `<div class="stu-item" data-eqr="${i}"><span style="flex:1;">[${esc(r.code)}] ${esc(r.detail)}</span><b class="${r.diem < 0 ? 'text-err' : 'text-ok'}">${r.diem > 0 ? '+' : ''}${r.diem}đ</b></div>`).join('') || '<div class="text-muted text-center">Không thấy mục điểm.</div>';
  box.querySelectorAll('.stu-item').forEach((el, i) => {
    el.onclick = () => { const r = hits[i]; V39.eqRules = [{ code: r.code, detail: r.detail, diem: r.diem }]; renderEqPickedTagsV395(); box.classList.add('hidden'); document.getElementById('eqRuleSearch').value = ''; };
  });
}
function saveEditQueueItemV395() {
  const idx = V39.queue.findIndex(x => x.id === V39.editingQueueId); if (idx === -1) return;
  if (!V39.eqTargets.length || !V39.eqRules.length) { showToast('Cần giữ ít nhất 1 học sinh và 1 mục điểm.', 'warn'); return; }
  const iso = document.getElementById('eqDateInp').value || todayInfo().iso;
  V39.queue[idx].targets = V39.eqTargets.slice();
  V39.queue[idx].rules = V39.eqRules.slice();
  V39.queue[idx].dateVN = isoToVN(iso);
  V39.queue[idx].week = findWeekLocal(iso);
  V39.queue[idx].timeHHMM = document.getElementById('eqTimeInp').value || todayInfo().hhmm;
  V39.queue[idx].note = document.getElementById('eqNoteInp').value.trim();
  V39.queue[idx].lastError = '';
  saveQueue(); closeModal('modalEditQueueV395'); showToast('Đã cập nhật phiếu trong Hàng đợi!', 'ok');
}

function removeV39QueueItem(id) {
  const item = V39.queue.find(x => x.id === id);
  if (item) { V39.localTrash.unshift(Object.assign({ deletedAtMs: Date.now(), deletedAtStr: todayInfo().hhmm + ' ' + todayInfo().vn }, item)); saveLocalTrash(); }
  V39.queue = V39.queue.filter(x => x.id !== id); saveQueue();
  showToast('Đã chuyển phiếu vào Thùng rác (có thể lấy lại trong 24h).', 'ok');
}
function clearV39QueueConfirm() {
  if (!V39.queue.length) return;
  openFinalConfirm('Chuyển Hàng đợi vào Thùng rác', `<div class="warn-box">Chuyển toàn bộ ${V39.queue.length} phiếu chưa đồng bộ sang Thùng rác cục bộ (lưu 24h)?</div>`, () => {
    const nowMs = Date.now(), nowStr = todayInfo().hhmm + ' ' + todayInfo().vn;
    V39.queue.forEach(it => V39.localTrash.unshift(Object.assign({ deletedAtMs: nowMs, deletedAtStr: nowStr }, it)));
    saveLocalTrash(); V39.queue = []; saveQueue();
  });
}
function clearV39HistorySmart() {
  const btn = document.getElementById('btnV39ClearHist'), now = Date.now();
  if (now < V39.clearHistConfirmUntil) {
    V39.clearHistConfirmUntil = 0; V39.history = [];
    try { localStorage.setItem(K_HISTORY, '[]'); } catch (e) {}
    if (btn) { btn.className = 'btn btn-outline btn-sm'; btn.textContent = 'Dọn lịch sử'; }
    renderHub10Queue(); showToast('Đã dọn gọn lịch sử hôm nay.', 'ok');
  } else {
    V39.clearHistConfirmUntil = now + 3500;
    if (btn) { btn.className = 'btn btn-err btn-sm'; btn.textContent = 'Bấm lại để dọn'; }
    setTimeout(() => { if (Date.now() >= V39.clearHistConfirmUntil && btn) { btn.className = 'btn btn-outline btn-sm'; btn.textContent = 'Dọn lịch sử'; } }, 3600);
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
      let bodyObj = null;
      if (it.kind === 'SAO_DO_ATTENDANCE') {
        bodyObj = { actionType: 'SAO_DO_ATTENDANCE', token: APP.sessionToken, clientTxId: it.id, userName: it.userName, entries: (it.targets || []).map(t => ({ date: it.dateVN, timeHHMM: it.timeHHMM, lop: t.lop, maHS: t.maHS, hoTen: t.hoTen, chucDanh: t.chucDanh || 'Sao đỏ', status: 'CO_MAT', note: 'Quét QR V39.5' })) };
      } else if (it.kind === 'LESSON_RATING' && it.extraPayload) {
        bodyObj = { rpc: 'submitLessonRating', token: APP.sessionToken, args: [Object.assign({}, it.extraPayload, { confirmOverwrite: true })] };
      } else if (it.kind === 'EARLY_LEAVE' && it.extraPayload) {
        bodyObj = { rpc: 'submitEarlyLeave', token: APP.sessionToken, args: [it.extraPayload] };
      } else if (it.kind === 'YOUTH_UNION' && it.extraPayload) {
        bodyObj = { rpc: 'submitYouthUnionActivity', token: APP.sessionToken, args: [it.extraPayload] };
      } else {
        bodyObj = { actionType: 'QUICK_BATCH_V37', token: APP.sessionToken, clientTxId: it.id, userName: it.userName, week: it.week, capturedDate: it.dateVN, capturedTime: it.timeHHMM, targets: it.targets, rules: it.rules, note: it.note || '' };
      }
      const res = await fetch(getApiUrl(), { method: 'POST', credentials: 'omit', redirect: 'follow', cache: 'no-store', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(bodyObj) });
      const d = await res.json();
      if (d && (d.success || d.duplicateIgnored)) okItems.push(Object.assign({}, it, { syncedAt: todayInfo().hhmm }));
      else { it.lastError = (d && d.message) || 'Máy chủ từ chối'; remaining.push(it); }
    } catch (e) { it.lastError = 'Lỗi mạng khi đồng bộ'; remaining.push(it); }
  }
  V39.queue = remaining; V39.history = okItems.concat(V39.history).slice(0, 80);
  try { localStorage.setItem(K_HISTORY, JSON.stringify(V39.history)); } catch (e) {}
  V39.isSyncing = false; if (prog) prog.classList.add('hidden'); saveQueue();
  if (okItems.length) showToast(`Đã đồng bộ ${okItems.length} phiếu lên hệ thống!`, 'ok');
  else if (!silent && remaining.length) showToast(`Còn ${remaining.length} phiếu chưa đồng bộ được.`, 'warn');
}

// ============================================================================
// 11. OMNI-SEARCH VẠN NĂNG TOÀN HỆ THỐNG, SỬA LỖI, CÀI ĐẶT & THU HỒI 5 PHÚT
// ============================================================================
const SPOT = { targetType: 'STUDENT', studentObj: null, className: '', periodType: 'WEEK', omniCategory: '' };

function openV35SearchModal() {
  openModal('modalV35Search');
  const inp = document.getElementById('v35SpotInput');
  if (inp) { inp.focus(); onV35SpotInput(); }
}

function onV35SpotInput(expandMore) {
  const raw = (document.getElementById('v35SpotInput') || {}).value || '', box = document.getElementById('v35SpotResults');
  if (!box) return; const q = normVN(raw); if (!expandMore) V39.spotLimit = 30;
  if (!q) {
    box.innerHTML = '<div class="info-box">Nói hoặc gõ bất cứ gì bạn cần: <b>báo cáo</b>, <b>10A1</b>, <b>quy chế</b>, <b>người tốt</b>, <b>chủ nhật xanh</b>, <b>phản hồi</b>, <b>tiết học</b>, <b>sao đỏ</b>, <b>thùng rác</b>, hoặc <b>tên học sinh</b> (vd: <i>vy 10</i>).</div>';
    return;
  }

  const isStuRole = APP.user && APP.user.role === 'HOC_SINH', parts = [];
  const addNav = (title, sub, pill, fnCall) => parts.push(`<div class="stu-item" onclick="closeModal('modalV35Search');${fnCall}"><span style="flex:1;"><b>${title}</b>${sub ? `<div class="text-muted" style="font-size:11.5px;">${sub}</div>` : ''}</span><span class="pill pill-blue">${pill}</span></div>`);

  if (/quy che|bang diem|muc diem|khung diem/.test(q)) {
    addNav('Tra cứu Quy chế Điểm thi đua 25 Chi đoàn', 'Xem đủ 45 mã cộng/trừ, chuyên cần & công thức', 'Quy chế', 'openHub(9)');
    addNav('Thư viện Văn bản & Quy chế dấu mộc', 'PDF & Ảnh đã ký duyệt đóng dấu', 'Văn bản', 'openHub(8)');
  }
  if (/nguoi tot|viec tot|nhat cua roi|3001/.test(q)) addNav('Danh sách Học sinh Người tốt Việc tốt (Mã 3001)', 'Xem theo Ngày, Tuần, Tháng, Học kỳ, Cả năm', 'Gương sáng', "openOmniBonusLookupV395('GOOD_DEEDS')");
  if (/chu nhat xanh|thien nguyen|hien mau|chung suc|5001/.test(q)) addNav('Danh sách Đoàn viên chung sức / Chủ nhật xanh (5001)', 'Xem theo Ngày, Tuần, Tháng, Học kỳ', 'Thiện nguyện', "openOmniBonusLookupV395('VOLUNTEER')");
  if (/guong sang|diem cong|khen thuong/.test(q)) {
    addNav('Danh sách Học sinh được Cộng điểm thành tích', 'Tra cứu tức thời theo Ngày / Tuần / Tháng', 'Điểm cộng', "openOmniBonusLookupV395('ALL_BONUS')");
    addNav('Mở Bảng Gương sáng & Gương sáng Tiến bộ', 'Phân hệ 1 • Tab Gương sáng', 'Mở mục', "openHub(3);setTimeout(()=>switchHub3Tab('h3Stars',document.querySelector('#viewHub3 .tab-btn:nth-child(2)')),80)");
  }
  if (/phan hoi|doi soat|khieu nai/.test(q)) addNav('Mở Đối soát & Phản hồi điểm thi đua', 'Gửi phản hồi 8 tình huống & đề nghị cộng điểm', 'Đối soát', 'openHub(5)');
  if (/tiet hoc|so dau bai|xep loai tiet|pa1/.test(q) && !isStuRole) addNav('Mở Xếp loại Tiết học (Có đọc nhanh 1 lèo)', 'Nhập tiết học & Quy đổi PA1 tuần nghỉ lễ', 'Tiết học', 'openHub(1)');
  if (/sao do|lich truc|truc cong/.test(q)) addNav('Mở Điểm danh Sao đỏ, Lịch trực & BTV QĐ 94', 'Chuyên cần Sao đỏ 06:40/06:45 & Lịch trực chéo', 'Sao đỏ', 'openHub(7)');
  if (/lao dong|ren luyen/.test(q) && !isStuRole) addNav('Mở Lao động Rèn luyện linh hoạt', 'Phân công nhiệm vụ & Xác nhận hoàn thành', 'Lao động', 'openHub(2)');
  if (/thung rac|khoi phuc|da xoa/.test(q) && !isStuRole) addNav('Mở Thùng rác & Khôi phục dữ liệu đã xóa', 'Khôi phục dữ liệu máy chủ & Hàng đợi 24h', 'Thùng rác', 'openTrashBinModalV395()');
  if (/hang doi|offline|dong bo/.test(q) && !isStuRole) addNav('Mở Hàng đợi Offline & Sửa phiếu', 'Xem, sửa, xóa và đồng bộ phiếu chờ', 'Hàng đợi', 'openHub(10)');
  if (/xep hang|bxh|bang xep hang/.test(q)) addNav('Mở Bảng Xếp Hạng 25 Chi đoàn', 'Biểu đồ & thứ hạng Tuần / HK / Cả năm', 'BXH', 'openHub(3)');
  if (/cap nhat|phien ban/.test(q)) addNav('Kiểm tra & Cập nhật ứng dụng ngay', 'Tải bản mới nhất giữ nguyên phiên & Hàng đợi', 'Cập nhật', 'checkAppUpdateV395(true)');
  if (!isStuRole && /bao cao|xuat word|xuat excel|vnedu/.test(q)) {
    addNav('Xuất Báo cáo Tổng hợp 25 Chi đoàn (A4)', 'Mở Bảng Xếp Hạng & xuất bản in', 'Báo cáo 25 lớp', 'openHub(3)');
    addNav('Mở Báo cáo Ngày, Cảnh báo GVCN & Xuất VnEdu', 'Phân hệ 3 • Xuất file chuẩn VnEdu', 'Báo cáo', 'openHub(4)');
  }
  if (!isStuRole && /canh bao|phoi hop|tru nhieu|gvcn/.test(q)) {
    addNav('Học sinh cần phối hợp toàn trường (25 Chi đoàn)', 'Xem nhanh danh sách chạm ngưỡng cảnh báo', 'Cảnh báo', "openAlertsSpotlightV34('')");
  }

  const qNoSp = q.replace(/\s+/g, '');
  const mCls = q.toUpperCase().match(/\b(1[0-2][A-E][1-3])\b/);
  if (!isStuRole) {
    (APP.classes || []).filter(c => (mCls && c.lop === mCls[1]) || normVN(c.lop).indexOf(qNoSp) >= 0 || normVN(c.gvcn).indexOf(q) >= 0).slice(0, 3).forEach(c => {
      addNav(`Chi tiết & Báo cáo Chi đoàn ${esc(c.lop)}`, `GVCN: ${esc(c.gvcn)} • Bảng điểm gộp ô A4`, 'Lớp ' + c.lop, `openNativeHub3ClassV34('${esc(c.lop)}')`);
      addNav(`Báo cáo Ngày & Cảnh báo GVCN lớp ${esc(c.lop)}`, 'Mở thẳng báo cáo của lớp', 'Báo cáo', `openNativeHub4V34('${esc(c.lop)}','DAILY')`);
    });
  }

  const sRes = searchStudentsSmartV39(raw, V39.spotLimit);
  sRes.items.forEach((s, i) => parts.push(`<div class="stu-item" data-si="${i}"><span style="flex:1;"><b>${esc(s.hoTen)}</b> <span class="pill pill-cyan">${esc(s.lop)}</span><div class="text-muted">Mã: ${esc(s.maHS)}${s.ngaySinh ? ' • NS: ' + esc(s.ngaySinh) : ''}</div></span><b class="text-royal">Hồ sơ →</b></div>`));
  if (sRes.total > sRes.items.length) parts.push(`<button type="button" class="v39-drop-more" onclick="V39.spotLimit+=30;onV35SpotInput(true)">Xem thêm (+${sRes.total - sRes.items.length} học sinh)</button>`);

  const rRes = searchRulesSmartV39(raw, 8);
  rRes.items.forEach(r => parts.push(`<div class="stu-item"><span style="flex:1;"><b>[${esc(r.code)}]</b> ${esc(r.detail)}</span><b class="${r.diem < 0 ? 'text-err' : 'text-ok'}">${r.diem > 0 ? '+' : ''}${r.diem}đ</b></div>`));

  box.innerHTML = parts.length ? parts.join('') : `<div class="info-box text-center">Không thấy dữ liệu khớp "${esc(raw)}".</div>`;
  box.querySelectorAll('.stu-item[data-si]').forEach(el => { el.onclick = () => { closeModal('modalV35Search'); openStudentSpotlightV34(sRes.items[Number(el.getAttribute('data-si'))]); }; });
}

function openNativeHub3ClassV34(cls) { openHub(3); setTimeout(() => { const sel = document.getElementById('rkExportClassSel'); if (sel) sel.value = cls; if (typeof openClassDrilldown === 'function') openClassDrilldown(cls); }, 120); }
function openNativeHub4V34(cls, kind) {
  closeModal('modalSpotlightV34'); openHub(4);
  setTimeout(() => {
    const btn = document.querySelector(kind === 'ALERT' ? '#viewHub4 .tab-btn:nth-child(2)' : '#viewHub4 .tab-btn:nth-child(1)');
    if (typeof switchHub4Tab === 'function') switchHub4Tab(kind === 'ALERT' ? 'h4Gvcn' : 'h4Daily', btn);
    if (cls) { const sel = document.getElementById(kind === 'ALERT' ? 'gvClass' : 'drClass'); if (sel) sel.value = cls; if (kind === 'ALERT' && typeof loadGvcnWarningsData === 'function') loadGvcnWarningsData(); else if (typeof loadDailyReportData === 'function') loadDailyReportData(); }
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
function openOmniBonusLookupV395(category) {
  SPOT.targetType = 'OMNI_BONUS'; SPOT.omniCategory = category || 'GOOD_DEEDS'; SPOT.periodType = 'WEEK';
  document.getElementById('spotModalTitle').textContent = category === 'GOOD_DEEDS' ? 'Gương Người tốt Việc tốt (3001)' : (category === 'VOLUNTEER' ? 'Đoàn viên chung sức / CN Xanh (5001)' : 'Học sinh được Cộng điểm thành tích');
  document.getElementById('btnSpotGoNativeV34').classList.add('hidden');
  openModal('modalSpotlightV34'); renderSpotSubFilter(); fetchSpotData();
}
function triggerSpotNativeJumpV34() { openNativeHub4V34(SPOT.className, SPOT.targetType === 'ALERTS' ? 'ALERT' : 'DAILY'); }
function switchSpotlightPeriodV34(p) { SPOT.periodType = p; renderSpotSubFilter(); fetchSpotData(); }
function renderSpotSubFilter() {
  document.querySelectorAll('#spotPeriodTabs button').forEach(b => { b.className = b.getAttribute('data-p') === SPOT.periodType ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm'; });
  const row = document.getElementById('spotSubFilterRow');
  if (SPOT.periodType === 'DAY') row.innerHTML = `<input type="date" id="spotDateVal" class="inp" value="${getTodayIso()}" style="flex:1;" onchange="fetchSpotData()">`;
  else if (SPOT.periodType === 'WEEK') row.innerHTML = `<select id="spotWeekVal" class="inp" style="flex:1;" onchange="fetchSpotData()">` + Array.from({ length: 35 }, (_, i) => `<option value="Tuần ${i + 1}" ${('Tuần ' + (i + 1)) === APP.currentWeek ? 'selected' : ''}>Tuần ${i + 1}</option>`).join('') + `</select>`;
  else if (SPOT.periodType === 'MONTH') row.innerHTML = `<input type="month" id="spotMonthVal" class="inp" value="${getThisMonthYM()}" style="flex:1;" onchange="fetchSpotData()">`;
  else row.innerHTML = '';
}
function fetchSpotData() {
  const body = document.getElementById('spotModalBody');
  body.innerHTML = '<div class="text-muted text-center" style="padding:16px;">Đang tổng hợp dữ liệu...</div>';
  const baseP = { periodType: SPOT.periodType, userRole: APP.user ? APP.user.role : 'HOC_SINH' };
  if (SPOT.periodType === 'DAY') baseP.date = (document.getElementById('spotDateVal') || {}).value || '';
  if (SPOT.periodType === 'WEEK') baseP.week = (document.getElementById('spotWeekVal') || {}).value || APP.currentWeek;
  if (SPOT.periodType === 'MONTH') baseP.month = (document.getElementById('spotMonthVal') || {}).value || '';

  if (SPOT.targetType === 'OMNI_BONUS') {
    runServer('omniSearchServerV395', [Object.assign(baseP, { category: SPOT.omniCategory })], false, res => {
      if (!res || !res.success) { body.innerHTML = `<div class="text-err text-center">${esc((res && res.message) || 'Lỗi tải.')}</div>`; return; }
      const rows = res.rows || [];
      body.innerHTML = `<div class="info-box mb-2"><b>${esc(res.title)}</b> • Tìm thấy <b class="text-ok">${res.total || 0} lượt</b>.</div>` +
        (!rows.length ? '<div class="info-box text-center text-muted">Không có học sinh nào trong kỳ đang chọn — thử chuyển sang Tháng / HK1 / Năm học.</div>'
          : `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ngày</th><th>Lớp</th><th>Học sinh</th><th>Nội dung</th><th>Điểm</th></tr></thead><tbody>` +
            rows.map(r => `<tr><td style="font-size:11.5px;"><b>${esc(r.dateVN)}</b><div class="text-muted">${esc(r.weekStr)}</div></td><td><b>${esc(r.lop)}</b></td><td><b>${esc(r.hoTen)}</b></td><td style="font-size:12px;">${esc(r.detail)}</td><td class="text-ok"><b>+${r.diem}đ</b></td></tr>`).join('') + `</tbody></table></div>`);
    });
    return;
  }

  const payload = Object.assign({ targetType: SPOT.targetType }, baseP);
  if (SPOT.targetType === 'STUDENT' && SPOT.studentObj) { payload.maHS = SPOT.studentObj.maHS; payload.hoTen = SPOT.studentObj.hoTen; payload.className = SPOT.studentObj.lop; payload.ngaySinh = SPOT.studentObj.ngaySinh || ''; }
  else payload.className = SPOT.className || '';
  runServer('quickSpotlightLookupV34', [payload], false, res => {
    if (!res || !res.success) { body.innerHTML = `<div class="text-err text-center">${esc((res && res.message) || 'Lỗi tải dữ liệu.')}</div>`; return; }
    if (res.targetType === 'ALERTS') {
      const list = res.alerts || [];
      body.innerHTML = `<div class="info-box mb-2">${res.className ? ('Lớp <b>' + esc(res.className) + '</b>') : 'Toàn trường 25 Chi đoàn'} • ${esc(res.periodLabel)} — <b class="text-err">${list.length} học sinh</b> cần phối hợp.</div>` +
        (!list.length ? '<div class="info-box text-center text-ok">Không có học sinh vượt ngưỡng cảnh báo.</div>'
          : `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Học sinh</th><th>Mức cảnh báo &amp; Lý do</th><th>Điểm trừ</th></tr></thead><tbody>` +
            list.map(st => `<tr style="cursor:pointer;" onclick="openStudentSpotlightV34({maHS:'${esc(st.maHS)}',hoTen:'${esc(st.hoTen).replace(/'/g, "\\'")}',lop:'${esc(st.lop)}'})"><td><b>${esc(st.hoTen)}</b> <span class="pill pill-cyan">${esc(st.lop)}</span></td><td><span class="pill ${st.level >= 2 ? 'pill-red' : 'pill-amber'}">${esc(st.levelLabel)}</span><div style="font-size:11.5px;margin-top:3px;">${esc((st.tags || []).join(' • '))}</div></td><td class="text-err"><b>${st.minusPts}đ</b></td></tr>`).join('') + `</tbody></table></div>`);
    } else {
      const s = res.summary || {}, st = res.student || {}, rows = res.rows || [], isStu = APP.user && APP.user.role === 'HOC_SINH';
      body.innerHTML = `<div class="text-muted mb-1">Mã VnEdu: <b>${esc(st.maHS || '---')}</b> • GVCN: <b>${esc(st.gvcn || '---')}</b></div>` +
        `<div class="stat-grid"><div class="stat-card sc-plus"><div class="stat-val">+${s.plusPts || 0}</div><div class="stat-lbl">Điểm cộng</div></div><div class="stat-card sc-minus"><div class="stat-val">${s.minusPts || 0}</div><div class="stat-lbl">Điểm trừ</div></div><div class="stat-card"><div class="stat-val">${s.cpCnt || 0}/${s.kpCnt || 0}</div><div class="stat-lbl">CP / KP</div></div><div class="stat-card"><div class="stat-val">${s.lateCnt || 0}</div><div class="stat-lbl">Đi trễ</div></div></div>` +
        (!rows.length ? `<div class="info-box text-center">Không có lượt ghi nhận nào trong ${esc(res.periodLabel)}.</div>`
          : `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ngày</th><th>Nội dung</th><th>Điểm</th>${isStu ? '' : '<th>Sửa</th>'}</tr></thead><tbody>` +
            rows.map(r => `<tr><td style="font-size:12px;"><b>${esc(r.dateVN)}</b><div class="text-muted">${esc(r.weekStr)}</div></td><td>[${esc(r.maLoi)}] ${esc(r.noiDung)}<div class="text-muted" style="font-size:11px;">${esc(r.nguoiGhi)}</div></td><td class="${r.diem < 0 ? 'text-err' : 'text-ok'}"><b>${r.diem > 0 ? '+' : ''}${r.diem}đ</b></td>${isStu ? '' : `<td><button type="button" class="icon-btn icon-btn-edit" onclick="openEditScoreModalV34(${r.rowIdx},this.closest('tr'))">${ICON_EDIT_SVG}</button></td>`}</tr>`).join('') + `</tbody></table></div>`);
    }
  });
}

// Hộp thoại Sửa / Chuyển lỗi trên Sheets
const ED = { rowIdx: 0, students: [], ruleCode: '' };
function setEditScoreQuickDateV34(off) { const d = new Date(); d.setDate(d.getDate() + off); const p = n => String(n).padStart(2, '0'); document.getElementById('edScoreDateInp').value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; }
function openEditScoreModalV34(rowIdx, trEl) {
  if (APP.user && APP.user.role === 'HOC_SINH') { showToast('Học sinh vui lòng dùng mục Đối soát & Phản hồi.', 'warn'); return; }
  ED.rowIdx = Number(rowIdx) || 0; ED.students = []; ED.ruleCode = '';
  const isAdmin = APP.user && APP.user.role === 'ADMIN', txt = trEl ? (trEl.innerText || String(trEl)).replace(/\s+/g, ' ').trim() : ('Dòng #' + ED.rowIdx);
  document.getElementById('edScoreOrigBox').innerHTML = '<b>Bản ghi gốc:</b> ' + esc(txt.slice(0, 160)) + (isAdmin ? '' : '<div class="text-warn mt-1" style="font-size:11.5px;">Đề nghị Sửa/Xóa sẽ được gửi lên mục <b>Duyệt</b> của Admin.</div>');
  const dm = txt.match(/\b\d{1,2}\/\d{1,2}\/\d{4}\b/);
  document.getElementById('edScoreDateInp').value = dm ? vnToIsoSafe(dm[0]) : getTodayIso();
  ['edStuSearchInp', 'edRuleSearchInp', 'edRuleDetailInp'].forEach(id => { document.getElementById(id).value = ''; });
  document.getElementById('edStuPickBox').classList.add('hidden'); document.getElementById('edRulePickBox').classList.add('hidden');
  document.getElementById('edScoreReasonInp').value = 'Cập nhật lại thông tin / chuyển mã lỗi đúng';
  document.getElementById('btnEdModalDel').textContent = isAdmin ? 'Xóa lỗi này' : 'Gửi Admin duyệt xóa';
  document.getElementById('btnEdModalSave').textContent = isAdmin ? 'Lưu thay đổi' : 'Gửi Admin duyệt sửa';
  renderEdStuChips(); openModal('modalEditScoreV34');
}
function openEditScoreModal(rowIdx, infoStr, pts, detail) { openEditScoreModalV34(rowIdx, infoStr + ' — ' + detail + ' (' + pts + 'đ)'); }
function renderEdStuChips() {
  document.getElementById('edSelectedStuChips').innerHTML = !ED.students.length ? '<span class="text-muted" style="font-size:12px;">Giữ nguyên đối tượng gốc</span>' : ED.students.map((s, i) => `<span class="v39-tag" onclick="ED.students.splice(${i},1);renderEdStuChips();">${esc(s.hoTen)} (${esc(s.lop)}) ✕</span>`).join('');
}
function renderEditStuPickerV34() {
  const q = document.getElementById('edStuSearchInp').value, box = document.getElementById('edStuPickBox');
  if (!q.trim()) { box.classList.add('hidden'); return; }
  const res = searchStudentsSmartV39(q, 20); box.classList.remove('hidden');
  box.innerHTML = !res.items.length ? '<div class="text-muted text-center" style="padding:8px;">Không tìm thấy HS.</div>' : res.items.map((s, i) => `<div class="stu-item" data-ei="${i}"><span style="flex:1;"><b>${esc(s.hoTen)}</b> (${esc(s.lop)} • ${esc(s.maHS)})</span><span class="text-royal">+ Chọn</span></div>`).join('');
  box.querySelectorAll('.stu-item').forEach((el, i) => { el.onclick = () => { const st = res.items[i]; if (!ED.students.some(x => x.maHS === st.maHS && x.lop === st.lop)) ED.students.push({ maHS: st.maHS, hoTen: st.hoTen, lop: st.lop }); renderEdStuChips(); }; });
}
function renderEditRulePickerV34() {
  const q = document.getElementById('edRuleSearchInp').value, box = document.getElementById('edRulePickBox');
  if (!q.trim()) { box.classList.add('hidden'); return; }
  const res = searchRulesSmartV39(q, 20); box.classList.remove('hidden');
  box.innerHTML = !res.items.length ? '<div class="text-muted text-center" style="padding:8px;">Không thấy mã điểm.</div>' : res.items.map(r => `<div class="stu-item ${ED.ruleCode === r.code ? 'selected' : ''}" onclick="ED.ruleCode=(ED.ruleCode==='${esc(r.code)}'?'':'${esc(r.code)}');renderEditRulePickerV34();"><span style="flex:1;">[${esc(r.code)}] ${esc(r.detail)}</span><b class="${r.diem < 0 ? 'text-err' : 'text-ok'}">${r.diem > 0 ? '+' : ''}${r.diem}đ</b></div>`).join('');
}
function refreshAfterEdit() {
  if (APP.currentDrilldownClass && !document.getElementById('modalDrilldown').classList.contains('hidden') && typeof openClassDrilldown === 'function') openClassDrilldown(APP.currentDrilldownClass);
  if (!document.getElementById('modalSpotlightV34').classList.contains('hidden')) fetchSpotData();
}
function submitEditScoreV34() {
  const payload = { rowIdx: ED.rowIdx, action: ED.ruleCode ? 'SWITCH_RULE' : 'EDIT', reason: document.getElementById('edScoreReasonInp').value.trim() || 'Cập nhật lại thông tin', userName: APP.user.name, userRole: APP.user.role, userScope: APP.user.scope };
  const det = document.getElementById('edRuleDetailInp').value.trim(), dt = document.getElementById('edScoreDateInp').value;
  if (ED.ruleCode) payload.newCode = ED.ruleCode; if (det) payload.newDetail = det; if (dt) payload.newDate = dt; if (ED.students.length) payload.students = ED.students;
  runServer('editOrDeleteScoreRecord', [payload], 'Đang lưu & đồng bộ...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) { closeModal('modalEditScoreV34'); refreshAfterEdit(); } });
}
function submitDeleteFromEditModalV34() {
  openFinalConfirm('Xóa bản ghi điểm', '<div class="warn-box">Bản ghi xóa sẽ chuyển vào <b>Thùng rác</b> (có thể khôi phục trong 30 ngày). Xác nhận tiếp tục?</div>', () => {
    runServer('editOrDeleteScoreRecord', [{ rowIdx: ED.rowIdx, action: 'DELETE', reason: document.getElementById('edScoreReasonInp').value.trim() || 'Xóa lỗi nhập nhầm', userName: APP.user.name, userRole: APP.user.role, userScope: APP.user.scope }], 'Đang chuyển Thùng rác...', res => {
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
      `<div class="info-box mb-2"><b>${esc(u.name)}</b><div class="text-muted" style="font-size:12px;">Vai trò: ${esc(u.role)}${u.scope && u.scope !== 'ALL' ? (' • Lớp ' + esc(u.scope)) : ''} • Bản <b>${APP_VER_SHORT}</b></div></div>` +
      `<div class="v39-set-group">` +
        `<button type="button" class="v39-set-row" onclick="closeModal('v35SettingsSheet');checkAppUpdateV395(true);"><span class="v39-sq">${SVG_V39.update(17)}</span><span style="flex:1;font-weight:700;">Kiểm tra &amp; Cập nhật ứng dụng (${APP_VER_SHORT})</span><span class="v39-bt-arrow">›</span></button>` +
        (u.role !== 'HOC_SINH' ? `<button type="button" class="v39-set-row" onclick="closeModal('v35SettingsSheet');openTrashBinModalV395();"><span class="v39-sq">${SVG_V39.trash(17)}</span><span style="flex:1;font-weight:700;">Thùng rác &amp; Khôi phục dữ liệu</span><span class="v39-bt-arrow">›</span></button>` : '') +
        (u.role !== 'HOC_SINH' ? `<button type="button" class="v39-set-row" onclick="closeModal('v35SettingsSheet');openHub(6);"><span class="v39-sq">${SVG_V39.key(17)}</span><span style="flex:1;font-weight:700;">Đổi mật khẩu &amp; Cấu hình Động</span><span class="v39-bt-arrow">›</span></button>` : '') +
        `<button type="button" class="v39-set-row" onclick="closeModal('v35SettingsSheet');openThemePicker(false);"><span class="v39-sq">${SVG_V39.palette(17)}</span><span style="flex:1;font-weight:700;">Chọn 6 phong cách giao diện</span><span class="v39-bt-arrow">›</span></button>` +
        `<button type="button" class="v39-set-row" onclick="closeModal('v35SettingsSheet');openHub(9);"><span class="v39-sq">${SVG_V39.rules(17)}</span><span style="flex:1;font-weight:700;">Quy chế điểm thi đua</span><span class="v39-bt-arrow">›</span></button>` +
        `<button type="button" class="v39-set-row" onclick="closeModal('v35SettingsSheet');openHub(8);"><span class="v39-sq">${SVG_V39.doc(17)}</span><span style="flex:1;font-weight:700;">Thư viện Văn bản dấu mộc</span><span class="v39-bt-arrow">›</span></button>` +
        `<button type="button" class="v39-set-row" onclick="closeModal('v35SettingsSheet');openV35AuthorModal();"><span class="v39-sq">${SVG_V39.info(17)}</span><span style="flex:1;font-weight:700;">Thông tin ${APP_VER_SHORT} &amp; Bản quyền</span><span class="v39-bt-arrow">›</span></button>` +
      `</div>` +
      `<button type="button" class="btn btn-err btn-block" onclick="closeModal('v35SettingsSheet');doLogout();">${SVG_V39.logout(17)} Đăng xuất tài khoản</button>`;
  }
  openModal('v35SettingsSheet');
}

function showUndoBanner(res, summaryMsg) {
  APP.undoState = { writtenRows: (res && res.writtenRows) ? res.writtenRows : [], savedAt: (res && res.savedAt) ? res.savedAt : Date.now(), expiresAt: Date.now() + 5 * 60 * 1000 };
  document.getElementById('undoDesc').textContent = summaryMsg || 'Vừa lưu dữ liệu thành công';
  document.getElementById('undoBanner').classList.remove('hidden'); document.getElementById('undoPillBtn').classList.add('hidden');
  clearInterval(APP.undoTimer);
  APP.undoTimer = setInterval(() => {
    if (!APP.undoState) { clearInterval(APP.undoTimer); return; }
    const rem = Math.max(0, Math.floor((APP.undoState.expiresAt - Date.now()) / 1000));
    const txt = String(Math.floor(rem / 60)).padStart(2, '0') + ':' + String(rem % 60).padStart(2, '0');
    document.getElementById('undoCountdown').textContent = txt; document.getElementById('undoPillTimer').textContent = txt;
    if (rem <= 0) hideUndoBannerV35();
  }, 1000);
}
function hideUndoBannerV35() { clearInterval(APP.undoTimer); APP.undoState = null; document.getElementById('undoBanner').classList.add('hidden'); document.getElementById('undoPillBtn').classList.add('hidden'); }
function minimizeUndoBannerV31() { if (!APP.undoState) return; document.getElementById('undoBanner').classList.add('hidden'); document.getElementById('undoPillBtn').classList.remove('hidden'); }
function restoreUndoBannerV31() { if (!APP.undoState) return; document.getElementById('undoBanner').classList.remove('hidden'); document.getElementById('undoPillBtn').classList.add('hidden'); }
function triggerUndoRecent() {
  if (!APP.undoState) return;
  runServer('undoRecentSubmission', [{ userName: APP.user.name, userRole: APP.user.role, writtenRows: APP.undoState.writtenRows, savedAt: APP.undoState.savedAt }], 'Đang thu hồi...', res => {
    showToast((res && res.message) || 'Không thể thu hồi.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) hideUndoBannerV35();
  });
}

window.V39_CORE = {
  getStudentsFlat: () => V39.studentsFlat,
  findStuByCode: raw => {
    const clean = String(raw || '').trim(); if (!clean) return null;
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
// 12. KHỞI ĐỘNG ỨNG DỤNG (SW updateViaCache:'none' + TỰ CẬP NHẬT + KHÔI PHỤC PHIÊN)
// ============================================================================
window.addEventListener('DOMContentLoaded', () => {
  cleanupLegacyLocalStorageV39();
  initDeviceIdentityV395();
  try { setAppTheme(localStorage.getItem(K_THEME) || 'theme-youth', false); } catch (e) { setAppTheme('theme-youth', false); }
  loadSavedPinsV39(); loadQueueAndHistory(); initAllVoiceBoxesOnce();

  const ovEl = document.getElementById('loadingOverlay');
  if (ovEl) ovEl.addEventListener('click', () => { bgLoadState.dismissed = true; syncLoadUI(); });

  if (!IS_NATIVE_GAS && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => {
      reg.update().catch(() => {});
    }).catch(() => {});
  }
  if (!IS_NATIVE_GAS && /Zalo|FBAN|FBAV|Messenger/i.test(navigator.userAgent || '')) {
    const bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#DC2626;color:#FFF;padding:9px 12px;font-size:12.5px;display:flex;align-items:center;gap:8px;';
    bar.innerHTML = '<div style="flex:1;"><b>Đang mở trong Zalo/Facebook:</b> Hãy bấm dấu <b>⋮ / ⋯</b> góc trên rồi chọn <b>Mở bằng Chrome / Safari</b> để bật Camera và lưu phiên ổn định.</div><button type="button" onclick="this.parentElement.remove()" style="background:#FFF;color:#DC2626;border:none;border-radius:8px;padding:5px 9px;font-weight:800;">Đã hiểu</button>';
    document.body.appendChild(bar);
  }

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
      updateDockVisibility(0); showSearchCoachmarkOnce();

      if (!navigator.onLine) showToast('Đang ngoại tuyến — đã mở sẵn Chụp/Quét thẻ & Nhập nhanh!', 'warn');
      else {
        runServer('refreshSessionStateV37', [{ userRole: APP.user.role }], false, r => {
          if (r && r.success) {
            APP.sysConfig = r.sysConfig || APP.sysConfig; APP.currentWeek = r.currentWeek || APP.currentWeek;
            APP.weeks = r.weeks || APP.weeks; APP.rules = r.rules || APP.rules;
            APP.lockedWeeks = r.lockedWeeks || APP.lockedWeeks; APP.pendingOverwrites = r.pendingOverwrites || [];
            updateUrgentTopBadge(); saveSessionLocally(Object.assign({}, savedSess, r));
          }
        });
        const cat = JSON.parse(localStorage.getItem(K_CATALOG) || 'null');
        if (!cat || !cat._savedAt || (Date.now() - cat._savedAt) > 3 * 3600 * 1000) syncOfflineCatalogV39(true);
        if (V39.queue.length > 0 && V39.autoSync) setTimeout(() => syncV39QueueAll(true), 1200);
      }
    } else if (navigator.onLine) {
      syncOfflineCatalogV39(true, true);
    }
  } catch (e) {}

  setTimeout(() => checkAppUpdateV395(false), 1500);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkAppUpdateV395(false); });
  window.addEventListener('online', () => { updateNetworkAndBadges(); if (APP.sessionToken && V39.queue.length > 0 && V39.autoSync) syncV39QueueAll(true); });
  window.addEventListener('offline', updateNetworkAndBadges);
  setInterval(() => { if (navigator.onLine && APP.sessionToken && V39.queue.length > 0 && V39.autoSync && !V39.isSyncing) syncV39QueueAll(true); }, 45000);
});

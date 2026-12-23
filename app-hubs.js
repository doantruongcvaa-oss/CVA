// ============================================================================
// 6. PHÂN HỆ 6: QUẢN TRỊ ĐỘNG, BẢO MẬT THIẾT BỊ, PIN CÁ NHÂN & HÀNG ĐỢI DUYỆT
// ============================================================================
let usrBatchPickedStudentsV395 = [];
let usrLastCreatedBatchV395 = [];

function initHub6Admin() {
  const isAdmin = APP.user && APP.user.role === 'ADMIN';
  document.querySelectorAll('#adminTabsBar .admin-only').forEach(b => b.classList.toggle('hidden', !isAdmin));
  const activeBtn = document.querySelector('#adminTabsBar .tab-btn.active');
  if (!isAdmin || !activeBtn || activeBtn.classList.contains('hidden')) {
    switchAdminTab('tabPwd', document.querySelector('#adminTabsBar .tab-btn[data-admtab="tabPwd"]'));
  } else {
    switchAdminTab(activeBtn.getAttribute('data-admtab'), activeBtn);
  }
}

function switchAdminTab(tabId, btn) {
  document.querySelectorAll('#adminTabsBar .tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  else {
    const match = document.querySelector(`#adminTabsBar .tab-btn[data-admtab="${tabId}"]`);
    if (match) match.classList.add('active');
  }
  ['tabPwd', 'tabCfg', 'tabRules', 'tabW19', 'tabAudit', 'tabUsers', 'tabStudents', 'tabSchoolYear'].forEach(id => {
    const el = document.getElementById(id); if (el) el.classList.toggle('hidden', id !== tabId);
  });
  if (tabId === 'tabCfg') populateDynamicConfigForm();
  else if (tabId === 'tabRules') renderRulesAdminTab();
  else if (tabId === 'tabW19') { loadManualW19Editor(); loadW19AttStudents(); }
  else if (tabId === 'tabAudit') loadAuditLogsTable();
  else if (tabId === 'tabUsers') loadAdminUsersTab();
  else if (tabId === 'tabStudents') loadAdminStudentsTab();
  else if (tabId === 'tabSchoolYear') loadAcademicYearTab();
}

// --- 6.1 Đổi mật khẩu ---
function checkPwdStrength() {
  const v = (document.getElementById('pwdNew') || {}).value || '';
  let score = 0;
  if (v.length >= 6 && v.length <= 8) score++;
  if (/[a-z]/.test(v)) score++;
  if (/[A-Z]/.test(v)) score++;
  if (/\d/.test(v)) score++;
  if (/[^a-zA-Z0-9]/.test(v)) score++;
  const colors = ['#E11D48', '#F97316', '#F59E0B', '#10B981', '#059669'];
  const segs = document.querySelectorAll('#pwdMeterTrack .pwd-meter-seg');
  segs.forEach((s, i) => { s.style.background = i < score ? colors[Math.max(0, score - 1)] : 'var(--soft-border)'; });
  const bar = document.getElementById('pwdStrengthBar');
  if (bar) bar.textContent = v.length < 6 || v.length > 8 ? 'Cần độ dài đúng 6 đến 8 ký tự.' : (score >= 4 ? 'Mật khẩu mạnh — độ an toàn cao.' : 'Mật khẩu hợp lệ (nên thêm chữ hoa/ký tự đặc biệt).');
}
function submitChangePassword() {
  const oldP = document.getElementById('pwdOld').value.trim();
  const newP = document.getElementById('pwdNew').value.trim();
  const cfm  = document.getElementById('pwdConfirm').value.trim();
  if (!oldP || !newP) { showToast('Vui lòng nhập mật khẩu cũ và mới.', 'warn'); return; }
  if (newP.length < 6 || newP.length > 8) { showToast('Mật khẩu mới phải từ 6 đến 8 ký tự.', 'warn'); return; }
  if (newP !== cfm) { showToast('Mật khẩu nhập lại không khớp.', 'err'); return; }
  runServer('changeUserPassword', [{ userName: APP.user.name, userRole: APP.user.role, oldPin: oldP, newPin: newP }], 'Đang đổi mật khẩu...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) {
      document.getElementById('pwdOld').value = ''; document.getElementById('pwdNew').value = ''; document.getElementById('pwdConfirm').value = '';
      document.getElementById('pwdRemindBanner').classList.add('hidden');
    }
  });
}

// --- 6.2 Cấu hình Động & Lịch trực Sao đỏ ---
function renderSdDayCheckboxes(containerId, selectedDays) {
  const box = document.getElementById(containerId); if (!box) return;
  const set = new Set((selectedDays || []).map(Number));
  const days = [[2, 'Thứ 2'], [3, 'Thứ 3'], [4, 'Thứ 4'], [5, 'Thứ 5'], [6, 'Thứ 6'], [7, 'Thứ 7']];
  box.innerHTML = `<div class="sd-day-row">` + days.map(([d, lbl]) => `<label class="sd-day-pill"><input type="checkbox" value="${d}" ${set.has(d) ? 'checked' : ''}><span>${lbl}</span></label>`).join('') + `</div>`;
}
function readSdDayCheckboxes(containerId) {
  return Array.from(document.querySelectorAll(`#${containerId} input:checked`)).map(i => Number(i.value));
}

function populateDynamicConfigForm() {
  const c = APP.sysConfig || {};
  const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = (v !== undefined && v !== null) ? v : ''; };
  const setC = (id, v) => { const el = document.getElementById(id); if (el) el.checked = (v === true || String(v).toUpperCase() === 'TRUE'); };
  setV('cfgPa1From', c.APPLY_PA1_FROM_WEEK || 13);
  setV('cfgPa1Mode', c.PA1_MODE || 'FIXED_TARGET');
  setV('cfgPa1Target', c.PA1_TARGET_LESSONS || 29);
  setV('cfgBonus100', c.BONUS_100_GOOD_LESSONS || 10);
  setV('cfgG10', c.GRADE_10_LESSONS || 28);
  setV('cfgG11', c.GRADE_11_LESSONS || 29);
  setV('cfgG12', c.GRADE_12_LESSONS || 29);
  setV('cfgWeekCustom', c.WEEK_CUSTOM_LESSONS || '');
  setV('cfgLateCutoff', c.LATE_APPROVAL_CUTOFF || '06:45');
  setV('cfgPeriodMethod', c.PERIOD_RANKING_METHOD || 'AVG');
  setV('cfgW19Min', c.W1_9_SCALE_MIN || 305);
  setV('cfgW19Max', c.W1_9_SCALE_MAX || 455);
  setC('cfgStackSame', c.ALLOW_STACK_SAME_RULE !== false);
  setC('cfgBcsEditOwn', c.ALLOW_BCS_EDIT_OWN_ROSTER !== false);
  setC('cfgShowPhone', c.PUBLIC_SHOW_PHONE);
  setC('cfgPa1Realtime', c.PA1_AUTO_REALTIME !== false);
  setV('cfgTopExc', c.CLASSIFY_TOP_EXCELLENT || 5);
  setV('cfgMinExc', c.CLASSIFY_MIN_EXCELLENT || 380);
  setV('cfgMinGood', c.CLASSIFY_MIN_GOOD || 300);
  setV('cfgSchoolYear', c.SCHOOL_YEAR || '2026 - 2027');
  setV('cfgBghTitle', c.BGH_SIGNER_TITLE || 'HIỆU TRƯỞNG');
  setV('cfgBghName', c.BGH_SIGNER_NAME || '');
  setV('cfgSignerName', c.YOUTH_SIGNER_NAME || 'PHAN THỤY KIM NGÂN');

  runServer('getSaoDoDutyScheduleConfigV352', [], false, res => {
    if (!res || !res.success || !res.config) return;
    const sc = res.config; V39.saoDoCfg = sc;
    renderSdDayCheckboxes('admSdDaysK10', sc.gradeDays && sc.gradeDays['10']);
    renderSdDayCheckboxes('admSdDaysK11', sc.gradeDays && sc.gradeDays['11']);
    renderSdDayCheckboxes('admSdDaysK12', sc.gradeDays && sc.gradeDays['12']);
    setV('admSdOntime', sc.ontimeCutoff || '06:40');
    setV('admSdLateAfter', sc.lateAfter || '06:45');
    setV('admSdLateLim', sc.monthlyLateLimit || 4);
    setV('admSdNearLim', sc.monthlyNearLimit || 6);
  });
}

function saveDynamicConfigForm() {
  const payload = {
    userRole: APP.user.role, userName: APP.user.name,
    APPLY_PA1_FROM_WEEK: document.getElementById('cfgPa1From').value,
    PA1_MODE: document.getElementById('cfgPa1Mode').value,
    PA1_TARGET_LESSONS: document.getElementById('cfgPa1Target').value,
    BONUS_100_GOOD_LESSONS: document.getElementById('cfgBonus100').value,
    GRADE_10_LESSONS: document.getElementById('cfgG10').value,
    GRADE_11_LESSONS: document.getElementById('cfgG11').value,
    GRADE_12_LESSONS: document.getElementById('cfgG12').value,
    WEEK_CUSTOM_LESSONS: document.getElementById('cfgWeekCustom').value.trim(),
    LATE_APPROVAL_CUTOFF: document.getElementById('cfgLateCutoff').value,
    PERIOD_RANKING_METHOD: document.getElementById('cfgPeriodMethod').value,
    W1_9_SCALE_MIN: document.getElementById('cfgW19Min').value,
    W1_9_SCALE_MAX: document.getElementById('cfgW19Max').value,
    ALLOW_STACK_SAME_RULE: document.getElementById('cfgStackSame').checked,
    ALLOW_BCS_EDIT_OWN_ROSTER: document.getElementById('cfgBcsEditOwn').checked,
    PUBLIC_SHOW_PHONE: document.getElementById('cfgShowPhone').checked,
    PA1_AUTO_REALTIME: document.getElementById('cfgPa1Realtime').checked,
    CLASSIFY_TOP_EXCELLENT: document.getElementById('cfgTopExc').value,
    CLASSIFY_MIN_EXCELLENT: document.getElementById('cfgMinExc').value,
    CLASSIFY_MIN_GOOD: document.getElementById('cfgMinGood').value,
    SCHOOL_YEAR: document.getElementById('cfgSchoolYear').value.trim(),
    BGH_SIGNER_TITLE: document.getElementById('cfgBghTitle').value.trim(),
    BGH_SIGNER_NAME: document.getElementById('cfgBghName').value.trim(),
    YOUTH_SIGNER_NAME: document.getElementById('cfgSignerName').value.trim()
  };
  runServer('saveDynamicSystemConfigV30', [payload], 'Đang lưu Cấu hình Động...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.sysConfig) { APP.sysConfig = res.sysConfig; saveSessionLocally({}); }
  });
}
function triggerReapplyClassificationFromW10V31() {
  openFinalConfirm('Áp dụng lại Xếp loại', '<div class="warn-box">Tính lại Xếp loại 25 Chi đoàn từ Tuần 10 đến hiện tại theo cấu hình mới?</div>', () => {
    runServer('reapplyClassificationFromWeek10V31', [{ userRole: APP.user.role, userName: APP.user.name }], 'Đang áp dụng lại xếp loại...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); });
  });
}
function saveV352SaoDoSchedFromAdmin() {
  const payload = {
    userRole: APP.user.role, userName: APP.user.name,
    gradeDays: { '10': readSdDayCheckboxes('admSdDaysK10'), '11': readSdDayCheckboxes('admSdDaysK11'), '12': readSdDayCheckboxes('admSdDaysK12') },
    ontimeCutoff: document.getElementById('admSdOntime').value || '06:40',
    lateAfter: document.getElementById('admSdLateAfter').value || '06:45',
    monthlyLateLimit: Number(document.getElementById('admSdLateLim').value) || 4,
    monthlyNearLimit: Number(document.getElementById('admSdNearLim').value) || 6
  };
  runServer('saveSaoDoDutyScheduleConfigV352', [payload], 'Đang lưu lịch trực Sao đỏ...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.config) V39.saoDoCfg = res.config;
  });
}
function triggerInstallReverseSyncV31() {
  runServer('installReverseSyncTriggerV31', [{ userRole: APP.user.role }], 'Đang bật Đồng bộ ngược...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); });
}
function triggerManualReverseSyncV31() {
  const wk = document.getElementById('cfgRevSyncWeek').value;
  runServer('manualReverseSyncWeekV31', [{ userRole: APP.user.role, userName: APP.user.name, week: wk }], `Đang đồng bộ ngược ${wk}...`, res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); });
}

// --- 6.3 Khung điểm & Chuẩn hóa ---
function renderRulesAdminTab() {
  const groups = Array.from(new Set((APP.rules || []).map(r => r.nhom).filter(Boolean)));
  document.getElementById('rlGroupSel').innerHTML = groups.map(g => `<option value="${esc(g)}">${esc(g)}</option>`).join('') + '<option value="__NEW__">+ Nhóm mới...</option>';
  renderRuleEditorChipsV31();
  document.getElementById('rulesAdminTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Mã</th><th>Nhóm</th><th>Nội dung &amp; Thẻ gợi ý</th><th>Điểm</th><th>Thao tác</th></tr></thead><tbody>` +
    (APP.rules || []).map(r => `<tr><td><b>${esc(r.ma)}</b><div class="text-muted">${esc(r.kyHieu || '')}</div></td><td style="font-size:12px;">${esc(r.nhom)}</td><td><b>${esc(r.ten)}</b><div class="text-muted" style="font-size:11px;">${esc((r.goiY || []).slice(0, 4).join(' • '))}</div></td><td class="${r.diem < 0 ? 'text-err' : (r.diem > 0 ? 'text-ok' : '')}"><b>${r.diem > 0 ? '+' : ''}${r.diem}</b></td><td><div class="icon-act-group"><button type="button" class="icon-btn icon-btn-edit" onclick="editRuleItemV31('${esc(r.ma)}')">${ICON_EDIT_SVG}</button><button type="button" class="icon-btn icon-btn-del" onclick="deleteRuleItemV31('${esc(r.ma)}')">${ICON_DEL_SVG}</button></div></td></tr>`).join('') + `</tbody></table>`;
}
function onRuleGroupSelectChange() { document.getElementById('rlGroupCustom').classList.toggle('hidden', document.getElementById('rlGroupSel').value !== '__NEW__'); }
function renderRuleEditorChipsV31() {
  document.getElementById('rlChipsContainer').innerHTML = (APP.ruleEditorChips || []).map((c, i) => `<span class="v39-tag" onclick="APP.ruleEditorChips.splice(${i},1);renderRuleEditorChipsV31();">${esc(c)} ✕</span>`).join('');
}
function addChipToRuleEditorV31() {
  const inp = document.getElementById('rlChipInput'), v = inp.value.trim();
  if (!v) return;
  if (APP.ruleEditorChips.indexOf(v) === -1) APP.ruleEditorChips.push(v);
  inp.value = ''; renderRuleEditorChipsV31();
}
function resetRuleEditorV31() {
  ['rlOldMa', 'rlMa', 'rlPoints', 'rlKyHieu', 'rlTen', 'rlGroupCustom', 'rlChipInput'].forEach(id => { const e = document.getElementById(id); if (e) e.value = ''; });
  APP.ruleEditorChips = []; renderRuleEditorChipsV31();
}
function editRuleItemV31(ma) {
  const r = (APP.rules || []).find(x => String(x.ma) === String(ma)); if (!r) return;
  document.getElementById('rlOldMa').value = r.ma; document.getElementById('rlMa').value = r.ma;
  document.getElementById('rlGroupSel').value = r.nhom; onRuleGroupSelectChange();
  document.getElementById('rlPoints').value = r.diem; document.getElementById('rlKyHieu').value = r.kyHieu || '';
  document.getElementById('rlTen').value = r.ten || ''; document.getElementById('rlMode').value = r.mode || '1_TRUC_TAI_CONG & 3_DOT_XUAT';
  document.getElementById('rlRepeatMode').value = r.repeatMode || 'UNLIMITED';
  document.getElementById('rlRepeatMins').value = r.repeatMins || 0; document.getElementById('rlPriority').value = r.priority || 20;
  APP.ruleEditorChips = Array.isArray(r.goiY) ? r.goiY.slice() : []; renderRuleEditorChipsV31();
  window.scrollTo({ top: 120, behavior: 'smooth' });
}
function saveRuleEditorV31() {
  const grpSel = document.getElementById('rlGroupSel').value;
  const nhom = grpSel === '__NEW__' ? document.getElementById('rlGroupCustom').value.trim() : grpSel;
  const payload = {
    userRole: APP.user.role, userName: APP.user.name,
    oldMa: document.getElementById('rlOldMa').value.trim(), ma: document.getElementById('rlMa').value.trim(),
    nhom, ten: document.getElementById('rlTen').value.trim(), diem: Number(document.getElementById('rlPoints').value) || 0,
    kyHieu: document.getElementById('rlKyHieu').value.trim(), mode: document.getElementById('rlMode').value,
    repeatMode: document.getElementById('rlRepeatMode').value, repeatMins: Number(document.getElementById('rlRepeatMins').value) || 0,
    priority: Number(document.getElementById('rlPriority').value) || 20, goiY: APP.ruleEditorChips.slice()
  };
  if (!payload.ma || !payload.ten) { showToast('Cần nhập Mã VnEdu và Nội dung mô tả.', 'warn'); return; }
  runServer('saveRuleCatalogItemV31', [payload], 'Đang lưu Mục điểm...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.rules) { APP.rules = res.rules; resetRuleEditorV31(); renderRulesAdminTab(); buildLocalIndexes(null); }
  });
}
function deleteRuleItemV31(ma) {
  openFinalConfirm('Xóa Mục điểm', `<div class="warn-box">Xác nhận xóa mục điểm mã <b>${esc(ma)}</b>?</div>`, () => {
    runServer('deleteRuleCatalogItemV31', [{ userRole: APP.user.role, userName: APP.user.name, ma }], 'Đang xóa mục điểm...', res => {
      showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
      if (res && res.rules) { APP.rules = res.rules; renderRulesAdminTab(); buildLocalIndexes(null); }
    });
  });
}
function triggerMigrateLegacyV33() {
  openFinalConfirm('Chuẩn hóa Dữ liệu lịch sử', '<div class="warn-box">Hệ thống sẽ chuẩn hóa khung điểm & đồng bộ mã lịch sử. Xác nhận thực hiện?</div>', () => {
    runServer('migrateLegacyDataAndRulesV33', [{ userRole: APP.user.role, userName: APP.user.name }], 'Đang chuẩn hóa dữ liệu...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); });
  });
}
function triggerRecalcWeeksV30() {
  const fW = document.getElementById('recalcFromW').value, tW = document.getElementById('recalcToW').value;
  openFinalConfirm('Tính lại điểm theo khoảng tuần', `<div class="warn-box">Tính lại toàn bộ điểm từ <b>${esc(fW)}</b> đến <b>${esc(tW)}</b>?</div>`, () => {
    runServer('recalculateWeeksRangeV30', [{ userRole: APP.user.role, userName: APP.user.name, fromWeek: fW, toWeek: tW }], 'Đang tính lại dữ liệu...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); });
  });
}

// --- 6.4 Tuần 1–9 & Chuyên cần ---
function loadManualW19Editor() {
  const wk = document.getElementById('w19SelectWeek').value;
  runServer('getManualWeek1To9ForEditor', [wk], `Đang tải điểm ${wk}...`, res => {
    if (!res || !res.success) return;
    document.getElementById('w19TableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Chi đoàn</th><th>GVCN</th><th>Điểm cũ</th><th>Quy đổi mới</th></tr></thead><tbody>` +
      (res.rows || []).map(r => `<tr><td><b>${esc(r.lop)}</b></td><td>${esc(r.gvcn)}</td><td><input type="number" step="0.1" class="inp w19-inp" data-lop="${esc(r.lop)}" value="${r.rawScore !== '' ? r.rawScore : ''}" style="max-width:110px;min-height:34px;"></td><td><b>${r.convertedScore !== '' ? r.convertedScore : '—'}</b></td></tr>`).join('') + `</tbody></table>`;
  });
}
function saveManualW19Editor() {
  const scores = Array.from(document.querySelectorAll('.w19-inp')).map(i => ({ lop: i.getAttribute('data-lop'), rawScore: i.value }));
  runServer('saveManualWeek1To9FromEditor', [{
    userRole: APP.user.role, userName: APP.user.name, week: document.getElementById('w19SelectWeek').value,
    targetMin: Number(document.getElementById('w19TargetMin').value) || 305,
    targetMax: Number(document.getElementById('w19TargetMax').value) || 455, scores
  }], 'Đang lưu & quy đổi...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadManualW19Editor(); });
}
function triggerConvertAllW19() {
  runServer('convertAllWeeks1To9Scale', [{ userRole: APP.user.role, targetMin: Number(document.getElementById('w19TargetMin').value) || 305, targetMax: Number(document.getElementById('w19TargetMax').value) || 455 }], 'Đang quy đổi T1–9...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadManualW19Editor(); });
}
function loadW19AttStudents() {
  const cls = document.getElementById('w19AttClass').value, box = document.getElementById('w19AttStudentBox'); if (!cls || !box) return;
  fetchStudentsCached(cls, list => { box.innerHTML = list.map(s => `<label class="stu-item"><input type="checkbox" class="w19-att-cb" value="${esc(s.maHS)}" data-name="${esc(s.hoTen)}"><span>${s.stt}. ${esc(s.hoTen)} (${esc(s.maHS)})</span></label>`).join(''); });
}
function submitW19AttendanceOnly() {
  const students = Array.from(document.querySelectorAll('.w19-att-cb:checked')).map(c => ({ maHS: c.value, hoTen: c.getAttribute('data-name') }));
  if (!students.length) { showToast('Vui lòng chọn ít nhất 1 học sinh.', 'warn'); return; }
  runServer('submitWeek1To9AttendanceOnly', [{
    userRole: APP.user.role, userName: APP.user.name, week: document.getElementById('w19AttWeek').value,
    className: document.getElementById('w19AttClass').value, ruleCode: document.getElementById('w19AttCode').value,
    qty: Number(document.getElementById('w19AttQty').value) || 1, students
  }], 'Đang lưu Chuyên cần T1–9...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) document.querySelectorAll('.w19-att-cb').forEach(c => c.checked = false); });
}

// --- 6.5 Nhật ký, Cảnh báo Thiết bị chống mạo danh & Quét trùng ---
function runManualCleanAnomaliesUI_V352() {
  const incl = !!document.getElementById('chkCleanInclLocked').checked;
  openFinalConfirm('Quét dọn trùng & mâu thuẫn', `<div class="warn-box">Quét dọn toàn bộ trùng chuyên cần & lỗi mâu thuẫn HS vắng học (${incl ? 'BAO GỒM cả tuần đã khóa' : 'chỉ các tuần chưa khóa'})?</div>`, () => {
    runServer('runManualCleanAnomaliesV352', [{ userRole: APP.user.role, userName: APP.user.name, includeLocked: incl }], 'Đang quét dọn dữ liệu...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); loadAuditLogsTable(); });
  });
}
function loadAuditLogsTable() {
  runServer('getDeviceSecurityAlertsV395', [APP.user.role], false, secRes => {
    const wrap = document.getElementById('secDeviceAlertsWrap'); if (!wrap) return;
    const alerts = (secRes && secRes.list) ? secRes.list : [];
    wrap.innerHTML = !alerts.length
      ? '<div class="info-box"><b>Bảo mật Thiết bị (DeviceID):</b> Chưa phát hiện trường hợp đổi tên người khác trên cùng một máy.</div>'
      : `<div class="v395-sec-warn"><div class="flex-between mb-1"><b>Cảnh báo Bảo mật Thiết bị (${alerts.length} lượt đổi tên trên cùng máy)</b></div>` +
        `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Thời gian</th><th>Mã máy &amp; Lớp</th><th>Tên gốc → Tên mới</th><th>Bối cảnh</th></tr></thead><tbody>` +
        alerts.slice(0, 20).map(a => `<tr><td style="font-size:11.5px;">${esc(a.time)}</td><td><code>${esc(a.deviceId.slice(0, 12))}</code> <span class="pill pill-cyan">${esc(a.scope)}</span></td><td><b>${esc(a.prevName)}</b> → <b class="text-err">${esc(a.newName)}</b></td><td style="font-size:11.5px;">${esc(a.context)}</td></tr>`).join('') + `</tbody></table></div></div>`;
  });

  runServer('getUserActivityLogsForAdmin', [APP.user.role], 'Đang tải Nhật ký thao tác...', res => {
    if (!res || !res.success) return;
    document.getElementById('auditTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Thời gian</th><th>Người thao tác</th><th>Hành động</th><th>Đối tượng</th><th>Chi tiết &amp; Lý do</th></tr></thead><tbody>` +
      ((res.logs || []).slice(0, 120).map(l => `<tr><td style="font-size:11.5px;">${esc(l.time)}</td><td><b>${esc(l.user)}</b><div class="text-muted">${esc(l.role)}</div></td><td><span class="pill ${String(l.warn || '').indexOf('CẢNH BÁO') >= 0 ? 'pill-red' : 'pill-blue'}">${esc(l.action)}</span></td><td style="font-size:12px;">${esc(l.target)}</td><td style="font-size:11.5px;">${esc(l.newData || l.oldData || '')}${l.reason ? `<div class="text-muted">Lý do: ${esc(l.reason)}</div>` : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="text-center text-muted">Chưa có nhật ký.</td></tr>') + `</tbody></table>`;
  });
}

// --- 6.6 Tài khoản PIN (Chọn Học sinh bằng Voice • Sinh PIN tự động • Gộp kiêm nhiệm) ---
function loadAdminUsersTab() {
  runServer('getAdminUsersList', [APP.user.role], 'Đang tải danh sách tài khoản...', res => {
    if (!res || !res.success) return;
    APP.adminUsers = res.list || [];
    renderAdminUsersTable();
  });
}
function renderAdminUsersTable() {
  document.getElementById('usersAdminTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Họ tên / Đơn vị</th><th>Vai trò</th><th>PIN</th><th>Phạm vi</th><th>Thao tác</th></tr></thead><tbody>` +
    (APP.adminUsers || []).map(u => `<tr><td><b>${esc(u.name)}</b><div class="text-muted" style="font-size:11.5px;">${esc(u.note || '')}</div></td><td><span class="pill pill-blue">${esc(u.role)}</span></td><td><code>${esc(u.pin)}</code></td><td><b>${esc(u.scope)}</b></td><td><div class="icon-act-group"><button type="button" class="icon-btn icon-btn-edit" onclick="editAdminUserRow(${u.rowIdx})">${ICON_EDIT_SVG}</button><button type="button" class="icon-btn icon-btn-del" onclick="deleteAdminUserRow(${u.rowIdx},'${esc(u.name).replace(/'/g, "\\'")}')">${ICON_DEL_SVG}</button></div></td></tr>`).join('') + `</tbody></table>`;
}
function onUsrStuPickInputV395() {
  const q = (document.getElementById('usrStuPickSearch') || {}).value || '', drop = document.getElementById('usrStuPickDrop');
  if (!drop) return; if (!q.trim()) { drop.classList.add('hidden'); return; }
  const hits = searchStudentsSmartV39(q, 20).items; drop.classList.remove('hidden');
  drop.innerHTML = hits.length
    ? hits.map((s, i) => `<div class="v39-drop-row" data-upi="${i}"><div><b>${esc(s.hoTen)}</b><div class="text-muted" style="font-size:11px;">Mã: ${esc(s.maHS)}${s.ngaySinh ? ' • ' + esc(s.ngaySinh) : ''}</div></div><span class="pill pill-cyan">${esc(s.lop)}</span></div>`).join('')
    : `<div class="text-muted text-center" style="padding:8px;">Không thấy HS khớp "${esc(q)}"</div>`;
  drop.querySelectorAll('.v39-drop-row').forEach((el, i) => {
    el.onclick = () => {
      const s = hits[i];
      if (!usrBatchPickedStudentsV395.some(x => x.maHS === s.maHS && x.lop === s.lop)) usrBatchPickedStudentsV395.push({ lop: s.lop, maHS: s.maHS, hoTen: s.hoTen });
      renderUsrBatchPickedTagsV395();
      document.getElementById('usrStuPickSearch').value = ''; drop.classList.add('hidden');
    };
  });
}
function renderUsrBatchPickedTagsV395() {
  document.getElementById('usrBatchPickedTags').innerHTML = usrBatchPickedStudentsV395.map((s, i) => `<span class="v39-tag" onclick="usrBatchPickedStudentsV395.splice(${i},1);renderUsrBatchPickedTagsV395();">${esc(s.hoTen)} (${esc(s.lop)}) ✕</span>`).join('');
}
function createBatchUsersAutoPinV395() {
  if (!usrBatchPickedStudentsV395.length) { showToast('Hãy tìm và chọn ít nhất 1 học sinh trước.', 'warn'); return; }
  const role = document.getElementById('usrBatchRole').value;
  const title = document.getElementById('usrBatchTitle').value.trim() || (role === 'SAO_DO' ? 'Sao đỏ' : 'Ban Cán sự');
  runServer('createBatchUsersWithAutoPinV395', [{
    userRole: APP.user.role, userName: APP.user.name, role, title, students: usrBatchPickedStudentsV395
  }], 'Đang cấp tài khoản & sinh PIN tự động...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) {
      usrBatchPickedStudentsV395 = []; renderUsrBatchPickedTagsV395();
      if (res.list) { APP.adminUsers = res.list; renderAdminUsersTable(); }
      const combined = [].concat(res.created || [], res.merged || []);
      usrLastCreatedBatchV395 = combined;
      const box = document.getElementById('usrNewCreatedBox');
      if (box && combined.length) {
        box.classList.remove('hidden');
        box.innerHTML = `<div class="info-box mt-2"><div class="flex-between mb-1"><b class="text-ok">Danh sách Người dùng mới cấp PIN (${combined.length})</b><button type="button" class="btn btn-cyan btn-sm" onclick="copyNewCreatedPinsV395()">Sao chép gửi Zalo</button></div>` +
          `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Lớp</th><th>Tài khoản hiển thị</th><th>Vai trò</th><th>Mã PIN mới</th></tr></thead><tbody>` +
          combined.map(x => `<tr><td><b>${esc(x.lop)}</b></td><td><b>${esc(x.displayName)}</b></td><td><span class="pill pill-blue">${esc(x.role)}</span></td><td><b class="text-royal" style="font-size:14px;">${esc(x.pin)}</b></td></tr>`).join('') + `</tbody></table></div></div>`;
      }
    }
  });
}
function copyNewCreatedPinsV395() {
  if (!usrLastCreatedBatchV395.length) return;
  const txt = 'DANH SÁCH MÃ PIN ĐĂNG NHẬP HỆ THỐNG THI ĐUA (GIỮ BÍ MẬT):\n' + usrLastCreatedBatchV395.map((x, i) => `${i + 1}. ${x.displayName} | PIN: ${x.pin}`).join('\n');
  navigator.clipboard.writeText(txt).then(() => showToast('Đã sao chép danh sách PIN mới!', 'ok')).catch(() => showToast('Không thể sao chép tự động.', 'warn'));
}

function editAdminUserRow(rowIdx) {
  const u = (APP.adminUsers || []).find(x => x.rowIdx === rowIdx); if (!u) return;
  document.getElementById('usrRowIdx').value = u.rowIdx; document.getElementById('usrName').value = u.name;
  document.getElementById('usrRole').value = u.role; document.getElementById('usrPin').value = u.pin;
  document.getElementById('usrScope').value = u.scope; document.getElementById('usrNote').value = u.note || '';
}
function resetAdminUserForm() { ['usrRowIdx', 'usrName', 'usrPin', 'usrNote'].forEach(id => document.getElementById(id).value = ''); document.getElementById('usrScope').value = 'ALL'; }
function saveAdminUserForm() {
  const payload = {
    userRole: APP.user.role, adminName: APP.user.name, rowIdx: Number(document.getElementById('usrRowIdx').value) || 0,
    name: document.getElementById('usrName').value.trim(), role: document.getElementById('usrRole').value,
    pin: document.getElementById('usrPin').value.trim(), scope: document.getElementById('usrScope').value.trim() || 'ALL',
    note: document.getElementById('usrNote').value.trim()
  };
  if (!payload.name || !payload.pin) { showToast('Cần nhập Họ tên và Mã PIN.', 'warn'); return; }
  runServer('saveAdminUserAccount', [payload], 'Đang lưu tài khoản...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) { resetAdminUserForm(); loadAdminUsersTab(); }
  });
}
function deleteAdminUserRow(rowIdx, name) {
  openFinalConfirm('Xóa Tài khoản', `<div class="warn-box">Xác nhận xóa tài khoản <b>${esc(name)}</b>?</div>`, () => {
    runServer('deleteAdminUserAccount', [{ userRole: APP.user.role, adminName: APP.user.name, rowIdx }], 'Đang xóa tài khoản...', res => {
      showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
      if (res && res.success) loadAdminUsersTab();
    });
  });
}

// --- 6.7 Học sinh 25 lớp & Đa Năm học ---
function loadAdminStudentsTab() {
  const cls = document.getElementById('admStuClass').value; if (!cls) return;
  runServer('getStudentsByClass', [cls], `Đang tải DS lớp ${cls}...`, res => {
    const list = (res && res.students) ? res.students : [];
    APP.studentsCache[cls] = list;
    document.getElementById('admStuTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>STT</th><th>Mã HS</th><th>Họ và tên</th><th>Ngày sinh</th><th>Thao tác</th></tr></thead><tbody>` +
      (list.map(s => `<tr><td>${s.stt}</td><td><code>${esc(s.maHS)}</code></td><td><b>${esc(s.hoTen)}</b></td><td>${esc(s.ngaySinh || '')}</td><td><div class="icon-act-group"><button type="button" class="icon-btn icon-btn-edit" onclick="editAdminStudentRow(${s.rowIdx || 0},'${esc(s.maHS)}','${esc(s.hoTen).replace(/'/g, "\\'")}','${esc(s.ngaySinh || '')}')">${ICON_EDIT_SVG}</button><button type="button" class="icon-btn icon-btn-del" onclick="deleteAdminStudentRow(${s.rowIdx || 0},'${esc(s.hoTen).replace(/'/g, "\\'")}')">${ICON_DEL_SVG}</button></div></td></tr>`).join('') || '<tr><td colspan="5" class="text-center text-muted">Chưa có học sinh.</td></tr>') + `</tbody></table>`;
  });
}
function editAdminStudentRow(rowIdx, maHS, hoTen, dob) {
  document.getElementById('admStuRowIdx').value = rowIdx || ''; document.getElementById('admStuCode').value = maHS || '';
  document.getElementById('admStuName').value = hoTen || ''; document.getElementById('admStuDob').value = dob || '';
}
function resetAdminStudentForm() { ['admStuRowIdx', 'admStuCode', 'admStuName', 'admStuDob'].forEach(id => document.getElementById(id).value = ''); }
function saveAdminStudentForm() {
  const payload = {
    userRole: APP.user.role, adminName: APP.user.name, className: document.getElementById('admStuClass').value,
    rowIdx: Number(document.getElementById('admStuRowIdx').value) || 0,
    maHS: document.getElementById('admStuCode').value.trim(), hoTen: document.getElementById('admStuName').value.trim(),
    ngaySinh: document.getElementById('admStuDob').value.trim()
  };
  if (!payload.hoTen) { showToast('Cần nhập Họ và tên học sinh.', 'warn'); return; }
  runServer('saveAdminStudentRecord', [payload], 'Đang lưu Học sinh...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) { resetAdminStudentForm(); loadAdminStudentsTab(); syncOfflineCatalogV39(true); }
  });
}
function deleteAdminStudentRow(rowIdx, hoTen) {
  openFinalConfirm('Xóa Học sinh', `<div class="warn-box">Xác nhận xóa học sinh <b>${esc(hoTen)}</b> khỏi lớp ${esc(document.getElementById('admStuClass').value)}?</div>`, () => {
    runServer('deleteAdminStudentRecord', [{ userRole: APP.user.role, adminName: APP.user.name, className: document.getElementById('admStuClass').value, rowIdx }], 'Đang xóa học sinh...', res => {
      showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
      if (res && res.success) { loadAdminStudentsTab(); syncOfflineCatalogV39(true); }
    });
  });
}

function loadAcademicYearTab() {
  runServer('getAcademicYearManagementV31', [APP.user.role], false, res => {
    if (!res || !res.success) return;
    const list = res.archives || [];
    document.getElementById('syArchivesWrap').innerHTML = !list.length ? '' : `<div class="info-box"><b>Các bản sao lưu năm học cũ:</b><ul style="margin:6px 0 0;padding-left:18px;">` + list.map(a => `<li><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.name)}</a> (${esc(a.time)})</li>`).join('') + `</ul></div>`;
  });
}
function triggerStartNewSchoolYearV31() {
  const ny = document.getElementById('syNewYear').value.trim(), mode = document.getElementById('syRolloverMode').value;
  if (!ny) { showToast('Vui lòng nhập Tên năm học mới.', 'warn'); return; }
  openFinalConfirm('Khởi tạo Năm học mới', `<div class="warn-box">Hệ thống sẽ sao lưu toàn bộ năm học hiện tại lên Google Drive rồi chuyển sang năm học <b>${esc(ny)}</b>. Xác nhận thực hiện?</div>`, () => {
    runServer('startNewSchoolYearV31', [{ userRole: APP.user.role, adminName: APP.user.name, newSchoolYear: ny, rolloverMode: mode }], 'Đang sao lưu & khởi tạo năm học mới...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadAcademicYearTab(); });
  });
}
function triggerBulkImportStudentsV31() {
  const cls = document.getElementById('syImportClass').value, raw = document.getElementById('syImportText').value.trim();
  if (!raw) { showToast('Vui lòng dán danh sách học sinh từ Excel.', 'warn'); return; }
  runServer('bulkImportStudentsToClassV31', [{ userRole: APP.user.role, adminName: APP.user.name, className: cls, rawText: raw }], `Đang nhập danh sách lớp ${cls}...`, res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) { document.getElementById('syImportText').value = ''; syncOfflineCatalogV39(true); }
  });
}

// --- 6.8 Hàng đợi Admin phê duyệt khẩn ---
function openAdminUrgentModal() {
  const list = APP.pendingOverwrites || [], bd = document.getElementById('adminUrgentBody');
  bd.innerHTML = !list.length ? '<div class="info-box text-center text-ok">Hiện không có đề nghị hoặc cảnh báo nào chờ duyệt.</div>'
    : list.map(it => {
        const isSec = String(it.moduleName || '').indexOf('Bảo mật') >= 0;
        return `<div class="card" style="padding:11px;margin-bottom:8px;border-left:4px solid ${isSec ? 'var(--err)' : 'var(--warn)'};">
          <div class="flex-between mb-1"><b>${esc(it.maYC)} • ${esc(it.moduleName)}</b><span class="pill ${isSec ? 'pill-red' : 'pill-amber'}">${esc(it.lop || 'ALL')} • ${esc(it.week || '')}</span></div>
          <div class="text-muted" style="font-size:11.5px;">Người gửi: <b>${esc(it.actorName)}</b> (${esc(it.time)})</div>
          <div class="mt-1" style="font-size:12.5px;"><b>Cũ:</b> ${esc(it.oldSummary)}<br><b>Mới:</b> ${esc(it.newSummary)}<br><b>Lý do:</b> ${esc(it.reason)}</div>
          <div class="flex-wrap mt-2">
            <button type="button" class="btn btn-ok btn-sm" onclick="resolveUrgentItemAdmin(${it.rowIdx},'APPROVED')">${isSec ? 'Đã kiểm tra (Đóng)' : 'Chấp thuận &amp; Áp dụng'}</button>
            <button type="button" class="btn btn-ghost btn-sm" onclick="resolveUrgentItemAdmin(${it.rowIdx},'REJECTED')">Từ chối</button>
          </div></div>`;
      }).join('');
  openModal('modalAdminUrgent');
}
function resolveUrgentItemAdmin(rowIdx, decision) {
  runServer('resolveOverwriteRequestByAdminV29', [{ userRole: APP.user.role, adminName: APP.user.name, rowIdx, decision }], 'Đang xử lý yêu cầu...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) {
      APP.pendingOverwrites = (APP.pendingOverwrites || []).filter(x => x.rowIdx !== rowIdx);
      updateUrgentTopBadge(); openAdminUrgentModal();
    }
  });
}
// === HẾT PHẦN 5B-1 — DÁN TIẾP PHẦN 5B-2 (ĐOẠN KẾT CUỐI CÙNG) NGAY DƯỚI DÒNG NÀY ===

// ============================================================================
// 7. PHÂN HỆ 7: ĐIỂM DANH SAO ĐỎ (CÓ SỬA/XÓA THỐNG KÊ), LỊCH TRỰC, BCS & BTV
// ============================================================================
const SD_ATT = { portal: null, reportRows: [], pickedIds: new Set(), editingRec: null };

function openHub7Default() {
  const btn = document.getElementById('btnTabH7Attendance');
  switchHub7Tab('h7Attendance', btn);
}
function switchHub7Tab(panelId, btn) {
  document.querySelectorAll('#viewHub7 .tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  ['h7Attendance', 'h7Duty', 'h7SaoDo', 'h7Bcs', 'h7Btv', 'h7Guide'].forEach(id => {
    const el = document.getElementById(id); if (el) el.classList.toggle('hidden', id !== panelId);
  });
  syncSdFloatingBar();
  if (panelId === 'h7Attendance') { loadV352SaoDoAttendancePortal(); loadV352SaoDoAttendanceReport(); }
  else if (panelId === 'h7Duty' || panelId === 'h7SaoDo' || panelId === 'h7Bcs' || panelId === 'h7Btv') {
    loadSaoDoPortalV31();
  }
}

function syncSdFloatingBar() {
  const bar = document.getElementById('v356SdFloatingBar'); if (!bar) return;
  const inH7 = APP.activeHub === 7 && !document.getElementById('h7Attendance').classList.contains('hidden');
  const isAdmin = APP.user && APP.user.role === 'ADMIN';
  const cnt = SD_ATT.pickedIds.size;
  const adminBar = document.getElementById('sdAttAdminBar');
  const barOffScreen = adminBar ? (adminBar.getBoundingClientRect().bottom < 70) : false;
  const show = inH7 && isAdmin && (cnt > 0 || barOffScreen);
  bar.classList.toggle('hidden', !show);
  if (!show) return;
  document.getElementById('v356FltCountTxt').textContent = `Đã chọn: ${cnt}`;
  document.getElementById('v356FltClearBtn').classList.toggle('hidden', cnt === 0);
}

function loadV352SaoDoAttendancePortal() {
  const dateVN = isoToVN(document.getElementById('sdAttDate').value || getTodayIso());
  const showAll = !!document.getElementById('sdAttShowAllGrades').checked;
  runServer('getSaoDoAttendancePortalV352', [{ date: dateVN, showAllGrades: showAll, userRole: APP.user ? APP.user.role : '' }], 'Đang tải danh sách trực Sao đỏ...', res => {
    if (!res || !res.success) { showToast((res && res.message) || 'Lỗi tải lịch trực Sao đỏ.', 'err'); return; }
    SD_ATT.portal = res; SD_ATT.pickedIds.clear();
    if (res.scheduleConfig) V39.saoDoCfg = res.scheduleConfig;
    const isAdmin = APP.user && APP.user.role === 'ADMIN';
    const b = document.getElementById('sdAttSchedBanner');
    b.innerHTML = `<b>${esc(res.thu || '')}, ${esc(res.dateVN || dateVN)}</b> • Khối trực hôm nay: <b class="text-royal">${esc((res.dutyGrades || []).map(g => 'Khối ' + g).join(', ') || 'Ngày nghỉ')}</b>` +
      ` • Đúng giờ ≤ <b>${esc((res.scheduleConfig && res.scheduleConfig.ontimeCutoff) || '06:40')}</b> (+5đ) | Trễ > <b>${esc((res.scheduleConfig && res.scheduleConfig.lateAfter) || '06:45')}</b>`;
    const sm = res.stats || { total: 0, ontime: 0, near: 0, late: 0, vcp: 0, vkp: 0, pending: 0 };
    document.getElementById('sdAttStatsStrip').innerHTML =
      `<div class="stat-card sc-total"><div class="stat-val">${sm.total}</div><div class="stat-lbl">Phân công trực</div></div>` +
      `<div class="stat-card sc-plus"><div class="stat-val">${sm.ontime}</div><div class="stat-lbl">Đúng giờ (+5đ)</div></div>` +
      `<div class="stat-card sc-rank"><div class="stat-val">${sm.near + sm.late}</div><div class="stat-lbl">Sát / Trễ giờ</div></div>` +
      `<div class="stat-card sc-minus"><div class="stat-val">${sm.vcp}/${sm.vkp}</div><div class="stat-lbl">Vắng CP / KP</div></div>`;
    document.getElementById('sdAttAdminBar').classList.toggle('hidden', !isAdmin);
    renderV352SaoDoChecklist();
  });
}

function renderV352SaoDoChecklist() {
  const res = SD_ATT.portal; if (!res) return;
  const isAdmin = APP.user && APP.user.role === 'ADMIN', list = res.roster || [];
  document.getElementById('sdAttPickedCnt').textContent = SD_ATT.pickedIds.size;
  const chkAll = document.getElementById('sdAttChkAll');
  const pendingItems = list.filter(m => !m.marked);
  if (chkAll) chkAll.checked = pendingItems.length > 0 && pendingItems.every(m => SD_ATT.pickedIds.has(m.key));

  document.getElementById('sdAttChecklistWrap').innerHTML = !list.length
    ? '<div class="info-box text-center text-muted">Không có Sao đỏ trực theo lịch ngày này (bấm tích "Hiện cả 3 khối" nếu trực bù).</div>'
    : list.map(m => {
        const picked = SD_ATT.pickedIds.has(m.key);
        const stCls = m.tierCode === 'ONTIME' ? 'sd-sb-ontime' : (m.tierCode === 'NEAR' ? 'sd-sb-near' : (m.tierCode === 'LATE' ? 'sd-sb-late' : (m.status === 'VANG_CO_PHEP' ? 'sd-sb-vcp' : (m.status === 'VANG_KHONG_PHEP' ? 'sd-sb-vkp' : 'sd-sb-wait'))));
        const safeKey = esc(m.key).replace(/'/g, "\\'");
        const actsHtml = !isAdmin ? '' : (m.marked
          ? `<div class="sd-att-acts">
               <button type="button" class="icon-btn icon-btn-edit" title="Sửa điểm danh" onclick="openEditV352SaoDoAttModal('${esc(m.recordId || '')}','${safeKey}')">${ICON_EDIT_SVG}</button>
               <button type="button" class="icon-btn icon-btn-del" title="Xóa điểm danh (tự hoàn điểm)" onclick="deleteV395SaoDoAttRow('${esc(m.recordId || '')}','${esc(res.dateVN)}','${esc(m.lop)}','${esc(m.hoTen).replace(/'/g, "\\'")}')">${ICON_DEL_SVG}</button>
             </div>`
          : `<div class="sd-att-acts">
               <button type="button" class="sd-row-act sd-ra-ok" title="Có mặt" onclick="submitV352SaoDoSingle('${safeKey}','CO_MAT')">${SVG_V39.check(15)}</button>
               <button type="button" class="sd-row-act sd-ra-vcp" title="Vắng có phép" onclick="submitV352SaoDoSingle('${safeKey}','VANG_CO_PHEP')">${SVG_V39.vcp(15)}</button>
               <button type="button" class="sd-row-act sd-ra-vkp" title="Vắng không phép (-5đ)" onclick="submitV352SaoDoSingle('${safeKey}','VANG_KHONG_PHEP')">${SVG_V39.x(15)}</button>
             </div>`);
        return `<div class="sd-att-card ${m.marked ? 'is-marked' : (picked ? 'is-picked' : '')}">
          ${isAdmin && !m.marked ? `<input type="checkbox" class="sd-att-cb" ${picked ? 'checked' : ''} onchange="toggleV352SaoDoItem('${safeKey}',this.checked)">` : ''}
          <div class="sd-att-info">
            <div class="sd-att-name"><span class="pill pill-cyan" style="padding:1px 7px;font-size:11px;">${esc(m.lop)}</span> ${esc(m.hoTen)}${m.viaQr ? '<span class="sd-qr-tag">QR</span>' : ''}</div>
            <div class="sd-att-meta">${esc(m.chucDanh || 'Sao đỏ')}${m.presentTime ? (' • Giờ: ' + esc(m.presentTime)) : ''}</div>
            <div class="mt-1"><span class="sd-status-box ${stCls}">${esc(m.statusLabel || 'Chưa điểm danh')}</span></div>
          </div>${actsHtml}</div>`;
      }).join('');
  syncSdFloatingBar();
}

function toggleV352SaoDoItem(key, ck) { if (ck) SD_ATT.pickedIds.add(key); else SD_ATT.pickedIds.delete(key); renderV352SaoDoChecklist(); }
function toggleAllV352SaoDoPending(ck) {
  SD_ATT.pickedIds.clear();
  if (ck && SD_ATT.portal) (SD_ATT.portal.roster || []).filter(m => !m.marked).forEach(m => SD_ATT.pickedIds.add(m.key));
  renderV352SaoDoChecklist();
}
function submitV352SaoDoSingle(key, status) {
  const m = ((SD_ATT.portal && SD_ATT.portal.roster) || []).find(x => x.key === key); if (!m) return;
  sendV352SaoDoEntries([m], status);
}
function submitV352SaoDoBatch(status) {
  const list = ((SD_ATT.portal && SD_ATT.portal.roster) || []).filter(m => SD_ATT.pickedIds.has(m.key));
  if (!list.length) { showToast('Vui lòng tích chọn ít nhất 1 Sao đỏ.', 'warn'); return; }
  sendV352SaoDoEntries(list, status);
}
function sendV352SaoDoEntries(members, status) {
  const dateVN = isoToVN(document.getElementById('sdAttDate').value || getTodayIso());
  const hhmm = document.getElementById('sdAttTime').value || getNowTimeHHMM();
  const entries = members.map(m => ({ date: dateVN, timeHHMM: hhmm, lop: m.lop, maHS: m.maHS, hoTen: m.hoTen, chucDanh: m.chucDanh || 'Sao đỏ', status, note: '' }));
  runServer('submitSaoDoAttendanceBatchV352', [{ userRole: APP.user.role, userName: APP.user.name, entries }], 'Đang lưu điểm danh Sao đỏ...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) { SD_ATT.pickedIds.clear(); loadV352SaoDoAttendancePortal(); loadV352SaoDoAttendanceReport(); }
  });
}

function openEditV352SaoDoAttModal(recordId, keyOrIdx) {
  let rec = null;
  if (recordId) rec = (SD_ATT.reportRows || []).find(r => String(r.recordId) === String(recordId));
  if (!rec && SD_ATT.portal) rec = (SD_ATT.portal.roster || []).find(m => (recordId && String(m.recordId) === String(recordId)) || m.key === keyOrIdx);
  if (!rec) { showToast('Không tìm thấy dữ liệu bản ghi để sửa.', 'warn'); return; }
  SD_ATT.editingRec = rec;
  document.getElementById('edSdAttInfo').innerHTML = `<b>${esc(rec.hoTen)}</b> (${esc(rec.lop)}) • Ngày: <b>${esc(rec.dateVN || (SD_ATT.portal && SD_ATT.portal.dateVN) || '')}</b>`;
  document.getElementById('edSdAttStatus').value = rec.status || 'CO_MAT';
  document.getElementById('edSdAttTimeWrap').classList.toggle('hidden', (rec.status || 'CO_MAT') !== 'CO_MAT');
  const mTime = String(rec.presentTime || '').match(/(\d{1,2})[h:](\d{2})/);
  document.getElementById('edSdAttTime').value = mTime ? `${mTime[1].padStart(2, '0')}:${mTime[2]}` : getNowTimeHHMM();
  document.getElementById('edSdAttNote').value = rec.note || '';
  openModal('modalEditSaoDoAttV352');
}
function saveEditV352SaoDoAttModal() {
  const rec = SD_ATT.editingRec; if (!rec) return;
  const st = document.getElementById('edSdAttStatus').value;
  runServer('updateSaoDoAttendanceRecordV352', [{
    userRole: APP.user.role, userName: APP.user.name, recordId: rec.recordId || '',
    dateVN: rec.dateVN || (SD_ATT.portal && SD_ATT.portal.dateVN) || isoToVN(getTodayIso()),
    lop: rec.lop, maHS: rec.maHS || '', hoTen: rec.hoTen,
    status: st, timeHHMM: document.getElementById('edSdAttTime').value || '06:35',
    note: document.getElementById('edSdAttNote').value.trim()
  }], 'Đang cập nhật điểm danh Sao đỏ...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) { closeModal('modalEditSaoDoAttV352'); loadV352SaoDoAttendancePortal(); loadV352SaoDoAttendanceReport(); }
  });
}

// XÓA ĐIỂM DANH SAO ĐỎ (CHUYỂN THÙNG RÁC + TỰ GỠ ĐIỂM + TÍNH LẠI PHẠT THÁNG)
function deleteV395SaoDoAttRow(recordId, dateVN, lop, hoTen) {
  openActionReasonModal({
    title: 'Xóa lượt điểm danh Sao đỏ',
    message: `Chuyển điểm danh Sao đỏ của <b>${esc(hoTen)}</b> (${esc(lop)} • ${esc(dateVN)}) vào <b>Thùng rác</b> và tự động hoàn lại điểm (+5đ / -5đ / phạt tháng)?`,
    label: 'Lý do xóa', defaultVal: 'Điểm danh nhầm', btnText: 'Xóa & Hoàn điểm',
    onConfirm: reason => {
      runServer('deleteSaoDoAttendanceRecordV395', [{
        userRole: APP.user.role, userName: APP.user.name, recordId, dateVN, lop, hoTen, reason
      }], 'Đang xóa & hoàn lại điểm...', res => {
        showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
        if (res && res.success) { loadV352SaoDoAttendancePortal(); loadV352SaoDoAttendanceReport(); }
      });
    }
  });
}

function openV352SaoDoSchedModal() {
  const sc = V39.saoDoCfg || { gradeDays: { '10': [2, 5], '11': [3, 6], '12': [4, 7] }, ontimeCutoff: '06:40', lateAfter: '06:45', monthlyLateLimit: 4, monthlyNearLimit: 6 };
  renderSdDayCheckboxes('modSdDaysK10', sc.gradeDays && sc.gradeDays['10']);
  renderSdDayCheckboxes('modSdDaysK11', sc.gradeDays && sc.gradeDays['11']);
  renderSdDayCheckboxes('modSdDaysK12', sc.gradeDays && sc.gradeDays['12']);
  document.getElementById('modSdOntime').value = sc.ontimeCutoff || '06:40';
  document.getElementById('modSdLateAfter').value = sc.lateAfter || '06:45';
  document.getElementById('modSdLateLim').value = sc.monthlyLateLimit || 4;
  document.getElementById('modSdNearLim').value = sc.monthlyNearLimit || 6;
  openModal('modalSaoDoSchedCfgV352');
}
function saveV352SaoDoSchedModal() {
  const payload = {
    userRole: APP.user.role, userName: APP.user.name,
    gradeDays: { '10': readSdDayCheckboxes('modSdDaysK10'), '11': readSdDayCheckboxes('modSdDaysK11'), '12': readSdDayCheckboxes('modSdDaysK12') },
    ontimeCutoff: document.getElementById('modSdOntime').value || '06:40',
    lateAfter: document.getElementById('modSdLateAfter').value || '06:45',
    monthlyLateLimit: Number(document.getElementById('modSdLateLim').value) || 4,
    monthlyNearLimit: Number(document.getElementById('modSdNearLim').value) || 6
  };
  runServer('saveSaoDoDutyScheduleConfigV352', [payload], 'Đang lưu cấu hình lịch trực...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) { if (res.config) V39.saoDoCfg = res.config; closeModal('modalSaoDoSchedCfgV352'); loadV352SaoDoAttendancePortal(); }
  });
}

function onV352SaoDoRepPeriodChange() {
  const p = document.getElementById('sdRepPeriod').value;
  document.getElementById('sdRepDate').classList.toggle('hidden', p !== 'DAY');
  document.getElementById('sdRepWeek').classList.toggle('hidden', p !== 'WEEK');
  document.getElementById('sdRepMonth').classList.toggle('hidden', p !== 'MONTH');
}
function loadV352SaoDoAttendanceReport() {
  const payload = {
    periodType: document.getElementById('sdRepPeriod').value, date: isoToVN(document.getElementById('sdRepDate').value),
    week: document.getElementById('sdRepWeek').value, month: document.getElementById('sdRepMonth').value,
    khoi: document.getElementById('sdRepKhoi').value, className: document.getElementById('sdRepClass').value,
    statusFilter: document.getElementById('sdRepStatus').value
  };
  runServer('getSaoDoAttendanceReportV352', [payload], false, res => {
    if (!res || !res.success) return;
    SD_ATT.reportRows = res.rows || [];
    const sm = res.summary || { total: 0, ontime: 0, near: 0, late: 0, vcp: 0, vkp: 0, rate: 0 };
    const isAdmin = APP.user && APP.user.role === 'ADMIN';
    const bar = document.getElementById('sdRepSummaryBar'); bar.classList.remove('hidden');
    bar.innerHTML = `<b>${esc(res.periodLabel || '')}</b> • Chuyên cần: <b>${sm.rate}% (${sm.present || 0}/${sm.total})</b> • Đúng giờ: <b class="text-ok">${sm.ontime}</b> • Sát giờ: <b>${sm.near}</b> • Trễ: <b class="text-warn">${sm.late}</b> • Vắng CP: <b>${sm.vcp}</b> • Vắng KP: <b class="text-err">${sm.vkp}</b>`;
    document.getElementById('sdRepTableWrap').innerHTML = `<table class="tbl"><thead><tr>
      <th>STT</th><th>Họ tên &amp; Chức danh</th><th>Lớp</th><th>Ngày trực &amp; Trạng thái</th><th>Giờ có mặt</th><th>Nhận xét &amp; Điểm</th><th>Lời muốn nói</th>${isAdmin ? '<th>Sửa/Xóa</th>' : ''}
    </tr></thead><tbody>` +
    (SD_ATT.reportRows.map((r, i) => {
      const pCls = r.points > 0 ? 'pill-green' : (r.points < 0 ? 'pill-red' : (r.status === 'VANG_CO_PHEP' ? 'pill-cyan' : 'pill-amber'));
      const actTd = isAdmin ? `<td><div class="icon-act-group">
        <button type="button" class="icon-btn icon-btn-edit" title="Sửa điểm danh" onclick="openEditV352SaoDoAttModal('${esc(r.recordId || '')}')">${ICON_EDIT_SVG}</button>
        <button type="button" class="icon-btn icon-btn-del" title="Xóa &amp; Hoàn điểm" onclick="deleteV395SaoDoAttRow('${esc(r.recordId || '')}','${esc(r.dateVN)}','${esc(r.lop)}','${esc(r.hoTen).replace(/'/g, "\\'")}')">${ICON_DEL_SVG}</button>
      </div></td>` : '';
      return `<tr><td>${i + 1}</td><td><b>${esc(r.hoTen)}</b><div class="text-muted" style="font-size:11px;">${esc(r.chucDanh || '')}</div></td><td><b>${esc(r.lop)}</b></td>
        <td style="font-size:12px;"><b>${esc(r.thu || '')}, ${esc(r.dateVN)}</b><div class="text-muted">${esc(r.statusShort || '')}</div></td>
        <td>${esc(r.presentTime || '—')}</td>
        <td><span class="pill ${pCls}">${esc(r.tierLabel || r.status)}</span><div style="font-size:11.5px;margin-top:2px;"><b>${r.points > 0 ? '+' : ''}${r.points}đ</b></div></td>
        <td style="font-size:11.5px;">${esc(r.remark || '')}</td>${actTd}</tr>`;
    }).join('') || `<tr><td colspan="${isAdmin ? 8 : 7}" class="text-center text-muted">Chưa có dữ liệu điểm danh Sao đỏ trong kỳ.</td></tr>`) + `</tbody></table>`;
  });
}
function exportV352SaoDoAttendanceA4() {
  exportDocA4('SAO_DO_ATTENDANCE_REPORT', {
    periodType: document.getElementById('sdRepPeriod').value, date: isoToVN(document.getElementById('sdRepDate').value),
    week: document.getElementById('sdRepWeek').value, month: document.getElementById('sdRepMonth').value,
    khoi: document.getElementById('sdRepKhoi').value, className: document.getElementById('sdRepClass').value,
    statusFilter: document.getElementById('sdRepStatus').value
  });
}
function exportV356SaoDoGateSchedule(mode) { exportDocA4('SAO_DO_GATE_SCHEDULE', { mode, date: isoToVN(document.getElementById('sdAttDate').value || getTodayIso()) }); }
function copyV356SaoDoZaloNotice(mode) {
  const res = SD_ATT.portal;
  if (!res) { showToast('Đang tải danh sách trực, thử lại sau 1 giây.', 'warn'); return; }
  const sc = res.scheduleConfig || { ontimeCutoff: '06:40', lateAfter: '06:45' };
  const list = (res.roster || []).map((m, i) => `${i + 1}. ${m.lop} — ${m.hoTen} (${m.chucDanh || 'Sao đỏ'})`).join('\n');
  const txt = `THÔNG BÁO LỊCH TRỰC CỔNG SAO ĐỎ (${mode === 'WEEK' ? 'TUẦN NÀY' : (res.thu + ' ' + res.dateVN)})\n` +
    `• Khối trực: ${(res.dutyGrades || []).map(g => 'Khối ' + g).join(', ')}\n` +
    `• Giờ có mặt: Trước ${sc.ontimeCutoff} (+5đ trách nhiệm) | Sau ${sc.lateAfter} tính trễ.\n` +
    (list ? (`Danh sách hôm nay:\n${list}`) : 'Vui lòng xem chi tiết trên ứng dụng Thi đua Chi đoàn.');
  navigator.clipboard.writeText(txt).then(() => showToast('Đã sao chép tin nhắn Zalo gửi nhóm Sao đỏ!', 'ok')).catch(() => showToast('Không thể sao chép tự động.', 'warn'));
}

// --- 7.2 Lịch trực chéo, Đội Sao đỏ, Ban Cán sự, BTV QĐ 94 ---
function loadSaoDoPortalV31() {
  runServer('getSaoDoAndDutyPortalV31', [{
    userRole: APP.user.role, userScope: APP.user.scope,
    date: isoToVN(document.getElementById('sdDutyDate').value || getTodayIso()),
    week: document.getElementById('sdDutyWeek').value || APP.currentWeek
  }], 'Đang tải danh sách Sao đỏ, BCS & BTV...', res => {
    if (!res || !res.success) return;
    APP.saoDoPortal = res;
    const isAdmin = APP.user && APP.user.role === 'ADMIN';
    const canEditClass = isAdmin || (APP.sysConfig && APP.sysConfig.ALLOW_BCS_EDIT_OWN_ROSTER !== false && (APP.user.role === 'BAN_CAN_SU' || APP.user.role === 'SAO_DO' || APP.user.role === 'GVCN'));
    document.getElementById('sdEditCard').classList.toggle('hidden', !canEditClass);
    document.getElementById('bcsEditCard').classList.toggle('hidden', !canEditClass);
    document.getElementById('bcsAdminRoleMgr').classList.toggle('hidden', !isAdmin);

    const bcsRoleSel = document.getElementById('bcsFormRole');
    if (bcsRoleSel && Array.isArray(res.bcsRoles)) bcsRoleSel.innerHTML = res.bcsRoles.map(r => `<option value="${esc(r)}">${esc(r)}</option>`).join('');

    document.getElementById('sdSwapBanner').innerHTML = esc(res.swapBanner || 'Lịch trực chéo Sao đỏ luân phiên công tâm 25 Chi đoàn.');
    document.getElementById('sdDutyTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Chi đoàn được chấm</th><th>GVCN</th><th>Chi đoàn Sao đỏ trực chéo</th><th>Thành viên Sao đỏ trực</th></tr></thead><tbody>` +
      (res.dutyRows || []).map(d => `<tr><td><b>${esc(d.targetClass)}</b></td><td style="font-size:12px;">${esc(d.targetGvcn || '')}</td><td><span class="pill pill-blue">${esc(d.checkerClass)}</span></td><td style="font-size:12px;">${esc(d.checkerNames || '—')}</td></tr>`).join('') + `</tbody></table>`;

    renderSaoDoMembersTable(); renderBcsMembersTable(); renderBtvTable();
    loadRosterPickerStudents('sdFormClass', 'sdPickerBox'); loadRosterPickerStudents('bcsFormClass', 'bcsPickerBox');
  });
}
function exportSaoDoDuty(mode) {
  exportDocA4('SAO_DO_DUTY_SCHEDULE', { mode, date: isoToVN(document.getElementById('sdDutyDate').value), week: document.getElementById('sdDutyWeek').value, month: document.getElementById('sdExportMonth').value });
}
function loadRosterPickerStudents(selId, boxId) {
  const cls = (document.getElementById(selId) || {}).value, box = document.getElementById(boxId); if (!cls || !box) return;
  const targetInpId = selId === 'sdFormClass' ? 'sdFormManualName' : (selId === 'bcsFormClass' ? 'bcsFormManualName' : 'btvFormManualName');
  fetchStudentsCached(cls, list => {
    box.innerHTML = list.map(s => `<div class="stu-item" onclick="document.getElementById('${targetInpId}').value='${esc(s.hoTen).replace(/'/g, "\\'")}'"><span style="flex:1;">${s.stt}. <b>${esc(s.hoTen)}</b></span><span class="text-muted">${esc(s.maHS)}</span></div>`).join('');
  });
}
function renderSaoDoMembersTable() {
  const res = APP.saoDoPortal; if (!res) return;
  const f = document.getElementById('sdFilterClass').value || 'ALL', isAdmin = APP.user && APP.user.role === 'ADMIN';
  const rows = (res.saoDoList || []).filter(m => f === 'ALL' || m.lop === f);
  document.getElementById('sdMembersTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Lớp</th><th>Chức vụ</th><th>Họ và tên</th><th>SĐT</th>${isAdmin ? '<th>Thao tác</th>' : ''}</tr></thead><tbody>` +
    (rows.map(m => `<tr><td><b>${esc(m.lop)}</b></td><td><span class="pill pill-blue">${esc(m.chucVu)}</span></td><td><b>${esc(m.hoTen)}</b></td><td>${esc(m.phone || '—')}</td>${isAdmin ? `<td><div class="icon-act-group"><button type="button" class="icon-btn icon-btn-edit" onclick="editSaoDoV32(${m.rowIdx})">${ICON_EDIT_SVG}</button><button type="button" class="icon-btn icon-btn-del" onclick="deleteSaoDoV32(${m.rowIdx},'${esc(m.hoTen).replace(/'/g, "\\'")}')">${ICON_DEL_SVG}</button></div></td>` : ''}</tr>`).join('') || '<tr><td colspan="5" class="text-center text-muted">Chưa có danh sách Sao đỏ.</td></tr>') + `</tbody></table>`;
}
function editSaoDoV32(rowIdx) { const m = ((APP.saoDoPortal && APP.saoDoPortal.saoDoList) || []).find(x => x.rowIdx === rowIdx); if (!m) return; document.getElementById('sdFormRowIdx').value = m.rowIdx; document.getElementById('sdFormClass').value = m.lop; document.getElementById('sdFormRole').value = m.chucVu; document.getElementById('sdFormPhone').value = m.phone || ''; document.getElementById('sdFormManualName').value = m.hoTen; }
function resetSaoDoFormV32() { ['sdFormRowIdx', 'sdFormPhone', 'sdFormManualName'].forEach(id => document.getElementById(id).value = ''); }
function saveSaoDoFormV32() {
  const name = document.getElementById('sdFormManualName').value.trim(); if (!name) { showToast('Vui lòng chọn hoặc nhập tên học sinh.', 'warn'); return; }
  runServer('saveSaoDoMemberV32', [{ userRole: APP.user.role, userName: APP.user.name, userScope: APP.user.scope, rowIdx: Number(document.getElementById('sdFormRowIdx').value) || 0, lop: document.getElementById('sdFormClass').value, chucVu: document.getElementById('sdFormRole').value, hoTen: name, phone: document.getElementById('sdFormPhone').value.trim() }], 'Đang lưu Sao đỏ...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) { resetSaoDoFormV32(); loadSaoDoPortalV31(); } });
}
function deleteSaoDoV32(rowIdx, name) {
  openFinalConfirm('Xóa thành viên Sao đỏ', `<div class="warn-box">Xóa <b>${esc(name)}</b> khỏi Đội Sao đỏ?</div>`, () => {
    runServer('deleteSaoDoMemberV32', [{ userRole: APP.user.role, userName: APP.user.name, rowIdx }], 'Đang xóa...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadSaoDoPortalV31(); });
  });
}

function renderBcsMembersTable() {
  const res = APP.saoDoPortal; if (!res) return;
  const f = document.getElementById('bcsFilterClass').value || 'ALL', isAdmin = APP.user && APP.user.role === 'ADMIN';
  const rows = (res.bcsList || []).filter(m => f === 'ALL' || m.lop === f);
  document.getElementById('bcsMembersTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Lớp</th><th>Chức danh</th><th>Họ và tên</th><th>SĐT</th>${isAdmin ? '<th>Thao tác</th>' : ''}</tr></thead><tbody>` +
    (rows.map(m => `<tr><td><b>${esc(m.lop)}</b></td><td><span class="pill pill-cyan">${esc(m.chucVu)}</span></td><td><b>${esc(m.hoTen)}</b></td><td>${esc(m.phone || '—')}</td>${isAdmin ? `<td><div class="icon-act-group"><button type="button" class="icon-btn icon-btn-edit" onclick="editBcsV32(${m.rowIdx})">${ICON_EDIT_SVG}</button><button type="button" class="icon-btn icon-btn-del" onclick="deleteBcsV32(${m.rowIdx},'${esc(m.hoTen).replace(/'/g, "\\'")}')">${ICON_DEL_SVG}</button></div></td>` : ''}</tr>`).join('') || '<tr><td colspan="5" class="text-center text-muted">Chưa có danh sách BCS.</td></tr>') + `</tbody></table>`;
}
function editBcsV32(rowIdx) { const m = ((APP.saoDoPortal && APP.saoDoPortal.bcsList) || []).find(x => x.rowIdx === rowIdx); if (!m) return; document.getElementById('bcsFormRowIdx').value = m.rowIdx; document.getElementById('bcsFormClass').value = m.lop; document.getElementById('bcsFormRole').value = m.chucVu; document.getElementById('bcsFormPhone').value = m.phone || ''; document.getElementById('bcsFormManualName').value = m.hoTen; }
function resetBcsFormV32() { ['bcsFormRowIdx', 'bcsFormPhone', 'bcsFormManualName'].forEach(id => document.getElementById(id).value = ''); }
function saveBcsFormV32() {
  const name = document.getElementById('bcsFormManualName').value.trim(); if (!name) { showToast('Vui lòng chọn hoặc nhập tên học sinh.', 'warn'); return; }
  runServer('saveBcsMemberV32', [{ userRole: APP.user.role, userName: APP.user.name, userScope: APP.user.scope, rowIdx: Number(document.getElementById('bcsFormRowIdx').value) || 0, lop: document.getElementById('bcsFormClass').value, chucVu: document.getElementById('bcsFormRole').value, hoTen: name, phone: document.getElementById('bcsFormPhone').value.trim() }], 'Đang lưu Ban Cán sự...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) { resetBcsFormV32(); loadSaoDoPortalV31(); } });
}
function deleteBcsV32(rowIdx, name) {
  openFinalConfirm('Xóa thành viên BCS', `<div class="warn-box">Xóa <b>${esc(name)}</b> khỏi Ban Cán sự?</div>`, () => {
    runServer('deleteBcsMemberV32', [{ userRole: APP.user.role, userName: APP.user.name, rowIdx }], 'Đang xóa...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadSaoDoPortalV31(); });
  });
}
function addBcsRoleCatalogV32() {
  const v = document.getElementById('newBcsRoleInput').value.trim(); if (!v) return;
  runServer('addBcsRoleCatalogV32', [{ userRole: APP.user.role, roleName: v }], 'Đang thêm chức danh...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) { document.getElementById('newBcsRoleInput').value = ''; loadSaoDoPortalV31(); } });
}

function onBtvClassChanged() {
  const v = document.getElementById('btvFormClass').value, isCls = v && v !== 'Giáo viên';
  document.getElementById('btvPickerWrap').classList.toggle('hidden', !isCls);
  if (isCls) loadRosterPickerStudents('btvFormClass', 'btvPickerBox');
}
function renderBtvTable() {
  const res = APP.saoDoPortal; if (!res) return;
  const isAdmin = APP.user && APP.user.role === 'ADMIN';
  document.getElementById('btvTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>STT</th><th>Họ và tên</th><th>Chức vụ</th><th>Lớp / Đơn vị</th><th>Phụ trách</th><th>SĐT</th>${isAdmin ? '<th>Sửa/Xóa</th>' : ''}</tr></thead><tbody>` +
    ((res.btvList || []).map((m, i) => `<tr><td>${i + 1}</td><td><b>${esc(m.hoTen)}</b></td><td><span class="pill pill-blue">${esc(m.chucVu)}</span></td><td>${esc(m.lop)}</td><td style="font-size:12px;">${esc(m.task || '')}</td><td>${esc(m.phone || '—')}</td>${isAdmin ? `<td><div class="icon-act-group"><button type="button" class="icon-btn icon-btn-edit" onclick="editBtvV32(${m.rowIdx})">${ICON_EDIT_SVG}</button><button type="button" class="icon-btn icon-btn-del" onclick="deleteBtvV32(${m.rowIdx},'${esc(m.hoTen).replace(/'/g, "\\'")}')">${ICON_DEL_SVG}</button></div></td>` : ''}</tr>`).join('') || '<tr><td colspan="7" class="text-center text-muted">Chưa có danh sách BCH / BTV.</td></tr>') + `</tbody></table>`;
  document.getElementById('btvResponsibilitiesBox').innerHTML = esc(res.btvNote || 'Ban Thường vụ & BCH Đoàn trường chịu trách nhiệm điều phối thi đua 25 Chi đoàn theo Quy chế và QĐ 94-QĐ/ĐTN.');
}
function editBtvV32(rowIdx) { const m = ((APP.saoDoPortal && APP.saoDoPortal.btvList) || []).find(x => x.rowIdx === rowIdx); if (!m) return; document.getElementById('btvFormRowIdx').value = m.rowIdx; document.getElementById('btvFormTerm').value = m.term || '2026 - 2027'; document.getElementById('btvFormRole').value = m.chucVu; document.getElementById('btvFormClass').value = m.lop; document.getElementById('btvFormPhone').value = m.phone || ''; document.getElementById('btvFormManualName').value = m.hoTen; document.getElementById('btvFormTask').value = m.task || ''; }
function resetBtvFormV32() { ['btvFormRowIdx', 'btvFormPhone', 'btvFormManualName', 'btvFormTask'].forEach(id => document.getElementById(id).value = ''); }
function saveBtvFormV32() {
  const name = document.getElementById('btvFormManualName').value.trim(); if (!name) { showToast('Vui lòng nhập họ tên.', 'warn'); return; }
  runServer('saveBtvMemberV32', [{ userRole: APP.user.role, userName: APP.user.name, rowIdx: Number(document.getElementById('btvFormRowIdx').value) || 0, term: document.getElementById('btvFormTerm').value.trim(), chucVu: document.getElementById('btvFormRole').value, lop: document.getElementById('btvFormClass').value, hoTen: name, phone: document.getElementById('btvFormPhone').value.trim(), task: document.getElementById('btvFormTask').value.trim() }], 'Đang lưu thành viên BTV...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) { resetBtvFormV32(); loadSaoDoPortalV31(); } });
}
function deleteBtvV32(rowIdx, name) {
  openFinalConfirm('Xóa thành viên BTV', `<div class="warn-box">Xóa <b>${esc(name)}</b> khỏi danh sách BCH/BTV?</div>`, () => {
    runServer('deleteBtvMemberV32', [{ userRole: APP.user.role, userName: APP.user.name, rowIdx }], 'Đang xóa...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadSaoDoPortalV31(); });
  });
}

// ============================================================================
// 8. PHÂN HỆ 8 & 9: THƯ VIỆN VĂN BẢN DẤU MỘC & TRA CỨU QUY CHẾ TƯƠNG TÁC
// ============================================================================
function switchHub8Tab(panelId, btn) {
  document.querySelectorAll('#viewHub8 .tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  ['h8QuyChe', 'h8VanBan'].forEach(id => document.getElementById(id).classList.toggle('hidden', id !== panelId));
}
function loadHub8DocsV32() {
  runServer('getRegulationsAndDocsV32', [], 'Đang tải thư viện văn bản...', res => {
    if (!res || !res.success) return;
    APP.docsData = res.docs || [];
    const isAdmin = APP.user && APP.user.role === 'ADMIN';
    const renderCards = list => !list.length ? '<div class="info-box text-muted">Chưa có văn bản nào trong mục này.</div>' : list.map(d => `
      <div class="doc-card">
        <div class="flex-between"><span class="pill pill-blue">${esc(d.number || 'Văn bản')}</span><span class="text-muted" style="font-size:11.5px;">${esc(d.date || '')}</span></div>
        <div style="font-weight:800;font-size:14px;color:var(--primary-dark);">${esc(d.title)}</div>
        <div class="text-muted" style="font-size:12px;">${esc(d.desc || '')}</div>
        <div class="flex-wrap mt-1">
          <button type="button" class="btn btn-primary btn-sm" onclick="openOfficialDocViewerV32('${esc(d.title).replace(/'/g, "\\'")}','${esc(d.previewUrl || d.url)}','${esc(d.downloadUrl || d.url)}')">Xem văn bản</button>
          ${isAdmin ? `<button type="button" class="icon-btn icon-btn-del" onclick="deleteOfficialDocV32(${d.rowIdx},'${esc(d.title).replace(/'/g, "\\'")}')">${ICON_DEL_SVG}</button>` : ''}
        </div>
      </div>`).join('');
    document.getElementById('hub8QuyCheGrid').innerHTML = renderCards(APP.docsData.filter(d => d.category === 'QUY_CHE'));
    document.getElementById('hub8VanBanGrid').innerHTML = renderCards(APP.docsData.filter(d => d.category !== 'QUY_CHE'));
  });
}
function openOfficialDocViewerV32(title, prevUrl, dlUrl) {
  document.getElementById('mvTitle').textContent = title || 'Xem văn bản';
  document.getElementById('mvDownloadBtn').href = dlUrl || prevUrl || '#';
  document.getElementById('mvOpenNewBtn').href = prevUrl || dlUrl || '#';
  const isImg = /\.(png|jpe?g|webp|gif)(\?|$)/i.test(prevUrl || '');
  document.getElementById('mvBody').innerHTML = isImg
    ? `<img src="${esc(prevUrl)}" style="max-width:100%;max-height:70vh;border-radius:8px;">`
    : `<iframe src="${esc(prevUrl)}" style="width:100%;height:68vh;border:none;border-radius:8px;background:#FFF;"></iframe>`;
  openModal('modalMediaViewer');
}
function submitUploadOfficialDocV32() {
  const title = document.getElementById('docUpTitle').value.trim(); if (!title) { showToast('Cần nhập Tiêu đề văn bản.', 'warn'); return; }
  const fileInp = document.getElementById('docUpFile'), file = fileInp.files && fileInp.files[0];
  const driveUrl = document.getElementById('docUpDriveUrl').value.trim();
  if (!file && !driveUrl) { showToast('Chọn tệp Ảnh/PDF hoặc dán link Google Drive.', 'warn'); return; }
  const basePayload = {
    userRole: APP.user.role, userName: APP.user.name, category: document.getElementById('docUpCat').value,
    title, number: document.getElementById('docUpNumber').value.trim(),
    date: isoToVN(document.getElementById('docUpDate').value), desc: document.getElementById('docUpDesc').value.trim(), driveUrl
  };
  const sendNow = p => runServer('uploadOfficialDocV32', [p], 'Đang đăng tải văn bản...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) { ['docUpTitle', 'docUpNumber', 'docUpDriveUrl', 'docUpDesc'].forEach(id => document.getElementById(id).value = ''); fileInp.value = ''; loadHub8DocsV32(); }
  });
  if (file) {
    if (file.size > 4.5 * 1024 * 1024) { showToast('Tệp vượt quá 4MB — hãy tải lên Drive rồi dán link nhé!', 'warn'); return; }
    const rd = new FileReader();
    rd.onload = () => { basePayload.fileName = file.name; basePayload.mimeType = file.type; basePayload.base64Data = String(rd.result || '').split(',')[1] || ''; sendNow(basePayload); };
    rd.readAsDataURL(file);
  } else sendNow(basePayload);
}
function deleteOfficialDocV32(rowIdx, title) {
  openFinalConfirm('Xóa Văn bản', `<div class="warn-box">Xóa văn bản <b>${esc(title)}</b>?</div>`, () => {
    runServer('deleteOfficialDocV32', [{ userRole: APP.user.role, userName: APP.user.name, rowIdx }], 'Đang xóa văn bản...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadHub8DocsV32(); });
  });
}

function setQuickRulesFilter(mode, btn) {
  APP.quickRulesFilter = mode;
  document.querySelectorAll('#qrFilterBtns .tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderQuickRulesCatalog();
}
function renderQuickRulesCatalog() {
  const rules = APP.rules || [], qRaw = (document.getElementById('qrSearch') || {}).value || '', f = APP.quickRulesFilter || 'ALL';
  const plusCnt = rules.filter(r => Number(r.diem) > 0).length, minusCnt = rules.filter(r => Number(r.diem) < 0).length;
  const attCnt = rules.filter(r => String(r.mode || '').indexOf('2_DIEM_DANH') >= 0).length;
  document.getElementById('qrSummaryStrip').innerHTML =
    `<div class="stat-card sc-total"><div class="stat-val">${rules.length}</div><div class="stat-lbl">Tổng mã quy chế</div></div>` +
    `<div class="stat-card sc-minus"><div class="stat-val">${minusCnt}</div><div class="stat-lbl">Mục điểm trừ</div></div>` +
    `<div class="stat-card sc-plus"><div class="stat-val">${plusCnt}</div><div class="stat-lbl">Mục điểm cộng</div></div>` +
    `<div class="stat-card sc-rank"><div class="stat-val">${attCnt}</div><div class="stat-lbl">Chuyên cần</div></div>`;

  let matchedCodes = null;
  if (qRaw.trim()) matchedCodes = new Set(searchRulesSmartV39(qRaw, 100).items.map(x => x.code));
  const list = rules.filter(r => {
    const isAtt = String(r.mode || '').indexOf('2_DIEM_DANH') >= 0 || /^100[1-9]$/.test(String(r.ma));
    if (f === 'PLUS' && Number(r.diem) <= 0) return false;
    if (f === 'MINUS' && (Number(r.diem) >= 0 || isAtt)) return false;
    if (f === 'ATT' && !isAtt) return false;
    return !matchedCodes || matchedCodes.has(String(r.ma));
  });
  document.getElementById('qrTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Mã</th><th>Nhóm</th><th>Nội dung &amp; Hành vi cụ thể</th><th>Điểm</th></tr></thead><tbody>` +
    (list.map(r => `<tr><td><b>${esc(r.ma)}</b><div class="text-muted">${esc(r.kyHieu || '')}</div></td><td style="font-size:12px;">${esc(r.nhom)}</td><td><b>${esc(r.ten)}</b>${(r.goiY && r.goiY.length) ? `<div class="text-muted" style="font-size:11.5px;">• ${esc(r.goiY.join(' • '))}</div>` : ''}</td><td class="${r.diem > 0 ? 'text-ok' : (r.diem < 0 ? 'text-err' : 'text-muted')}"><b>${r.diem > 0 ? '+' : ''}${r.diem}đ</b></td></tr>`).join('') || '<tr><td colspan="4" class="text-center text-muted">Không có mục điểm khớp bộ lọc.</td></tr>') + `</tbody></table>`;
  document.getElementById('qrFormulaBox').innerHTML = `<b>Công thức Điểm Tuần V39.5:</b> 200 điểm sàn + Điểm Tiết học (Quy đổi PA1 tự thích ứng tuần nghỉ lễ về mốc ${APP.sysConfig.PA1_TARGET_LESSONS || 29}t + thưởng +${APP.sysConfig.BONUS_100_GOOD_LESSONS || 10}đ nếu 100% Tiết Tốt) + Điểm Cộng - Điểm Trừ.`;
}

// ============================================================================
// 9. THÙNG RÁC 2 CHIỀU V39.5 (MÁY CHỦ SHEETS 30 NGÀY + HÀNG ĐỢI MÁY 24H)
// ============================================================================
const TRASH_UI = { tab: 'SERVER', serverItems: [], isAdmin: false };

function openTrashBinModalV395() {
  if (APP.user && APP.user.role === 'HOC_SINH') { showToast('Tài khoản công khai không có quyền mở Thùng rác.', 'warn'); return; }
  openModal('modalTrashBinV395');
  switchTrashTabV395('SERVER', document.getElementById('btnTrashTabServer'));
}
function switchTrashTabV395(tab, btn) {
  TRASH_UI.tab = tab;
  ['btnTrashTabServer', 'btnTrashTabLocal'].forEach(id => { const el = document.getElementById(id); if (el) el.classList.remove('active'); });
  if (btn) btn.classList.add('active');
  if (tab === 'SERVER') loadServerTrashV395();
  else renderTrashModalBodyV395();
}
function loadServerTrashV395() {
  document.getElementById('trashListBody').innerHTML = '<div class="text-muted text-center" style="padding:16px;">Đang tải Thùng rác từ máy chủ...</div>';
  runServer('getTrashBinItemsV395', [{ userRole: APP.user.role, userScope: APP.user.scope }], false, res => {
    if (!res || !res.success) {
      document.getElementById('trashListBody').innerHTML = `<div class="text-err text-center">${esc((res && res.message) || 'Không tải được Thùng rác.')}</div>`;
      return;
    }
    TRASH_UI.serverItems = res.items || [];
    TRASH_UI.isAdmin = !!res.isAdmin;
    renderTrashModalBodyV395();
  });
}
function renderTrashModalBodyV395() {
  const q = normVN((document.getElementById('trashSearchInp') || {}).value || '');
  const tools = document.getElementById('trashAdminTools'), cntLbl = document.getElementById('trashCountLbl'), body = document.getElementById('trashListBody');
  const isAdmin = APP.user && APP.user.role === 'ADMIN';

  if (TRASH_UI.tab === 'LOCAL') {
    tools.classList.toggle('hidden', V39.localTrash.length === 0);
    if (cntLbl) cntLbl.textContent = `${V39.localTrash.length} phiếu Hàng đợi đã xóa trên máy (tự hủy sau 24h)`;
    const filtered = V39.localTrash.filter(it => !q || normVN(`${(it.targets || []).map(t => t.hoTen + ' ' + t.lop).join(' ')} ${(it.rules || []).map(r => r.detail).join(' ')} ${it.note || ''}`).indexOf(q) >= 0);
    body.innerHTML = !filtered.length
      ? '<div class="info-box text-center text-muted">Thùng rác Hàng đợi cục bộ đang trống.</div>'
      : `<div class="mb-2 text-right"><button type="button" class="btn btn-err btn-sm" onclick="clearAllLocalTrashV395()">Dọn sạch Thùng rác máy</button></div>` +
        filtered.map(it => `<div class="v395-trash-card"><div style="flex:1;min-width:0;">
          <b>${esc((it.targets || []).map(t => t.hoTen + ' (' + t.lop + ')').join(', '))}</b>
          <div class="text-muted" style="font-size:11.5px;">Đã xóa lúc: ${esc(it.deletedAtStr || '')} • Ngày ghi: ${esc(it.dateVN)} (${esc(it.timeHHMM)})</div>
          <div style="font-size:12px;margin-top:3px;">${esc((it.rules || []).map(r => `[${r.code}] ${r.detail}`).join(' + '))}</div>
        </div><div class="flex" style="flex-shrink:0;gap:5px;">
          <button type="button" class="btn btn-ok btn-sm" onclick="restoreLocalTrashV395('${esc(it.id)}')">Khôi phục</button>
          <button type="button" class="icon-btn icon-btn-del" onclick="deleteLocalTrashV395('${esc(it.id)}')">${ICON_DEL_SVG}</button>
        </div></div>`).join('');
    return;
  }

  tools.classList.toggle('hidden', !isAdmin);
  const filtered = (TRASH_UI.serverItems || []).filter(it => !q || normVN(`${it.target} ${it.lop} ${it.summary} ${it.deletedBy} ${it.reason}`).indexOf(q) >= 0);
  if (cntLbl) cntLbl.textContent = `${filtered.length}/${TRASH_UI.serverItems.length} mục đang nằm trong Thùng rác máy chủ`;
  body.innerHTML = !filtered.length
    ? '<div class="info-box text-center text-muted">Thùng rác máy chủ đang trống sạch.</div>'
    : filtered.map(it => `<div class="v395-trash-card"><div style="flex:1;min-width:0;">
        <div><span class="pill pill-cyan" style="font-size:10.5px;">${esc(it.lop || 'ALL')}</span> <b>${esc(it.target)}</b> <span class="text-muted" style="font-size:11px;">(${esc(it.period)})</span></div>
        <div style="font-size:12.5px;margin-top:2px;">${esc(it.summary)}</div>
        <div class="text-muted" style="font-size:11px;margin-top:2px;">Người xóa: <b>${esc(it.deletedBy)}</b> • Lúc ${esc(it.deletedAt)} • Lý do: ${esc(it.reason || '—')} • Hạn: ${esc(it.expireDate)}</div>
      </div><div class="flex" style="flex-shrink:0;gap:5px;">
        ${isAdmin
          ? `<button type="button" class="btn btn-ok btn-sm" onclick="restoreServerTrashV395(${it.rowIdx})">Khôi phục</button>
             <button type="button" class="icon-btn icon-btn-del" title="Xóa vĩnh viễn" onclick="purgeTrashV395('SINGLE',${it.rowIdx})">${ICON_DEL_SVG}</button>`
          : `<button type="button" class="btn btn-outline btn-sm" onclick="requestRestoreServerTrashV395(${it.rowIdx},'${esc(it.id)}','${esc(it.lop)}','${esc(it.period)}','${esc(it.target).replace(/'/g, "\\'")}','${esc(it.summary).replace(/'/g, "\\'")}')">Đề nghị khôi phục</button>`}
      </div></div>`).join('');
}

function restoreLocalTrashV395(id) {
  const idx = V39.localTrash.findIndex(x => x.id === id); if (idx === -1) return;
  const item = Object.assign({}, V39.localTrash[idx]); delete item.deletedAtMs; delete item.deletedAtStr;
  V39.localTrash.splice(idx, 1); saveLocalTrash();
  V39.queue.unshift(item); saveQueue(); renderTrashModalBodyV395();
  showToast('Đã khôi phục phiếu về Hàng đợi!', 'ok');
}
function deleteLocalTrashV395(id) { V39.localTrash = V39.localTrash.filter(x => x.id !== id); saveLocalTrash(); renderTrashModalBodyV395(); }
function clearAllLocalTrashV395() { V39.localTrash = []; saveLocalTrash(); renderTrashModalBodyV395(); showToast('Đã dọn sạch Thùng rác trên máy.', 'ok'); }

function restoreServerTrashV395(rowIdx) {
  openFinalConfirm('Khôi phục dữ liệu từ Thùng rác', '<div class="info-box">Khôi phục bản ghi này về sổ cái gốc và tự động đồng bộ lại BXH 25 lớp?</div>', () => {
    runServer('restoreTrashItemByAdminV395', [{ userRole: APP.user.role, adminName: APP.user.name, rowIdx }], 'Đang khôi phục & đồng bộ...', res => {
      showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
      if (res && res.success) loadServerTrashV395();
    });
  });
}
function requestRestoreServerTrashV395(rowIdx, trashId, lop, period, target, summary) {
  openActionReasonModal({
    title: 'Đề nghị Admin khôi phục từ Thùng rác', message: `Gửi yêu cầu khôi phục dòng của <b>${esc(target)}</b> (${esc(lop)})?`,
    label: 'Lý do cần khôi phục', defaultVal: 'Xóa nhầm, đề nghị khôi phục lại', btnText: 'Gửi Admin',
    onConfirm: reason => {
      runServer('requestRestoreTrashByStaffV395', [{ userRole: APP.user.role, userName: APP.user.name, rowIdx, trashId, lop, period, target, summary, reason }], 'Đang gửi đề nghị...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); });
    }
  });
}
function purgeTrashV395(mode, singleRowIdx) {
  if (TRASH_UI.tab === 'LOCAL') { clearAllLocalTrashV395(); return; }
  const msg = mode === 'ALL'
    ? 'Xóa VĨNH VIỄN toàn bộ các mục đang nằm trong Thùng rác máy chủ? Thao tác này không thể hoàn tác!'
    : (mode === 'SINGLE' ? 'Xóa vĩnh viễn mục này khỏi Thùng rác?' : 'Dọn sạch các mục đã quá hạn 30 ngày và các mục đã khôi phục?');
  openFinalConfirm('Dọn Thùng rác máy chủ', `<div class="warn-box">${msg}</div>`, () => {
    runServer('purgeTrashItemsByAdminV395', [{ userRole: APP.user.role, userName: APP.user.name, mode, rowIdx: singleRowIdx || 0 }], 'Đang dọn Thùng rác...', res => {
      showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
      if (res && res.success) loadServerTrashV395();
    });
  });
}

// ============================================================================
// 10. XUẤT VĂN BẢN HÀNH CHÍNH A4 (WORD / EXCEL A4 / IN PDF)
// ============================================================================
function openRulesNoticeModal() { openModal('modalRulesNotice'); }
function triggerExportRulesNotice() {
  closeModal('modalRulesNotice');
  exportDocA4('RULES_NOTICE', { purpose: document.getElementById('rnPurpose').value, orientation: document.getElementById('rnOrient').value, deadlineText: document.getElementById('rnDeadline').value.trim() });
}
function openClassificationNoticeModalV31() {
  if (APP.sysConfig) {
    if (APP.sysConfig.BGH_SIGNER_TITLE) document.getElementById('cnBghTitle').value = APP.sysConfig.BGH_SIGNER_TITLE;
    if (APP.sysConfig.BGH_SIGNER_NAME) document.getElementById('cnBghName').value = APP.sysConfig.BGH_SIGNER_NAME;
  }
  openModal('modalClassificationNotice');
}
function triggerExportClassificationNotice() {
  closeModal('modalClassificationNotice');
  exportDocA4('CLASSIFICATION_NOTICE', { bghTitle: document.getElementById('cnBghTitle').value.trim(), bghName: document.getElementById('cnBghName').value.trim(), orientation: document.getElementById('cnOrient').value });
}

function getSelectedDocSignerOptions() {
  const appType = (document.getElementById('docSignApproverType') || {}).value || 'NONE';
  const issIdx = Number((document.getElementById('docSignIssuerSel') || {}).value || 0);
  const issuer = (APP.adminIssuers || [])[issIdx] || { name: 'PHAN THỤY KIM NGÂN', title: 'BÍ THƯ ĐOÀN TRƯỜNG' };
  return {
    approverType: appType,
    approverTitle: (document.getElementById('docSignApproverTitle') || {}).value || '',
    approverName: (document.getElementById('docSignApproverName') || {}).value || '',
    issuerTitle: issuer.title, issuerName: issuer.name
  };
}
function onDocApproverTypeChange() {
  const v = document.getElementById('docSignApproverType').value;
  document.getElementById('docSignApproverTitleWrap').classList.toggle('hidden', v !== 'CUSTOM');
  document.getElementById('docSignApproverNameWrap').classList.toggle('hidden', v === 'NONE');
}
function exportDocA4(docType, extraParams) {
  let params = Object.assign({ docType, userRole: APP.user ? APP.user.role : 'HOC_SINH', userName: APP.user ? APP.user.name : '' }, getSelectedDocSignerOptions(), extraParams || {});
  if (docType === 'RANKING_SUMMARY_SHORT' || docType === 'WEEKLY_FULL_25') params = Object.assign(params, getRankFilterPayload());
  else if (docType === 'PROGRESS_REPORT') params = Object.assign(params, { periodType: document.getElementById('prPeriod').value, week: document.getElementById('prWeek').value, compareWeek: document.getElementById('prCompareW').value, fromWeek: document.getElementById('prFromW').value, toWeek: document.getElementById('prToW').value });
  else if (docType === 'LESSON_AUDIT_REPORT') params = Object.assign(params, { periodType: document.getElementById('laPeriod').value, week: document.getElementById('laWeek').value, date: isoToVN(document.getElementById('laDate').value), month: document.getElementById('laMonth').value, fromWeek: document.getElementById('laFromW').value, toWeek: document.getElementById('laToW').value, expectedPerWeek: Number(document.getElementById('laStdSessions').value) || 6 });
  else if (docType === 'BCS_WORKLOAD_REPORT') params = Object.assign(params, { periodType: document.getElementById('bwPeriod').value, week: document.getElementById('bwWeek').value, date: isoToVN(document.getElementById('bwDate').value), month: document.getElementById('bwMonth').value, fromWeek: document.getElementById('bwFromW').value, toWeek: document.getElementById('bwToW').value, className: document.getElementById('bwClass').value, officerGroup: document.getElementById('bwGroup').value });
  else if (docType === 'DAILY_REPORT') params = Object.assign(params, { periodType: document.getElementById('drPeriod').value, date: isoToVN(document.getElementById('drDate').value), week: document.getElementById('drWeek').value, month: document.getElementById('drMonth').value, fromWeek: document.getElementById('drFromW').value, toWeek: document.getElementById('drToW').value, className: document.getElementById('drClass').value, filterType: document.getElementById('drType').value });
  else if (docType === 'ATTENDANCE_SUMMARY_REPORT') params = Object.assign(params, { periodType: document.getElementById('asPeriod').value, week: document.getElementById('asWeek').value, fromWeek: document.getElementById('asFromW').value, toWeek: document.getElementById('asToW').value, className: document.getElementById('asClass').value });

  APP.lastDocRequest = params;
  runServer('generateDocumentHtmlV29', [params], 'Đang tạo Văn bản Hành chính A4...', res => {
    if (!res || !res.success) { showToast((res && res.message) || 'Không thể tạo văn bản.', 'err'); return; }
    APP.currentDoc = { html: res.html || '', fileName: res.fileName || ('Bao_Cao_' + docType) };
    document.getElementById('docPreviewTitle').textContent = res.title || 'Xem trước Văn bản Hành chính A4';
    document.getElementById('docPreviewFrame').srcdoc = APP.currentDoc.html;
    openModal('modalDocPreview');
  });
}
function regenerateCurrentDocWithSigners() {
  if (!APP.lastDocRequest) return;
  exportDocA4(APP.lastDocRequest.docType, Object.assign({}, APP.lastDocRequest, getSelectedDocSignerOptions()));
}
function downloadCurrentDocAsWord() {
  if (!APP.currentDoc.html) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + APP.currentDoc.html], { type: 'application/msword;charset=utf-8' }));
  a.download = APP.currentDoc.fileName + '.doc'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
function downloadCurrentDocAsExcelA4() {
  if (!APP.currentDoc.html) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + APP.currentDoc.html], { type: 'application/vnd.ms-excel;charset=utf-8' }));
  a.download = APP.currentDoc.fileName + '.xls'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
function printCurrentDocPdf() {
  const fr = document.getElementById('docPreviewFrame');
  if (fr && fr.contentWindow) { fr.contentWindow.focus(); fr.contentWindow.print(); }

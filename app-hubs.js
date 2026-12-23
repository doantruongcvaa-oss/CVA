/**
 * ============================================================================
 * ĐOÀN TRƯỜNG THPT CHU VĂN AN A — APP-HUBS.JS (CLEAN V39.0 YOUTH PULSE UNIFIED)
 * Trọn bộ Phân hệ 1 -> 9, Xuất Văn bản A4 NĐ 30/2020 & Điểm danh Sao đỏ 06:40
 * (0 MutationObserver • 0 hàm bọc đè trùng lặp • Đồng bộ 100% Code.gs V39.0)
 * ============================================================================
 */
'use strict';

// ============================================================================
// 1. PHÂN HỆ 1: TIẾT HỌC PA1, XIN VỀ, GHI NHẬN MỞ RỘNG & ADMIN NHẬP TAY
// ============================================================================
function updateMobileStickySaveBar() {
  const bar = document.getElementById('mobileStickySaveBar'); if (!bar) return;
  const inRec = (APP.activeHub === 1 && APP.h1Panel === 'h1RecordPanel');
  const hasTgt = APP.recCollective || (APP.recSelectedStudents && APP.recSelectedStudents.length > 0);
  const mainBtn = document.getElementById('btnSubmitRec');
  const mainVis = mainBtn ? (mainBtn.getBoundingClientRect().top < window.innerHeight - 85 && mainBtn.getBoundingClientRect().bottom > 40) : false;
  const show = inRec && hasTgt && !mainVis;
  bar.classList.toggle('hidden', !show);
  if (!show) return;
  const cls = (document.getElementById('recClass') || {}).value || '';
  document.getElementById('stickySaveSummary').textContent = APP.recCollective ? `Tập thể ${cls}` : `${APP.recSelectedStudents.length} học sinh (${cls})`;
  const sub = document.getElementById('stickySaveSub');
  if (APP.multiRuleMode) sub.textContent = `Đang chọn ${document.querySelectorAll('#multiRuleListBox .mr-cb:checked').length} mục điểm`;
  else sub.textContent = APP.recSelectedStackChips.length > 1 ? `Đã chọn ${APP.recSelectedStackChips.length} lỗi cùng lượt` : 'Bấm Lưu ghi nhận để hoàn tất';
}
window.addEventListener('scroll', () => { updateMobileStickySaveBar(); syncSdFloatingBar(); }, { passive: true });

function setHub1ActiveBtn(btn) {
  document.querySelectorAll('#hub1Tabs .tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
}

function switchHub1Mode(mode, btn) {
  setHub1ActiveBtn(btn);
  APP.recMode = mode; APP.h1Panel = 'h1RecordPanel';
  ['h1RecordPanel', 'h1LessonPanel', 'h1LeavePanel', 'h1ManualPanel'].forEach(id => document.getElementById(id).classList.toggle('hidden', id !== 'h1RecordPanel'));
  const banners = {
    '1_TRUC_TAI_CONG': 'Trực tại cổng: Đi trễ ≤ ' + (APP.sysConfig.LATE_APPROVAL_CUTOFF || '06:45') + ' chuyển Admin duyệt; ưu tiên lỗi phổ biến.',
    '2_DIEM_DANH': 'Điểm danh buổi sáng: Khóa chéo chống ghi trùng chuyên cần và mâu thuẫn vắng học.',
    '3_CAP_NHAT_DOT_XUAT': 'Trực đột xuất & Khen thưởng: Hỗ trợ chọn nhiều lỗi cụ thể cùng lượt.'
  };
  document.getElementById('h1ModeBanner').textContent = banners[mode] || '';
  const isAtt = mode === '2_DIEM_DANH';
  document.getElementById('multiRuleToggleWrap').classList.toggle('hidden', isAtt);
  if (isAtt && APP.multiRuleMode) { document.getElementById('chkMultiRuleMode').checked = false; toggleMultiRuleMode(); }
  renderRecRuleSelect();
  onRecClassChanged();
  updateMobileStickySaveBar();
}

function switchHub1Tab(panelId, btn) {
  setHub1ActiveBtn(btn);
  APP.h1Panel = panelId;
  ['h1RecordPanel', 'h1LessonPanel', 'h1LeavePanel', 'h1ManualPanel'].forEach(id => document.getElementById(id).classList.toggle('hidden', id !== panelId));
  updateMobileStickySaveBar();
  if (panelId === 'h1LessonPanel') loadLessonContext();
  if (panelId === 'h1LeavePanel') loadLeaveStudents();
  if (panelId === 'h1ManualPanel') loadManualStudents();
}

function setRecNowTime() {
  document.getElementById('recDate').value = getTodayIso();
  document.getElementById('recTime').value = getNowTimeHHMM();
  onRecDateChanged();
  showToast('Đã đặt về ngày và giờ hiện tại.', 'ok');
}
function setRecQuickDateOffset(off) {
  const d = new Date(); d.setDate(d.getDate() + off);
  const p = n => String(n).padStart(2, '0');
  document.getElementById('recDate').value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  onRecDateChanged();
}
function onRecDateChanged() {
  const ms = isoToMidMs(document.getElementById('recDate').value);
  const found = (APP.weeks || []).find(w => ms >= w.startMs && ms <= w.endMs);
  if (found) document.getElementById('recWeek').value = found.name;
}
function onRecClassChanged() {
  const cls = document.getElementById('recClass').value;
  APP.recSelectedStudents = []; APP.recCollective = false;
  document.getElementById('recStuSearch').value = '';
  document.getElementById('recStudentBox').innerHTML = `<div class="text-muted text-center" style="padding:10px;">Đang tải danh sách lớp ${esc(cls)}...</div>`;
  fetchStudentsCached(cls, list => { renderRecStudentBox(list); updateRecSelectedCount(); });
}
function renderRecStudentBox(list) {
  const box = document.getElementById('recStudentBox');
  const cls = document.getElementById('recClass').value;
  const students = list || APP.studentsCache[cls] || [];
  box.innerHTML = !students.length
    ? `<div class="text-muted text-center" style="padding:12px;">Lớp ${esc(cls)} chưa có danh sách học sinh.</div>`
    : students.map(s => `<label class="stu-item" data-q="${esc(normVN(s.hoTen + ' ' + s.maHS))}">
        <input type="checkbox" class="rec-stu-cb" value="${esc(s.maHS)}" data-name="${esc(s.hoTen)}" onchange="syncRecSelectedStudents()">
        <span style="flex:1;">${s.stt}. ${esc(s.hoTen)}</span><span class="text-muted" style="font-size:11.5px;">${esc(s.maHS)}</span>
      </label>`).join('');
}
function filterRecStudentList() {
  const q = normVN(document.getElementById('recStuSearch').value);
  document.querySelectorAll('#recStudentBox .stu-item').forEach(el => {
    el.style.display = (!q || (el.getAttribute('data-q') || '').indexOf(q) >= 0) ? 'flex' : 'none';
  });
}
function syncRecSelectedStudents() {
  APP.recCollective = false;
  APP.recSelectedStudents = Array.from(document.querySelectorAll('#recStudentBox .rec-stu-cb:checked')).map(cb => {
    cb.closest('.stu-item').classList.add('selected');
    return { maHS: cb.value, hoTen: cb.getAttribute('data-name') };
  });
  document.querySelectorAll('#recStudentBox .rec-stu-cb:not(:checked)').forEach(cb => cb.closest('.stu-item').classList.remove('selected'));
  updateRecSelectedCount();
}
function toggleRecCollective() { clearRecStudents(); APP.recCollective = true; updateRecSelectedCount(); showToast('Đang chọn Tập thể lớp ' + document.getElementById('recClass').value, 'ok'); }
function clearRecStudents() {
  APP.recCollective = false; APP.recSelectedStudents = [];
  document.querySelectorAll('#recStudentBox .rec-stu-cb').forEach(cb => { cb.checked = false; cb.closest('.stu-item').classList.remove('selected'); });
  updateRecSelectedCount();
}
function updateRecSelectedCount() {
  document.getElementById('recSelectedCount').textContent = APP.recCollective ? ('Tập thể ' + document.getElementById('recClass').value) : (APP.recSelectedStudents.length + ' HS');
  updateRecSubmitBtnLabel();
}
function getRulesForRecMode() {
  const m = APP.recMode;
  return (APP.rules || []).filter(r => {
    const rm = String(r.mode || '');
    if (m === '1_TRUC_TAI_CONG') return rm.indexOf('1_TRUC_TAI_CONG') >= 0;
    if (m === '2_DIEM_DANH') return rm.indexOf('2_DIEM_DANH') >= 0;
    return rm.indexOf('3_CAP_NHAT_DOT_XUAT') >= 0 || rm.indexOf('3_DOT_XUAT') >= 0;
  });
}
function renderRecRuleSelect() {
  const list = getRulesForRecMode();
  document.getElementById('recRule').innerHTML = list.map(r => {
    const ptsTxt = r.ma === '3010' ? '-10đ / +1→+10đ' : ((r.diem > 0 ? '+' : '') + r.diem + 'đ');
    return `<option value="${esc(r.ma)}">[${esc(r.ma)}] ${esc(r.ten)} (${ptsTxt})</option>`;
  }).join('');
  onRecRuleChanged();
  if (APP.multiRuleMode) renderMultiRuleListBox();
}
function onRecRuleChanged() {
  const code = document.getElementById('recRule').value;
  const r = (APP.rules || []).find(x => String(x.ma) === String(code));
  APP.recSelectedStackChips = [];
  document.getElementById('recCustomDetail').value = '';
  document.getElementById('tht3010Box').classList.toggle('hidden', code !== '3010');
  if (!r) return;
  document.getElementById('recRuleMetaInfo').innerHTML = `<b>${esc(r.nhom)}</b> • ${esc(r.ghiChu || '')}`;
  const goiY = Array.isArray(r.goiY) ? r.goiY : [];
  const clsTone = r.diem < 0 ? 'minus' : (r.diem > 0 ? 'plus' : '');
  document.getElementById('recChips').innerHTML = !goiY.length
    ? '<span class="text-muted">Nhập chi tiết bổ sung bên dưới nếu cần.</span>'
    : goiY.map(txt => `<span class="chip ${clsTone}" data-chip="${esc(txt)}" onclick="toggleStackChip(this)">${esc(txt)}</span>`).join('');
  updateRecSubmitBtnLabel();
}
function toggleStackChip(el) {
  if (APP.recMode === '2_DIEM_DANH') document.querySelectorAll('#recChips .chip.active').forEach(c => { if (c !== el) c.classList.remove('active'); });
  el.classList.toggle('active');
  APP.recSelectedStackChips = Array.from(document.querySelectorAll('#recChips .chip.active')).map(c => c.getAttribute('data-chip'));
  updateRecSubmitBtnLabel();
}
function clearSelectedStackChips() {
  APP.recSelectedStackChips = [];
  document.querySelectorAll('#recChips .chip.active').forEach(c => c.classList.remove('active'));
  updateRecSubmitBtnLabel();
}
function toggleMultiRuleMode() {
  APP.multiRuleMode = document.getElementById('chkMultiRuleMode').checked;
  document.getElementById('singleRuleArea').classList.toggle('hidden', APP.multiRuleMode);
  document.getElementById('multiRuleArea').classList.toggle('hidden', !APP.multiRuleMode);
  if (APP.multiRuleMode) renderMultiRuleListBox();
  updateRecSubmitBtnLabel();
}
function renderMultiRuleListBox() {
  document.getElementById('multiRuleListBox').innerHTML = getRulesForRecMode().map(r => {
    const ptsTxt = r.ma === '3010' ? '+1→+10 / -10' : ((r.diem > 0 ? '+' : '') + r.diem + 'đ');
    return `<div class="multi-rule-row"><input type="checkbox" class="mr-cb" value="${esc(r.ma)}" style="width:18px;height:18px;accent-color:var(--primary);" onchange="updateRecSubmitBtnLabel()">
      <div style="flex:1;min-width:0;"><div style="font-weight:700;font-size:12.5px;">${esc(r.ten)} <span class="${r.diem < 0 ? 'text-err' : 'text-ok'}">(${ptsTxt})</span></div>
      <input type="text" class="inp mr-det mt-1" data-ma="${esc(r.ma)}" style="min-height:32px;padding:4px 8px;font-size:12px;" placeholder="Chi tiết cụ thể (tùy chọn)..."></div></div>`;
  }).join('');
}
function updateRecSubmitBtnLabel() { updateMobileStickySaveBar(); }

function submitRecForm(extraOpts) {
  const cls = document.getElementById('recClass').value;
  const dateVN = isoToVN(document.getElementById('recDate').value);
  const timeVal = document.getElementById('recTime').value || getNowTimeHHMM();
  const weekStr = document.getElementById('recWeek').value;
  const students = APP.recCollective ? [] : APP.recSelectedStudents.slice();
  if (!APP.recCollective && !students.length) { showToast('Vui lòng chọn ít nhất 1 học sinh hoặc bấm Tập thể lớp.', 'warn'); return; }
  const tgtLabel = APP.recCollective ? `Tập thể Chi đoàn ${cls}` : students.map(s => s.hoTen).join(', ');

  if (APP.multiRuleMode && !extraOpts) {
    const checked = Array.from(document.querySelectorAll('#multiRuleListBox .mr-cb:checked'));
    if (!checked.length) { showToast('Vui lòng tích chọn ít nhất 1 mục điểm.', 'warn'); return; }
    const ruleItems = checked.map(cb => {
      const detInp = document.querySelector(`#multiRuleListBox .mr-det[data-ma="${cb.value}"]`);
      return { ruleCode: cb.value, customDetail: detInp ? detInp.value.trim() : '' };
    });
    const payload = { userName: APP.user.name, userRole: APP.user.role, modeTab: APP.recMode, className: cls, week: weekStr, capturedDate: dateVN, capturedTime: timeVal, students, ruleItems };
    openFinalConfirm('Xác nhận Lưu nhiều mục', `<div class="info-box"><div><b>Chi đoàn:</b> ${esc(cls)} • ${esc(weekStr)} (${esc(dateVN)} lúc ${esc(timeVal)})</div><div><b>Đối tượng:</b> ${esc(tgtLabel)}</div><div><b>Số mục:</b> ${ruleItems.length} mục</div></div>`, () => {
      runServer('submitMultiDisciplineRecordsV30', [payload], 'Đang lưu dữ liệu...', res => {
        showToast((res && res.message) || 'Lỗi lưu.', (res && res.success) ? 'ok' : 'err');
        if (res && res.success) { clearRecStudents(); document.querySelectorAll('#multiRuleListBox .mr-cb').forEach(c => c.checked = false); if (res.writtenRows && res.writtenRows.length) showUndoBanner(res, res.message); }
      });
    });
    return;
  }

  const code = document.getElementById('recRule').value;
  const customDetail = document.getElementById('recCustomDetail').value.trim();
  const stackDetails = APP.recSelectedStackChips.slice();
  if (customDetail) { if (stackDetails.length) stackDetails[stackDetails.length - 1] += ' (' + customDetail + ')'; else stackDetails.push(customDetail); }

  const payload = Object.assign({
    userName: APP.user.name, userRole: APP.user.role, modeTab: APP.recMode,
    className: cls, week: weekStr, capturedDate: dateVN, capturedTime: timeVal,
    ruleCode: code, thtCount: code === '3010' ? Number(document.getElementById('recTht3010Count').value) : undefined,
    stackDetails, customDetail: stackDetails.join('; '), students
  }, extraOpts || {});

  const doSend = () => {
    runServer('submitDisciplineRecord', [payload], 'Đang lưu sổ cái...', res => {
      if (res && !res.success && res.conflictType) {
        APP.pendingOverwrite = { type: 'DISCIPLINE', payload, existing: res.existing };
        const ex = res.existing || {}, pr = res.proposed || {};
        document.getElementById('owMessage').textContent = res.message;
        document.getElementById('owOldDetail').innerHTML = `<b>${esc(ex.hoTen)}</b><br>[${esc(ex.maLoi)}] ${esc(ex.noiDung)} (<b>${ex.diem}đ</b>)<br>Gốc: ${esc(ex.nguoiGhi)}`;
        document.getElementById('owNewDetail').innerHTML = `[${esc(pr.maLoi)}] ${esc(pr.noiDung)} (<b>${pr.diem}đ</b>)<br>Lúc ${esc(pr.timeStr)}`;
        document.getElementById('btnOwAddNew').classList.toggle('hidden', !res.canAddNew);
        document.getElementById('owReasonInput').value = '';
        openModal('modalOverwrite');
        return;
      }
      if (!res || !res.success) { showToast((res && res.message) || 'Lưu thất bại.', 'err'); return; }
      showToast(res.message, res.queuedForAdmin ? 'warn' : 'ok');
      clearRecStudents(); clearSelectedStackChips(); document.getElementById('recCustomDetail').value = '';
      if (res.writtenRows && res.writtenRows.length) showUndoBanner(res, res.message);
    });
  };
  if (extraOpts) { doSend(); return; }
  const r = (APP.rules || []).find(x => String(x.ma) === String(code));
  openFinalConfirm('Xác nhận Ghi nhận', `<div class="info-box"><div><b>Chi đoàn:</b> ${esc(cls)} • ${esc(weekStr)} (${esc(dateVN)} lúc ${esc(timeVal)})</div><div><b>Đối tượng:</b> ${esc(tgtLabel)}</div><div><b>Mục điểm:</b> ${esc(r ? r.ten : code)}</div><div class="mt-1"><b>Chi tiết:</b> ${esc(stackDetails.join('; ') || (r ? r.ten : ''))}</div></div>`, doSend);
}

function confirmOverwriteAction(choice) {
  if (!APP.pendingOverwrite) return;
  const reason = document.getElementById('owReasonInput').value.trim();
  if (choice === 'OVERWRITE' && !reason) { showToast('Vui lòng nhập lý do cập nhật đè.', 'warn'); return; }
  const pend = APP.pendingOverwrite; APP.pendingOverwrite = null; closeModal('modalOverwrite');
  if (pend.type === 'DISCIPLINE') {
    if (choice === 'ADD_NEW') submitRecForm({ forceRepeat: true });
    else submitRecForm({ overwriteRowIdx: pend.existing.rowIdx, overwriteReason: reason });
  } else if (pend.type === 'LESSON') submitLessonForm(true, reason);
}

function previewLessonCalc() {
  const t = Number(document.getElementById('lesTot').value) || 0, k = Number(document.getElementById('lesKha').value) || 0,
    tb = Number(document.getElementById('lesTb').value) || 0, y = Number(document.getElementById('lesYeu').value) || 0,
    km = Number(document.getElementById('lesKem').value) || 0;
  const score = t * 10 + k * 5 - y * 5 - km * 10;
  document.getElementById('lesPreviewText').textContent = `Tổng buổi: ${t + k + tb + y + km} tiết • ${score >= 0 ? '+' : ''}${score} điểm`;
}
function loadLessonContext() {
  const cls = document.getElementById('lesClass').value, dateVN = isoToVN(document.getElementById('lesDate').value), weekStr = document.getElementById('lesWeek').value;
  if (!cls) return;
  runServer('getWeeklyLessonContext', [{ className: cls, date: dateVN, week: weekStr }], 'Đang tải dữ liệu tiết học...', res => {
    if (!res || !res.success) return;
    if (res.week) document.getElementById('lesWeek').value = res.week;
    const da = res.dayAttendance || { cp: 0, kp: 0, tronTiet: 0, exempt: 0 }, wa = res.weekAttendance || { cp: 0, kp: 0, tronTiet: 0, exempt: 0 };
    document.getElementById('lesAttBox').innerHTML = `<b>${esc(res.thu)} (${esc(res.dateVN)}):</b> ${da.cp} CP · <b class="${da.kp > 0 ? 'text-err' : ''}">${da.kp} KP</b> · ${da.tronTiet} BT · ${da.exempt} Miễn<br><b>Lũy kế ${esc(res.week)}:</b> ${wa.cp} CP · <b class="${wa.kp > 0 ? 'text-err' : ''}">${wa.kp} KP</b> · ${wa.tronTiet} BT`;
    const pa = res.pa1Preview;
    document.getElementById('lesPa1Box').innerHTML = pa ? `<b>Quy đổi PA1 (${esc(cls)}):</b> ${pa.actualLessons}/${pa.stdLessons} tiết → Gốc <b>${pa.rawScore}đ</b> • Sau PA1: <b class="text-ok">${pa.normalizedScore}đ</b>${pa.diffPts ? ` (${pa.diffPts > 0 ? '+' : ''}${pa.diffPts}đ)` : ''}${pa.bonus100 ? ` • +${pa.bonus100}đ (100%T)` : ''}` : 'Chưa có dữ liệu tiết học tuần này.';
    if (res.existingSession) {
      document.getElementById('lesTot').value = res.existingSession.tot; document.getElementById('lesKha').value = res.existingSession.kha;
      document.getElementById('lesTb').value = res.existingSession.tb; document.getElementById('lesYeu').value = res.existingSession.yeu;
      document.getElementById('lesKem').value = res.existingSession.kem;
    }
    previewLessonCalc();
    const rows = res.recordedDays || [];
    document.getElementById('lesRecordedTableWrap').innerHTML = !rows.length
      ? `<div class="text-muted text-center" style="padding:12px;">Chưa có buổi xếp loại tiết học nào trong ${esc(res.week)}.</div>`
      : `<table class="tbl"><thead><tr><th>Thứ / Ngày</th><th>Cơ cấu tiết</th><th>Điểm</th><th>Người ghi</th><th>Trạng thái</th></tr></thead><tbody>` +
        rows.map(r => `<tr><td><b>${esc(r.thu)}</b><br><span class="text-muted">${esc(r.dateVN)}</span></td><td>T:${r.tot} · K:${r.kha} · TB:${r.tb} · Y:${r.yeu} · Kém:${r.kem} (${r.tongTiet}t)</td><td class="text-ok">+${r.diem}đ</td><td>${esc(r.nguoiGhi)}</td><td><span class="pill pill-cyan">${esc(r.trangThai)}</span></td></tr>`).join('') + `</tbody></table>`;
  });
}
function submitLessonForm(confirmOverwrite, overwriteReason) {
  const payload = {
    userName: APP.user.name, userRole: APP.user.role, className: document.getElementById('lesClass').value,
    date: isoToVN(document.getElementById('lesDate').value), week: document.getElementById('lesWeek').value,
    tot: document.getElementById('lesTot').value, kha: document.getElementById('lesKha').value, tb: document.getElementById('lesTb').value,
    yeu: document.getElementById('lesYeu').value, kem: document.getElementById('lesKem').value,
    confirmOverwrite: !!confirmOverwrite, overwriteReason: overwriteReason || ''
  };
  runServer('submitLessonRating', [payload], 'Đang lưu Xếp loại Tiết học...', res => {
    if (res && !res.success && res.conflictType === 'LESSON_DUPLICATE') {
      APP.pendingOverwrite = { type: 'LESSON', payload };
      const ex = res.existing || {};
      document.getElementById('owMessage').textContent = res.message;
      document.getElementById('owOldDetail').innerHTML = `T:${ex.tot} / K:${ex.kha} / TB:${ex.tb} / Y:${ex.yeu} / Kém:${ex.kem} = <b>${ex.diem}đ</b><br>Gốc: ${esc(ex.nguoiGhi)}`;
      document.getElementById('owNewDetail').innerHTML = `T:${payload.tot} / K:${payload.kha} / TB:${payload.tb} / Y:${payload.yeu} / Kém:${payload.kem}`;
      document.getElementById('btnOwAddNew').classList.add('hidden');
      document.getElementById('owReasonInput').value = 'Cập nhật khớp Sổ đầu bài';
      openModal('modalOverwrite');
      return;
    }
    showToast((res && res.message) || 'Lỗi lưu tiết học.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) loadLessonContext();
  });
}
function triggerRunWeekendPa1() {
  const w = document.getElementById('lesWeek').value;
  openFinalConfirm('Chốt Quy đổi PA1', `<div class="info-box">Chốt Quy đổi PA1 và Thưởng 100% Tiết Tốt cho 25 lớp trong <b>${esc(w)}</b>?</div>`, () => {
    runServer('runWeekendLessonNormalizationBatchV30', [{ userRole: APP.user.role, userName: APP.user.name, week: w }], 'Đang chốt PA1...', res => {
      showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
      if (res && res.success) loadLessonContext();
    });
  });
}
function triggerCleanDupLessons() {
  runServer('cleanupDuplicateLessonSessionsV29', [{ userRole: APP.user.role }], 'Đang dọn trùng Thứ...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) loadLessonContext();
  });
}
function loadLeaveStudents() {
  fetchStudentsCached(document.getElementById('lvClass').value, list => {
    document.getElementById('lvStudent').innerHTML = list.map(s => `<option value="${esc(s.maHS)}" data-name="${esc(s.hoTen)}">${s.stt}. ${esc(s.hoTen)} (${esc(s.maHS)})</option>`).join('');
  });
}
function submitEarlyLeaveForm() {
  const sel = document.getElementById('lvStudent'), opt = sel.options[sel.selectedIndex];
  if (!opt) { showToast('Vui lòng chọn học sinh.', 'warn'); return; }
  const mode = document.getElementById('lvExemptMode').value;
  runServer('submitEarlyLeave', [{
    userName: APP.user.name, userRole: APP.user.role, className: document.getElementById('lvClass').value,
    maHS: opt.value, hoTen: opt.getAttribute('data-name'), lessonsOff: document.getElementById('lvLessons').value,
    date: isoToVN(document.getElementById('lvDate').value), time: document.getElementById('lvTime').value,
    isHospitalExempt: mode === 'EXEMPT', deductScore: mode === 'DEDUCT',
    reason: document.getElementById('lvReason').value.trim() || 'Xin về giữa buổi có xác nhận GVCN / PHHS'
  }], 'Đang lưu Học sinh xin về...', res => {
    showToast((res && res.message) || 'Lỗi.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) { document.getElementById('lvReason').value = ''; if (res.writtenRows && res.writtenRows.length) showUndoBanner(res, res.message); }
  });
}
function loadManualStudents() {
  const cls = document.getElementById('manClass').value;
  fetchStudentsCached(cls, list => {
    document.getElementById('manStudent').innerHTML = `<option value="">Tập thể Chi đoàn ${esc(cls)}</option>` +
      list.map(s => `<option value="${esc(s.maHS)}" data-name="${esc(s.hoTen)}">${s.stt}. ${esc(s.hoTen)} (${esc(s.maHS)})</option>`).join('');
  });
}
function submitAdminManualForm() {
  const sel = document.getElementById('manStudent'), opt = sel.options[sel.selectedIndex];
  const stuArr = (opt && opt.value) ? [{ maHS: opt.value, hoTen: opt.getAttribute('data-name') }] : [];
  runServer('submitAdminManualScore', [{
    userName: APP.user.name, userRole: APP.user.role, className: document.getElementById('manClass').value,
    week: document.getElementById('manWeek').value, points: document.getElementById('manPoints').value,
    reason: document.getElementById('manReason').value.trim(), students: stuArr
  }], 'Đang lưu Admin nhập tay...', res => {
    showToast((res && res.message) || 'Lỗi.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) { document.getElementById('manPoints').value = ''; document.getElementById('manReason').value = ''; if (res.writtenRows && res.writtenRows.length) showUndoBanner(res, res.message); }
  });
}

// ============================================================================
// 2. PHÂN HỆ 2: LAO ĐỘNG RÈN LUYỆN LINH HOẠT V38 & ĐOÀN VIÊN CHUNG SỨC
// ============================================================================
let v39LaborFilter = 'ALL';
function switchHub2Tab(panelId, btn) {
  document.querySelectorAll('#viewHub2 .tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  ['h2Labor', 'h2Union'].forEach(id => document.getElementById(id).classList.toggle('hidden', id !== panelId));
  if (panelId === 'h2Labor') loadLaborGloryList(); else loadDvStudents();
}
function loadLaborGloryList() {
  const wk = document.getElementById('ldWeek').value || APP.currentWeek;
  runServer('getLaborGloryCandidates', [{ week: wk, userRole: APP.user ? APP.user.role : '' }], 'Đang tải danh sách rèn luyện...', res => {
    if (!res || !res.success) { showToast((res && res.message) || 'Lỗi tải danh sách.', 'err'); return; }
    APP.laborData = res; renderLaborGloryTable();
  });
}
function renderLaborGloryTable() {
  const data = APP.laborData; if (!data) return;
  const sm = data.stats || { unassigned: 0, pending: 0, done: 0, failed: 0 };
  const f = v39LaborFilter;
  document.getElementById('v38LaborStats').innerHTML =
    `<div class="la-filter-card ${f === 'CHUA_PHAN_CONG' ? 'active' : ''}" onclick="v39LaborFilter=(v39LaborFilter==='CHUA_PHAN_CONG'?'ALL':'CHUA_PHAN_CONG');renderLaborGloryTable();"><div class="la-filter-num">${sm.unassigned}</div><div class="la-filter-lbl">Chưa phân công</div></div>` +
    `<div class="la-filter-card ${f === 'CHUA_HOAN_THANH' ? 'active' : ''}" onclick="v39LaborFilter=(v39LaborFilter==='CHUA_HOAN_THANH'?'ALL':'CHUA_HOAN_THANH');renderLaborGloryTable();"><div class="la-filter-num text-warn">${sm.pending}</div><div class="la-filter-lbl">Chưa hoàn thành</div></div>` +
    `<div class="la-filter-card ${f === 'DA_HOAN_THANH' ? 'active' : ''}" onclick="v39LaborFilter=(v39LaborFilter==='DA_HOAN_THANH'?'ALL':'DA_HOAN_THANH');renderLaborGloryTable();"><div class="la-filter-num text-ok">${sm.done}</div><div class="la-filter-lbl">Đã hoàn thành</div></div>` +
    `<div class="la-filter-card ${f === 'KHONG_THUC_HIEN' ? 'active' : ''}" onclick="v39LaborFilter=(v39LaborFilter==='KHONG_THUC_HIEN'?'ALL':'KHONG_THUC_HIEN');renderLaborGloryTable();"><div class="la-filter-num text-err">${sm.failed}</div><div class="la-filter-lbl">Không thực hiện</div></div>`;

  const q = normVN((document.getElementById('v38LaborSearch') || {}).value || '');
  const list = (data.candidates || []).filter(s => (f === 'ALL' || s.statusCode === f) && (!q || normVN(s.hoTen + ' ' + s.lop + ' ' + s.taskDesc).indexOf(q) >= 0));
  document.getElementById('ldTableWrap').innerHTML = `<table class="tbl"><thead><tr>
    <th style="width:34px;"><input type="checkbox" onchange="document.querySelectorAll('.ld-cb').forEach(c=>c.checked=this.checked)"></th>
    <th>#</th><th>Lớp</th><th>Họ và tên</th><th>Điểm trừ</th><th>Nhiệm vụ • Khu vực • Dụng cụ • Giờ</th><th>Trạng thái</th><th>Nhanh</th>
  </tr></thead><tbody>` +
  (list.map(s => {
    const isDone = s.statusCode === 'DA_HOAN_THANH' || s.statusCode === 'MIEN_TRU';
    const trCls = isDone ? 'v38-ld-done' : (s.statusCode === 'CHUA_HOAN_THANH' ? 'v38-ld-pending' : '');
    const pillCls = isDone ? 'pill-green' : (s.statusCode === 'KHONG_THUC_HIEN' ? 'pill-red' : (s.statusCode === 'CHUA_HOAN_THANH' ? 'pill-amber' : 'pill-cyan'));
    const taskHtml = s.taskDesc ? `<b>${esc(s.taskDesc)}</b><div class="text-muted" style="font-size:11px;">KV: ${esc(s.area || '—')} • DC: ${esc(s.tools || '—')} • ${esc(s.scheduleTime || '—')}</div>` : '<span class="text-muted">Chưa phân công</span>';
    const quickBtn = isDone ? `<button type="button" class="v39-clear-mini" onclick="v38QuickOneLabor('${esc(s.assignKey)}','CHUA_HOAN_THANH')">Mở lại</button>` : `<button type="button" class="btn btn-ok btn-sm" style="min-height:28px;padding:2px 8px;font-size:11px;" onclick="v38QuickOneLabor('${esc(s.assignKey)}','DA_HOAN_THANH')">Xong</button>`;
    return `<tr class="${trCls}"><td><input type="checkbox" class="ld-cb" data-key="${esc(s.assignKey)}" style="width:18px;height:18px;accent-color:var(--primary);"></td>
      <td><b>${s.stt}</b></td><td><b>${esc(s.lop)}</b></td><td><b>${esc(s.hoTen)}</b><div class="text-muted" style="font-size:11px;">${esc(s.reasonsText)}</div></td>
      <td class="text-err"><b>${s.net}đ</b></td><td style="font-size:12px;">${taskHtml}</td><td><span class="pill ${pillCls}">${esc(s.status)}</span></td><td>${quickBtn}</td></tr>`;
  }).join('') || '<tr><td colspan="8" class="text-center text-muted">Không có học sinh nào thuộc bộ lọc.</td></tr>') + `</tbody></table>`;
}
function getPickedLaborItems() {
  const keys = new Set(Array.from(document.querySelectorAll('.ld-cb:checked')).map(c => c.getAttribute('data-key')));
  return ((APP.laborData && APP.laborData.candidates) || []).filter(s => keys.has(s.assignKey));
}
function v38SelectTopLabor(n) {
  const cbs = Array.from(document.querySelectorAll('.ld-cb'));
  cbs.forEach((c, i) => { c.checked = (n > 0 && i < n); });
  if (n > 0) showToast(`Đã chọn Top ${Math.min(n, cbs.length)} học sinh điểm thấp nhất.`, 'ok');
}
function v38SaveLaborAssign() {
  const items = getPickedLaborItems(); if (!items.length) { showToast('Vui lòng tích chọn học sinh.', 'warn'); return; }
  const taskDesc = (document.getElementById('v38LdTask') || {}).value.trim(); if (!taskDesc) { showToast('Vui lòng nhập Nhiệm vụ cụ thể.', 'warn'); return; }
  runServer('assignLaborGloryBatchV38', [{
    userRole: APP.user.role, userName: APP.user.name, week: document.getElementById('ldWeek').value,
    taskDesc, area: (document.getElementById('v38LdArea') || {}).value.trim(),
    tools: (document.getElementById('v38LdTools') || {}).value.trim(),
    scheduleTime: (document.getElementById('v38LdTime') || {}).value.trim(), items
  }], 'Đang lưu phân công...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadLaborGloryList(); });
}
function v38UpdateLaborBatch(action) {
  const items = getPickedLaborItems(); if (!items.length) { showToast('Vui lòng chọn ít nhất 1 học sinh.', 'warn'); return; }
  runServer('updateLaborStatusBatchV38', [{ userRole: APP.user.role, userName: APP.user.name, week: document.getElementById('ldWeek').value, statusAction: action, items }], 'Đang cập nhật...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) loadLaborGloryList();
  });
}
function v38QuickOneLabor(key, action) {
  const item = ((APP.laborData && APP.laborData.candidates) || []).find(s => s.assignKey === key); if (!item) return;
  runServer('updateLaborStatusBatchV38', [{ userRole: APP.user.role, userName: APP.user.name, week: document.getElementById('ldWeek').value, statusAction: action, items: [item] }], 'Đang cập nhật...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) loadLaborGloryList();
  });
}
function v38CopyLaborZalo() {
  const picked = getPickedLaborItems();
  const list = picked.length ? picked : ((APP.laborData && APP.laborData.candidates) || []).filter(s => s.statusCode === 'CHUA_HOAN_THANH');
  if (!list.length) { showToast('Hãy tích chọn học sinh hoặc phân công trước.', 'warn'); return; }
  const txt = `THÔNG BÁO HOẠT ĐỘNG RÈN LUYỆN (${(APP.laborData && APP.laborData.week) || ''})\n` +
    list.map((s, i) => `${i + 1}. ${s.hoTen} (${s.lop}) | ${s.taskDesc || 'Rèn luyện'} | KV: ${s.area || 'Sân trường'} | DC: ${s.tools || 'Theo hướng dẫn'} | ${s.scheduleTime || ''}`).join('\n');
  navigator.clipboard.writeText(txt).then(() => showToast(`Đã chép tin Zalo cho ${list.length} học sinh!`, 'ok')).catch(() => showToast('Không sao chép tự động được.', 'warn'));
}
function v38ExportLaborA4() {
  const keys = getPickedLaborItems().map(s => s.assignKey);
  exportDocA4('LABOR_GLORY', { week: document.getElementById('ldWeek').value, selectedKeys: keys, onlyAssigned: keys.length === 0 });
}
function loadDvStudents() {
  const cls = document.getElementById('dvClass').value, box = document.getElementById('dvStudentBox');
  if (!cls || !box) return;
  fetchStudentsCached(cls, list => {
    box.innerHTML = list.map(s => `<label class="stu-item"><input type="checkbox" class="dv-stu-cb" value="${esc(s.maHS)}" data-name="${esc(s.hoTen)}"><span style="flex:1;">${s.stt}. ${esc(s.hoTen)}</span><span class="text-muted">${esc(s.maHS)}</span></label>`).join('');
  });
}
function submitYouthUnionForm() {
  const students = Array.from(document.querySelectorAll('.dv-stu-cb:checked')).map(cb => ({ maHS: cb.value, hoTen: cb.getAttribute('data-name') }));
  if (!students.length) { showToast('Vui lòng chọn ít nhất 1 Đoàn viên.', 'warn'); return; }
  runServer('submitYouthUnionActivity', [{
    userName: APP.user.name, className: document.getElementById('dvClass').value, week: document.getElementById('dvWeek').value,
    points: Number(document.getElementById('dvPoints').value) || 30, activity: document.getElementById('dvActivity').value.trim() || 'Tham gia ngày Chủ nhật xanh',
    fromDate: isoToVN(document.getElementById('dvFromDate').value), toDate: isoToVN(document.getElementById('dvToDate').value), students
  }], 'Đang lưu Đoàn viên chung sức...', res => {
    showToast((res && res.message) || 'Lỗi.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) { document.querySelectorAll('.dv-stu-cb').forEach(c => c.checked = false); if (res.writtenRows && res.writtenRows.length) showUndoBanner(res, res.message); }
  });
}

// ============================================================================
// 3. PHÂN HỆ 3: BXH 25 CHI ĐOÀN, BIỂU ĐỒ 6 CHỦ ĐỀ, CHI TIẾT V38 & 3 KIỂM TOÁN
// ============================================================================
function switchHub3Tab(panelId, btn) {
  document.querySelectorAll('#viewHub3 .tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  ['h3Rank', 'h3Stars', 'h3Progress', 'h3LesAudit', 'h3BcsWork'].forEach(id => document.getElementById(id).classList.toggle('hidden', id !== panelId));
  if (panelId === 'h3Rank') loadRankingData();
  else if (panelId === 'h3Stars') loadBrightStarsData();
  else if (panelId === 'h3Progress') loadProgressData();
  else if (panelId === 'h3LesAudit') loadLessonAuditData();
  else if (panelId === 'h3BcsWork') loadBcsWorkloadData();
}
function onRankPeriodChange() {
  const val = document.getElementById('rkPeriod').value;
  document.getElementById('rkWeek').classList.toggle('hidden', val !== 'WEEK');
  document.getElementById('rkDate').classList.toggle('hidden', val !== 'DAY');
  document.getElementById('rkFromW').classList.toggle('hidden', val !== 'RANGE');
  document.getElementById('rkToW').classList.toggle('hidden', val !== 'RANGE');
  loadRankingData();
}
function getRankFilterPayload() {
  return {
    periodType: document.getElementById('rkPeriod').value, week: document.getElementById('rkWeek').value,
    date: isoToVN(document.getElementById('rkDate').value), fromWeek: document.getElementById('rkFromW').value, toWeek: document.getElementById('rkToW').value
  };
}
function exportSelectedClassFromRank() {
  const cls = (document.getElementById('rkExportClassSel') || {}).value;
  if (!cls) { showToast('Vui lòng chọn Chi đoàn cần xuất.', 'warn'); return; }
  exportDocA4('SINGLE_CLASS', Object.assign({ className: cls }, getRankFilterPayload()));
}
function loadRankingData() {
  const payload = getRankFilterPayload();
  runServer('getLiveRankingForChartAndTable', [payload], 'Đang tải Bảng Xếp Hạng 25 Chi đoàn...', res => {
    if (!res || !res.success) { showToast((res && res.message) || 'Lỗi tải BXH.', 'err'); return; }
    APP.liveRankingData = res;
    document.getElementById('rkFormulaBanner').innerHTML = `<b>${esc(res.titleLabel)}</b> — ${esc(res.formulaNote || '')}${res.activeWeeksCount > 1 ? ` • <b>${res.activeWeeksCount} tuần thực học</b>` : ''}`;
    const lockBtn = document.getElementById('btnLockWeekRank');
    if (APP.user && APP.user.role === 'ADMIN' && payload.periodType === 'WEEK') {
      const isLk = !!(APP.lockedWeeks[payload.week] && APP.lockedWeeks[payload.week].locked);
      lockBtn.classList.remove('hidden'); lockBtn.textContent = isLk ? 'Mở khóa tuần' : 'Khóa tuần';
    } else lockBtn.classList.add('hidden');
    renderRankingChart(res); renderRankingTable(res);
  });
}

function hexToRgbArr(hex) { const h = hex.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function sampleColorRamp(stops, t) {
  const sc = Math.max(0, Math.min(1, t)) * (stops.length - 1), idx = Math.min(stops.length - 2, Math.floor(sc)), f = sc - idx;
  const c1 = hexToRgbArr(stops[idx]), c2 = hexToRgbArr(stops[idx + 1]);
  const r = Math.round(c1[0] + (c2[0] - c1[0]) * f), g = Math.round(c1[1] + (c2[1] - c1[1]) * f), b = Math.round(c1[2] + (c2[2] - c1[2]) * f);
  return { r, g, b, solid: `rgb(${r},${g},${b})` };
}
function getThemeChartPaletteV335(themeCls) {
  const map = {
    'theme-youth':    { stops: ['#1D4ED8', '#2563EB', '#0EA5E9', '#38BDF8', '#F59E0B', '#FB7185'], dark: false },
    'theme-berry':    { stops: ['#BE185D', '#EC4899', '#A855F7', '#C084FC', '#FB923C', '#F43F5E'], dark: false },
    'theme-titanium': { stops: ['#0F172A', '#1E293B', '#475569', '#64748B', '#F97316', '#DC2626'], dark: false },
    'theme-prism':    { stops: ['#7C3AED', '#3B82F6', '#06B6D4', '#10B981', '#F59E0B', '#F43F5E'], dark: false },
    'theme-calm':     { stops: ['#065F46', '#059669', '#10B981', '#38BDF8', '#F59E0B', '#FB7185'], dark: false },
    'theme-gaming':   { stops: ['#00F0FF', '#00D2FF', '#3B82F6', '#A855F7', '#E879F9', '#FF2A85'], dark: true }
  };
  return map[themeCls] || map['theme-youth'];
}
function buildSmoothChartColorsV335(ctx, count) {
  const pal = getThemeChartPaletteV335(APP.currentTheme), h = (ctx && ctx.canvas) ? ctx.canvas.height : 280;
  const fills = [], borders = [], total = Math.max(1, count - 1);
  for (let i = 0; i < count; i++) {
    const c = sampleColorRamp(pal.stops, i / total);
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, `rgba(${c.r},${c.g},${c.b},${pal.dark ? 0.98 : 0.95})`);
      grad.addColorStop(1, `rgba(${c.r},${c.g},${c.b},${pal.dark ? 0.42 : 0.56})`);
      fills.push(grad);
    } else fills.push(c.solid);
    borders.push(`rgba(${c.r},${c.g},${c.b},${pal.dark ? 1 : 0.85})`);
  }
  return { fills, borders, dark: pal.dark };
}
function updateRankingChartThemeSmooth() {
  if (!APP.rankingChart || !APP.liveRankingData) return;
  const chart = APP.rankingChart, sty = buildSmoothChartColorsV335(chart.ctx, (APP.liveRankingData.rows || []).length);
  chart.data.datasets[0].backgroundColor = sty.fills; chart.data.datasets[0].borderColor = sty.borders;
  chart.data.datasets[0].borderWidth = sty.dark ? 1.8 : 0.5;
  chart.options.scales.y.grid.color = sty.dark ? 'rgba(0,240,255,0.16)' : '#E2E8F0';
  chart.options.scales.y.ticks.color = sty.dark ? '#CBD5E1' : '#475569';
  chart.options.scales.x.ticks.color = sty.dark ? '#00F0FF' : '#0F172A';
  chart.options.plugins.legend.labels.color = sty.dark ? '#F8FAFC' : '#0F172A';
  chart.update();
}
function renderRankingChart(res) {
  const canvas = document.getElementById('rankChartCanvas');
  if (!canvas || typeof Chart === 'undefined') return;
  if (APP.rankingChart) { APP.rankingChart.destroy(); APP.rankingChart = null; }
  const rows = res.rows || [], ctx = canvas.getContext('2d'), sty = buildSmoothChartColorsV335(ctx, rows.length);
  const isStu = APP.user && APP.user.role === 'HOC_SINH';
  APP.rankingChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: rows.map(r => r.lop),
      datasets: [{ label: res.rankingMethod === 'AVG' ? 'Điểm TB Chi đoàn' : 'Tổng điểm Chi đoàn', data: rows.map(r => Number(r.tong) || 0), backgroundColor: sty.fills, borderColor: sty.borders, borderWidth: sty.dark ? 1.8 : 0.5, borderRadius: sty.dark ? 4 : 8, borderSkipped: false }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: true, labels: { color: sty.dark ? '#F8FAFC' : '#0F172A', font: { weight: 'bold' } } } },
      scales: {
        y: { min: res.chartSuggestedMin, suggestedMax: res.chartSuggestedMax, grid: { color: sty.dark ? 'rgba(0,240,255,0.16)' : '#E2E8F0' }, ticks: { color: sty.dark ? '#CBD5E1' : '#475569' } },
        x: { grid: { display: false }, ticks: { color: sty.dark ? '#00F0FF' : '#0F172A', font: { weight: 'bold', size: 11 } } }
      },
      onClick: (_, els) => { if (!isStu && els && els.length && rows[els[0].index]) openClassDrilldown(rows[els[0].index].lop); }
    }
  });
}

function buildClassErrorMicroBadges(b) {
  b = b || {};
  const kp = Number(b.vangKP) || 0, late = Number(b.diTre) || 0, cp = Number(b.vangCP) || 0;
  const other = (Number(b.tacPhong) || 0) + (Number(b.noiQuy) || 0) + (Number(b.atgtNang) || 0) + (Number(b.khac) || 0);
  const tags = [];
  if (kp > 0) tags.push(`<span class="err-tag et-kp">KP/BT: ${kp}</span>`);
  if (late > 0) tags.push(`<span class="err-tag et-late">Trễ: ${late}</span>`);
  if (cp > 0) tags.push(`<span class="err-tag et-cp">CP: ${cp}</span>`);
  if (other > 0) tags.push(`<span class="err-tag et-other">Lỗi khác: ${other}</span>`);
  return `<div class="err-micro-strip">${tags.length ? tags.join('') : '<span class="err-tag et-clean">Không phát sinh lỗi</span>'}</div>`;
}

function renderRankingTable(res) {
  const rows = res.rows || [], isPeriodAvg = res.rankingMethod === 'AVG', isStu = APP.user && APP.user.role === 'HOC_SINH';
  const compHead = res.compareLabel || (isPeriodAvg ? 'Tổng cộng dồn' : 'Ghi chú');
  document.getElementById('rkTableWrap').innerHTML = `<table class="tbl"><thead><tr>
    <th>Hạng</th><th>Chi đoàn &amp; Lỗi phổ biến</th><th>GVCN</th><th>Cộng &amp; Tiết (PA1)</th>
    <th>Điểm trừ</th><th>${isPeriodAvg ? 'Điểm TB' : 'Tổng điểm'}</th><th>${esc(compHead)}</th><th>Xếp loại</th>${isStu ? '' : '<th>Chi tiết</th>'}
  </tr></thead><tbody>` +
  rows.map(r => {
    const isTop5 = r.hang <= 5, rowCls = (isTop5 ? 'rk-row rk-top5' : (r.xepLoai === 'Hoàn thành nhiệm vụ' ? 'rk-row rk-warn-row' : 'rk-row')) + (isStu ? ' no-click' : '');
    const xlCls = r.xepLoai.indexOf('xuất sắc') >= 0 ? 'pill-green' : (r.xepLoai.indexOf('tốt') >= 0 ? 'pill-blue' : 'pill-amber');
    let diffHtml = '—';
    if (r.scoreDiff !== null && r.scoreDiff !== undefined) {
      diffHtml = `<div class="${r.scoreDiff >= 0 ? 'text-ok' : 'text-err'}">${r.scoreDiff > 0 ? '+' : ''}${r.scoreDiff}đ</div><span class="pill ${r.rankDiff >= 0 ? 'pill-green' : 'pill-red'}" style="font-size:10.5px;">${r.rankDiff > 0 ? '▲ +' + r.rankDiff : (r.rankDiff < 0 ? '▼ ' + r.rankDiff : '—')}</span>`;
    } else if (isPeriodAvg && r.tongCongDon) diffHtml = `<b>${Math.round(r.tongCongDon)}đ</b><div class="text-muted">(${r.weeksCount} tuần)</div>`;
    return `<tr class="${rowCls}" ${isStu ? '' : `onclick="openClassDrilldown('${esc(r.lop)}')"`}>
      <td><b style="font-size:14.5px;color:${isTop5 ? 'var(--ok)' : 'var(--primary-dark)'};">#${r.hang}</b></td>
      <td><b style="font-size:14.5px;color:var(--primary-dark);">${esc(r.lop)}</b>${buildClassErrorMicroBadges(r.errBuckets)}</td>
      <td style="font-size:12px;">${esc(r.gvcn)}</td>
      <td><span class="text-ok">+${r.diemCong || 0}</span><div class="text-muted" style="font-size:11.5px;">Tiết: ${r.diemTietHoc || 0} ${r.lessonNoteTag ? '(' + esc(r.lessonNoteTag) + ')' : ''}</div>${r.thuong100Tot > 0 ? `<div class="text-ok" style="font-size:11px;">+${r.thuong100Tot}đ (100%T)</div>` : ''}</td>
      <td class="${(r.diemTru || 0) < 0 ? 'text-err' : 'text-muted'}">${r.diemTru || 0}</td>
      <td><b style="font-size:15px;color:var(--primary-dark);">${r.tong}</b></td>
      <td>${diffHtml}</td><td><span class="pill ${xlCls}">${esc(r.xepLoai)}</span></td>
      ${isStu ? '' : `<td><button type="button" class="btn btn-outline btn-sm" onclick="event.stopPropagation();openClassDrilldown('${esc(r.lop)}');">Xem ›</button></td>`}
    </tr>`;
  }).join('') + `</tbody></table>`;
}

function toggleCurrentRankWeekLock() {
  const wk = document.getElementById('rkWeek').value, curLk = !!(APP.lockedWeeks[wk] && APP.lockedWeeks[wk].locked);
  openFinalConfirm(curLk ? 'Mở khóa tuần' : 'Khóa sổ tuần', `<div class="warn-box">Xác nhận ${curLk ? 'mở khóa' : 'khóa sổ'} <b>${esc(wk)}</b>?</div>`, () => {
    runServer('toggleWeekLockByAdmin', [{ userRole: APP.user.role, userName: APP.user.name, week: wk, locked: !curLk }], 'Đang cập nhật khóa tuần...', res => {
      showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
      if (res && res.lockedWeeks) { APP.lockedWeeks = res.lockedWeeks; loadRankingData(); }
    });
  });
}

// Chi tiết Chi đoàn V38 gộp ô + khôi phục quyền đề nghị sửa/xóa cho Sao đỏ & Bảo vệ
function normActorV39(s) {
  let t = String(s || '').trim().replace(/\s*[•|]\s*.*$/, '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  if (t.indexOf(' - ') !== -1) t = t.split(' - ').pop().trim();
  return normVN(t);
}
function canProposeScoreActionV39(rowCls, rowActor, isLocked) {
  if (!APP.user || APP.user.role === 'HOC_SINH') return false;
  if (APP.user.role === 'ADMIN') return true;
  if (isLocked) return false;
  if (APP.user.scope === 'ALL' || APP.user.scope === rowCls) return true;
  const myK = normActorV39(APP.user.name), recK = normActorV39(rowActor);
  return myK !== '' && myK === recK;
}

function openClassDrilldown(cls) {
  if (APP.user && APP.user.role === 'HOC_SINH') return;
  APP.currentDrilldownClass = cls;
  const payload = Object.assign({ className: cls, userRole: APP.user ? APP.user.role : '' }, getRankFilterPayload());
  runServer('getClassDrilldownDetail', [payload], `Đang tải chi tiết Chi đoàn ${cls}...`, res => {
    if (!res || !res.success) { showToast((res && res.message) || 'Lỗi tải chi tiết.', 'err'); return; }
    APP.drilldownData = res;
    renderDrilldownModalBody();
    openModal('modalDrilldown');
  });
}

function renderDrilldownModalBody() {
  const res = APP.drilldownData; if (!res) return;
  const cls = res.className, s = res.rankSummary || { hang: '-', tong: 0, diemCong: 0, diemTru: 0, xepLoai: '-' };
  const isAdmin = APP.user && APP.user.role === 'ADMIN';
  const colRecs = (res.records || []).filter(r => r.isCollective), groups = res.studentGroups || [];
  document.getElementById('ddTitle').textContent = `Chi tiết Chi đoàn ${cls} — ${res.periodLabel} (Hạng #${s.hang} • ${s.tong}đ)`;

  const top3Html = (res.top3Recurring && res.top3Recurring.length)
    ? `<div class="psych-banner mb-2" style="font-size:12px;"><b>Gợi ý Sinh hoạt lớp (Top lỗi lặp):</b> ${res.top3Recurring.map(x => `${esc(x.label)} (<b>${x.count}</b>)`).join(' • ')}</div>` : '';

  const makeAct = r => {
    if (!r.isSynthetic && r.rowIdx >= 5 && canProposeScoreActionV39(cls, r.nguoiGhi, r.locked)) {
      const sn = esc(r.hoTen).replace(/'/g, "\\'"), sd = esc(r.detail).replace(/'/g, "\\'");
      return `<div class="icon-act-group">
        <button type="button" class="icon-btn icon-btn-edit" title="${isAdmin ? 'Sửa trực tiếp' : 'Gửi Admin duyệt sửa'}" onclick="openEditScoreModal(${r.rowIdx},'${sn} — [${esc(r.maLoi)}] (${esc(r.dateVN)})',${r.diem},'${sd}')">${ICON_EDIT_SVG}</button>
        <button type="button" class="icon-btn icon-btn-del" title="${isAdmin ? 'Xóa trực tiếp' : 'Gửi Admin duyệt xóa'}" onclick="deleteScoreRecordQuick(${r.rowIdx},'${sn}')">${ICON_DEL_SVG}</button>
      </div>`;
    }
    return '<span class="text-muted">—</span>';
  };

  let rowsHtml = '', stt = 0;
  if (colRecs.length) {
    stt++;
    const cp = colRecs.filter(x => x.diem > 0).reduce((a, b) => a + b.diem, 0);
    const cm = colRecs.filter(x => x.diem < 0).reduce((a, b) => a + b.diem, 0), cn = cp + cm;
    colRecs.forEach((r, idx) => {
      rowsHtml += `<tr class="dd-col-row">
        ${idx === 0 ? `<td rowspan="${colRecs.length}" class="dd-col-merged"><b>${stt}</b></td><td rowspan="${colRecs.length}" class="dd-col-merged"><b>Tập thể ${esc(cls)}</b><div class="text-muted" style="font-size:11px;">Thứ 2 → Thứ 7</div></td>` : ''}
        <td><b>${esc(r.thu || r.dateVN)}</b><div class="text-muted" style="font-size:11px;">${esc(r.dateVN)}</div></td>
        <td><span class="pill pill-cyan">${esc(r.maLoi)}</span> ${esc(r.detail)} <b>(${r.diem > 0 ? '+' : ''}${r.diem}đ)</b></td>
        <td style="font-size:11.5px;">${esc(r.nguoiGhi)}</td>
        ${idx === 0 ? `<td rowspan="${colRecs.length}" class="dd-col-merged text-ok">+${cp}</td><td rowspan="${colRecs.length}" class="dd-col-merged text-err">${cm}</td><td rowspan="${colRecs.length}" class="dd-col-merged"><b>${cn >= 0 ? '+' : ''}${cn}đ</b></td>` : ''}
        <td>${makeAct(r)}</td></tr>`;
    });
  }
  groups.forEach(g => {
    stt++; const rs = Math.max(1, g.rows.length);
    g.rows.forEach((r, idx) => {
      rowsHtml += `<tr>
        ${idx === 0 ? `<td rowspan="${rs}"><b>${stt}</b></td><td rowspan="${rs}"><b>${esc(g.hoTen)}</b><div class="text-muted" style="font-size:11px;">${esc(g.maHS)}</div></td>` : ''}
        <td>${esc(r.dateVN)}<div class="text-muted" style="font-size:11px;">${esc(r.timeStr || '')}</div></td>
        <td><span class="pill pill-cyan">${esc(r.maLoi)}</span> ${esc(r.detail)} <b class="${r.diem < 0 ? 'text-err' : 'text-ok'}">(${r.diem > 0 ? '+' : ''}${r.diem}đ)</b></td>
        <td style="font-size:11.5px;">${esc(r.nguoiGhi)}</td>
        ${idx === 0 ? `<td rowspan="${rs}" class="text-ok">${g.plus > 0 ? ('+' + g.plus) : '0'}</td><td rowspan="${rs}" class="${g.minus < 0 ? 'text-err' : 'text-muted'}">${g.minus}</td><td rowspan="${rs}"><b class="${g.net > 0 ? 'text-ok' : (g.net < 0 ? 'text-err' : '')}">${g.net > 0 ? '+' : ''}${g.net}đ</b></td>` : ''}
        <td>${makeAct(r)}</td></tr>`;
    });
  });

  document.getElementById('ddBody').innerHTML =
    `<div class="stat-grid"><div class="stat-card sc-rank"><div class="stat-val">#${s.hang}/25</div><div class="stat-lbl">Thứ hạng</div></div><div class="stat-card sc-plus"><div class="stat-val">+${s.diemCong || 0}đ</div><div class="stat-lbl">Cộng &amp; Tiết PA1</div></div><div class="stat-card sc-minus"><div class="stat-val">${s.diemTru || 0}đ</div><div class="stat-lbl">Tổng Điểm trừ</div></div><div class="stat-card sc-total"><div class="stat-val">${s.tong}đ</div><div class="stat-lbl">Tổng / ĐTB</div></div></div>` +
    top3Html + `<div class="flex-between mb-2"><span class="text-muted">Gộp theo từng học sinh • Xếp tổng điểm từ <b>cao xuống thấp</b></span><button type="button" class="btn btn-cyan btn-sm" onclick="exportCurrentDrilldownA4()">Xuất Báo cáo A4 (Gộp ô)</button></div>` +
    `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Tập thể / Học sinh</th><th>Ngày/Giờ</th><th>Nội dung cụ thể</th><th>Người ghi</th><th>Cộng</th><th>Trừ</th><th>Tổng</th><th>${isAdmin ? 'Sửa/Xóa' : 'Đề nghị'}</th></tr></thead><tbody>${rowsHtml || '<tr><td colspan="9" class="text-center text-muted">Không phát sinh bản ghi.</td></tr>'}</tbody></table></div>`;
}

function deleteScoreRecordQuick(rowIdx, hoTen) {
  openActionReasonModal({
    title: 'Xóa bản ghi điểm', message: `Xác nhận xóa (hoặc gửi Admin duyệt xóa) dòng điểm của <b>${esc(hoTen)}</b>?`,
    label: 'Lý do xóa bản ghi', placeholder: 'VD: Ghi nhầm học sinh / đã đối soát lại...', btnText: 'Xác nhận',
    onConfirm: reason => {
      runServer('editOrDeleteScoreRecord', [{ userRole: APP.user.role, userName: APP.user.name, userScope: APP.user.scope, rowIdx, action: 'DELETE', reason: reason || 'Đề nghị xóa bản ghi nhầm' }], 'Đang xử lý...', res => {
        showToast((res && res.message) || 'Lỗi.', (res && res.success) ? 'ok' : 'err');
        if (res && res.success) { if (APP.currentDrilldownClass) openClassDrilldown(APP.currentDrilldownClass); loadRankingData(); }
      });
    }
  });
}
function exportCurrentDrilldownA4() { if (APP.currentDrilldownClass) exportDocA4('SINGLE_CLASS', Object.assign({ className: APP.currentDrilldownClass }, getRankFilterPayload())); }

function loadBrightStarsData() {
  runServer('getWhereAreYouAndBrightStars', [{
    userRole: APP.user ? APP.user.role : 'HOC_SINH', periodType: document.getElementById('stPeriod').value,
    week: document.getElementById('stWeek').value, date: isoToVN(document.getElementById('stDate').value),
    month: document.getElementById('stMonth').value, fromWeek: document.getElementById('stFromW').value,
    toWeek: document.getElementById('stToW').value, className: document.getElementById('stClass').value
  }], 'Đang tải Gương sáng & Tiến bộ...', res => {
    if (!res || !res.success) return;
    APP.brightStarsData = res; renderBrightStarsTables();
  });
}
function renderBrightStarsTables() {
  const res = APP.brightStarsData; if (!res) return;
  const q = normVN(document.getElementById('stSearchName').value), pBox = document.getElementById('stPersonalBox');
  if (q && !res.privacyProtected) {
    const m = (res.allPersonal || []).filter(s => normVN(s.hoTen + ' ' + s.maHS).indexOf(q) >= 0).slice(0, 6);
    pBox.classList.remove('hidden');
    pBox.innerHTML = m.length ? m.map(x => `<div><b>${esc(x.hoTen)} (${esc(x.lop)})</b>: Cộng <b class="text-ok">+${x.plus}</b> · Trừ <b class="text-err">${x.minus}</b> · Ròng <b>${x.net > 0 ? '+' : ''}${x.net}đ</b></div>`).join('') : 'Không tìm thấy học sinh phù hợp.';
  } else pBox.classList.add('hidden');

  document.getElementById('stBrightWrap').innerHTML = `<table class="tbl"><thead><tr><th>Hạng</th><th>Lớp</th><th>Họ và tên</th><th>Điểm cộng</th><th>Điểm ròng</th><th>Thành tích nổi bật</th></tr></thead><tbody>` +
    ((res.brightStars || []).map(s => `<tr class="${s.isWinner ? 'rk-top5' : ''}"><td><b>#${s.rank}</b></td><td><b>${esc(s.lop)}</b></td><td><b>${esc(s.hoTen)}</b></td><td class="text-ok">+${s.plus}</td><td class="text-ok">+${s.net}đ</td><td style="font-size:12px;">${esc(s.reasonsText)}</td></tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted">Chưa có gương sáng trong kỳ.</td></tr>') + `</tbody></table>`;

  const imp = res.improvedStars || [];
  document.getElementById('v38ImprovedWrap').innerHTML = !imp.length ? '' :
    `<h4 style="margin:10px 0 6px;color:var(--primary-dark);">Gương sáng Tiến bộ (${imp.length} HS vượt khó không lỗi tuần này)</h4>` +
    `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>STT</th><th>Lớp</th><th>Họ và tên</th><th>Bước tiến nổi bật</th></tr></thead><tbody>` +
    imp.map((x, i) => `<tr class="rk-top5"><td>${i + 1}</td><td><b>${esc(x.lop)}</b></td><td><b>${esc(x.hoTen)}</b></td><td class="text-ok">${esc(x.note)}</td></tr>`).join('') + `</tbody></table></div>`;

  document.getElementById('stBreakWrap').innerHTML = res.privacyProtected
    ? '<div class="info-box">Theo Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân học sinh, danh sách rèn luyện chỉ hiển thị cho GVCN và Ban Chấp hành Đoàn trường.</div>'
    : `<table class="tbl"><thead><tr><th>STT</th><th>Lớp</th><th>Họ và tên</th><th>Điểm ròng</th><th>Nội dung cần khắc phục</th></tr></thead><tbody>` +
      ((res.breakthrough || []).map(s => `<tr><td>${s.stt}</td><td><b>${esc(s.lop)}</b></td><td><b>${esc(s.hoTen)}</b></td><td class="text-err">${s.net}đ</td><td style="font-size:12px;">${esc(s.reasonsText)}</td></tr>`).join('') || '<tr><td colspan="5" class="text-center text-muted">Không có học sinh vi phạm âm điểm.</td></tr>') + `</tbody></table>`;
}

function onProgressMainWeekChange() {
  const n = parseInt(String(document.getElementById('prWeek').value).replace(/\D/g, ''), 10) || 14;
  if (n > 1) document.getElementById('prCompareW').value = 'Tuần ' + (n - 1);
  loadProgressData();
}
function loadProgressData() {
  runServer('getProgressComparisonData', [{
    periodType: document.getElementById('prPeriod').value, week: document.getElementById('prWeek').value,
    compareWeek: document.getElementById('prCompareW').value, fromWeek: document.getElementById('prFromW').value, toWeek: document.getElementById('prToW').value
  }], 'Đang phân tích tiến bộ 25 Chi đoàn...', res => {
    if (!res || !res.success) return;
    document.getElementById('prTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Hạng</th><th>Lớp</th><th>Kỳ này</th><th>Đối chiếu (${esc(res.compareTitle)})</th><th>Chênh điểm</th><th>Đổi bậc</th><th>Xu hướng</th></tr></thead><tbody>` +
      (res.rows || []).map(r => `<tr class="${r.hang <= 5 ? 'rk-top5' : ''}"><td><b>#${r.hang}</b></td><td><b>${esc(r.lop)}</b><div class="text-muted">${esc(r.gvcn)}</div></td><td><b>${r.tong}đ</b></td><td>${r.prevTong !== null ? `${r.prevTong}đ (H#${r.prevHang})` : '—'}</td><td class="${r.scoreDiff >= 0 ? 'text-ok' : 'text-err'}">${r.scoreDiff > 0 ? '+' : ''}${r.scoreDiff}đ</td><td><b>${r.rankDiff > 0 ? '▲ +' + r.rankDiff : (r.rankDiff < 0 ? '▼ ' + r.rankDiff : '—')}</b></td><td><span class="pill ${r.scoreDiff >= 0 ? 'pill-green' : 'pill-amber'}">${esc(r.trend)}</span></td></tr>`).join('') + `</tbody></table>`;
  });
}

function loadLessonAuditData() {
  APP.laStatusFilter = 'ALL';
  runServer('getLessonAuditOnlyV29', [{
    periodType: document.getElementById('laPeriod').value, week: document.getElementById('laWeek').value,
    date: isoToVN(document.getElementById('laDate').value), month: document.getElementById('laMonth').value,
    fromWeek: document.getElementById('laFromW').value, toWeek: document.getElementById('laToW').value,
    expectedPerWeek: Math.max(1, Math.min(6, Number(document.getElementById('laStdSessions').value) || 6))
  }], 'Đang kiểm toán Xếp loại Tiết học...', res => {
    if (!res || !res.success) return;
    APP.lessonAuditData = res;
    const sm = res.summary || {};
    const ban = document.getElementById('laScopeBanner'); ban.classList.remove('hidden');
    ban.innerHTML = `<b>Phạm vi:</b> ${esc(res.scopeLabel || res.week)} | <b>PA1:</b> ${sm.pa1Target || 29} tiết (Thưởng 100%T: +${sm.bonus100Val || 10}đ)`;
    renderLessonAuditFilterCards(); renderLessonAuditTable();
  });
}
function setLaStatusFilter(code) { APP.laStatusFilter = APP.laStatusFilter === code ? 'ALL' : code; renderLessonAuditFilterCards(); renderLessonAuditTable(); }
function renderLessonAuditFilterCards() {
  const sm = (APP.lessonAuditData && APP.lessonAuditData.summary) || { okCnt: 0, partialCnt: 0, missingCnt: 0, errorCnt: 0 }, f = APP.laStatusFilter;
  document.getElementById('laStatusStrip').innerHTML =
    `<div class="la-filter-card ${f === 'OK' ? 'active' : ''}" onclick="setLaStatusFilter('OK')"><div class="la-filter-num text-ok">${sm.okCnt}</div><div class="la-filter-lbl"><span class="st-dot dot-ok"></span> Đủ tiến độ</div></div>` +
    `<div class="la-filter-card ${f === 'PARTIAL' ? 'active' : ''}" onclick="setLaStatusFilter('PARTIAL')"><div class="la-filter-num text-warn">${sm.partialCnt}</div><div class="la-filter-lbl"><span class="st-dot dot-partial"></span> Thiếu tiến độ</div></div>` +
    `<div class="la-filter-card ${f === 'MISSING' ? 'active' : ''}" onclick="setLaStatusFilter('MISSING')"><div class="la-filter-num" style="color:var(--muted);">${sm.missingCnt}</div><div class="la-filter-lbl"><span class="st-dot dot-missing"></span> Chưa cập nhật</div></div>` +
    `<div class="la-filter-card ${f === 'ERROR' ? 'active' : ''}" onclick="setLaStatusFilter('ERROR')"><div class="la-filter-num text-err">${sm.errorCnt}</div><div class="la-filter-lbl"><span class="st-dot dot-error"></span> Sai lệch</div></div>`;
}
function renderLessonAuditTable() {
  const res = APP.lessonAuditData; if (!res) return;
  const isAdmin = APP.user && APP.user.role === 'ADMIN', rows = (res.rows || []).filter(r => APP.laStatusFilter === 'ALL' || r.statusCode === APP.laStatusFilter);
  document.getElementById('laTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Lớp</th><th>Thành viên BCS cập nhật</th><th>Tiến độ buổi / Thiếu</th><th>Tiết học &amp; PA1</th><th>Vắng (CP/KP)</th><th>Trạng thái</th><th>Ghi chú</th>${isAdmin ? '<th>Duyệt</th>' : ''}</tr></thead><tbody>` +
    (rows.map(r => {
      const pCls = r.statusCode === 'OK' ? 'pill-green' : (r.statusCode === 'PARTIAL' ? 'pill-amber' : (r.statusCode === 'ERROR' ? 'pill-red' : 'pill-cyan'));
      return `<tr><td><b>${esc(r.lop)}</b><div class="text-muted" style="font-size:11px;">${esc(r.gvcn)}</div></td><td style="font-size:12px;">${esc(r.updatersText || '—')}</td><td><b>${r.sessionsCount}/${r.expectedSessions}</b> <span class="pill pill-blue" style="font-size:10.5px;">${r.completionPct}%</span><div class="text-muted" style="font-size:11px;">${esc(r.missingDaysText || '')}</div></td><td><b>${r.totalLessons}/${r.stdLessons}t → <span class="text-ok">${r.pa1Score}đ</span></b>${r.pa1Diff ? ` (${r.pa1Diff > 0 ? '+' : ''}${r.pa1Diff})` : ''}${r.bonus100 ? `<div class="text-ok" style="font-size:11px;">+${r.bonus100}đ (100%T)</div>` : ''}</td><td style="font-size:12px;">${r.vangCP} CP / <span class="${r.vangKP > 0 ? 'text-err' : ''}">${r.vangKP} KP</span></td><td><span class="pill ${pCls}">${esc(r.statusLabel)}</span></td><td style="font-size:11.5px;">${esc(r.psychNote)}</td>${isAdmin ? `<td><button type="button" class="btn btn-ok btn-sm" onclick="verifyLessonClassAdmin('${esc(r.lop)}','${esc(res.week)}')">Duyệt</button></td>` : ''}</tr>`;
    }).join('') || '<tr><td colspan="8" class="text-center text-muted">Không có Chi đoàn nào thuộc trạng thái đang lọc.</td></tr>') + `</tbody></table>`;
}
function triggerRunWeekendPa1FromAudit() {
  const w = document.getElementById('laWeek').value || APP.currentWeek;
  openFinalConfirm('Chốt Quy đổi PA1', `<div class="info-box">Chốt Quy đổi PA1 và Thưởng 100% Tiết Tốt cho 25 lớp trong <b>${esc(w)}</b>?</div>`, () => {
    runServer('runWeekendLessonNormalizationBatchV30', [{ userRole: APP.user.role, userName: APP.user.name, week: w }], 'Đang chốt PA1...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadLessonAuditData(); });
  });
}
function verifyLessonClassAdmin(cls, weekStr) {
  runServer('verifyWeeklyLessonByAdmin', [{ userRole: APP.user.role, adminName: APP.user.name, className: cls, week: weekStr }], 'Đang xác thực SĐB...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadLessonAuditData(); });
}

function loadBcsWorkloadData() {
  runServer('getBcsWorkloadOnlyV29', [{
    periodType: document.getElementById('bwPeriod').value, week: document.getElementById('bwWeek').value,
    date: isoToVN(document.getElementById('bwDate').value), month: document.getElementById('bwMonth').value,
    fromWeek: document.getElementById('bwFromW').value, toWeek: document.getElementById('bwToW').value,
    className: document.getElementById('bwClass').value, officerGroup: document.getElementById('bwGroup').value
  }], 'Đang thống kê số lượt thao tác...', res => {
    if (!res || !res.success) return;
    const sm = res.summary || { total: 0, excellent: 0, dualRoleCount: 0, inactive: 0 };
    document.getElementById('bwSummaryStrip').innerHTML = `<div class="stat-card sc-total"><div class="stat-val">${sm.total}</div><div class="stat-lbl">Tổng Sao đỏ &amp; BCS</div></div><div class="stat-card sc-plus"><div class="stat-val">${sm.excellent}</div><div class="stat-lbl">Tích cực xuất sắc</div></div><div class="stat-card sc-rank"><div class="stat-val">${sm.dualRoleCount}</div><div class="stat-lbl">Kiêm nhiệm (gộp)</div></div><div class="stat-card sc-minus"><div class="stat-val">${sm.inactive}</div><div class="stat-lbl">Chưa có lượt</div></div>`;
    document.getElementById('bwTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>#</th><th>Lớp</th><th>Họ và tên &amp; Chức vụ</th><th>Lưu nề nếp</th><th>Tiết học</th><th>Tổng lượt</th><th>Phạm vi</th><th>Đánh giá</th></tr></thead><tbody>` +
      (res.rows || []).map((a, i) => {
        const pCls = a.badgeColor === 'green' ? 'pill-green' : (a.badgeColor === 'blue' ? 'pill-blue' : (a.badgeColor === 'cyan' ? 'pill-cyan' : 'pill-amber'));
        return `<tr><td>${i + 1}</td><td><b>${esc(a.lop)}</b></td><td><b>${esc(a.hoTen)}</b>${a.isDualRole ? ' <span class="pill pill-blue" style="font-size:10.5px;">Kiêm nhiệm</span>' : ''}<div class="text-muted" style="font-size:11.5px;">${esc(a.chucVu)}</div></td><td><span class="text-err">${a.errOps || 0}</span> / <span class="text-ok">${(a.bonusOps || 0) + (a.zeroOps || 0)}</span></td><td>${a.lessonOps || 0} buổi</td><td><b class="text-royal" style="font-size:14.5px;">${a.totalActions} lượt</b><div class="text-muted">${a.daysActive} ngày</div></td><td style="font-size:11.5px;"><b>${a.classesCount || 0} lớp</b>${a.classesText ? `<div class="text-muted">${esc(a.classesText)}</div>` : ''}</td><td><span class="pill ${pCls}">${esc(a.rating)}</span><div class="text-muted" style="font-size:11.5px;">${esc(a.psychComment)}</div></td></tr>`;
      }).join('') + `</tbody></table>`;
    const pb = document.getElementById('bwPsychBox'); pb.textContent = res.overallPsychRemark || ''; pb.classList.toggle('hidden', !res.overallPsychRemark);
  });
}

// ============================================================================
// 4. PHÂN HỆ 4: BÁO CÁO NGÀY, CẢNH BÁO GVCN, CHUYÊN CẦN & VNEDU
// ============================================================================
function switchHub4Tab(panelId, btn) {
  document.querySelectorAll('#viewHub4 .tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  ['h4Daily', 'h4Gvcn', 'h4AttSum', 'h4Vnedu'].forEach(id => document.getElementById(id).classList.toggle('hidden', id !== panelId));
  if (panelId === 'h4Daily') loadDailyReportData();
  else if (panelId === 'h4Gvcn') loadGvcnWarningsData();
  else if (panelId === 'h4AttSum') loadAttendanceSummaryV32();
  else if (panelId === 'h4Vnedu') loadVnEduSyncPreview();
}
function loadDailyReportData() {
  runServer('getDailyReportData', [{
    periodType: document.getElementById('drPeriod').value, date: isoToVN(document.getElementById('drDate').value),
    week: document.getElementById('drWeek').value, month: document.getElementById('drMonth').value,
    fromWeek: document.getElementById('drFromW').value, toWeek: document.getElementById('drToW').value,
    className: document.getElementById('drClass').value, filterType: document.getElementById('drType').value
  }], 'Đang tải Báo cáo hằng ngày...', res => {
    if (!res || !res.success) return;
    const bar = document.getElementById('drSummaryBar'); bar.classList.remove('hidden');
    bar.innerHTML = `<b>${esc(res.thu)}, ${esc(res.dateVN)}</b> • Tổng: <b>${res.totalRecords}</b> • Cộng: <b class="text-ok">+${res.totalPlus}đ</b> • Trừ: <b class="text-err">${res.totalMinus}đ</b>`;
    document.getElementById('drTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Ngày/Giờ</th><th>Lớp</th><th>Học sinh / Tập thể</th><th>Nội dung cụ thể</th><th>Điểm</th><th>Người ghi</th></tr></thead><tbody>` +
      ((res.rows || []).map(r => `<tr><td>${esc(r.dateVN)}<div class="text-muted">${esc(r.timeStr)}</div></td><td><b>${esc(r.lop)}</b></td><td><b>${esc(r.hoTen)}</b><div class="text-muted">${esc(r.maHS)}</div></td><td><span class="pill pill-cyan">${esc(r.maLoi)}</span> ${esc(r.detail)}</td><td class="${r.diem > 0 ? 'text-ok' : (r.diem < 0 ? 'text-err' : 'text-muted')}">${r.diem > 0 ? '+' : ''}${r.diem}</td><td style="font-size:12px;">${esc(r.nguoiGhi)}</td></tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted">Không có bản ghi nào.</td></tr>') + `</tbody></table>`;
  });
}
function loadGvcnWarningsData() {
  runServer('getGvcnWarningCandidates', [{
    periodType: document.getElementById('gvPeriod').value, week: document.getElementById('gvWeek').value,
    date: isoToVN(document.getElementById('gvDate').value), month: document.getElementById('gvMonth').value,
    fromWeek: document.getElementById('gvFromW').value, toWeek: document.getElementById('gvToW').value, className: document.getElementById('gvClass').value
  }], 'Đang lọc danh sách phối hợp GVCN...', res => {
    if (!res || !res.success) return;
    APP.gvcnWarningsData = res;
    document.getElementById('gvCountText').textContent = `Tìm thấy ${res.totalWarnings} học sinh chạm ngưỡng (${res.periodLabel})`;
    document.getElementById('gvTableWrap').innerHTML = `<table class="tbl"><thead><tr><th style="width:36px;">Chọn</th><th>Mức độ</th><th>Lớp</th><th>Học sinh</th><th>Ngày sinh</th><th>Lý do chạm ngưỡng</th><th>Nội dung vi phạm</th><th>Tổng trừ</th></tr></thead><tbody>` +
      ((res.warnings || []).map(w => `<tr><td><input type="checkbox" class="gv-cb" value="${esc(w.id)}" checked style="width:18px;height:18px;accent-color:var(--primary);"></td><td><span class="pill ${w.severityScore >= 100 ? 'pill-red' : 'pill-amber'}">${esc(w.levelLabel)}</span></td><td><b>${esc(w.lop)}</b><div class="text-muted" style="font-size:11px;">${esc(w.gvcn)}</div></td><td><b>${esc(w.hoTen)}</b><div class="text-muted">${esc(w.maHS)}</div></td><td>${esc(w.ngaySinh)}</td><td style="font-size:12px;">${esc(w.triggerReason)}</td><td style="font-size:11.5px;">${esc(w.groupedErrText)}</td><td class="text-err">${w.totalCount} lần (${w.totalMinus}đ)</td></tr>`).join('') || '<tr><td colspan="8" class="text-center text-ok">Không có học sinh nào chạm ngưỡng cảnh báo.</td></tr>') + `</tbody></table>`;
  });
}
function toggleAllGvcnChecks(ck) { document.querySelectorAll('.gv-cb').forEach(c => c.checked = !!ck); }
function exportSelectedGvcnNotices() {
  const ids = Array.from(document.querySelectorAll('.gv-cb:checked')).map(c => c.value);
  if (!ids.length) { showToast('Vui lòng chọn ít nhất 1 học sinh.', 'warn'); return; }
  exportDocA4('GVCN_WARN', {
    periodType: document.getElementById('gvPeriod').value, week: document.getElementById('gvWeek').value,
    date: isoToVN(document.getElementById('gvDate').value), month: document.getElementById('gvMonth').value,
    fromWeek: document.getElementById('gvFromW').value, toWeek: document.getElementById('gvToW').value,
    className: document.getElementById('gvClass').value, selectedStudentIds: ids
  });
}
function loadAttendanceSummaryV32() {
  runServer('getStudentAttendanceSummaryV32', [{
    periodType: document.getElementById('asPeriod').value, week: document.getElementById('asWeek').value,
    fromWeek: document.getElementById('asFromW').value, toWeek: document.getElementById('asToW').value, className: document.getElementById('asClass').value
  }], 'Đang tổng hợp chuyên cần...', res => {
    if (!res || !res.success) return;
    document.getElementById('asTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>STT</th><th>Lớp</th><th>Mã HS</th><th>Họ và tên</th><th>Vắng CP</th><th>Vắng KP</th><th>Bỏ tiết</th><th>Miễn trừ</th><th>Tổng</th></tr></thead><tbody>` +
      ((res.rows || []).map((s, i) => `<tr><td>${i + 1}</td><td><b>${esc(s.lop)}</b></td><td>${esc(s.maHS)}</td><td><b>${esc(s.hoTen)}</b></td><td class="${s.cp > 0 ? 'text-royal' : 'text-muted'}">${s.cp}</td><td class="${s.kp > 0 ? 'text-err' : 'text-muted'}">${s.kp}</td><td class="${s.tronTiet > 0 ? 'text-err' : 'text-muted'}">${s.tronTiet}</td><td>${s.exempt}</td><td><b>${s.total}</b></td></tr>`).join('') || '<tr><td colspan="9" class="text-center text-muted">Chưa có dữ liệu chuyên cần.</td></tr>') + `</tbody></table>`;
  });
}
function loadVnEduSyncPreview() {
  runServer('exportVnEduSyncDataV29', [{
    periodType: document.getElementById('vnPeriod').value, week: document.getElementById('vnWeek').value,
    date: isoToVN(document.getElementById('vnDate').value), month: document.getElementById('vnMonth').value,
    fromWeek: document.getElementById('vnFromW').value, toWeek: document.getElementById('vnToW').value, className: document.getElementById('vnClass').value
  }], 'Đang tổng hợp dữ liệu VnEdu...', res => {
    if (!res || !res.success) return;
    APP.vnEduData = res;
    const bar = document.getElementById('vnSummaryBar'); bar.classList.remove('hidden');
    bar.innerHTML = `Kỳ <b>${esc(res.periodLabel)}</b>: Đủ <b>${res.classCount} sheet lớp</b> nguyên sĩ số (${res.activeClassCount || 0} lớp có lỗi / <b>${res.studentCount} HS</b>) — mã 1007 chuẩn không gắn -1.`;
    document.getElementById('vnTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>STT</th><th>Lớp</th><th>Mã HS</th><th>Họ tên</th><th>Ngày sinh</th><th>Mã VnEdu</th></tr></thead><tbody>` +
      ((res.rows || []).slice(0, 300).map(r => `<tr><td>${r.stt}</td><td><b>${esc(r.lop)}</b></td><td>${esc(r.maHS)}</td><td><b>${esc(r.hoTen)}</b></td><td>${esc(r.ngaySinh)}</td><td><code>${esc(r.vneduCodeStr)}</code></td></tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted">Không có phát sinh lỗi trong kỳ.</td></tr>') + `</tbody></table>`;
  });
}
function downloadVnEduFile(which) {
  if (!APP.vnEduData) { showToast('Vui lòng bấm Nạp dữ liệu trước.', 'warn'); return; }
  const xml = which === 'RULES' ? APP.vnEduData.rulesCatalogXml : APP.vnEduData.workbookXml;
  const fName = which === 'RULES' ? 'Danh_Muc_Ne_Nep_VnEdu_V39.xls' : (`Import_VnEdu_${String(APP.vnEduData.periodLabel || 'Tuan').replace(/\W+/g, '_')}.xls`);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + xml], { type: 'application/vnd.ms-excel;charset=utf-8' })); a.download = fName; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

// ============================================================================
// 5. PHÂN HỆ 5: PHẢN HỒI CẤU TRÚC 8 TÌNH HUỐNG & ĐỀ NGHỊ CỘNG ĐIỂM
// ============================================================================
let v39FbSelectedStu = null;
function switchHub5Tab(panelId, btn) {
  document.querySelectorAll('#viewHub5 .tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  ['h5Send', 'h5Bonus', 'h5List'].forEach(id => document.getElementById(id).classList.toggle('hidden', id !== panelId));
  if (panelId === 'h5List') loadAppealRequestsList();
  else if (panelId === 'h5Bonus') {
    const rSel = document.getElementById('h5bRule');
    if (rSel) rSel.innerHTML = (APP.rules || []).filter(r => Number(r.diem) > 0).map(r => `<option value="${esc(r.ma)}">[${esc(r.ma)}] ${esc(r.ten)} (+${r.diem}đ)</option>`).join('');
    loadH5BonusStudents();
  }
}
function initHub5ByRole() {
  const isStu = APP.user && APP.user.role === 'HOC_SINH';
  document.getElementById('apStudentArea').classList.toggle('hidden', !isStu);
  document.getElementById('apClassArea').classList.toggle('hidden', isStu);
  renderV38FbRules();
  if (!isStu) loadAppealCandidates();
}
function loadAppealCandidates() {
  const isStu = APP.user && APP.user.role === 'HOC_SINH';
  const rawDate = isStu ? document.getElementById('apStuDate').value : document.getElementById('apDate').value;
  const payload = {
    userRole: APP.user.role, userScope: APP.user.scope,
    week: isStu ? document.getElementById('apStuWeek').value : document.getElementById('apWeek').value,
    date: rawDate ? isoToVN(rawDate) : '', filterType: isStu ? 'ALL' : document.getElementById('apFilterType').value,
    maHS: isStu ? document.getElementById('apStuId').value.trim() : '', className: isStu ? '' : document.getElementById('apClass').value
  };
  if (isStu && !payload.maHS) { showToast('Vui lòng nhập Mã học sinh để tra cứu.', 'warn'); return; }
  runServer('getAppealCandidatesV29', [payload], 'Đang tải danh sách điểm...', res => {
    if (!res || !res.success) { showToast((res && res.message) || 'Không tìm thấy.', 'err'); return; }
    APP.appealCandidates = res.items || []; APP.appealStudentInfo = res.student || null;
    const ban = document.getElementById('apStuInfoBanner');
    if (res.student) { ban.classList.remove('hidden'); ban.innerHTML = `<b>${esc(res.student.hoTen)}</b> • Lớp <b>${esc(res.student.lop)}</b> • GVCN: ${esc(res.student.gvcn)} • <b>${APP.appealCandidates.length}</b> bản ghi.`; }
    else ban.classList.add('hidden');
    renderAppealCandidatesTable();
  });
}
function renderAppealCandidatesTable() {
  const q = normVN((document.getElementById('apQuickSearch') || {}).value || '');
  const items = (APP.appealCandidates || []).map((it, idx) => Object.assign({ _origIdx: idx }, it))
    .filter(it => !q || normVN(it.hoTen + ' ' + it.maHS + ' ' + it.maLoi + ' ' + it.detail).indexOf(q) >= 0);
  document.getElementById('apCandidatesWrap').innerHTML = `<table class="tbl"><thead><tr><th style="width:36px;">Chọn</th><th>Ngày/Giờ</th><th>Học sinh</th><th>Nội dung</th><th>Điểm</th><th>Người ghi</th></tr></thead><tbody>` +
    (items.map(it => `<tr><td><input type="checkbox" class="ap-cb" data-idx="${it._origIdx}" onchange="updateV38FbDelta()" style="width:18px;height:18px;accent-color:var(--primary);"></td><td>${esc(it.dateVN)}<div class="text-muted">${esc(it.timeStr)}</div></td><td><b>${esc(it.hoTen)}</b><div class="text-muted">${esc(it.maHS)}</div></td><td><span class="pill pill-cyan">${esc(it.maLoi)}</span> ${esc(it.detail)}</td><td class="${it.diem < 0 ? 'text-err' : 'text-ok'}">${it.diem > 0 ? '+' : ''}${it.diem}đ</td><td style="font-size:12px;">${esc(it.nguoiGhi)}</td></tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted">Không có dòng điểm nào phù hợp.</td></tr>') + `</tbody></table>`;
}
function onV38FbTypeChange() {
  const t = document.getElementById('v38FbType').value;
  document.getElementById('v38FbRuleWrap').classList.toggle('hidden', t !== 'SWITCH_RULE');
  document.getElementById('v38FbStuWrap').classList.toggle('hidden', t !== 'TRANSFER_STUDENT' && t !== 'CHANGE_TARGET_TYPE');
  document.getElementById('v38FbDateWrap').classList.toggle('hidden', t !== 'CHANGE_DATE' && t !== 'FIX_LESSON');
  document.getElementById('v38FbLessonWrap').classList.toggle('hidden', t !== 'FIX_LESSON');
  document.getElementById('v38FbLaborWrap').classList.toggle('hidden', t !== 'LABOR_FEEDBACK');
  updateV38FbDelta();
}
function renderV38FbRules() {
  const sel = document.getElementById('v38FbRuleSel'); if (!sel) return;
  const q = (document.getElementById('v38FbRuleSearch') || {}).value || '';
  const list = q.trim() ? searchRulesSmartV39(q, 45).items : (APP.rules || []).map(r => ({ code: r.ma, detail: r.ten, diem: r.diem }));
  const seen = new Set();
  sel.innerHTML = list.filter(r => { if (seen.has(r.code)) return false; seen.add(r.code); return true; })
    .map(r => `<option value="${esc(r.code)}" data-pts="${r.diem}">[${esc(r.code)}] ${esc(r.detail)} (${r.diem > 0 ? '+' : ''}${r.diem}đ)</option>`).join('');
  updateV38FbDelta();
}
function updateV38FbDelta() {
  const box = document.getElementById('v38FbDeltaBox'); if (!box) return;
  const cb = document.querySelector('.ap-cb:checked'), orig = cb ? APP.appealCandidates[Number(cb.getAttribute('data-idx'))] : null;
  if (document.getElementById('v38FbType').value === 'SWITCH_RULE') {
    const sel = document.getElementById('v38FbRuleSel'), opt = sel && sel.options[sel.selectedIndex];
    const newPts = opt ? Number(opt.getAttribute('data-pts')) : 0;
    if (orig && opt) {
      const diff = newPts - (Number(orig.diem) || 0);
      box.innerHTML = `Cũ: <b>[${esc(orig.maLoi)}] ${orig.diem}đ</b> → Mới: <b>[${esc(opt.value)}] ${newPts}đ</b> (<span class="${diff >= 0 ? 'text-ok' : 'text-err'}">${diff >= 0 ? '+' : ''}${diff}đ</span>)`;
    } else box.textContent = 'Tích chọn 1 dòng ở bảng trên để xem chênh lệch điểm.';
  } else box.textContent = orig ? `Đang chọn: ${orig.hoTen} — [${orig.maLoi}] (${orig.diem}đ)` : 'Nhập đủ thông tin rồi bấm Gửi đề nghị Đối soát.';
}
function renderV38FbStuList() {
  const q = (document.getElementById('v38FbStuSearch') || {}).value || '', box = document.getElementById('v38FbStuList');
  if (!q.trim()) { box.classList.add('hidden'); return; }
  const hits = searchStudentsSmartV39(q, 15).items;
  box.classList.remove('hidden');
  box.innerHTML = hits.map(s => `<div class="stu-item" onclick="pickV38FbStu('${esc(s.lop)}','${esc(s.maHS)}','${esc(s.hoTen).replace(/'/g, "\\'")}')"><b>${esc(s.hoTen)}</b> <span class="pill pill-cyan">${esc(s.lop)}</span></div>`).join('') || '<div class="text-muted text-center">Không thấy HS.</div>';
}
function pickV38FbStu(lop, maHS, hoTen) {
  v39FbSelectedStu = { lop, maHS, hoTen };
  document.getElementById('v38FbStuSearch').value = `${hoTen} (${lop})`;
  document.getElementById('v38FbStuList').classList.add('hidden');
}
function submitAppealForm() {
  const checked = Array.from(document.querySelectorAll('.ap-cb:checked')).map(cb => APP.appealCandidates[Number(cb.getAttribute('data-idx'))]).filter(Boolean);
  const reason = document.getElementById('apReason').value.trim();
  if (!reason) { showToast('Vui lòng nhập lý do đề nghị đối soát.', 'warn'); return; }
  const act = document.getElementById('v38FbType').value || 'SWITCH_RULE', isStu = APP.user && APP.user.role === 'HOC_SINH', orig = checked[0] || null;
  const cls = (orig && orig.lop) || (APP.appealStudentInfo && APP.appealStudentInfo.lop) || document.getElementById('apClass').value;
  const wk = isStu ? document.getElementById('apStuWeek').value : document.getElementById('apWeek').value;
  const newCode = act === 'SWITCH_RULE' ? (document.getElementById('v38FbRuleSel') || {}).value : '';
  const newRuleObj = newCode ? (APP.rules || []).find(r => String(r.ma) === newCode) : null;
  const proposedSummary = act === 'SWITCH_RULE' && newRuleObj ? `[${newRuleObj.ma}] ${newRuleObj.ten} (${newRuleObj.diem}đ)`
    : (act === 'TRANSFER_STUDENT' && v39FbSelectedStu ? `Chuyển sang ${v39FbSelectedStu.hoTen} (${v39FbSelectedStu.lop})`
    : (act === 'CHANGE_DATE' ? `Đổi sang ngày ${isoToVN(document.getElementById('v38FbNewDate').value)}` : ''));

  runServer('submitStructuredAppealV38', [{
    actionType: act, userName: APP.user.name, userRole: APP.user.role,
    senderLabel: isStu && APP.appealStudentInfo ? `HS ${APP.appealStudentInfo.hoTen} (${APP.appealStudentInfo.lop})` : APP.user.name,
    className: cls, week: wk, recordDate: (orig && orig.dateVN) || isoToVN(getTodayIso()),
    targetSummary: checked.length ? checked.map(c => `${c.hoTen}: [${c.maLoi}] ${c.detail} (${c.diem}đ)`).join(' | ') : `Chi đoàn ${cls}`,
    proposedSummary, targetRowIdx: orig ? orig.rowIdx : 0, targetRowIds: checked.map(c => c.rowIdx).filter(n => n >= 5),
    origFingerprint: orig ? { dateVN: orig.dateVN, lop: orig.lop, hoTen: orig.hoTen, maHS: orig.maHS, maLoi: orig.maLoi, diem: orig.diem } : null,
    newRuleCode: newCode, newRuleDetail: newRuleObj ? newRuleObj.ten : '', newRulePts: newRuleObj ? newRuleObj.diem : null,
    newStudent: v39FbSelectedStu, penalizeImpersonator2016: !!document.getElementById('v38FbPen2016').checked,
    newDate: document.getElementById('v38FbNewDate').value || '',
    lessonFix: act === 'FIX_LESSON' ? { className: cls, week: wk, date: isoToVN(document.getElementById('v38FbNewDate').value || getTodayIso()), tot: Number(document.getElementById('v38FbLTot').value) || 0, kha: Number(document.getElementById('v38FbLKha').value) || 0, tb: Number(document.getElementById('v38FbLTb').value) || 0, yeu: Number(document.getElementById('v38FbLYeu').value) || 0, kem: 0 } : null,
    laborStatus: document.getElementById('v38FbLaborSt').value || 'MIEN_TRU', reason, note: document.getElementById('apNote').value.trim()
  }], 'Đang gửi phiếu phản hồi...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) { document.getElementById('apReason').value = ''; document.getElementById('apNote').value = ''; }
  });
}
function loadAppealRequestsList() {
  runServer('getAppealRequestsV29', [{ userRole: APP.user.role, userScope: APP.user.scope }], 'Đang tải danh sách Đối soát...', res => {
    if (!res || !res.success) return;
    APP.appealsList = res.list || [];
    const isAdmin = APP.user && APP.user.role === 'ADMIN';
    document.getElementById('apListWrap').innerHTML = `<table class="tbl"><thead><tr><th>Mã / Thời gian</th><th>Lớp &amp; Người gửi</th><th>Nội dung &amp; Đề xuất</th><th>Lý do</th><th>Trạng thái</th>${isAdmin ? '<th>Admin xử lý</th>' : ''}</tr></thead><tbody>` +
      (APP.appealsList.map(a => {
        const done = a.status.indexOf('Đã') === 0, pCls = a.status.indexOf('duyệt') >= 0 ? 'pill-green' : (done ? 'pill-blue' : 'pill-amber');
        const actHtml = isAdmin && !done
          ? (a.structured
            ? `<div class="flex-wrap"><button type="button" class="btn btn-ok btn-sm" onclick="resolveV38Appeal(${a.rowIdx},'APPROVED')">Duyệt &amp; Tự áp dụng</button><button type="button" class="btn btn-ghost btn-sm" onclick="resolveV38Appeal(${a.rowIdx},'REJECTED')">Giữ nguyên</button></div>`
            : `<div class="flex-wrap"><button type="button" class="btn btn-ok btn-sm" onclick="resolveAppealAdmin(${a.rowIdx},'APPROVED',true)">Duyệt &amp; Gỡ gốc</button><button type="button" class="btn btn-ghost btn-sm" onclick="resolveAppealAdmin(${a.rowIdx},'REJECTED',false)">Giữ nguyên</button></div>`)
          : '<span class="text-muted">Đã xử lý</span>';
        return `<tr><td><b>${esc(a.maKN)}</b><div class="text-muted">${esc(a.time)}</div></td><td><b>${esc(a.lop)}</b> (${esc(a.week)})<div class="text-muted">${esc(a.sender)}</div></td><td style="font-size:12px;"><span class="pill pill-blue" style="font-size:10.5px;">${esc(a.category)}</span><div class="mt-1">${esc(a.targetSummary)}</div></td><td style="font-size:12px;">${esc(a.reason)}</td><td><span class="pill ${pCls}">${esc(a.status)}</span></td>${isAdmin ? `<td>${actHtml}</td>` : ''}</tr>`;
      }).join('') || '<tr><td colspan="6" class="text-center text-muted">Chưa có phiếu phản hồi.</td></tr>') + `</tbody></table>`;
  });
}
function resolveV38Appeal(rowIdx, decision) {
  openActionReasonModal({
    title: decision === 'APPROVED' ? 'Duyệt & Tự động áp dụng điều chỉnh' : 'Từ chối — Giữ nguyên dữ liệu gốc',
    message: 'Hệ thống sẽ tự cập nhật sổ cái qua dấu vân tay và lưu snapshot hoàn tác.', label: 'Ghi chú phản hồi (tùy chọn)', btnText: 'Xác nhận',
    onConfirm: note => {
      runServer('resolveStructuredAppealByAdminV38', [{ userRole: APP.user.role, adminName: APP.user.name, rowIdx, decision, adminNote: note || '' }], 'Đang áp dụng điều chỉnh...', res => {
        showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
        if (res && res.success) loadAppealRequestsList();
      });
    }
  });
}
function resolveAppealAdmin(rowIdx, decision, removeOrigin) {
  openActionReasonModal({
    title: decision === 'APPROVED' ? 'Duyệt đối soát & Gỡ dòng gốc' : 'Phản hồi giữ nguyên',
    message: 'Nhập ghi chú phản hồi (tùy chọn).', label: 'Ghi chú của Admin', btnText: 'Xác nhận',
    onConfirm: note => {
      runServer('resolveAppealByAdminV29', [{ userRole: APP.user.role, adminName: APP.user.name, rowIdx, decision, removeOriginRows: !!removeOrigin, adminNote: note || '' }], 'Đang xử lý...', res => {
        showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
        if (res && res.success) loadAppealRequestsList();
      });
    }
  });
}
function loadH5BonusStudents() {
  const cls = (document.getElementById('h5bClass') || {}).value, box = document.getElementById('h5bStuBox');
  if (!cls || !box) return;
  fetchStudentsCached(cls, list => {
    box.innerHTML = list.map(s => `<label class="stu-item"><input type="checkbox" class="h5b-cb" value="${esc(s.maHS)}" data-name="${esc(s.hoTen)}"><span>${s.stt}. ${esc(s.hoTen)}</span></label>`).join('');
  });
}
function submitHub5BonusProposal() {
  const cls = document.getElementById('h5bClass').value, reason = document.getElementById('h5bReason').value.trim();
  if (!reason) { showToast('Vui lòng nhập thành tích cụ thể / minh chứng.', 'warn'); return; }
  const students = Array.from(document.querySelectorAll('#h5bStuBox .h5b-cb:checked')).map(cb => ({ maHS: cb.value, hoTen: cb.getAttribute('data-name') }));
  runServer('submitFeedbackOrBonusV35', [{
    kind: 'BONUS_PROPOSAL', userName: APP.user.name, userRole: APP.user.role, className: cls,
    date: isoToVN(document.getElementById('h5bDate').value), ruleCode: document.getElementById('h5bRule').value, students, reason
  }], 'Đang gửi đề nghị cộng điểm...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) { document.getElementById('h5bReason').value = ''; document.querySelectorAll('#h5bStuBox .h5b-cb').forEach(c => c.checked = false); }
  });
}

// ============================================================================
// 6. PHÂN HỆ 6: QUẢN TRỊ ĐỘNG, DUYỆT KHẨN CHỐNG BẤM ĐÚP, KHUNG ĐIỂM & NĂM HỌC
// ============================================================================
let urgentBusy = false;
function openAdminUrgentModal() {
  const body = document.getElementById('adminUrgentBody'), list = APP.pendingOverwrites || [];
  body.innerHTML = !list.length ? '<div class="info-box text-center">Hiện không có đề nghị nào đang chờ phê duyệt.</div>'
    : list.map(it => `<div class="card" style="margin-bottom:10px;border-color:var(--warn);background:var(--card-alt);">
        <div class="flex-between"><b>[${esc(it.maYC)}] ${esc(it.module)} — Lớp ${esc(it.lop)} (${esc(it.week)})</b><span class="pill pill-amber">${esc(it.time)}</span></div>
        <div style="font-size:12.5px;margin-top:6px;">
          <div>Người đề nghị: <b>${esc(it.actorName)}</b> • Đối tượng: <b>${esc(it.target)}</b></div>
          <div class="text-err">Hiện trạng: ${esc(it.oldSummary)}</div>
          <div class="text-ok">Đề xuất mới: ${esc(it.newSummary)}</div>
          <div class="text-muted">Lý do: ${esc(it.reason)}</div>
        </div>
        <div class="mt-2"><input type="text" id="urgNote_${it.rowIdx}" class="inp" style="min-height:36px;padding:6px 10px;font-size:12.5px;" placeholder="Ghi chú phản hồi (nếu từ chối)..."></div>
        <div class="flex-wrap mt-2"><button type="button" class="btn btn-ok btn-sm" onclick="resolveUrgentItem(${it.rowIdx},'APPROVE')">Chấp thuận</button><button type="button" class="btn btn-err btn-sm" onclick="resolveUrgentItem(${it.rowIdx},'REJECT')">Từ chối</button></div>
      </div>`).join('');
  openModal('modalAdminUrgent');
}
function resolveUrgentItem(rowIdx, decision) {
  if (urgentBusy) { showToast('Đang duyệt phiếu trước, vui lòng chờ 1 giây...', 'warn'); return; }
  urgentBusy = true;
  document.querySelectorAll('#adminUrgentBody button').forEach(b => { b.disabled = true; });
  const note = (document.getElementById('urgNote_' + rowIdx) || {}).value || '';
  runServer('resolveOverwriteRequestByAdminV29', [{ userRole: APP.user.role, adminName: APP.user.name, rowIdx, decision, note: note.trim() }], 'Đang duyệt phiếu...', res => {
    urgentBusy = false;
    showToast((res && res.message) || 'Đã xử lý.', (res && res.success) ? 'ok' : 'err');
    if (res && res.pendingOverwrites) { APP.pendingOverwrites = res.pendingOverwrites; updateUrgentTopBadge(); openAdminUrgentModal(); }
    else document.querySelectorAll('#adminUrgentBody button').forEach(b => { b.disabled = false; });
  }, () => { urgentBusy = false; document.querySelectorAll('#adminUrgentBody button').forEach(b => { b.disabled = false; }); });
}

function initHub6Admin() {
  const isAdmin = APP.user && APP.user.role === 'ADMIN';
  document.querySelectorAll('#adminTabsBar .admin-only').forEach(el => el.classList.toggle('hidden', !isAdmin));
  switchAdminTab('tabPwd', document.querySelector('#adminTabsBar .tab-btn[data-admtab="tabPwd"]'));
}
function switchAdminTab(tabId, btn) {
  document.querySelectorAll('#adminTabsBar .tab-btn').forEach(b => b.classList.toggle('active', b === btn || b.getAttribute('data-admtab') === tabId));
  ['tabPwd', 'tabCfg', 'tabRules', 'tabW19', 'tabAudit', 'tabUsers', 'tabStudents', 'tabSchoolYear'].forEach(id => { const el = document.getElementById(id); if (el) el.classList.toggle('hidden', id !== tabId); });
  if (tabId === 'tabCfg') { loadDynamicConfigForm(); loadSaoDoSchedConfigIntoUI('adm'); }
  else if (tabId === 'tabRules') { populateRuleGroupDropdown(); renderAdminRulesTable(); }
  else if (tabId === 'tabW19') { loadManualW19Editor(); loadW19AttStudents(); }
  else if (tabId === 'tabAudit') loadAuditLogsTable();
  else if (tabId === 'tabUsers') loadAdminUsersTab();
  else if (tabId === 'tabStudents') loadAdminStudentsTab();
  else if (tabId === 'tabSchoolYear') loadAcademicYearsTab();
}
function checkPwdStrength() {
  const s = (document.getElementById('pwdNew') || {}).value || '';
  let sc = 0; if (s.length >= 6) sc++; if (s.length >= 8) sc++; if (/[A-Z]/.test(s) && /[a-z]/.test(s)) sc++; if (/\d/.test(s)) sc++; if (/[^A-Za-z0-9]/.test(s)) sc++;
  const colors = ['#E2E8F0', '#EF4444', '#F97316', '#F59E0B', '#10B981', '#059669'];
  const labels = ['Yêu cầu 6–8 ký tự.', 'Cấp 1/5 — Rất yếu', 'Cấp 2/5 — Yếu', 'Cấp 3/5 — Trung bình', 'Cấp 4/5 — Khá mạnh', 'Cấp 5/5 — Rất mạnh'];
  document.querySelectorAll('#pwdMeterTrack .pwd-meter-seg').forEach((seg, idx) => { seg.style.background = idx < sc ? colors[sc] : 'var(--soft-border)'; });
  const txt = document.getElementById('pwdStrengthBar'); if (txt) { txt.textContent = labels[sc]; txt.style.color = sc ? colors[sc] : 'var(--muted)'; }
}
function submitChangePassword() {
  const oldPin = document.getElementById('pwdOld').value.trim(), newPin = document.getElementById('pwdNew').value.trim(), cfm = document.getElementById('pwdConfirm').value.trim();
  if (!oldPin || newPin.length < 6 || newPin.length > 8 || newPin !== cfm) { showToast('Kiểm tra lại mật khẩu (6–8 ký tự và khớp nhau).', 'warn'); return; }
  runServer('changeUserPasswordV29', [{ userName: APP.user.name, oldPin, newPin }], 'Đang đổi mật khẩu...', res => {
    showToast((res && res.message) || 'Lỗi.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) { ['pwdOld', 'pwdNew', 'pwdConfirm'].forEach(id => { document.getElementById(id).value = ''; }); checkPwdStrength(); document.getElementById('pwdRemindBanner').classList.add('hidden'); }
  });
}
function loadDynamicConfigForm() {
  const c = APP.sysConfig || {}, setV = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; }, setC = (id, b) => { const el = document.getElementById(id); if (el) el.checked = !!b; };
  setV('cfgPa1From', c.APPLY_PA1_FROM_WEEK || 13); setV('cfgPa1Mode', c.PA1_MODE || 'FIXED_TARGET'); setV('cfgPa1Target', c.PA1_TARGET_LESSONS || 29); setV('cfgBonus100', c.BONUS_100_GOOD_LESSONS || 10);
  setV('cfgG10', c.GRADE_10_LESSONS || 28); setV('cfgG11', c.GRADE_11_LESSONS || 29); setV('cfgG12', c.GRADE_12_LESSONS || 29); setV('cfgWeekCustom', c.WEEK_CUSTOM_LESSONS || '');
  setV('cfgLateCutoff', c.LATE_APPROVAL_CUTOFF || '06:45'); setV('cfgPeriodMethod', c.PERIOD_RANKING_METHOD || 'AVG'); setV('cfgW19Min', c.W1_9_TARGET_MIN || 305); setV('cfgW19Max', c.W1_9_TARGET_MAX || 455);
  setC('cfgStackSame', c.ALLOW_STACKING_SAME_RULE !== false); setC('cfgBcsEditOwn', c.ALLOW_BCS_EDIT_OWN_CLASS !== false); setC('cfgShowPhone', !!c.SHOW_PUBLIC_PHONE); setC('cfgPa1Realtime', c.PA1_AUTO_REALTIME !== false);
  setV('cfgTopExc', c.RANK_EXCELLENT_TOP || 5); setV('cfgMinExc', c.RANK_EXCELLENT_MIN || 380); setV('cfgMinGood', c.RANK_GOOD_MIN || 300);
  setV('cfgSchoolYear', c.SCHOOL_YEAR || '2026 - 2027'); setV('cfgBghTitle', c.BGH_SIGNER_TITLE || 'HIỆU TRƯỞNG'); setV('cfgBghName', c.BGH_SIGNER_NAME || ''); setV('cfgSignerName', c.SIGNER_NAME || 'PHAN THỤY KIM NGÂN');
}
function saveDynamicConfigForm() {
  const g = id => (document.getElementById(id) || {}).value, chk = id => !!((document.getElementById(id) || {}).checked);
  const config = {
    APPLY_PA1_FROM_WEEK: Number(g('cfgPa1From')) || 13, PA1_MODE: g('cfgPa1Mode') || 'FIXED_TARGET', PA1_TARGET_LESSONS: Number(g('cfgPa1Target')) || 29, BONUS_100_GOOD_LESSONS: Number(g('cfgBonus100')) || 10,
    GRADE_10_LESSONS: Number(g('cfgG10')) || 28, GRADE_11_LESSONS: Number(g('cfgG11')) || 29, GRADE_12_LESSONS: Number(g('cfgG12')) || 29, WEEK_CUSTOM_LESSONS: String(g('cfgWeekCustom') || '').trim(),
    LATE_APPROVAL_CUTOFF: g('cfgLateCutoff') || '06:45', PERIOD_RANKING_METHOD: g('cfgPeriodMethod') || 'AVG', W1_9_TARGET_MIN: Number(g('cfgW19Min')) || 305, W1_9_TARGET_MAX: Number(g('cfgW19Max')) || 455,
    ALLOW_STACKING_SAME_RULE: chk('cfgStackSame'), ALLOW_BCS_EDIT_OWN_CLASS: chk('cfgBcsEditOwn'), SHOW_PUBLIC_PHONE: chk('cfgShowPhone'), PA1_AUTO_REALTIME: chk('cfgPa1Realtime'),
    RANK_EXCELLENT_TOP: Number(g('cfgTopExc')) || 5, RANK_EXCELLENT_MIN: Number(g('cfgMinExc')) || 380, RANK_GOOD_MIN: Number(g('cfgMinGood')) || 300,
    SCHOOL_YEAR: String(g('cfgSchoolYear') || '2026 - 2027').trim(), BGH_SIGNER_TITLE: String(g('cfgBghTitle') || 'HIỆU TRƯỞNG').trim(), BGH_SIGNER_NAME: String(g('cfgBghName') || '').trim(), SIGNER_NAME: String(g('cfgSignerName') || '').trim()
  };
  runServer('saveDynamicConfigV30', [{ userRole: APP.user.role, userName: APP.user.name, config }], 'Đang lưu Cấu hình...', res => { showToast((res && res.message) || 'Lỗi.', (res && res.success) ? 'ok' : 'err'); if (res && res.config) APP.sysConfig = res.config; });
}
function triggerReapplyClassificationFromW10V31() {
  openFinalConfirm('Áp dụng lại Xếp loại', '<div class="info-box">Cập nhật lại tiêu chí xếp loại từ Tuần 10 và đồng bộ BXH?</div>', () => {
    runServer('reapplyClassificationFromWeek10V31', [{ userRole: APP.user.role, adminName: APP.user.name, topCount: Number(document.getElementById('cfgTopExc').value) || 5, excellentMin: Number(document.getElementById('cfgMinExc').value) || 380, goodMin: Number(document.getElementById('cfgMinGood').value) || 300, periodMethod: document.getElementById('cfgPeriodMethod').value || 'AVG', bghTitle: document.getElementById('cfgBghTitle').value, bghName: document.getElementById('cfgBghName').value }], 'Đang áp dụng...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.sysConfig) APP.sysConfig = res.sysConfig; });
  });
}
function triggerInstallReverseSyncV31() { runServer('installWeeklyReverseSyncTriggerV31', [{ userRole: APP.user.role }], 'Đang bật đồng bộ ngược...', res => showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err')); }
function triggerManualReverseSyncV31() { const wk = document.getElementById('cfgRevSyncWeek').value || APP.currentWeek; runServer('reverseSyncWeeklySheetToMasterV31', [{ userRole: APP.user.role, adminName: APP.user.name, week: wk }], 'Đang đồng bộ ' + wk + '...', res => showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err')); }

function populateRuleGroupDropdown() {
  const sel = document.getElementById('rlGroupSel'); if (!sel) return;
  sel.innerHTML = Array.from(new Set((APP.rules || []).map(r => r.nhom).filter(Boolean))).map(g => `<option value="${esc(g)}">${esc(g)}</option>`).join('') + '<option value="__CUSTOM__">+ Nhập nhóm mới...</option>';
}
function onRuleGroupSelectChange() { document.getElementById('rlGroupCustom').classList.toggle('hidden', document.getElementById('rlGroupSel').value !== '__CUSTOM__'); }
function addChipToRuleEditorV31() { const inp = document.getElementById('rlChipInput'), v = inp.value.trim(); if (!v) return; if (APP.ruleEditorChips.indexOf(v) === -1) APP.ruleEditorChips.push(v); inp.value = ''; renderRuleEditorChipsV31(); }
function removeChipFromRuleEditorV31(i) { APP.ruleEditorChips.splice(i, 1); renderRuleEditorChipsV31(); }
function renderRuleEditorChipsV31() { document.getElementById('rlChipsContainer').innerHTML = APP.ruleEditorChips.map((c, i) => `<span class="chip active" onclick="removeChipFromRuleEditorV31(${i})">${esc(c)} ✕</span>`).join(''); }
function editRuleInEditorV31(ma) {
  const r = (APP.rules || []).find(x => String(x.ma) === String(ma)); if (!r) return;
  populateRuleGroupDropdown(); document.getElementById('rlOldMa').value = r.ma; document.getElementById('rlMa').value = r.ma;
  const sel = document.getElementById('rlGroupSel');
  if (Array.from(sel.options).some(o => o.value === r.nhom)) { sel.value = r.nhom; document.getElementById('rlGroupCustom').classList.add('hidden'); }
  else { sel.value = '__CUSTOM__'; document.getElementById('rlGroupCustom').value = r.nhom || ''; document.getElementById('rlGroupCustom').classList.remove('hidden'); }
  document.getElementById('rlPoints').value = r.diem; document.getElementById('rlKyHieu').value = r.kyHieu || ''; document.getElementById('rlTen').value = r.ten || '';
  document.getElementById('rlMode').value = r.mode || '3_CAP_NHAT_DOT_XUAT'; document.getElementById('rlRepeatMode').value = r.repeatMode || 'UNLIMITED';
  document.getElementById('rlRepeatMins').value = r.repeatMinutes || 0; document.getElementById('rlPriority').value = r.priority || 50;
  APP.ruleEditorChips = Array.isArray(r.goiY) ? r.goiY.slice() : []; renderRuleEditorChipsV31();
}
function resetRuleEditorV31() { ['rlOldMa', 'rlMa', 'rlPoints', 'rlKyHieu', 'rlTen', 'rlGroupCustom', 'rlChipInput'].forEach(id => { document.getElementById(id).value = ''; }); APP.ruleEditorChips = []; renderRuleEditorChipsV31(); }
function saveRuleEditorV31() {
  const gSel = document.getElementById('rlGroupSel').value, nhom = gSel === '__CUSTOM__' ? document.getElementById('rlGroupCustom').value.trim() : gSel;
  const payload = { userRole: APP.user.role, userName: APP.user.name, oldMa: document.getElementById('rlOldMa').value.trim(), ma: document.getElementById('rlMa').value.trim(), nhom: nhom || 'Nhóm khác', ten: document.getElementById('rlTen').value.trim(), kyHieu: document.getElementById('rlKyHieu').value.trim(), newPoints: Number(document.getElementById('rlPoints').value), mode: document.getElementById('rlMode').value, repeatMode: document.getElementById('rlRepeatMode').value, repeatMinutes: Number(document.getElementById('rlRepeatMins').value) || 0, priority: Number(document.getElementById('rlPriority').value) || 50, goiY: APP.ruleEditorChips.slice() };
  if (!payload.ma || !payload.ten || isNaN(payload.newPoints)) { showToast('Vui lòng nhập Mã, Nội dung và Điểm.', 'warn'); return; }
  runServer('addOrUpdateRuleByAdminV29', [payload], 'Đang lưu Mục điểm...', res => {
    showToast((res && res.message) || 'Lỗi.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success && res.rules) { APP.rules = res.rules; resetRuleEditorV31(); renderAdminRulesTable(); buildLocalIndexes(null); }
  });
}
function deleteRuleConfirmV31(ma) {
  openFinalConfirm('Xóa mã [' + ma + ']', `<div class="warn-box">Ẩn mã <b>[${esc(ma)}]</b> khỏi danh mục chọn mới?</div>`, () => {
    runServer('deleteRuleByAdminV31', [{ userRole: APP.user.role, userName: APP.user.name, ma }], 'Đang xóa...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.rules) { APP.rules = res.rules; renderAdminRulesTable(); buildLocalIndexes(null); } });
  });
}
function renderAdminRulesTable() {
  document.getElementById('rulesAdminTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Mã</th><th>Nhóm &amp; Nội dung</th><th>Điểm</th><th>Thao tác</th></tr></thead><tbody>` +
    (APP.rules || []).map(r => `<tr><td><b>${esc(r.ma)}</b></td><td><b>${esc(r.ten)}</b><div class="text-muted" style="font-size:11.5px;">${esc(r.nhom || '')}</div></td><td class="${r.diem < 0 ? 'text-err' : (r.diem > 0 ? 'text-ok' : 'text-muted')}"><b>${r.diem > 0 ? '+' : ''}${r.diem}đ</b></td><td><div class="icon-act-group"><button type="button" class="icon-btn icon-btn-edit" onclick="editRuleInEditorV31('${esc(r.ma)}')">${ICON_EDIT_SVG}</button><button type="button" class="icon-btn icon-btn-del" onclick="deleteRuleConfirmV31('${esc(r.ma)}')">${ICON_DEL_SVG}</button></div></td></tr>`).join('') + `</tbody></table>`;
}
function triggerMigrateLegacyV33() { openFinalConfirm('Chuẩn hóa dữ liệu', '<div class="warn-box">Chuyển đổi mã lịch sử sang khung điểm hiện hành?</div>', () => { runServer('migrateLegacyV33DataSafeV32', [{ userRole: APP.user.role, userName: APP.user.name }], 'Đang chuẩn hóa...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.rules) { APP.rules = res.rules; renderAdminRulesTable(); } }); }); }
function triggerRecalcWeeksV30() {
  const fw = parseInt(String(document.getElementById('recalcFromW').value).replace(/\D/g, ''), 10) || 10, tw = parseInt(String(document.getElementById('recalcToW').value).replace(/\D/g, ''), 10) || APP.currentWeekNum;
  openFinalConfirm('Tính lại điểm', `<div class="info-box">Tính lại điểm từ Tuần ${fw} → Tuần ${tw}?</div>`, () => { runServer('recalculateAllWeeksScoringV30', [{ userRole: APP.user.role, userName: APP.user.name, fromWeek: fw, toWeek: tw, syncWeeklySheets: true }], 'Đang tính lại...', res => showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err')); });
}
function loadManualW19Editor() {
  const wk = document.getElementById('w19SelectWeek').value || 'Tuần 1';
  runServer('getManualWeek1To9ForEditor', [wk], 'Đang tải ' + wk + '...', res => {
    if (!res || !res.success) return;
    if (res.bounds) { document.getElementById('w19TargetMin').value = res.bounds.targetMin || 305; document.getElementById('w19TargetMax').value = res.bounds.targetMax || 455; }
    document.getElementById('w19TableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Lớp</th><th>GVCN</th><th>Điểm gốc</th><th>Quy đổi</th><th>Hạng</th><th>Ghi chú</th></tr></thead><tbody>` +
      (res.rows || []).map(r => `<tr data-lop="${esc(r.lop)}"><td><b>${esc(r.lop)}</b></td><td style="font-size:12px;">${esc(r.gvcn)}</td><td><input type="number" class="inp w19-raw" value="${r.rawScore || 0}" style="min-height:34px;padding:4px 8px;width:90px;"></td><td class="text-ok"><b>${r.convertedScore || 0}</b></td><td><b>${r.rank || '—'}</b></td><td><input type="text" class="inp w19-note" value="${esc(r.note || '')}" style="min-height:34px;padding:4px 8px;"></td></tr>`).join('') + `</tbody></table>`;
  });
}
function saveManualW19Editor() {
  const rows = Array.from(document.querySelectorAll('#w19TableWrap tbody tr')).map(tr => ({ lop: tr.getAttribute('data-lop'), rawScore: Number(tr.querySelector('.w19-raw').value) || 0, note: tr.querySelector('.w19-note').value.trim() }));
  runServer('saveManualWeek1To9Data', [{ userRole: APP.user.role, week: document.getElementById('w19SelectWeek').value, autoConvert: true, targetMin: Number(document.getElementById('w19TargetMin').value) || 305, targetMax: Number(document.getElementById('w19TargetMax').value) || 455, rows }], 'Đang lưu...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadManualW19Editor(); });
}
function triggerConvertAllW19() { runServer('convertWeeks1To9ToNewScaleV32', [{ userRole: APP.user.role, targetMin: Number(document.getElementById('w19TargetMin').value) || 305, targetMax: Number(document.getElementById('w19TargetMax').value) || 455 }], 'Đang quy đổi T1–9...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadManualW19Editor(); }); }
function loadW19AttStudents() { fetchStudentsCached(document.getElementById('w19AttClass').value, list => { document.getElementById('w19AttStudentBox').innerHTML = list.map(s => `<label class="stu-item"><input type="checkbox" class="w19-att-cb" value="${esc(s.maHS)}" data-name="${esc(s.hoTen)}"><span>${s.stt}. ${esc(s.hoTen)}</span></label>`).join(''); }); }
function submitW19AttendanceOnly() {
  const students = Array.from(document.querySelectorAll('#w19AttStudentBox .w19-att-cb:checked')).map(cb => ({ maHS: cb.value, hoTen: cb.getAttribute('data-name') }));
  if (!students.length) { showToast('Vui lòng chọn ít nhất 1 học sinh.', 'warn'); return; }
  runServer('saveWeek1To9AttendanceOnlyV32', [{ userRole: APP.user.role, userName: APP.user.name, week: document.getElementById('w19AttWeek').value, className: document.getElementById('w19AttClass').value, attCode: document.getElementById('w19AttCode').value, soBuoi: Number(document.getElementById('w19AttQty').value) || 1, students }], 'Đang lưu chuyên cần 0đ...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) document.querySelectorAll('#w19AttStudentBox .w19-att-cb').forEach(c => c.checked = false); });
}
function loadAuditLogsTable() {
  runServer('getUserActivityLogsForAdmin', [APP.user.role], 'Đang tải Nhật ký Kiểm toán...', res => {
    const list = (res && res.list) ? res.list : [];
    document.getElementById('auditTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Người thao tác</th><th>Hành động &amp; Đối tượng</th><th>Thay đổi</th><th>Hoàn tác</th></tr></thead><tbody>` +
      (list.map(l => `<tr><td><b>${esc(l.actor)}</b><div class="text-muted" style="font-size:11px;">${esc(l.time)}</div></td><td><span class="pill pill-cyan">${esc(l.action)}</span><div style="font-weight:700;">${esc(l.target)}</div><div class="text-muted" style="font-size:11px;">${esc(l.period)}</div></td><td style="font-size:12px;"><div class="text-err">Cũ: ${esc(l.oldData)}</div><div class="text-ok">Mới: ${esc(l.newData)}</div><div class="text-muted">Lý do: ${esc(l.reason)}</div></td><td>${l.hasSnapshot ? `<button type="button" class="btn btn-outline btn-sm" onclick="revertAuditLogItem(${l.rowIdx})">Hoàn tác</button>` : '—'}</td></tr>`).join('') || '<tr><td colspan="4" class="text-center text-muted">Chưa có nhật ký.</td></tr>') + `</tbody></table>`;
  });
}
function revertAuditLogItem(rowIdx) { openFinalConfirm('Hoàn tác', '<div class="warn-box">Khôi phục nguyên trạng dữ liệu gốc?</div>', () => { runServer('revertActivityLogByAdmin', [{ userRole: APP.user.role, adminName: APP.user.name, logRowIdx: rowIdx }], 'Đang hoàn tác...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadAuditLogsTable(); }); }); }
function runManualCleanAnomaliesUI_V352() {
  const incl = !!document.getElementById('chkCleanInclLocked').checked;
  openFinalConfirm('Quét dọn trùng & mâu thuẫn', '<div class="warn-box">Tự động quét và xóa các dòng trùng chuyên cần, trùng đi trễ và lỗi hiện diện mâu thuẫn ngày vắng?</div>', () => {
    runServer('runManualCleanAnomaliesV351', [{ userRole: APP.user.role, userName: APP.user.name, includeLocked: incl }], 'Đang quét dọn...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadAuditLogsTable(); });
  });
}
function loadAdminUsersTab() {
  runServer('getAdminUsersList', [APP.user.role], 'Đang tải Tài khoản PIN...', res => {
    APP.adminUsers = (res && res.list) ? res.list : [];
    document.getElementById('usersAdminTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Họ tên / Đơn vị</th><th>Vai trò</th><th>PIN</th><th>Phạm vi</th><th>Thao tác</th></tr></thead><tbody>` +
      APP.adminUsers.map(u => `<tr><td><b>${esc(u.name)}</b><div class="text-muted" style="font-size:11px;">${esc(u.note || '')}</div></td><td><span class="pill pill-blue">${esc(u.role)}</span></td><td><code>${esc(u.pin)}</code></td><td>${esc(u.scope)}</td><td><div class="icon-act-group"><button type="button" class="icon-btn icon-btn-edit" onclick="editAdminUserRow(${u.rowIdx})">${ICON_EDIT_SVG}</button><button type="button" class="icon-btn icon-btn-del" onclick="deleteAdminUserConfirm(${u.rowIdx},'${esc(u.name).replace(/'/g, "\\'")}')">${ICON_DEL_SVG}</button></div></td></tr>`).join('') + `</tbody></table>`;
  });
}
function editAdminUserRow(rowIdx) { const u = (APP.adminUsers || []).find(x => x.rowIdx === rowIdx); if (!u) return; document.getElementById('usrRowIdx').value = u.rowIdx; document.getElementById('usrName').value = u.name; document.getElementById('usrRole').value = u.role; document.getElementById('usrPin').value = u.pin; document.getElementById('usrScope').value = u.scope; document.getElementById('usrNote').value = u.note || ''; }
function resetAdminUserForm() { ['usrRowIdx', 'usrName', 'usrPin', 'usrNote'].forEach(id => { document.getElementById(id).value = ''; }); document.getElementById('usrScope').value = 'ALL'; }
function saveAdminUserForm() { runServer('saveAdminUser', [{ userRole: APP.user.role, rowIdx: Number(document.getElementById('usrRowIdx').value) || 0, name: document.getElementById('usrName').value.trim(), role: document.getElementById('usrRole').value, pin: document.getElementById('usrPin').value.trim(), scope: document.getElementById('usrScope').value.trim() || 'ALL', note: document.getElementById('usrNote').value.trim() }], 'Đang lưu...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) { resetAdminUserForm(); loadAdminUsersTab(); } }); }
function deleteAdminUserConfirm(rowIdx, name) { openFinalConfirm('Xóa tài khoản', `<div class="warn-box">Xóa tài khoản <b>${esc(name)}</b>?</div>`, () => { runServer('deleteAdminUser', [{ userRole: APP.user.role, rowIdx }], 'Đang xóa...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadAdminUsersTab(); }); }); }
function loadAdminStudentsTab() {
  const cls = document.getElementById('admStuClass').value;
  runServer('getStudentsByClass', [cls], 'Đang tải lớp ' + cls + '...', res => {
    const list = (res && res.students) ? res.students : []; APP.studentsCache[cls] = list;
    document.getElementById('admStuTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>STT</th><th>Mã VnEdu</th><th>Họ và tên</th><th>Ngày sinh</th><th>Thao tác</th></tr></thead><tbody>` +
      list.map(s => `<tr><td>${s.stt}</td><td>${esc(s.maHS)}</td><td><b>${esc(s.hoTen)}</b></td><td>${esc(s.ngaySinh || '')}</td><td><div class="icon-act-group"><button type="button" class="icon-btn icon-btn-edit" onclick="editAdminStudentRow(${s.rowIdx},'${esc(s.maHS)}','${esc(s.hoTen).replace(/'/g, "\\'")}','${esc(s.ngaySinh || '')}')">${ICON_EDIT_SVG}</button><button type="button" class="icon-btn icon-btn-del" onclick="deleteAdminStudentConfirm(${s.rowIdx},'${esc(s.hoTen).replace(/'/g, "\\'")}')">${ICON_DEL_SVG}</button></div></td></tr>`).join('') + `</tbody></table>`;
  });
}
function editAdminStudentRow(rowIdx, maHS, hoTen, dob) { document.getElementById('admStuRowIdx').value = rowIdx; document.getElementById('admStuCode').value = maHS; document.getElementById('admStuName').value = hoTen; document.getElementById('admStuDob').value = dob; }
function resetAdminStudentForm() { ['admStuRowIdx', 'admStuCode', 'admStuName', 'admStuDob'].forEach(id => { document.getElementById(id).value = ''; }); }
function saveAdminStudentForm() { const cls = document.getElementById('admStuClass').value; runServer('saveAdminStudent', [{ userRole: APP.user.role, className: cls, rowIdx: Number(document.getElementById('admStuRowIdx').value) || 0, maHS: document.getElementById('admStuCode').value.trim(), hoTen: document.getElementById('admStuName').value.trim(), ngaySinh: document.getElementById('admStuDob').value.trim() }], 'Đang lưu...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) { delete APP.studentsCache[cls]; resetAdminStudentForm(); loadAdminStudentsTab(); } }); }
function deleteAdminStudentConfirm(rowIdx, hoTen) { const cls = document.getElementById('admStuClass').value; openFinalConfirm('Xóa học sinh', `<div class="warn-box">Xóa em <b>${esc(hoTen)}</b> khỏi lớp <b>${esc(cls)}</b>?</div>`, () => { runServer('deleteAdminStudent', [{ userRole: APP.user.role, className: cls, rowIdx }], 'Đang xóa...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) { delete APP.studentsCache[cls]; loadAdminStudentsTab(); } }); }); }
function loadAcademicYearsTab() {
  runServer('getAcademicYearManagementV31', [APP.user.role], false, res => {
    const box = document.getElementById('syArchivesWrap'); if (!box || !res || !res.success) return;
    const list = res.archives || [];
    box.innerHTML = !list.length ? '' : '<div style="font-weight:700;font-size:12.5px;margin-bottom:4px;">Các năm học đã lưu trữ:</div>' + list.map(a => `<div class="info-box mb-1"><b>${esc(a.year)}</b> (${esc(a.archivedAt)}) • <a href="${esc(a.url)}" target="_blank" rel="noopener">Mở Drive</a></div>`).join('');
  });
}
function triggerStartNewSchoolYearV31() {
  const ny = document.getElementById('syNewYear').value.trim(), mode = document.getElementById('syRolloverMode').value;
  openFinalConfirm('Khởi tạo Năm học ' + ny, `<div class="warn-box">Sao lưu năm học hiện tại lên Drive và khởi tạo <b>${esc(ny)}</b>?</div>`, () => {
    runServer('archiveAndStartNewSchoolYearV31', [{ userRole: APP.user.role, adminName: APP.user.name, newSchoolYear: ny, studentRolloverMode: mode }], 'Đang sao lưu & khởi tạo...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadAcademicYearsTab(); });
  });
}
function triggerBulkImportStudentsV31() {
  const cls = document.getElementById('syImportClass').value, raw = document.getElementById('syImportText').value;
  if (!raw.trim()) { showToast('Vui lòng dán danh sách Excel trước.', 'warn'); return; }
  runServer('importStudentsBulkByAdminV31', [{ userRole: APP.user.role, className: cls, rawText: raw }], 'Đang nạp lớp ' + cls + '...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) { delete APP.studentsCache[cls]; document.getElementById('syImportText').value = ''; } });
}

// ============================================================================
// 7. PHÂN HỆ 7: ĐIỂM DANH SAO ĐỎ (06:40 / 06:45), LỊCH TRỰC, BCS & BTV QĐ 94
// ============================================================================
const SD_ATT = { portal: null, report: null, editTarget: null };
const SD_DAY_LABELS = [{ d: 2, t: 'Thứ 2' }, { d: 3, t: 'Thứ 3' }, { d: 4, t: 'Thứ 4' }, { d: 5, t: 'Thứ 5' }, { d: 6, t: 'Thứ 6' }, { d: 7, t: 'Thứ 7' }];

function buildDayChecksHtml(prefix, arr) {
  const set = new Set((arr || []).map(Number));
  return '<div class="sd-day-row">' + SD_DAY_LABELS.map(o => `<label class="sd-day-pill"><input type="checkbox" class="${prefix}-day-cb" value="${o.d}" ${set.has(o.d) ? 'checked' : ''}>${o.t}</label>`).join('') + '</div>';
}
function loadSaoDoSchedConfigIntoUI(prefix) {
  runServer('getSaoDoDutyScheduleConfigV352', [], false, res => {
    if (!res || !res.success) return;
    ['k10', 'k11', 'k12'].forEach(k => {
      const el = document.getElementById(prefix + 'SdDays' + k.toUpperCase());
      if (el) el.innerHTML = buildDayChecksHtml(prefix + '-' + k, res[k]);
    });
    const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    setV(prefix + 'SdOntime', res.ontimeCutoff || '06:40');
    setV(prefix + 'SdLateAfter', res.lateAfter || '06:45');
    setV(prefix + 'SdLateLim', res.monthLateLimit || 4);
    setV(prefix + 'SdNearLim', res.monthNearLimit || 6);
  });
}
function readSchedFormPayload(prefix) {
  const pick = cls => Array.from(document.querySelectorAll('.' + cls + '-day-cb:checked')).map(c => Number(c.value));
  return {
    userRole: APP.user.role, userName: APP.user.name,
    k10: pick(prefix + '-k10'), k11: pick(prefix + '-k11'), k12: pick(prefix + '-k12'),
    ontimeCutoff: (document.getElementById(prefix + 'SdOntime') || {}).value || '06:40',
    lateAfter: (document.getElementById(prefix + 'SdLateAfter') || {}).value || '06:45',
    monthLateLimit: Number((document.getElementById(prefix + 'SdLateLim') || {}).value) || 4,
    monthNearLimit: Number((document.getElementById(prefix + 'SdNearLim') || {}).value) || 6
  };
}
function saveV352SaoDoSchedFromAdmin() { runServer('saveSaoDoDutyScheduleConfigV352', [readSchedFormPayload('adm')], 'Đang lưu lịch trực...', res => showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err')); }
function openV352SaoDoSchedModal() { loadSaoDoSchedConfigIntoUI('mod'); openModal('modalSaoDoSchedCfgV352'); }
function saveV352SaoDoSchedModal() { runServer('saveSaoDoDutyScheduleConfigV352', [readSchedFormPayload('mod')], 'Đang lưu...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) { closeModal('modalSaoDoSchedCfgV352'); loadV352SaoDoAttendancePortal(); } }); }

function openHub7Default() {
  const isAdmin = APP.user && APP.user.role === 'ADMIN';
  if (isAdmin) switchHub7Tab('h7Attendance', document.getElementById('btnTabH7Attendance'));
  else switchHub7Tab('h7Duty', document.querySelector('#viewHub7 .tab-btn:nth-child(2)'));
}
function switchHub7Tab(panelId, btn) {
  document.querySelectorAll('#viewHub7 .tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  ['h7Attendance', 'h7Duty', 'h7SaoDo', 'h7Bcs', 'h7Btv', 'h7Guide'].forEach(id => document.getElementById(id).classList.toggle('hidden', id !== panelId));
  if (panelId === 'h7Attendance') { document.getElementById('sdAttTime').value = getNowTimeHHMM(); loadV352SaoDoAttendancePortal(); loadV352SaoDoAttendanceReport(); }
  else if (panelId === 'h7Duty') loadSaoDoPortalV31();
  else if (panelId === 'h7SaoDo') { loadSaoDoPortalV31(); loadRosterPickerStudents('sdFormClass', 'sdPickerBox'); }
  else if (panelId === 'h7Bcs') { loadSaoDoPortalV31(); loadRosterPickerStudents('bcsFormClass', 'bcsPickerBox'); }
  else if (panelId === 'h7Btv') loadSaoDoPortalV31();
  syncSdFloatingBar();
}

function updatePickedSdCount() {
  const cnt = document.querySelectorAll('#sdAttChecklistWrap .sd-att-cb:checked').length;
  const el = document.getElementById('sdAttPickedCnt'); if (el) el.textContent = cnt;
  document.querySelectorAll('#sdAttChecklistWrap .sd-att-card:not(.is-marked)').forEach(card => {
    const cb = card.querySelector('.sd-att-cb'); card.classList.toggle('is-picked', !!(cb && cb.checked));
  });
  syncSdFloatingBar();
}
function toggleAllV352SaoDoPending(ck) { document.querySelectorAll('#sdAttChecklistWrap .sd-att-cb:not(:disabled)').forEach(c => { c.checked = !!ck; }); updatePickedSdCount(); }
function syncSdFloatingBar() {
  const bar = document.getElementById('v356SdFloatingBar'); if (!bar) return;
  const inAtt = APP.user && APP.user.role === 'ADMIN' && APP.activeHub === 7 && !document.getElementById('h7Attendance').classList.contains('hidden');
  const origBar = document.getElementById('sdAttAdminBar');
  const anyPending = document.querySelectorAll('#sdAttChecklistWrap .sd-att-cb:not(:disabled)').length > 0;
  const pickedCnt = document.querySelectorAll('#sdAttChecklistWrap .sd-att-cb:checked').length;
  const cntTxt = document.getElementById('v356FltCountTxt'); if (cntTxt) cntTxt.textContent = pickedCnt > 0 ? ('Đã chọn: ' + pickedCnt) : 'Chọn SĐ';
  const clr = document.getElementById('v356FltClearBtn'); if (clr) clr.classList.toggle('hidden', pickedCnt === 0);
  const scrolledPast = origBar && !origBar.classList.contains('hidden') && origBar.getBoundingClientRect().bottom < 105;
  bar.classList.toggle('hidden', !(inAtt && anyPending && (scrolledPast || (pickedCnt > 0 && window.scrollY > 40))));
}

function renderV352SaoDoChecklist(res) {
  SD_ATT.portal = res;
  const isAdmin = APP.user && APP.user.role === 'ADMIN';
  const sc = res.scheduleConfig || { k10: [2, 5], k11: [3, 6], k12: [4, 7], ontimeCutoff: '06:40', lateAfter: '06:45' };
  const fDays = a => (a || []).map(n => 'T' + n).join(', ') || 'Chưa chọn';
  document.getElementById('sdAttSchedBanner').innerHTML = `<b>${esc(res.thuLabel)}, ngày ${esc(res.dateVN)} (${esc(res.weekStr)})</b> • Khối trực: <b class="text-royal">${res.scheduledGrades && res.scheduledGrades.length ? ('Khối ' + res.scheduledGrades.join(', Khối ')) : 'Nghỉ trực'}</b><br><span class="text-muted" style="font-size:11.5px;">K10 (${fDays(sc.k10)}) · K11 (${fDays(sc.k11)}) · K12 (${fDays(sc.k12)}) • Đúng giờ ≤ ${esc(sc.ontimeCutoff)} (+5đ) · Sát giờ 0đ · Trễ &gt; ${esc(sc.lateAfter)} (0đ) · Vắng KP (-5đ)</span>`;

  const sm = res.summary || { total: 0, pending: 0, present: 0, absentExcused: 0, absentUnexcused: 0 };
  document.getElementById('sdAttStatsStrip').innerHTML = `<div class="stat-card sc-total"><div class="stat-val">${sm.total}</div><div class="stat-lbl">Tổng ca trực</div></div><div class="stat-card sc-plus"><div class="stat-val">${sm.present}</div><div class="stat-lbl">Có mặt</div></div><div class="stat-card sc-rank"><div class="stat-val">${sm.pending}</div><div class="stat-lbl">Chưa điểm danh</div></div><div class="stat-card sc-minus"><div class="stat-val">${sm.absentUnexcused} / ${sm.absentExcused}</div><div class="stat-lbl">Vắng KP / CP</div></div>`;
  document.getElementById('sdAttAdminBar').classList.toggle('hidden', !isAdmin);
  if (document.getElementById('sdAttChkAll')) document.getElementById('sdAttChkAll').checked = false;

  const items = res.items || [], qrCnt = items.filter(x => x.marked && String(x.note || '').indexOf('Quét QR') >= 0).length;
  const syncBox = document.getElementById('sdAttSyncStatusBox');
  syncBox.classList.remove('hidden');
  syncBox.innerHTML = !items.length ? 'Chưa có danh sách trực trong ngày chọn — tích "Hiện cả 3 khối" nếu cần.'
    : (sm.pending === 0 ? `Đã hoàn tất điểm danh toàn bộ <b>${items.length} Sao đỏ</b>${qrCnt ? ` (gồm <b>${qrCnt} em</b> từ Quét QR)` : ''}.` : `Đã điểm danh <b>${items.length - sm.pending}/${items.length} em</b>${qrCnt ? ` (<b>${qrCnt} em</b> từ Quét QR)` : ''} • Còn <b>${sm.pending} em</b> ở phía trên.`);

  document.getElementById('sdAttChecklistWrap').innerHTML = items.map((it, idx) => {
    let sbCls = 'sd-sb-wait', sbTxt = 'Chưa điểm danh';
    if (it.marked) {
      if (it.status === 'CO_MAT') {
        sbCls = it.timeEval === 'Đúng giờ' ? 'sd-sb-ontime' : (it.timeEval === 'Sát giờ' ? 'sd-sb-near' : 'sd-sb-late');
        sbTxt = `${it.timeEval} (${it.presentTime.split(' ').pop() || ''})${it.points > 0 ? ' +' + it.points + 'đ' : ''}`;
      } else if (it.status === 'VANG_CO_PHEP') { sbCls = 'sd-sb-vcp'; sbTxt = 'Vắng có phép (0đ)'; }
      else { sbCls = 'sd-sb-vkp'; sbTxt = 'Vắng KP (-5đ)'; }
    }
    const qrTag = (it.marked && String(it.note || '').indexOf('Quét QR') >= 0) ? '<span class="sd-qr-tag">Đồng bộ QR</span>' : '';
    const actsHtml = !isAdmin ? '' : (it.marked
      ? `<button type="button" class="icon-btn icon-btn-edit" title="Sửa lại" onclick="openEditV352SaoDoAttModal(${idx})">${ICON_EDIT_SVG}</button>`
      : `<button type="button" class="sd-row-act sd-ra-ok" title="Có mặt" onclick="quickMarkV352SaoDoOne(${idx},'CO_MAT')">${SVG_V39.check(15)}</button>
         <button type="button" class="sd-row-act sd-ra-vcp" title="Vắng CP (0đ)" onclick="quickMarkV352SaoDoOne(${idx},'VANG_CO_PHEP')">${SVG_V39.vcp(15)}</button>
         <button type="button" class="sd-row-act sd-ra-vkp" title="Vắng KP (-5đ)" onclick="quickMarkV352SaoDoOne(${idx},'VANG_KHONG_PHEP')">${SVG_V39.x(15)}</button>`);
    return `<div class="sd-att-card ${it.marked ? 'is-marked' : ''}">
      ${isAdmin ? `<input type="checkbox" class="sd-att-cb" data-idx="${idx}" ${it.marked ? 'disabled' : ''} onchange="updatePickedSdCount()">` : ''}
      <div class="sd-att-info"><div class="sd-att-name"><span class="pill pill-cyan" style="margin-right:4px;">${esc(it.lop)}</span>${esc(it.hoTen)}</div>
      <div class="sd-att-meta">${esc(it.chucDanh)}${it.isDualRole ? ' • <b>Kiêm nhiệm</b>' : ''} ${it.note ? '• ' + esc(it.note) : ''}</div>
      <div class="mt-1"><span class="sd-status-box ${sbCls}">${esc(sbTxt)}</span>${qrTag}</div></div>
      <div class="sd-att-acts">${actsHtml}</div></div>`;
  }).join('');
  updatePickedSdCount();
}
function loadV352SaoDoAttendancePortal() {
  runServer('getSaoDoAttendancePortalV352', [{ date: isoToVN(document.getElementById('sdAttDate').value || getTodayIso()), showAllGrades: !!document.getElementById('sdAttShowAllGrades').checked }], 'Đang tải danh sách Sao đỏ...', res => {
    if (res && res.success) renderV352SaoDoChecklist(res);
  });
}
function sendSaoDoEntriesToServer(entries) {
  runServer('saveSaoDoAttendanceBatchV352', [{ userRole: APP.user.role, userName: APP.user.name, date: isoToVN(document.getElementById('sdAttDate').value || getTodayIso()), showAllGrades: !!document.getElementById('sdAttShowAllGrades').checked, entries }], 'Đang lưu điểm danh Sao đỏ...', res => {
    showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err');
    if (res && res.success) { if (res.portal) renderV352SaoDoChecklist(res.portal); else loadV352SaoDoAttendancePortal(); loadV352SaoDoAttendanceReport(); }
  });
}
function submitV352SaoDoBatch(status) {
  const items = (SD_ATT.portal && SD_ATT.portal.items) || [];
  const checked = Array.from(document.querySelectorAll('#sdAttChecklistWrap .sd-att-cb:checked')).map(cb => items[Number(cb.getAttribute('data-idx'))]).filter(Boolean);
  if (!checked.length) { showToast('Vui lòng tích chọn ít nhất 1 Sao đỏ.', 'warn'); return; }
  const t = document.getElementById('sdAttTime').value || getNowTimeHHMM();
  sendSaoDoEntriesToServer(checked.map(it => ({ lop: it.lop, maHS: it.maHS, hoTen: it.hoTen, chucDanh: it.chucDanh, status, timeHHMM: t, note: '' })));
}
function quickMarkV352SaoDoOne(idx, status) {
  const it = SD_ATT.portal && SD_ATT.portal.items && SD_ATT.portal.items[idx]; if (!it) return;
  sendSaoDoEntriesToServer([{ lop: it.lop, maHS: it.maHS, hoTen: it.hoTen, chucDanh: it.chucDanh, status, timeHHMM: document.getElementById('sdAttTime').value || getNowTimeHHMM(), note: '' }]);
}
function openEditV352SaoDoAttModal(idx) {
  const it = SD_ATT.portal && SD_ATT.portal.items && SD_ATT.portal.items[idx]; if (!it) return;
  SD_ATT.editTarget = it;
  document.getElementById('edSdAttInfo').innerHTML = `<b>${esc(it.hoTen)}</b> (${esc(it.lop)}) • ${esc(it.chucDanh)}`;
  document.getElementById('edSdAttStatus').value = it.status || 'CO_MAT';
  const m = String(it.presentTime || '').match(/(\d{1,2})[h:](\d{2})/);
  document.getElementById('edSdAttTime').value = m ? (String(m[1]).padStart(2, '0') + ':' + m[2]) : getNowTimeHHMM();
  document.getElementById('edSdAttTimeWrap').classList.toggle('hidden', document.getElementById('edSdAttStatus').value !== 'CO_MAT');
  document.getElementById('edSdAttNote').value = it.note || '';
  openModal('modalEditSaoDoAttV352');
}
function saveEditV352SaoDoAttModal() {
  const it = SD_ATT.editTarget; if (!it) return;
  closeModal('modalEditSaoDoAttV352');
  sendSaoDoEntriesToServer([{ lop: it.lop, maHS: it.maHS, hoTen: it.hoTen, chucDanh: it.chucDanh, status: document.getElementById('edSdAttStatus').value, timeHHMM: document.getElementById('edSdAttTime').value || getNowTimeHHMM(), note: document.getElementById('edSdAttNote').value.trim() }]);
}
function onV352SaoDoRepPeriodChange() {
  const p = document.getElementById('sdRepPeriod').value;
  document.getElementById('sdRepDate').classList.toggle('hidden', p !== 'DAY');
  document.getElementById('sdRepWeek').classList.toggle('hidden', p !== 'WEEK');
  document.getElementById('sdRepMonth').classList.toggle('hidden', p !== 'MONTH');
}
function getSaoDoRepFilterPayload() {
  return {
    periodType: document.getElementById('sdRepPeriod').value, date: isoToVN(document.getElementById('sdRepDate').value),
    week: document.getElementById('sdRepWeek').value, month: document.getElementById('sdRepMonth').value,
    khoi: document.getElementById('sdRepKhoi').value, className: document.getElementById('sdRepClass').value, statusFilter: document.getElementById('sdRepStatus').value
  };
}
function loadV352SaoDoAttendanceReport() {
  runServer('getSaoDoAttendanceReportV352', [getSaoDoRepFilterPayload()], 'Đang tổng hợp chuyên cần Sao đỏ...', res => {
    if (!res || !res.success) return;
    const sm = res.summary || {};
    const bar = document.getElementById('sdRepSummaryBar'); bar.classList.remove('hidden');
    bar.innerHTML = `<b>${esc(res.periodLabel)}</b> • Chuyên cần: <b class="text-ok">${sm.attendanceRate}%</b> (${sm.present}/${sm.total}) • Đúng giờ: <b class="text-ok">${sm.ontime}</b> • Sát giờ: <b>${sm.near}</b> • Trễ: <b class="text-warn">${sm.late}</b> • Vắng CP: <b>${sm.absentExcused}</b> • Vắng KP: <b class="text-err">${sm.absentUnexcused}</b>`;
    document.getElementById('sdRepTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>STT</th><th>Họ tên &amp; Chức danh</th><th>Lớp</th><th>Ngày trực &amp; Trạng thái</th><th>Giờ có mặt</th><th>Nhận xét &amp; Điểm</th><th>Lời muốn nói</th></tr></thead><tbody>` +
      ((res.rows || []).map(r => {
        const stCls = r.status === 'CO_MAT' ? (r.timeEval === 'Đúng giờ' ? 'pill-green' : (r.timeEval === 'Sát giờ' ? 'pill-blue' : 'pill-amber')) : (r.status === 'VANG_CO_PHEP' ? 'pill-cyan' : 'pill-red');
        return `<tr><td>${r.stt}</td><td><b>${esc(r.hoTen)}</b><div class="text-muted" style="font-size:11px;">${esc(r.chucDanh)}</div></td><td><b>${esc(r.lop)}</b></td><td><b>${esc(r.dutyDateLabel)}</b><div style="font-size:11px;">${esc(r.statusText)}</div></td><td style="font-size:11.5px;">${esc(r.presentTime || '—')}</td><td><span class="pill ${stCls}">${esc(r.timeEval)}</span><div class="${r.points > 0 ? 'text-ok' : (r.points < 0 ? 'text-err' : 'text-muted')}" style="font-size:11.5px;">${r.points > 0 ? '+' : ''}${r.points}đ</div></td><td style="font-size:11.5px;">${esc(r.psychNote)}</td></tr>`;
      }).join('') || '<tr><td colspan="7" class="text-center text-muted">Chưa có dữ liệu điểm danh Sao đỏ.</td></tr>') + `</tbody></table>`;
  });
}
function exportV352SaoDoAttendanceA4() { exportDocA4('SAO_DO_ATTENDANCE_REPORT', getSaoDoRepFilterPayload()); }
function exportV356SaoDoGateSchedule(pType) { exportDocA4(pType === 'DAY' ? 'SAO_DO_GATE_SCHEDULE_DAY' : 'SAO_DO_GATE_SCHEDULE_WEEK', { date: isoToVN(document.getElementById('sdAttDate').value || getTodayIso()), periodType: pType }); }
function copyV356SaoDoZaloNotice(pType) {
  runServer('getSaoDoGateScheduleZaloTextV356', [{ date: isoToVN(document.getElementById('sdAttDate').value || getTodayIso()), periodType: pType }], 'Đang tạo tin nhắn lịch trực...', res => {
    if (!res || !res.success || !res.text) { showToast('Không tạo được tin nhắn.', 'err'); return; }
    navigator.clipboard.writeText(res.text).then(() => showToast('Đã sao chép tin nhắn Lịch trực — dán ngay vào nhóm Zalo Sao đỏ!', 'ok')).catch(() => showToast('Không sao chép tự động được.', 'warn'));
  });
}

function loadSaoDoPortalV31() {
  runServer('getSaoDoAndDutyPortalV31', [{ userRole: APP.user.role, userScope: APP.user.scope, date: isoToVN(document.getElementById('sdDutyDate').value), week: document.getElementById('sdDutyWeek').value }], 'Đang tải Cổng Sao đỏ...', res => {
    if (!res || !res.success) return;
    APP.saoDoPortal = res;
    document.getElementById('sdSwapBanner').innerHTML = `<b>${esc(res.thuLabel)}, ${esc(res.dateVN)} (${esc(res.weekStr)})</b> — ${esc(res.swapModeText)}`;
    document.getElementById('sdDutyTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>STT</th><th>Chi đoàn trực</th><th>Kiểm tra lớp</th><th>Sao đỏ Trực cổng</th><th>Sao đỏ Trực lớp</th></tr></thead><tbody>` +
      (res.dailySchedule || []).map(r => `<tr><td>${r.stt}</td><td><b class="text-royal">${esc(r.lopTruc)}</b></td><td><span class="pill pill-cyan">${esc(r.lopDuocKiemTra)}</span></td><td><b>${esc(r.gatePerson.name)}</b> <span class="text-muted">(${esc(r.gatePerson.role)})</span>${r.gatePerson.phone ? `<div class="text-muted" style="font-size:11.5px;">${esc(r.gatePerson.phone)}</div>` : ''}</td><td><b>${esc(r.classPerson.name)}</b> <span class="text-muted">(${esc(r.classPerson.role)})</span>${r.classPerson.phone ? `<div class="text-muted" style="font-size:11.5px;">${esc(r.classPerson.phone)}</div>` : ''}</td></tr>`).join('') + `</tbody></table>`;
    document.getElementById('sdEditCard').classList.toggle('hidden', !res.allowBcsEditOwn);
    document.getElementById('bcsEditCard').classList.toggle('hidden', !res.allowBcsEditOwn);
    document.getElementById('bcsAdminRoleMgr').classList.toggle('hidden', APP.user.role !== 'ADMIN');
    if (Array.isArray(res.bcsRoles)) document.getElementById('bcsFormRole').innerHTML = res.bcsRoles.map(rl => `<option value="${esc(rl)}">${esc(rl)}</option>`).join('');
    renderSaoDoMembersTable(); renderBcsMembersTable(); renderBtvTableV32();
  });
}
function exportSaoDoDuty(pType) { exportDocA4('SAO_DO_DUTY_SCHEDULE', { periodType: pType, date: isoToVN(document.getElementById('sdDutyDate').value), week: document.getElementById('sdDutyWeek').value, month: document.getElementById('sdExportMonth').value }); }
function loadRosterPickerStudents(selId, boxId) {
  const cls = (document.getElementById(selId) || {}).value, box = document.getElementById(boxId);
  if (!cls || cls === 'Giáo viên' || !box) { if (box) box.innerHTML = ''; return; }
  fetchStudentsCached(cls, list => { box.innerHTML = list.map(s => `<label class="stu-item"><input type="checkbox" class="rp-cb" value="${esc(s.hoTen)}"><span>${s.stt}. ${esc(s.hoTen)}</span></label>`).join(''); });
}
function renderSaoDoMembersTable() {
  if (!APP.saoDoPortal) return;
  const f = document.getElementById('sdFilterClass').value || 'ALL', list = (APP.saoDoPortal.saoDoMembers || []).filter(m => f === 'ALL' || m.lop === f);
  document.getElementById('sdMembersTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Lớp</th><th>Họ và tên</th><th>Chức vụ</th><th>SĐT</th><th>Thao tác</th></tr></thead><tbody>` +
    (list.map(m => `<tr><td><b>${esc(m.lop)}</b></td><td><b>${esc(m.hoTen)}</b></td><td><span class="pill pill-blue">${esc(m.chucVu)}</span></td><td>${esc(m.sdt || '—')}</td><td>${m.canEdit ? `<div class="icon-act-group"><button type="button" class="icon-btn icon-btn-edit" onclick="editSaoDoRowV32(${m.rowIdx})">${ICON_EDIT_SVG}</button><button type="button" class="icon-btn icon-btn-del" onclick="deleteSaoDoRowV32(${m.rowIdx},'${esc(m.hoTen).replace(/'/g, "\\'")}')">${ICON_DEL_SVG}</button></div>` : '—'}</td></tr>`).join('') || '<tr><td colspan="5" class="text-center text-muted">Chưa có dữ liệu.</td></tr>') + `</tbody></table>`;
}
function editSaoDoRowV32(r) { const m = (APP.saoDoPortal.saoDoMembers || []).find(x => x.rowIdx === r); if (!m) return; document.getElementById('sdFormRowIdx').value = m.rowIdx; document.getElementById('sdFormClass').value = m.lop; document.getElementById('sdFormRole').value = m.chucVu; document.getElementById('sdFormPhone').value = m.sdtRaw || ''; document.getElementById('sdFormManualName').value = m.hoTen; }
function resetSaoDoFormV32() { ['sdFormRowIdx', 'sdFormPhone', 'sdFormManualName'].forEach(id => { document.getElementById(id).value = ''; }); document.querySelectorAll('#sdPickerBox .rp-cb').forEach(c => c.checked = false); }
function saveSaoDoFormV32() { runServer('saveSaoDoMemberV32', [{ userRole: APP.user.role, userName: APP.user.name, userScope: APP.user.scope, rowIdx: Number(document.getElementById('sdFormRowIdx').value) || 0, lop: document.getElementById('sdFormClass').value, chucVu: document.getElementById('sdFormRole').value, sdt: document.getElementById('sdFormPhone').value.trim(), hoTen: document.getElementById('sdFormManualName').value.trim(), students: Array.from(document.querySelectorAll('#sdPickerBox .rp-cb:checked')).map(c => c.value) }], 'Đang lưu...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) { resetSaoDoFormV32(); loadSaoDoPortalV31(); } }); }
function deleteSaoDoRowV32(rowIdx, name) { openFinalConfirm('Xóa Sao đỏ', `<div class="warn-box">Xóa <b>${esc(name)}</b> khỏi Đội Sao đỏ?</div>`, () => { runServer('saveSaoDoMemberV32', [{ userRole: APP.user.role, userName: APP.user.name, userScope: APP.user.scope, action: 'DELETE', rowIdx }], 'Đang xóa...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadSaoDoPortalV31(); }); }); }

function renderBcsMembersTable() {
  if (!APP.saoDoPortal) return;
  const f = document.getElementById('bcsFilterClass').value || 'ALL', list = (APP.saoDoPortal.bcsList || []).filter(m => f === 'ALL' || m.lop === f);
  document.getElementById('bcsMembersTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>Lớp</th><th>Họ và tên</th><th>Chức danh</th><th>SĐT</th><th>Thao tác</th></tr></thead><tbody>` +
    (list.map(m => `<tr><td><b>${esc(m.lop)}</b></td><td><b>${esc(m.hoTen)}</b></td><td><span class="pill pill-cyan">${esc(m.chucDanh)}</span></td><td>${esc(m.sdt || '—')}</td><td>${m.canEdit ? `<div class="icon-act-group"><button type="button" class="icon-btn icon-btn-edit" onclick="editBcsRowV32(${m.rowIdx})">${ICON_EDIT_SVG}</button><button type="button" class="icon-btn icon-btn-del" onclick="deleteBcsRowV32(${m.rowIdx},'${esc(m.hoTen).replace(/'/g, "\\'")}')">${ICON_DEL_SVG}</button></div>` : '—'}</td></tr>`).join('') || '<tr><td colspan="5" class="text-center text-muted">Chưa có dữ liệu.</td></tr>') + `</tbody></table>`;
}
function editBcsRowV32(r) { const m = (APP.saoDoPortal.bcsList || []).find(x => x.rowIdx === r); if (!m) return; document.getElementById('bcsFormRowIdx').value = m.rowIdx; document.getElementById('bcsFormClass').value = m.lop; document.getElementById('bcsFormRole').value = m.chucDanh; document.getElementById('bcsFormPhone').value = m.sdtRaw || ''; document.getElementById('bcsFormManualName').value = m.hoTen; }
function resetBcsFormV32() { ['bcsFormRowIdx', 'bcsFormPhone', 'bcsFormManualName'].forEach(id => { document.getElementById(id).value = ''; }); document.querySelectorAll('#bcsPickerBox .rp-cb').forEach(c => c.checked = false); }
function saveBcsFormV32() { runServer('saveBcsMemberV32', [{ userRole: APP.user.role, userName: APP.user.name, userScope: APP.user.scope, rowIdx: Number(document.getElementById('bcsFormRowIdx').value) || 0, lop: document.getElementById('bcsFormClass').value, chucDanh: document.getElementById('bcsFormRole').value, sdt: document.getElementById('bcsFormPhone').value.trim(), hoTen: document.getElementById('bcsFormManualName').value.trim(), students: Array.from(document.querySelectorAll('#bcsPickerBox .rp-cb:checked')).map(c => c.value) }], 'Đang lưu...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) { resetBcsFormV32(); loadSaoDoPortalV31(); } }); }
function deleteBcsRowV32(rowIdx, name) { openFinalConfirm('Xóa Ban Cán sự', `<div class="warn-box">Xóa <b>${esc(name)}</b> khỏi Ban Cán sự?</div>`, () => { runServer('saveBcsMemberV32', [{ userRole: APP.user.role, userName: APP.user.name, userScope: APP.user.scope, action: 'DELETE', rowIdx }], 'Đang xóa...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadSaoDoPortalV31(); }); }); }
function addBcsRoleCatalogV32() { const nm = document.getElementById('newBcsRoleInput').value.trim(); if (!nm) return; runServer('saveBcsRoleCatalogByAdminV31', [{ userRole: APP.user.role, action: 'ADD', roleName: nm }], 'Đang thêm...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) { document.getElementById('newBcsRoleInput').value = ''; loadSaoDoPortalV31(); } }); }
function onBtvClassChanged() { const v = document.getElementById('btvFormClass').value; document.getElementById('btvPickerWrap').classList.toggle('hidden', v === 'Giáo viên'); if (v !== 'Giáo viên') loadRosterPickerStudents('btvFormClass', 'btvPickerBox'); }
function renderBtvTableV32() {
  if (!APP.saoDoPortal) return;
  const isAdmin = APP.user && APP.user.role === 'ADMIN';
  document.getElementById('btvTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>STT</th><th>Họ và tên</th><th>Chức vụ</th><th>Lớp / Đơn vị</th><th>Mảng phụ trách</th>${isAdmin ? '<th>Sửa/Xóa</th>' : ''}</tr></thead><tbody>` +
    (APP.saoDoPortal.btvList || []).map((m, i) => `<tr><td>${i + 1}</td><td><b>${esc(m.hoTen)}</b>${m.sdt ? `<div class="text-muted" style="font-size:11px;">${esc(m.sdt)}</div>` : ''}</td><td><span class="pill ${m.nhom === 'BTV' ? 'pill-amber' : 'pill-blue'}">${esc(m.chucVu)}</span></td><td>${esc(m.lop)}</td><td style="font-size:12px;">${esc(m.phuTrach)}</td>${isAdmin ? `<td><div class="icon-act-group"><button type="button" class="icon-btn icon-btn-edit" onclick="editBtvRowV32(${m.rowIdx})">${ICON_EDIT_SVG}</button><button type="button" class="icon-btn icon-btn-del" onclick="deleteBtvRowV32(${m.rowIdx},'${esc(m.hoTen).replace(/'/g, "\\'")}')">${ICON_DEL_SVG}</button></div></td>` : ''}</tr>`).join('') + `</tbody></table>`;
  if (Array.isArray(APP.saoDoPortal.btvResponsibilities)) document.getElementById('btvResponsibilitiesBox').innerHTML = '<b>Trách nhiệm của BTV / BCH Đoàn trường:</b>' + APP.saoDoPortal.btvResponsibilities.map(t => `<div style="margin-top:4px;font-size:12.5px;">${esc(t)}</div>`).join('');
}
function editBtvRowV32(r) { const m = (APP.saoDoPortal.btvList || []).find(x => x.rowIdx === r); if (!m) return; document.getElementById('btvFormRowIdx').value = m.rowIdx; document.getElementById('btvFormTerm').value = m.nhiemKy || '2026 - 2027'; document.getElementById('btvFormRole').value = m.chucVu; document.getElementById('btvFormClass').value = m.lop || 'Giáo viên'; document.getElementById('btvFormPhone').value = m.sdtRaw || ''; document.getElementById('btvFormManualName').value = m.hoTen; document.getElementById('btvFormTask').value = m.phuTrach || ''; }
function resetBtvFormV32() { ['btvFormRowIdx', 'btvFormPhone', 'btvFormManualName', 'btvFormTask'].forEach(id => { document.getElementById(id).value = ''; }); }
function saveBtvFormV32() { runServer('saveBtvMemberV32', [{ userRole: APP.user.role, rowIdx: Number(document.getElementById('btvFormRowIdx').value) || 0, nhiemKy: document.getElementById('btvFormTerm').value.trim(), chucVu: document.getElementById('btvFormRole').value, lop: document.getElementById('btvFormClass').value, sdt: document.getElementById('btvFormPhone').value.trim(), hoTen: document.getElementById('btvFormManualName').value.trim(), phuTrach: document.getElementById('btvFormTask').value.trim(), students: Array.from(document.querySelectorAll('#btvPickerBox .rp-cb:checked')).map(c => c.value) }], 'Đang lưu...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) { resetBtvFormV32(); loadSaoDoPortalV31(); } }); }
function deleteBtvRowV32(rowIdx, name) { openFinalConfirm('Xóa BCH/BTV', `<div class="warn-box">Xóa đ/c <b>${esc(name)}</b> khỏi danh sách BCH / BTV?</div>`, () => { runServer('saveBtvMemberV32', [{ userRole: APP.user.role, action: 'DELETE', rowIdx }], 'Đang xóa...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadSaoDoPortalV31(); }); }); }

// ============================================================================
// 8. PHÂN HỆ 8 (THƯ VIỆN DRIVE), PHÂN HỆ 9 (QUY CHẾ NGỮ NGHĨA) & XUẤT A4
// ============================================================================
function switchHub8Tab(panelId, btn) { document.querySelectorAll('#viewHub8 .tab-btn').forEach(b => b.classList.remove('active')); if (btn) btn.classList.add('active'); ['h8QuyChe', 'h8VanBan'].forEach(id => document.getElementById(id).classList.toggle('hidden', id !== panelId)); }
function loadHub8DocsV32() {
  runServer('getRegulationsAndDocsV32', [], 'Đang tải Thư viện Văn bản...', res => {
    if (!res || !res.success) return;
    const isAdmin = APP.user && APP.user.role === 'ADMIN';
    const renderCards = (arr, emptyMsg) => !arr.length ? `<div class="info-box text-center" style="grid-column:1/-1;">${emptyMsg}</div>`
      : arr.map(d => `<div class="doc-card"><div class="flex-between"><span class="pill pill-blue">${esc(d.docNumber || 'Văn bản')}</span><span class="text-muted" style="font-size:11.5px;">${esc(d.issueDate || '')}</span></div><div style="font-weight:800;font-size:14.5px;color:var(--primary-dark);">${esc(d.title)}</div>${d.description ? `<div class="text-muted" style="font-size:12px;">${esc(d.description)}</div>` : ''}<div class="flex-wrap mt-1"><button type="button" class="btn btn-primary btn-sm" onclick="openMediaViewerV32('${esc(d.title).replace(/'/g, "\\'")}','${esc(d.previewUrl)}','${esc(d.downloadUrl)}',${d.isImage ? 'true' : 'false'})">Xem trực tiếp</button><a class="btn btn-outline btn-sm" href="${esc(d.downloadUrl)}" target="_blank" rel="noopener" style="text-decoration:none;">Tải về</a>${isAdmin ? `<button type="button" class="btn btn-err btn-sm" onclick="deleteOfficialDocV32(${d.rowIdx},'${esc(d.title).replace(/'/g, "\\'")}')">Gỡ</button>` : ''}</div></div>`).join('');
    document.getElementById('hub8QuyCheGrid').innerHTML = renderCards(res.quyCheList || [], 'Chưa đăng tải Quy chế dấu mộc.');
    document.getElementById('hub8VanBanGrid').innerHTML = renderCards(res.vanBanList || [], 'Chưa có văn bản liên quan.');
  });
}
function openMediaViewerV32(title, previewUrl, downloadUrl, isImage) {
  document.getElementById('mvTitle').textContent = title || 'Xem văn bản';
  document.getElementById('mvDownloadBtn').href = downloadUrl || previewUrl;
  document.getElementById('mvOpenNewBtn').href = previewUrl || downloadUrl;
  document.getElementById('mvBody').innerHTML = isImage ? `<img src="${esc(previewUrl)}" style="max-width:100%;max-height:72vh;border-radius:8px;background:#FFF;">` : `<iframe src="${esc(previewUrl)}" style="width:100%;height:70vh;border:none;border-radius:8px;background:#FFF;"></iframe>`;
  openModal('modalMediaViewer');
}
function submitUploadOfficialDocV32() {
  const title = document.getElementById('docUpTitle').value.trim(), driveUrl = document.getElementById('docUpDriveUrl').value.trim(), fileInp = document.getElementById('docUpFile'), file = fileInp && fileInp.files ? fileInp.files[0] : null;
  if (!title || (!file && !driveUrl)) { showToast('Vui lòng nhập Tiêu đề và chọn tệp hoặc link Drive.', 'warn'); return; }
  const send = (b64, mime, fName) => runServer('uploadOfficialDocumentFileV32', [{ userRole: APP.user.role, userName: APP.user.name, category: document.getElementById('docUpCat').value, title, docNumber: document.getElementById('docUpNumber').value.trim(), issueDate: isoToVN(document.getElementById('docUpDate').value), description: document.getElementById('docUpDesc').value.trim(), driveUrl, base64Data: b64 || '', mimeType: mime || '', fileName: fName || '' }], 'Đang đăng tải...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) { ['docUpTitle', 'docUpNumber', 'docUpDriveUrl', 'docUpDesc'].forEach(id => { document.getElementById(id).value = ''; }); if (fileInp) fileInp.value = ''; loadHub8DocsV32(); } });
  if (file) { if (file.size > 4.2 * 1024 * 1024) { showToast('Tệp vượt 4MB — hãy dán link Drive.', 'warn'); return; } const rd = new FileReader(); rd.onload = () => send(rd.result, file.type, file.name); rd.readAsDataURL(file); } else send('', '', '');
}
function deleteOfficialDocV32(rowIdx, title) { openFinalConfirm('Gỡ văn bản', `<div class="warn-box">Gỡ văn bản <b>${esc(title)}</b>?</div>`, () => { runServer('deleteOfficialDocumentFileV32', [{ userRole: APP.user.role, rowIdx }], 'Đang gỡ...', res => { showToast((res && res.message) || 'Hoàn tất.', (res && res.success) ? 'ok' : 'err'); if (res && res.success) loadHub8DocsV32(); }); }); }

function setQuickRulesFilter(key, btn) { APP.quickRulesFilter = key || 'ALL'; document.querySelectorAll('#qrFilterBtns .tab-btn').forEach(b => b.classList.remove('active')); if (btn) btn.classList.add('active'); renderQuickRulesCatalog(); }
function renderQuickRulesCatalog() {
  const all = APP.rules || [];
  document.getElementById('qrSummaryStrip').innerHTML = `<div class="stat-card sc-total"><div class="stat-val">${all.length}</div><div class="stat-lbl">Tổng mục quy định</div></div><div class="stat-card sc-minus"><div class="stat-val">${all.filter(r => r.diem < 0).length}</div><div class="stat-lbl">Mục điểm trừ</div></div><div class="stat-card sc-plus"><div class="stat-val">${all.filter(r => r.diem > 0 || r.ma === '3010').length}</div><div class="stat-lbl">Mục điểm cộng</div></div><div class="stat-card sc-rank"><div class="stat-val">${all.filter(r => String(r.mode || '').indexOf('2_DIEM_DANH') >= 0).length}</div><div class="stat-lbl">Mục chuyên cần</div></div>`;
  const q = (document.getElementById('qrSearch') || {}).value || '', f = APP.quickRulesFilter || 'ALL';
  let matchedCodes = null;
  if (q.trim()) matchedCodes = new Set(searchRulesSmartV39(q, 100).items.map(x => String(x.code)));
  const list = all.filter(r => {
    const pts = Number(r.diem) || 0, isAtt = String(r.mode || '').indexOf('2_DIEM_DANH') >= 0;
    if (f === 'MINUS' && !(pts < 0 && !isAtt)) return false;
    if (f === 'PLUS' && !(pts > 0 || r.ma === '3010')) return false;
    if (f === 'ATT' && !isAtt) return false;
    if (matchedCodes && !matchedCodes.has(String(r.ma))) return false;
    return true;
  });
  document.getElementById('qrTableWrap').innerHTML = `<table class="tbl"><thead><tr><th>STT</th><th>Mã</th><th>Nhóm</th><th>Nội dung quy định &amp; Gợi ý</th><th>Mức điểm</th><th>Ghi chú</th></tr></thead><tbody>` +
    (list.map((r, idx) => {
      const pts = Number(r.diem) || 0;
      const badge = r.ma === '3010' ? '<span class="pill pill-blue">+1 → +10đ</span> <span class="pill pill-red">-10đ</span>' : (pts > 0 ? `<span class="pill pill-green">+${pts}đ</span>` : (pts < 0 ? `<span class="pill pill-red">${pts}đ</span>` : '<span class="pill pill-cyan">0đ</span>'));
      return `<tr><td><b>${idx + 1}</b></td><td><span class="pill pill-cyan">${esc(r.ma)}</span></td><td style="font-size:12px;font-weight:700;color:var(--primary-dark);">${esc(r.nhom)}</td><td><b>${esc(r.ten)}</b></td><td>${badge}</td><td style="font-size:12px;color:var(--muted);">${esc((r.ghiChu || '').replace(/\[V3[123]_CUSTOM\]/g, '').trim() || '—')}</td></tr>`;
    }).join('') || '<tr><td colspan="6" class="text-center text-muted">Không tìm thấy mục quy định phù hợp.</td></tr>') + `</tbody></table>`;
  const c = APP.sysConfig || {};
  document.getElementById('qrFormulaBox').innerHTML = `<b>Quy chế tính điểm (${esc(c.SCHOOL_YEAR || '2026 - 2027')}):</b> Điểm tuần = 200 điểm sàn + Điểm Tiết học (PA1) + Điểm cộng − Điểm trừ. Top ${c.RANK_EXCELLENT_TOP || 5} &amp; ≥ ${c.RANK_EXCELLENT_MIN || 380}đ: <b>Hoàn thành xuất sắc</b> • ≥ ${c.RANK_GOOD_MIN || 300}đ: <b>Hoàn thành tốt</b> • &lt; ${c.RANK_GOOD_MIN || 300}đ: <b>Hoàn thành nhiệm vụ</b>.`;
}

// Bộ điều phối Xuất Văn bản Hành chính A4 (gọi buildOfficialDocumentHtmlV352)
function getSelectedDocSignerParams() {
  const idx = Number((document.getElementById('docSignIssuerSel') || {}).value) || 0;
  const issuer = (APP.adminIssuers && APP.adminIssuers[idx]) || { name: 'PHAN THỤY KIM NGÂN', title: 'BÍ THƯ ĐOÀN TRƯỜNG' };
  return {
    issuerName: issuer.name, issuerTitle: issuer.title,
    approverType: (document.getElementById('docSignApproverType') || {}).value || 'NONE',
    approverTitle: ((document.getElementById('docSignApproverTitle') || {}).value || '').trim(),
    approverName: ((document.getElementById('docSignApproverName') || {}).value || '').trim()
  };
}
function onDocApproverTypeChange() {
  const val = document.getElementById('docSignApproverType').value || 'NONE';
  document.getElementById('docSignApproverTitleWrap').classList.toggle('hidden', val !== 'CUSTOM');
  document.getElementById('docSignApproverNameWrap').classList.toggle('hidden', val === 'NONE');
}
function openDocPreviewModal(html, fileName, title) {
  APP.currentDoc = { html, fileName: fileName || 'Bao_Cao_CVAA' };
  document.getElementById('docPreviewTitle').textContent = title || ('Xem trước A4 — ' + APP.currentDoc.fileName);
  document.getElementById('docPreviewFrame').srcdoc = html;
  openModal('modalDocPreview');
}
function collectDefaultDocPayload(docType) {
  const t = String(docType || '').toUpperCase();
  if (t === 'RANKING_SUMMARY_SHORT' || t === 'WEEKLY_FULL_25') {
    const p = getRankFilterPayload();
    if (APP.rankingChart && typeof APP.rankingChart.toBase64Image === 'function') { try { p.chartImage = APP.rankingChart.toBase64Image(); } catch (e) {} }
    return p;
  }
  if (t === 'PROGRESS_REPORT') return { periodType: document.getElementById('prPeriod').value, week: document.getElementById('prWeek').value, compareWeek: document.getElementById('prCompareW').value, fromWeek: document.getElementById('prFromW').value, toWeek: document.getElementById('prToW').value };
  if (t === 'LESSON_AUDIT_REPORT') return { periodType: document.getElementById('laPeriod').value, week: document.getElementById('laWeek').value, date: isoToVN(document.getElementById('laDate').value), month: document.getElementById('laMonth').value, fromWeek: document.getElementById('laFromW').value, toWeek: document.getElementById('laToW').value, expectedPerWeek: Number(document.getElementById('laStdSessions').value) || 6 };
  if (t === 'BCS_WORKLOAD_REPORT') return { periodType: document.getElementById('bwPeriod').value, week: document.getElementById('bwWeek').value, date: isoToVN(document.getElementById('bwDate').value), month: document.getElementById('bwMonth').value, fromWeek: document.getElementById('bwFromW').value, toWeek: document.getElementById('bwToW').value, className: document.getElementById('bwClass').value, officerGroup: document.getElementById('bwGroup').value };
  if (t === 'DAILY_REPORT') return { periodType: document.getElementById('drPeriod').value, date: isoToVN(document.getElementById('drDate').value), week: document.getElementById('drWeek').value, month: document.getElementById('drMonth').value, fromWeek: document.getElementById('drFromW').value, toWeek: document.getElementById('drToW').value, className: document.getElementById('drClass').value, filterType: document.getElementById('drType').value };
  if (t === 'ATTENDANCE_SUMMARY_REPORT') return { periodType: document.getElementById('asPeriod').value, week: document.getElementById('asWeek').value, fromWeek: document.getElementById('asFromW').value, toWeek: document.getElementById('asToW').value, className: document.getElementById('asClass').value };
  if (t === 'LABOR_GLORY') return { periodType: 'WEEK', week: document.getElementById('ldWeek').value || APP.currentWeek };
  return {};
}
function exportDocA4(docType, extraOpts) {
  const signer = getSelectedDocSignerParams();
  const payload = Object.assign({ docType, userRole: APP.user ? APP.user.role : 'HOC_SINH', issuerName: signer.issuerName, issuerTitle: signer.issuerTitle }, collectDefaultDocPayload(docType), extraOpts || {});
  APP.lastDocRequest = Object.assign({}, payload);
  runServer('buildOfficialDocumentHtmlV352', [payload], 'Đang kết xuất văn bản A4...', res => {
    if (!res || !res.success || !res.html) { showToast((res && res.message) || 'Không thể kết xuất văn bản.', 'err'); return; }
    openDocPreviewModal(res.html, res.fileName, 'Xem trước A4 — ' + (res.fileName || ''));
  });
}
function regenerateCurrentDocWithSigners() {
  if (!APP.lastDocRequest) return;
  const s = getSelectedDocSignerParams();
  const payload = Object.assign({}, APP.lastDocRequest, { customSignApplied: true, approverType: s.approverType, approverTitle: s.approverTitle, approverName: s.approverName, issuerName: s.issuerName, issuerTitle: s.issuerTitle });
  APP.lastDocRequest = payload;
  runServer('buildOfficialDocumentHtmlV352', [payload], 'Đang cập nhật chữ ký...', res => { if (res && res.success && res.html) { openDocPreviewModal(res.html, res.fileName || APP.currentDoc.fileName); showToast('Đã áp dụng chữ ký.', 'ok'); } });
}
function downloadCurrentDocAsWord() {
  if (!APP.currentDoc || !APP.currentDoc.html) return;
  const full = '<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="vi"><head><meta charset="utf-8"></head><body>' + APP.currentDoc.html + '</body></html>';
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff', full], { type: 'application/msword;charset=utf-8' }));
  a.download = (APP.currentDoc.fileName || 'Bao_Cao_CVAA').replace(/[^\w\-À-ỹ]+/g, '_') + '.doc'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 500);
}
function downloadCurrentDocAsExcelA4() {
  if (!APP.currentDoc || !APP.currentDoc.html) return;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff', '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"></head><body>' + APP.currentDoc.html + '</body></html>'], { type: 'application/vnd.ms-excel;charset=utf-8' }));
  a.download = (APP.currentDoc.fileName || 'Bao_Cao_CVAA').replace(/[^\w\-À-ỹ]+/g, '_') + '.xls'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 500);
}
function printCurrentDocPdf() {
  const fr = document.getElementById('docPreviewFrame');
  try { if (fr && fr.contentWindow) { fr.contentWindow.focus(); fr.contentWindow.print(); return; } } catch (e) {}
  const w = window.open('', '_blank'); if (!w) { showToast('Trình duyệt chặn In — hãy dùng nút Tải Word / Excel.', 'warn'); return; }
  w.document.open(); w.document.write(APP.currentDoc.html); w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) {} }, 400);
}
function openRulesNoticeModal() { openModal('modalRulesNotice'); }
function triggerExportRulesNotice() { closeModal('modalRulesNotice'); exportDocA4('RULES_NOTICE', { noticePurpose: document.getElementById('rnPurpose').value, noticeOrient: document.getElementById('rnOrient').value, noticeDeadline: document.getElementById('rnDeadline').value.trim() }); }
function openClassificationNoticeModalV31() {
  const c = APP.sysConfig || {};
  document.getElementById('cnBghTitle').value = c.BGH_SIGNER_TITLE || 'HIỆU TRƯỞNG';
  document.getElementById('cnBghName').value = c.BGH_SIGNER_NAME || '';
  openModal('modalClassificationNotice');
}
function triggerExportClassificationNotice() { closeModal('modalClassificationNotice'); exportDocA4('CLASSIFICATION_NOTICE', { bghTitle: document.getElementById('cnBghTitle').value.trim(), bghName: document.getElementById('cnBghName').value.trim(), noticeOrient: document.getElementById('cnOrient').value }); }

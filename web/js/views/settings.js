// P5：设置页（作息表、今日周课表、导入入口、清空数据、关于、实时轻量检查）。
// 数据只走 store.get() / store.update()；日期 / 今天 / 生效判定只用 util；样式由 settings.css 提供。

import { store, DEFAULT_PERIODS } from '../core/store.js';
import { ui } from '../core/ui.js';
import { router } from '../core/router.js';
import {
  today,
  weekdayOf,
  hhmmToMin,
  periodRange,
  isFixedActive,
  sectionLabel,
  uid,
} from '../core/util.js';

const CSS_ID = 'settings-css';
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const WEEKDAYS = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const WEEKDAY_NUMS = [1, 2, 3, 4, 5, 6, 7];
// 数据固定 p1–p7；显示文案与首页一致，用 util.sectionLabel(index) 的小节号（10.52d）
const PERIOD_OPTIONS = DEFAULT_PERIODS.map((period, index) => ({
  id: period.id,
  label: `${sectionLabel(index)} 节`,
}));
let live = null; // 已挂载设置页的刷新句柄（refreshSettings() 用，cleanup 时置空）

function ensureStyle() {
  if (document.getElementById(CSS_ID)) return;
  const link = document.createElement('link');
  link.id = CSS_ID;
  link.rel = 'stylesheet';
  link.href = './styles/settings.css';
  document.head.appendChild(link);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function weekdayText(value) {
  return WEEKDAYS[Number(value)] || '周?';
}

/** '2027-01-03' → '1/3'（月日不补零） */
function mdLabel(dateStr) {
  const parts = String(dateStr || '').split('-');
  if (parts.length >= 3) {
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    if (Number.isFinite(month) && Number.isFinite(day)) return `${month}/${day}`;
  }
  return String(dateStr || '');
}

function sectionOf(entry, periods) {
  const index = (periods || []).findIndex((period) => period.id === entry.periodId);
  return index >= 0 ? `${sectionLabel(index)} 节` : `${entry.periodId || ''} 节`.trim();
}

/** 例：周三 · 3-4 节 · 高等数学 · 管理楼3210 · 至 1/3；to 为 null 省略行尾 */
function formatCourse(entry, periods) {
  const parts = [
    weekdayText(entry.weekday),
    sectionOf(entry, periods),
    entry.name || '未命名',
  ];
  if (entry.room) parts.push(entry.room);
  if (entry.to) parts.push(`至 ${mdLabel(entry.to)}`);
  return parts.join(' · ');
}

/** 今天生效的课：只用 util.isFixedActive(entry, today()) 过滤；按作息表节次顺序稳定排列 */
function readActiveCourses() {
  const db = store.get();
  const periods = db.settings.periods || [];
  const t = today();
  const order = new Map();
  periods.forEach((period, index) => order.set(period.id, index));
  const entries = (db.timetable || []).filter((entry) => isFixedActive(entry, t));
  entries.sort((a, b) => {
    const ia = order.has(a.periodId) ? order.get(a.periodId) : periods.length;
    const ib = order.has(b.periodId) ? order.get(b.periodId) : periods.length;
    return ia - ib;
  });
  const signature = JSON.stringify(
    entries.map((entry) => [
      entry.id,
      formatCourse(entry, periods),
      entry.weekday,
      entry.periodId,
      entry.name,
      entry.room,
      entry.from,
      entry.to,
    ])
  );
  return { entries, periods, t, signature };
}

function makeField(labelText, input) {
  const field = el('label', 'settings-field');
  field.appendChild(el('span', 'settings-label', labelText));
  field.appendChild(input);
  return field;
}

export function renderSettings(container) {
  ensureStyle();

  const root = el('div', 'settings');
  const topbar = el('header', 'topbar');
  topbar.appendChild(el('h1', 'topbar-title', '设置'));

  const main = el('div', 'settings-main');
  root.append(topbar, main);
  container.appendChild(root);

  let disposed = false;
  let timer = 0;
  let lastCourseSig = null;

  /* —— 作息表 —— */
  const periodPanel = el('section', 'settings-panel');
  const periodHead = el('div', 'settings-head');
  periodHead.appendChild(el('h2', 'settings-title', '作息表'));
  const periodList = el('ul', 'period-list');
  periodPanel.append(periodHead, periodList);
  main.appendChild(periodPanel);

  /* —— 周课表（只显示今天生效） —— */
  const coursePanel = el('section', 'settings-panel');
  const courseHead = el('div', 'settings-head');
  courseHead.appendChild(el('h2', 'settings-title', '周课表'));
  const addCourseBtn = el('button', 'btn settings-head-btn', '+ 加一门');
  addCourseBtn.type = 'button';
  courseHead.appendChild(addCourseBtn);
  const courseList = el('div', 'course-list');
  coursePanel.append(courseHead, courseList);
  main.appendChild(coursePanel);

  /* —— 导入课表（常驻入口；解析 / 导入流程归 P6） —— */
  const importPanel = el('section', 'settings-panel');
  const importRow = el('div', 'settings-row');
  importRow.appendChild(el('span', 'settings-row-label', '导入课表（.ics）'));
  const importBtn = el('button', 'btn settings-row-btn', '导入');
  importBtn.type = 'button';
  importRow.appendChild(importBtn);
  importPanel.appendChild(importRow);
  main.appendChild(importPanel);

  /* —— 清空数据 —— */
  const clearPanel = el('section', 'settings-panel');
  const clearRow = el('div', 'settings-row');
  clearRow.appendChild(el('span', 'settings-row-label', '清空数据'));
  const clearBtn = el('button', 'btn settings-row-btn', '清空');
  clearBtn.type = 'button';
  clearRow.appendChild(clearBtn);
  clearPanel.appendChild(clearRow);
  main.appendChild(clearPanel);

  /* —— 关于 —— */
  const aboutPanel = el('section', 'settings-panel');
  const aboutRow = el('div', 'settings-row');
  aboutRow.appendChild(el('span', 'settings-row-label', '关于'));
  aboutRow.appendChild(el('span', 'settings-about', 'dayup v1.0'));
  aboutPanel.appendChild(aboutRow);
  main.appendChild(aboutPanel);

  /* ============ 作息表 ============ */

  function paintPeriods() {
    if (disposed) return;
    const db = store.get();
    const periods = db.settings.periods || [];
    periodList.replaceChildren();
    periods.forEach((period) => {
      const row = el('li', 'period-row');
      row.dataset.period = period.id;
      row.appendChild(el('span', 'period-range tabular', periodRange(period)));
      const editBtn = el('button', 'btn-text period-edit', '编辑');
      editBtn.type = 'button';
      editBtn.addEventListener('click', () => openPeriodEditor(period.id));
      row.appendChild(editBtn);
      periodList.appendChild(row);
    });
  }

  function openPeriodEditor(periodId) {
    if (disposed) return;
    const db = store.get();
    const target = (db.settings.periods || []).find((period) => period.id === periodId);
    if (!target) {
      paintPeriods();
      return;
    }

    const form = el('div', 'settings-form');
    const startInput = el('input', 'input settings-input tabular');
    startInput.type = 'time';
    startInput.step = '60';
    startInput.setAttribute('aria-label', '开始时间');
    startInput.value = target.start;
    const endInput = el('input', 'input settings-input tabular');
    endInput.type = 'time';
    endInput.step = '60';
    endInput.setAttribute('aria-label', '结束时间');
    endInput.value = target.end;
    const errorEl = el('p', 'settings-error');
    errorEl.setAttribute('role', 'alert');
    errorEl.setAttribute('aria-live', 'polite');
    errorEl.hidden = true;
    form.append(makeField('开始时间', startInput), makeField('结束时间', endInput), errorEl);

    function clearError() {
      errorEl.textContent = '';
      errorEl.hidden = true;
      startInput.removeAttribute('aria-invalid');
      endInput.removeAttribute('aria-invalid');
    }

    function showError(message, input) {
      clearError();
      errorEl.textContent = message;
      errorEl.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
    }

    function savePeriod(close) {
      clearError();
      const startRaw = startInput.value;
      const endRaw = endInput.value;
      if (!TIME_RE.test(startRaw)) {
        showError('时间格式要 HH:mm', startInput);
        return;
      }
      if (!TIME_RE.test(endRaw)) {
        showError('时间格式要 HH:mm', endInput);
        return;
      }
      const startMin = hhmmToMin(startRaw);
      const endMin = hhmmToMin(endRaw);
      if (endMin <= startMin) {
        showError('结束要晚于开始', endInput);
        return;
      }

      const fresh = store.get();
      const periods = fresh.settings.periods || [];
      const index = periods.findIndex((period) => period.id === periodId);
      if (index < 0) {
        close();
        paintPeriods();
        return;
      }
      const prev = periods[index - 1];
      const next = periods[index + 1];
      if (prev && hhmmToMin(prev.end) > startMin) {
        showError('和相邻节重叠了', startInput);
        return;
      }
      if (next && endMin > hhmmToMin(next.start)) {
        showError('和相邻节重叠了', endInput);
        return;
      }

      const ok = store.update((d) => {
        const targetPeriod = (d.settings.periods || []).find((period) => period.id === periodId);
        if (!targetPeriod) return;
        targetPeriod.start = startRaw;
        targetPeriod.end = endRaw;
      });
      if (!ok) return; // 保留抽屉与输入；store 已 toast「保存失败」
      close();
      paintPeriods();
    }

    ui.drawer({
      title: '编辑作息',
      body: form,
      actions: [{ text: '保存', primary: true, onClick: (close) => savePeriod(close) }],
    });
    startInput.focus();
  }

  /* ============ 周课表 ============ */

  function paintCourses(data) {
    if (disposed) return;
    const view = data || readActiveCourses();
    lastCourseSig = view.signature;
    courseList.replaceChildren();

    if (!view.entries.length) {
      courseList.appendChild(
        el('p', 'settings-course-empty', '今天没有课 · 点「+ 加一门」手录，或导入 .ics')
      );
      return;
    }

    const list = el('ul', 'course-list-ul');
    view.entries.forEach((entry) => {
      const item = el('li', 'course-item');
      const row = el('button', 'course-row', formatCourse(entry, view.periods));
      row.type = 'button';
      row.addEventListener('click', () => openCourseEditor(entry.id));
      item.appendChild(row);
      list.appendChild(item);
    });
    courseList.appendChild(list);
  }

  function openCourseEditor(entryId) {
    if (disposed) return;
    const db = store.get();
    const periods = db.settings.periods || [];
    const entry = (db.timetable || []).find((item) => item.id === entryId);
    if (!entry) {
      paintCourses();
      return;
    }

    const form = el('div', 'settings-form');
    const info = el('div', 'settings-info');
    const infoRow = (label, value) => {
      const row = el('div', 'settings-info-row');
      row.appendChild(el('span', 'settings-info-label', label));
      row.appendChild(el('span', 'settings-info-value', value));
      info.appendChild(row);
    };
    infoRow('星期', weekdayText(entry.weekday));
    infoRow('节次', sectionOf(entry, periods));
    // 生效日期范围与停课日只读（只用 spans 展示，不提供输入）
    infoRow('生效', `${entry.from || '不限'} 至 ${entry.to || '不限'}`);
    infoRow('停课日', Array.isArray(entry.except) && entry.except.length ? entry.except.join('、') : '无');
    form.appendChild(info);

    const nameInput = el('input', 'input settings-input');
    nameInput.type = 'text';
    nameInput.placeholder = '课程名';
    nameInput.autocomplete = 'off';
    nameInput.setAttribute('aria-label', '课程名');
    nameInput.value = entry.name || '';
    const roomInput = el('input', 'input settings-input');
    roomInput.type = 'text';
    roomInput.placeholder = '地点（可不填）';
    roomInput.autocomplete = 'off';
    roomInput.setAttribute('aria-label', '地点');
    roomInput.value = entry.room || '';
    form.append(makeField('课程名', nameInput), makeField('地点', roomInput));

    function saveCourse(close) {
      const name = nameInput.value.trim();
      if (!name) {
        ui.toast('课程名不能为空');
        nameInput.focus();
        return;
      }
      const room = roomInput.value.trim();
      const exists = (store.get().timetable || []).some((item) => item.id === entryId);
      if (!exists) {
        close();
        paintCourses();
        return;
      }
      const ok = store.update((d) => {
        const target = (d.timetable || []).find((item) => item.id === entryId);
        if (!target) return;
        target.name = name;
        target.room = room;
      });
      if (!ok) return;
      close();
      paintCourses();
    }

    async function deleteCourse(close) {
      const yes = await ui.confirm({
        title: '删除这门课',
        message: '删掉后这门课就从周课表里没了，确定？',
        okText: '删除',
        cancelText: '取消',
      });
      if (!yes || disposed) return;
      const exists = (store.get().timetable || []).some((item) => item.id === entryId);
      if (!exists) {
        close();
        paintCourses();
        return;
      }
      const ok = store.update((d) => {
        if (!Array.isArray(d.timetable)) return;
        const index = d.timetable.findIndex((item) => item.id === entryId);
        if (index >= 0) d.timetable.splice(index, 1);
      });
      if (!ok) return;
      close();
      paintCourses();
    }

    ui.drawer({
      title: '编辑课程',
      body: form,
      actions: [
        { text: '保存', primary: true, onClick: (close) => saveCourse(close) },
        { text: '删除这门课', onClick: (close) => deleteCourse(close) },
      ],
    });
    nameInput.focus();
    nameInput.select();
  }

  function openCourseAdd() {
    if (disposed) return;
    let selectedWeekday = weekdayOf(today());
    let selectedPeriodId = PERIOD_OPTIONS[0].id;

    const form = el('div', 'settings-form');

    const weekdayGroup = el('div', 'settings-choice-group');
    weekdayGroup.setAttribute('role', 'group');
    weekdayGroup.setAttribute('aria-label', '星期');
    const weekdayBtns = new Map();
    WEEKDAY_NUMS.forEach((num) => {
      const btn = el('button', 'btn choice-btn', WEEKDAYS[num]);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', num === selectedWeekday ? 'true' : 'false');
      btn.addEventListener('click', () => {
        selectedWeekday = num;
        weekdayBtns.forEach((other, value) => {
          other.setAttribute('aria-pressed', value === num ? 'true' : 'false');
        });
      });
      weekdayBtns.set(num, btn);
      weekdayGroup.appendChild(btn);
    });
    const weekdayField = el('div', 'settings-field');
    weekdayField.appendChild(el('span', 'settings-label', '星期'));
    weekdayField.appendChild(weekdayGroup);

    const periodGroup = el('div', 'settings-choice-group');
    periodGroup.setAttribute('role', 'group');
    periodGroup.setAttribute('aria-label', '节次');
    const periodBtns = new Map();
    PERIOD_OPTIONS.forEach((option) => {
      const btn = el('button', 'btn choice-btn', option.label);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', option.id === selectedPeriodId ? 'true' : 'false');
      btn.addEventListener('click', () => {
        selectedPeriodId = option.id;
        periodBtns.forEach((other, value) => {
          other.setAttribute('aria-pressed', value === option.id ? 'true' : 'false');
        });
      });
      periodBtns.set(option.id, btn);
      periodGroup.appendChild(btn);
    });
    const periodField = el('div', 'settings-field');
    periodField.appendChild(el('span', 'settings-label', '节次'));
    periodField.appendChild(periodGroup);

    const nameInput = el('input', 'input settings-input');
    nameInput.type = 'text';
    nameInput.placeholder = '课程名';
    nameInput.autocomplete = 'off';
    nameInput.setAttribute('aria-label', '课程名');
    const roomInput = el('input', 'input settings-input');
    roomInput.type = 'text';
    roomInput.placeholder = '地点（可不填）';
    roomInput.autocomplete = 'off';
    roomInput.setAttribute('aria-label', '地点');

    form.append(
      weekdayField,
      periodField,
      makeField('课程名', nameInput),
      makeField('地点', roomInput)
    );

    function saveManual(close) {
      const name = nameInput.value.trim();
      if (!name) {
        ui.toast('课程名不能为空');
        nameInput.focus();
        return;
      }
      const room = roomInput.value.trim();
      const fresh = store.get();
      const conflict = (fresh.timetable || []).some(
        (item) => Number(item.weekday) === selectedWeekday && item.periodId === selectedPeriodId
      );
      if (conflict) {
        ui.toast('这节已经有课了');
        return;
      }
      const id = uid('c');
      const ok = store.update((d) => {
        if (!Array.isArray(d.timetable)) d.timetable = [];
        d.timetable.push({
          id,
          weekday: selectedWeekday,
          periodId: selectedPeriodId,
          name,
          room,
          from: null,
          to: null,
          except: [],
        });
      });
      if (!ok) return;
      close();
      paintCourses();
    }

    ui.drawer({
      title: '加一门课',
      body: form,
      actions: [{ text: '保存', primary: true, onClick: (close) => saveManual(close) }],
    });
    nameInput.focus();
  }

  /* ============ 导入入口 / 清空数据 ============ */

  function handleImport() {
    if (typeof window.dayupImport === 'function') {
      window.dayupImport();
      return;
    }
    ui.toast('导入课表还没接上');
  }

  async function clearAll() {
    const yes = await ui.confirm({
      title: '清空数据',
      message: '清空后所有记录和标签都找不回来，确定？',
      okText: '清空',
      cancelText: '取消',
    });
    if (!yes || disposed) return;

    const ok = store.update((d) => {
      d.version = 1;
      d.settings = {
        theme: 'light',
        onboarded: true,
        periods: DEFAULT_PERIODS.map((period) => ({
          id: period.id,
          start: period.start,
          end: period.end,
        })),
      };
      d.timetable = [];
      d.tags = [];
      d.tasks = [];
      d.plans = [];
    });
    if (!ok) return; // store 已 toast「保存失败」；不 toast「已清空」、不改现场

    // 丢弃本页内存态；之后一律从最新 store.get() 读取
    lastCourseSig = null;
    ui.toast('已清空');
    router.navigate('home');
  }

  /* ============ 挂载、实时检查与清理 ============ */

  function checkTick() {
    if (disposed) return;
    const view = readActiveCourses();
    if (view.signature !== lastCourseSig) paintCourses(view);
  }

  function onVisibility() {
    if (!document.hidden) checkTick();
  }

  addCourseBtn.addEventListener('click', openCourseAdd);
  importBtn.addEventListener('click', handleImport);
  clearBtn.addEventListener('click', clearAll);

  paintPeriods();
  paintCourses();
  timer = setInterval(checkTick, 60000);
  document.addEventListener('visibilitychange', onVisibility);
  live = paintCourses;

  return () => {
    disposed = true;
    clearInterval(timer);
    timer = 0;
    document.removeEventListener('visibilitychange', onVisibility);
    live = null;
  };
}

/** 公开刷新：已挂载时从 store.get() 重绘今日课表并返回 true；未挂载返回 false */
export function refreshSettings() {
  if (!live) return false;
  live();
  return true;
}

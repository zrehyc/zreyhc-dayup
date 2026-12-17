// P4：记录页（本周 / 本月 / 今年，按标签聚合 done.minutes 的手写 SVG 柱状图）
// 与首页确认扩展（经 home.setCellFooter 注入可编辑抽屉正文与按钮）。
// 数据只走 store.get() / store.update()；日期 / 状态 / 时长只走 util；样式由 record.css 提供。

import { store } from '../core/store.js';
import { ui } from '../core/ui.js';
import { router } from '../core/router.js';
import { home } from './home.js';
import {
  today,
  addDays,
  weekdayOf,
  periodMinutes,
  periodRange,
  sectionLabel,
  periodState,
  pendingDue,
  planOf,
  tagOf,
} from '../core/util.js';

const CSS_ID = 'record-css';

function ensureStyle() {
  if (document.getElementById(CSS_ID)) return;
  const link = document.createElement('link');
  link.id = CSS_ID;
  link.rel = 'stylesheet';
  link.href = './styles/record.css';
  document.head.appendChild(link);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

/* ============================================================
 * 一、首页确认扩展：home.setCellFooter(fn) → { body, actions }
 * ============================================================ */

/** 从最新库里取该大节（作息表可能被设置页改过） */
function periodOf(db, periodId) {
  return (db.settings.periods || []).find((p) => p.id === periodId) || null;
}

function stateText(state, plan) {
  if (state === 'done') return `已完成 ${plan ? plan.minutes : 0} 分钟`;
  if (state === 'skipped') return '未完成';
  if (state === 'overdue') return '已过期，不再计入';
  if (state === 'pending') return '已排 · 未确认';
  return '';
}

/**
 * home.js 在打开抽屉时调用：返回 { body, actions }。
 * body 是 P4 自己持有并原地重绘的 DOM；抽屉外壳 / 关闭 / 遮罩 / Esc 仍由 ui.drawer 生成。
 * fixed / empty 返回 null，沿用 home.js 的内置只读正文。
 */
function confirmFooter(info, close) {
  if (!info || info.state === 'fixed' || info.state === 'empty') return null;

  const db = store.get();
  const period = periodOf(db, info.periodId) || info.period;
  if (!period) return null;
  const plan = planOf(db, info.date, info.periodId);
  if (!plan) return null;

  const state = periodState(period, info.date, db);
  if (state === 'fixed' || state === 'empty') return null;

  const tag = tagOf(db, plan.tagId);
  const t = today();
  const isToday = info.date === t;
  const isFuture = info.date > t;
  const isPast = info.date < t;
  const pending = state === 'pending';
  const dueNow = pending && isToday && pendingDue(period, info.date);

  // 可编辑口径：今天 pending（标签任何时间；备注仅未到结束时间）与未来已排可改；
  // 今天 done / skipped 与过去只读，只有当天 done / skipped 可互改状态。
  const canEditTag = pending && !isPast;
  const canEditNote = pending && (isFuture || (isToday && !dueNow));

  const body = el('div', 'confirm');
  const rows = el('div', 'confirm-rows');
  body.appendChild(rows);

  const addRow = (label, value) => {
    const row = el('div', 'detail-row');
    row.appendChild(el('span', 'detail-label', label));
    row.appendChild(el('span', 'detail-value', value));
    rows.appendChild(row);
    return row;
  };

  const index = (db.settings.periods || []).findIndex((p) => p.id === info.periodId);
  addRow(
    '节次',
    index >= 0 ? `${sectionLabel(index)} 节 · ${periodRange(period)}` : periodRange(period)
  );
  addRow('状态', stateText(state, plan));

  let tagBtn = null;
  if (canEditTag) {
    const row = el('div', 'detail-row confirm-row');
    row.appendChild(el('span', 'detail-label', '标签'));
    tagBtn = el('button', 'btn confirm-tag', tag ? tag.name : '未分类');
    tagBtn.type = 'button';
    tagBtn.setAttribute('aria-label', '改标签');
    tagBtn.addEventListener('click', () => chooseTag(info, tagBtn));
    row.appendChild(tagBtn);
    rows.appendChild(row);
  } else {
    addRow('标签', tag ? tag.name : '未分类');
  }

  let noteInput = null;
  if (canEditNote) {
    const row = el('div', 'detail-row confirm-row');
    row.appendChild(el('span', 'detail-label', '备注'));
    noteInput = el('input', 'input confirm-note');
    noteInput.type = 'text';
    noteInput.placeholder = '可不填';
    noteInput.setAttribute('aria-label', '备注');
    noteInput.autocomplete = 'off';
    noteInput.value = plan.note || '';
    row.appendChild(noteInput);
    rows.appendChild(row);
  } else if (plan.note) {
    addRow('备注', plan.note);
  }

  if (pending && isToday && !dueNow) {
    body.appendChild(el('p', 'confirm-hint tabular', `这节 ${period.end} 后才结束`));
  }

  const actions = [];
  if (state === 'done' && isToday) {
    actions.push({ text: '改回未完成', onClick: (c) => setStatus(info, 'skipped', c) });
  } else if (state === 'skipped' && isToday) {
    actions.push({ text: '改回完成', primary: true, onClick: (c) => setStatus(info, 'done', c) });
  } else if (pending && isToday && dueNow) {
    actions.push({ text: '未完成', onClick: (c) => setStatus(info, 'skipped', c) });
    actions.push({ text: '完成', primary: true, onClick: (c) => setStatus(info, 'done', c) });
  } else if (pending && isFuture) {
    actions.push({ text: '保存', primary: true, onClick: (c) => saveNote(info, noteInput, c) });
    actions.push({ text: '清掉这节', onClick: (c) => clearFuture(info, c) });
  } else if (pending && isToday && !dueNow) {
    actions.push({ text: '保存', primary: true, onClick: (c) => saveNote(info, noteInput, c) });
  }

  return { body, actions };
}

/** 改标签：只用 ui.picker；选中即 store.update 保存，成功原地更新按钮文字并同步首页 */
async function chooseTag(info, tagBtn) {
  const db = store.get();
  const tags = db.tags || [];
  if (!tags.length) {
    ui.toast('先加标签');
    return;
  }

  const items = tags.map((tag) => ({ label: tag.name, value: tag.id }));
  const pickerPromise = ui.picker({ title: '选标签', items });
  // 只给本次 ui.picker 的抽屉加局部类，让长标签名在列表项里换行（同 P3 做法）
  const panels = document.querySelectorAll('.mask.bottom .drawer');
  const pickerPanel = panels[panels.length - 1];
  if (pickerPanel && pickerPanel.querySelector('.picker-list')) {
    pickerPanel.classList.add('record-picker');
  }
  const picked = await pickerPromise;
  if (!picked) return;

  const fresh = store.get();
  const tag = tagOf(fresh, picked.value);
  if (!tag) return;
  const period = periodOf(fresh, info.periodId);
  if (!period) return;
  const state = periodState(period, info.date, fresh);
  if (info.date < today() || state !== 'pending') return;
  if (!planOf(fresh, info.date, info.periodId)) return;

  const ok = store.update((d) => {
    const plan = planOf(d, info.date, info.periodId);
    if (plan) plan.tagId = tag.id;
  });
  if (!ok) return; // 不关抽屉、不改显示；store 已 toast「保存失败」

  if (tagBtn.isConnected) {
    const latest = tagOf(store.get(), tag.id);
    tagBtn.textContent = latest ? latest.name : '未分类';
  }
  // 抽屉挂在 document.body 上，首页整页重绘不会动它；首页格子同步换上新标签名
  home.refresh();
}

/** 保存备注（仅今天未到结束时间 / 未来已排）：成功才关抽屉，失败保留输入与现场 */
function saveNote(info, input, close) {
  if (!input) return;
  const db = store.get();
  const period = periodOf(db, info.periodId);
  if (!period) return;
  if (info.date < today() || periodState(period, info.date, db) !== 'pending') {
    close();
    home.refresh();
    return;
  }
  const note = String(input.value || '').trim();
  let ok = false;
  try {
    ok = store.update((d) => {
      const plan = planOf(d, info.date, info.periodId);
      if (plan) plan.note = note;
    });
  } catch (e) {
    ok = false;
  }
  if (!ok) return;
  input.value = note;
  close();
  home.refresh();
}

/**
 * 状态写入：完成 / 未完成 / 当天改回。
 * 完成 → status 'done' + 当前该节 periodMinutes 快照；未完成 → status 'skipped' + minutes 0。
 * 成功后严格按 10.51a：先 close() 再 home.refresh()；失败不关抽屉、不刷新、不 toast。
 */
function setStatus(info, target, close) {
  const db = store.get();
  const period = periodOf(db, info.periodId);
  if (!period) return;
  const t = today();
  const state = periodState(period, info.date, db);
  const isToday = info.date === t;
  const exists = !!planOf(db, info.date, info.periodId);
  const due = isToday && pendingDue(period, info.date);

  let allowed = false;
  if (exists && isToday) {
    if (target === 'done') allowed = state === 'skipped' || (state === 'pending' && due);
    else allowed = state === 'done' || (state === 'pending' && due);
  }
  if (!allowed) {
    // 抽屉打开后跨了天 / 状态被改变：不写库，关掉并让首页按最新数据显示
    close();
    home.refresh();
    return;
  }

  const ok = store.update((d) => {
    const plan = planOf(d, info.date, info.periodId);
    if (!plan) return;
    if (target === 'done') {
      plan.status = 'done';
      plan.minutes = periodMinutes(periodOf(d, info.periodId) || period);
    } else {
      plan.status = 'skipped';
      plan.minutes = 0;
    }
  });
  if (!ok) return;
  close();
  home.refresh();
}

/** 清掉未来已排：直接删该条 plan；成功后 close → refresh → toast「已清掉这节」 */
function clearFuture(info, close) {
  const db = store.get();
  const period = periodOf(db, info.periodId);
  const t = today();
  const exists = !!planOf(db, info.date, info.periodId);
  const state = period ? periodState(period, info.date, db) : null;
  if (!exists || !(info.date > t) || state !== 'pending') {
    close();
    home.refresh();
    return;
  }

  const ok = store.update((d) => {
    if (!Array.isArray(d.plans)) return;
    const plan = planOf(d, info.date, info.periodId);
    if (!plan) return;
    const at = d.plans.indexOf(plan);
    if (at >= 0) d.plans.splice(at, 1);
  });
  if (!ok) return;
  close();
  home.refresh();
  ui.toast('已清掉这节');
}

/* ============================================================
 * 二、记录页：本周 / 本月 / 今年，按标签聚合 done.minutes
 * ============================================================ */

const SVG_NS = 'http://www.w3.org/2000/svg';
// SVG 用户单位（未设 viewBox，1 单位 = 1px）：FEATURE_SPEC §7 / DESIGN §5 规定柱宽 24、间隔 12
const BAR_W = 24;
const GAP = 12;
const PAD_X = 16;
const PAD_TOP = 32;
const PAD_BOTTOM = 40;
const PLOT_H = 200;
const GRID_ROWS = 4;
const LABEL_LINE_H = 14;
// 相邻柱中心距 = 柱宽 + 间隔 = 36；轴标签单行不超过 34，长标签折行而不和邻柱标签相撞
const MAX_LABEL_W = BAR_W + GAP - 2;

const RANGES = [
  { key: 'week', label: '本周', emptyTitle: '这周还没有完成的格子' },
  { key: 'month', label: '本月', emptyTitle: '这个月还没有完成的格子' },
  { key: 'year', label: '今年', emptyTitle: '今年还没有完成的格子' },
];
const EMPTY_DESC = '去排明天的课，完成后这里会按标签记下时长';
const EMPTY_ACTION = '去排明天的课';

let activeRange = 'week';

function svgNode(tag, attrs) {
  const node = document.createElementNS(SVG_NS, tag);
  if (attrs) {
    Object.keys(attrs).forEach((key) => node.setAttribute(key, String(attrs[key])));
  }
  return node;
}

/** 范围起点：本周一 / 本月 1 日 / 今年 1 月 1 日（日期计算只走 util 的 today / addDays / weekdayOf） */
function rangeStart(range, t) {
  if (range === 'week') return addDays(t, 1 - weekdayOf(t));
  if (range === 'month') return `${t.slice(0, 7)}-01`;
  return `${t.slice(0, 4)}-01-01`;
}

/**
 * 只聚合 [范围起点, 今天] 内 status === 'done' 的 plan.minutes，按 tagId 归到标签当前名字。
 * 跳过：pending / skipped、悬空 tagId、minutes 非正数（正常业务不产生的 0 分钟异常记录）。
 * 排序：minutes 降序；并列保持 db.tags 中的顺序（稳定排序）。
 */
function aggregate(db, range) {
  const t = today();
  const start = rangeStart(range, t);
  const totals = new Map();
  (db.plans || []).forEach((plan) => {
    if (!plan || plan.status !== 'done') return;
    if (!plan.date || plan.date < start || plan.date > t) return;
    const minutes = Number(plan.minutes);
    if (!Number.isFinite(minutes) || minutes <= 0) return;
    if (!tagOf(db, plan.tagId)) return;
    totals.set(plan.tagId, (totals.get(plan.tagId) || 0) + minutes);
  });

  const list = [];
  (db.tags || []).forEach((tag) => {
    if (!totals.has(tag.id)) return;
    list.push({ id: tag.id, name: tag.name, minutes: totals.get(tag.id) });
  });
  list.sort((a, b) => b.minutes - a.minutes);
  return list;
}

/** 轴标签最多 4 个字符，超出截断加「…」；按码点切，不拆代理对 */
function shortLabel(name) {
  const chars = Array.from(String(name == null ? '' : name));
  return chars.length > 4 ? `${chars.slice(0, 4).join('')}…` : chars.join('');
}

let measureCtx = null;
function labelWidth(text) {
  if (!measureCtx) {
    const tokens = getComputedStyle(document.documentElement);
    const canvas = document.createElement('canvas');
    measureCtx = canvas.getContext('2d');
    measureCtx.font = `${tokens.getPropertyValue('--fs-xs').trim()} ${tokens.getPropertyValue('--font').trim()}`;
  }
  return measureCtx.measureText(text).width;
}

/** 轴标签折行：单行放不下时按字符贪心折成多行（每行仍受柱距约束，不和其他标签重叠） */
function wrapLabel(label, maxWidth) {
  if (labelWidth(label) <= maxWidth) return [label];
  const lines = [];
  let line = '';
  Array.from(label).forEach((ch) => {
    if (line && labelWidth(line + ch) > maxWidth) {
      lines.push(line);
      line = ch;
    } else {
      line += ch;
    }
  });
  if (line) lines.push(line);
  return lines;
}

/** 手写 SVG 柱状图：网格线 → 柱身 → 柱顶纯分钟数 → 轴标签；柱子不绑定任何事件 */
function buildChart(data, rangeLabel) {
  const n = data.length;
  const width = PAD_X * 2 + n * BAR_W + (n - 1) * GAP;
  const height = PAD_TOP + PLOT_H + PAD_BOTTOM;
  const baseline = PAD_TOP + PLOT_H;
  const max = data.reduce((m, item) => Math.max(m, item.minutes), 0) || 1;

  const svg = svgNode('svg', {
    class: 'record-chart',
    width,
    height,
    role: 'img',
    'aria-label': `${rangeLabel}按标签统计的完成分钟数柱状图`,
  });

  for (let i = 0; i <= GRID_ROWS; i += 1) {
    const y = baseline - (PLOT_H * i) / GRID_ROWS;
    svg.appendChild(
      svgNode('line', { class: 'record-grid', x1: 0, x2: '100%', y1: y, y2: y })
    );
  }

  data.forEach((item, i) => {
    const x = PAD_X + i * (BAR_W + GAP);
    const h = (item.minutes / max) * PLOT_H;
    const y = baseline - h;
    const cx = x + BAR_W / 2;

    svg.appendChild(svgNode('rect', { class: 'record-bar', x, y, width: BAR_W, height: h }));

    const value = svgNode('text', {
      class: 'record-value',
      x: cx,
      y: y - 6,
      'text-anchor': 'middle',
    });
    value.textContent = String(item.minutes);
    svg.appendChild(value);

    const axis = svgNode('text', {
      class: 'record-axis',
      x: cx,
      y: baseline + 19,
      'text-anchor': 'middle',
    });
    axis.textContent = shortLabel(item.name);
    const lines = wrapLabel(axis.textContent, MAX_LABEL_W);
    if (lines.length > 1) {
      axis.textContent = '';
      lines.forEach((line, li) => {
        const tspan = svgNode('tspan', { x: cx, dy: li === 0 ? 0 : LABEL_LINE_H });
        tspan.textContent = line;
        axis.appendChild(tspan);
      });
    }
    svg.appendChild(axis);
  });

  return svg;
}

export function renderRecord(container) {
  ensureStyle();

  const root = el('div', 'record');
  const topbar = el('header', 'topbar');
  topbar.appendChild(el('h1', 'topbar-title', '记录'));

  const main = el('div', 'record-main');
  const ranges = el('div', 'record-ranges');
  ranges.setAttribute('role', 'group');
  ranges.setAttribute('aria-label', '统计范围');
  const panel = el('section', 'record-panel');
  panel.setAttribute('aria-live', 'polite');

  const buttons = new Map();
  RANGES.forEach((def) => {
    const btn = el('button', 'btn record-range', def.label);
    btn.type = 'button';
    btn.dataset.range = def.key;
    btn.addEventListener('click', () => {
      if (activeRange === def.key) return;
      activeRange = def.key;
      paint();
    });
    buttons.set(def.key, btn);
    ranges.appendChild(btn);
  });

  main.append(ranges, panel);
  root.append(topbar, main);
  container.appendChild(root);

  function paint() {
    buttons.forEach((btn, key) => {
      btn.setAttribute('aria-pressed', key === activeRange ? 'true' : 'false');
    });
    const def = RANGES.find((r) => r.key === activeRange) || RANGES[0];
    const db = store.get();
    const data = aggregate(db, def.key);
    panel.classList.toggle('is-empty', !data.length);
    panel.replaceChildren();

    if (!data.length) {
      panel.appendChild(
        ui.emptyState({
          title: def.emptyTitle,
          desc: EMPTY_DESC,
          actionText: EMPTY_ACTION,
          onAction: () => router.navigate('schedule'),
        })
      );
      return;
    }

    const scroll = el('div', 'record-scroll');
    scroll.appendChild(buildChart(data, def.label));
    panel.appendChild(scroll);
  }

  paint();
}

ensureStyle();
home.setCellFooter(confirmFooter);

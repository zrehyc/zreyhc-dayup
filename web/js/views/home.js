// 首页 · 大课表：7 大节竖排、五色状态、[今天]◀▶ 切日、提示条三段优先级、当前节 2px 琥珀外框、
// 时间跳变刷新、点格子抽屉；并暴露 home.setCellFooter(fn) 给 P4 挂按钮 / 自定义抽屉正文。
// 依据 FEATURE_SPEC.md 第 4 节；状态判定只走 util.periodState，本文件不写第二份、不自己 new Date()。

import {
  today,
  addDays,
  dateLabel,
  periodRange,
  sectionLabel,
  periodState,
  pendingDue,
  currentPeriod,
  planOf,
  tagOf,
  activeFixed,
  startAtPassed,
} from '../core/util.js';
import { store } from '../core/store.js';
import { ui } from '../core/ui.js';
import { router } from '../core/router.js';

const CSS_ID = 'home-css';

const STATE_TEXT = {
  fixed: '固定课',
  done: '已完成',
  skipped: '未完成',
  pending: '已排 · 未确认',
  overdue: '已过期，不再计入',
  empty: '空闲',
};

let viewDate = null; // 当前看的是哪一天（切页回来保持）
let cellFooter = null; // P4 通过 home.setCellFooter(fn) 注册
let live = null; // 已挂载首页的句柄（home.refresh() 用，cleanup 时置空）

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function ensureStyle() {
  if (document.getElementById(CSS_ID)) return;
  const link = document.createElement('link');
  link.id = CSS_ID;
  link.rel = 'stylesheet';
  link.href = './styles/home.css';
  document.head.appendChild(link);
}

/** 提示条文案：三段优先级，只读 tasks（FEATURE_SPEC 4.2 / 10.41） */
function tipText(db) {
  const t = today();
  const undone = (db.tasks || []).filter((task) => !task.done);
  const dueCount = undone.filter((task) => task.dueDate && task.dueDate <= t).length;
  const arrived = undone
    .filter(startAtPassed)
    .sort((a, b) => (a.startAt < b.startAt ? -1 : a.startAt > b.startAt ? 1 : 0));

  if (arrived.length) {
    const first = arrived[0];
    return `▸ ${first.title} ${first.startAt.slice(11, 16)} · 今天 ${dueCount} 件`;
  }
  if (dueCount > 0) return `▸ 今天 ${dueCount} 件截止`;
  return null;
}

/** 当前节 id（只在看今天时才有意义） */
function currentIdOf(db) {
  const cur = currentPeriod(db.settings.periods);
  return cur ? cur.id : null;
}

export function renderHome(container) {
  ensureStyle();
  if (!viewDate) viewDate = today();

  const root = el('div', 'home');
  container.appendChild(root);

  const cellMap = new Map(); // periodId -> { el, period, index }
  let lastToday = today();
  let lastCurrentId = null;
  let timer = 0;

  /** 画一格：状态、左列小节号 + 时间、主文字 / 地点 / 备注 / 待确认角标 */
  function fillCell(cellEl, db, period, index) {
    const dateStr = viewDate;
    const state = periodState(period, dateStr, db);
    const isToday = dateStr === today();
    const fixed = activeFixed(db, dateStr, period.id);
    const plan = planOf(db, dateStr, period.id);
    const tag = tagOf(db, plan && plan.tagId);
    const isCurrent = isToday && currentIdOf(db) === period.id;

    cellEl.className = `cell state-${state}${isCurrent ? ' is-current' : ''}`;
    cellEl.replaceChildren();

    const timeCol = el('span', 'cell-time');
    timeCol.appendChild(el('span', 'cell-sections tabular', sectionLabel(index)));
    timeCol.appendChild(el('span', 'cell-start tabular', period.start));
    cellEl.appendChild(timeCol);

    const main = el('span', 'cell-main');
    const line1 = el('span', 'cell-line');
    if (state === 'empty') {
      line1.appendChild(el('span', 'cell-title', '自习 · 未安排'));
    } else if (state === 'fixed') {
      line1.appendChild(el('span', 'cell-title', fixed ? fixed.name : '固定课'));
      if (fixed && fixed.room) line1.appendChild(el('span', 'cell-room', fixed.room));
    } else {
      line1.appendChild(el('span', 'cell-title', tag ? tag.name : '未分类'));
    }
    main.appendChild(line1);

    const note = plan && plan.note ? plan.note : '';
    const needBadge = state === 'pending' && isToday && pendingDue(period, dateStr);
    if (note || needBadge) {
      const line2 = el('span', 'cell-line line2');
      if (note) line2.appendChild(el('span', 'cell-note', note));
      if (needBadge) line2.appendChild(el('span', 'badge', '待确认'));
      main.appendChild(line2);
    }

    cellEl.appendChild(main);
    cellEl.dataset.period = period.id;
    cellEl.setAttribute(
      'aria-label',
      `${sectionLabel(index)} 节 ${period.start}–${period.end} ${STATE_TEXT[state]}`
    );
  }

  /** 只重画一格（跨节时用，避免整页重渲染） */
  function refreshCell(periodId) {
    const hit = cellMap.get(periodId);
    if (!hit) return;
    const db = store.get();
    fillCell(hit.el, db, hit.period, hit.index);
  }

  function openDetail(period, index) {
    const db = store.get();
    const dateStr = viewDate;
    const state = periodState(period, dateStr, db);
    const fixed = activeFixed(db, dateStr, period.id);
    const plan = planOf(db, dateStr, period.id);
    const tag = tagOf(db, plan && plan.tagId);

    const defaultBody = el('div', 'detail');
    const addRow = (label, value) => {
      if (!value) return;
      const row = el('div', 'detail-row');
      row.appendChild(el('span', 'detail-label', label));
      row.appendChild(el('span', 'detail-value', value));
      defaultBody.appendChild(row);
    };

    addRow('节次', `${sectionLabel(index)} 节 · ${periodRange(period)}`);
    addRow('状态', STATE_TEXT[state]);
    if (state === 'fixed' && fixed) {
      addRow('课程', fixed.name);
      addRow('地点', fixed.room);
    } else if (state !== 'empty') {
      addRow('标签', tag ? tag.name : '未分类');
      addRow('备注', plan ? plan.note : '');
      if (state === 'done' && plan) addRow('计入', `${plan.minutes} 分钟`);
    }

    const info = {
      date: dateStr,
      periodId: period.id,
      state,
      plan,
      fixed,
      tag,
      period,
    };

    // P4 扩展点：fn(cellInfo, close) 可返回
    //   · 按钮数组：只接管 actions，正文仍用内置只读详情（兼容旧写法）
    //   · { body, actions }：body 为 DOM 节点时替换正文（P4 持有并原地重绘），actions 同上
    // 未注册 / 返回空时：内置只读正文 + 无按钮（ui.drawer 自带「关闭」）。
    let handle = null;
    const closeProxy = () => {
      if (handle) handle.close();
    };
    const footer = typeof cellFooter === 'function' ? cellFooter(info, closeProxy) : null;
    let body = defaultBody;
    let actions = [];
    if (Array.isArray(footer)) {
      actions = footer;
    } else if (footer && typeof footer === 'object') {
      actions = Array.isArray(footer.actions) ? footer.actions : [];
      if (footer.body instanceof Node) body = footer.body;
    }
    handle = ui.drawer({ title: '这一节', body, actions });
  }

  function buildTopbar() {
    const bar = el('header', 'topbar');
    bar.appendChild(el('div', 'topbar-title', dateLabel(viewDate)));

    const actions = el('div', 'topbar-actions');
    if (viewDate !== today()) {
      const backToday = el('button', 'btn-text', '今天');
      backToday.type = 'button';
      backToday.addEventListener('click', () => {
        viewDate = today();
        render();
      });
      actions.appendChild(backToday);
    }

    const prev = el('button', 'btn-text', '◀');
    prev.type = 'button';
    prev.setAttribute('aria-label', '前一天');
    prev.addEventListener('click', () => {
      viewDate = addDays(viewDate, -1);
      render();
    });
    actions.appendChild(prev);

    const next = el('button', 'btn-text', '▶');
    next.type = 'button';
    next.setAttribute('aria-label', '后一天');
    next.addEventListener('click', () => {
      viewDate = addDays(viewDate, 1);
      render();
    });
    actions.appendChild(next);

    bar.appendChild(actions);
    return bar;
  }

  function render() {
    const db = store.get();
    const periods = db.settings.periods;

    root.replaceChildren();
    cellMap.clear();
    root.appendChild(buildTopbar());

    const tip = tipText(db);
    if (tip) {
      const tipBtn = el('button', 'tip', tip);
      tipBtn.type = 'button';
      tipBtn.addEventListener('click', () => router.navigate('task'));
      root.appendChild(tipBtn);
    }

    if (!periods.length) {
      root.appendChild(
        ui.emptyState({
          title: '还没有作息表，先去设置加一节',
          desc: '设置页会带默认的 7 大节',
          actionText: '去设置',
          onAction: () => router.navigate('settings'),
        })
      );
      return;
    }

    const wrap = el('div', 'cells');
    periods.forEach((period, index) => {
      const cell = el('button', 'cell');
      cell.type = 'button';
      fillCell(cell, db, period, index);
      cell.addEventListener('click', () => {
        const fresh = store.get();
        const state = periodState(period, viewDate, fresh);
        if (state === 'empty') return; // 空格点了没反应（10.43）
        openDetail(period, index);
      });
      wrap.appendChild(cell);
      cellMap.set(period.id, { el: cell, period, index });
    });
    root.appendChild(wrap);

    lastToday = today();
    lastCurrentId = currentIdOf(db);
  }

  /** 每 60 秒 / 回前台：日期变了整页重渲染；只跨节则刷新受影响的两格 */
  function tick() {
    const t = today();
    if (t !== lastToday) {
      render();
      return;
    }
    const db = store.get();
    const curId = currentIdOf(db);
    if (curId === lastCurrentId) return;

    if (lastCurrentId) refreshCell(lastCurrentId); // 刚离开的节：去框 + 补「待确认」角标
    if (curId) refreshCell(curId); // 刚进入的节：加琥珀框
    lastCurrentId = curId;
  }

  function onVisible() {
    if (document.visibilityState === 'visible') tick();
  }

  live = { render, refreshCell };
  render();
  timer = setInterval(tick, 60000);
  document.addEventListener('visibilitychange', onVisible);

  // 清理：切到别的 tab 时必须停掉定时器，避免叠加（10.40）
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onVisible);
    live = null;
  };
}

/**
 * P4 的唯一扩展点：注册抽屉内容。
 * fn(cellInfo, close) 返回：
 *   - [{text, primary, onClick}] 或 null：只接管底部按钮（正文保持内置只读详情）；
 *   - { body, actions }：body 为 DOM 节点时替换正文，actions 同上（可省略）。
 */
export function setCellFooter(fn) {
  cellFooter = typeof fn === 'function' ? fn : null;
}

/** 公开刷新：已挂载时按当前 viewDate 重读 store.get() 整页重绘；未挂载返回 false，不报错 */
export function refresh() {
  if (!live) return false;
  live.render();
  return true;
}

export const home = { render: renderHome, setCellFooter, refresh };

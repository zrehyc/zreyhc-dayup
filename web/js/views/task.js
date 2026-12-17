// P5：任务页（严格任务 CRUD、到点置顶、截止排序、逾期标红、实时轻量检查）。
// 数据只走 store.get() / store.update()；日期 / 现在 / 到点判断只用 util；样式由 task.css 提供。

import { store } from '../core/store.js';
import { ui } from '../core/ui.js';
import { today, uid, startAtPassed, cmpDate } from '../core/util.js';

const CSS_ID = 'task-css';
const DUE_RE = /^\d{4}-\d{2}-\d{2}$/;

function ensureStyle() {
  if (document.getElementById(CSS_ID)) return;
  const link = document.createElement('link');
  link.id = CSS_ID;
  link.rel = 'stylesheet';
  link.href = './styles/task.css';
  document.head.appendChild(link);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

/** 截止只到日：今天「今天截止」；同年「MM.DD 截止」；跨年「YYYY.MM.DD 截止」 */
function dueLabel(task, t) {
  const due = task.dueDate || '';
  if (!due) return '';
  if (due === t) return '今天截止';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(due);
  if (!match) return `${due} 截止`;
  if (match[1] === t.slice(0, 4)) return `${match[2]}.${match[3]} 截止`;
  return `${match[1]}.${match[2]}.${match[3]} 截止`;
}

/**
 * 从最新库算一次渲染快照：
 * ① 未完成且 startAt 已到 → 置顶组，startAt 升序；
 * ② 其余未完成 → dueDate 升序；
 * ③ 已完成沉底；三组内部并列都保持 store.tasks 原顺序。
 */
function computeView() {
  const db = store.get();
  const t = today();
  const items = (db.tasks || []).map((task, order) => ({
    task,
    order,
    pinned: task.done !== true && startAtPassed(task),
    overdue: task.done !== true && !!task.dueDate && task.dueDate < t,
  }));

  const pinned = [];
  const rest = [];
  const done = [];
  items.forEach((item) => {
    if (item.task.done === true) done.push(item);
    else if (item.pinned) pinned.push(item);
    else rest.push(item);
  });

  pinned.sort((a, b) => {
    const sa = a.task.startAt || '';
    const sb = b.task.startAt || '';
    if (sa !== sb) return sa < sb ? -1 : 1;
    return a.order - b.order;
  });
  rest.sort((a, b) => cmpDate(a.task.dueDate || '', b.task.dueDate || '') || a.order - b.order);

  const ordered = pinned.concat(rest, done);
  const signature = JSON.stringify([
    t,
    ordered.map((item) => [
      item.task.id,
      item.order,
      item.pinned,
      item.overdue,
      item.task.title,
      item.task.startAt,
      item.task.dueDate,
      item.task.done,
    ]),
  ]);
  return { t, ordered, signature };
}

export function renderTask(container) {
  ensureStyle();

  const root = el('div', 'task');
  const topbar = el('header', 'topbar');
  topbar.appendChild(el('h1', 'topbar-title', '任务'));

  const actions = el('div', 'topbar-actions');
  const newBtn = el('button', 'btn task-new', '+ 新任务');
  newBtn.type = 'button';
  actions.appendChild(newBtn);
  topbar.appendChild(actions);

  const body = el('div', 'task-body');
  root.append(topbar, body);
  container.appendChild(root);

  let disposed = false;
  let timer = 0;
  let lastSig = '';

  function paint(view) {
    if (disposed) return;
    const next = view || computeView();
    lastSig = next.signature;
    body.replaceChildren();

    if (!next.ordered.length) {
      body.appendChild(
        ui.emptyState({
          title: '还没有任务，加一个『交算法作业』',
          actionText: '加一个',
          onAction: () => openEditor(null),
        })
      );
      return;
    }

    const list = el('ul', 'task-list');
    next.ordered.forEach((item) => list.appendChild(buildRow(item, next.t)));
    body.appendChild(list);
  }

  function buildRow(item, t) {
    const task = item.task;
    const li = el(
      'li',
      `task-item${item.pinned ? ' is-pinned' : ''}${task.done === true ? ' is-done' : ''}`
    );

    const check = el('label', 'task-check');
    const checkbox = el('input', 'task-checkbox');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done === true;
    checkbox.setAttribute('aria-label', `完成：${task.title || '未命名任务'}`);
    checkbox.addEventListener('change', () => toggleDone(task.id, checkbox));
    check.appendChild(checkbox);
    const box = el('span', 'task-box');
    box.setAttribute('aria-hidden', 'true');
    check.appendChild(box);
    li.appendChild(check);

    const openBtn = el('button', 'task-open');
    openBtn.type = 'button';
    const title = el('span', 'task-title', task.title || '未命名任务');
    const dueText = dueLabel(task, t);
    const due = el('span', `task-due tabular${item.overdue ? ' is-overdue' : ''}`, dueText);
    openBtn.append(title, due);
    openBtn.setAttribute(
      'aria-label',
      `${task.title || '未命名任务'}，${dueText}，${task.done === true ? '已完成' : '未完成'}，点开编辑`
    );
    openBtn.addEventListener('click', () => openEditor(task.id));
    li.appendChild(openBtn);
    return li;
  }

  function toggleDone(taskId, checkbox) {
    const desired = checkbox.checked;
    const ok = store.update((d) => {
      const target = (d.tasks || []).find((item) => item.id === taskId);
      if (target) target.done = desired;
    });
    if (!ok) {
      checkbox.checked = !desired;
      return;
    }
    paint();
  }

  function openEditor(taskId) {
    if (disposed) return;
    let editing = null;
    if (taskId != null) {
      const db = store.get();
      editing = (db.tasks || []).find((item) => item.id === taskId) || null;
      if (!editing) {
        paint();
        return;
      }
    }
    const editingId = editing ? editing.id : null;

    const form = el('div', 'task-form');

    const titleInput = el('input', 'input task-input');
    titleInput.type = 'text';
    titleInput.placeholder = '比如：交算法作业';
    titleInput.autocomplete = 'off';
    titleInput.setAttribute('aria-label', '任务名称');
    titleInput.value = editing ? editing.title : '';
    const titleField = el('label', 'task-field');
    titleField.appendChild(el('span', 'task-field-label', '任务名称'));
    titleField.appendChild(titleInput);

    const startInput = el('input', 'input task-input tabular');
    startInput.type = 'datetime-local';
    startInput.step = '60';
    startInput.setAttribute('aria-label', '开始时间（可不填）');
    startInput.value = editing && editing.startAt ? String(editing.startAt).slice(0, 16) : '';
    const startField = el('label', 'task-field');
    startField.appendChild(el('span', 'task-field-label', '开始时间（可不填）'));
    startField.appendChild(startInput);

    const dueInput = el('input', 'input task-input tabular');
    dueInput.type = 'date';
    dueInput.setAttribute('aria-label', '截止日期');
    dueInput.value = editing ? editing.dueDate || '' : '';
    const dueField = el('label', 'task-field');
    dueField.appendChild(el('span', 'task-field-label', '截止日期'));
    dueField.appendChild(dueInput);

    form.append(titleField, startField, dueField);

    function saveForm(close) {
      const title = titleInput.value.trim();
      if (!title) {
        ui.toast('任务名不能为空');
        titleInput.focus();
        return;
      }
      const dueDate = dueInput.value;
      if (!DUE_RE.test(dueDate)) {
        ui.toast('选一下截止日期');
        dueInput.focus();
        return;
      }
      const startRaw = startInput.value;
      const startAt = startRaw ? startRaw.slice(0, 16) : null;

      if (editingId != null) {
        const exists = (store.get().tasks || []).some((item) => item.id === editingId);
        if (!exists) {
          close();
          paint();
          return;
        }
        const ok = store.update((d) => {
          const target = (d.tasks || []).find((item) => item.id === editingId);
          if (!target) return;
          target.title = title;
          target.startAt = startAt;
          target.dueDate = dueDate;
        });
        if (!ok) return;
      } else {
        const id = uid('t');
        const ok = store.update((d) => {
          if (!Array.isArray(d.tasks)) d.tasks = [];
          d.tasks.push({ id, title, startAt, dueDate, done: false });
        });
        if (!ok) return;
      }
      close();
      paint();
    }

    async function confirmDelete(close) {
      const yes = await ui.confirm({
        title: '删除任务',
        message: '删掉后就找不回来了，确定？',
        okText: '删除',
        cancelText: '取消',
      });
      if (!yes || disposed) return;
      const exists = (store.get().tasks || []).some((item) => item.id === editingId);
      if (!exists) {
        close();
        paint();
        return;
      }
      const ok = store.update((d) => {
        if (!Array.isArray(d.tasks)) return;
        const index = d.tasks.findIndex((item) => item.id === editingId);
        if (index >= 0) d.tasks.splice(index, 1);
      });
      if (!ok) return;
      close();
      paint();
    }

    const drawerActions =
      editingId != null
        ? [
            { text: '保存', primary: true, onClick: (close) => saveForm(close) },
            { text: '删除任务', onClick: (close) => confirmDelete(close) },
          ]
        : [{ text: '保存', primary: true, onClick: (close) => saveForm(close) }];

    ui.drawer({
      title: editingId != null ? '编辑任务' : '新任务',
      body: form,
      actions: drawerActions,
    });
    titleInput.focus();
    if (editing) titleInput.select();
  }

  function checkTick() {
    if (disposed) return;
    const view = computeView();
    if (view.signature !== lastSig) paint(view);
  }

  function onVisibility() {
    if (!document.hidden) checkTick();
  }

  newBtn.addEventListener('click', () => openEditor(null));
  paint();
  timer = setInterval(checkTick, 60000);
  document.addEventListener('visibilitychange', onVisibility);

  return () => {
    disposed = true;
    clearInterval(timer);
    timer = 0;
    document.removeEventListener('visibilitychange', onVisibility);
  };
}

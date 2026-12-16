// 日程安排页：固定面向明天，逐张发卡填写 pending plan，并提供标签池新增与改名。

import { store } from '../core/store.js';
import { ui } from '../core/ui.js';
import {
  today,
  addDays,
  activeFixed,
  planOf,
  tagOf,
  uid,
  periodRange,
} from '../core/util.js';

const CSS_ID = 'schedule-css';

function ensureStyle() {
  if (document.getElementById(CSS_ID)) return;
  const link = document.createElement('link');
  link.id = CSS_ID;
  link.rel = 'stylesheet';
  link.href = './styles/schedule.css';
  document.head.appendChild(link);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

export function renderSchedule(container) {
  ensureStyle();

  const tomorrow = addDays(today(), 1);
  const initialDb = store.get();
  const initialPeriods = initialDb.settings.periods || [];
  const queue = initialPeriods.filter(
    (period) => !activeFixed(initialDb, tomorrow, period.id) && !planOf(initialDb, tomorrow, period.id)
  );
  const M = queue.length;

  let index = 0;
  let lastDone = false;
  let draft = { tagId: null, note: '' };
  let cardRefs = null;
  let disposed = false;

  const root = el('div', 'schedule');
  container.appendChild(root);

  const topbar = el('header', 'topbar');
  topbar.appendChild(el('h1', 'topbar-title', '日程安排 · 明天'));

  const main = el('div', 'schedule-main');
  const cardArea = el('section', 'schedule-card-area');
  const progress = el('p', 'schedule-progress tabular');
  progress.setAttribute('aria-live', 'polite');
  const pool = el('section', 'tag-pool');
  main.append(cardArea, progress, pool);
  root.append(topbar, main);

  function getProgress() {
    const db = store.get();
    const periods = db.settings.periods || [];
    let x = 0;
    let y = 0;
    periods.forEach((period) => {
      if (activeFixed(db, tomorrow, period.id)) return;
      y += 1;
      if (planOf(db, tomorrow, period.id)) x += 1;
    });
    return { x, y, totalPeriods: periods.length };
  }

  function refreshProgress() {
    const { x, y } = getProgress();
    progress.textContent = `已排 ${x} / ${y} 格`;
  }

  function loadDraft(periodId) {
    const db = store.get();
    const plan = planOf(db, tomorrow, periodId);
    draft = {
      tagId: plan && plan.tagId ? plan.tagId : null,
      note: plan ? plan.note : '',
    };
  }

  function syncTagButton() {
    if (!cardRefs) return;
    const db = store.get();
    const tag = draft.tagId ? tagOf(db, draft.tagId) : null;
    cardRefs.tagBtn.textContent = tag ? tag.name : '选标签';
  }

  function syncButtons() {
    if (!cardRefs) return;
    const isLast = index === M - 1;
    cardRefs.prevBtn.disabled = index === 0;
    cardRefs.skipBtn.disabled = isLast && lastDone;
  }

  async function chooseTag() {
    if (!cardRefs || index >= M) return;
    const periodId = queue[index].id;
    const db = store.get();
    const items = (db.tags || []).map((tag) => ({ label: tag.name, value: tag.id }));
    const pickerPromise = ui.picker({ title: '选标签', items });
    const panels = document.querySelectorAll('.mask.bottom .drawer');
    const pickerPanel = panels[panels.length - 1];
    if (pickerPanel && pickerPanel.querySelector('.picker-list')) {
      pickerPanel.classList.add('schedule-picker');
    }
    const picked = await pickerPromise;
    if (disposed || !picked || !cardRefs || index >= M || queue[index].id !== periodId) return;
    const tag = tagOf(store.get(), picked.value);
    if (!tag) return;
    draft.tagId = tag.id;
    syncTagButton();
  }

  function openTagEditor(tagId) {
    const db = store.get();
    const tags = db.tags || [];
    let editing = null;
    if (tagId != null) {
      editing = tags.find((tag) => tag.id === tagId) || null;
      if (!editing) {
        renderPool();
        return;
      }
    }

    const body = el('div', 'tag-form');
    const input = el('input', 'input tag-form-input');
    input.type = 'text';
    input.placeholder = '标签名';
    input.setAttribute('aria-label', '标签名');
    input.autocomplete = 'off';
    input.value = editing ? editing.name : '';
    body.appendChild(input);

    function save(close) {
      const name = input.value.trim();
      if (!name) {
        ui.toast('标签不能为空');
        input.focus();
        return;
      }

      const fresh = store.get();
      const list = fresh.tags || [];
      if (tagId != null && !list.some((tag) => tag.id === tagId)) {
        ui.toast('标签不存在');
        return;
      }
      const duplicated = list.some(
        (tag) => tag.id !== tagId && String(tag.name || '').trim() === name
      );
      if (duplicated) {
        ui.toast('标签已存在');
        input.focus();
        return;
      }

      let ok = false;
      if (tagId != null) {
        ok = store.update((d) => {
          const target = (d.tags || []).find((tag) => tag.id === tagId);
          if (target) target.name = name;
        });
      } else {
        ok = store.update((d) => {
          d.tags.push({ id: uid('g'), name });
        });
      }
      if (!ok) return;

      ui.toast(tagId != null ? '标签已改名' : '标签已添加');
      renderPool();
      if (cardRefs) {
        syncTagButton();
      } else if (M > 0) {
        renderCardArea();
      }
      close();
    }

    const handle = ui.drawer({
      title: tagId != null ? '改名标签' : '新增标签',
      body,
      actions: [{ text: '保存', primary: true, onClick: save }],
    });
    if (disposed) {
      handle.close();
      return;
    }
    input.focus();
    if (editing) input.select();
  }

  function renderPool() {
    const db = store.get();
    const tags = db.tags || [];
    pool.replaceChildren();
    pool.appendChild(el('h2', 'tag-pool-title', '标签池'));

    if (!tags.length) {
      pool.appendChild(el('p', 'tag-pool-empty', '还没有标签'));
    } else {
      const list = el('ul', 'tag-pool-list');
      tags.forEach((tag) => {
        const row = el('li', 'tag-pool-row');
        row.appendChild(el('span', 'tag-pool-name', tag.name));
        const rename = el('button', 'btn-text tag-pool-rename', '改名');
        rename.type = 'button';
        rename.addEventListener('click', () => openTagEditor(tag.id));
        row.appendChild(rename);
        list.appendChild(row);
      });
      pool.appendChild(list);
    }

    const add = el('button', 'btn tag-pool-add', '+ 新标签');
    add.type = 'button';
    add.addEventListener('click', () => openTagEditor(null));
    pool.appendChild(add);
  }

  function handleSkip() {
    if (index >= M) return;
    const isLast = index === M - 1;
    if (isLast && lastDone) return;

    if (!isLast) {
      showCard(index + 1);
      return;
    }

    lastDone = true;
    loadDraft(queue[index].id);
    renderCard();
    refreshProgress();
    ui.toast('明天排好了');
  }

  function handleFill() {
    if (index >= M) return;
    const db = store.get();
    if (!(db.tags || []).length) {
      ui.toast('先加标签');
      return;
    }
    const selectedTag = draft.tagId ? tagOf(db, draft.tagId) : null;
    if (!selectedTag) {
      ui.toast('先选标签');
      return;
    }

    const period = queue[index];
    const tagId = selectedTag.id;
    const note = String(draft.note || '').trim();
    const isLast = index === M - 1;
    const ok = store.update((d) => {
      const existing = planOf(d, tomorrow, period.id);
      if (existing) {
        existing.tagId = tagId;
        existing.note = note;
      } else {
        d.plans.push({
          id: uid('pl'),
          date: tomorrow,
          periodId: period.id,
          tagId,
          note,
          status: 'pending',
          minutes: 0,
        });
      }
    });
    if (!ok) return;

    draft.note = note;
    if (isLast) {
      const firstFinish = !lastDone;
      if (firstFinish) lastDone = true;
      if (cardRefs) {
        cardRefs.noteInput.value = note;
        syncTagButton();
        syncButtons();
      }
      refreshProgress();
      if (firstFinish) ui.toast('明天排好了');
      return;
    }

    showCard(index + 1);
    refreshProgress();
  }

  function renderCard() {
    cardRefs = null;
    cardArea.replaceChildren();
    if (M === 0 || !queue[index]) return;

    const db = store.get();
    if (!(db.tags || []).length) return;

    const period = queue[index];
    const card = el('article', 'schedule-card');
    card.appendChild(
      el(
        'p',
        'schedule-card-head tabular',
        `第 ${index + 1} / ${M} 张 · ${periodRange(period)}`
      )
    );

    const tagField = el('div', 'schedule-field');
    tagField.appendChild(el('span', 'schedule-label', '标签'));
    const tagBtn = el('button', 'btn schedule-tag-btn');
    tagBtn.type = 'button';
    tagBtn.setAttribute('aria-label', '选择标签');
    tagField.appendChild(tagBtn);
    card.appendChild(tagField);

    const noteField = el('div', 'schedule-field');
    noteField.appendChild(el('span', 'schedule-label', '备注'));
    const noteInput = el('input', 'input schedule-note');
    noteInput.type = 'text';
    noteInput.placeholder = '可不填';
    noteInput.setAttribute('aria-label', '备注');
    noteInput.autocomplete = 'off';
    noteInput.value = draft.note || '';
    noteField.appendChild(noteInput);
    card.appendChild(noteField);

    const actions = el('div', 'schedule-actions');
    const prevBtn = el('button', 'btn', '上一张');
    prevBtn.type = 'button';
    const skipBtn = el('button', 'btn', '跳过');
    skipBtn.type = 'button';
    const fillBtn = el('button', 'btn primary', '填上');
    fillBtn.type = 'button';
    actions.append(prevBtn, skipBtn, fillBtn);
    card.appendChild(actions);

    cardRefs = { tagBtn, noteInput, prevBtn, skipBtn, fillBtn };
    syncTagButton();
    syncButtons();

    tagBtn.addEventListener('click', chooseTag);
    noteInput.addEventListener('input', () => {
      draft.note = noteInput.value;
    });
    prevBtn.addEventListener('click', () => {
      if (index <= 0) return;
      showCard(index - 1);
    });
    skipBtn.addEventListener('click', handleSkip);
    fillBtn.addEventListener('click', handleFill);

    cardArea.appendChild(card);
  }

  function showCard(nextIndex) {
    if (nextIndex < 0 || nextIndex >= M) return;
    index = nextIndex;
    loadDraft(queue[index].id);
    renderCard();
  }

  function renderCardArea() {
    cardRefs = null;
    cardArea.replaceChildren();

    if (M === 0) {
      const { x, y, totalPeriods } = getProgress();
      if (!totalPeriods) {
        cardArea.appendChild(
          ui.emptyState({
            title: '还没有作息表，没有可排的节',
            desc: '先有作息表，才能排明天的自习',
          })
        );
        return;
      }
      if (y === 0) {
        cardArea.appendChild(
          ui.emptyState({
            title: '明天全是固定课，没有可排的自习',
            desc: '明天没有空出来的节，不用安排自习',
          })
        );
        return;
      }
      cardArea.appendChild(
        ui.emptyState({
          title: '明天排好了',
          desc: `已排 ${x} / ${y} 格，没有待填的空格`,
        })
      );
      return;
    }

    const db = store.get();
    if (!(db.tags || []).length) {
      cardArea.appendChild(
        ui.emptyState({
          title: '还没有标签，先加一个',
          desc: '加好标签，再回来排明天的自习',
          actionText: '加标签',
          onAction: () => openTagEditor(null),
        })
      );
      return;
    }

    renderCard();
  }

  renderPool();
  refreshProgress();
  renderCardArea();

  return () => {
    disposed = true;
    cardRefs = null;
  };
}

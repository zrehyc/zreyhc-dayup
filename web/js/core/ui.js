// 通用 UI：toast / confirm / emptyState / drawer / picker。
// 契约见 FEATURE_SPEC.md 2.3：P3/P4/P5 一律调用这里的抽屉与选择器，不许各页自绘 DOM。

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

let openCount = 0;

function lockScroll() {
  openCount += 1;
  if (openCount === 1) document.body.style.overflow = 'hidden';
}

function unlockScroll() {
  openCount = Math.max(0, openCount - 1);
  if (openCount === 0) document.body.style.overflow = '';
}

/* —— toast：同屏只一条，2 秒消失 —— */
let toastEl = null;
let toastTimer = 0;

export function toast(msg) {
  if (toastEl) toastEl.remove();
  clearTimeout(toastTimer);

  toastEl = el('div', 'toast', String(msg));
  toastEl.setAttribute('role', 'status');
  document.body.appendChild(toastEl);

  toastTimer = setTimeout(() => {
    if (toastEl) {
      toastEl.remove();
      toastEl = null;
    }
  }, 2000);
}

/* —— confirm：Promise<boolean>；点遮罩 = 取消 —— */
export function confirmDialog(options = {}) {
  const {
    title = '',
    message = '',
    okText = '确定',
    cancelText = '取消',
  } = options;

  return new Promise((resolve) => {
    const mask = el('div', 'mask');
    const box = el('div', 'dialog');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');

    if (title) box.appendChild(el('h2', 'dialog-title', title));
    if (message) box.appendChild(el('p', 'dialog-body', message));

    const actions = el('div', 'dialog-actions');
    const cancel = el('button', 'btn', cancelText);
    cancel.type = 'button';
    const ok = el('button', 'btn primary', okText);
    ok.type = 'button';
    actions.appendChild(cancel);
    actions.appendChild(ok);
    box.appendChild(actions);
    mask.appendChild(box);

    let done = false;
    const finish = (value) => {
      if (done) return;
      done = true;
      document.removeEventListener('keydown', onKey);
      mask.remove();
      unlockScroll();
      resolve(value);
    };

    const onKey = (e) => {
      if (e.key === 'Escape') finish(false);
    };

    cancel.addEventListener('click', () => finish(false));
    ok.addEventListener('click', () => finish(true));
    mask.addEventListener('click', (e) => {
      if (e.target === mask) finish(false);
    });
    document.addEventListener('keydown', onKey);

    lockScroll();
    document.body.appendChild(mask);
    ok.focus();
  });
}

/* —— 空状态：全项目唯一一种 —— */
export function emptyState(options = {}) {
  const { title = '', desc = '', actionText = '', onAction } = options;
  const wrap = el('div', 'empty');
  if (title) wrap.appendChild(el('p', 'empty-title', title));
  if (desc) wrap.appendChild(el('p', 'empty-desc', desc));
  if (actionText) {
    const btn = el('button', 'btn primary', actionText);
    btn.type = 'button';
    if (typeof onAction === 'function') btn.addEventListener('click', onAction);
    wrap.appendChild(btn);
  }
  return wrap;
}

/* —— 底部抽屉：body 传 DOM 节点或纯文本；actions 里点按钮不自动关闭，由 onClick(close) 决定 —— */
export function drawer(options = {}) {
  const { title = '', body = null, actions = [], onClose = null } = options;

  const mask = el('div', 'mask bottom');
  const panel = el('div', 'drawer');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  if (title) panel.setAttribute('aria-label', title);

  const head = el('div', 'drawer-head');
  head.appendChild(el('h2', 'drawer-title', title || '详情'));
  const closeBtn = el('button', 'btn-text', '关闭');
  closeBtn.type = 'button';
  head.appendChild(closeBtn);
  panel.appendChild(head);

  const bodyEl = el('div', 'drawer-body');
  if (body instanceof Node) bodyEl.appendChild(body);
  else if (body != null) bodyEl.textContent = String(body);
  panel.appendChild(bodyEl);

  const actionWrap = el('div', 'drawer-actions');
  panel.appendChild(actionWrap);
  mask.appendChild(panel);

  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    document.removeEventListener('keydown', onKey);
    mask.remove();
    unlockScroll();
    if (typeof onClose === 'function') onClose();
  };

  const onKey = (e) => {
    if (e.key === 'Escape') close();
  };

  (Array.isArray(actions) ? actions : []).forEach((action) => {
    if (!action) return;
    const btn = el('button', action.primary ? 'btn primary block' : 'btn block', action.text || '');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      if (typeof action.onClick === 'function') action.onClick(close);
    });
    actionWrap.appendChild(btn);
  });

  // 双保险：点遮罩或「关闭」都能关（FEATURE_SPEC 2.2 / 11.9）
  closeBtn.addEventListener('click', close);
  mask.addEventListener('click', (e) => {
    if (e.target === mask) close();
  });
  document.addEventListener('keydown', onKey);

  lockScroll();
  document.body.appendChild(mask);
  closeBtn.focus();

  return { close };
}

/* —— 列表选择器：Promise<item|null>；items = [{label, value}] —— */
export function picker(options = {}) {
  const { title = '选择', items = [] } = options;

  return new Promise((resolve) => {
    const mask = el('div', 'mask bottom');
    const panel = el('div', 'drawer');

    const head = el('div', 'drawer-head');
    head.appendChild(el('h2', 'drawer-title', title));
    const closeBtn = el('button', 'btn-text', '关闭');
    closeBtn.type = 'button';
    head.appendChild(closeBtn);
    panel.appendChild(head);

    const bodyEl = el('div', 'drawer-body');
    bodyEl.style.padding = '0';
    const list = el('div', 'picker-list');
    let done = false;

    const finish = (value) => {
      if (done) return;
      done = true;
      document.removeEventListener('keydown', onKey);
      mask.remove();
      unlockScroll();
      resolve(value);
    };

    const onKey = (e) => {
      if (e.key === 'Escape') finish(null);
    };

    (Array.isArray(items) ? items : []).forEach((item) => {
      const btn = el('button', 'picker-item', item.label);
      btn.type = 'button';
      btn.addEventListener('click', () => finish(item));
      list.appendChild(btn);
    });

    bodyEl.appendChild(list);
    panel.appendChild(bodyEl);
    mask.appendChild(panel);

    closeBtn.addEventListener('click', () => finish(null));
    mask.addEventListener('click', (e) => {
      if (e.target === mask) finish(null);
    });
    document.addEventListener('keydown', onKey);

    lockScroll();
    document.body.appendChild(mask);
    closeBtn.focus();
  });
}

export const ui = {
  toast,
  confirm: confirmDialog,
  emptyState,
  drawer,
  picker,
};

// 视图注册与切换：底部 5 个 tab 只由本文件生成；未注册视图显示统一占位；返回键走 Capacitor App 插件。
// 契约见 FEATURE_SPEC.md 1.3–1.5：register(key, render, {nav}) / navigate(key) / current() / mount('#app')。

const TAB_ORDER = ['home', 'task', 'schedule', 'record', 'settings'];
const TAB_LABEL = {
  home: '首页',
  task: '任务',
  schedule: '日程',
  record: '记录',
  settings: '设置',
};

const views = new Map();

let rootEl = null;
let viewEl = null;
let navEl = null;
let currentKey = null;
let cleanup = null;

/** 注册一个视图：render(container) 负责把页面画进内容区，可返回清理函数（切走时调用） */
export function register(key, render, options = {}) {
  if (!TAB_ORDER.includes(key)) throw new Error(`router: 未知视图 ${key}`);
  views.set(key, {
    render,
    nav: (options && options.nav) || TAB_LABEL[key] || key,
  });
}

export function current() {
  return currentKey;
}

function runCleanup() {
  if (typeof cleanup === 'function') {
    try {
      cleanup();
    } catch (e) {
      // 清理失败不应阻塞切页
    }
  }
  cleanup = null;
}

function buildPlaceholder(key) {
  const wrap = document.createElement('div');
  wrap.className = 'placeholder';

  const title = document.createElement('h1');
  title.className = 'placeholder-title';
  title.textContent = (views.get(key) && views.get(key).nav) || TAB_LABEL[key] || key;

  const desc = document.createElement('p');
  desc.className = 'placeholder-desc';
  desc.textContent = '这个页面还没做';

  wrap.appendChild(title);
  wrap.appendChild(desc);
  return wrap;
}

function syncNav() {
  if (!navEl) return;
  navEl.querySelectorAll('.nav-tab').forEach((btn) => {
    if (btn.dataset.key === currentKey) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });
}

/** 切换视图：只重渲染内容区，不整页刷新 */
export function navigate(key) {
  if (!viewEl) return;
  if (!TAB_ORDER.includes(key)) key = 'home';
  if (key === currentKey) return;

  runCleanup();
  viewEl.scrollTop = 0;
  viewEl.innerHTML = '';

  const def = views.get(key);
  if (def && typeof def.render === 'function') {
    const ret = def.render(viewEl);
    if (typeof ret === 'function') cleanup = ret;
  } else {
    viewEl.appendChild(buildPlaceholder(key));
  }

  currentKey = key;
  syncNav();
}

/** 返回键：非首页 → 回首页；首页 → 交给系统退 App（返回 true 表示已处理，阻止默认退出） */
function handleBack() {
  if (currentKey && currentKey !== 'home') {
    navigate('home');
    return true;
  }
  return false;
}

function bindBackButton() {
  const app =
    window.Capacitor &&
    window.Capacitor.Plugins &&
    window.Capacitor.Plugins.App;

  if (app && typeof app.addListener === 'function') {
    app.addListener('backButton', handleBack);
  }
  // 浏览器里没有原生返回键，不模拟（P2 用不到）
}

/** 挂载：在 #app 内建骨架（内容区 + 底部导航），默认进首页 */
export function mount(selector = '#app') {
  rootEl = typeof selector === 'string' ? document.querySelector(selector) : selector;
  if (!rootEl) throw new Error('router: 找不到挂载点');

  rootEl.classList.add('app');
  rootEl.innerHTML = '';

  viewEl = document.createElement('main');
  viewEl.className = 'view';
  viewEl.id = 'view';

  navEl = document.createElement('nav');
  navEl.className = 'nav';
  navEl.setAttribute('aria-label', '主导航');

  TAB_ORDER.forEach((key) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-tab';
    btn.dataset.key = key;
    btn.textContent = (views.get(key) && views.get(key).nav) || TAB_LABEL[key];
    btn.addEventListener('click', () => navigate(key));
    navEl.appendChild(btn);
  });

  rootEl.appendChild(viewEl);
  rootEl.appendChild(navEl);

  bindBackButton();
  navigate('home');
}

export const router = { register, navigate, current, mount };

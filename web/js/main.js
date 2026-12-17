// 启动入口：初始化数据 → 注册首页视图 → 挂载路由。
// P6 的首启动「导入课表」引导只留钩子位置，本包不实现。

import { store } from './core/store.js';
import { router } from './core/router.js';
import { renderHome } from './views/home.js';
import { renderSchedule } from './views/schedule.js';
import { renderRecord } from './views/record.js';
import { renderTask } from './views/task.js';
import { renderSettings } from './views/settings.js';
import { installIcsImport } from './core/ics.js';

store.init();

router.register('home', renderHome, { nav: '首页' });
router.register('schedule', renderSchedule, { nav: '日程' });
router.register('record', renderRecord, { nav: '记录' });
router.register('task', renderTask, { nav: '任务' });
router.register('settings', renderSettings, { nav: '设置' });
router.mount('#app');
installIcsImport();

// —— P6 钩子：首启动导入引导（P6 用 window.dayupOnboarding 覆盖这个空位，P2 不做） ——
if (typeof window.dayupOnboarding === 'function') {
  try {
    window.dayupOnboarding({ db: store.get() });
  } catch (e) {
    // 引导失败不能拖垮启动
  }
}

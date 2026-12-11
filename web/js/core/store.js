// 数据层：localStorage['dayup.db.v1'] 的唯一读写入口。
// 契约见 FEATURE_SPEC.md 3.1–3.6：get() 返回深拷贝，update(fn) 在副本上改后整体写回；
// 首次启动写默认 7 大节 + onboarded:false，其余数组为空；缺字段按默认补齐，不白屏。

import { ui } from './ui.js';

const KEY = 'dayup.db.v1';

/** 默认作息：7 大节，一大节 = 两小节（2026-12-10 最终版，见 FEATURE_SPEC 10.32） */
export const DEFAULT_PERIODS = Object.freeze(
  [
    { id: 'p1', start: '08:00', end: '09:35' },
    { id: 'p2', start: '10:05', end: '11:40' },
    { id: 'p3', start: '14:00', end: '15:35' },
    { id: 'p4', start: '16:05', end: '17:40' },
    { id: 'p5', start: '18:40', end: '20:15' },
    { id: 'p6', start: '20:25', end: '22:00' },
    { id: 'p7', start: '22:05', end: '22:30' },
  ].map((p) => Object.freeze(p))
);

let cache = null;
let saveFailed = false;

function fresh() {
  return {
    version: 1,
    settings: {
      theme: 'light',
      onboarded: false,
      periods: DEFAULT_PERIODS.map((p) => ({ id: p.id, start: p.start, end: p.end })),
    },
    timetable: [],
    tags: [],
    tasks: [],
    plans: [],
  };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function str(value, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

function optionalStr(value) {
  return typeof value === 'string' && value ? value : null;
}

/** 把任意读到的结构补齐成 V1 契约（缺字段补默认，坏字段不保留） */
function normalize(raw) {
  if (!raw || typeof raw !== 'object') return fresh();

  const db = fresh();
  const s = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};

  db.version = 1;
  db.settings.theme = s.theme === 'dark' ? 'dark' : 'light';
  db.settings.onboarded = s.onboarded === true;

  const periods = asArray(s.periods)
    .filter((p) => p && typeof p === 'object' && p.start && p.end)
    .map((p, i) => ({
      id: str(p.id, `p${i + 1}`),
      start: str(p.start, '00:00'),
      end: str(p.end, '00:00'),
    }));
  if (periods.length) db.settings.periods = periods;

  db.timetable = asArray(raw.timetable)
    .filter((t) => t && typeof t === 'object')
    .map((t) => ({
      id: str(t.id),
      weekday: Number(t.weekday) || 1,
      periodId: str(t.periodId, 'p1'),
      name: str(t.name),
      room: str(t.room),
      // 三个新字段：缺省即「不限 / 不停课」，兼容 P6 导入前的旧数据
      from: optionalStr(t.from),
      to: optionalStr(t.to),
      except: asArray(t.except).filter((d) => typeof d === 'string'),
    }));

  db.tags = asArray(raw.tags)
    .filter((g) => g && typeof g === 'object')
    .map((g) => ({ id: str(g.id), name: str(g.name) }));

  db.tasks = asArray(raw.tasks)
    .filter((t) => t && typeof t === 'object')
    .map((t) => ({
      id: str(t.id),
      title: str(t.title),
      startAt: optionalStr(t.startAt), // 可空；空则不参与置顶与到点提示
      dueDate: optionalStr(t.dueDate), // 只到日，没有时刻
      done: t.done === true,
    }));

  db.plans = asArray(raw.plans)
    .filter((p) => p && typeof p === 'object' && p.date && p.periodId)
    .map((p) => ({
      id: str(p.id),
      date: str(p.date),
      periodId: str(p.periodId),
      tagId: optionalStr(p.tagId),
      note: str(p.note),
      status: p.status === 'done' || p.status === 'skipped' ? p.status : 'pending',
      minutes: Number.isFinite(Number(p.minutes)) ? Number(p.minutes) : 0,
    }));

  return db;
}

function save(db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
    saveFailed = false;
    return true;
  } catch (e) {
    if (!saveFailed) {
      saveFailed = true;
      ui.toast('保存失败');
    }
    return false;
  }
}

/** 启动钩子：读库 → 补齐 → 落盘（无库即写默认结构）。见 FEATURE_SPEC 1.2 */
export function init() {
  let raw = null;
  try {
    const text = localStorage.getItem(KEY);
    raw = text ? JSON.parse(text) : null;
  } catch (e) {
    raw = null; // JSON 坏了：按首次启动处理，不白屏
  }
  cache = raw ? normalize(raw) : fresh();
  save(cache); // 有库时把补齐后的结构写回，避免每次启动重复补
  return clone(cache);
}

/** 读：返回深拷贝，调用方改它不影响库 */
export function get() {
  if (!cache) init();
  return clone(cache);
}

/**
 * 写：fn(draft) 在副本上修改，成功后整体写回。
 * 写入失败（配额 / 隐私模式）→ toast 一次「保存失败」，内存态保持不变，返回 false。
 */
export function update(fn) {
  const draft = get();
  fn(draft);
  const next = normalize(draft);
  if (!save(next)) return false;
  cache = next;
  return true;
}

/** 对外只暴露这三个（init 是启动钩子，get/update 是数据 API） */
export const store = { init, get, update };

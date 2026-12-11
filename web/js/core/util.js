// 通用工具：uid、日期 / 时间 / 分钟格式化、全项目唯一的 today() 与 now()、格子状态机
// 约定见 FEATURE_SPEC.md 3.4 / 3.5：任何文件不许自己 new Date()，日期比较用 YYYY-MM-DD 字典序。

const WEEK = ['日', '一', '二', '三', '四', '五', '六'];

function pad2(n) {
  return n < 10 ? '0' + n : String(n);
}

/** 生成带前缀的本地 id，如 uid('pl') → 'pl_kx3f9a' */
export function uid(prefix = 'id') {
  const t = Date.now().toString(36);
  const r = Math.random().toString(36).slice(2, 6);
  return `${prefix}_${t}${r}`;
}

/** 全项目唯一的「今天」来源：本地时区的 YYYY-MM-DD */
export function today() {
  return now().date;
}

/** 全项目唯一的「现在」来源：{ date, time, min }，min = 当天 0 点起的分钟数 */
export function now() {
  const d = new Date();
  return {
    date: `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`,
    time: `${pad2(d.getHours())}:${pad2(d.getMinutes())}`,
    min: d.getHours() * 60 + d.getMinutes(),
  };
}

/** 'YYYY-MM-DD' → { y, m, d } */
function splitDate(dateStr) {
  const [y, m, d] = String(dateStr).split('-').map(Number);
  return { y, m, d };
}

/** 星期几：1=周一 … 7=周日 */
export function weekdayOf(dateStr) {
  const { y, m, d } = splitDate(dateStr);
  const w = new Date(y, m - 1, d).getDay();
  return w === 0 ? 7 : w;
}

/** 日期加减天数，返回 YYYY-MM-DD */
export function addDays(dateStr, n) {
  const { y, m, d } = splitDate(dateStr);
  const t = new Date(y, m - 1, d);
  t.setDate(t.getDate() + n);
  return `${t.getFullYear()}-${pad2(t.getMonth() + 1)}-${pad2(t.getDate())}`;
}

/** 顶栏日期格式：'12.07 周日' */
export function dateLabel(dateStr) {
  const { m, d } = splitDate(dateStr);
  return `${pad2(m)}.${pad2(d)} 周${WEEK[weekdayOf(dateStr) % 7]}`;
}

/** 'HH:mm' → 分钟数 */
export function hhmmToMin(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
}

/** 分钟数 → 'HH:mm' */
export function minToHHMM(min) {
  const m = ((min % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
}

/** 该大节的时长（分钟）= end - start，确认时快照进 plan.minutes */
export function periodMinutes(period) {
  return hhmmToMin(period.end) - hhmmToMin(period.start);
}

/** '18:40–20:15' */
export function periodRange(period) {
  return `${period.start}–${period.end}`;
}

/** 大节的小节号标签：p1→'1-2' … p6→'11-12'，p7→'13'（按 periods 顺序推出） */
export function sectionLabel(index) {
  const first = index * 2 + 1;
  return index < 6 ? `${first}-${first + 1}` : String(first);
}

/** 日期比较：a<b 返回 -1 / 相等 0 / a>b 返回 1（YYYY-MM-DD 直接字典序） */
export function cmpDate(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** 固定课在这一天是否生效：weekday 匹配 且 date ∈ [from,to]（null 不限）且 date ∉ except */
export function isFixedActive(entry, dateStr) {
  if (!entry) return false;
  if (Number(entry.weekday) !== weekdayOf(dateStr)) return false;
  if (entry.from && dateStr < entry.from) return false;
  if (entry.to && dateStr > entry.to) return false;
  if (Array.isArray(entry.except) && entry.except.includes(dateStr)) return false;
  return true;
}

/** 该日该大节生效的固定课；同格多条时取 from 最晚的一条（null 视作最早） */
export function activeFixed(db, dateStr, periodId) {
  const list = (db.timetable || []).filter(
    (e) => e.periodId === periodId && isFixedActive(e, dateStr)
  );
  if (!list.length) return null;
  const key = (e) => (e.from ? e.from : '');
  let best = list[0];
  for (const e of list) {
    if (key(e) > key(best)) best = e;
  }
  return best;
}

/** 该日该大节的 plan（同一天同一 periodId 最多一条） */
export function planOf(db, dateStr, periodId) {
  return (db.plans || []).find((p) => p.date === dateStr && p.periodId === periodId) || null;
}

/** 按 id 找标签；不存在返回 null（悬空 tagId 由调用方显示「未分类」） */
export function tagOf(db, tagId) {
  if (!tagId) return null;
  return (db.tags || []).find((t) => t.id === tagId) || null;
}

/**
 * 格子状态判定（唯一实现，所有视图共用，见 FEATURE_SPEC 3.5）：
 * fixed | done | skipped | pending | overdue | empty
 */
export function periodState(period, dateStr, db) {
  if (activeFixed(db, dateStr, period.id)) return 'fixed';
  const plan = planOf(db, dateStr, period.id);
  if (!plan) return 'empty';
  if (plan.status === 'done') return 'done';
  if (plan.status === 'skipped') return 'skipped';
  return dateStr < today() ? 'overdue' : 'pending';
}

/** 今天该格是否已过结束时间（决定 pending 是否加「待确认」角标） */
export function pendingDue(period, dateStr) {
  const n = now();
  return dateStr === n.date && n.min >= hhmmToMin(period.end);
}

/** 当前正在上的大节（只在今天有效），没有则返回 null */
export function currentPeriod(periods) {
  const n = now();
  return (
    periods.find(
      (p) => n.min >= hhmmToMin(p.start) && n.min < hhmmToMin(p.end)
    ) || null
  );
}

/** 任务的开始时间是否已到（首页提示条用；P5 任务页复用同一判定） */
export function startAtPassed(task) {
  if (!task || !task.startAt) return false;
  const n = now();
  return task.startAt <= `${n.date}T${n.time}`; // 同为 YYYY-MM-DDTHH:mm，可字典序比较
}

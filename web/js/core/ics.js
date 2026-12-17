// P6：本地 ICS 导入与首启引导。只认 NEUQ 周重复课表结构；
// 数据只走 store，日期 / uid / 生效判断只走 util，界面只用现成 ui.confirm / ui.toast。

import { store } from './store.js';
import { today, uid, weekdayOf, isFixedActive } from './util.js';
import { ui } from './ui.js';
import { home } from '../views/home.js';
import { refreshSettings } from '../views/settings.js';

const ICS_PERIOD_MINUTES = 95;
const RULE_KEYS = new Set(['FREQ', 'UNTIL', 'WKST', 'BYDAY', 'INTERVAL']);
const BYDAY_VALUES = new Set(['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']);
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

let installed = false;
let busy = false;

function isLeapYear(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function daysInMonth(year, month) {
  if (month === 2 && isLeapYear(year)) return 29;
  return MONTH_DAYS[month - 1];
}

/** 字面 YYYYMMDD → YYYY-MM-DD；严格校验真实日历日期，不做时区换算 */
function compactDate(value) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})(\d{2})(\d{2})/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;
  return `${match[1]}-${match[2]}-${match[3]}`;
}

function dayNumber(year, month, day) {
  let total =
    365 * (year - 1) +
    Math.floor((year - 1) / 4) -
    Math.floor((year - 1) / 100) +
    Math.floor((year - 1) / 400);
  for (let m = 1; m < month; m += 1) total += daysInMonth(year, m);
  return total + day - 1;
}

/** 字面日期时间 → 绝对分钟数；仅用于 DTEND − DTSTART，不换算时区 */
function literalDateTime(value) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{8})(?:T(\d{2})(\d{2})(\d{2})?Z?)?$/i.exec(value.trim());
  if (!match) return null;
  const date = compactDate(match[1]);
  if (!date) return null;

  let hour = 0;
  let minute = 0;
  if (match[2] !== undefined) {
    hour = Number(match[2]);
    minute = Number(match[3]);
    if (hour > 23 || minute > 59) return null;
    if (match[4] !== undefined && Number(match[4]) > 59) return null;
  }

  const year = Number(match[1].slice(0, 4));
  const month = Number(match[1].slice(4, 6));
  const day = Number(match[1].slice(6, 8));
  return {
    date,
    minutes: dayNumber(year, month, day) * 1440 + hour * 60 + minute,
  };
}

function unescapeText(value) {
  return String(value).replace(/\\([\\,;nN])/g, (whole, ch) => {
    if (ch === 'n' || ch === 'N') return '\n';
    return ch;
  });
}

/** 属性名取第一个冒号之前、第一个分号之前的部分并转大写；值保留原样 */
function contentLine(line) {
  const colon = line.indexOf(':');
  if (colon <= 0) return null;
  const left = line.slice(0, colon);
  const semi = left.indexOf(';');
  const name = (semi < 0 ? left : left.slice(0, semi)).trim().toUpperCase();
  if (!name) return null;
  return { name, value: line.slice(colon + 1) };
}

/** UID 第 2 段星期（1–7）、第 3 段起始小节号 → 起始大节 1–7 */
function parseUid(raw) {
  if (typeof raw !== 'string') return null;
  const parts = raw.trim().split('-');
  if (parts.length < 3) return null;
  const weekText = parts[1].trim();
  const sectionText = parts[2].trim();
  if (!/^\d+$/.test(weekText) || !/^\d+$/.test(sectionText)) return null;

  const uidWeekday = Number(weekText);
  const section = Number(sectionText);
  if (uidWeekday < 1 || uidWeekday > 7) return null;
  if (section < 1) return null;

  const startPeriod = Math.ceil((section + 1) / 2);
  if (startPeriod < 1 || startPeriod > 7) return null;
  return { uidWeekday, startPeriod };
}

/** 只接受 FREQ=WEEKLY + 可选的 UNTIL / WKST / 单个 BYDAY / INTERVAL=1 */
function parseRule(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const parts = new Map();
  const items = raw.trim().split(';');
  for (const item of items) {
    if (!item.trim()) continue;
    const eq = item.indexOf('=');
    if (eq <= 0 || eq === item.length - 1) return null;
    const key = item.slice(0, eq).trim().toUpperCase();
    const value = item.slice(eq + 1).trim().toUpperCase();
    if (!key || !value || parts.has(key)) return null;
    parts.set(key, value);
  }

  if (parts.get('FREQ') !== 'WEEKLY') return null;
  for (const key of parts.keys()) {
    if (!RULE_KEYS.has(key)) return null;
  }
  if (parts.has('INTERVAL') && parts.get('INTERVAL') !== '1') return null;
  if (parts.has('BYDAY')) {
    const byday = parts.get('BYDAY');
    if (byday.includes(',') || !BYDAY_VALUES.has(byday)) return null;
  }
  if (parts.has('WKST') && !BYDAY_VALUES.has(parts.get('WKST'))) return null;

  let to = null;
  if (parts.has('UNTIL')) {
    to = compactDate(parts.get('UNTIL'));
    if (!to) return null;
  }
  return { to };
}

/** 单个 VEVENT：失败返回 null，由调用方计 1 条 skipped */
function parseEvent(eventLines) {
  let uidRaw = null;
  let dtstartRaw = null;
  let dtendRaw = null;
  let summaryRaw = null;
  let locationRaw = null;
  const ruleRaws = [];
  const exdateRaws = [];

  for (const prop of eventLines) {
    if (prop.name === 'UID' && uidRaw === null) uidRaw = prop.value;
    else if (prop.name === 'DTSTART' && dtstartRaw === null) dtstartRaw = prop.value;
    else if (prop.name === 'DTEND' && dtendRaw === null) dtendRaw = prop.value;
    else if (prop.name === 'SUMMARY' && summaryRaw === null) summaryRaw = prop.value;
    else if (prop.name === 'LOCATION' && locationRaw === null) locationRaw = prop.value;
    else if (prop.name === 'RRULE') ruleRaws.push(prop.value);
    else if (prop.name === 'EXDATE') exdateRaws.push(prop.value);
  }

  const uidInfo = parseUid(uidRaw);
  if (!uidInfo) return null;

  const from = compactDate(dtstartRaw);
  if (!from) return null;
  const weekday = weekdayOf(from);
  if (weekday < 1 || weekday > 7) return null;

  if (summaryRaw === null) return null;
  const name = unescapeText(summaryRaw).trim();
  if (!name) return null;
  const room = locationRaw === null ? '' : unescapeText(locationRaw).trim();

  if (ruleRaws.length !== 1) return null;
  const rule = parseRule(ruleRaws[0]);
  if (!rule) return null;

  const exceptSet = new Set();
  for (const raw of exdateRaws) {
    const values = String(raw).split(',');
    for (const item of values) {
      const token = item.trim();
      if (!token) return null;
      const date = compactDate(token);
      if (!date) return null;
      exceptSet.add(date);
    }
  }
  const except = Array.from(exceptSet).sort();

  const start = literalDateTime(dtstartRaw);
  const end = literalDateTime(dtendRaw);
  let periods = 1;
  if (start && end) {
    const minutes = end.minutes - start.minutes;
    periods = Math.max(1, Math.round(minutes / ICS_PERIOD_MINUTES));
  }

  return {
    weekday,
    startPeriod: uidInfo.startPeriod,
    from,
    to: rule.to,
    except,
    name,
    room,
    periods,
  };
}

/** 纯解析：不访问界面与 store；返回可导入记录、跳过事件数或错误类别 */
export function parseIcs(text) {
  if (typeof text !== 'string') {
    return { ok: false, code: 'not-ics', records: [], skipped: 0 };
  }

  const withoutBom = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rawLines = withoutBom.split(/\r\n|\n|\r/);
  const lines = [];
  for (const line of rawLines) {
    if ((line.startsWith(' ') || line.startsWith('\t')) && lines.length) {
      lines[lines.length - 1] += line.slice(1);
    } else {
      lines.push(line);
    }
  }

  const events = [];
  let hasCalendar = false;
  let inCalendar = false;
  let inEvent = false;
  let currentEvent = [];

  for (const line of lines) {
    const prop = contentLine(line);
    if (!prop) continue;
    const upperValue = prop.value.trim().toUpperCase();

    if (prop.name === 'BEGIN') {
      if (upperValue === 'VCALENDAR') {
        hasCalendar = true;
        inCalendar = true;
        inEvent = false;
        currentEvent = [];
      } else if (upperValue === 'VEVENT' && inCalendar && !inEvent) {
        inEvent = true;
        currentEvent = [];
      } else if (inEvent) {
        currentEvent.push(prop);
      }
      continue;
    }

    if (prop.name === 'END') {
      if (upperValue === 'VEVENT' && inEvent) {
        events.push(currentEvent);
        inEvent = false;
        currentEvent = [];
      } else if (upperValue === 'VCALENDAR' && inCalendar) {
        inCalendar = false;
        inEvent = false;
        currentEvent = [];
      } else if (inEvent) {
        currentEvent.push(prop);
      }
      continue;
    }

    if (inEvent) currentEvent.push(prop);
  }

  if (!hasCalendar) {
    return { ok: false, code: 'not-ics', records: [], skipped: 0 };
  }

  const records = [];
  const usedIds = new Set();
  let skipped = 0;

  for (const event of events) {
    const item = parseEvent(event);
    if (!item) {
      skipped += 1;
      continue;
    }
    const lastPeriod = Math.min(7, item.startPeriod + item.periods - 1);
    for (let index = item.startPeriod; index <= lastPeriod; index += 1) {
      let id = uid('c');
      while (usedIds.has(id)) id = uid('c');
      usedIds.add(id);
      records.push({
        id,
        weekday: item.weekday,
        periodId: `p${index}`,
        name: item.name,
        room: item.room,
        from: item.from,
        to: item.to,
        except: item.except.slice(),
      });
    }
  }

  if (!records.length) {
    return { ok: false, code: 'no-events', records: [], skipped };
  }
  return { ok: true, code: 'ok', records, skipped };
}

/* ============ 导入流程 ============ */

function pickFile() {
  return new Promise((resolve) => {
    let input;
    try {
      input = document.createElement('input');
    } catch (e) {
      resolve(null);
      return;
    }

    input.type = 'file';
    input.accept = '.ics,text/calendar';
    input.multiple = false;
    input.tabIndex = -1;
    input.setAttribute('aria-hidden', 'true');
    input.style.position = 'fixed';
    input.style.left = '-10000px';
    input.style.top = '0';
    input.style.width = '1px';
    input.style.height = '1px';
    input.style.opacity = '0';

    let settled = false;
    let sawBlur = false;
    let focusTimer = 0;

    const cleanup = () => {
      clearTimeout(focusTimer);
      focusTimer = 0;
      input.removeEventListener('change', onChange);
      input.removeEventListener('cancel', onCancel);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      input.remove();
    };

    const finish = (file) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(file || null);
    };

    const onChange = () => {
      const file = input.files && input.files[0];
      finish(file || null);
    };

    const onCancel = () => finish(null);

    const onBlur = () => {
      sawBlur = true;
    };

    const onFocus = () => {
      if (settled || !sawBlur) return;
      clearTimeout(focusTimer);
      focusTimer = setTimeout(() => {
        if (settled) return;
        const file = input.files && input.files[0];
        finish(file || null);
      }, 400);
    };

    input.addEventListener('change', onChange);
    input.addEventListener('cancel', onCancel);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    document.body.appendChild(input);

    try {
      input.click();
    } catch (e) {
      finish(null);
    }
  });
}

function readFileText(file) {
  return new Promise((resolve, reject) => {
    let reader;
    try {
      reader = new FileReader();
    } catch (e) {
      reject(e);
      return;
    }
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error || new Error('read failed'));
    reader.onabort = () => reject(new Error('read aborted'));
    try {
      reader.readAsText(file);
    } catch (e) {
      reject(e);
    }
  });
}

function conflictOf(plans, records, dateToday) {
  const list = Array.isArray(plans) ? plans : [];
  let total = 0;
  let removable = 0;
  for (const plan of list) {
    if (!plan || !(plan.date >= dateToday)) continue;
    const hit = records.some(
      (entry) => entry.periodId === plan.periodId && isFixedActive(entry, plan.date)
    );
    if (!hit) continue;
    total += 1;
    if (plan.status === 'pending' || plan.status === 'skipped') removable += 1;
  }
  return { total, removable };
}

async function importBody() {
  const file = await pickFile();
  if (!file) return;

  let text;
  try {
    text = await readFileText(file);
  } catch (e) {
    ui.toast('读不了这个文件');
    return;
  }

  const parsed = parseIcs(text);
  if (!parsed.ok) {
    ui.toast(parsed.code === 'not-ics' ? '这个文件不是 .ics' : '没找到可导入的课表');
    return;
  }

  const overwrite = await ui.confirm({
    title: '导入课表',
    message: '导入会覆盖现有周课表',
    okText: '导入',
    cancelText: '取消',
  });
  if (!overwrite) return;

  const latest = store.get();
  const conflicts = conflictOf(latest.plans, parsed.records, today());
  if (conflicts.total > 0) {
    const proceed = await ui.confirm({
      title: '导入课表',
      message: `有 ${conflicts.total} 格和你已排的自习冲突，导入会清掉其中 ${conflicts.removable} 格`,
      okText: '导入',
      cancelText: '取消',
    });
    if (!proceed) return;
  }

  const ok = store.update((draft) => {
    const nextRecords = parsed.records.map((entry) => ({
      ...entry,
      except: entry.except.slice(),
    }));
    draft.timetable = nextRecords;
    const dateToday = today();
    draft.plans = (draft.plans || []).filter((plan) => {
      if (!(plan.date >= dateToday)) return true;
      if (plan.status !== 'pending' && plan.status !== 'skipped') return true;
      const hit = nextRecords.some(
        (entry) => entry.periodId === plan.periodId && isFixedActive(entry, plan.date)
      );
      return !hit;
    });
  });
  if (!ok) return;

  home.refresh();
  refreshSettings();

  const courseCount = new Set(parsed.records.map((entry) => entry.name)).size;
  let message = `导入 ${courseCount} 门课 / ${parsed.records.length} 个上课节次`;
  if (parsed.skipped > 0) message += `，跳过 ${parsed.skipped} 条`;
  ui.toast(message);
}

async function onboardingBody(context) {
  const db = context && context.db;
  if (!db || !db.settings || db.settings.onboarded !== false) return;
  if (!Array.isArray(db.timetable) || db.timetable.length !== 0) return;

  const wantsImport = await ui.confirm({
    title: '导入课表',
    message: '把教务导出的 .ics 文件导进来，课表里就会显示固定课。',
    okText: '导入课表',
    cancelText: '先看看',
  });

  const marked = store.update((draft) => {
    draft.settings.onboarded = true;
  });
  if (!marked) return;

  if (wantsImport) await importBody();
}

async function withFlow(task) {
  if (busy) return;
  busy = true;
  try {
    await task();
  } catch (e) {
    // 异步错误不能抛给调用方；失败时不 toast 成功、不写库
  } finally {
    busy = false;
  }
}

/** 安装两个全局钩子；重复调用不叠加 */
export function installIcsImport() {
  if (installed) return;
  installed = true;
  window.dayupImport = async function dayupImport() {
    try {
      await withFlow(() => importBody());
    } catch (e) {
      // 兜底：入口不向外抛错
    }
  };
  window.dayupOnboarding = async function dayupOnboarding(context) {
    try {
      await withFlow(() => onboardingBody(context));
    } catch (e) {
      // 兜底：引导失败不能拖垮启动
    }
  };
}

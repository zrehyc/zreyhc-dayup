# dayup · P3 交接说明（日程安排）

> 工作包：P3 日程安排（标签池 + 发卡填明天）
> 依据：`V1_SPEC.md` / `DESIGN.md` / `PROJECT_CONVENTIONS.md` / `FEATURE_SPEC.md`
> 优先级：`FEATURE_SPEC.md` §10.33–10.50、§11 > `FEATURE_SPEC.md` 其他章节 > `V1_SPEC.md` > `DESIGN.md` > `PROJECT_CONVENTIONS.md`。本文件只补 P2 实际接口、仓库现状与执行口径，不新增需求；发现与更高优先级文档冲突，停下问主会话。
> 状态：✅ **通过**。P3 已完成代码、浏览器验收与推送；真机持久化复验 2026-12-17 用户确认通过。交付记录见 §10。

---

## 0. 开工前按顺序读

`P3_HANDOFF.md`（本文件）→ `FEATURE_SPEC.md`（重点 §2、§3、§6、§10.33–10.50、§11）→ `V1_SPEC.md`（§2.3、§5、§8）→ `DESIGN.md`（§2–§6.3）→ `PROJECT_CONVENTIONS.md` → `PROJECT_BRIEF.md`。需要核对 P2 交付细节时再看 `P2_HANDOFF.md` 和 `P2_PROGRESS.md`。

**读完先别动手。** 先回三条，等主会话确认：

1. 用三句话复述 P3 要做什么；
2. 你理解的边界（只能改哪些文件、唯一允许的共享层例外、不能碰什么）；
3. 你的执行步骤。把 §9 的待确认问题逐条列出并给出建议，一起问。

---

## 1. 当前状态（2026-12-17 核对）

- P1 壳 + P2（设计体系、地基、首页课表）已交付并在真机验收。`web/js/views/` 只有 `home.js`；日程 tab 目前是 router 的统一占位页（「这个页面还没做」）。
- 仓库：`E:\dsh\dayup`，平台 Windows / PowerShell。`main` 在 `81ef4c8`，已推送到 `origin/main`。
- `p2-done` 标签仍指向旧提交 `00e3309`（用户决定不动它）。**不要移动、删除或重建任何 tag。**
- 默认作息 7 大节 `p1–p7`；数据层、状态机、`ui.drawer` / `ui.picker`、首页都已可用（接口见 §4）。
- 环境：Node v24.22.3 / npm 11.19.1 / Capacitor 9.1.1。`android/` 已锁竖屏、已接 `@capacitor/app`；**P3 不碰 `android/` 和 `package.json`**。
- 浏览器预览**必须起静态服务器**：仓库根执行 `python -m http.server 8080`，打开 `http://localhost:8080/web/`；不能双击 `index.html`（ES Module 会被 CORS 拦）。浏览器和 APK 的 localStorage 是两套（origin 不同），不互通属正常。

---

## 2. 文件边界

**只允许新建 / 修改：**

| 文件 | 动作 |
|---|---|
| `web/js/views/schedule.js` | 新建，日程安排页（`export function renderSchedule(container)`） |
| `web/styles/schedule.css` | 新建，日程页专属样式 |
| `web/js/main.js` | **只加两处**：`import { renderSchedule } from './views/schedule.js';`，以及 `router.mount('#app')` 之前加 `router.register('schedule', renderSchedule, { nav: '日程' });` |

`main.js` 这一处是**唯一被预先授权、也是唯一必要的共享层改动**，只为把占位页换成真页面。不要动它下面的 P6 钩子。

**不要动 / 不要建：**

- `web/index.html`、`web/js/core/*`、`styles/tokens.css`、`styles/main.css`、`home.js`、`home.css`，以及 `task / record / settings` 视图的 js/css；
- 任何 `.md` 文档（本交接件也是只读；发现写错请报告，不要直接改）；
- `android/`、`package.json`、`package-lock.json`、`capacitor.config.json`、`server/`、`.inspect/`；
- 不加依赖、不加构建步骤、不写测试脚手架文件。

日程页自己的 CSS 由 `schedule.js` 自插 `<link>`（照抄 `home.js` 的做法）：

```js
const CSS_ID = 'schedule-css';
function ensureStyle() {
  if (document.getElementById(CSS_ID)) return;
  const link = document.createElement('link');
  link.id = CSS_ID;
  link.rel = 'stylesheet';
  link.href = './styles/schedule.css';
  document.head.appendChild(link);
}
```

`router.register` 的 `render(container)` 负责把页面画进内容区，可以返回一个清理函数（切走时调用）。P3 没有定时器需求，一般不用返回。

如果发现还必须改以上之外的共享文件：**停手**，说明原因与改法，等主会话确认。

---

## 3. 行为细则（FEATURE_SPEC §6，照做）

### 3.1 标题与日期

- 顶栏标题固定为 `日程安排 · 明天`（可用现成 `.topbar` / `.topbar-title`）。
- **默认且只面向明天**，不提供切日、不排今天；不要加 ◀ ▶ /「今天」按钮。
- 每次渲染时用 `util.today()` + `util.addDays(today, 1)` 现算明天；不在 `schedule.js` 里写 `new Date()`。
- 不要求 60 秒时间跳变刷新（那是首页 4.7 的要求）；切走再回来重新渲染即可。

### 3.2 计数口径（最容易错）

本页的「空格」**不是**首页状态机里的 `empty`：

| 概念 | 定义 |
|---|---|
| 固定格 | `util.activeFixed(db, 明天, period.id)` 非空 |
| 空格（本页计数用） | 非固定格的节，**不管有没有 plan** |
| 已排 | 空格中存在 `util.planOf(db, 明天, period.id)`（不论 status） |
| 待发卡队列 | 空格中没有 plan 的节，按 `db.settings.periods` 顺序 |
| y「已排 x / y 格」的分母 | 全部空格数 |
| x「已排 x / y 格」的分子 | 空格中已有 plan 的格数 |
| M「第 N / M 张」的 M | **本次进入页面时**待发卡队列的长度 |

例子（FEATURE_SPEC §6）：明天 2 门固定课 → 5 个空格；其中 2 格已排 → 弹 3 张卡，卡上「第 1 / 3 张」，下方进度「已排 2 / 5 格」。M 和 y 允许不一致。

所有日期 / 固定课判断只用 `util`（`today`、`addDays`、`activeFixed`、`planOf` 等，见 §4），不要自己再写一份“固定课生效”逻辑。

### 3.3 发卡队列

- 进入页面时，把「待发卡队列」和 M 算一次并存下来；**本次会话内填上 / 跳过后不重算队列、不改变 M**，卡片按队列顺序一张张走。
- 切走 tab 再回来 = 重新渲染：按最新数据库重算（已排的格不再入队；固定格永远不入队）；第一张的 `[上一张]` 置灰，**不记忆上次位置**（10.50）。
- 固定课格不弹卡；明天已有 plan 的格不弹卡（幂等，可重入）。
- 卡片顶部一行：`第 ${i + 1} / ${M} 张 · ${period.start}–${period.end}`（如 `第 1 / 3 张 · 16:05–17:40`）。时间区间用 `util.periodRange(period)`（`–` 是连接号，不是减号）。
- 卡片是页面内容区里的一块（DESIGN §6.3 的线框），**不是**自己画的抽屉 / 弹窗；只有标签选择、标签新增 / 改名才开 `ui.picker` / `ui.drawer`。

### 3.4 一张卡的内容与三个按钮

- 卡内：时间、标签选择（当前未选则显示「选标签」一类的文案；点击开 `ui.picker`）、备注输入框（原生 `<input>`，可空，除非 §9 另有裁定）、底部一行 `[上一张] [跳过] [填上]`。
- 标签列表来自 `store.get().tags`，`ui.picker` 的 `items` 用 `[{ label: tag.name, value: tag.id }]`；选择后带回 `tag.id` 并显示标签名。点遮罩 / 「关闭」返回 `null`，保持原选择不变。**没有标签时不能填上**（先走 §3.6 加标签）。
- `[上一张]`：第一张时置灰并 `disabled`（不可点）；否则回到队列上一张，序号与已排进度同步更新。**已填过的卡**回到时回显已存的标签 / 备注（从 store 读当前 plan）；**跳过的卡**没有 plan，显示空、可重填。不要出现额外的 `[下一张]`。
- `[跳过]`：**不写任何东西**（不新增 plan，也不为了“跳过”删 plan），前进到下一张；跳过不改变「已排 x / y」。若回到一张已填过的卡后按跳过，按文档字面同样不写——是否要清掉已有 plan 见 §9。
- `[填上]`：写明天的 plan 并前进。必须满足：
  - 新 plan：`{ id: util.uid('pl'), date: 明天, periodId: period.id, tagId, note, status: 'pending', minutes: 0 }`；
  - **同一日期同一 periodId 最多一条 plan**。如果回到本会话已填过的那一格再点填上，应**更新已有 plan 的 `tagId` / `note`**，不要追加第二条，且保留它原有的 `id` / `status` / `minutes`（不把别人的完成记录改成 pending）；
  - 写之前用 `util.planOf` 查；写入只走 `store.update(fn)`。`store.update` 返回 `false`（存储失败，它自己已 toast「保存失败」）时**不要前进、不要假装成功**；
  - 填上 / 跳过本身**不弹 toast**（格子与进度变化就是反馈，10.16）；标签保存、全部过完才有 toast。
- 当前是最后一张且操作（填上成功或跳过）完成 → `ui.toast('明天排好了')`。进入页面时队列本来就是空的（M=0）要不要 toast、卡片区显示什么，见 §9。

### 3.5 进度

卡片下方显示 `已排 x / y 格`：每次成功 `[填上]` 后从最新 `store.get()` 重新数 x；`[跳过]` 不变。y 是全部空格数。不要用 M 当分母。

### 3.6 标签池

- 列出 `store.get().tags` 的全部标签：每行标签名 + `[改名]`；列表下方 `[ + 新标签 ]`。**V1 不允许删除标签**，不要出现删除按钮 / 图标。
- 新增与改名走**同一个 `ui.drawer`**：`body` 里放一个文本输入框（可用 `.input`），`actions` 只放 `[{ text: '保存', primary: true, onClick(close) {...} }]`；抽屉自带右上角「关闭」，不要另加关闭/取消按钮。保存成功才调用 `close()`。
- 校验（11.3）：名称 `trim()` 后非空、且不与其它标签重名（改名时排除自己）。校验失败：不关抽屉、不写库；用 `ui.toast` 说明原因（如「标签不能为空」「标签已存在」，文案自拟但要说清原因）。保存成功：`store.update` 写入、`ui.toast`（10.16 要求标签保存给 toast，文案自拟）、关抽屉。
- 新增：`store.update(d => { d.tags.push({ id: util.uid('g'), name }); })`。改名：按标签 id 找并改 `name`；plan 仍存 `tagId`，首页 / 抽屉会自动显示新名字，不需要改任何 plan。
- 没有标签时，卡片区用 `ui.emptyState` 提示先加标签（如标题「还没有标签，先加一个」，主按钮「加标签」，按钮打开新增抽屉）；标签池区域仍应能看到 / 操作。标签池不配颜色。

### 3.7 其它空 / 特殊状态

- 明天全被固定课占满（y = 0，没有空格）：无卡可发，用 `ui.emptyState` 显示（如「明天全是固定课，没有可排的自习」，文案自拟、给清楚状态，不必硬给按钮）。
- 空格全部已有 plan、M = 0、y > 0：无卡可发，显示见 §9。
- 标签池仍要显示；页面结构按 DESIGN §6.3：顶栏 → 卡片区 → 进度 → 标签池。

### 3.8 样式

- `schedule.css` 里**不出现任何硬编码色值**（含 `#fff`、`rgba()`），颜色 / 字号 / 间距 / 边框 / 阴影全用 `tokens.css` 变量；复用 `main.css` 已有的 `.topbar`、`.topbar-title`、`.btn`、`.btn-text`、`.input`、`.empty` 等，页面自己的布局类写进 `schedule.css`。
- 直角硬边、无渐变 / 圆角 / 模糊 / 动画 / emoji / 自定义字体；正文与标签 ≥ 12px（`--fs-sm` 以上，不要用 `--fs-xs`，本页没有允许 11px 的角标或图表轴）；点击区 ≥ 44×44；按下反馈用现成 `.btn` 行为即可。
- 390×844 下不得横向溢出；卡片内三个按钮一行放得下（间距用令牌）。`[上一张]` 的禁用态需要可见的「置灰不可点」，可用令牌配色实现（别用硬编码色）。
- 备注输入用原生 input；不要让 WebView 的输入体验问题（例如 focus 布局跳动）影响卡片。别改 `main.css` 来加样式。

### 3.9 明确不做

不切日、不排今天、不做「今天停课」、不增删固定课、不删除标签、不改历史 / 其它日期的 plan、不处理 P6 的导入冲突、不接 P4 的完成 / 未完成确认按钮、不改 `home.js`。P3 只给明天的空格写 `status: 'pending', minutes: 0` 的 plan（或更新回看时同一格已存在 plan 的标签 / 备注）。

---

## 4. P2 现成接口（已对照实际代码）

只 import 需要的函数；全部相对路径。

### 4.1 store（`../core/store.js`）

```js
import { store } from '../core/store.js';
store.get();          // 返回整库深拷贝（改它不影响库）
store.update(fn);     // fn(draft) 改副本 → 整体校验后写回；成功返回 true
```

- 写入失败（配额 / 隐私模式）：`store.update` 自己 toast「保存失败」，返回 `false`，内存态不变。
- 只有 `store.init / get / update`；`init` 只在启动用，P3 不调。**禁止直接碰 `localStorage`、禁止新建 key。**
- 数据契约以 `V1_SPEC.md` §5 为准。P3 会碰的字段：
  - tag：`{ id, name }`
  - plan：`{ id, date, periodId, tagId, note, status, minutes }`
- `store` 读取时会补齐缺省字段（timetable 的 `from/to/except`、plan 的 `tagId/note/status/minutes` 等），所以不要依赖未定义的旧字段。

### 4.2 util（`../core/util.js`）

本页会用到的（实际导出）：

| 函数 | 签名 / 返回 |
|---|---|
| `today()` | `'YYYY-MM-DD'`，全项目唯一「今天」 |
| `now()` | `{ date, time, min }`，唯一「现在」 |
| `addDays(dateStr, n)` | 日期加减，返回 `YYYY-MM-DD`；明天 = `addDays(today(), 1)` |
| `weekdayOf(dateStr)` | `1=周一 … 7=周日` |
| `activeFixed(db, dateStr, periodId)` | 该日该节生效的固定课条目或 `null`（含 weekday / from / to / except 与多条取 `from` 最晚） |
| `planOf(db, dateStr, periodId)` | 该日该节的 plan 或 `null` |
| `tagOf(db, tagId)` | 标签或 `null`（悬空 tagId） |
| `uid(prefix)` | 生成本地 id（如 `uid('g')`、`uid('pl')`） |
| `periodRange(period)` | `'08:00–09:35'` |

其它可用：`dateLabel`、`hhmmToMin`、`minToHHMM`、`periodMinutes`、`sectionLabel(index)`、`cmpDate`、`isFixedActive`、`periodState`、`pendingDue`、`currentPeriod`、`startAtPassed`。**`schedule.js` 不许出现 `new Date()`**（日期 / 星期一律走 util）。

### 4.3 ui（`../core/ui.js`）

```js
import { ui } from '../core/ui.js';
ui.toast(msg);                                    // 2 秒，同屏一条
ui.emptyState({ title, desc, actionText, onAction }); // 返回 DOM 节点，直接 append
ui.drawer({ title, body, actions, onClose });    // → { close }
ui.picker({ title, items });                      // → Promise<item|null>
```

- `ui.drawer`：`body` 是 DOM 节点（如装输入框的 div）或字符串；`actions = [{ text, primary, onClick(close) }]`。**点 action 不会自动关闭**，由 `onClick(close)` 决定；抽屉右上角自带的「关闭」、点遮罩、Esc 都会关。不要自己拼 `.mask` / `.drawer`。
- `ui.picker`：`items = [{ label, value }]`；选一项 resolve 该 item 原对象，点遮罩 / 关闭 / Esc resolve `null`。**不支持预选中 / 高亮改值**，不要期待它回显当前选择。
- `ui.confirm` 是 Promise<boolean>，P3 正常用不到。
- 抽屉 / 选择器 / 空状态 / toast 的 DOM 与样式都在 `ui.js` + `main.css`，P3 只调用。

### 4.4 router 与注册

```js
import { router } from '../core/router.js';       // 需要跳转时（P3 一般不需要）
router.register('schedule', renderSchedule, { nav: '日程' }); // 在 main.js 里、mount 之前
```

`renderSchedule(container)` 里只操作传入的 `container`（router 会先清空内容区）；切走时 router 调你返回的清理函数（若有）。不要自己画底部导航、不要改 router。

### 4.5 样式与 DOM 约定

- `index.html` 已加载 `tokens.css` + `main.css`；`schedule.css` 由 `schedule.js` 自插（§2）。`main.css` 提供 `.app`（由路由生成）、`.view`、`.topbar`、`.topbar-title`、`.btn`、`.btn.primary`、`.btn.block`、`.btn-text`、`.input`、`.empty` 等类。
- 视图内不要 `innerHTML` 拼用户数据（备注 / 标签名可能含 `<`）；用 `textContent` / DOM API。
- 页面数据在每次操作后从 `store.get()` 重新读，不要把 db 对象长期缓存。

---

## 5. 数据写入口径（P3）

新建标签不能用假 id；新建 plan 不能用假 id。统一用 `util.uid`。`store.update` 的 fn 里不要保留 draft 引用到外面（`FEATURE_SPEC.md` 3.3）。

```js
// 新建 plan 的字段（示例；写之前用 planOf 查重）
{
  id: util.uid('pl'),
  date: tomorrow,       // addDays(today(), 1)
  periodId: period.id,  // 当前卡的节
  tagId,
  note,
  status: 'pending',
  minutes: 0
}
```

回看已填过的卡时，按同一 `date` + `periodId` 找 plan，更新 `tagId` / `note`，保留 `id` / `status` / `minutes`。不要删除 plan（`[跳过]` 不写，见 §9 的边界问题）；不要写 `skipped` 记录；不要改今天的 done / skipped。

---

## 6. 自测（验收项 2）

### 6.1 起服务与造数据

1. 仓库根：`python -m http.server 8080`，打开 `http://localhost:8080/web/`（不要双击 `index.html`）。
2. **先打开页面一次**（让 `store.init()` 建库），再在浏览器控制台粘这段临时数据（验完按 6.4 清掉）：

```js
(() => {
  const pad = (n) => String(n).padStart(2, '0');
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const weekday = d.getDay() === 0 ? 7 : d.getDay();
  const db = JSON.parse(localStorage.getItem('dayup.db.v1'));
  db.tags = [{ id: 'g_1', name: '高数' }, { id: 'g_2', name: '线代' }];
  db.timetable = [
    { id: 'c_1', weekday, periodId: 'p1', name: '高等数学', room: '二教301', from: null, to: null, except: [] },
    { id: 'c_2', weekday, periodId: 'p3', name: '线性代数', room: '一教205', from: null, to: null, except: [] }
  ];
  db.plans = [
    { id: 'pl_1', date, periodId: 'p2', tagId: 'g_1', note: '第三章', status: 'pending', minutes: 0 },
    { id: 'pl_2', date, periodId: 'p5', tagId: 'g_2', note: '矩阵练习', status: 'pending', minutes: 0 }
  ];
  localStorage.setItem('dayup.db.v1', JSON.stringify(db));
  location.reload();
})();
```

3. 进「日程」应看到：固定课 p1 / p3 被跳过，已有 plan 的 p2 / p5 不弹；剩 p4 / p6 / p7 三张卡；第一张 `第 1 / 3 张 · 16:05–17:40`；下方 `已排 2 / 5 格`。

### 6.2 逐条验收（V1_SPEC 验收项 2）

| # | 要验什么 |
|---|---|
| 1 | 没有标签时先看到「先加标签」的引导；用 `ui.drawer` 新增标签；`trim`、空名、重名都被拦住；成功后列表出现、有 toast、抽屉关闭。改名同一抽屉；重名（排除自己）被拒；没有删除入口。 |
| 2 | 明天固定课不弹卡；已有 plan 的格不弹；顺序按 `settings.periods`；卡号 `第 N / M 张` 与进度 `已排 x / y 格` 用 §3.2 口径（上例 1/3 与 2/5）。 |
| 3 | 第一张 `[上一张]` 置灰不可点；选标签 + 写备注 + `[填上]` 后写入一条 `pending / minutes:0` 的 plan，进度 x+1，自动到下一张；`[跳过]` 不写任何数据；最后一张过完 toast「明天排好了」。 |
| 4 | 切去别的 tab 再回日程：已排的节不再弹卡，队列和 M 按最新数据重算；第一张 `[上一张]` 仍置灰；不记忆上次位置。 |
| 5 | 回到已填过的卡改标签 / 备注再填上：改的是同一条 plan（仍是同一个 id，不出现第二条），`status` / `minutes` 不变；不出现两条同 date+periodId 的 plan。 |
| 6 | 首页切到明天：p2 / p5 的 plan 显示红色、p1 / p3 蓝，P3 不需要改 `home.js`；p6 / p7（若已填）为红。无 JS 报错、无 404。 |
| 7 | 390×844：无横向溢出、三按钮一行、点击区 ≥44；空状态、禁用态、标签列表、长备注 / 长标签名不撑破布局；源码无硬编码色值；`schedule.js` 无 `new Date()`、无 `localStorage`。 |

### 6.3 真机（P3 代码范围之外，交接时列为待验）

P2 的验收项 8 约定在「P3 首次写入真实数据」时正式复验。P3 会话只写 web 文件，不碰 `android/` / `package.json`；新 APK 由主会话在代码验收后执行 `npm run cap:sync` → `npm run android:debug` 并安装。届时在手机上：加标签 → 排明天 → 强行停止 App → 再开，数据还在（并可在首页切到明天看到红格）。P3 汇报时把这条标「待真机复验」，不要写成已验。

### 6.4 清理

自测数据是临时样本，验完在控制台执行：

```js
localStorage.removeItem('dayup.db.v1');
location.reload();
```

不要把示例数据写进初始化、代码或提交。不要留第二套 localStorage key。

---

## 7. 交付与流程

完成后向主会话汇报：

1. 改动 / 新增文件的完整路径；
2. 验收项 2 逐条结果（怎么验的 / 结果），以及 §6.3 真机项待验；
3. 自检：无硬编码色、无 `new Date()`、无直写 localStorage、无新依赖、无控制台错误、无横向溢出；
4. 任何未决 / 偏差 / 需要主会话确认的点。

**不要自行改文档、commit、打 tag 或 push**；等主会话 review 确认后再按 `PROJECT_CONVENTIONS.md` §8.7 提交并打 `p3-done`。不要动 `p2-done` 或已有提交历史。

---

## 8. 容易踩的坑

- 「空格」在本页 = 非固定格（不管有没有 plan）；和首页 `empty` 不是同一个概念；y 不能用 M 代替。
- M 是**进入页面时**的队列长度快照；同一会话内填上 / 跳过后不重算；只有切走再回来重新渲染才重算。x / y 按数据库现算。
- 队列排除固定格 + 已有 plan 的格；重新进入时第一张的 `[上一张]` 必须置灰、不记位置（10.50）。
- 回看已填卡再填上 = 更新原 plan，不能追加第二条；更新时保留原 `id` / `status` / `minutes`。
- 已排的固定格 plan 不参与本页计数（固定优先）；P3 不去删它，那是 P6 冲突处理的事。
- `[填上]` / `[跳过]` 本身没有 toast；最后一张过完才 toast「明天排好了」；标签保存按 10.16 要 toast。
- 只有 `ui.picker` / `ui.drawer` 用来选标签、改标签；卡片本身是页面内容，但不要自己造第二种抽屉 / 弹窗 / 选择器。
- CSS 自插；勿改 `main.css` / `index.html`；`.view` 内容滚动由外壳处理。
- 标签池新增 / 改名时，注意不要无意中重置当前发卡位置或丢掉用户正在输入的备注（见 §9）。

---

## 9. 文档没写死、开工前请主会话确认（已于 2026-12-17 确认，结论见 §10）

1. **必填规则**：`[填上]` 是否必须已选标签？备注是否必须非空？（建议：标签必选、备注可空；没选标签时不写入并提示「先选标签」；标签是否默认选中第一个也请确认，建议不默认。）
2. **无卡可发时的 UI**：进入时队列为空但 y > 0（所有空格都已排）显示什么、要不要 toast？进入时 y = 0（全固定）文案确认？本次最后一张过完后卡片区保留什么（建议：显示「明天排好了」，进入时 M=0 不自动 toast）。
3. **已填卡再按 `[跳过]`**：保留原 plan（按文档字面「不写任何东西」）还是清掉这格？清掉会删除数据，需要明确授权。
4. **标签池操作与进行中的发卡**：新增 / 改名标签后，是否保持当前卡序号与未保存备注？（建议保持；标签列表可以局部刷新。）
5. **备注 / 标签比较细节**：备注是否去首尾空格？标签改名 / 新建重名判断是否先 trim 后严格相等？（建议都按 trim 后比较。）

---

## 10. 交付记录（2026-12-17）

### 10.1 提交与产物

- 代码提交：`9de0883 feat(p3): 日程安排页（标签池 + 发卡填明天）`
- 标签：`p3-done`（指向 `9de0883`），已与 `main` 一起推送到 `origin`
- `p2-done` 仍为 `00e3309`，未移动
- 新增 / 修改：
  - `web/js/views/schedule.js`（新建）
  - `web/styles/schedule.css`（新建）
  - `web/js/main.js`（仅新增 `renderSchedule` import 与 `router.register('schedule', renderSchedule, { nav: '日程' });` 两处）
- 新 debug APK：`android/app/build/outputs/apk/debug/app-debug.apk`
  - 构建时间：2026-12-17 01:38:05（本机时间）
  - 大小：4,576,878 字节
  - SHA-256：`2813683C5B1B0DFE79B7B9F52D6C504170A370B4F62379EAB3173E0B994FDC5F`
  - 已确认包内包含 `assets/public/js/views/schedule.js`、`assets/public/styles/schedule.css` 及最新 `main.js`

### 10.2 已确认的口径

1. **必填规则**：标签必选、备注可空、不默认选中标签；未选标签点填上时不写库、不前进，并 toast「先选标签」；正常填上成功不 toast。
2. **无卡可发与最后一张**：
   - 进入时 `y = 0`（明天全是固定课）：显示「明天全是固定课，没有可排的自习」，不自动 toast。
   - 进入时 `M = 0` 且 `y > 0`（全部已排）：显示「明天排好了」与最新进度，不自动 toast。
   - 本次最后一张填上或跳过成功后：仍停留在最后一张，不切空状态；`[跳过]` 置灰，`[填上]` 保持可用，可继续修改；首次完成最后一张时 toast 一次「明天排好了」，之后继续修改不重复 toast。
   - 空状态优先级：全固定 → 无卡 / 已完成 → 无标签 → 发卡。
3. **已填卡再跳过**：保留原 plan，不写不删；进度 x 不变；跳过后回到该卡仍回显原 plan。
4. **标签池与发卡状态**：新增 / 改名只局部刷新标签区，保持当前卡序、队列、M、未保存备注；当前选中标签被改名时同步更新卡片显示名。
5. **trim 与重名**：备注保存前 `trim()`；标签名称 `trim()` 后非空；与其他标签 `trim()` 后名称做区分大小写的严格相等比较，改名排除自己。

### 10.3 实现要点

- 每次进入页面用 `util.today()` + `util.addDays(..., 1)` 计算明天，固定课与 plan 判断只走 `util.activeFixed` / `util.planOf` / `util.tagOf`。
- 队列和 M 仅在进入页面时计算一次；本次会话内填上 / 跳过不重算；切走再回来按最新数据库重算。
- `M` = 本次待发卡数；`y` = 全部空格数；`x` = 空格中已有 plan 的格数，每次成功填上后从最新 `store.get()` 重算。
- 新 plan 用 `util.uid('pl')`，字段为 `{ id, date, periodId, tagId, note, status: 'pending', minutes: 0 }`；回看已填卡再填上只更新 `tagId` / `note`，保留原 `id` / `status` / `minutes`。
- `store.update()` 返回 `false` 时不前进、不关抽屉、不假装成功。
- 标签新增 / 改名共用 `ui.drawer`（`actions` 仅「保存」，右上角自带「关闭」）；选标签只用 `ui.picker`。
- 长标签在卡片、标签池及本页打开的 `ui.picker` 中换行：仅给本次 picker 面板加 `.schedule-picker` 局部类，未改 `ui.js` / `main.css`。

### 10.4 验收结果（V1_SPEC 验收项 2）

- 使用静态服务器 `http://localhost:8080/web/` 与隔离无头 Chrome，390×844 视口；最终 5 组浏览器断言共 244 项全部通过。
- 覆盖：无标签引导、新增 / 改名抽屉校验、固定课与已有 plan 排除、顺序、`M` / `y` 计数、首张上一张禁用、填上 / 跳过 / 回看、最后一张停留与 toast、保存失败重试、切页重入、幂等更新保留 `id/status/minutes`、首页明天颜色联动、长标签 / 长备注 / 空格状态、真实坐标点击与原生输入。
- 源码检查：`schedule.js` 无 `new Date(`、`localStorage`、`innerHTML`、`fetch`；`schedule.css` 无硬编码色值、原始 `px`、`--fs-xs`、动画、过渡、自定义字体。
- 已知环境现象：Chrome 会自动请求 `/favicon.ico` 并得到 404（仓库无 favicon，`index.html` 不在 P3 边界内）；除此之外无 JS 控制台错误、无失败的应用资源请求。

### 10.5 待办与边界

- **真机持久化复验：✅ 已通过（2026-12-17 用户确认）**：安装本次重新构建的 `app-debug.apk`，验证加标签 → 排明天 → 强行停止 App → 再打开数据仍在，并在首页切到明天确认红格；这是 P2 验收项 8 的正式复验。
- 构建时 `npm run cap:sync` 曾打印一条进入 `C:\Users\HP\AppData\Roaming\capacitor` 的 EPERM 日志，但 Web 资源复制与插件更新均已完成；`npm run android:debug` 随后在完整权限下 `BUILD SUCCESSFUL`。
- P3 会话未改 `android/` 源码、`package.json`、`server/`、`.inspect/` 或其它视图；本次仅为出真机包执行了 `cap sync` 与 Gradle 构建，生成物未提交。

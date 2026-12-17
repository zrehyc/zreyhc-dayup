# dayup · P5 交接说明（任务 + 设置 + release APK）

> 工作包：P5 任务与设置（V1_SPEC 验收项 6、7 + APK 可安装）
> 核对时间：2026-12-17 20:05（工作区 `E:\dsh\dayup`）
> 依据：`FEATURE_SPEC.md` §2.3 / §2.4 / §3 / §4.2 / §5.1 / §8 / §9.1 / §10.9–10.20 / §10.33–10.51 / §11；`V1_SPEC.md` §2.2、§2.5、§5、§7、§8 验收项 6、7；`DESIGN.md` §2–§6.5、§7、§8；`PROJECT_CONVENTIONS.md`；`PROJECT_BRIEF.md`。
> 优先级：`FEATURE_SPEC.md` §10、§11 > 其它章节 > `V1_SPEC.md` > `DESIGN.md` > `PROJECT_CONVENTIONS.md`。本文件只记录当前仓库事实、接口、待确认项与建议，不新增需求。
> 状态：✅ **P5 已交付并验收通过（用户确认，2026-12-17）**，收尾标签 `p5-done`；代码基线 `e2b12d0`。**本文件是开工前的历史交接件**：§1 仓库事实、§2 待授权、§5 待确认和「尚未开始」都是当时快照，已被实际交付取代；P6 请看 `P6_HANDOFF.md`，当前状态以 `HANDOFF.md` 为准。

---

## 0. 开工前按顺序读

`P5_HANDOFF.md`（本文件）→ `FEATURE_SPEC.md`（重点 §2.3、§3、§4.2、§5.1、§8、§9.1、§10.9–10.20、§10.33–10.51、§11）→ `V1_SPEC.md`（§2.2、§2.5、§5、§7、§8 验收 6、7）→ `DESIGN.md`（§2–§6.5）→ `PROJECT_CONVENTIONS.md` → `PROJECT_BRIEF.md`。

需要核对实际接口时直接读 `web/js/core/`、`web/js/views/home.js`、`web/js/views/schedule.js`、`web/js/views/record.js`、`P4_HANDOFF.md` §4、`P3_HANDOFF.md` §4 / §10。

**读完先别动手。** 先向主会话回：

1. 用三句话复述 P5 要做什么；
2. 你理解的边界（可改文件、共享层例外、不能碰什么）；
3. 你的执行步骤和自测计划；
4. 对 §5 的待确认项逐条给出判断和建议，等主会话确认后再写代码。

---

## 1. 当前仓库事实（2026-12-17 20:05 核对）

- 仓库：`E:\dsh\dayup`，Windows / PowerShell。最近提交仍是 `8821767 docs(p3): 补交付记录与 P4 交接提示`；标签 `p2-done`、`p3-done` 不要动。
- **P3 真机复验已通过**（用户 2026-12-17 确认）；已写入 `HANDOFF.md` / `PROJECT_BRIEF.md` / `P3_HANDOFF.md`。
- **P4 代码已完成、浏览器验收通过；待真实验收**（22:00 后 p6、22:30 后 p7、次日跨天锁定）。代码在工作区未 commit、无 `p4-done` 标签。核对时 `git status --short` 为：
  - `M FEATURE_SPEC.md`（主会话/P2 写入 §10.51 等，开工前已在工作区）；
  - `M web/js/main.js`（P4 加了 `renderRecord` import 与 `record` 注册）；
  - `M web/js/views/home.js`（P2 方案 A 的 `{body, actions}` 扩展 + P4 经授权的四处 `live / refresh` 纯追加）；
  - `?? web/js/views/record.js`、`?? web/styles/record.css`（P4 新建）。
  > 以上 git 状态是 2026-12-17 20:05 的快照。主会话随后会做 checkpoint commit（见 `HANDOFF.md` §5 第 1 条）；P5 开工前先 `git log --oneline -3` 看一眼最新提交。
- **P5 开工前建议主会话先把当前 P4 / P2 的工作区改动做一次 checkpoint commit（先不打 `p4-done`），让 P5 从干净基线开始**；否则 P5 的 diff 会混入 P2 / P4 未提交改动。
- `web/js/main.js` 当前只注册了 `home`、`schedule`、`record`；`task`、`settings` 仍是 router 统一占位页（「这个页面还没做」）。`web/js/views/task.js`、`settings.js`、`web/styles/task.css`、`settings.css` **尚未创建**。
- 当前 `home.js` 已导出 `home = { render, setCellFooter, refresh }`，`home.refresh()` 已实现：已挂载时按当前 `viewDate` 重读 `store.get()` 整页重绘并返回 `true`；未挂载返回 `false`、不报错（见 `FEATURE_SPEC.md` §4.5 / §10.51）。这是 P4 工作区里的代码，P5 开始前应先确认主会话已提交基线。
- 当前 [package.json](E:/dsh/dayup/package.json) 脚本只有 `cap:add:android`、`cap:sync`、`android:debug`，**没有 release 脚本**；`android/app/build.gradle` 的 `release` 只设了 `minifyEnabled true` + proguard，**没有 signingConfig**；`versionCode 1`、`versionName "1.0"`。
- 当前 APK 产物只有 `android/app/build/outputs/apk/debug/app-debug.apk`（2026-12-17 01:38:05，仅含 P3 及之前代码；P4 未重建 APK）。
- 浏览器预览**必须起静态服务器**：仓库根 `python -m http.server 8080` → `http://localhost:8080/web/`；不能双击 `index.html`。浏览器和 APK 的 localStorage 是两套（origin 不同），不互通，属正常。

---

## 2. 文件边界（共享层与 release 相关授权均待主会话确认）

**按 `PROJECT_CONVENTIONS.md` §3，P5 可新建 / 修改：**

| 文件 | 动作 |
|---|---|
| `web/js/views/task.js` | 新建：任务页 |
| `web/styles/task.css` | 新建：任务页样式（由 `task.js` 自插 `<link>`） |
| `web/js/views/settings.js` | 新建：设置页（作息表、周课表、导入入口、清空数据、关于） |
| `web/styles/settings.css` | 新建：设置页样式（由 `settings.js` 自插 `<link>`） |

**共享层例外（待主会话明确授权，照 P3 / P4 先例）：**

- `web/js/main.js`：只允许加两处 import（`renderTask`、`renderSettings`）和两处 `router.register`（`task` → `{ nav: '任务' }`、`settings` → `{ nav: '设置' }`，在 `router.mount('#app')` 之前）；或由主会话自己改。
- 若 P5 由主会话授权修改 `main.js`，只动这四行新增，不碰 P4 已加的 `record` 注册与其它代码。

**release APK 相关（默认不在 P5 文件表内，须主会话单独裁决 / 授权）：**

- `package.json`（加 `android:release` 脚本？）与 `android/app/build.gradle`（签名配置？）等属于共享层 / `android/`，当前 P5 文件表未授权。
- 密钥（keystore）与密码绝对不能提交进仓库；keystore 放哪里、alias / 密码怎么给、是否生成 / 是否复用，由主会话决定。`PROJECT_CONVENTIONS.md` §11 已提示「release keystore 丢了就再也发不了同一 App 的更新」，要备份。
- 如果主会话不授权 P5 改 `android/` / `package.json`，P5 只完成 web 代码与浏览器验收，把 release 构建交给主会话；不要自行改边界外文件。

**不要动：**

- P4 的 `web/js/views/record.js`、`web/styles/record.css`；
- `web/js/views/home.js`、`web/styles/home.css`、`schedule.js`、`schedule.css`；
- `web/js/core/*`、`web/index.html`、`web/styles/tokens.css`、`web/styles/main.css`；
- `android/`（未获 release 授权时）、`package.json`、`package-lock.json`、`capacitor.config.json`、`server/`、`.inspect/`；
- 任何已有 `.md`（本交接件只读；发现写错请报告，不要直接改）；
- 不加依赖、不加构建步骤、不写测试脚手架 / README / CI 文件；不自绘抽屉 / 弹窗 / 选择器 / 底部导航。

**自插样式照抄现有做法：**

```js
const CSS_ID = 'task-css'; // settings.js 用 'settings-css'
function ensureStyle() {
  if (document.getElementById(CSS_ID)) return;
  const link = document.createElement('link');
  link.id = CSS_ID;
  link.rel = 'stylesheet';
  link.href = './styles/task.css'; // settings.js 用 './styles/settings.css'
  document.head.appendChild(link);
}
```

---

## 3. 需求口径速查（详见原始文档）

### 3.1 任务页（`FEATURE_SPEC.md` §5.1；`V1_SPEC.md` §2.2；验收项 6）

- 只装**严格任务**，字段：`title`、`startAt`、`dueDate`、`done`。**不挂标签、不计时长、不影响柱状图。**
- 必填规则（10.39）：`title` 必填、`dueDate` 必填、`startAt` **可空**（`null` 或空串）。`startAt` 为空的任务不参与「已到点置顶」，也不进首页提示条的到点分支（`util.startAtPassed(task)` 已是这个口径）。
- 截止只到日：`dueDate` 是 `YYYY-MM-DD`，表单没有时刻输入；行上显示「今天截止」或「12.09 截止」（例）。
- 行操作：
  - 左侧勾选框管完成；可反勾（点已完成勾选框即改回未完成）；
  - 点整行**其它位置** → 底部抽屉，里面改 `title` / `startAt` / `dueDate`；
  - 抽屉底部 `[删除任务]`，二次确认（`ui.confirm`）；
  - 顶栏右侧 `[ + 新任务 ]` 新建。
- 排序：① 开始时间已到且未完成 → 置顶组（行首琥珀竖条），按 `startAt` 升序；② 其余未完成，按 `dueDate` 升序；③ 已完成沉底，灰 + 删除线。
- 逾期：未完成且 `dueDate < 今天` → 截止日文字标红（用 `--red-ink` 等令牌）。
- **行上不显示开始时间**（10.20）；开始时间只在编辑抽屉里出现。
- 空状态：「还没有任务，加一个『交算法作业』」+ 主按钮（按钮文案未写死，见 §5）。
- 验收项 6。

### 3.2 设置页（`FEATURE_SPEC.md` §8；`V1_SPEC.md` §2.5；验收项 7）

#### 作息表

- 列出每节 `HH:mm–HH:mm` + `[编辑]`；每行编辑用两个原生时间输入（`<input type="time">`）+ 底部「保存」。
- V1 **只允许改开始 / 结束钟点，不允许增删节次**：固定 **7 大节**，id 稳定 `p1`–`p7`。
- 校验：`HH:mm`、`end > start`、相邻节不重叠。
- 改完立即生效；**历史 `minutes` 不变**（只改 `settings.periods`，不碰任何 `plans.minutes`；验收 7）。
- 不写死 95 / 25；显示 / 计算用 `util.periodMinutes(period)` 或 `periodRange(period)`。

#### 周课表

- 列表**只显示今天生效的课**（`util.isFixedActive(entry, util.today())`；今天生效 = weekday 匹配且 `date ∈ [from, to]` 且不在 `except`）。
- 每行格式示例：「周三 · 第 2 节 · 高等数学 · 管理楼3210 · 至 1/3」。
- 点行可改**课名 / 地点**；**生效日期范围与停课日只读**（想改就改文件重导）。
- 可删除当前生效的课。
- `[ + 加一门 ]`：表单抽屉（星期 7 个文字按钮、节次 7 个文字按钮、课程名、地点）；手录课写 `from: null, to: null, except: []`（全程生效）。
- 同一 `weekday + periodId` 允许多条（导入的课按日期范围错开），**手录冲突时提示「这节已经有课了」**（11.4；冲突检查范围见 §5）。
- `timetable` 字段：`{ id, weekday(1–7), periodId('p1'–'p7'), name, room, from, to, except }`。

#### 导入课表（.ics）

- 设置页**常驻一行**「导入课表（.ics）」/「从 .ics 导入」入口；具体流程归 **P6**（`web/js/core/ics.js`、首启动导入弹窗、设置页入口）。
- P6 会在 `settings.js` 挂入口（`PROJECT_CONVENTIONS.md` §3 写明「在 settings.js 挂入口（改这一处要与 P5 说明）」）。P5 不要实现 ICS 解析，入口的 hook / 占位形态待主会话裁决（见 §5）。
- P6 首启动钩子位置已在 `main.js`：启动时若 `window.dayupOnboarding` 是函数，会调用 `window.dayupOnboarding({ db: store.get() })`；P5 不要实现导入引导。

#### 清空数据（10.17 / 10.42 / 10.3）

- 二次确认弹窗（`ui.confirm`）：文案「清空后所有记录和标签都找不回来，确定？」+ `[取消] [清空]`。
- 确认后重置为：

```js
{
  version: 1,
  settings: {
    theme: 'light',
    onboarded: true, // 保持 true，不再弹首次导入引导
    periods: DEFAULT_PERIODS.map((p) => ({ id: p.id, start: p.start, end: p.end })),
  },
  timetable: [],
  tags: [],
  tasks: [],
  plans: [],
}
```

- 全清，**含标签池**（一次性破例；日常标签不能删）。
- 成功 → toast「已清空」→ 「首页重渲染」（如何做见 §5：清空时当前视图是 settings，首页未挂载）；**必须立刻丢弃内存态**，之后所有读写从最新 `store.get()` 取，不保留旧 `db` 引用。
- 写入失败（`store.update()` 返回 `false`）：不 toast「已清空」，保持现场（`store` 自己已 toast「保存失败」）。

#### 关于

- `dayup v1.0`，无链接、无二维码。

---

## 4. 当前实际可用接口（已对照仓库代码）

### 4.1 `store`（`web/js/core/store.js`）

```js
import { store, DEFAULT_PERIODS } from '../core/store.js';
store.get();          // 整库深拷贝
store.update(fn);     // fn(draft) 修改副本 → 校验写回；成功 true，失败 false（失败时 store 已 toast「保存失败」）
```

- `DEFAULT_PERIODS` 是导出的冻结数组（p1–p7 默认值）；重置时 `map` 成普通对象，不要直接改冻结对象。
- **没有 `store.reset()`**；P5 用 `store.update((d) => { ... })` 在副本上整体替换字段即可，不改 `store.js`。写 `d.version / d.settings.theme / d.settings.onboarded / d.settings.periods / d.timetable / d.tags / d.tasks / d.plans`；`store.update` 会 `normalize` 后写回。
- 任务结构：`{ id, title, startAt, dueDate, done }`；`startAt` 可为 `null` 或空串（normalize 后为 `null`），`dueDate` 为 `YYYY-MM-DD`。
- 固定课结构：`{ id, weekday, periodId, name, room, from, to, except }`；缺省 `from/to` 为 `null`、`except` 为 `[]`。
- `store.init()` 只在 `main.js` 启动时调用；P5 不调用。
- 禁止 `localStorage`、禁止新 key、禁止保留 / 持有 `draft` 引用。

### 4.2 `util`（`web/js/core/util.js`）

本项目会用到：

- 时间 / 日期：`today()`、`now()`（`{date,time,min}`）、`addDays(date,n)`、`weekdayOf(date)`、`dateLabel(date)`、`hhmmToMin(hhmm)`、`minToHHMM(min)`、`cmpDate(a,b)`、`uid(prefix)`；
- 作息：`periodMinutes(period)`、`periodRange(period)`、`sectionLabel(index)`、`currentPeriod(periods)`；
- 固定课：`isFixedActive(entry, date)`、`activeFixed(db, date, periodId)`；
- 任务：`startAtPassed(task)`（`startAt <= now 的 date+T+time` 即已到点；空 `startAt` 返回 `false`）；
- 状态：`periodState(period, date, db)`、`pendingDue(period, date)`、`planOf(db, date, periodId)`、`tagOf(db, tagId)`。

**时间 / 今天 / 现在 / 状态只用 `util`**；`task.js` / `settings.js` 禁止自己 `new Date()`（`util.weekdayOf` / `today` 内部已有 Date）。校验 `HH:mm` 可用正则 + `hhmmToMin`，注意 `util.hhmmToMin` 本身不校验格式。周几显示可用 `weekdayOf` 或直接由 1–7 映射，不要在业务代码里 `new Date()`。

### 4.3 `ui`（`web/js/core/ui.js`）

```js
ui.toast(msg);                                        // 2 秒，同屏一条
ui.confirm({ title, message, okText, cancelText });  // Promise<boolean>；okText 默认「确定」
ui.emptyState({ title, desc, actionText, onAction }); // 返回 DOM 节点
ui.drawer({ title, body, actions, onClose });        // → { close }；点 action 不自动关闭
ui.picker({ title, items });                         // → Promise<item|null>；items=[{label,value}]
```

- P5 一律调用 `ui.drawer` / `ui.confirm` / `ui.emptyState` / `ui.toast`（标签、星期、节次若需选择器只能用 `ui.picker`；但设置页「星期 7 个文字按钮、节次 7 个文字按钮」是抽屉内表单选项，按规格做文字按钮，不要另造一套选择器）。
- 抽屉点遮罩 / 右上角「关闭」/ Esc 也会关；`actions = [{ text, primary, onClick(close) }]`。
- 数据写入失败时 `store.update` 已 toast「保存失败」；P5 不要再弹一次，保持抽屉 / 输入现场。

### 4.4 `router`（`web/js/core/router.js`）

```js
import { router } from '../core/router.js';
router.register('task', renderTask, { nav: '任务' });
router.register('settings', renderSettings, { nav: '设置' });
router.navigate('home');   // 需要时
router.current();
```

- tab 顺序固定：`home → task → schedule → record → settings`；底部导航只由 router 生成，视图内禁止自绘 tab。
- 视图 `render(container)` 可返回清理函数（切走时调用）。
- 任务页 / 设置页顶栏用 `.topbar` / `.topbar-title` / `.btn` / `.btn-text` 等 `main.css` 现有组件，不要改 `main.css`。

### 4.5 `home`（`web/js/views/home.js`）

- `home = { render, setCellFooter, refresh }`；`home.refresh()` 为 P4 追加的公开刷新接口（无参数 → 布尔）。
- **已挂载时**（当前视图是首页）按当前 `viewDate` 重读 `store.get()` 整页重绘，返回 `true`；**未挂载时返回 `false`** 什么也不做。
- 不要在 settings/task 里直接调 `home.render(...)` 当刷新（挂载入口，会多挂一个首页 + 定时器），不要操作首页 DOM，不要路由 hack。

### 4.6 P6 钩子（`web/js/main.js`）

- 启动时会检查 `window.dayupOnboarding`；若为函数则调用 `window.dayupOnboarding({ db: store.get() })`（P6 首启动导入引导用）。P5 不实现此类弹窗。

---

## 5. 开工前必须确认的口径与接口（不要自行拍板）

> 下列没有在 `FEATURE_SPEC.md` / `V1_SPEC.md` 写死的点，先向主会话给建议并等裁决。括号内为建议，采用与否由主会话定。

### 5.1（待授权）`main.js` 的 `task` / `settings` 注册

- P5 需要把 `task`、`settings` 从占位页变成真页面，但 `main.js` 是共享层，`PROJECT_CONVENTIONS.md` §3 的 P5 文件表未明确授权。
- **建议**：照 P3 / P4 先例授权 P5 只在 `main.js` 新增两处 import 和两处 register（`router.register('task', renderTask, { nav: '任务' });`、`router.register('settings', renderSettings, { nav: '设置' });`，在 `router.mount('#app')` 之前），或由主会话自己改。
- 开工前先确认主会话已把 P4 工作区改动 checkpoint commit；如果没提交而直接开 P5，P5 不要 `git checkout / reset` 或回退 P2/P4 的未提交文件。

### 5.2（待主会话定）清空数据后的「首页重渲染」怎么做

- 执行清空时当前视图是 `settings`，首页并未挂载；P4 的 `home.refresh()` 未挂载时返回 `false`，无法重绘一个不存在的首页。
- **建议方案**：清空成功后仍停留在设置页，用最新 `store.get()` 重渲染设置页（重置为空 / 默认作息）；toast「已清空」；之后用户切到首页时 router 必然重新渲染首页（新数据）；同时不保留任何旧 db 引用。若主会话把「首页重渲染」理解为清空后立即回首页，则成功后调用 `router.navigate('home')`（注意 toast 仍会显示在首页底部），请明确选哪种；不要调用 `home.render` / 操作首页 DOM。

### 5.3（待定接口）设置页的导入课表入口与 P6 的衔接

- 设置页必须有常驻一行「导入课表（.ics）」；但 ICS 解析、首启动弹窗、清空重导流程归 P6。
- **建议**：P5 只渲染这一行与 `[导入]` 按钮，点击时若存在约好的 P6 全局钩子（例如 `window.dayupImport`）则调用，否则不做动作 / 给占位提示（具体文案请主会话定）；P6 后续在 `settings.js` 这一处挂上自己的入口（PROJECT_CONVENTIONS 已允许 P6 改这一处），P5 不写解析逻辑。请主会话确认 hook 名字、无 P6 时的点击表现与行文案；不要让 P5 自行实现 ICS。

### 5.4（待授权）release APK 的签名、构建脚本与可改文件

- 现状：`package.json` 无 release 脚本；`android/app/build.gradle` 的 `release` 没有签名配置，只能出 unsigned 包；versionCode 1 / versionName 1.0；keystore 尚不存在（核对时仓库无 keystore）。
- **建议**：由主会话决定并书面授权：
  1. 是否授权 P5 修改 `android/app/build.gradle`（加 signingConfig）、`package.json`（加 `android:release` 脚本）、`.gitignore`（忽略 keystore / 密码文件），还是由主会话自己构建 / 签名；
  2. keystore 的存放位置（不进仓库）、alias 与密码怎么交给构建（本机环境变量 / gradle.properties？不要写入仓库）、由谁生成和备份；
  3. `versionCode` / `versionName` 是否保持 1 / "1.0"（若发后续更新通常要递增 versionCode，请主会话定）；
  4. release APK 验收口径：安装到真机、能打开不白屏、验收项 6 / 7 / 持久化；输出 `android/app/build/outputs/apk/release/` 下的实际文件名、大小、SHA-256。
- 未获明确授权前，P5 不碰 `android/`、`package.json`、`.gitignore`、keystore。

### 5.5（待确认）周课表的行格式、无 `to` 显示、删除与手录冲突

- **行里的「第 2 节」**：这里的 N 是 p1–p7 的**大节序号**（p2 → 第 2 节），还是小节号（p1 → 1-2 节）？**建议**：按大节序号显示（与「节次 7 个文字按钮」和 `periodId` 直接对应），例：p2 →「第 2 节」；如主会话要改称「第 2 大节」请明示。
- 手录 / `to: null` 的课程行尾「至 1/3」显示什么？**建议**：`to` 有值显示 `至 M/D`；`to` 为 null 显示「不限」或省略；`from` 与 `except` 在编辑抽屉中只读展示，空时显示「无」或省略，由主会话确认。
- 删除当前生效课程：点击行 → 抽屉里 `[删除这门课]`？是否二次确认（`ui.confirm`）还是直接删？规格只明确任务删除二次确认与清空数据二次确认，课程删除未写死；**建议**：抽屉底部 `[删除这门课]`，二次确认后再从 `timetable` 删除（只删该 entry），文案由主会话确认。
- 手录冲突检查范围：同一 `weekday + periodId` 已有**任何** `timetable` 条目就拒绝，还是只有该时段今天生效的课才拒绝？**建议**：手录课 `from/to = null` 是全程生效，只要同一 `weekday + periodId` 已有任何条目就 toast「这节已经有课了」不写入（导入的多条仍可并存）；若主会话只要求今天生效冲突，请明示。

### 5.6（待确认）任务页细节口径

- 截止日文字：今天 →「今天截止」；其它 → `MM.DD 截止`（例「12.09 截止」）；跨年是否带年份未写死，**建议**同年用 `MM.DD 截止`、跨年补 `YYYY.MM.DD 截止`，或全部 `MM.DD`，请主会话定。
- 排序并列：同一 `dueDate` 的未完成任务、同一 `startAt` 的置顶任务、已完成任务之间怎么排？**建议**稳定保持 `store.get().tasks` 原有顺序（或按 `dueDate` 后再按 `title`，请主会话定）；不要写不必要的复杂排序。
- 开始时间输入：建议原生 `<input type="datetime-local">`（值 `YYYY-MM-DDTHH:mm`，可清空 → `null`）；截止日期 `<input type="date">`（`YYYY-MM-DD`）。新建 / 编辑表单抽屉的底部按钮文案（建议 `[保存]` primary，编辑抽屉另加 `[删除任务]`；新建无删除）请确认。
- 空状态主按钮文案：规格只写「+ 主按钮」，**建议**「加一个」或「新任务」，请主会话定。
- 删除任务确认文案：`ui.confirm` 的 title / message / okText / cancelText，**建议**「删除任务」「删掉后就找不回来了，确定？」/「删除」/「取消」；请确认或由 P5 用自然文案（不改变行为）。

### 5.7（待确认）作息表校验边界与文案

- 「相邻节不重叠」：建议 `prev.end <= cur.start` 且 `cur.end <= next.start`（首尾相接不算重叠），每节 `start < end`；是否允许相等请确认。
- `HH:mm` 校验：严格两位小时 / 两位分钟、`00:00–23:59`；错误提示文案未写死，**建议** `时间格式要 HH:mm` / `结束要晚于开始` / `和相邻节重叠了`（不改变行为，主会话可改）。
- 保存成功是否关闭编辑抽屉、是否 toast：规格只说底部「保存」；**建议**保存成功关闭抽屉并刷新列表（结果可见，不额外 toast；失败保持抽屉，由 store toast「保存失败」）。

---

## 6. 建议执行步骤（待 §5 确认后）

1. 等主会话确认 §5、完成 P4 工作区 checkpoint commit；读实际 `git status` / `main.js` / `settings` 占位情况。
2. 新建 `web/js/views/task.js` + `web/styles/task.css`：自插样式，渲染任务页；按 §3.1 实现列表、排序、勾选、新建 / 编辑抽屉、删除二次确认、空状态；所有读写走 `store.get()` / `store.update()`，时间 / 状态走 `util`。
3. 新建 `web/js/views/settings.js` + `web/styles/settings.css`：自插样式；作息表列表 + 编辑抽屉校验保存；周课表只显示今天生效、编辑课名 / 地点、只读日期 / 停课日、删除、手录加课；导入入口按 §5.3；清空数据（`ui.confirm` 二次确认 + 重置 + toast「已清空」+ 重新渲染）；关于。
4. 按主会话授权在 `main.js` 加两 import + 两 register（或由主会话改）。
5. 自测并汇报；如获 release 授权，按 §5.4 配置签名 / 构建并给出 APK 路径、大小、SHA-256 与真机 / 可安装性结果。
6. **不要自行 commit / 打 tag / push**；主会话验收后再按 §8 交付。

---

## 7. 自测与验收计划

### 7.1 预览与通用

- 仓库根起 `python -m http.server 8080`，访问 `http://localhost:8080/web/`；隔离无头 Chrome，390×844 视口，真实坐标点击 / 原生输入。
- 临时测试数据只写进隔离浏览器 profile 的 `localStorage['dayup.db.v1']`，验完 `localStorage.removeItem('dayup.db.v1')` / 清 profile；不写进代码或初始化。
- 每次刷新确认未注册的占位页变成了真页面，原首页 / 日程 / 记录无回归、无 404（Chrome 自动请求 `/favicon.ico` 的 404 属已知，与 P3/P4 一致）、无控制台错误、无横向溢出。

### 7.2 任务页（验收项 6）

- 空状态：「还没有任务，加一个『交算法作业』」+ 主按钮；点主按钮 / 顶栏 `[ + 新任务 ]` 能打开新建抽屉。
- 新建校验：`title` 必填（空白 / 纯空格拒绝）、`dueDate` 必填；`startAt` 可空；空 `startAt` 不置顶、不改变首页提示条到点分支行为。
- 行上不显示开始时间；截止日显示「今天截止」/「MM.DD 截止」；未完成且 `dueDate < today` 标红，已完成不标红。
- 排序：置顶组（`startAt` 已到且未完成）按 `startAt` 升序 + 行首琥珀竖条；其余未完成按 `dueDate` 升序；已完成沉底灰 + 删除线；勾选 / 反勾后立刻重排。
- 点行非勾选区打开编辑抽屉：回显 title / startAt / dueDate；保存走 `store.update`；失败保留抽屉；`[删除任务]` 二次确认后删除，取消不删。
- 所有操作后 `store.get().tasks` 字段正确、`done` 反转正常；不产生 plan / 不改 tags / 不影响记录页。
- 首页提示条联动：任务有 `startAt` 已到 / `dueDate <= today` 时首页提示条仍按 P2 逻辑显示；任务页完成后切回首页显示更新（只读 `tasks`，不用 P5 改 home）。

### 7.3 设置页（验收项 7）

- 作息表：7 行默认 `08:00–09:35` … `22:05–22:30` + `[编辑]`；改某节 start/end 保存 → `store.get().settings.periods` 更新，首页 / 日程 / 记录立即用新时间；**已有 plan 的 `minutes`（含历史 done）不变**；非法 `HH:mm`、`end <= start`、与相邻节重叠全部拒绝并保持抽屉 / 原值；不能增删节次、id 不变。
- 周课表：只用今天生效条目显示（今天 weekday 匹配、`from/to` 范围、`except` 排除、多条同格时按 util 规则）；显示行格式与只读范围 / 停课日；改课名 / 地点只改该字段，`from/to/except` 不变；删除当前生效课只删该 entry；手录加课写出 `from:null,to:null,except:[]`，星期 / 节次 7 个文字按钮选择正确，冲突时 toast「这节已经有课了」不写入；未来 / 过去 / 停课的固定课不出现在今天的列表。
- 导入入口：按 §5.3 裁决验证行存在、按钮可点 / 无 P6 时行为；不出现网络请求 / ICS 解析。
- 清空数据：点清空 → `ui.confirm` 弹窗文案与 `[取消] [清空]`；取消不改数据；确认后 `store.get()` 精确为默认 7 节 + `onboarded:true` + 其余数组空（含 tags、plans、timetable、tasks）；toast「已清空」；按裁决验证首页重渲染 / 设置页刷新；清空后旧引用不会写回；`onboarded:true` 时启动不弹 P6 首启动引导。
- 关于显示 `dayup v1.0`、无链接 / 二维码。
- 切到首页 / 任务 / 日程 / 记录 / 设置再切回：无报错、无重复挂载。

### 7.4 静态自检

- `task.js` / `settings.js`：无 `new Date(`、无 `localStorage` / `sessionStorage`、无 `innerHTML` 拼用户数据（用 `textContent` / DOM API）、无网络请求 / 新依赖；时间 / 今天 / 状态只调 `util`；数据只走 `store.get()` / `store.update()`；所有写库失败不假成功、不丢现场。
- `task.css` / `settings.css`：无硬编码色值、无原始 px（结构尺寸用 tokens / 0 / 百分比并说明理由）、`--fs-xs` 只用于状态角标、无圆角 / 动画 / 渐变 / 模糊 / 自定义字体；点击区 ≥44×44，正文 / 标签 ≥12px；390×844 无横向溢出。
- `git diff` 只在主会话授权文件；未改 P4 / P2 / P3 已有文件（除授权 `main.js` 四行新增）；未提交任何 keystore / 密码 / 构建产物到仓库。

### 7.5 release APK（如主会话授权 / 主会话构建后复验）

- 记录构建命令、`versionName/versionCode`、是否使用 release 签名、APK 输出路径 / 大小 / SHA-256；不把 keystore / 密码写入仓库或交接件。
- 真机/模拟器可安装并打开、不白屏、安全区 / 滚动正常；数据持久化（关掉重开）与验收项 6、7 的真机基本流程；已知原生测试如不在 P5 范围则明确写待主会话真机验收。

---

## 8. 交付时向主会话汇报

1. 改动 / 新增文件完整路径；
2. 验收项 6、7 逐项结果（哪些在浏览器、哪些待真机）；release APK 状态（是否构建、产物路径 / SHA-256、签名 / 安装情况）；
3. 自检结果（无硬编码色、无 `new Date()`、无直写 localStorage、无新依赖、无控制台错误 / 404、无横向溢出、未越界）；
4. §5 每一项最终采用了哪个口径、是否有偏离；
5. 未决 / 待授权 / 待真机项；明确不自行 commit / 打 tag / push，等主会话验收。

---

## 9. 容易踩的坑

- 任务页：`startAt` 可空，空串 / `null` 不置顶；不要行上显示开始时间；勾选框点击不要冒泡打开抽屉；已完成沉底、灰 + 删除线；逾期只标未完成；任务不影响标签 / 记录；首页提示条只读 `tasks`（P2 已写好，别在 P5 改 home）。
- 设置页作息：**不能增删节次**、不能改 id；只改 `settings.periods` 的 `start/end`，历史 `plans.minutes` 绝对不动；`HH:mm` 要严格校验；保存失败不关抽屉。
- 周课表：列表只显示今天生效，不是全部 `timetable`；手录 `except: []`、`from/to: null`；编辑不得覆盖 `from/to/except`；删除课程只删 entry，不要动同格 plan（固定优先只是显示规则）。
- 清空数据：不能直写 `localStorage` / 改 `store.js`；用 `store.update` 整体替换字段；`onboarded` 保持 `true`；`DEFAULT_PERIODS` 是冻结的，要复制；清空后丢弃所有旧 `db` 引用 / 旧快照，渲染必须重新 `store.get()`；不要重复 toast。
- 导入入口归 P6：P5 不写 `ics.js`、不解析 `.ics`、不写首启动弹窗；等主会话定 hook。
- `home.refresh()` 只在首页挂载时有效；设置页当前不是首页，别拿它当「设置页刷新」。
- 自插 CSS 用独立 `<link>`；不动 `main.css` / `tokens.css` / `index.html`；用现有 `.topbar` / `.btn` / `.input` / `.empty` 等组件，颜色 / 字号 / 间距全走令牌。
- 浏览器和 APK 的 localStorage 不互通；真机测试数据另造，不把浏览器测试数据带进 `android/`。
- 不自行改 `P4` 的 `record.js` / `home.js` / `main.js` 中 P4 已有行；若 `main.js` 出现冲突，停下来找主会话。

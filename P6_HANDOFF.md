# dayup · P6 交接说明（ICS 导入）

> 工作包：P6「ICS 导入＋学期」（V1_SPEC 验收项 9）。**「学期」不是新功能**：它只体现在每门固定课的生效日期范围 `from` / `to` 与停课日 `except` 上，不加学期表、周次、当前第几周或新页面。
> 编写：2026-12-17（顾问）｜ 状态：✅ **P6 已交付，用户确认完成且真机验收成功（2026-12-17）**。§0–§7 是开工前交接原文，留作实现与验收依据；收尾结果见 §8。
> 依据：`FEATURE_SPEC.md` §9、§10.8、§10.21–10.30、§10.33、§10.38、§10.45、§10.49、§10.51、§10.52c–e、**§10.53（本次新增，P6 接口与边界以它为准）**；`V1_SPEC.md` §2.5、§5、§6.3、§8 验收项 9；`DESIGN.md` §5；`PROJECT_CONVENTIONS.md`；`PROJECT_BRIEF.md`。
> 工作区：`E:\dsh\dayup`。冲突优先级：`FEATURE_SPEC.md` §10、§11 > 其它章节 > `V1_SPEC.md` > `DESIGN.md` > `PROJECT_CONVENTIONS.md`。本文件不新增业务需求，只把接口、步骤和验收办法落细。
> 交付纪律：执行会话只写本包代码并自测汇报；**不要自行 commit / 打 tag / push，不改任何 `.md`**。发现规格冲突或必须越界，停下报顾问/用户。

---

## 0. 开工前按顺序读，读完先回四条

1. 本文件全读。
2. `FEATURE_SPEC.md`：§9 全文、§10.8、§10.21–10.30、§10.33、§10.38、§10.49、§10.51、§10.52c–e、**§10.53 a–j**。
3. `V1_SPEC.md` §2.5、§5 数据契约、§6.3、§8 验收项 9。
4. `DESIGN.md` §2–§5（令牌、按钮、居中弹窗）；`PROJECT_CONVENTIONS.md` §1–§8。
5. 核对实际代码：`web/js/main.js`、`web/js/views/settings.js`（导入入口、周课表绘制、cleanup）、`web/js/core/store.js`、`util.js`、`ui.js`、`router.js`。可直接以 `P5_HANDOFF.md` §4 的接口速查作辅助，但那份是 P5 开工前文件，以实际代码为准。

**读完先别写代码。** 先向用户回四条，等确认再动手：

1. 用三句话复述 P6 要做什么、不做什么；
2. 你理解的边界：只许新建 / 修改哪些文件、共享层的两处例外具体加什么、哪些一行都不能碰；
3. 你理解的导入流程：首启引导 → 选文件 → 解析 / 跳过 → 两次确认 → 原子写库 → 刷新 / toast，以及关键的冲突计数、跨节、UID 与日期矛盾的口径；
4. 你的实现顺序和自测计划。对 §10.53 有疑问逐条提；没有疑问也要复述关键点，不能默认跳过。

---

## 1. 当前仓库事实与现状

- P1–P5 已交付，**用户已明确确认 P4、P5 验收通过**；收尾状态与标签见 `HANDOFF.md`。P6 的基线是 P5 收尾后的干净工作区（以实际 `git status` / `git log` 为准，不要重置或覆盖别人未提交的改动）。
- `web/js/main.js` 已注册 `home / schedule / record / task / settings` 五个真页面并 `router.mount('#app')`。文件末尾有现成的 P6 空位：

  ```js
  if (typeof window.dayupOnboarding === 'function') {
    try {
      window.dayupOnboarding({ db: store.get() });
    } catch (e) {
      // 引导失败不能拖垮启动
    }
  }
  ```

  **目前没有任何文件定义 `window.dayupOnboarding` 或 `window.dayupImport`**，所以启动不弹引导、设置页点「导入」会 toast「导入课表还没接上」。P6 是来把这两个钩子真正接上。
- `web/js/views/settings.js`：`handleImport()` 已经是：

  ```js
  if (typeof window.dayupImport === 'function') {
    window.dayupImport();
    return;
  }
  ui.toast('导入课表还没接上');
  ```

  它**不接收返回值**。P6 不用改这段，只需按 §10.53b 把钩子装上。
- 设置页的「周课表」只画**今天生效**的条目，绘制函数是 `renderSettings` 内部的 `paintCourses()`，每次读 `store.get()`、用 `util.isFixedActive(entry, today())` 过滤并维护 `lastCourseSig`。现在没有对外刷新函数，后台定时器最多要等 60 秒才可能变——导入后不能靠等。
- `web/js/core/store.js` 已支持 `timetable` 的 `from / to / except`；`normalize` 会把缺省补成 `null / null / []`。数据写入只有 `store.update(fn)`；返回 `false` 时已由 store toast「保存失败」，内存库不变。
- `web/js/core/util.js` 已有且可直接复用：`today()`、`uid(prefix)`、`weekdayOf(dateStr)`（1=周一…7=周日）、`isFixedActive(entry,dateStr)`、`activeFixed(db,dateStr,periodId)`、`hhmmToMin(hhmm)` 等。`isFixedActive` 已实现 `weekday` 匹配、`from/to`（null 不限）、`except` 排除。**不要重写一份日期生效判断。**
- `web/js/core/ui.js` 有现成 `ui.confirm({title,message,okText,cancelText}) → Promise<boolean>`（居中像素框 `.mask/.dialog`，取消在左、主按钮在右，点遮罩 / Esc 返回 `false`）和 `ui.toast(msg)`。样式已在 `main.css`，**不需要新 CSS、不用改 `ui.js` / `main.css`**。
- 仓库里**没有 `.ics` 样例文件**。自测可用临时目录里的合成文本（按 §3 规则造），不要放进仓库；真实教务导出文件由用户提供做最后真机验收。没有真机实测前不要声称验收项 9 已通过。

---

## 2. 边界：可以写什么，绝不碰什么

### 2.1 授权清单（FEATURE_SPEC §10.53b / c）

| 文件 | 允许的动作 |
|---|---|
| `web/js/core/ics.js`（**新建**） | P6 唯一业务代码文件：解析、文件选择、确认、写库、反馈、安装两个钩子都在这里。建议导出纯函数 `parseIcs(text)` 以便独立测；它不访问 DOM / store。 |
| `web/js/main.js`（**仅加两行**） | ① 顶部 imports 加 `import { installIcsImport } from './core/ics.js';`；② 在 `router.mount('#app');` 之后、现有 `if (typeof window.dayupOnboarding…` 之前加 `installIcsImport();`。其它一字不改，尤其别删除现有 try/catch 或移动调用。 |
| `web/js/views/settings.js`（**仅纯追加刷新句柄**） | 加模块级 `live`；在渲染结束时把已挂载实例的刷新入口挂上；在 cleanup 里清掉；文件里导出 `refreshSettings()`（无参）。实现形态照 `home.refresh()`（见 `web/js/views/home.js` 末尾和 `ADVISOR_HANDOFF.md`）。不改已有绘制 / 编辑 / 删除 / 清空 / 定时逻辑，不改钩子调用，不新增别的导出给页面用。 |

> 建议的 `refreshSettings()` 行为：`live` 为空返回 `false`；已挂载时读最新库重走该实例的 `paintCourses()`（顺带更新 `lastCourseSig`），返回 `true`。只重绘今日课表，不重建整页、不重置 / 叠加 60 秒定时器和 `visibilitychange`、不关任何抽屉。这样 P5 的实时检查下一轮也不会多做一次重绘。

### 2.2 不要动

`web/js/core/` 下除**新建 `ics.js`** 外的任何文件（`store.js`、`util.js`、`ui.js`、`router.js` 都别改）；`web/js/views/` 下除上面授权的 `settings.js` 追加外的 `home.js`、`schedule.js`、`record.js`、`task.js`；所有 CSS、`web/index.html`、`android/`、`package.json`、`package-lock.json`、`capacitor.config.json`、任何已有 `.md`、`server/`、`.inspect/`。不加依赖、不加构建步骤、不在仓库里写测试脚本 / README / CI。

**不改 `store.js` 的理由**：`timetable` 的字段已经够用，`store.update` 也会 normalize；为导入建新表 / 新 key / 学期对象都是越界。**不改 `ui.js` 的理由**：居中确认与短提示现成。**不新建 CSS 的理由**：界面元素都用现成 `ui.confirm` / `ui.toast`，文件输入是隐藏原生控件。

---

## 3. P6 要做成什么样（按执行顺序）

### 3.1 安装两个钩子（`installIcsImport`）

- `ics.js` 导出 `installIcsImport()`；由 `main.js` 在 `router.mount('#app')` 之后、现有首启检查之前调用。它把 `window.dayupImport` 和 `window.dayupOnboarding` 都赋成函数。重复调用不应叠加任何东西。
- 两个钩子都在**内部**处理自己的异步错误：`main.js` 的 `try/catch` 只能接住同步异常，若 `dayupOnboarding` 是 `async` 且内部 reject，外面接不住，会产生未捕获异常。两个函数不能把异常抛给调用方。
- 设置页已存在的 `handleImport` 调用 `window.dayupImport()`；P6 不需要、也不许改它的调用方式。

### 3.2 首启动引导（`window.dayupOnboarding({ db })`）

1. 只在 `db.settings.onboarded === false` **且** `(db.timetable || []).length === 0` 时弹；其它情况立即返回，什么都不改。
2. 用 `ui.confirm` 居中弹窗：title「导入课表」；message 用自然的一句话说明可导入教务导出的 `.ics`，例如「把教务导出的 .ics 文件导进来，课表里就会显示固定课。」；`okText:'导入课表'`、`cancelText:'先看看'`。
3. **任一方式关窗都算已处理**：主按钮、次按钮、点遮罩、Esc。先通过 `store.update` 把 `d.settings.onboarded = true` 写入并成功；失败（返回 `false`）就结束，不打开文件选择（store 已提示保存失败）。
4. 用户选了「导入课表」才继续调用导入流程；「先看看」/ 遮罩 / Esc 只标记已处理，不选文件。**标记必须先于打开文件选择**：选了文件又取消、或文件解析失败，`onboarded` 仍为 `true`，下次启动不再弹；设置页入口始终还在。
5. 清空数据后 `settings.js` 已把 `onboarded` 设 `true`，所以清空后再启动不弹（10.38）。老数据 `onboarded:false` 但已有 `timetable` 的，不弹也不主动改。

### 3.3 设置页入口与读文件（`window.dayupImport()`）

- 只在用户点击（或刚点过引导主按钮）时动态创建原生 `<input type="file" accept=".ics,text/calendar">`，不要预先常驻可见控件、不用 `multiple`。设置进 `input`，触发 `.click()`，选完读 `files[0]`。用 `FileReader` 按文本读，只在本机内存处理，**不上传、不 fetch/XHR、不调 Capacitor 原生桥、不加权限**。
- 要防重入：上一次导入还在选文件 / 解析 / 等确认时，再点不能叠出第二套流程或重复写库。**但用户取消文件选择后必须能再次点击导入**，不能永久锁死。清理临时 input、在 `finally` 释放锁；取消通常没有 `change`，需处理 `cancel` 事件或等价办法（以实测为准）。
- 读文件失败 / 抛异常：给一条失败 toast（例如「读不了这个文件」）、不写库、可重试；不要让控制台留未捕获异常。
- 文件取消（没选文件）：安静结束，不写库、不 toast「不是 .ics」、不弹确认。

### 3.4 解析（建议纯函数，不碰 DOM / store）

#### 输入与骨架

- 去 UTF-8 BOM，兼容 `\r\n` / `\n`；**先展开折行**（RFC 5545：以空格或 Tab 开头的续行接到上一行），再拆属性行。属性名可能带参数（`DTSTART;TZID=…:…`、`EXDATE;TZID=…:…`、`SUMMARY;LANGUAGE=…:…`）：取第一个冒号，冒号左按 `;` 拆出属性名并转大写，冒号右才是值。`SUMMARY` / `LOCATION` 做常规 ICS 文本反转义（反斜杠转义的逗号、分号、反斜杠、`n`）并 trim；**`DESCRIPTION` 完全不读取、不保存、不显示**。
- 只处理 `BEGIN:VEVENT` 到 `END:VEVENT`。至少要有 `BEGIN:VCALENDAR`；没有 → 失败「这个文件不是 .ics」。是 VCALENDAR 但没有可用事件 → 失败「没找到可导入的课表」。
- 日期一律只取字面 `YYYYMMDD` 转成 `YYYY-MM-DD`；校验是真实日历日期。**不做时区换算**，带 `Z` 或 `TZID` 也不改日期。钟点仅用于 `DTEND − DTSTART`。

#### 每条 VEVENT 的取值

| 字段 | 规则 |
|---|---|
| UID → 星期、小节 | `UID:…` 按 `-` 分段：第 2 段是星期（1–7）；第 3 段是起始小节号（正整数，导出器常见 1/3/5/7/9）。UID 不可解析 → 该事件不可用。 |
| 起始日 `from` | `DTSTART` 的日期部分。必填且有效。 |
| `weekday`（最终存的值） | 以 `util.weekdayOf(from)` 为准；与 UID 第 2 段不同时按日期改（§10.53h、10.8「UID 写 4 当笔误」）。一致时两者相同。**不能从 DTSTART 钟点推节次**。 |
| 起始大节 | 由 UID 第 3 段 n 按 `Math.ceil((n + 1) / 2)` 得 1–7（1→p1、3→p2、5→p3、7→p4、9→p5、11→p6、13→p7）；超出 1–7 或不是合法正整数 → 事件不可用。 |
| 截止日 `to` | `RRULE` 的 `UNTIL` 日期部分（取字面前 8 位数字，日期合法）；**没有 `UNTIL` → `to:null`（不限）**。`UNTIL` 是闭区间末尾（与 `isFixedActive` 的 `date <= to` 一致）。 |
| `except` | 每条 `EXDATE` 可带多个逗号分隔值，每个值的日期部分收集起来；去重、排序成 `YYYY-MM-DD` 数组。畸形日期视为该事件不可用。 |
| `name` / `room` | `SUMMARY` trim 后为课名（必填，空 → 事件不可用）；`LOCATION` trim 后为地点，缺省 / 空存 `''`。不解析教师、不截取 DESCRIPTION。 |

#### RRULE 与跨节

- 只接受 `FREQ=WEEKLY`。可带 `UNTIL`、`WKST`、单个 `BYDAY`、`INTERVAL=1`；`COUNT` 出现、`INTERVAL` 不等于 1、`BYDAY` 多值，以及其它会改变重复发生规则的修饰符 → **跳过该事件并在结果计数**。参数名 / 值大小写不敏感；无 `RRULE` 或 `FREQ` 不是 `WEEKLY` 也跳过。`WKST` 不改变本项目的计算。
- 跨节数：`N = max(1, Math.round((DTEND − DTSTART 的分钟数) / 95))`。**95 是固定换算常量**，不要读用户改过的 `settings.periods` 时长；`DTEND` 缺省 / 畸形按 1 节。按字面年月日时分计算时长，不换算时区；终点不晚于起点按最小 1 节。
- 从 UID 映射出的起始大节开始连续生成 N 条记录，超过 `p7` 的截断。例：08:00–11:25 = 205 分钟 → `round(205/95)=2` → 占两个大节。每条都带相同 `weekday / from / to / except / name / room`，`periodId` 各自对应，`id` 用 `uid('c')` 各生成一个、互不重复。
- 生成后的单条契约固定：

  ```js
  { id: 'c_…', weekday: 1, periodId: 'p1', name: '高等数学', room: '管理楼3210',
    from: '2026-09-21', to: '2027-01-03', except: ['2026-12-28'] }
  ```

- 允许同一 `weekday + periodId` 有多条不同日期范围的导入课（与手录冲突规则不同）；不要自行去重或拒绝。导入的课不能在 P6 改日期；以后在设置页手改课名 / 地点后重导会被覆盖，这是已定行为。
- 跳过计数 `skipped` 只数不可用 / 不支持的 **VEVENT 条数**，不是拆出的节次数；`DESCRIPTION`、`DTSTAMP` 等不参与任何判断。错误原因不必逐条展示，只汇总「跳过 K 条」。

### 3.5 确认、冲突与写库（严格按此顺序）

1. 解析得到至少一条可导入记录后，展示**覆盖确认**（无论现有 `timetable` 是否为空）：`ui.confirm({ title:'导入课表', message:'导入会覆盖现有周课表', okText:'导入', cancelText:'取消' })`。取消 → 结束，库不动。
2. 基于最新 `store.get()` 算冲突：遍历现有 `plans`，只看 `plan.date >= util.today()`；若新课表中有条目满足 `entry.periodId === plan.periodId && util.isFixedActive(entry, plan.date)`，这条 plan 冲突（多条同时生效也算冲突，不需要等 `activeFixed` 挑赢家）。**不许自写星期 / from / to / except 判断。**
3. 计数：`N` = 冲突 plan 总数（`pending + skipped + done`）；`M` = 其中 `status === 'pending' || status === 'skipped'` 的数量；`done` 不删。**`pending`（含已到点待确认的）、`skipped` 都删，不只删 pending。** 过去的 plan 不参与，不删。
4. `N > 0` 时再弹冲突确认，title「导入课表」、message 精确为 `有 ${N} 格和你已排的自习冲突，导入会清掉其中 ${M} 格`、按钮 `[取消] [导入]`；`M = 0` 也照样告知。取消 → 库不动。
5. 用户确认后，**只调用一次 `store.update(d => { … })` 原子完成**两件事：
   - `d.timetable = 新记录数组`（整表替换：旧的手录课、旧导入课全被覆盖；不从旧表合并、不保留已编辑的课名 / 地点）；
   - `d.plans = d.plans.filter(...)`：只移除「日期 ≥ 今天 且 新课表使该格为固定课 且 状态为 pending 或 skipped」的条目；`done`、不冲突的、过去的 plan 全部保留，字段原样不动。`tags / tasks / settings` 不动。

   过滤条件以 `d` 里最新的库为准，复用 `util.isFixedActive`；不要先改 `store` 外部副本再分两次 update。若 `store.update` 返回 `false`：**不 toast 成功、不刷新视图**，旧课表旧 plan 原样都在（store 已提示「保存失败」）。
6. `store.update` 返回 `true` 后：先调 `home.refresh()` 与 `refreshSettings()`（谁没挂载谁返回 `false`，忽略；不要用 `router.navigate` 重挂页面、不要直接调 `home.render` / `paintCourses`），再给成功 toast。这样：
   - 从设置页导入：设置页「今日课表」立刻显示新课，切到首页也已是新数据；
   - 从首启引导导入：当前首页立刻按新课表上色；设置页尚未挂载返回 `false` 无妨。
7. 成功 toast 文案：`导入 ${N门课} 门课 / ${M节次} 个上课节次`；`N门课` = 新记录中不同 `name` 的个数（同名多个 VEVENT 只算一门），`M节次` = 新 `timetable` 条目总数（跨节展开后）；有跳过时末尾追加 `，跳过 ${K} 条`。例：1 门课跨 2 节 →「导入 1 门课 / 2 个上课节次」。失败提示不写库；取消不 toast。

### 3.6 错误文案与反馈汇总

| 情况 | 结果 |
|---|---|
| 不是 `.ics` / 没有 `BEGIN:VCALENDAR` | toast「这个文件不是 .ics」；不写库 |
| 有 VCALENDAR 但没有可导入记录（含全被跳过） | toast「没找到可导入的课表」；不写库；有跳过数也不报成功 |
| 解析出可用记录 | 先覆盖确认，再按 N 决定是否弹冲突确认；取消 → 不写库 |
| 写库失败 | store 已 toast「保存失败」；不再 toast 成功、不刷新 |
| 写库成功 | 刷新首页 / 设置页，成功后 toast 导入计数（+跳过数）；无额外 toast |

---

## 4. 明确不做 / 容易想歪的地方

- **没有独立「学期模块」**：不加 `semester` 字段、不加周次计算、不加课表页；只把 `from / to / except` 写进 `timetable`。
- 不改状态机、不让固定课计分钟、不给固定课弹完成按钮、不删除历史 `done` 记录。冲突时保留 `done` 可能出现「蓝格藏已计入记录」，这是 10.33 / 风险 12.8 已接受的代价，不做标记、不改记录。
- 不解析教师名、不显示 DESCRIPTION、不信任 ICS 写的钟点作为上课时间；`DTSTART/DTEND` 只用于结构日期与跨节时长。
- 不支持非 NEUQ 导出器、非 WEEKLY、多值 BYDAY、COUNT、间隔周、从相册 / 剪贴板 / 网络导入、选择失败替代路径。手录课保底仍在设置页。
- 不把导入的新课写进 `tags`（固定课课名与标签名是两套）；不碰任务页、记录页、日程页的写入逻辑。
- 不把测试数据 / `.ics` / 临时结果提交进仓库；不改 `.gitignore` 来藏东西。
- 不自行改 `home.js` 加监听，不靠 `router.navigate('settings')` 同页刷新，不在 `ics.js` 操作设置页 / 首页 DOM。**只通过已授权 `refreshSettings()` 与现成 `home.refresh()`。**

---

## 5. 建议实现顺序

1. 看 `git status --short`、`git log -2 --oneline`、实际 `main.js` / `settings.js` / `util.js` / `ui.js`；读完先回 §0 四条，等用户确认。
2. 先给 `settings.js` 加 `live` / `refreshSettings()`（只追加），回归原有设置页：作息、手录课、编辑、删除、清空、导入无钩子提示（可在测试环境临时设 stub 验证，不改工程代码入口）。确认没破坏定时器与 cleanup。
3. 新建 `web/js/core/ics.js`：先写无副作用的解析（展开、取字段、跳过、跨节），用临时文本测通；再写流程 UI（引导、选文件、确认、冲突、原子写、刷新、toast）与 `installIcsImport`。
4. `main.js` 只加授权两行；核对 `git diff` 只有三处边界。
5. 浏览器 / 真机自测，汇报。**不要自行 commit / tag / push。**
6. 用户做真实文件与真机验收；通过后才由主会话收尾提交、打 `p6-done`，用户自己 push。

---

## 6. 自测与验收计划

### 6.1 环境与纪律

- 静态服务器从仓库根起：`python -m http.server 8080` → `http://localhost:8080/web/`，不能 `file://`。无头 Chrome 用隔离临时 profile，390×844，不碰用户浏览器数据。
- 临时测试数据只放隔离 profile 的 localStorage / 临时目录文件；不写进初始化或仓库。时间只用真实 `util.today()` / `util.now()`，不改系统时间、不造新时间入口。
- 真实 `.ics` 与真机文件选择是最终验收项，合成文本全过不能替代风险 12.4。

### 6.2 解析器（可用纯文本案例，不依赖真实文件）

- 折行（SUMMARY / EXDATE 接续行）、CRLF/LF、BOM、属性参数、逗号 / 冒号在值中、转义字符、缺 LOCATION → room 空；DESCRIPTION 带教师名不进入结果。
- UID 正常解析：星期 1–7、小节 1/3/5/7/9 映射 p1–p5；`DTSTART` 与 UID 星期矛盾时以 `DTSTART` 实际星期为准（可造 UID 写 4、DTSTART 是周三的案例）；节次不被错误钟点改变。
- `from` 取 DTSTART 日期；`UNTIL` 有值闭区间、无 UNTIL → `to:null`；单行多 EXDATE、多行 EXDATE、日期时间去首 8 位、去重。
- 跨节：08:00–11:25 / 95 → 2 条；极小 / 缺 DTEND / 负时长 → 至少 1；起点靠后 + N 越过 p7 截断；记录 id 互不相同。
- 跳过：COUNT、INTERVAL≠1、多值 BYDAY、非 WEEKLY、无 RRULE、坏 UID / 日期、空 SUMMARY；合法与非法混在一个文件 → 只导入合法的并计 skipped；全非法 → 报没找到可导入，不写。
- 解析结果不依赖 `settings.periods` 改没改；用 95 常量，不 `new Date` / localStorage / fetch。

### 6.3 引导、入口、文件与反馈

- 全新库（`onboarded:false`、空 timetable）：启动显示居中弹窗 + 主按钮「导入课表」+ 次按钮「先看看」，遮挡首页、不白屏。
- 「先看看」：`onboarded` 变 `true`、不弹文件框、数据其余不变；重载不再弹。遮罩 / Esc 同样置 `true`；模拟 store.update 失败不打开文件选择。
- 「导入课表」：先持久化 `onboarded:true` 再弹系统文件选择；取消后仍是 `true`、不写、下次不弹；再次点设置页导入仍能打开（锁已释放）。`onboarded:true` 不弹；`onboarded:false` 但 timetable 非空不弹；清空后 `onboarded:true` 不弹。
- 设置页「导入」按钮通过 `window.dayupImport` 进入同一流程；连续快点不并发出两套确认 / 写入。`installIcsImport` 重复调用不会叠监听。
- 非 ICS / 空文件 / 无事件：分别 toast 精确文案，不改 timetable / plans；不出现未捕获异常 / 控制台错误 / 横向溢出。

### 6.4 确认、冲突、写库与刷新

- 覆盖确认文案与按钮正确；取消 → 原 `timetable`（含手录课、已改过的导入课名）一条不变；确认 → 新课表完整替换旧表，不残留手录课；新课表字段与 `from/to/except` 正确。
- 构造冲突矩阵（以当天及未来为主）：今天 `pending` 冲突 → 删；未来 `skipped` 冲突 → 删；今天 `done` 冲突 → **保留且 minutes/tagId 不变**；同格但新表在当天不生效（不在 from/to、或被 EXDATE 排除）→ 保留；不冲突 pending/done → 保留；过去 `pending`（overdue）即使新课表命中 → 不参与、不删。确认 N = 所有冲突 plan 数，M = 被删 pending+skipped 数；N>0 M=0 仍弹正确告知。
- 取消冲突确认：timetable 与全部 plan 保持原样。确认：同一原子 update 后只少了应删的 plan；记录页仍计入保留的 done；首页 / 设置页立即更新，不等 60 秒、不重挂页面；首页 `home.refresh()` / 设置页 `refreshSettings()` 在未挂载时安全返回 `false`。写库失败（模拟）无成功 toast、无刷新、旧数据不丢。
- 成功 toast 计数：同名多事件只算 1 门课；跨节总条数计入节次；skipped>0 追加「，跳过 K 条」；全跳过不写。成功后无多余 toast。
- P2–P5 回归：首页七格 / 切日、日程、记录、任务、设置手录 / 编辑 / 删除 / 作息 / 清空仍正常；同格多条生效在设置列表都出现，首页颜色仍只由原状态机决定；`new Date(`、`localStorage`、`innerHTML`、`fetch` / XHR 在新增业务代码里为零；git diff 只在授权文件。

### 6.5 验收项 9 与真机

- 用户提供真实 NEUQ `.ics` 后，在真机（不是只有合成文本）从设置页及首启引导走通文件选择：本周 / 今天课表按「星期＋节次」显示课名 / 地点正确；`EXDATE` 当天该课不显示；范围外不显示；`to:null` 的课不被提前截止；跨节补课占对应多个大节。可用首页切到对应日期检查，不靠伪造时间。
- 真机确认：蓝格不计学习时长、无完成按钮；导入后切换页面 / 重启 App 数据仍在（localStorage `dayup.db.v1`，不出现第二套 key）；安全区 / 滚动正常；无白屏 / 控制台错误。浏览器和 APK 数据不互通，别互相带入验收结论。

---

## 7. 交付时向用户 / 顾问汇报

1. 实际改动文件完整路径 + diff 摘要（仅新建 `ics.js`、`main.js` 两行、`settings.js` 刷新纯追加）；
2. 解析、引导、覆盖 / 冲突、刷新、错误各行为的结果；§10.53 每条是否照做，有无偏离；
3. 自测清单通过 / 未通过 / 未测（尤其真实 `.ics`、真机 `<input type="file">` 未测就明确写待验，不能写成通过）；
4. 改动范围自检、无新依赖 / 网络 / 新存储 key / 未改工程外文件 / 未 commit。

之后由用户 / 主会话做真机验收项 9；全过后才 commit、打 `p6-done`，push 由用户自己 PowerShell 执行。

---

## 8. 交付记录（2026-12-17 收尾）

- **结论**：P6 已完成；用户明确确认 P6 完成、真机验收成功（验收项 9）。本记录按用户验收结论归档，不补造未提供的设备日志、截图或逐步测试结果。
- **代码改动（顾问只读核对）**：
  - 新建 `web/js/core/ics.js`（15,922 字节）：纯解析 `parseIcs`、本地文件选择与 FileReader、首启引导、覆盖 / 冲突确认、单次原子写入、首页 / 设置页刷新、两个钩子的安装与错误兜底；
  - `web/js/main.js` 仅 +2 行：import `installIcsImport`，在 `router.mount('#app')` 后、现有引导检查前调用；
  - `web/js/views/settings.js` 仅 +10 行：模块级 `live`、挂载赋值 / cleanup 清空、导出 `refreshSettings()`；原有逻辑未改。
  - 未改 `store.js` / `util.js` / `ui.js` / `router.js`、CSS、`index.html`、`android/`、依赖或既有文档；收尾前工作区只有上述三个代码路径有改动。
- **最终留档 APK（本次收尾检查到的最新构建，debug）**：
  - 路径：`android/app/build/outputs/apk/debug/app-debug.apk`
  - 大小：4,606,839 字节；构建时间：2026-12-17 22:27:58
  - SHA-256：`64F96D2EEA6E28CCCF347318250447E1FCEE738BFEA9BFC2397A6C6612739305`
  - 只读检查包内资产：`assets/public/js/core/ics.js`（含 `installIcsImport` 与 `refreshSettings`）、`assets/public/js/main.js`（含 `installIcsImport`）、`assets/public/js/views/settings.js`（含 `refreshSettings`）。这是含 P6 代码的新 debug 包，不是 P5 时的旧包。
- **release 说明**：收尾时 `android/app/build/outputs/apk/` 下只看到 `debug`，未看到 `release` 产物；本次收尾没有构建或签名 APK。若以后要改用正式 release 包，需要从同一代码重新构建并校验签名；与 debug 签名不同，切换安装通常要卸载并清空 App 本地数据，先自行决定是否保留现有记录。此条不改变 P6 验收项 9 已由用户确认通过、也不改变 P5 已由用户确认验收通过的记录。
- **收尾动作**：业务代码 + 交接／状态文档由顾问提交到 `main`，并在收尾提交上打 `p6-done`；`p6-done` 与提交需要用户自己 `git push origin main p6-done` 才到远端。既有 `p1-done`～`p5-done` 未移动。

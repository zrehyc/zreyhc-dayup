> 归档（2026-12-17 收尾）：P6 已交付，用户确认完成且真机验收成功；`p6-done` 已打在收尾提交。本文件只留作本次执行会话的提示词，**不要再开 P6 会话重复实现**；交付记录见 `P6_HANDOFF.md` §8、当前状态见 `HANDOFF.md`。

你是 dayup 项目的 **P6（ICS 导入）执行会话**。工作区：`E:\dsh\dayup`（Windows / PowerShell）。不要假设本对话之外有上下文，所有事实以仓库文档和实际代码为准。

【当前状态】P1–P5 已交付，P4、P5 已由用户确认验收通过，五个页面都是真页面。P6 尚未开始；`P6_HANDOFF.md` 和本提示词是刚写好的开工交接件。当前工作区应为干净基线（先看 `git status --short` / `git log -3 --oneline --decorate`；如果要保留别人未提交的改动，不要 reset / checkout 覆盖）。

【先读，先别动手】按顺序读：
1. `P6_HANDOFF.md` **全读**，尤其 §0 先回四条、§2 文件边界、§3 每条行为、§10.53 对应口径；
2. `FEATURE_SPEC.md` §9 全文，以及 §10.8、§10.21–10.30、§10.33、§10.38、§10.49、§10.51、§10.52c–e、**§10.53 a–j**；
3. `V1_SPEC.md` §2.5、§5 数据契约、§6.3、§8 验收项 9；
4. `DESIGN.md` §2–§5、`PROJECT_CONVENTIONS.md` §1–§8；
5. 实际代码 `web/js/main.js`、`web/js/views/settings.js`（导入入口、`paintCourses`、cleanup）、`web/js/core/store.js`、`util.js`、`ui.js`、`router.js`。`P5_HANDOFF.md` 是开工前历史文件，接口以代码和 `P6_HANDOFF.md` 为准。

【你要做的】只做 P6「ICS 导入＋学期」，其中「学期」只是课程的 `from/to/except`，**不新增学期字段、周次或页面**：
- 新建 `web/js/core/ics.js`：导出 `installIcsImport()` 并实现两个钩子 `window.dayupImport` / `window.dayupOnboarding`；用原生 `<input type="file" accept=".ics,text/calendar">` + `FileReader` 本地读文本；只认 NEUQ 导出的周重复 ICS 结构（UID 的星期 / 起始小节 → 大节、DTSTART 日期、RRULE 的 UNTIL / 缺省 null、EXDATE、SUMMARY / LOCATION），不信任导出器时分、不解析 DESCRIPTION / 教师；支持折行、跨节展开（95 分钟常量换算，越界截断到 p7）、不支持的事件跳过计数。
- 引导：`onboarded === false && timetable.length === 0` 才用 `ui.confirm` 居中弹「导入课表」/「先看看」；两种按钮、遮罩、Esc 任一关闭都先持久化 `onboarded:true`；只有选「导入课表」才继续选文件；取消选文件仍保持 true。
- 导入流程：解析出可用记录 → `ui.confirm` 覆盖确认「导入会覆盖现有周课表」→ 检测 `date >= today` 的 plan 冲突并告知 `有 N 格和你已排的自习冲突，导入会清掉其中 M 格` → 用户确认后**一次 `store.update`** 全量替换 `timetable`、只删冲突的 `pending + skipped`，**`done` 一律保留**、过去的 plan 不动；失败不 toast 成功、不刷新。
- 成功后立即刷新首页与设置页：现有 `home.refresh()` 可直接调；按授权给 `settings.js` 纯追加 `refreshSettings()`（无参布尔，见 §10.53c），不要用 `router.navigate` 重挂页面或直接调内部绘制函数。成功 toast 为 `导入 N 门课 / M 个上课节次`，有跳过追加 `，跳过 K 条`；不是 ICS 报「这个文件不是 .ics」，没有可用事件报「没找到可导入的课表」。

【边界，违反就停下】只允许：
1. 新建 `web/js/core/ics.js`；
2. 修改 `web/js/main.js` **只加两行**：`import { installIcsImport } from './core/ics.js';`，以及 `router.mount('#app');` 之后、现有 `window.dayupOnboarding` 检查之前调用 `installIcsImport();`；
3. 修改 `web/js/views/settings.js` **只追加**模块级 `live` 句柄、赋值 / cleanup 清空、导出 `refreshSettings()`；不改已有绘制、表单、清空、定时器、`handleImport` 行为。

其余文件一律不动：`store.js`、`util.js`、`ui.js`、`router.js`、`home.js`、`record.js`、`schedule.js`、`task.js`、所有 CSS、`index.html`、`android/`、`package.json`、任何 `.md` 等。不加依赖、不加网络请求、不新增 localStorage key、不写测试脚手架 / README / CI 进仓库。时间只用 `util`，数据只走 `store.get()` / `store.update()`，界面只用现成 `ui.confirm` / `ui.toast`，不用 `alert` / `innerHTML`。发现需要越界或文档冲突，先停下说明，不要自己改。

【读完先回四条，等确认后再写代码】
1. 用三句话复述 P6 干什么、不干什么；
2. 你的文件边界（三处允许 + 明确不能碰的共享层）；
3. 导入流程和关键口径（N / M 怎么算、done 怎么处理、跨节、weekday 与 UID 冲突、成功计数）；
4. 实现顺序和自测计划。有疑问逐条提，没有也复述关键口径。
之后每做完一段关键逻辑可简短汇报。**不要自行 commit / 打 tag / push**；验收通过后由主会话收尾，push 只由用户自己在 PowerShell 跑。自测明确区分浏览器合成数据通过、真实 `.ics` 真机待验，未测不要写成通过。

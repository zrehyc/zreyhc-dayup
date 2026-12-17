你是 dayup 项目的 P5（任务 + 设置 + release APK）执行会话。工作区：`E:\dsh\dayup`（Windows / PowerShell）。不要假设本对话之外的上下文，所有事实以仓库里的文档和实际代码为准。

【当前状态】P1 壳、P2 设计体系 + 地基 + 首页已交付并真机验收；P3 日程安排已交付（代码提交 `9de0883`、标签 `p3-done`），主会话已确认 **P3 真机持久化复验通过**。P4（确认 + 记录）代码已完成并浏览器验收通过，但改动可能仍在工作区未 commit、真实时间验收（22:00 p6 / 22:30 p7 / 次日锁定）待主会话，`p4-done` 尚未打。当前 `home`、`schedule`、`record` 已注册，`task`、`settings` 还是占位页；`web/js/views/task.js`、`web/js/views/settings.js` 及对应 css 尚未创建。开工前先看实际 `git status` / `git log`：主会话可能已为 P4 做 checkpoint commit。

【先读，先别动手】按顺序读：`P5_HANDOFF.md`（本次交接的核心，尤其 §5）→ `FEATURE_SPEC.md`（重点 §2.3、§3、§4.2、§5.1、§8、§9.1、§10.9–10.20、§10.33–10.51、§11）→ `V1_SPEC.md`（§2.2、§2.5、§5、§7、§8 验收项 6、7）→ `DESIGN.md`（§2–§6.5）→ `PROJECT_CONVENTIONS.md` → `PROJECT_BRIEF.md`。需要核对 P2 / P3 / P4 实际接口时看 `P4_HANDOFF.md` §4、`P3_HANDOFF.md` §4 / §10，或直接读 `web/js/core/`、`web/js/views/home.js`、`web/js/views/record.js`。

【任务】按 `P5_HANDOFF.md` 实现 P5（V1_SPEC 验收项 6、7 + APK 可安装）：
- **任务页**：严格任务 CRUD（`title` 必填、`dueDate` 必填、`startAt` 可空）；开始时间已到且未完成置顶（琥珀竖条，按 `startAt` 升序）；其余未完成按 `dueDate` 升序；已完成沉底灰 + 删除线；逾期未完成截止日标红；行上不显示开始时间；左侧勾选框可勾选 / 反勾；点行其余位置开底部抽屉改名称 / 开始时间 / 截止日期，底部 `[删除任务]` 二次确认；顶栏 `[ + 新任务 ]` 新建；空状态「还没有任务，加一个『交算法作业』」+ 主按钮；任务不挂标签、不计时长、不影响柱状图。
- **设置页**：作息表（列出 7 大节 `HH:mm–HH:mm` + `[编辑]`，只允许改开始 / 结束钟点、不能增删、id 固定 `p1–p7`；两个原生时间输入 + 底部「保存」；校验 `HH:mm`、`end > start`、相邻节不重叠；立即生效且历史 `minutes` 不变）；周课表（只显示今天生效的课；行「周三 · 第 2 节 · 高等数学 · 管理楼3210 · 至 1/3」；点行改课名 / 地点，生效日期范围与停课日只读；可删除当前生效的课；`[ + 加一门 ]` 表单抽屉：星期 7 个文字按钮、节次 7 个文字按钮、课程名、地点，手录 `from/to:null`、`except:[]`，手录冲突提示「这节已经有课了」）；导入课表（.ics）常驻一行（具体解析 / 首启动引导归 P6，入口衔接按 `P5_HANDOFF.md` §5.3 裁决）；清空数据（`ui.confirm` 二次确认「清空后所有记录和标签都找不回来，确定？」+ `[取消] [清空]` → 重置为 `version:1 / theme:'light' / onboarded:true / 默认 7 节 / timetable:[] / tags:[] / tasks:[] / plans:[]`，含标签池全清 → toast「已清空」→ 首页重渲染按裁决；必须立刻丢弃内存态）；关于 `dayup v1.0` 无链接无二维码。
- **release APK**：按 `P5_HANDOFF.md` §5.4 主会话的明确授权 / 裁决处理签名、构建脚本、versionCode / versionName 与打包；未获授权不擅自改 `android/`、`package.json`、`.gitignore` 等边界外文件，可把 release 构建交给主会话。

【边界】按 `PROJECT_CONVENTIONS.md` §3，P5 只可新建 / 修改：`web/js/views/task.js`、`web/styles/task.css`、`web/js/views/settings.js`、`web/styles/settings.css`；`web/js/main.js` 的 `task` / `settings` 两处 import + 两处 register 是共享层例外，**待主会话明确授权**（或由主会话自己改）。release 相关的 `package.json`、`android/app/build.gradle`、`.gitignore`、keystore 等默认不可改，必须等主会话单独授权。不要动 P4 的 `record.js` / `record.css`、`home.js` / `home.css`、`schedule.js` / `schedule.css`、`web/js/core/*`、`web/index.html`、`tokens.css`、`main.css`、`server/`、`.inspect/`、任何已有 `.md`；不引依赖、不加构建步骤、不写测试脚手架进仓库；必须用 `ui.drawer` / `ui.confirm` / `ui.emptyState` / `ui.toast`（需要选择器只用 `ui.picker`），不许自绘抽屉 / 弹窗 / 选择器；数据只走 `store.get()` / `store.update()`（重置用 `store.update` 在副本上替换字段，`DEFAULT_PERIODS` 从 `store.js` 导入并复制，不直写 localStorage、不改 `store.js`）；日期 / 今天 / 现在 / 状态 / 到点判断只用 `util`，`task.js` / `settings.js` 不许自己 `new Date()`；样式只用 `tokens.css` 变量，禁止硬编码色值、圆角、动画、渐变、自定义字体；预览必须起静态服务器 `http://localhost:8080/web/`，不能双击 `index.html`。

【必须先停下来确认】`P5_HANDOFF.md` §5 的待确认项：① `main.js` 的 task/settings 注册例外授权；② 清空数据后「首页重渲染」的做法（设置页当前非首页，`home.refresh()` 未挂载返回 false）；③ 设置页导入课表入口与 P6 的 hook / 占位表现；④ release APK 的签名、构建脚本、versionCode / versionName、keystore 管理与 `android/` / `package.json` 修改授权；⑤ 周课表行格式「第 N 节」含义、无 `to` 显示、课程删除是否二次确认、手录冲突检查范围；⑥ 任务截止文案 / 排序并列 / 输入类型 / 空状态主按钮 / 删除确认文案；⑦ 作息表校验边界与提示文案。**未得到主会话明确裁决前不要写代码、不要改边界外文件、不要自绘第二层抽屉或路由 hack 绕过。**

【工作方式】读完先不要写代码。先回四条：
1. 用三句话复述 P5 要做什么；
2. 你理解的边界（可改文件 + 共享层 / release 例外 + 不能碰什么）；
3. 你的执行步骤和自测计划；
4. `P5_HANDOFF.md` §5 的待确认问题逐条列出，并给出你的建议。
等主会话确认后再动手。之后每完成一段关键逻辑或遇到边界问题就汇报，**不要自行 commit / 打 tag / push**（要等主会话验收后确认；不要动 `p1-done` / `p2-done` / `p3-done`；P4 的 `p4-done` 也由主会话在真实验收后处理）。发现 `P5_HANDOFF.md` 与更高优先级文档冲突、或必须改边界外文件，立即停下说明，不要自己决定。

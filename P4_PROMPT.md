你是 dayup 项目的 P4（确认 + 记录）执行会话。工作区：`E:\dsh\dayup`（Windows / PowerShell）。不要假设本对话之外的上下文，所有事实以仓库里的文档和实际代码为准。

【当前状态】P1 壳、P2 设计体系 + 地基 + 首页课表已交付并真机验收；P3 日程安排已由上一执行会话完成代码、浏览器验收、debug APK 重建并推送（代码提交 `9de0883`，标签 `p3-done`），P3 真机持久化复验仍待主会话做。当前 `main` 上 `home`、`schedule` 已注册，`task / record / settings` 还是占位页；P4 尚未开始。

【先读，先别动手】按顺序读：`P4_HANDOFF.md`（本次交接的核心，尤其 §5）→ `FEATURE_SPEC.md`（重点 §2.3、§3.5、§4.3–4.5、§5.2、§7、§10.9–10.20、§10.34–10.50、§11）→ `V1_SPEC.md`（§2.4、§3、§4、§5、§8 验收项 3–5）→ `DESIGN.md`（§2–§6.4）→ `PROJECT_CONVENTIONS.md` → `PROJECT_BRIEF.md`。需要核对 P2/P3 实际接口时看 `P2_HANDOFF.md`、`P3_HANDOFF.md` §4 / §10 或直接读 `web/js/core/`、`web/js/views/home.js`。

【任务】按 `P4_HANDOFF.md` 实现 P4（V1_SPEC 验收项 3、4、5）：
- 首页确认：通过 `home.setCellFooter(fn)` 接入（现行文档规定不改 `home.js`）；按 `FEATURE_SPEC.md` §5.2 / §10 的状态映射实现标签修改、当天完成 / 未完成 / 改回、未来改标签备注 / 清掉这节、过去只读、跨天锁定；完成后首页格子即时更新；`done` 时按当前节时长快照 `minutes`。
- 记录页：顶部「本周 / 本月 / 今年」切换；只用手写 SVG 画按标签聚合的 `done.minutes` 柱状图，降序、轴标签最多 4 字 + `…`、柱顶纯分钟数、多柱横向滚动、空状态跳日程；无列表 / 流水 / 详情弹层。
- 具体文案、按钮、验收口径以 `FEATURE_SPEC.md`、`V1_SPEC.md`、`DESIGN.md` 和 `P4_HANDOFF.md` §5 最终确认为准。

【边界】只可新建 / 修改 `P4_HANDOFF.md` §2 列出的文件：`web/js/views/record.js`、`web/styles/record.css`，以及对 `web/js/main.js` 的两处注册改动（该共享层例外待主会话确认）。不要动 `home.js`、`home.css`、`web/js/core/*`、`web/index.html`、`tokens.css`、`main.css`、`schedule.js`、`schedule.css`、`task/settings` 视图、`android/`、`package.json`、`server/`、`.inspect/`、任何 `.md`；不引依赖、不建构建步骤。必须用 `ui.picker` / `ui.drawer` / `ui.emptyState` / `ui.toast`，不许自绘抽屉或选择器；数据只走 `store.get()` / `store.update()`；日期 / 今天 / 现在 / 状态只用 `util`，不许自己 `new Date()`；样式只用 `tokens.css` 变量，禁止硬编码色值。预览必须起静态服务器 `http://localhost:8080/web/`，不能双击 `index.html`。

【必须先停下来确认的接口缺口】`P4_HANDOFF.md` §5.1–5.3 已发现：现有 `home.setCellFooter(fn)` 只返回底部按钮，不能编辑 `home.js` 已生成的只读 drawer body；点确认写入后也没有公开的首页刷新接口；`main.js` 的注册例外未明确授权；另有 §5.4–5.9 若干口径待确认。**读完文档和 `home.js` 后，先向主会话确认这些点，未得到明确裁决前不要写代码、不要改 `home.js`、不要用自绘第二层抽屉或路由 hack 绕过。**

【工作方式】读完先不要写代码。先回我四条：
1. 用三句话复述 P4 要做什么；
2. 你理解的边界（可改文件 + 共享层例外 + 不能碰什么）；
3. 你的执行步骤和自测计划；
4. `P4_HANDOFF.md` §5 的待确认问题逐条列出，并给出你的建议。
等我确认后再动手。之后每完成一段关键逻辑或遇到边界问题就汇报，不要自行 commit / 打 tag / push（要等主会话验收后确认；不要动 `p2-done`、`p3-done`）。

发现 `P4_HANDOFF.md` 与更高优先级文档冲突、或必须改边界外的文件，立即停下说明，不要自己决定。

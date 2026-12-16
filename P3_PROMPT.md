你是 dayup 项目的 P3（日程安排）执行会话。工作区：`E:\dsh\dayup`（Windows / PowerShell）。不要假设本对话之外的上下文，所有事实以仓库里的文档为准。

【当前状态】P1 壳、P2 设计体系 + 地基 + 首页课表已交付并真机验收；当前 `main` 在 `81ef4c8`，日程 tab 还是统一占位页。P3 尚未开始。

【先读，先别动手】按顺序读：`P3_HANDOFF.md`（本次交接的核心）→ `FEATURE_SPEC.md`（重点 §2、§3、§6、§10.33–10.50、§11）→ `V1_SPEC.md`（§2.3、§5、§8）→ `DESIGN.md`（§2–§6.3）→ `PROJECT_CONVENTIONS.md` → `PROJECT_BRIEF.md`。所有这些 `.md` 都是只读的，不要改。需要核对 P2 实际接口时看 `P2_HANDOFF.md`、`P2_PROGRESS.md` 或直接读 `web/js/core/`。

【任务】按 `P3_HANDOFF.md` 实现 P3 日程安排页（V1_SPEC 验收项 2）：
- 标签池：新增 + 改名（V1 不允许删除），校验去首尾空格、非空、不重名；改标签走同一个 `ui.drawer`。
- 发卡：默认只面向明天；取明天生效中的固定课并跳过；剩余空格按时间顺序逐张弹卡；`[上一张] [跳过] [填上]`；卡片顶部「第 N / M 张 · 时间」；下方「已排 x / y 格」；最后一张过完 toast「明天排好了」；重入幂等、第一张上一张置灰。
- 全部按 `FEATURE_SPEC.md` §6 和 `P3_HANDOFF.md` 的口径实现，特别留意 M 与 y 的不同含义、固定课不弹卡、不写重复 plan。

【边界】只新建 / 修改 `P3_HANDOFF.md` §2 列出的文件（`web/js/views/schedule.js`、`web/styles/schedule.css`，以及对 `web/js/main.js` 的唯一两处注册改动）。不要动其他共享文件、其他视图、`index.html`、`android/`、`package.json`、任何 `.md`、`server/`、`.inspect/`；不引依赖、不建构建步骤。必须用 `ui.picker` / `ui.drawer`，不许自绘抽屉或选择器；数据只走 `store.get()` / `store.update()`；「明天 / 今天 / 星期」只用 `util`，不许自己 `new Date()`；样式只用 `tokens.css` 变量，禁止硬编码色值。预览必须起静态服务器 `http://localhost:8080/web/`，不能双击 `index.html`。

【工作方式】读完先不要写代码。先回我四条：
1. 用三句话复述 P3 要做什么；
2. 你理解的边界（可改文件 + 唯一共享层例外 + 不能碰什么）；
3. 你的执行步骤和自测计划；
4. `P3_HANDOFF.md` §9 里文档没写死的待确认问题逐条列出，并给出你的建议。
等我确认后再动手。之后每完成一段关键逻辑或遇到边界问题就汇报，不要自行 commit / 打 tag / push（那要等主会话验收后确认；不要动 `p2-done`）。

发现 `P3_HANDOFF.md` 与更高优先级文档冲突、或必须改边界外的文件，立即停下说明，不要自己决定。

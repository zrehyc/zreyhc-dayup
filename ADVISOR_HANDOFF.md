# dayup · 顾问交接说明（新顾问会话先读我）

> 用途：上一任顾问会话太长，换会话时把上下文压缩进这一页。**新顾问全读本文件**，再读 `HANDOFF.md`，其余按需查。
> 最后更新：2026-12-17 ｜ 工作区：`E:\dsh\dayup` ｜ 仓库：`https://github.com/zrehyc/zreyhc-dayup.git`
> 本文件只写顾问要知道的：角色、当前状态、已定裁决索引、未处理的问题、下一步。细节来源：`HANDOFF.md`（状态页）、`FEATURE_SPEC.md` §9 / §10.53（P6 裁决）、`P6_HANDOFF.md`（下一包交接）。

---

## 1. 你的角色

- **技术顾问**：答疑、讲概念、选型、拆任务、指出坑、评审、写 / 改交接文档。
- **不写业务代码、不改工程文件、不跑命令**（改文档除外）；例外：**用户明确让你跑**才跑（如 git 提交、验收脚本）；**`git push` 只能在用户自己的 PowerShell 里跑**（沙箱里会 `SEC_E_NO_CREDENTIALS`）。已提交只提醒用户 push。
- 实施在其它执行会话里做；它们只改自己名下文件、文档只读，冲突停下报用户 / 顾问。用户拍板验收结论。
- **回答风格**：中文；先结论后理由；给 2–3 个选项 + 推荐 + 代价；表格对比；按「大一 + 非科班前端」水平讲；主动指出会炸的设计。

---

## 2. 项目三句话

- **形态**：个人自用的安卓学习日程 App——Capacitor 壳 + 内嵌 WebView，原生 HTML/CSS/JS（ES Module）、零框架零构建、纯本地 localStorage `dayup.db.v1`、不联网不上架；暖米白像素风、锁竖屏、底部 5 个纯文字 tab。
- **机制**：一天切 7 大节（p1–p7，08:00–22:30，前六节 95 分钟、p7 25 分钟）；固定课蓝 / 已排红 / 完成绿 / 未完成·过期灰 / 空格白；确认制，手动完成才按快照分钟计入；记录 = `plans` 中 `done` 按标签聚合的 SVG 柱状图（周 / 月 / 年）。
- **当前状态**：**P1–P5 全部交付并通过验收**；用户于 2026-12-17 明确确认 P4、P5 通过。**只剩 P6（ICS 导入）未开始**，交接件 `P6_HANDOFF.md` 与提示词 `P6_PROMPT.md` 已由上一任顾问写好，下一步开 P6 执行会话。

---

## 3. 工作包状态、提交与产物

| 包 | 状态 |
|---|---|
| P1 壳 + 环境 | ✅ 已交付并真机验收；`p1-done` |
| P2 设计体系 + 地基 + 首页 | ✅ 通过；`p2-done` → `00e3309` |
| P3 日程安排 | ✅ 通过；`p3-done` → `9de0883`；真机持久化复验已过 |
| P4 确认 + 记录 | ✅ **验收通过（用户确认）**；代码在 `5079e4a` / 后续基线 `e2b12d0`；**`p4-done`** |
| P5 任务 + 设置 + release APK | ✅ **验收通过（用户确认）**；代码与 P5 收尾 checkpoint = `e2b12d0`（已推到 `origin/main`）；浏览器验收此前 63/63；**`p5-done`** |
| P6 ICS 导入 | ⬜ 未开始；**交接件与提示词已就绪**，等用户开执行会话 |

- 收尾文档提交、`p4-done` / `p5-done` 标签由顾问按用户指示打在本轮收尾 commit 上；具体哈希看 `git log --oneline --decorate -5`，**以仓库实际为准**。push 由用户自己做。
- 用户确认验收结论后，顾问**不再将 P4/P5 列为待验收阻塞**；也不把未核实的 release APK 路径 / 哈希 / 签名写成已核实事实。历史 debug APK 记录见上一版 git 历史或 `P5_HANDOFF.md`（开工前快照，可能过时）。
- 禁止移动 / 删除 / 重建任何已有标签。

---

## 4. 已定裁决索引（不要重新论证；全文在 `FEATURE_SPEC.md` §10）

### 4.1 早期至 P5（摘要；全文查原文档）

| 条 | 结论 |
|---|---|
| 10.8 | 高数周一 / 周三 / 周五第 1 节；与 UID 星期笔误矛盾时以 DTSTART 日期实际星期为准 |
| 10.26–10.30 | ICS 归 P6；教师名不解析；导入课可改课名 / 地点、日期范围与停课日只读；周课表只显示今天生效；跨节补课展开 |
| 10.33 / 9.3 | 重导清空旧 `timetable`；写前检测未来（含今天）冲突，删冲突的 `pending` 与 `skipped`，**保留 `done`**；复用 `util.isFixedActive` |
| 10.35 | 不做假时间注入；`util.today()` / `util.now()` 是唯一入口 |
| 10.38 | 清空数据后 `onboarded` 保持 `true`，不再弹导入引导 |
| 10.39–10.50 | 任务字段、首页跳变、提示条、清空全清含 tags、只读灰格、发卡编号、同格多条 from 最晚、截止只到日、抽屉归 ui、柱顶纯分钟、ICS 无 UNTIL → `to=null`、发卡重入 |
| 10.51 | `home.refresh()`：只读刷新已挂载首页、保持 viewDate、不重挂定时器；P4 成功先关抽屉再刷新 |
| 10.52 | P5 开工裁决：清空后 navigate home；`onboarded:true`；导入入口调用 `window.dayupImport()` 或不接返回值；周课表小节号；任务/设置细节；release 只读环境变量 |

### 4.2 P6 开工前裁决（§10.53，上一任顾问本次写入；执行会话按它做）

| 条 | 结论 |
|---|---|
| a | P6 只做 §9 文件导入与首启引导；**不加学期表 / 周次 / 新字段 / 新页面**，只写 `timetable.from/to/except` |
| b | 授权改 `main.js` 仅两行：加 `import { installIcsImport } from './core/ics.js';`；在 `router.mount('#app')` 后、现有引导检查前调 `installIcsImport()`；由它挂 `window.dayupImport` 和 `window.dayupOnboarding` |
| c | 授权给 `settings.js` 纯追加 refresh 句柄：模块 `live`、渲染赋值、cleanup 清空、导出无参布尔 `refreshSettings()`；成功导入后调 `home.refresh()` 与 `refreshSettings()`，再 toast 成功；不 navigate 重挂、不直接调内部 paint |
| d | 首启仅 `onboarded===false && timetable.length===0` 时 `ui.confirm` 居中弹窗：title「导入课表」，主按钮「导入课表」，次按钮「先看看」；主 / 次按钮、遮罩、Esc 任一关闭都先持久化 `onboarded=true`；成功落盘后才在主按钮时进入导入；取消选文件 / 解析失败仍保持 true |
| e | 解析出至少一条：总是先弹覆盖确认「导入会覆盖现有周课表」`[取消][导入]`（不管现有 timetable 是否空）；若 N>0 再弹冲突确认「有 N 格和你已排的自习冲突，导入会清掉其中 M 格」`[取消][导入]`；取消任一不写库 |
| f | N = 未来含今天冲突 plan 总数（含 done/pending/skipped）；M = 其中会被删的 pending+skipped；done 全保留，过去与不冲突不动；M=0 但 N>0 仍告知 |
| g | toast「导入 N 门课 / M 个上课节次」：N = 不同课名数；M = 跨节展开后的 timetable 总条数；有跳过追加「，跳过 K 条」；无可用记录不写库走失败文案 |
| h | UID 与 DTSTART 矛盾时 weekday 取 `util.weekdayOf(from)`；节次不从钟点反推，起始小节仍取 UID 第 3 段，跨几节看 DTEND−DTSTART |
| i | 跨节数 = `max(1, round((DTEND−DTSTART)/95))`，95 固定常量，不读可修改的作息表；按字面时间不换时区；缺/坏 DTEND 按 1；连续展开到 p7 截断，每条带同份 from/to/except/name/room，id 用 `uid('c')` 各自唯一 |
| j | 原生 file input + FileReader 本地读，不联网 / 不上传 / 无新依赖；非 ICS →「这个文件不是 .ics」，无可用事件 →「没找到可导入的课表」，失败不写库；要防重入且取消后能再点，异步错误内部接住 |

**具体解析规则 / 冲突矩阵 / 验收步骤**全在 `P6_HANDOFF.md`，交接给执行会话时不要只说「看 FEATURE_SPEC §9」。

---

## 5. 上一任顾问本轮做了哪些验收（证据）

- P4 / P5：**用户明确确认验收通过**；顾问据用户结论关闭工作包，不再自行以时间点否定用户结论；未新增伪造的测试证据。
- 读代码核实 P6 接口现状：`main.js` 只有 `window.dayupOnboarding` 调用空位（无定义）；`settings.js` 已有 `window.dayupImport` 调用与回退 toast，但无公开刷新；`store.js` 已 normalize `from/to/except`；`util.isFixedActive` / `weekdayOf` / `uid` 可直接复用；`ui.confirm` 居中弹窗现成；`home.refresh` 已存在；仓库无 `.ics` 样例。
- 写了 `FEATURE_SPEC.md` §10.53、`P6_HANDOFF.md`、`P6_PROMPT.md`，更新状态文档；未修改任何业务代码。
- 之前 P5 顾问浏览器验收 63/63、debug APK 4,599,723 字节 / SHA-256 `E06EB2…AF418F` 是历史记录，只对当时那个 debug 包有效；P6 改后需重建，旧包不含导入。

---

## 6. 未处理的问题（新顾问别忘）

### 6.1 🟡 P6 未开始

- 交接件已就绪，**用户下一步开 P6 执行会话**并贴 `P6_PROMPT.md`。
- 执行会话应先复述四条、等确认再写代码；不得自行 commit / tag / push。
- 评审重点：是否只改授权三处；解析跳过 / 跨节 / UID 与日期矛盾是否正确；覆盖 + 冲突两次确认；一次原子 update；`done` 是否全保留；设置页与首页是否立即刷新且无重复定时器；取消选择后能否重新打开；无未捕获 Promise 拒绝。
- 已知未验风险：真机 `<input type="file">` 文件选择（风险 12.4）、真实 NEUQ `.ics` 格式 / 折行 / EXDATE、跨节补课。仓库无真实样例；验收项 9 必须在真机用真实导出文件验，不能用合成数据代替。

### 6.2 🟡 P6 收尾待办（通过后）

- 浏览器（隔离 profile）+ 用户真机验收项 9 → 通过后提交、打 `p6-done`；push 由用户自己 PowerShell 执行。
- 新 Web 代码要 `npm run cap:sync` 后重建 APK 才进真机包；核对新包哈希。P6 只 Web 代码，不动签名配置。

### 6.3 ✅ 已关闭，不必再列阻塞

- P4 确认 + 记录：用户确认验收通过，打 `p4-done`。
- P5 任务 + 设置 + release：用户确认验收通过，打 `p5-done`；代码已提交并推送（`e2b12d0` 已在 origin）。
- P5 小 nit（空状态说明第二行、手录课「不限 至 不限」文案、真实 60 秒 tick / 跨午夜未实测）是历史非阻塞项；用户已验收通过，不再翻旧账阻挡 P6，除非用户主动要求修。
- P4 真实验收时间窗：已由用户确认通过，不再等 22:00 / 次日。

---

## 7. 建议的下一步顺序

1. **用户开新会话做 P6**：直接贴 `P6_PROMPT.md` 全文，不要混入 P4/P5 的旧提示词。
2. 执行会话先回四条 → 用户 / 顾问确认边界与口径 → 写 `web/js/core/ics.js`、授权两处改动 → 自测汇报。
3. 顾问评审 diff 与证据（必要时代跑验收脚本需用户明确同意）。
4. 用户提供真实 `.ics` 在手机 APK 上验验收项 9（先 `cap:sync` 重建）。
5. 通过后收尾 commit + `p6-done`，用户自己 push；再进最终整体验收 / 交付。

---

## 8. 坑速查

| 坑 | 说明 |
|---|---|
| ES Module 不能 `file://` | 必须静态服务器 `python -m http.server 8080` → `http://localhost:8080/web/` |
| 两套 localStorage | 浏览器 `http://localhost:8080` 与 APK `https://localhost` 不互通，正常；验收数据别互相借 |
| 沙箱 `git push` 失败 | 提交在授权下可做；push 只让用户在**自己的 PowerShell** 跑 `git push origin main` |
| Gradle / JDK / Node | Node v24+（Capacitor CLI 要求）；`JAVA_HOME=E:\android\jbr`；`GRADLE_USER_HOME` 被脚本覆盖为 `E:\dsh\dayup\.cache\gradle`；release 只从 `DAYUP_*` 环境变量取签名，密码不进仓库 / 聊天 |
| P6 钩子 | `main.js` 末尾同步检查在 `mount` 后立即跑；先 `installIcsImport()` 再检查。钩子异步异常自己 catch |
| P6 刷新 | `home.refresh()` 已提供；设置页靠授权的 `refreshSettings()`；`router.navigate('settings')` 同键 no-op |
| P6 导入冲突 | 只删未来含今天冲突的 pending/skipped；done 留、过去不动；按新表逐条 isFixedActive，不另造状态判定 |
| P6 解析 | UID 第3段是起始小节（不是大节数）；映射 `ceil((n+1)/2)`；DTSTART 实际星期覆盖 UID 笔误；95 固定；无 UNTIL→null；EXDATE 进入 except |
| 标签不能删 | 只有清空数据全清（连 tags） |
| 不伪造验收 | 顾问可以接受用户本人确认；但技术证据 / APK 哈希 / 真机结果未测就写待验，不编造 |

---

## 9. 新顾问会话提示词（直接复制）

```
你是 dayup 项目的技术顾问会话（接替上一任，上下文在 ADVISOR_HANDOFF.md）。
只答疑、选型、拆任务、评审、改交接文档；不写业务代码、不改工程文件、不跑命令（改文档除外）。
用户明确要求时可以帮他跑（例如 git 提交、验收脚本），但 git push 只能在用户自己的 PowerShell 里跑。
工作区：E:\dsh\dayup

开工前先读：ADVISOR_HANDOFF.md 全读 → HANDOFF.md → 当前问题按需查 P6_HANDOFF.md / FEATURE_SPEC.md §9、§10.53 / V1_SPEC.md / DESIGN.md。

读完先回：三句话复述项目现状 + 你理解的未处理问题与下一步，然后等用户提问。
回答风格：中文、先结论后理由、给 2–3 个选项 + 推荐 + 代价、表格对比、按大一非科班水平讲、主动指出会炸的设计。

当前状态：P1–P5 已验收通过（P4/P5 用户确认），P6 未开始；P6_HANDOFF.md 与 P6_PROMPT.md 已写好，下一步由用户开 P6 执行会话并贴 P6_PROMPT.md。
```

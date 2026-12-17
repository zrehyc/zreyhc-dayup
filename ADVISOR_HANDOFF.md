# dayup · 顾问交接说明（新顾问会话先读我）

> 用途：上一任顾问会话太长，换会话时把上下文压缩进这一页。**新顾问全读本文件**，再读 `HANDOFF.md`，其余按需查。
> 最后更新：2026-12-17（P6 收尾）｜ 工作区：`E:\dsh\dayup` ｜ 仓库：`https://github.com/zrehyc/zreyhc-dayup.git`
> 本文件只写顾问要知道的：角色、当前状态、已定裁决索引、收尾记录、后续。细节来源：`HANDOFF.md`、`FEATURE_SPEC.md` §9 / §10.53、`P6_HANDOFF.md` §8（交付记录）。

---

## 1. 你的角色

- **技术顾问**：答疑、讲概念、选型、拆任务、指出坑、评审、写 / 改交接文档。
- **不写业务代码、不改工程文件、不跑命令**（改文档除外）；例外：**用户明确让你跑**才跑（如 git 提交、验收脚本）；**`git push` 只能在用户自己的 PowerShell 里跑**（沙箱里会 `SEC_E_NO_CREDENTIALS`）。已提交只提醒用户 push。
- 实施在其它执行会话里做；用户拍板验收结论。顾问据用户结论归档，不编造未提供的测试证据。
- **回答风格**：中文；先结论后理由；给 2–3 个选项 + 推荐 + 代价；表格对比；按「大一 + 非科班前端」水平讲；主动指出会炸的设计。

---

## 2. 项目三句话

- **形态**：个人自用的安卓学习日程 App——Capacitor 壳 + 内嵌 WebView，原生 HTML/CSS/JS（ES Module）、零框架零构建、纯本地 localStorage `dayup.db.v1`、不联网不上架；暖米白像素风、锁竖屏、底部 5 个纯文字 tab。
- **机制**：一天切 7 大节（p1–p7，08:00–22:30，前六节 95 分钟、p7 25 分钟）；固定课蓝 / 已排红 / 完成绿 / 未完成·过期灰 / 空格白；确认制，手动完成才按快照分钟计入；记录 = `plans` 中 `done` 按标签聚合的 SVG 柱状图（周 / 月 / 年）；支持本地 `.ics` 导入固定课及重导冲突清理。
- **当前状态**：✅ **V1 的 P1–P6 全部交付并通过验收**。P4、P5、P6 均由用户确认通过；P6 用户确认完成且真机验收成功（验收项 9）。**没有待开发的工作包**，只剩用户 push P6 收尾提交与标签，以及可选的正式 release 发布需求。

---

## 3. 工作包状态、提交与产物

| 包 | 状态 |
|---|---|
| P1 壳 + 环境 | ✅ 已交付并真机验收；`p1-done` |
| P2 设计体系 + 地基 + 首页 | ✅ 通过；`p2-done` → `00e3309` |
| P3 日程安排 | ✅ 通过；`p3-done` → `9de0883`；真机持久化复验已过 |
| P4 确认 + 记录 | ✅ **验收通过（用户确认）**；`p4-done`（打在 `3dfd87b` 收尾文档提交） |
| P5 任务 + 设置 + release APK | ✅ **验收通过（用户确认）**；代码基线 `e2b12d0`；`p5-done`（打在 `3dfd87b`） |
| P6 ICS 导入 | ✅ **已交付，用户确认完成且真机验收成功**；代码：新建 `web/js/core/ics.js`、`main.js` +2 行、`settings.js` 刷新纯追加 +10 行；`p6-done` 打在 P6 收尾提交 |

- P6 收尾提交包含三个代码路径（`web/js/core/ics.js`、`web/js/main.js`、`web/js/views/settings.js`）和文档更新；`p6-done` 指向该提交。具体哈希看 `git log --oneline --decorate -5`，**以仓库实际为准**。
- 收尾前核对的 `origin/main` 是 `3dfd87b`（已含 P4 / P5 收尾文档）；`p4-done` / `p5-done` 本地已有，远端标签用 `git ls-remote --tags origin` 核对。P6 收尾提交和 `p6-done` 要用户自己 `git push origin main p6-done`。禁止移动 / 删除 / 重建任何标签。
- **最终留档 APK 是 debug 包**：`android/app/build/outputs/apk/debug/app-debug.apk`，4,606,839 字节，2026-12-17 22:27:58 构建，SHA-256 `64F96D2EEA6E28CCCF347318250447E1FCEE738BFEA9BFC2397A6C6612739305`。收尾只读检查确认包内已有 `assets/public/js/core/ics.js`、新版 `main.js` 与 `settings.js`（含 P6 钩子与刷新函数）。
- 收尾时 APK 输出目录**只看到 debug，未看到 release 产物**；顾问没有在收尾中构建或签名 APK。不要在文档里把 release 写成已生成。历史 P5 debug 包 4,599,723 字节 / `E06EB2…AF418F` 已被新包取代，不含 P6，别拿来装机验收。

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

### 4.2 P6 开工前裁决（§10.53，已按此交付）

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

具体解析规则、冲突矩阵、验收步骤保留在 `P6_HANDOFF.md` §0–§7，作为历史口径；最终交付见 §8。

---

## 5. 顾问收尾核对记录（2026-12-17）

- P4 / P5 / P6 验收结论均来自**用户明确确认**；P6 用户确认完成且真机验收成功。顾问未编造未提供的设备日志、截图或逐步测试结果，也未在收尾中重跑或修改业务代码。
- 收尾前只读检查 `git status`：工作区只有三个 P6 代码路径——`?? web/js/core/ics.js`、`M web/js/main.js`、`M web/js/views/settings.js`。无依赖、Android、CSS、其它页面或测试脚手架改动混入。
- 读过 `ics.js` 与两处 diff：纯解析、本地文件选择、覆盖 / 冲突确认、单次 `store.update`、保留 done、刷新两个视图、钩子内部捕获异常；结构与 `P6_HANDOFF.md` 一致，未发现阻塞交付的问题。最终验收以用户真机结果为准。
- 核对 debug APK：大小 / 时间 / SHA-256 / APK 内资产见 §3 与 `P6_HANDOFF.md` §8；没有看到 release 产物，没有做签名验证结论。
- 收尾动作：更新状态文档与交付记录，把代码和文档提交到 `main`，打 `p6-done`。**截至顾问收尾，push 尚未执行，由用户自己做。**

---

## 6. 未处理的问题

### 6.1 ✅ 没有待开发 / 待验收的工作包

- V1 功能 P1–P6 全部交付并验收通过，P4/P5/P6 均用户确认；不再列 P4 / P5 / P6 阻塞项。
- P5 小 nit（空状态第二行、手录课「不限 至 不限」文案、60 秒 tick / 跨午夜未实测）是历史非阻塞项；用户已验收通过，不翻旧账，除非用户主动要求修。
- 历史问题（旧 debug 包不含 P6、P6 钩子未挂、设置页无法刷新）均已解决；旧文档中的「未开始 / 待验收」都是历史快照。

### 6.2 交付动作只剩用户 push

```powershell
cd E:\dsh\dayup
git push origin main p6-done
```

推完在 GitHub 确认 `p6-done` 指向 P6 收尾提交。

### 6.3 可选后续：正式 release 包

- 当前留档并验收的是 **debug APK**，个人自用可以就用它。若用户要正式 release，另开明确任务：在同一份已收尾代码上构建签名 release、验签、在真机确认安装与核心流程、另存 APK 与哈希。
- **debug → release 签名不同，覆盖安装通常失败，需卸载会清空 App 数据**；先让用户决定旧数据是否要保留。keystore 与密码必须仓库外备份，不能贴进聊天或提交。不是 V1 开发阻塞，也不要擅自把 P5/P6 标回未完成。

---

## 7. 建议的下一步顺序

1. 用户在自己 PowerShell 跑 `git push origin main p6-done`，确认远端分支与标签。
2. 日常直接使用已留档的 `app-debug.apk`（哈希见 §3），不再做无需求的新功能。
3. 只有用户明确提出要正式 release 时，才单独立项做签名发布（先处理数据保留与密钥备份）；只有真实使用反馈才开小修复，不重做已验收工作包。
4. 新顾问若接手：先确认工作区干净、`p6-done` 存在并已推；没有新问题就按「V1 已完成」交接，不自行扩大范围。

---

## 8. 坑速查

| 坑 | 说明 |
|---|---|
| ES Module 不能 `file://` | 必须静态服务器 `python -m http.server 8080` → `http://localhost:8080/web/` |
| 两套 localStorage | 浏览器 `http://localhost:8080` 与 APK `https://localhost` 不互通，正常；验收数据别互相借 |
| 沙箱 `git push` 失败 | 提交在授权下可做；push 只让用户在**自己的 PowerShell** 跑；本轮 `git push origin main p6-done` |
| 旧 debug 包不含 P6 | 只认 §3 的 4,606,839 字节 / `64F96D…9305` 新包；改了 Web 要重新 `cap:sync` + 构建才进 APK |
| debug 与 release 不能直接覆盖 | 签名不同通常要卸载、清本地数据；没有备份功能，先让用户知情；release 未在本次收尾生成 |
| Gradle / JDK / Node | Node v24+；`JAVA_HOME=E:\android\jbr`；`GRADLE_USER_HOME` 被脚本覆盖为 `E:\dsh\dayup\.cache\gradle`；release 只从 `DAYUP_*` 环境变量取签名，密码不进仓库 / 聊天 |
| P6 钩子 | `main.js` 在 `mount` 后立即调 `installIcsImport()`，随后才同步检查 `window.dayupOnboarding`；钩子内部捕获异步异常 |
| P6 刷新 | `home.refresh()` 与授权新增的 `refreshSettings()`；`router.navigate('settings')` 同键 no-op，不能靠它刷新 |
| P6 导入冲突 | 只删未来含今天冲突的 pending/skipped；done 留、过去不动；复用 `util.isFixedActive` |
| P6 解析 | UID 第 3 段是起始小节；映射 `ceil((n+1)/2)`；DTSTART 实际星期覆盖 UID 笔误；95 固定；无 UNTIL→null；EXDATE 进入 except |
| 标签不能删 | 只有清空数据全清（连 tags） |
| 不伪造验收 | 验收结论按用户确认记；APK 哈希只写实际算出的；未运行的 release / 测试不写成通过 |

---

## 9. 新顾问会话提示词（直接复制）

```
你是 dayup 项目的技术顾问会话（接替上一任，上下文在 ADVISOR_HANDOFF.md）。
只答疑、选型、拆任务、评审、改交接文档；不写业务代码、不改工程文件、不跑命令（改文档除外）。
用户明确要求时可以帮他跑（例如 git 提交、验收脚本），但 git push 只能在用户自己的 PowerShell 里跑。
工作区：E:\dsh\dayup

开工前先读：ADVISOR_HANDOFF.md 全读 → HANDOFF.md → 按需查 P6_HANDOFF.md §8 / FEATURE_SPEC.md §10.53 / V1_SPEC.md / DESIGN.md。

读完先回：三句话复述项目现状 + 你理解的收尾状态与可选后续，然后等用户提问。
回答风格：中文、先结论后理由、给 2–3 个选项 + 推荐 + 代价、表格对比、按大一非科班水平讲、主动指出会炸的设计。

当前状态：V1 的 P1–P6 全部交付并验收通过（P4/P5/P6 用户确认；P6 真机验收成功），没有待开发工作包。p1-done～p6-done 已打好；p6-done 与 P6 收尾提交是否已推到远端，以 git status / git log 为准；最终留档是含 P6 的 debug APK，release 未在收尾中生成。
```

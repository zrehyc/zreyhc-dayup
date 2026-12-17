# dayup · 迁移档案（新对话先读我）

> 用途：换会话时把上下文压缩成这一页。**新对话第一条消息就该读它**，再按第 6 节的顺序读其它文档。
> 最后更新：2026-12-17 ｜ 工作区：`E:\dsh\dayup` ｜ 仓库：`https://github.com/zrehyc/zreyhc-dayup.git`
> 本文件只放"现在是什么状态、下一步做什么"，不重复细节；细节全在 §6 列的那几份文档里。

---

## 1. 一句话

个人自用的**安卓学习日程 App**：Capacitor 壳 + 内嵌 WebView，原生 HTML/CSS/JS（ES Module），零框架零构建，纯本地 localStorage，暖米白像素风，不上架、不联网。

## 2. 已定方案（不要再论证）

| 项 | 结论 |
|---|---|
| 形态 | 真 APK；appId `com.dayup.app`；minSdk 26；锁竖屏；数据 key `dayup.db.v1` |
| 页面 | 首页大课表 / 任务 / 日程安排 / 记录 / 设置（纯文字底部导航） |
| 记账 | **确认制**：该节时间过完后手动点"完成"才计入，当天 23:59 前有效，跨天作废 |
| 首页 | 一天按作息切 **7 大节**；固定课蓝、已排红、完成绿、未完成/过期灰、空格白 |
| 任务 | 只装严格任务；点行进抽屉改、抽屉里删；勾选可反勾；逾期截止日标红 |
| 日程 | 默认明天，逐张弹卡（第 N/M 张，`[上一张][跳过][填上]`）；标签池只增改不删 |
| 记录 | 只有一张手写 SVG 柱状图（按标签，本周/本月/今年），无列表、柱子不可点 |
| 导入 | `.ics` 文件导入进 V1；首启动弹窗 + 设置页入口；清空重导；**重导前检测冲突：删冲突的 `pending`，保留 `done`** |
| 时间 | 「今天」只走 `util.today()`、「现在」只走 `util.now()`，全项目唯一；**不做假时间注入** |
| 清空数据 | **全清（连标签池）**，`onboarded` 保持 `true`，清空后不再弹导入引导 |
| 组件归属 | 通用抽屉 / 选择器归 `ui.js`（`ui.drawer` / `ui.picker`）；P4 用 `home.setCellFooter(fn)` 挂按钮，**不改 `home.js`** |
| 不做 | 停课、实时计时、系统通知、备份、云同步、教务抓取、深色模式 |

**最终作息（7 大节，13 小节）**：

| 大节 | 时间 | 时长 |
|---|---|---|
| p1 | 08:00–09:35 | 95 |
| p2 | 10:05–11:40 | 95 |
| p3 | 14:00–15:35 | 95 |
| p4 | 16:05–17:40 | 95 |
| p5 | 18:40–20:15 | 95 |
| p6 | 20:25–22:00 | 95 |
| p7 | 22:05–22:30 | **25** |

计入时长一律按 `end - start` 现算，不写死。

**数据契约新增**（原契约见 `V1_SPEC.md` §5）：`timetable[i].from / to / except`（固定课按日期范围生效）、`settings.onboarded`（首启动导入引导是否处理过）。

## 3. 每部分做成什么样（一句话）

- **首页**：7 格竖排，`flex:1` + 单格 `min-height:64`，超出滚动；左列"小节号 + 时间"；顶栏 `[今天] ◀ ▶`；提示条只在有任务时出现、整条可点跳任务页；点格子出底部抽屉（P2 只读，P4 加状态按钮）。
- **任务**：按截止日升序；开始时间已到且未完成 → 置顶 + 琥珀竖条；已完成沉底灰划线。
- **日程**：逐张弹卡填明天，已排的跳过、可回上一张改；标签改名/新增同一个抽屉。
- **记录**：只画范围内有完成记录的标签，按分钟降序；柱顶标数字；不响应点击。
- **设置**：作息表（7 节固定，只改钟点不增删）；周课表（只显示今天生效的课，可改课名/地点，日期只读）；导入课表；清空数据（二次确认后回首次初始化）；关于。
- **导入**：只信任 ICS 的结构（UID 里的星期 + 节次、DTSTART 日期、EXDATE、SUMMARY、LOCATION），**不信任它写的时分**（导出器的时间是错的）；教师名不解析。

## 4. 工作包与状态

| 包 | 内容 | 状态 |
|---|---|---|
| P1 | Capacitor 壳 + 环境（`p1-done`） | ✅ 已交付并真机验收 |
| P2 | 设计体系 + 地基 + 首页（+ 锁竖屏 + 返回键，`p2-done`） | ✅ 已交付并真机验收 |
| P3 | 日程安排（标签池 + 发卡填明天） | ✅ **通过**：代码提交 `9de0883`、标签 `p3-done` 已推送；浏览器验收项 2 通过；**真机持久化复验 2026-12-17 用户确认通过** |
| P4 | 确认 + 记录 | 🟡 **代码已交付（`5079e4a` 已提交并推送）、浏览器验收通过；待真实验收**（未打 `p4-done`）：22:00 后点今天 p6（+95 分钟）、22:30 后点 p7（+25 分钟）、次日跨天锁定（验收项 3、4）。代码含确认抽屉（改标签 / 备注 / 清掉这节）+ 记录页柱状图；`home.refresh()` 已实现 |
| P5 | 任务 + 设置 + release APK | 🟡 **代码已完成、顾问浏览器验收通过（63/63）；未 commit、未打 `p5-done`**：release APK 未生成（keystore 与 `DAYUP_*` 环境变量未配置）；真机验收项 6、7 待做 |
| P6 | ICS 导入 + 学期 | ⬜ 未开始；`P6_HANDOFF.md` / `P6_PROMPT.md` 还没写 |

顺序：P1、P2、P3 已通过；P4 差真实验收；P5 代码已过浏览器验收，差 release APK 与真机验收。**先做 P5 的 checkpoint commit（见 §5 第 1 条）→ P5 release + 真机验收 → P4 真实验收（今晚 22:00 后 / 次日）→ 再开 P6。**

## 5. 现在要做什么（按顺序）

1. **checkpoint commit 当前工作区（不打 tag）**：把 P5 的代码与配置（`web/js/views/task.js`、`web/js/views/settings.js`、`web/styles/task.css`、`web/styles/settings.css`、`web/js/main.js`、`package.json`、`android/app/build.gradle`、`.gitignore`）+ 文档（`FEATURE_SPEC.md`、`HANDOFF.md`、`PROJECT_BRIEF.md`、`ADVISOR_HANDOFF.md`）一起提交，给下一包干净基线。**不要动 `p2-done` / `p3-done`，现在也不要打 `p4-done` / `p5-done`。**
   ```powershell
   git status --short      # 先核对只列出预期文件，再 add
   git add -A
   git commit -m "checkpoint: P5 任务+设置（代码完成、浏览器验收 63/63；待 release APK 与真机验收）"
   git push origin main    # 必须在用户自己的 PowerShell 里跑（沙箱里会 SEC_E_NO_CREDENTIALS）
   ```
2. **P4 真实验收（只能等真实时间；不做假时间注入）**：
   - 22:00 后点今天 p6 → `[完成]` → 抽屉关、格子变绿、记录页 +95 分钟；22:30 后点今天 p7 → `[完成]` → +25 分钟；
   - 次日打开：该格灰、不可再操作（跨天锁定，验收项 4）；当天内 done / skipped 可互改回；
   - 通过后：打 `p4-done`。
3. **P5 收尾（release APK + 真机验收项 6、7）**：
   - keystore 尚不存在：由用户本人在仓库外生成并备份 `C:\Users\HP\dayup-signing\dayup-release.jks`（alias `dayup`），设定并记住 `DAYUP_KEYSTORE_FILE` / `DAYUP_KEYSTORE_PASSWORD` / `DAYUP_KEY_ALIAS` / `DAYUP_KEY_PASSWORD` 四个环境变量（用户级 `setx` 后需新进程 / 重启 DSH 才可见；`build.gradle` 只读环境变量）；
   - 然后 `npm run android:release`；校验签名与 SHA-256。**已实测：缺变量时 13 秒报错退出、不出未签名包**；
   - 真机验收项 6、7：装新 debug APK `android/app/build/outputs/apk/debug/app-debug.apk`（2026-12-17 21:14:07 重建，4,599,723 字节，SHA-256 `E06EB2D36B66889BB48F3F154F8D401A61CF76BAB34F4AD052DE1F2EFCAF418F`，已含 P4 + P5 页面）；
   - 全部通过后：提交、打 `p5-done`。
4. **P6 尚未开始**：先由顾问按 `ADVISOR_HANDOFF.md` §6.5 拆 `P6_HANDOFF.md` / `P6_PROMPT.md`。

## 6. 文档地图（按这个顺序读）

`PROJECT_BRIEF.md` → `V1_SPEC.md` → `DESIGN.md` → `PROJECT_CONVENTIONS.md` → `FEATURE_SPEC.md` → 当前包的 `P?_HANDOFF.md`

| 文件 | 作用 |
|---|---|
| `PROJECT_BRIEF.md` | 入口：项目档案、进度、风险 |
| `V1_SPEC.md` | **需求唯一来源**：页面、状态色、数据契约、验收 9 项 |
| `DESIGN.md` | 设计规范：令牌、组件、五屏线框、平台适配 |
| `PROJECT_CONVENTIONS.md` | 工程约定：目录、文件所有权、工作包、并行纪律 |
| `FEATURE_SPEC.md` | **功能细则**：每个部分做成什么样、交互、导入规则、32 条裁决 |
| `P2_HANDOFF.md` | P2 的对接文档（边界、交付清单、自测数据） |
| `P2_PROGRESS.md` | P2 历史进度档案（已完成，仅在查 P2 背景时看） |
| `P3_HANDOFF.md` | P3 交接与交付记录（§10 为已确认口径、验收与产物） |
| `P4_HANDOFF.md` | P4 交接说明（**开工前写的**，当前状态看本文件 §4） |
| `P4_PROMPT.md` | P4 执行会话的提示词（P4 已开工，留档） |
| `P5_HANDOFF.md` | P5 的交接说明（任务 + 设置 + release APK） |
| `P5_PROMPT.md` | P5 执行会话的提示词 |
| `ADVISOR_HANDOFF.md` | 顾问会话的交接说明（对话风格、裁决记录） |

## 7. 会重复踩的坑

| 坑 | 说明 |
|---|---|
| ES Module 不能用 `file://` 打开 | 必须起静态服务器：`python -m http.server 8080` → `http://localhost:8080/web/` |
| 浏览器和 APK 是两套 localStorage | origin 不同（`http://localhost:8080` vs `https://localhost`），数据不互通，正常 |
| 包名不可逆 | `com.dayup.app` 入手机后改 = 卸载重装 + 数据清零 |
| 标签不能删 | 删了历史记录失去归属；只能改名 |
| ICS 的时间是错的 | 导出器把节次映射成 08:00/09:50/11:30/13:10/14:50；导入只取「星期 + 节次 + 日期」 |
| 返回键 / 锁竖屏要动 `android/` | 加 `@capacitor/app`（唯一允许的依赖）+ 改 Manifest；`cap add android` 重建会丢 |
| 真机测试别攒到最后 | 每个包收尾装一次 APK，2 分钟 |
| 验收项 3 要深夜才能验 | 22:00 后点 p6、22:30 后点 p7；**已裁决不做假时间注入**，只能真实时间点做；验收项 4 还得隔一天 |
| 先删计数器再验持久化 | P2 重写 `index.html` 会删掉 `dayup.p1.bootCount`；必须先在真机验启动次数 1→2 |
| 真机不必塞五色样本 | 颜色是写死令牌，浏览器验即可；真机只验「不白屏 / 安全区 / 滚动」 |

## 8. 新会话怎么用

**开新对话后，第一条消息直接贴这段：**

```
你是 dayup 项目的技术顾问会话，只答疑、选型、拆任务、评审，不写业务代码、不改工程文件、不跑命令（改文档除外）。

工作区：E:\dsh\dayup

开工前按顺序读：HANDOFF.md → PROJECT_BRIEF.md → V1_SPEC.md → DESIGN.md → PROJECT_CONVENTIONS.md → FEATURE_SPEC.md

读完先用三句话复述项目（形态 + 核心机制 + 当前状态），再说出你对"下一步做什么"的理解，然后等我提问。
回答风格：中文、先结论后理由、给 2–3 个选项 + 推荐 + 代价、表格对比、按"大一非科班"的水平讲、主动指出会炸的设计。
```

**如果新会话是 P4 执行会话**，直接贴 `P4_PROMPT.md` 的全文；或改成贴：

```
你是 dayup 项目 P4「确认 + 记录」的执行会话，只做 P4，不碰其它工作包。
工作区：E:\dsh\dayup
按顺序读：P4_HANDOFF.md → FEATURE_SPEC.md → V1_SPEC.md → DESIGN.md → PROJECT_CONVENTIONS.md → PROJECT_BRIEF.md
读完先别动手：先回四条（三句话复述 / 你理解的边界 / 执行步骤 / P4_HANDOFF.md §5 的待确认问题及建议），尤其先核对 home.setCellFooter 与首页刷新接口，等主会话确认后再写代码。
```

## 9. 转移之后可以让我做的事

- 评审 P4 交回来的代码 / 接口清单；
- 把 P5–P6 的 `P?_HANDOFF.md` 按 `FEATURE_SPEC.md` 拆出来；
- 定 P5/P6 谁先谁后、怎么并行不撞文件；
- 真机验收失败时的排查思路。

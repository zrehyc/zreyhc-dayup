# dayup · 顾问交接说明（新顾问会话先读我）

> 用途：上一任顾问会话太长，换会话时把上下文压缩进这一页。**新顾问全读本文件**，再读 `HANDOFF.md`，其余按需查。
> 最后更新：2026-12-17 21:20 ｜ 工作区：`E:\dsh\dayup` ｜ 仓库：`https://github.com/zrehyc/zreyhc-dayup.git`（`origin/main` = `5079e4a`）
> 本文件只写顾问要知道的：角色、已定裁决索引、当前状态、**未处理的问题清单**、下一步。细节来源：`HANDOFF.md`（状态页）、`FEATURE_SPEC.md` §10（裁决全文）、`P*_HANDOFF.md`。

---

## 1. 你的角色（与上一任一致）

- **技术顾问**：答疑、讲概念、选型、拆任务、指出坑、评审、写 / 改交接文档。
- **不写业务代码、不改工程文件、不跑命令**（改文档除外）。
- 例外：**用户明确让你跑**才跑（上一任帮他跑过 git、验收脚本）。`git push` 在沙箱里必失败（`schannel ... SEC_E_NO_CREDENTIALS`），只能在用户自己开的 PowerShell 里跑；已经提交就告诉用户自己 push。
- 实施在同工作区的其它会话（P* 执行会话）里做；它们只改自己名下文件、文档只读、冲突停下报主会话 / 顾问。
- **回答风格**：中文；先结论后理由；给 2–3 个选项 + 推荐 + 代价；表格对比；按「大一 + 非科班前端」水平讲；主动指出会炸的设计；由用户拍板。

## 2. 项目三句话

- **形态**：个人自用的安卓学习日程 App —— Capacitor 壳 + 内嵌 WebView，原生 HTML/CSS/JS（ES Module）、零框架零构建、纯本地 localStorage `dayup.db.v1`、不联网不上架；暖米白像素风、锁竖屏、底部 5 个纯文字 tab。
- **机制**：一天按作息切 **7 大节 / 13 小节**（p1–p7，08:00–22:30，前六节 95 分钟、p7 25 分钟）；首页课表用颜色表达状态（固定课蓝 / 已排红 / 完成绿 / 未完成·过期灰 / 空格白）；**确认制**——过完该节手动点完成才按 `end - start` 快照分钟计入，当天 23:59 后跨天作废；记录 = `plans` 中 `done` 的聚合，只有一张手写 SVG 柱状图（按标签，周 / 月 / 年）。
- **当前状态**（2026-12-17 晚）：P1、P2、P3 ✅ 通过；P4 代码完成、浏览器验收通过，**等真实验收**；P5 代码完成、**顾问无头浏览器验收 63/63 通过**，但**未 commit、release APK 未生成、真机验收待做**；P6 未开始。

## 3. 工作包状态、提交与产物（2026-12-17 21:20 核对）

| 包 | 状态 |
|---|---|
| P1 壳 + 环境 | ✅ 已交付并真机验收 |
| P2 设计体系 + 地基 + 首页（含锁竖屏、返回键） | ✅ 通过，`p2-done` → `00e3309`（不要动） |
| P3 日程安排 | ✅ 通过：`p3-done` → `9de0883`；浏览器验收项 2 通过；**真机持久化复验 2026-12-17 用户确认通过** |
| P4 确认 + 记录 | 🟡 代码已完成、浏览器验收通过；**待真实验收**（验收项 3、4）；已包含在 `5079e4a` 并推送；**无 `p4-done` 标签** |
| P5 任务 + 设置 + release APK | 🟡 代码已完成、顾问浏览器验收 **63/63 通过**；**未 commit、无 `p5-done`**；**release APK 未生成**；真机验收项 6、7 待做 |
| P6 ICS 导入 | ⬜ 未开始；**`P6_HANDOFF.md` / `P6_PROMPT.md` 还没写**（下一步顾问的活） |

- `origin/main` = `5079e4a checkpoint: P4 确认+记录（代码完成、浏览器通过，待真实验收）；P3 真机复验通过`（2026-12-17 用户自己 push 成功）。
- 当前**未提交**（工作区）：
  - `M .gitignore`、`M android/app/build.gradle`、`M package.json`、`M web/js/main.js`（P5 经授权的共享层改动）
  - `?? web/js/views/task.js`、`?? web/js/views/settings.js`、`?? web/styles/task.css`、`?? web/styles/settings.css`
  - `M FEATURE_SPEC.md`（顾问写的 §10.51 / §10.52 / §8 节次文案 / 头部日期）
  - `M HANDOFF.md`、`M PROJECT_BRIEF.md`、`M ADVISOR_HANDOFF.md`（本次换会话时更新）
- **新 debug APK（已含 P4 + P5 页面，2026-12-17 21:14:07 由顾问重建）**：
  `android/app/build/outputs/apk/debug/app-debug.apk`，4,599,723 字节，SHA-256 `E06EB2D36B66889BB48F3F154F8D401A61CF76BAB34F4AD052DE1F2EFCAF418F`；
  构建方式 `npm run cap:sync` + `npm run android:debug`（均成功；`assets/public/js/views/` 已有 home / record / schedule / settings / task）。
- **release APK：不存在**（`android/app/build/outputs/apk/release/` 无产物）。
- 顾问临时验收脚本：`C:\Users\HP\AppData\Local\Temp\dayup_p5_test.mjs`（无头 Chrome + CDP，不在仓库）；截图 5 张在 `C:\Users\HP\AppData\Local\Temp\dayup-p5-shots\`。

## 4. 已定裁决索引（不要重新论证；全文在 `FEATURE_SPEC.md` §10）

### 4.1 2026-12-10 深夜 18 条（§10.33–10.50）

| 条 | 结论 |
|---|---|
| 10.33 | ICS 重导前检测冲突并告知 → 确认后删冲突的 `pending`（`skipped` 一起删）、**保留 `done`** |
| 10.34 | P4 抽屉按钮：`home.js` 留 `home.setCellFooter(fn)`，P4 不改 `home.js`（后由 10.51 微调） |
| 10.35 | **不做假时间注入**；`util.today()` / `util.now()` 唯一时间入口；验收 3、4 只能真实时间点做 |
| 10.36 | 提示条 P2 就写完整逻辑（只读 `tasks`），点整条跳任务占位页 |
| 10.37 | 真机不塞五色样本；但 P1 启动次数检查必须在 P2 删计数器之前做（**已做过，此坑已关闭**）；真机只验安全区 / 滚动 |
| 10.38 | 清空数据后 `onboarded` 保持 `true`，不再弹导入引导 |
| 10.39 | 任务字段：`title` 必填、`dueDate` 必填、`startAt` 可空 |
| 10.40 | 首页时间跳变：`visibilitychange` + 每 60 秒检查；日期变整页重渲染、跨节只移琥珀框；卸载清定时器 |
| 10.41 | 提示条三段优先级；`N` = 未完成且 `dueDate ≤ 今天`（含逾期）；取 `startAt` 最早的到点任务 |
| 10.42 | 清空数据**全清含 `tags`**（一次性破例） |
| 10.43 | 有内容的格子（含 `skipped` / `overdue`）都能点开只读抽屉，**只有空格没反应**；过期显示「已过期，不再计入」 |
| 10.44 | 发卡卡片 `M` = 本次要弹的卡数；进度分母 = 全部空格数 |
| 10.45 | 同格多条生效固定课 → 显示 `from` 最晚的那条（`null` 视作最早） |
| 10.46 | 截止只到日、不显示时刻（线框里的「15:00 截止」已删） |
| 10.47 | 底部抽屉 / 列表选择器归 `ui.js` 的 `ui.drawer()` / `ui.picker()`，P3/P4/P5 不许自绘 |
| 10.48 | 柱状图柱顶纯分钟数；轴标签最多 4 字、超出加「…」 |
| 10.49 | ICS 无 `UNTIL` → `to = null`（不限） |
| 10.50 | 发卡重入：第一张 `[上一张]` 置灰，不记忆位置 |

### 4.2 2026-12-17 · 首页公开刷新接口（§10.51，顾问裁决）

- `home.js` 增加公开 **`home.refresh()`**（无参数）：首页已挂载时按当前 `viewDate` 重读 `store.get()` 整页重绘（走内部 `render()`）；不改 `viewDate`、不重建 / 不叠加定时器；未挂载返回 `false`，已重绘返回 `true`。
- P4 调用顺序：`store.update()` 返回 `true` → 先 `close()` 关抽屉 → 再 `home.refresh()`；返回 `false` → 不关抽屉、不刷新。
- 禁止：调 `home.render(...)`（挂载入口，会多挂一个首页 + 定时器）、在 `record.js` 里操作首页 DOM、路由 hack、给 `home.js` 加 store 监听。
- 实现形态：模块级 `live` 句柄，`renderHome` 里 `live = { render, refreshCell }`，cleanup 里 `live = null`；文件末尾 `export function refresh()` 并挂进 `home` 对象。P2 会话已收尾，**已授权 P4 做这处纯追加**；已实现（`home.js` 现有 `home = { render, setCellFooter, refresh }`）。
- 另：`home.setCellFooter(fn)` 按 P2 扩展后的实际形态，`fn(cellInfo, close)` 可返回按钮数组，或 `{ body, actions }`（P4 的 `record.js` 用后者在抽屉里放可编辑正文）。

### 4.3 2026-12-17 · P5 开工前裁决（§10.52 a–i，顾问裁决）

| 条 | 结论 |
|---|---|
| a | 授权 P5 改 `main.js`：只加 `renderTask` / `renderSettings` 两处 import + `router.register('task'…)` / `('settings'…)` 两处注册（mount 之前） |
| b | 清空数据：`store.update` 成功 → 丢弃内存态 → toast「已清空」→ `router.navigate('home')`（router 重渲染首页，不调 `home.render`，不留在设置页） |
| c | 设置页常驻「导入课表（.ics）」+「导入」；点击时有 `window.dayupImport` 函数就调用（不接返回值），否则 toast「导入课表还没接上」；P5 不解析 ICS。**钩子约定**：`window.dayupImport` 由 P6 挂载，负责整个导入流程（选文件 → 解析 → 确认 → 写库 → toast） |
| d | 周课表节次**显示用首页同款小节号**：`util.sectionLabel(index)` → 按钮「1-2 节」…「13 节」；列表行「周三 · 3-4 节 · 高等数学 · 管理楼3210 · 至 1/3」；数据仍是 `periodId`；不显示「第 N 节」 |
| e | 周课表细节：行尾 `to` 有值「· 至 M/D」、`null` 省略；抽屉 `null` 显示「不限」、停课日空「无」；删除确认文案照建议、只删 timetable 不动 plans；手录冲突 = timetable 任意同 weekday+periodId 条目（不论是否生效）→ toast「这节已经有课了」；今天同格多条生效全列出；手录表单默认今天星期 + p1、7+7 个文字按钮常显；课程名必填、地点可空 |
| f | 任务页细节：截止文案（今天 / 同年 MM.DD / 跨年 YYYY.MM.DD）只给未完成逾期标红；并列保持 store 原顺序；title trim 必填 toast「任务名不能为空」；开始时间 `datetime-local` step 60 可空；截止 `date` 必填 toast「选一下截止日期」；顶栏「+ 新任务」、标题「新任务」/「编辑任务」、保存 primary 在上、删除在最底；保存成功关抽屉重渲染不额外 toast；空状态 title「还没有任务，加一个『交算法作业』」+ 主按钮「加一个」；删除确认 title「删除任务」/「删掉后就找不回来了，确定？」/ 删除 / 取消 |
| g | 任务页 / 设置页实时性：`visibilitychange` + 每 60 秒检查，**只在显示结果真的会变时才重绘**；切走清定时器；抽屉开着不关不重建 |
| h | 作息表校验：严格两位 `HH:mm`（00:00–23:59）、`start < end`、相邻允许相接（`prev.end <= cur.start`、`cur.end <= next.start`）；只改 start/end，不碰 `plans.minutes`；错误红字在抽屉内并保留输入（三句文案）；成功关抽屉重渲染、不额外 toast |
| i | **release 选 B**：主会话 / 用户本人在仓库外生成并备份 keystore、保管密码；授权 P5 改 `android/app/build.gradle`（只读环境变量，不写死密码，缺变量报错退出、不许出未签名包）、`package.json`（加 `android:release`）、`.gitignore`（忽略 `*.jks` / `*.keystore` / `keystore.properties`），由 P5 构建并汇报 APK 路径 / 大小 / SHA-256 / 签名校验。keystore 路径 `C:\Users\HP\dayup-signing\dayup-release.jks`，alias `dayup`，环境变量 `DAYUP_KEYSTORE_FILE`、`DAYUP_KEYSTORE_PASSWORD`、`DAYUP_KEY_ALIAS`、`DAYUP_KEY_PASSWORD`。首次保持 `versionCode 1` / `versionName "1.0"`。真机安装与验收项 6、7 由主会话复验 |

### 4.4 更早的默认值

见 `FEATURE_SPEC.md` §11（抽屉点遮罩 +「关闭」文字按钮双保险；`plan.tagId` 悬空显示「未分类」、柱状图跳过等）。

## 5. 上一任顾问做过的验收（证据）

- **P5 共享文件 diff**：`main.js` 只多 2 个 import + 2 个 register；`package.json` 只多 `android:release` 一行；`.gitignore` 只多 3 条忽略；`build.gradle` 只读 `System.getenv`，无硬编码密码。
- **静态检查**：`task.js` / `settings.js` 无 `new Date(` / `localStorage` / `innerHTML` / `fetch`；`task.css` / `settings.css` 无硬编码颜色 / `rgba` / 裸 px（注释除外）。
- **无头 Chrome（390×844，独立临时 profile，不碰用户浏览器数据）63/63 断言通过**，无控制台报错 / 未捕获异常 / 横向溢出；截图目检通过（任务页置顶琥珀条、逾期红、已完成灰底删除线；设置页作息 7 行、小节号周课表、加课抽屉 7+7 按钮；任务编辑与加课抽屉版面正常）。覆及：
  - 任务：空状态、新建 / 编辑 / 删除（取消保留抽屉与任务）、两种必填校验 toast、title trim、置顶组按 startAt 升序且 4px 琥珀条、其余按 dueDate 升序、逾期红、今天截止、勾选沉底灰底删除线、反勾恢复、行不显示开始时间、保存无多余 toast、`visibilitychange` tick 重算置顶序。
  - 设置：默认 7 节；作息格式 / 结束不晚于开始 / 与前后邻节重叠报错均在抽屉内红字、失败不写入；相邻相接 09:30 允许；成功后关抽屉不 toast；历史 `plan.minutes` 快照 95 不变；首页切回显示新钟点；导入无钩子 toast「导入课表还没接上」、有 `window.dayupImport` 被调用；加课行「周四 · 3-4 节 · 高等数学 · 二教301」、默认今天 + 1-2 节；冲突 toast 不写入保留抽屉；课程名空 toast；编辑抽屉只 2 个输入框、信息含「不限 至 不限」「无」；同格两条生效都列出；删除取消保留、确认只删该条、plans 不动；清空取消保留、确认后全清（含 tags）且 `onboarded` 仍 true、默认作息回 08:00–09:35…22:05–22:30、toast「已清空」、落首页 7 格。
- **release 保护实测**：当前环境无 `DAYUP_*` 变量，`npm run android:release` 13 秒后 `BUILD FAILED` 报 `Release signing is not configured; missing environment variables: ...`，exit 1，无 release 产物。
- **debug 回归实测**：`npm run cap:sync` 成功；`npm run android:debug` `BUILD SUCCESSFUL`（3 秒），产出上面的新 debug APK。

## 6. 未处理的问题（新顾问别忘）

### 6.1 🔴 P4 真实验收未做（`p4-done` 未打）
- 22:00 后点今天 p6 → `[完成]` → 抽屉关、格子变绿、记录页 **+95 分钟**；22:30 后点今天 p7 → **+25 分钟**；**次日**打开该格灰、不可再操作（跨天锁定，验收项 4）；当天内 done / skipped 互改。
- 验收项 5（记录页柱状图 周 / 月 / 年、无列表、柱不可点）P4 报浏览器已过，**顾问没有独立复测过 P4**。
- 全过后打 `p4-done`。P4 代码在 `5079e4a` 中已随 checkpoint 提交并推送。

### 6.2 🔴 P5 release APK 未生成（`p5-done` 未打）
- 现状：`C:\Users\HP\dayup-signing` 不存在；当前环境（系统用户变量）没有任何 `DAYUP_*` 变量；无 release APK。P5 只交付了配置。
- 参数见 §4.3 i：keystore `C:\Users\HP\dayup-signing\dayup-release.jks`、alias `dayup`、4 个环境变量。
- **注意**：`package.json` 的 `android:debug` / `android:release` 脚本都把 `GRADLE_USER_HOME` 覆盖为 `E:\dsh\dayup\.cache\gradle`，所以用户级 `C:\Users\HP\.gradle\gradle.properties` **不会**被 Gradle 自动读取；`build.gradle` 只读环境变量。用户级 `setx` 后**新开的进程 / 重启 DSH** 才能看到变量（当前会话进程拿不到）。
- 流程：用户用 `keytool` 在仓库外生成 keystore（例：`& "E:\android\jbr\bin\keytool.exe" -genkeypair -v -keystore C:\Users\HP\dayup-signing\dayup-release.jks -alias dayup -keyalg RSA -keysize 2048 -validity 10000`，自己设密码并**备份 keystore + 密码**）→ 设 4 个用户级环境变量 → 新终端 / 重启 DSH 后 `npm run android:release` → 校验 APK 路径 / 大小 / SHA-256 / 签名（`apksigner verify`）→ 真机安装验收项 6、7 → 全过后打 `p5-done`。
- **密码不要贴进聊天，顾问不代持密钥；keystore 绝不进仓库（已在 `.gitignore` 忽略 `*.jks` / `*.keystore` / `keystore.properties`）。**

### 6.3 🟡 P5 代码与本次文档改动都还没 commit
- 未提交清单见 §3。建议下一任顾问先帮用户做 checkpoint commit（**不打 tag**，`p4-done` / `p5-done` 都还没有到点）：
  `git add -A && git commit -m "checkpoint: P5 任务+设置（代码完成、浏览器验收 63/63；待 release APK 与真机验收）"`，然后用户自己 PowerShell `git push origin main`。
- `p2-done`→`00e3309`、`p3-done`→`9de0883`，**不要移动 / 删除 / 重建任何 tag**。

### 6.4 🟡 P5 真机验收项 6、7 未做
- 用新 debug APK（§3 路径 / 哈希）装机实测：任务新建 / 编辑 / 删除 / 勾选 / 置顶 / 逾期；设置改作息、周课表加改删、清空数据。
- 这个 APK 已含 P4 + P5 代码，**P4 的真实验收也可顺便在真机做**。浏览器与 APK 是两套 localStorage，数据不互通属正常。

### 6.5 🟡 P6 未开始，且还没有 `P6_HANDOFF.md` / `P6_PROMPT.md`
- 下一步顾问要按 `FEATURE_SPEC.md` §9 + §10.33 / 10.49 / 10.50 / 10.52c 拆 P6 交接件与提示词。
- **关键钩子**：
  - `settings.js` 点「导入」时：`typeof window.dayupImport === 'function'` 就调用，否则 toast「导入课表还没接上」（10.52c）。**P6 必须挂 `window.dayupImport`**，负责整个导入流程（选文件 → 解析 → 确认 → 写库 → toast）。
  - `main.js` 现有钩子：模块末尾若 `typeof window.dayupOnboarding === 'function'` 则调 `window.dayupOnboarding({ db: store.get() })`。**P6 要挂 `window.dayupOnboarding`**（`settings.onboarded === false && timetable 为空` 时弹居中导入弹窗；任一按钮后置 `onboarded=true`）。
  - 这两个钩子什么时候、由哪个文件定义（模块加载顺序：`window.dayupOnboarding` 在 main.js 同一轮同步检查，需在那之前挂上）——**P6 需要被授权在 `main.js` / `index.html` / 新建模块里怎么接，这是 P6 开工前的裁决点。**
- **待定设计点**：P6 导入写入 timetable 后，当前设置页的「今日课表」列表怎么刷新（`settings.js` 没有公开刷新接口；`router.navigate('settings')` 同 key 是 no-op）；冲突检测复用 `util.isFixedActive`（10.33：删冲突 pending、保留 done）；`EXDATE`、`from`/`to=null`、跨节补课展开、教师名不解析等按 §9.2–9.3。
- 已知限制：只认 NEUQ 教务导出格式（UID 星期 + 节次、DTSTART、EXDATE、SUMMARY、LOCATION）；真机 `<input type="file">` 未验（风险 12.4）；验收项 9 需导入真实 `.ics` 验。

### 6.6 🟢 小 nit（不阻塞，可让 P5 顺手修或明确接受）
1. 任务页空状态只有标题 +「加一个」按钮，**少了第二行说明**（`DESIGN.md` §5 / `FEATURE_SPEC.md` §2.2 要求「两行字（标题 + 说明）+ 主按钮」）。
2. 周课表编辑抽屉「生效」在手录课（`from/to` 均 null）显示「不限 至 不限」，字面合规但读着别扭；可整行「不限」。
3. P5 的实时 tick 只在「合成 `visibilitychange` + 改库」下验证过；60 秒 `setInterval` 真实等待与真实跨午夜未实测（代码已审：`checkTick` 比较签名、视图卸载清定时器）。

### 6.7 文档陈旧处
- `P5_HANDOFF.md` 的 §1 git 状态与口径是 20:05 开工前快照；当前状态以 `HANDOFF.md` / 本文件为准。
- `P4_HANDOFF.md` 是开工前写的交接件；当前状态以 `HANDOFF.md` §4 为准。

## 7. 建议的下一步顺序

1. 新顾问先和用户确认：**先做 P5 收尾**——checkpoint commit（含本次文档；不打 tag）→ 用户生成 keystore / 备份 / 设环境变量 → `npm run android:release` → 校验签名 → 新 debug APK 真机验收 6、7 → 全过打 `p5-done`。
2. **P4 真实验收**：今晚 22:00 后 p6、22:30 后 p7，明早看跨天锁定 → 打 `p4-done`。
3. **P6**：顾问写 `P6_HANDOFF.md` + `P6_PROMPT.md`（含钩子挂载点、导入后刷新、验收 9 的办法）→ 开 P6 会话。
4. 每个包结束：提交 + 打 tag + 让用户自己 `git push origin main`。

## 8. 坑速查

| 坑 | 说明 |
|---|---|
| ES Module 不能 `file://` | 必须静态服务器：仓库根 `python -m http.server 8080` → `http://localhost:8080/web/` |
| 两套 localStorage | 浏览器 `http://localhost:8080` 与 APK `https://localhost` 不互通，正常 |
| 不做假时间注入（10.35） | 验收 3、4 只能真实时间；P4 的「未到时间」可白天点靠后节自测 |
| 沙箱里 `git push` 失败 | `schannel ... SEC_E_NO_CREDENTIALS`；提交在沙箱可做，push 让用户在**自己开的 PowerShell** 跑 `git push origin main` |
| 沙箱里起不了 Chrome | `mojo ... 拒绝访问 (0x5)`；验收脚本需用完整权限（上一任经用户同意用 `danger-full-access` 跑 `node %TEMP%\dayup_p5_test.mjs`）；普通静态检查不需要 |
| nvm-windows 已装 | 当前 Node v24.22.3（nvm 管理）；`@capacitor/cli` 9.1.1 engines `node >= 24`，别切低于 24 |
| Gradle 环境 | `JAVA_HOME=E:\android\jbr`（JDK 25）、`GRADLE_USER_HOME=E:\dsh\dayup\.cache\gradle`（脚本里写死，所以用户级 gradle.properties 不生效） |
| 标签不能删 | 只能改名；只有「清空数据」全清（连标签） |
| bootCount 坑已关闭 | P1 的启动次数检查已在 P2 前做完；`dayup.p1.bootCount` 已不存在，不必再提 |
| P1/P2/P3 旧包 | 旧 debug APK 是 P3 时的包；现在已由顾问重建成含 P4+P5 代码的新包（§3） |

## 9. 新顾问会话提示词（直接复制）

```
你是 dayup 项目的技术顾问会话（接替上一任，上一任的上下文已压缩进 ADVISOR_HANDOFF.md）。
只答疑、选型、拆任务、评审、改交接文档；不写业务代码、不改工程文件、不跑命令（改文档除外）。
用户明确要求时可以帮他跑（例如 git 提交、验收脚本），但 git push 只能在用户自己的 PowerShell 里跑。
工作区：E:\dsh\dayup

开工前按顺序读：
1. ADVISOR_HANDOFF.md —— 必读全读，尤其 §6「未处理的问题」和 §7 下一步顺序
2. HANDOFF.md —— 项目当前状态页
3. 按需查：FEATURE_SPEC.md §10（裁决全文）、V1_SPEC.md、DESIGN.md、PROJECT_CONVENTIONS.md、P5_HANDOFF.md、P4_HANDOFF.md

读完先回：三句话复述项目现状 + 你理解的「未处理问题清单与先后顺序」，然后等用户提问。

当前最高优先级提醒：
- P4 真实验收未做（22:00 后 p6 +95、22:30 后 p7 +25、次日跨天锁定），未打 p4-done
- P5 代码已完成、顾问浏览器验收 63/63，但未 commit、未打 p5-done；release APK 未生成（keystore 与 DAYUP_* 环境变量未配置），真机验收项 6/7 待做；有两个小 nit
- P6 未开始，P6_HANDOFF.md / P6_PROMPT.md 还没写（下一步顾问要拆）

回答风格：中文、先结论后理由、给 2–3 个选项 + 推荐 + 代价、表格对比、按大一非科班水平讲、主动指出会炸的设计。
```

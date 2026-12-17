# dayup · 迁移档案（新对话先读我）

> 用途：换会话时把上下文压缩成这一页。**新对话第一条消息就该读它**，再按第 5 节的顺序读其它文档。
> 最后更新：2026-12-17（P6 收尾）｜ 工作区：`E:\dsh\dayup` ｜ 仓库：`https://github.com/zrehyc/zreyhc-dayup.git`
> 本文件只放「现在是什么状态、下一步做什么」，不重复细节；执行细节在 `P6_HANDOFF.md` 和 `FEATURE_SPEC.md`。

---

## 1. 一句话

个人自用的**安卓学习日程 App**：Capacitor 壳 + 内嵌 WebView，原生 HTML/CSS/JS（ES Module），零框架零构建，纯本地 localStorage，暖米白像素风，不上架、不联网。

## 2. 已定方案（不要再论证）

| 项 | 结论 |
|---|---|
| 形态 | 真 APK；appId `com.dayup.app`；minSdk 26；锁竖屏；数据 key `dayup.db.v1` |
| 页面 | 首页大课表 / 任务 / 日程安排 / 记录 / 设置（纯文字底部导航） |
| 记账 | **确认制**：该节时间过完后手动点「完成」才按快照分钟计入；当天内有效，跨天锁定、未确认的作废，只有当天能改回 |
| 首页 | 一天按作息切 **7 大节**；固定课蓝、已排红、完成绿、未完成／过期灰、空格白 |
| 任务 | 只装严格任务；点行进抽屉改、抽屉里删；勾选可反勾；逾期截止日标红 |
| 日程 | 默认明天，逐张弹卡（第 N/M 张，`[上一张][跳过][填上]`）；标签池只增改不删 |
| 记录 | 只有一张手写 SVG 柱状图（按标签，本周／本月／今年），无列表、柱不可点 |
| 导入 | `.ics` 文件导入进 V1；首启动弹窗 + 设置页入口；清空重导；**重导前检测冲突：删冲突的 `pending` / `skipped`，保留 `done`**；规则见 `FEATURE_SPEC.md` §9 / §10.53 |
| 时间 | 「今天」只走 `util.today()`、「现在」只走 `util.now()`，全项目唯一；不做假时间注入 |
| 清空数据 | **全清（连标签池）**，`onboarded` 保持 `true`，清空后不再弹导入引导 |
| 组件归属 | 通用抽屉／选择器归 `ui.js`；确认弹窗用 `ui.confirm`；P6 只经授权接口刷新视图，不自绘弹窗、不改状态机 |

**作息（7 大节，13 小节）**：p1 08:00–09:35｜p2 10:05–11:40｜p3 14:00–15:35｜p4 16:05–17:40｜p5 18:40–20:15｜p6 20:25–22:00｜p7 22:05–22:30。前六节各 95 分钟、p7 25 分钟；计入时长一律按 `end - start` 现算。

**数据契约**（`V1_SPEC.md` §5）：`version / settings{theme,onboarded,periods} / timetable[{id,weekday,periodId,name,room,from,to,except}] / tags / tasks / plans`。**没有学期表、周次字段**；P6 的「学期」只通过固定课的 `from / to / except` 体现。

## 3. 工作包状态

| 包 | 内容 | 状态 |
|---|---|---|
| P1 | 壳 + 环境（`p1-done`） | ✅ 已交付并真机验收 |
| P2 | 设计体系 + 地基 + 首页（`p2-done`） | ✅ 已交付并真机验收 |
| P3 | 日程安排（`p3-done`） | ✅ 已通过 |
| P4 | 确认 + 记录 | ✅ **验收通过（用户确认）**，收尾标签 `p4-done` |
| P5 | 任务 + 设置 + release APK | ✅ **验收通过（用户确认）**，收尾标签 `p5-done` |
| P6 | ICS 导入（`p6-done`） | ✅ **已交付，用户确认完成且真机验收成功（验收项 9）**；收尾记录见 `P6_HANDOFF.md` §8 |

- **V1 的 P1–P6 全部交付并验收通过**。P4、P5、P6 的验收结论由用户确认；文档只记结论，不编造未提供的设备日志、截图或逐步测试结果。
- **最终留档 APK 是 debug 包**：`android/app/build/outputs/apk/debug/app-debug.apk`，4,606,839 字节，构建时间 2026-12-17 22:27:58，SHA-256 `64F96D2EEA6E28CCCF347318250447E1FCEE738BFEA9BFC2397A6C6612739305`。收尾时只读检查确认包内含 P6 的 `core/ics.js`、新版 `main.js` 与 `settings.js`。
- 收尾时 APK 输出目录**只看到 debug，没有 release 产物**；最终留档因此是已验收的 debug 包。以后要正式 release，需从同一代码重新构建、验签并记录新哈希；两者签名不同，切换安装通常要卸载并清空 App 本地数据。细节见 `P6_HANDOFF.md` §8。
- 标签 `p1-done`～`p6-done` 不要移动 / 删除 / 重建。`p6-done` 打在 P6 收尾提交；提交和标签由用户自己 push。

## 4. 现在要做什么

**V1 功能与验收全部完成，没有待开发的工作包。** 剩余只是交付动作：

1. **用户自己 push P6 收尾提交和标签**：

   ```powershell
   cd E:\dsh\dayup
   git push origin main p6-done
   ```

2. **确认远端**：GitHub 能看到 `p6-done` 指向 P6 收尾提交；本地有干净的 `main`。
3. **选择最终安装包**：当前留档的是含 P6 的 `app-debug.apk`（哈希见 §3 / `P6_HANDOFF.md` §8）；P6 真机验收按用户确认成功。个人自用可以就用它；若以后要 release，另开任务做签名构建与验签，别在未备份记录时直接卸载换包。V1 不再加功能。

## 5. 文档地图（按这个顺序读）

| 文件 | 作用 |
|---|---|
| `PROJECT_BRIEF.md` | 项目档案、进度、风险 |
| `V1_SPEC.md` | 需求来源：页面、状态色、数据契约、验收 9 项 |
| `DESIGN.md` | 设计规范：令牌、组件、线框、平台适配 |
| `PROJECT_CONVENTIONS.md` | 工程约定：目录、所有权、工作包、并行纪律 |
| `FEATURE_SPEC.md` | 功能细则；**§10 裁决全文（最新是 §10.53 P6 开工裁决）** |
| `P6_HANDOFF.md` | P6 交接与交付记录：§0–§7 为开工前口径，§8 为最终改动、APK 指纹、验收结论与 release 说明 |
| `P6_PROMPT.md` | 归档：P6 执行会话用过的提示词，不再用来开新 P6 会话 |
| `ADVISOR_HANDOFF.md` | 顾问交接：角色、当前状态、坑 |
| `P1_HANDOFF.md` … `P5_HANDOFF.md` | 已完成工作包的历史交接／交付记录；`P4_HANDOFF`、`P5_HANDOFF` 是开工前写的，过时处看本文件和 ADVISOR_HANDOFF |

## 6. 会重复踩的坑

| 坑 | 说明 |
|---|---|
| ES Module 双击打不开 | 必须静态服务器：仓库根 `python -m http.server 8080` → `http://localhost:8080/web/` |
| 浏览器和 APK 数据不互通 | `http://localhost:8080` 与 `https://localhost` 是两套 localStorage，正常 |
| 改 Web 没进 APK | 必须在仓库根 `npm run cap:sync` 后再 `npm run android:debug` / `android:release`，并核对新 APK 哈希 |
| P6 启动引导不弹 | `main.js` 末尾同步检查 `window.dayupOnboarding`，所以必须先调 `installIcsImport()` 挂函数；钩子里的异步错误要自己接住 |
| P6 导入后设置页不更新 | 同路由 `router.navigate('settings')` 是 no-op；用授权新增的 `refreshSettings()` 与 `home.refresh()`，不重挂页面、不直接调内部 `paintCourses` |
| P6 重导清掉历史 | 只删未来（含今天）冲突的 `pending` / `skipped`，`done` 一律保留；过去的 plan 不参与；不要全量过滤 `plans` |
| P6 信任了导出器时间 | 节次只取 UID，不信任 ICS 钟点；95 分钟是跨节换算常量，不从可改的作息表读 |
| 标签不能删 | 只能改名；只有「清空数据」全清（连标签） |
| `git push` 在沙箱不可用 | 只能用户在「自己的 PowerShell」执行 `git push origin main` |

## 7. 新会话怎么用

- **顾问会话**：读 `ADVISOR_HANDOFF.md` → 本文件；按需查 `P6_HANDOFF.md` / `FEATURE_SPEC.md`。只答疑、选型、拆任务、评审、改交接文档；不写业务代码、不改工程文件、不跑命令（用户明确授权提交／验收脚本除外；push 永远用户自己跑）。
- **后续维护会话**：不再有「下一包」；先读本文件与 `P6_HANDOFF.md` §8。只处理真实使用反馈或明确的发布任务，不重新实现已验收的 P6。
- **回答风格**：中文、先结论后理由、给 2–3 个选项 + 推荐 + 代价、表格对比、按大一非科班水平讲、主动指出会炸的设计。

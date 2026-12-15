# dayup · P2 进度档案（换会话接手先读我）

> 用途：P2 执行会话太长时换会话，用这一页压缩上下文。**新会话读这一份就够开工**，不用重读 8 份文档。
> 最后更新：2026-12-11 ｜ 工作区：`E:\dsh\dayup` ｜ 上一个 P2 会话写到 `util.js` 为止。
> 本文件只写「已经做成什么样 + 剩下做什么 + 怎么不被坑」，需求仍在 `FEATURE_SPEC.md`。

---

## 1. 一句话现状

P2 要交付的 **8 个文件里完成了 2 个**（`tokens.css`、`util.js`），首页一行都还没写；
`web/index.html` **还是 P1 的占位页**（`dayup.p1.bootCount` 计数器还在）——所以「启动次数 1→2」这个持久化检查**现在还能做**，这是开工第一件事。

## 2. 已完成：不要重写，直接调用

| 文件 | 行数 | 状态 |
|---|---|---|
| `web/styles/tokens.css` | 56 | ✅ 完整，覆盖 `DESIGN.md` §2–§4 全部令牌 |
| `web/js/core/util.js` | 154 | ✅ 完整，含日期/时间/状态机/固定课生效判定 |
| `web/index.html` | 19 | ⚠️ **P1 占位页，必须整份重写**（保留不了什么） |

### 2.1 `tokens.css` 已有的令牌（写样式直接用，**不许自己写十六进制**）

| 类别 | 令牌 |
|---|---|
| 底 / 下沉 | `--bg #F4F1E8`、`--bg-sunken #EAE4D3` |
| 文字 | `--ink #23201B`、`--ink-2 #5A5346`、`--ink-3 #8C8574` |
| 线 | `--line #C9C2AE`、`--line-strong #23201B` |
| 强调 | `--accent #B07D2A`、`--accent-bg`（accent 10%，提示条底） |
| 状态 | `--blue-ink/--blue-bg`、`--red-ink/--red-bg`、`--green-ink/--green-bg`、`--gray-ink/--gray-bg` |
| 遮罩 | `--mask` |
| 字号 | `--fs-title/--lh-title` 20/26、`--fs-h2` 17/22、`--fs-body` 15/21、`--fs-sm` 13/18、`--fs-xs` 11/15 |
| 间距 | `--sp-1` 4 … `--sp-6` 32 |
| 结构 | `--radius: 0`、`--border-w: 2px`、`--shadow`、`--press-x/--press-y`、`--dur-press`、`--ease-press` |
| 尺寸 | `--h-topbar` 48、`--h-tip` 36、`--h-nav` 56、`--h-tap` 44、`--cell-min` 64、`--list-row` 48 |
| 字体 | `--font` |

### 2.2 `util.js` 导出的函数（**既定接口，签名不许改**）

| 函数 | 作用 |
|---|---|
| `uid(prefix)` | 生成 `pl_kx3f9a` 这类 id |
| `today()` | 全项目唯一「今天」，`YYYY-MM-DD` |
| `now()` | 全项目唯一「现在」，返回 `{date, time:'HH:mm', min}` |
| `weekdayOf(date)` | 1=周一 … 7=周日 |
| `addDays(date, n)` | 日期加减 |
| `dateLabel(date)` | 顶栏用 `12.07 周日` |
| `hhmmToMin(hhmm)` / `minToHHMM(min)` | 钟点 ↔ 分钟数 |
| `periodMinutes(period)` | 大节时长 = `end - start` |
| `periodRange(period)` | `18:40–20:15` |
| `sectionLabel(index)` | 左列小节号：`p1→'1-2'` … `p7→'13'`（按 periods 下标推） |
| `cmpDate(a, b)` | 日期比较 |
| `isFixedActive(entry, date)` / `activeFixed(db, date, periodId)` | 固定课是否生效 / 取该格生效的那条（多条取 `from` 最晚） |
| `planOf(db, date, periodId)` | 该格 plan |
| `tagOf(db, tagId)` | 按 id 找标签，悬空返回 `null`（调用方显示「未分类」） |
| **`periodState(period, date, db)`** | **状态机唯一实现**，返回 `fixed/done/skipped/pending/overdue/empty` |
| `pendingDue(period, date)` | 今天该格是否已过结束时间（决定「待确认」角标） |
| `currentPeriod(periods)` | 当前正在上的大节（只在今天有效） |

> **红线**：`home.js` 里不许再写一份状态判定、不许自己 `new Date()`。全部走上面的函数。

### 2.3 唯一还缺的小工具

首页提示条要判断「`startAt` 已到」，`util.js` 里还没有。**只许补这一个**，别扩散：

```js
// util.js 追加：任务的开始时间是否已到（P5 任务页要复用同一判定）
export function startAtPassed(task) {
  if (!task || !task.startAt) return false;
  const n = now();
  return task.startAt <= `${n.date}T${n.time}`;   // 同为 YYYY-MM-DDTHH:mm，可字典序比较
}
```

## 3. 还没做（按这个顺序，一次一个文件）

| # | 文件 | 内容要点 | 验收信号 |
|---|---|---|---|
| 1 | `web/index.html` | 删掉整个 bootCount 脚本；`<div id="app">`；引 `styles/tokens.css` + `styles/main.css`；`<script type="module" src="./js/main.js">`；viewport 带 `viewport-fit=cover` | 打开不再显示启动次数 |
| 2 | `web/styles/main.css` | 重置、顶栏、底部导航（5 tab）、按钮、弹窗、底部抽屉、toast、空状态、按下反馈、安全区 `env(safe-area-inset-*)` | 有骨架样式，控制台无 404 |
| 3 | `web/js/core/store.js` | 只暴露 `get()` / `update(fn)`；首次写默认 7 大节 + `onboarded:false`；`JSON.parse` 失败或缺字段按默认补齐；清空重置 | 刷新后数据结构正确、无第二个 localStorage key |
| 4 | `web/js/core/router.js` | `register(key, render, {nav})` / `navigate(key)` / `current()` / `mount('#app')`；底部 5 tab 由注册表生成；未注册视图显示统一占位（一行标题 + 一行「这个页面还没做」） | 5 个 tab 能切，四个未做的显示占位 |
| 5 | `web/js/core/ui.js` | `toast` / `confirm` / `emptyState` / **`drawer`** / **`picker`**（签名见 `FEATURE_SPEC.md` 2.3） | 控制台能手动调出抽屉和 toast |
| 6 | `web/js/main.js` | `store.init()` → 注册 `home` → `router.mount('#app')`；P6 的首启动导入引导只留钩子位置，不实现 | 页面能起来、进首页 |
| 7 | `web/js/views/home.js` | 7 格课表、五色、`[今天]◀▶` 切日、提示条三段优先级、当前节琥珀框、时间跳变刷新、点格子只读抽屉、暴露 `home.setCellFooter(fn)` | 完成 `P2_HANDOFF.md` §6.3 的浏览器自测 |
| 8 | `web/styles/home.css` | `flex:1` + 单格 `min-height: var(--cell-min)`，超出自然滚动 | 7 格一屏 / 滚动都正常 |

## 4. 开工第一件事（不能跳过，也不能提前做第 3 节第 1 行）

装 `android/app/build/outputs/apk/debug/app-debug.apk` → 打开看「启动次数：1」→ 强行停止 → 再打开看「2」。

- 是 **2** → 通过，可以重写 `index.html`；
- 是 **1** → **停下**，报主会话。要改 `store.js` 的存储实现（甚至引插件），那是要裁决的边界外动作；
- **顺序不能反**：`index.html` 一重写，计数器就没了，这个检查永久消失。

## 5. 既定契约（照这个写，不要发明新名字）

| 契约 | 签名 | 出处 |
|---|---|---|
| 数据读 | `store.get()` → 深拷贝的 db 对象 | `FEATURE_SPEC.md` 3.3 |
| 数据写 | `store.update(fn)`，`fn(draft)` 在副本上改，整体写回 | 同上 |
| 路由 | `router.register(key, render, {nav:'首页'})`、`router.navigate(key)`、`router.current()`、`router.mount('#app')` | `FEATURE_SPEC.md` 1.3 |
| UI | `ui.toast(msg)`、`ui.confirm({title,message,okText,cancelText})→Promise<boolean>`、`ui.emptyState({title,desc,actionText,onAction})` | `FEATURE_SPEC.md` 2.3 |
| UI 抽屉 | `ui.drawer({title, body, actions})` → `{close}` | 同上 |
| UI 选择器 | `ui.picker({title, items})` → `Promise<item\|null>` | 同上 |
| 首页扩展点 | `home.setCellFooter(fn)`，`fn(cellInfo, close)` 返回按钮数组或 `null` | `FEATURE_SPEC.md` 4.5 |

数据结构以 `V1_SPEC.md` §5 为准，注意三个新字段：`settings.onboarded`、`timetable[i].from/to/except`。

## 6. P2 必须遵守的 8 条裁决（其余见 `FEATURE_SPEC.md` 10.33–10.50）

| 条 | 结论 |
|---|---|
| 10.34 | 首页抽屉留 `home.setCellFooter(fn)`，**P4 不来改 `home.js`** |
| 10.36 | 提示条 P2 就写完整逻辑（只读 `tasks`），点整条跳任务占位页 |
| 10.39 | 任务 `title`+`dueDate` 必填、`startAt` 可空；截止不显示时刻 |
| 10.40 | 首页必须处理时间跳变：`visibilitychange` + 每 60 秒检查；日期变整页重渲染，跨节只移琥珀框；**卸载清定时器** |
| 10.41 | 提示条三段优先级；`N` = 未完成且 `dueDate ≤ 今天`（含逾期）；取 `startAt` 最早的到点任务 |
| 10.43 | 有内容的格子都能点开只读抽屉，**只有空格（`empty`）点了没反应**；过期显示「已过期，不再计入」 |
| 10.45 | 同格多条生效固定课 → 显示 `from` 最晚（`activeFixed` 已实现） |
| 10.47 | 抽屉 / 选择器归 `ui.js`，P3/P4/P5 不许自绘 |

## 7. 自测（做完第 7 个文件才有意义）

1. **浏览器**：`python -m http.server 8080` → `http://localhost:8080/web/`，然后粘 `P2_HANDOFF.md` §6.3 的脚本（已含 `tasks` 和 `skipped` 样本），应看到 p1 蓝、p2 绿、p3 蓝、p4 灰、p5 红、p6/p7 白 + 顶部提示条一行。
2. **真机**：只验两件事——不白屏、安全区不压字（**不用塞样本，颜色在浏览器验就行**）。
3. 验收项 8 的真机部分由 §4 的启动次数检查覆盖。

## 8. 会重复踩的 6 个坑

| 坑 | 说明 |
|---|---|
| 双击 `index.html` | ES Module 被 CORS 拦，直接白屏。必须起静态服务器 |
| 两套 localStorage | 浏览器 `http://localhost:8080` 和 APK `https://localhost` 数据不互通，**正常** |
| 自己算「今天」/「现在」 | 只能用 `util.today()` / `util.now()` |
| 自己写状态判定 | 只能用 `util.periodState()`，否则 P4/P6 各写一份迟早对不上 |
| 硬编码颜色 | 连 `#fff`、`rgba()` 都算违规，只在 `tokens.css` 里出现一次 |
| 定时器不清理 | 切 tab 会叠定时器，表现为越用越卡 |

## 9. 交付时要交什么

1. **接口清单**（P3–P6 并行的唯一前提）：`store.get/update`、`router.register/navigate/current/mount`、`ui.toast/confirm/emptyState/drawer/picker`、`home.setCellFooter`、`util.today/now`；
2. 改动文件完整路径；
3. 逐条自检：验收项 1、1b（时间跳变）、8；
4. **一句「我自己拿不准的地方」**——这比「都做完了」有用。

## 10. 下一步

第 4 节启动次数检查 → 第 3 节从 `index.html` 开始，一次一个文件，每完成一个就在回复里报一句「已完成 X」。

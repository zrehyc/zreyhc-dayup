# dayup · P4 交接说明（确认 + 记录）

> 工作包：P4 确认与记录（V1_SPEC 验收项 3、4、5）
> 上游：P1 / P2 已交付并真机验收；P3 日程安排代码提交 `9de0883`、标签 `p3-done`，已推送；P3 浏览器验收与真机持久化复验（2026-12-17 用户确认）均已通过。
> 依据：`FEATURE_SPEC.md` §5.2、§7、§10.9–10.20、§10.34–10.50、§11；`V1_SPEC.md` §2.4、§3、§4、§5、§8；`DESIGN.md` §2–§6.4；`PROJECT_CONVENTIONS.md`；`PROJECT_BRIEF.md`。
> 优先级仍为：`FEATURE_SPEC.md` §10、§11 > `FEATURE_SPEC.md` 其它章节 > `V1_SPEC.md` > `DESIGN.md` > `PROJECT_CONVENTIONS.md`。本文件只记录当前仓库事实、接口、缺口与开工前确认项，不新增需求。
> 状态：🟡 **代码已完成、浏览器验收通过；待真实验收**（22:00 后 p6、22:30 后 p7、次日跨天锁定）。代码在工作区、未 commit、未打 `p4-done`。本文件是开工前写的交接说明（§5 的缺口已裁决并实现，见 `FEATURE_SPEC.md` §10.51 / §4.5），当前状态以 `HANDOFF.md` §4 为准。

---

## 0. 开工前按顺序读

`P4_HANDOFF.md`（本文件）→ `FEATURE_SPEC.md`（重点 §2.3、§3.5、§4.3–4.5、§5.2、§7、§10.9–10.20、§10.34–10.50、§11）→ `V1_SPEC.md`（§2.4、§3、§4、§5、§8 验收项 3–5）→ `DESIGN.md`（§2–§6.4）→ `PROJECT_CONVENTIONS.md` → `PROJECT_BRIEF.md`。需要核对实际代码时直接读 `web/js/core/`、`web/js/views/home.js`、`P2_HANDOFF.md`、`P3_HANDOFF.md` §4 / §10。

**读完先别动手。** 先向主会话回：

1. 用三句话复述 P4 要做什么；
2. 你理解的边界（可改文件、共享层例外、不能碰什么）；
3. 你的执行步骤和自测计划；
4. 对 §5 的接口缺口与待确认项逐条给出判断和建议，等主会话确认后再写代码。

---

## 1. 当前仓库事实（2026-12-17 核对）

- 仓库：`E:\dsh\dayup`，Windows / PowerShell。
- P3 代码提交：`9de0883 feat(p3): 日程安排页（标签池 + 发卡填明天）`；`main`、`p3-done` 已推送到 `origin`，之后可能还有 P3 文档提交。
- `p2-done` 仍指向 `00e3309`，不要动它；`p3-done` 也不要移动、删除或重建。
- `web/js/main.js` 当前注册：
  - `home` → `renderHome`（已有）
  - `schedule` → `renderSchedule`（P3 已加）
  - `task / record / settings` 仍是 router 统一占位页。
- `web/js/views/record.js`、`web/styles/record.css` **尚未创建**。
- P3 新 debug APK 已重建：`android/app/build/outputs/apk/debug/app-debug.apk`（2026-12-17 01:38:05，SHA-256 `2813683C5B1B0DFE79B7B9F52D6C504170A370B4F62379EAB3173E0B994FDC5F`），包内已含 `schedule.js` / `schedule.css`；真机持久化待复验。
- 默认作息仍为 7 大节 `p1–p7`，数据契约见 `V1_SPEC.md` §5；`store.init()` 只在 `main.js` 启动时调用。
- 浏览器预览必须起静态服务器：仓库根 `python -m http.server 8080` → `http://localhost:8080/web/`；不能双击 `index.html`。浏览器与 APK 的 localStorage 不互通，属正常。

---

## 2. 文件边界（其中共享层例外待主会话确认）

**建议只新建 / 修改：**

| 文件 | 动作 |
|---|---|
| `web/js/views/record.js` | 新建：记录页视图 + 首页确认扩展逻辑（`home.setCellFooter(fn)`） |
| `web/styles/record.css` | 新建：记录页 / 确认所需专属样式，由 `record.js` 自插 `<link>` |
| `web/js/main.js` | **待确认**：是否按 P3 同样只允许两处注册：`import { renderRecord } from './views/record.js';` 与 `router.register('record', renderRecord, { nav: '记录' });` |

> `PROJECT_CONVENTIONS.md` §3 的 P4 文件表只写了 `record.js` / `record.css`，没有像 P3 交接件那样明确授权改 `main.js`。P4 需要把 `record` 注册成真页面，否则记录 tab 仍是占位页——这一例外先请主会话确认。若主会话选择由主会话自己改 `main.js`，P4 不要自行越界。

**不要动：**

- `web/js/views/home.js`、`web/styles/home.css`：`FEATURE_SPEC.md` §10.34 明确 P4 不改 `home.js`，要通过 `home.setCellFooter(fn)` 挂确认按钮；
- `web/js/core/*`、`web/index.html`、`web/styles/tokens.css`、`web/styles/main.css`；
- `web/js/views/schedule.js`、`web/styles/schedule.css` 以及 `task / settings` 视图；
- `android/`、`package.json`、`package-lock.json`、`capacitor.config.json`、`server/`、`.inspect/`；
- 任何 `.md`（本交接件只读；发现写错请报告，不要直接改）；
- 不加依赖、不加构建步骤、不写测试脚手架文件；不自绘抽屉 / 弹窗 / 选择器。

**自插样式照抄现有做法：**

```js
const CSS_ID = 'record-css';
function ensureStyle() {
  if (document.getElementById(CSS_ID)) return;
  const link = document.createElement('link');
  link.id = CSS_ID;
  link.rel = 'stylesheet';
  link.href = './styles/record.css';
  document.head.appendChild(link);
}
```

**如果 §5 的问题必须改 `home.js` 或其它共享文件才能完成需求：立即停下说明，不要擅自改，等主会话裁决。**

---

## 3. 需求口径速查（详见原始文档）

### 3.1 首页格子确认（P4 挂在 `home.setCellFooter(fn)`）

`FEATURE_SPEC.md` §5.2 的状态 → 内容 / 按钮映射：

| 场景 | 抽屉内容 | 底部按钮 |
|---|---|---|
| 今天、`pending`、`now < period.end`（未到时间） | 标签、备注可改（**与 10.11 有口径差异，见 §5**）；无完成按钮；底部一行「这节 HH:mm 后才结束」 | 无完成按钮 |
| 今天、`pending`、`now >= period.end`（到时间、未确认） | 标签可改；备注只读 | `[未完成] [完成]` |
| 今天、`done` | 显示「已完成 N 分钟」（用 `plan.minutes` 快照） | `[改回未完成]` |
| 今天、`skipped` | 显示「未完成」 | `[改回完成]` |
| 未来已排（`date > 今天`，`pending`） | 标签、备注可改；可 `[清掉这节]` | 无完成按钮；`[清掉这节]` |
| 过去 `pending`（`overdue`） | 只读；显示「已过期，不再计入」 | 无 |

行为重点：

- 点 `[完成]`：`store.update()` 把该 plan 置为 `status: 'done'`，并把当前该节时长快照写入 `minutes`（用 `util.periodMinutes(period)` 现算，不写死 95 / 25）；关闭抽屉，首页格子变绿；**不弹 toast**（10.14）。
- 点 `[未完成]`：置为 `status: 'skipped'`；关闭抽屉，首页格子变灰；**不弹 toast**（10.14）。`minutes` 是否清零见 §5。
- 当天内 `done` / `skipped` 可互改回（V1_SPEC §4、FEATURE_SPEC §5.2）。
- 点 `[清掉这节]`：只对未来的已排格子；直接删除该条 plan、关闭抽屉、格子回白，并 toast「已清掉这节」（10.15、10.16）；不再套第二层确认（10.10）。
- 只能对今天且已到 `period.end` 的 `pending` 点完成；不得改历史，也不得给固定课格子补 plan。
- 标签选择仍只走 `ui.picker`；不得自绘抽屉 / 选择器；修改计划仍只能走 `store.update(fn)`，失败 `false` 时不假成功、不关闭或回滚 UI。
- 所有状态判断与时间只走 `util`（`periodState`、`planOf`、`tagOf`、`periodMinutes`、`now`、`today` 等），`record.js` 不写 `new Date()`，不写第二份固定课 / 状态判定逻辑。

### 3.2 记录页（V1_SPEC 验收项 5）

- 顶部三按钮「本周 / 本月 / 今年」，当前选中 = 反色块。
- **唯一内容是一张手写 SVG 柱状图**，不引任何图表库；没有列表、流水、明细，不能编辑 / 删除。
- 每柱 = 一个标签；柱高 = 该时间范围内该标签所有 `status === 'done'` 的 plan 的 `minutes` 之和。
- 只画范围内有完成记录的标签；按 `minutes` 降序。
- 范围：
  - 本周 = 本周一起（周一为起点）；
  - 本月 = 自然月；
  - 今年 = 自然年。
- 画法：
  - 柱宽 24、间隔 12；
  - 柱身 `--ink`；网格线 1px `--line`；
  - 轴标签 `--fs-xs`（11px）——这是唯一允许 11px 的例外之一（10.1）；
  - 柱顶数值纯分钟数（如 `190`，不带单位、不换算小时），`--fs-sm`；
  - 数字 / 时间开启 `tabular-nums`；柱子多时横向滚动。
- 标签口径（10.48）：轴标签最多 4 个汉字，超出截断加「…」，不做 tooltip、不可点；完整标签名不显示在图上。
- 柱子不响应点击，没有详情弹层。
- 空状态用 `ui.emptyState`：如「这周还没有完成的格子，去排明天的课」+ 主按钮跳 `router.navigate('schedule')`（11.6）；本月 / 今年文案见 §5。
- `plan.tagId` 悬空（找不到 tag）的记录：按 `FEATURE_SPEC.md` §3.6，柱状图跳过该条，不报错不白屏；改名后的标签自动按 `tagId` 显示新名字。
- 样式只用 `tokens.css` 变量：无硬编码颜色、圆角、渐变、模糊、动画、emoji、自定义字体；390×844 无页面横向溢出；正文与标签 ≥12px（图表轴标签例外可用 `--fs-xs`）。

---

## 4. 当前实际可用接口（已对照仓库代码）

### 4.1 `store`（`web/js/core/store.js`）

```js
import { store } from '../core/store.js';
store.get();          // 整库深拷贝
store.update(fn);     // fn(draft) 修改副本 → 校验写回；成功 true，失败 false
```

- 只能通过 `store.get()` / `store.update()` 读写；禁止 `localStorage`、禁止新 key。
- `plan` 结构：`{ id, date, periodId, tagId, note, status, minutes }`；`status` 为 `pending | done | skipped`。
- 同一天同一 `periodId` 最多一条 plan（P3 已遵守；P4 修改已有 plan 时不要追加重复）。
- `tag` 结构：`{ id, name }`；标签改名只改 `tags[i].name`，plan 仍存 `tagId`。

### 4.2 `util`（`web/js/core/util.js`）

本页会用到：`today()`、`now()`（`{date, time, min}`）、`weekdayOf(date)`、`addDays(date, n)`、`periodMinutes(period)`、`periodRange(period)`、`activeFixed(db, date, periodId)`、`isFixedActive(entry, date)`、`planOf(db, date, periodId)`、`tagOf(db, tagId)`、`periodState(period, date, db)`、`pendingDue(period, date)`、`currentPeriod(periods)`、`cmpDate`、`hhmmToMin`、`minToHHMM`、`uid(prefix)`。

### 4.3 `ui`（`web/js/core/ui.js`）

```js
ui.toast(msg);                                      // 2 秒，同屏一条
ui.confirm({ title, message, okText, cancelText }); // Promise<boolean>
ui.emptyState({ title, desc, actionText, onAction }); // 返回 DOM 节点
ui.drawer({ title, body, actions, onClose });       // → { close }；点 action 不自动关闭
ui.picker({ title, items });                        // → Promise<item|null>
```

- `actions = [{ text, primary, onClick(close) }]`；点右上角自带「关闭」/遮罩/Esc 也会关。
- `ui.drawer` 的 `body` 是调用时已生成的 DOM 或字符串；**没有更新已有 drawer body 的 API**。
- `ui.picker` 的 `items = [{ label, value }]`，不支持预选中 / 改值。

### 4.4 `router`（`web/js/core/router.js`）

```js
import { router } from '../core/router.js';
router.register('record', renderRecord, { nav: '记录' });
router.navigate('schedule'); // 空状态按钮跳日程
router.current();
```

- `navigate(key)` 若 `key === currentKey` 会直接 return，不会重渲染；切到别的 key 才会清空内容区重渲染。
- 视图 `render(container)` 可以返回清理函数，切走时调用。

### 4.5 `home.setCellFooter(fn)`（`web/js/views/home.js` 实际实现）

`home.js` 导出：

```js
export function setCellFooter(fn) { ... }
export const home = { render: renderHome, setCellFooter };
```

调用约定：

```js
home.setCellFooter((cellInfo, close) => {
  // 返回按钮数组 [{ text, primary, onClick }] 或 null
});
```

- `cellInfo` = `{ date, periodId, state, plan, fixed, tag, period }`（P2 已实现，字段名固定）。
- `fn` 在首页格子被点击、打开抽屉时调用；返回的按钮追加到 `ui.drawer` 底部 actions；`close` 是关闭当前抽屉的代理函数。
- 不注册时抽屉底部没有额外按钮；注册回调后首页只读详情仍由 `home.js` 自己生成。

---

## 5. 开工前必须确认的缺口与口径（不要自行拍板）

### 5.1 阻塞项：现有 `home.setCellFooter` 无法实现“抽屉内改标签 / 备注”

`home.js` 的 `openDetail` 先用当时的状态生成只读 `body`，再只把 `cellFooter(info, close)` 的返回值当底部按钮数组传给 `ui.drawer`。它**不传 body 给回调，也没有修改 drawer body 的 API**。因此仅靠 `record.js` 注册回调，无法在抽屉正文里放输入框 / 可交互标签，也无法在点完后刷新抽屉内容。

**建议主会话先裁决（属于共享层 / 10.34 决策，不是 P4 可以自行决定的）：**

- 方案 A（推荐）：由主会话 / P2 给 `home.js` 增加正式扩展点（例如允许 P4 提供可编辑内容 / 状态刷新回调，或把详情渲染扩展为可更新），然后 P4 只改自己文件并调用新接口；可能需要将 10.34 的“P4 不改 home.js”配套成“P2 先补接口”。
- 方案 B：主会话明确允许 P4 对 `home.js` 做一处受控修改；但这与现行 `FEATURE_SPEC.md` §10.34 / `PROJECT_CONVENTIONS.md` §3 冲突，必须由主会话明确改口，不要 P4 自己越界。
- 不建议：P4 在 `record.js` 里自绘第二层抽屉 / 弹窗或硬改首页 DOM 绕过；会违反 10.10 / 10.47 与单一组件约定。

### 5.2 阻塞项：点完成 / 未完成 / 清掉后，首页格子不会自动刷新

`home.js` 只在内部 `render()` / `tick()` / `refreshCell()` 更新格子；P4 的 footer 按钮通过 `store.update()` 改完数据后，`home.js` 没有监听 store、也没有暴露公开刷新函数。`router.navigate('home')` 当已在首页时是 no-op。仅用现有公开接口，点完后抽屉能关闭，但格子颜色 / 内容不会立即更新。

**建议主会话一并决定：**

- 方案 A（推荐）：随 5.1 的扩展点一起，由 P2 / 主会话补一个受控的首页刷新接口（如 `home.refresh()` / 更新单格函数），P4 在成功后调用。
- 方案 B：主会话授权 P4 在 `record.js` 里做最小 DOM 刷新（只能调用 `util.periodState` 等既有判定，不复制状态机）；但要做边界书面确认。
- 不建议：P4 用 `router.navigate('task'); router.navigate('home')` 强制重渲染这种副作用 hack，或在 `home.js` 里私自加监听。

### 5.3 `main.js` 注册例外

`PROJECT_CONVENTIONS.md` §3 的 P4 文件表未明确允许改 `main.js`，但记录 tab 需要注册 `record`。建议主会话照 P3 先例，授权 P4 只在 `main.js` 加两处：`import { renderRecord } from './views/record.js';` 和 `router.register('record', renderRecord, { nav: '记录' });`（在 `router.mount('#app')` 前）；或由主会话自己改。

### 5.4 今天未到结束时间：标签 / 备注到底能改什么

- `FEATURE_SPEC.md` §5.2 写「未到时间（now < end）：标签、备注可改」。
- `FEATURE_SPEC.md` §10.11 写「明天及以后可改标签/备注、可清掉；今天只能改标签；过去锁定」。

按文件优先级 §10 高于 §5.2。**建议按 10.11：今天任何状态下备注都不可改，只允许标签（且是否允许已 done/skipped 改见下）。** 请主会话确认，避免两处口径分叉。

### 5.5 今天 `done` / `skipped` 还能不能改标签

§5.2 对已完成 / 未完成只写了显示文字与 `[改回未完成]` / `[改回完成]`，没有说标签可改；10.11 又写「今天只能改标签」。建议：今天已完成 / 未完成后只显示结果和改回按钮，不再开放标签编辑；如需要改标签先改回状态？请主会话确认。

### 5.6 过去日期的 `done` / `skipped` 怎么显示

§5.2 只写了「过期（date < 今天）只读，无按钮，显示『已过期，不再计入』」。过去 `done` / `skipped` 仍是历史记录（`periodState` 返回 `done` / `skipped`，不一定变成 `overdue`）。建议：过去所有状态一律只读无按钮；`done` 显示「已完成 N 分钟」，`skipped` 显示「未完成」，过去 `pending`（`overdue`）显示「已过期，不再计入」。请确认文案。

### 5.7 未来已排的标签 / 备注怎么保存

§5.2 只写「标签、备注可改，可 `[清掉这节]`」，没有写保存按钮或保存时机。建议在主会话确定 body 扩展方案后：标签用 `ui.picker` 选中即 `store.update()` 保存；备注用原生输入，失焦或关闭抽屉时保存（或明确加 `[保存]` 动作，由主会话定）；保存失败不关闭、保留输入并让 `store.update` 的「保存失败」toast 生效。不要每按一个键就写库。

### 5.8 改成 `skipped` 时 `minutes`

`V1_SPEC.md` §4 只规定 `done` 时写入快照分钟数；`skipped` 时没有明确说 `minutes` 是否清零。建议 `skipped` 时设 `minutes: 0`；从 `done` 改回 `skipped` 也清零；再改回 `done` 时按当前 `periodMinutes(period)` 重新快照。请确认。

### 5.9 记录页空状态与范围边界

- 空状态文案只示例了「这周还没有完成的格子，去排明天的课」；建议本周用「这周」、本月用「这个月」、今年用「今年」，按钮始终跳日程；请确认。
- 范围建议取 `[本周一 / 本月1日 / 今年1月1日, 今天]`（只统计已完成的记录，未来不会出现 done；若数据异常有未来 done，是否排除请定）。
- `done` 但 `minutes === 0` 的异常记录：建议仍按标签聚合为 0 分钟柱或由主会话明确是否跳过；正常业务不会出现。

---

## 6. 建议执行步骤（待 §5 确认后）

1. 等主会话对 §5.1–5.3 的接口 / 边界裁决；若需要 P2 补 `home.js` 扩展点，先验收接口再开始 P4。
2. 新建 `web/js/views/record.js`，自插 `record.css`；导入 `store`、`util`、`ui`、`router`、`home`。
3. 在 `record.js` 模块加载 / 渲染时调用 `home.setCellFooter(fn)`，按确认后的状态映射实现确认按钮；所有写入走 `store.update()`，成功刷新首页、失败保持现场。
4. 实现记录页 `renderRecord(container)`：周 / 月 / 年切换、按标签聚合 `done.minutes`、降序、空状态跳日程。
5. 手写 SVG 柱状图（DOM API / `createElementNS`），处理网格、柱宽 24 / 间距 12、轴标签 4 字截断 + `…`、纯分钟数值、`tabular-nums`、多柱横向滚动。用户标签名用 `textContent`，不拼 `innerHTML`。
6. 写 `web/styles/record.css`：只用 `tokens.css` 变量；直角、硬边、无动画；390×844 适配。
7. 按 §2 的最小范围接入 `main.js`（仅主会话确认的两处），再自测并汇报。

---

## 7. 自测与验收计划

### 7.1 预览

- 仓库根启动 `python -m http.server 8080`，访问 `http://localhost:8080/web/`；不要双击 `index.html`。
- 临时测试数据验证完按 `localStorage.removeItem('dayup.db.v1'); location.reload();` 清理，不要把样本写进代码或初始化。

### 7.2 首页确认（验收项 3、4）

- 今天 `pending` 未到 `end`：无完成按钮，底部提示「这节 HH:mm 后才结束」；确认提示中的时间用 `period.end` 现算。
- 今天 `pending` 已到 `end`：`[未完成] [完成]` 出现；点完成写入 `status:'done'`、`minutes` 等于 `util.periodMinutes(period)`（p6 默认 95、p7 默认 25），关闭抽屉、首页变绿，无 toast；点未完成变灰，无 toast。
- 当天 `done` / `skipped` 可按 §5.2 互改；再完成重新快照分钟数（按 §5.8 确认口径）。
- 未来已排：可改标签 / 备注（按 §5.4、§5.7 确认口径），可清掉这节，直接删 plan + toast「已清掉这节」，无第二层确认。
- 过去 `pending`：只读，显示「已过期，不再计入」，无按钮；过去其它状态按 §5.6 确认。
- 固定课格子不弹确认按钮、不写 plan。
- **不做假时间注入**（10.35）：验收项 3 要求在真实 22:00 后点 p6、22:30 后点 p7；验收项 4 要次日实测跨天锁定。时间没到就只做当前可行的状态，不要把未到时间的分支写成已真实验收。

### 7.3 记录页（验收项 5）

- 构造同一标签多条 `done`、不同标签不同总分钟、含 `pending/skipped`、过去 / 今天 / 范围内外不同日期；验证：
  - 只统计 `done`；
  - 周一起 / 自然月 / 自然年切换边界正确；
  - 按分钟降序；
  - 柱顶纯分钟数、轴标签最多 4 字 + `…`；
  - 无数据时 `ui.emptyState` + 按钮跳日程；
  - 悬空 `tagId` 跳过；
  - 页面无列表、柱子不可点、无详情弹层；
  - 多标签时横向滚动，390×844 页面本身无横向溢出；
  - 标签改名后柱图自动显示新名称（按 `tagId`）。
- 完成后切回首页回归 P3 / P2 无报错、无 404、无横向溢出。

### 7.4 静态自检

- `record.js` 无 `new Date(`、无 `localStorage`、无 `innerHTML`、无网络请求 / 新依赖。
- `record.css` 无硬编码色值、无原始 px（结构尺寸用变量 / 0 / 百分比时说明理由）、无 `--fs-xs` 除图表轴标签外使用、无圆角 / 动画 / 渐变 / 模糊 / 自定义字体。
- `record.js` 状态判断只调用 `util`；`planOf` 查重后更新，不能写重复 plan。
- 临时数据已清，git 改动只在授权文件，不 commit / 打 tag / push（除非主会话验收后明确要求；不要动 `p2-done` / `p3-done`）。

---

## 8. 交付时向主会话汇报

1. 改动 / 新增文件完整路径；
2. 验收项 3、4、5 逐项结果（哪些在浏览器、哪些因真实时间未到仍是待验）；
3. 自检结果（无硬编码色、无 `new Date()`、无直写 localStorage、无新依赖、无控制台错误 / 404、无横向溢出）；
4. §5 每一项最终采用了哪个口径、是否有偏离；
5. 真机 / 跨天项目明确标为待验，不写成已验。

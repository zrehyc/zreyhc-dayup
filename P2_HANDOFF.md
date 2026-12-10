# dayup · P2 对接说明

> 工作包：P2 设计体系 + 地基 + 首页课表
> 上游：`P1_HANDOFF.md`（壳已就绪，构建通过，真机待验）
> 依据：`V1_SPEC.md` / `DESIGN.md` / `PROJECT_CONVENTIONS.md`；主会话裁决见 `ADVISOR_HANDOFF.md` 第 3 节
> 本文件比 `P1_HANDOFF.md` 的附录新，冲突时以本文件为准。

---

## 0. 开工前按顺序读

`PROJECT_BRIEF.md` → `V1_SPEC.md` → `DESIGN.md` → `PROJECT_CONVENTIONS.md` → `P1_HANDOFF.md` → 本文件。

**读完先别动手**，先回三条：三句话复述 / 你理解的 P2 边界 / 你的执行步骤，等主会话确认。

---

## 1. 开工前先做两件事

**① 真机验收 P1（可推迟，但 P2 交付前必须做一次）**

把 `android/app/build/outputs/apk/debug/app-debug.apk` 装到手机：

1. 打开 App → 应显示“启动次数：1”；
2. 强行停止（或从最近任务划掉）；
3. 再打开 → 应显示“启动次数：2”。

这个检查可以先挂起：P2 全程只在浏览器里开发，不碰任何原生能力，浏览器通了基本等于 APK 通了。
但 **P2 交付前必须装上手机跑一次**——唯一不能由浏览器证明的，就是“localStorage 会不会被系统清掉”。
第二次仍是 1 = WebView 不持久 = 只改 `store.js` 的存储实现，范围可控。

**② 建版本控制**

工作区还没有 git 仓库。`git init` 并写 `.gitignore`：

```
node_modules/
.cache/
android/.gradle/
android/app/build/
android/local.properties
.inspect/
```

`android/` 本身要进库（它是可重建的，但重建会丢镜像配置，留着更省事）。

---

## 2. 文件边界

**只改这些：**

| 文件 | 用途 |
|---|---|
| `web/index.html` | 重写 P1 占位页，删掉 `dayup.p1.bootCount` 计数器 |
| `web/js/main.js` | 启动、注册路由 |
| `web/js/core/store.js` | localStorage 读写 + `update()` |
| `web/js/core/router.js` | 视图注册、切换、生成底部 5 个 tab |
| `web/js/core/ui.js` | toast / confirm / 空状态 |
| `web/js/core/util.js` | uid / 日期 / 时间 / 分钟格式化 / `today()` |
| `web/styles/tokens.css` | 全部设计令牌，唯一色值来源 |
| `web/styles/main.css` | 重置、导航、按钮、弹窗、抽屉、toast、空状态、安全区 |
| `web/js/views/home.js`、`web/styles/home.css` | 首页课表 |

**绝对不要动：** `capacitor.config.json`、`server/`、`.inspect/`，以及 `task / schedule / record / settings` 四个视图的 js/css（P3–P5 的，一个都别建）。

**2026-12-10 放宽的两处（只限这两个文件）：** `android/app/src/main/AndroidManifest.xml`（MainActivity 加 `android:screenOrientation="portrait"` 锁竖屏）和 `package.json`（加 `@capacitor/app`，用于拦返回键）。除此之外 `android/` 一律不碰。改完先 `npm run cap:sync` 再 `npm run android:debug`。

---

## 3. 要交付的七件东西

1. **`tokens.css`**：`DESIGN.md` 第 2/3/4 节的色值、字号、间距、阴影全部落成 CSS 变量。
2. **`main.css`**：重置、底部导航、按钮、弹窗、底部抽屉、toast、空状态、安全区、锁竖屏相关样式。
3. **`util.js`**：`uid()`、日期/时间/分钟格式化、**全项目唯一的 `today()`**。
4. **`store.js`**：读写 `localStorage['dayup.db.v1']`，严格按 `V1_SPEC.md` 第 5 节；只暴露 `get()` / `update()`；首次启动只写默认 **7 个** `periods`（7 大节：08:00–09:35 / 10:05–11:40 / 14:00–15:35 / 16:05–17:40 / 18:40–20:15 / 20:25–22:00 / 22:05–22:30）和 `onboarded: false`。`timetable` 条目已含 `from` / `to` / `except` 三个新字段（见 `FEATURE_SPEC.md` 3.1），P2 必须能读写，缺字段按 `null` / `[]` 补齐。
5. **`router.js`**：视图注册与切换；底部 5 个 tab 由注册表推出，视图内禁止自绘 tab；未注册视图显示统一最小占位。
6. **`ui.js`**：`toast()` / `confirm()` / 空状态。
7. **`home.js` + `home.css`**：今天的大课表（蓝/红/绿/灰/白）、左右切日、顶部提示条、当前节 2px 琥珀外框、点格子出**只读**详情抽屉。

---

## 4. 主会话已裁决的六件事（照做，不要再论证）

| 议题 | 结论 |
|---|---|
| 首页一屏 | **不锁死一屏**：`flex: 1` + 单格 `min-height: 64`，超出允许自然滚动 |
| 角标字号 | 只有状态角标（“待确认”“作废”）允许 11px（`--fs-xs`），其余文字 ≥12px |
| 屏幕方向 | **锁竖屏**：`AndroidManifest.xml` 的 MainActivity 加 `android:screenOrientation="portrait"` |
| 首次数据 | **不预置示例数据**，只写默认 5 个 `periods`，其余数组为空 |
| 当前节标记 | **2px 琥珀外框**，不占左侧 4px 状态色条的位置 |
| 过期 vs 未完成 | **同为灰**，不做视觉区分；差别只在“过期不可点” |

---

## 5. 硬约束

- 全项目只有一个 `index.html`；底部导航只能由 `router` 生成。
- 数据写入只能走 `store.update()`，禁止新建任何 localStorage key。
- 样式只引用 `tokens.css` 变量，禁止硬编码色值（含 `#fff`、`rgba()`）。
- 零框架、零构建、零依赖；不引图片、不引字体、不发网络请求。
- “今天”只能来自 `util` 里那一个函数，任何文件不许自己 `new Date()` 判断日期。
- 点格子的抽屉 P2 **只读**，不接“完成/未完成”（那是 P4）。
- 返回键：非首页回首页、首页退出；用 `@capacitor/app`，除它之外不加任何依赖。
- 数据契约已含 `timetable.from / to / except` 与 `settings.onboarded`，P2 初始化必须写 `onboarded: false`。
- 首启动「导入课表」弹窗属 P6，P2 不做，只留钩子位置。
- 开发预览必须起静态服务器（`python -m http.server 8080` → `http://localhost:8080/web/`），**不能双击 `index.html`**（ES Module 在 `file://` 下被 CORS 拦）。

---

## 6. 怎么自测（不预置示例数据的情况下）

**注意：浏览器和 APK 的 localStorage 是两套**（origin 分别是 `http://localhost:8080` 和 `https://localhost`），浏览器里塞的数据不会出现在手机上，反之亦然。这是正常的。

在浏览器打开页面后，控制台粘这段**临时测试数据**（验完执行 `localStorage.removeItem('dayup.db.v1')` 清掉）：

```js
(() => {
  const pad = n => String(n).padStart(2, '0');
  const d = new Date();
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const weekday = d.getDay() === 0 ? 7 : d.getDay();   // 1=周一 … 7=周日
  const db = JSON.parse(localStorage.getItem('dayup.db.v1'));
  db.tags = [{ id: 'g_1', name: '高数' }, { id: 'g_2', name: '线代' }];
  db.timetable = [
    { id: 'c_1', weekday, periodId: 'p1', name: '高等数学', room: '二教301' },
    { id: 'c_2', weekday, periodId: 'p3', name: '线性代数', room: '一教205' }
  ];
  db.plans = [
    { id: 'pl_1', date, periodId: 'p2', tagId: 'g_1', note: '第三章习题', status: 'done', minutes: 100 },
    { id: 'pl_2', date, periodId: 'p5', tagId: 'g_2', note: '矩阵练习', status: 'pending', minutes: 0 }
  ];
  localStorage.setItem('dayup.db.v1', JSON.stringify(db));
  location.reload();
})();
```

跑完应看到：p1 蓝、p2 绿、p3 蓝、p5 红，其余（p4 / p6 / p7）白。

---

## 7. 交付要求（`PROJECT_CONVENTIONS.md` 第 9 节 + 本项目额外要求）

除了代码，必须交一张**接口清单**：

- `store` 的读写函数签名（P3/P4/P5 具体怎么调）；
- `router` 怎么注册一个新视图；
- `ui.toast` / `ui.confirm` 的参数与返回值。

这张清单是后面三个包并行的前提，含糊就要返工。另外附：改动文件完整路径、逐条自检结果（验收项 1、8）。

---

## 8. 验收

| # | 项 | 通过条件 |
|---|---|---|
| 1 | 首页 | 今天 7 大节全显示；固定课蓝、已排红、完成绿、未完成/过期灰、空格白；切日正常 |
| 8 | 数据 | 刷新 / 杀进程再开，数据还在 |

---

## 9. 遇到这些情况，停下问主会话，不要自己决定

1. 需要改边界外的文件（尤其 `android/`、`package.json`）；
2. 发现 `V1_SPEC.md` 与 `DESIGN.md` 又冲突；
3. 真机验收第①步失败（localStorage 不持久）；
4. 想引入任何依赖或构建步骤；
5. 想让 P2 顺手把 P3/P4/P5 的页面也搭出来。

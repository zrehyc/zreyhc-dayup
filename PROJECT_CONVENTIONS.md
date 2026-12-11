# 项目公共约定（dayup V1）

> 所有子会话开工前必读。
> **做什么**看 `V1_SPEC.md`；**怎么干**看本文件。两者冲突时，需求以 `V1_SPEC.md` 为准。
> 最后更新：2026-12-10（P2 交付 `ui.drawer` / `ui.picker` / `home.setCellFooter`；P4 不改 `home.js`）

---

## 0. 项目

- 个人自用**安卓 APK**：Capacitor 壳 + 内嵌 WebView 前端。
- V1 = **任务 / 日程 / 记录**三块，由一张按作息切好的一天课表驱动。
- 无后端、无网络、无账号，纯本地运行。
- **不做**：教务系统对接、成绩 GPA、桌面小组件、云同步、B 站分析。
- **冻结**：`server/`（模块二遗留）、`.inspect/`（参考项目解包，只读、不进 git）。

---

## 1. 技术栈

| 项 | 选型 |
|---|---|
| 前端 | 原生 HTML + CSS + JS（ES Module），零框架、零构建 |
| 壳 | Capacitor |
| 数据 | localStorage，主库 `dayup.db.v1` |
| 后端 | 无 |
| 开发期预览 | **必须起本地静态服务器**：`python -m http.server 8080` 或 VSCode Live Server，访问 `http://localhost:8080/web/`。**不能双击 `index.html`** —— ES Module 在 `file://` 下会被 CORS 拦掉，页面直接白屏（不引入 npm 依赖） |

**为什么不开 Node 后端**：APK 里跑不了，且需求是纯本地。

---

## 2. 目录结构

```
dayup/
  web/
    index.html                 # 唯一入口
    js/main.js                 # 启动、注册路由
    js/core/store.js           # localStorage 读写与版本迁移
    js/core/router.js          # 视图注册与切换
    js/core/ui.js              # toast / confirm / 空状态
    js/core/util.js            # uid / 日期 / 时间 / 分钟格式化
    js/views/home.js           # 首页大课表
    js/views/task.js           # 严格任务
    js/views/schedule.js       # 日程安排（发卡片 + 标签池）
    js/views/record.js         # 记录柱状图
    js/views/settings.js       # 设置
    js/core/ics.js             # ICS 解析与导入（P6）
    styles/tokens.css          # 设计令牌（颜色/字号/间距/圆角）—— 唯一色值来源
    styles/main.css            # 全局重置、导航、通用组件
    styles/{home,task,schedule,record,settings}.css
  android/                     # Capacitor 生成的原生工程（生成物，别手改包名）
  package.json                 # 依赖与构建脚本（android:debug / cap:sync）
  package-lock.json
  capacitor.config.json        # appId / appName / webDir 的唯一来源
  node_modules/                # 不进 git
  .cache/                      # npm + Gradle 缓存，不进 git
  DESIGN.md                    # 设计规范（令牌取值、线框、交互）
  V1_SPEC.md                   # 需求唯一来源
  PROJECT_CONVENTIONS.md       # 本文件
  server/                      # 冻结
  .inspect/                    # 只读参考
```

---

## 3. 文件所有权（并行边界）

**共享层（只有地基阶段可改，之后改动需说明）：**
`web/index.html`、`js/main.js`、`js/core/*`、`styles/tokens.css`、`styles/main.css`

| 工作包 | 只能改 |
|---|---|
| P1 壳与环境 | `capacitor.config.*`、`android/`、根 `package.json` |
| P2 地基与首页 | 共享层全部、`js/views/home.js`、`styles/home.css` |
| P3 日程安排 | `js/views/schedule.js`、`styles/schedule.css` |
| P4 确认与记录 | `js/views/record.js`、`styles/record.css` |
| P5 任务与设置 | `js/views/task.js`、`js/views/settings.js`、对应 css |
| P6 ICS 导入 | `js/core/ics.js`、首启动导入弹窗；在 `settings.js` 挂入口（改这一处要与 P5 说明） |

> 2026-12-10 放宽：**P2 可改** `android/app/src/main/AndroidManifest.xml`（锁竖屏）与 `package.json`（加 `@capacitor/app` 拦返回键）；其余 `android/` 一律不碰。
> 2026-12-10 深夜裁决：**P4 的确认按钮不写进 `home.js`**。P2 在 `home.js` 暴露 `home.setCellFooter(fn)` 扩展点，P4 在 `record.js` 注册回调即可，P4 仍不改 `home.js`。

硬规则：
1. 全项目只能有一个 `index.html`，禁止第二套入口。
2. 底部导航只能由 `router` 生成，视图内禁止自绘 tab。
3. 数据写入只能走 `store.update()`，禁止自建 localStorage key。
4. 改共享层必须先说明理由，由主会话仲裁。

---

## 4. 数据

- **以 `V1_SPEC.md` 第 5 节为准**，本文件不再重复字段。
- 实体命名固定：`period`（作息大节）、`timetable`（固定课）、`tag`（标签）、`task`（严格任务）、`plan`（排课）。
- 不存在独立的“记录表”：记录 = `plans` 中 `status === 'done'` 的条目。
- 时间格式统一：日期 `YYYY-MM-DD`，钟点 `HH:mm`，时间戳 `T` 分隔的 ISO 字符串。

---

## 5. 样式约定

1. **颜色/字号/间距/圆角只能来自 `tokens.css` 的 CSS 变量**，硬编码色值一律打回。
2. 方向（详细取值见 `DESIGN.md`）：浅色为主、低饱和状态色、**直角硬边**、紧凑密度、纯文字导航、系统字体、手写 SVG。
3. 状态色只表达状态（蓝=固定课 / 红=已排 / 绿=完成 / 灰=未完成或过期），**标签不配颜色**。
4. 字号：正文与标签 **≥12px**；只有状态角标（“待确认”“作废”）允许 11px（`--fs-xs`）。点击区域不小于 44×44px。
5. 不加动画库、不加转场特效，只用 CSS transition 的轻反馈。

---

## 6. 文案约定

- 全中文；不用“请”“您”等生硬敬语，语气像同学之间说话。
- 空状态必须给“下一步怎么做”，例如“还没有标签，先加一个‘高数’”。
- 失败/拦截提示要说清原因与动作，例如“这节还没结束，等 22:00 后再确认”。

---

## 7. 工作包与验收

### P1 壳与环境（最先）
装 JDK + Android Studio；`npx cap init` 建工程；`web/index.html` 能打进 APK 并在真机打开。
验收：手机上有图标、能打开、不白屏、关掉再开数据还在。

### P2 设计体系 + 地基 + 首页课表
`tokens.css` + 基础组件；`store/router/ui/util`；首页大课表（固定课蓝、已排红、完成绿、空格白）、切日。
首次初始化只写默认 **7 个** `periods`（7 大节，见 `V1_SPEC.md` §5），**不预置示例数据**；验收需要颜色样本时临时手工写入，交付前清掉。
`main.css` 一次做掉安全区（`viewport-fit=cover` + `env(safe-area-inset-*)`）、锁竖屏（`AndroidManifest.xml`）与返回键（`@capacitor/app`，非首页回首页、首页退出）。
`ui.js` 除 `toast / confirm / emptyState` 外，**还要交付通用底部抽屉 `ui.drawer()` 与列表选择器 `ui.picker()`**（P3/P4/P5 共用，不许各页自绘，形状见 `FEATURE_SPEC.md` 2.3）；`home.js` 暴露 `home.setCellFooter(fn)` 供 P4 挂按钮。
`util.js` 提供全项目唯一的 `today()` 与 `now()`。
同时支持 `timetable` 的三个新字段：`from` / `to` / `except`。
验收：`V1_SPEC.md` 验收项 1、8 通过。

### P3 日程安排
标签池增改；发卡片逐格填明天（上一张 / 跳过）；固定课不弹卡；不做「今天停课」。
验收：验收项 2 通过。

### P4 确认与记录
确认弹窗（改标签、完成/未完成、当天可改回、跨天锁定）；记录页柱状图 + 周/月/年切换。
验收：验收项 3、4、5 通过。

### P5 任务与设置
严格任务 CRUD、开始时间置顶、截止排序、逾期标红；设置（作息表、周课表、清空、关于）；打包 release APK。
验收：验收项 6、7；APK 可安装。

### P6 ICS 导入
解析 `.ics`（只取星期 / 节次 / 生效范围 / 停课日 / 课名 / 地点）、首启动导入弹窗、设置页入口、清空重导。
验收：验收项 9。

---

## 8. 并行纪律

1. 契约先行：P2 交付骨架后才开 P3/P4/P5/P6。
2. 只动自己名下的文件；跨文件改动先说明。
3. 数据只走 store；模块之间不共享内存状态。
4. 不加依赖；确需引入先申请（V1 原则上一律不加）。
5. 禁止过度设计：不加图表库、不加多语言、不加主题编辑器、不做后端。
6. 交付前逐条自检验收标准。
7. Git：单人单会话时直接在 `main` 上做，**每个包结束提交一次并打 tag**（`p1-done`、`p2-done`…）；真的多会话并行时再为每个包开分支，合并由主会话执行。

---

## 9. 输出要求（给子会话的 AI）

1. 只输出自己名下的文件，标明完整路径。
2. 必须改共享层时**停止**，说明原因与改法，等确认。
3. 不写测试脚手架、README、CI；每个文件顶部一行注释说明用途。
4. 交付附：改了哪些文件、新增字段、依赖的已有接口、逐条自检结果。
5. 与 `V1_SPEC.md` 冲突时先指出，不得自行改架构。

---

## 10. 参考项目

`.inspect/`（东秦课表 v6.0，包名 com.neuq.tt）只读、不进 git。

- **可借鉴**：设计令牌的组织方式、`loadDB/saveDB` 版本迁移写法、空状态与错误文案的语气。
- **不借鉴**：教务登录与抓取、桌面小组件、原生桥、单文件 20 万字符写法。

---

## 11. 本机环境（P1 落地，2026-12-09）

| 项 | 值 |
|---|---|
| Android Studio | `E:\android`（非默认路径） |
| 构建 JDK | `E:\android\jbr`（JDK 25），`package.json` 的 `android:debug` 已内置 `JAVA_HOME` |
| Android SDK | `C:\Users\HP\AppData\Local\Android\Sdk`（已装 `platforms;android-37.0`、`build-tools;36.0.0`） |
| Gradle 缓存 | `E:\dsh\dayup\.cache\gradle`（`GRADLE_USER_HOME`），不进 git |
| 版本 | Capacitor 9.1.1 / AGP 9.4.1 / Gradle 9.8.2 / compileSdk 37 / minSdk 26 |
| 国内网络 | `android/build.gradle` 已前置阿里云镜像；Gradle 发行包走腾讯云镜像 |
| 远程仓库 | `https://github.com/zrehyc/zreyhc-dayup.git`（主分支 `main`） |

**注意**：`cap add android` 重建工程会丢掉镜像与超时配置；`android/` 当生成物看，别手改包名与应用名。

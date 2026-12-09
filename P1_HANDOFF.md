# dayup · P1 交接说明

> 工作包：P1 壳与环境 ｜ 执行：P1 会话 ｜ 日期：2026-12-09
> 状态：**构建通过、静态自检通过；真机运行验收（图标/打开/不白屏/持久化）待做**

---

## 1. 结果

- 产物：`android/app/build/outputs/apk/debug/app-debug.apk`（debug 签名）
- 大小：约 4.33 MB（4,544,732 字节）
- SHA-256：`3D441D2AD2E9183E693CD0C014142B1D9FD4F89D3F13289D9704D29F5B6D4FF3`
- 包名 `com.dayup.app`，应用名 `dayup`，webDir `web`
- 技术栈：Capacitor 9.1.1 / AGP 9.4.1 / Gradle 9.8.2 / SDK 37.0（Android 17）/ Android Studio JBR 25
- minSdk 26，targetSdk 37，compileSdk 37

## 2. 验收对照（PROJECT_CONVENTIONS §7 P1）

| 验收项 | 状态 | 依据 |
|---|---|---|
| 手机上有图标 | ⚠️ 待真机 | 默认 Capacitor 自适应图标已打包（`mipmap-anydpi-v26` + 各密度 PNG） |
| 能打开 | ⚠️ 待真机 | `com.dayup.app.MainActivity` 带 `MAIN`/`LAUNCHER`，manifest 校验通过 |
| 不白屏 | ⚠️ 待真机 | 占位页已内嵌 `assets/public/index.html`，打开应显示两行文字 |
| 关掉再开数据还在 | ⚠️ 待真机 | 占位页已带 localStorage 启动计数器，见第 3 节 |

> 说明：本机没有连接真机；SDK 里的 API 37 系统镜像只是残包（目录里只有 `.installer`，没有 kernel），模拟器起不来。所以这四项没有伪造「已验」结论。

## 3. localStorage 持久化自测（占位页计数器）

`web/index.html` 目前内容：

1. `dayup · P1 壳占位页（P2 接管后重写）`
2. `启动次数：N（localStorage 持久化自测）`

计数器键名：`dayup.p1.bootCount`（仅测试用，P2 重写本页时删除）

手机验证步骤：

1. 安装 APK：`adb install -r android\app\build\outputs\apk\debug\app-debug.apk`，或把 APK 拷到手机点安装
2. 打开 App → 应显示「启动次数：1」
3. 从最近任务划掉 App（或在系统设置里「强行停止」）
4. 再打开 App → 应显示「启动次数：2」
5. 如果第二次仍显示 1，说明 WebView 的 localStorage 没持久化，把现象记下来反馈

## 4. 文件与所有权

**新增/修改（P1）：**

| 路径 | 说明 |
|---|---|
| `package.json` | Capacitor 3 个包 + 构建脚本（`android:debug` 已内置 JAVA_HOME/GRADLE_USER_HOME） |
| `package-lock.json` | npm 锁定 |
| `capacitor.config.json` | `appId com.dayup.app` / `appName dayup` / `webDir web` / `backgroundColor #F4F1E8` |
| `web/index.html` | **占位页 + 计数器**，P2 直接覆盖重写（共享层，P1 临时占用） |
| `android/` | `cap add` 生成的原生工程 |
| `android/local.properties` | 指向本机 SDK（机器相关，已被 android/.gitignore 忽略） |
| `android/build.gradle` | 在仓库列表最前面加了阿里云 Google/中央镜像 |
| `android/gradle.properties` | 加 Gradle HTTP 下载超时（120s） |
| `android/gradle/wrapper/gradle-wrapper.properties` | 网络超时 120s、重试 2 次（原 10s/0 次） |
| `node_modules/` | 依赖（26 MB） |
| `.cache/` | npm 缓存 46 MB + Gradle 缓存 1.1 GB，**按约定保留**，V1 期间不删 |

**不要手改（会被覆盖）：**

- `android/app/src/main/res/values/strings.xml`、`android/app/build.gradle` 里的 `applicationId` / `namespace` / `MainActivity` 包名 —— 由 `capacitor.config.json` 经 `cap sync` 生成
- `android/capacitor.settings.gradle`、`android/app/capacitor.build.gradle` —— 每次 `cap sync` 重写
- `android/app/src/main/assets/public/` —— 每次 `cap sync` 从 `web/` 覆盖

## 5. 构建方法与环境

**环境变量（已写进 `package.json` 的 `android:debug` 脚本）：**

```bat
JAVA_HOME=E:\android\jbr
GRADLE_USER_HOME=E:\dsh\dayup\.cache\gradle
```

**常用命令：**

```bat
npm run cap:sync        :: 改完 web/ 后同步进 android/
npm run android:debug   :: 构建 debug APK（输出在 android\app\build\outputs\apk\debug\）
```

**本机事实（重要）：**

1. Android Studio 装在 `E:\android`（不是默认路径），JBR 在 `E:\android\jbr`（JDK 25）。
2. SDK 在 `C:\Users\HP\AppData\Local\Android\Sdk`；只装了 `platforms;android-37.0` 和 `build-tools;36.0.0`；AGP 9.4.1 接受 build-tools 36.0.0，无需下载 37。
3. 官方 Gradle 分发源（services.gradle.org）在本机只有约 13 KB/s，Gradle 发行包是从腾讯云镜像下的，SHA-256 与官方发布值一致；以后缓存被删可走同一镜像。
4. Maven Central / Gradle 官方仓库在本机经常超时，`android/build.gradle` 里已把阿里云镜像放在 `google()` / `mavenCentral()` 前面。
5. **DSH 文件沙箱 + JDK 25 的一个坑**：JDK 25 在沙箱里对工作区目录返回 `canWrite=false`，Gradle 9.8 会因此拒绝构建（报「project directory ... can't be written to」）。在 DSH 里构建需要一次放宽文件权限；在普通终端 / Android Studio 里没有这个问题。
6. 模拟器不可用：`system-images/android-37.0/google_apis_playstore/x86_64` 是残包（只有 `.installer`，无 kernel），要用模拟器得先重新下载镜像。

## 6. P1 清单：做了 / 没做

**已做：**

- Capacitor 工程初始化，appId/appName/webDir 三项正确
- `web/index.html` 占位页（含 localStorage 计数器）
- web 资产打进 APK（`assets/public/index.html` 已确认在包内）
- 应用名 `dayup`、默认图标、启动 Activity 正确
- debug APK 签名有效（Android Debug 证书）
- 构建脚本、缓存位置、国内镜像、超时配置

**有意延后 / 未做：**

- 真机四项验收（本机无设备）—— 最后统一测
- 自定义应用图标（默认 Capacitor 图标足够 P1；P5 打包 release 时再换）
- 启动页品牌底色（当前是模板默认；P2 有真实页面后再定，`backgroundColor` 已设 `#F4F1E8`）
- release 签名 / release APK（P5）
- 边到边安全区适配（P2 做页面时处理）
- 返回键 / 系统返回行为（Capacitor 默认单页时退出 App；P2 接入 router 后由 router 处理，避免误退）
- 横竖屏方向（默认不锁定；P2 再决定是否锁竖屏）
- 状态栏 / 沉浸式细节（和边到边一起在 P2 处理）
- 版本号策略（当前 versionName 1.0 / versionCode 1；P5 打包 release 时定）
- 机型兼容范围（minSdk 26，即 Android 8+；P1 没有做多机型测试）
- `INTERNET` 权限：Capacitor 模板默认保留，离线 App 不影响；后续想删可在 P5 处理
- 根 `.gitignore` 增加 `.cache/`：当前没有 git 仓库，等主会话初始化时加一行
- git 分支/提交：按约定由主会话处理

## 7. 给 P2 的交接

1. **`web/index.html` 是共享层占位**：P2 直接重写；重写时删掉 `dayup.p1.bootCount` 计数器。
2. 改完 `web/` 后先 `npm run cap:sync`，再 `npm run android:debug`。
3. 底部导航只能由 router 生成；P1 没有写任何 tab。
4. `android/` 是生成物，不要手改包名/应用名；需要改就用 `capacitor.config.json`。
5. `.cache/` 是构建缓存，不要提交；建议 git 初始化时加入 `.gitignore`。
6. 真机自测最省事的路径：`adb install -r` → 打开看计数器 1 → 强行停止 → 再打开看 2。

## 8. 风险与回退

- 如果真机出现「白屏」：先看 logcat 里 WebView 是否加载失败；最可能是 `assets/public` 没同步或 WebView 初始化异常，`npm run cap:sync` 后重建即可。
- 如果计数器不累加：检查 Capacitor 的 `webDir` 是否为 `web`、页面 origin 是否稳定（本包是本地 `https://localhost` 方案，没有用 dev server）。
- 回退整个 P1：删除 `android/`、`node_modules/`、`.cache/`、`package.json`、`package-lock.json`、`capacitor.config.json`，`web/index.html` 交还 P2 重写即可；不影响任何业务代码。

---

## 附录：给 P2 的对接提示词（可直接粘贴）

> ⚠️ **本附录已被 `P2_HANDOFF.md` 取代**：其中“640px 一屏不滚动”“首次全空”“11px 与 12px 冲突待裁决”等表述，主会话已裁决并写进 `DESIGN.md` / `PROJECT_CONVENTIONS.md` / `V1_SPEC.md`。P2 会话以 `P2_HANDOFF.md` 为准。

```text
你是 dayup 项目 P2「设计体系 + 地基 + 首页课表」的执行会话，只做 P2，不碰其它工作包。

开工前按顺序读（工作区 E:\dsh\dayup）：
PROJECT_BRIEF.md → V1_SPEC.md → DESIGN.md → PROJECT_CONVENTIONS.md → P1_HANDOFF.md

一、P1 已交付的状态
- Capacitor 9.1.1 壳就绪：appId com.dayup.app、appName dayup、webDir web；android/ 已生成，debug APK 可构建。
- web/index.html 目前是 P1 占位页 + localStorage 启动计数器（键 dayup.p1.bootCount）。你接手后直接重写这个文件，并删除计数器。
- 环境：JBR 在 E:\android\jbr，Gradle 缓存在 E:\dsh\dayup\.cache\gradle；改完 web/ 后 npm run cap:sync，再 npm run android:debug 出 APK。DSH 沙箱里跑 Gradle 需要放宽一次文件权限（JDK 25 canWrite 问题），普通终端无此问题。
- 依赖已装好；V1 不新增依赖，不要 npm install 新包。

二、文件边界（只改这些）
- 共享层：web/index.html、web/js/main.js、web/js/core/store.js、router.js、ui.js、util.js、web/styles/tokens.css、web/styles/main.css
- 你的页面：web/js/views/home.js、web/styles/home.css
- 绝对不要动：android/、capacitor.config.json、package.json、server/、.inspect/，以及其它 views/样式（P3–P5 的）。

三、P2 范围
1. tokens.css：把 DESIGN.md 的颜色/字号/间距/圆角全部落成 CSS 变量（唯一色值来源）；main.css：全局重置、底部导航、通用组件（按钮/弹窗/toast/空状态）。
2. core/util.js：uid、日期/时间/分钟格式化；core/store.js：读写 localStorage['dayup.db.v1']，严格按 V1_SPEC 第 5 节结构，只暴露 get()/update()，禁止自建其它 key；core/router.js：视图注册与切换，底部 5 个 tab（首页/任务/日程/记录/设置）只由 router 生成，视图内禁止自绘 tab；core/ui.js：toast/confirm/空状态。
3. 首页大课表：今天 5 大节按 settings.periods 排列；固定课蓝、已排红、完成绿、未完成/过期灰、空格白；左右箭头切日；顶部提示条；当前节左侧琥珀条；640px 高屏幕一屏放下不滚动。
4. 任务/日程/记录/设置四页 P3–P5 才做：router 里对未注册视图显示统一的最小占位即可，不要写页面 UI 或业务逻辑，也不要先建那四个视图文件。
5. 首次启动 store 用 V1_SPEC 的默认 5 个 periods 初始化；timetable/tags/tasks/plans 为空。
6. 浏览器自测（不引入 npm 依赖，可用 python -m http.server 或 VSCode Live Server）：验证 V1_SPEC 验收项 1（首页颜色/切日）和 8（关掉再开数据还在），不要依赖真机。

四、约束
- 全项目只能有一个 index.html；数据写入只能走 store.update()；颜色/字号/间距只能引用 tokens.css 变量；零框架、零构建、无网络请求、无在线资源。
- 不加圆角/渐变/动画/emoji；点击区域 ≥44×44；字号下限以 PROJECT_CONVENTIONS §5 的 12px 为准，DESIGN 里 --fs-xs 是 11px 的徽标字号，这个冲突交付时写清楚给主会话裁决。
- 交付前按 PROJECT_CONVENTIONS §9：列出改动文件完整路径、依赖的已有接口、逐条自检结果（验收项 1、8）。
- 遇到必须改边界外文件、或与 V1_SPEC 冲突：停下来说明，等主会话确认。
```


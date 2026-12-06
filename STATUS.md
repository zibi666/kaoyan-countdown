# 考研倒计时 ·「静笃」改版交付状态

## 结论

已按前端设计组「静笃」稿完成现网改版，并发布到原有 GitHub 仓库与同一 GitHub Pages。纯静态 HTML/CSS/JS，无构建步骤、无框架、无外网字体或 CDN。

- **公网 URL**：<https://zibi666.github.io/kaoyan-countdown/>
- **仓库地址**：<https://github.com/zibi666/kaoyan-countdown>
- **仓库可见性**：PUBLIC
- **Pages 配置**：source = `main` 分支 / 仓库根目录（`/`），`build_type: legacy`，HTTPS enforced
- **最终站点内容 commit**：`8bf029b5e648e315ac2e002456c0cacdef67c5eb`（工程验收补丁）
- **Pages 构建**：build `1436781494`，`status: built`，commit `8bf029b5e648e315ac2e002456c0cacdef67c5eb`
- **构建时间**：created `2026-12-06T07:15:26Z` / updated `2026-12-06T07:15:50Z`，duration `24897ms`

本文档作为站点构建之后的说明文档提交；文档提交本身不改变任何站点资源。最新 `main` HEAD 以 `git log -1` 为准，线上站点资源仍由上述 `8bf029b` 决定。

> 说明：下文「公网复核」「倒计时正确性核验」「动效、日切与开考后核验」「布局与截图」「发布过程与工具」等章节为「静笃」改版当时（`c082139`）的历史记录；本次工程验收补丁的逐条核验见文末「工程验收补丁」。

本任务由 OpenCode 模型 **opencode-go/deepseek-v4.1-flash** 完成。

---

## 改版内容

### 页面结构

- 单列垂直居中：宋体标题「考研倒计时」→ 独大天数 → 朱砂「天」→ 同一行 `时:分:秒` → 页脚开考时刻与当前北京时间。
- 桌面与手机布局一致；390px、320px 下仍为单列，天数独大，时分秒横排，不使用 2×2 网格。
- 已移除旧版 canvas 飘雪、aurora、光晕、胶囊/药丸、渐变裁切字、星点与颗粒等装饰。
- 页脚只保留两行：开考时刻、当前北京时间；没有 GitHub 链接、额外口号或大段计算说明。

### 时间逻辑

生产文件 `main.js` 第 12 行保持绝对北京时间目标：

```js
var TARGET = new Date("2026-12-19T08:30:00+08:00");
```

```js
var diff = TARGET_MS - Date.now();
var total = Math.floor(diff / 1000);
var days = Math.floor(total / 86400);
var hours = Math.floor((total % 86400) / 3600);
var minutes = Math.floor((total % 3600) / 60);
var seconds = total % 60;
```

- 目标时刻带 `+08:00` 偏移，对 `Date.now()` 的绝对毫秒求差，不随访客本地时区漂移。
- 用剩余总秒数取整到天，每天北京时间 08:30 自然减一，不按访客日历的 00:00 减天。
- 到达目标时刻及之后：`diff <= 0`，总秒数钳制为 0，天显示 0，时分秒 `00:00:00`，不会出现负数。
- 开考后标题、可见主文案、clock 的 aria-label、aria-live 文案、浏览器标题全部切换为「已开考」相关文案；旧版开考后口号已全部清除，页面内不作庆典。
- 页脚当前北京时间使用 `Intl.DateTimeFormat` + `timeZone: "Asia/Shanghai"`。

### 视觉与排版

- 色彩写死：背景 `#12110F`；主文/数字 `#EDEAE4`；次级 `#B4AFA6`；弱字 `#7A756C`；朱砂 `#C65F45`。朱砂只用于「天」字与当前时间小圆点。
- 标题：系统宋体栈，`clamp(1.5rem, 2.5vw, 2.25rem)`，`letter-spacing: 0.25em`，字重 400。
- 天数：`clamp(7.5rem, 16vw, 13rem)`，不补零，容器固定 `2ch` 宽，9 与 10 切换不引起布局跳动。
- 时分秒：`clamp(1.75rem, 3.2vw, 2.5rem)`，固定两位补零，每个数位一个固定 `1ch` 宽的槽位；冒号不闪。
- 「天」与时分秒使用同一字号 clamp，朱砂色。
- 字体栈写死；`font-variant-numeric: tabular-nums` 与 `font-feature-settings: "tnum"` 已启用；无外网字体、无 `@import`、无 CDN、无 `background-clip: text` 渐变字。
- 间距以 8 为基数：桌面页边 64px，手机页边 24px；标题到天数 48px；天数到时分秒 32px；时分秒到页脚 48px。实测垂直居中。

### 动效与无障碍

- 入场：深色底首帧即在；标题、天数、「天」、时分秒、页脚依次淡入并上移 8px。每段 600ms，延迟 0 / 75 / 150 / 225 / 300ms，合计 900ms，曲线 `cubic-bezier(0.22, 1, 0.36, 1)`。
- 日常走时：只对变化的那一位做 `overflow: hidden` 遮罩上下替换，`digit-in` / `digit-out` 280ms，未变化数位不动；不整块闪、不 3D 翻牌、无页面呼吸脉冲。
- 日切：天数整块遮罩替换 600ms；「天」字 `day-sink` 600ms，轻微下沉约 0.1em 后恢复。
- `prefers-reduced-motion: reduce`：入场、数位、日切动画全部关闭，直接显示终态；页面本来就没有背景动效。
- aria-live 只在小时变化与日切时更新，不逐秒播报；时钟数字本身对读屏隐藏，由隐藏状态文本提供摘要。

### 文件

```text
index.html      页面结构
styles.css      视觉、响应式、入场与数位动效
main.js         倒计时、北京时间、遮罩走时、日切、aria
favicon.svg     极简深色图标（米白圆环 + 朱砂点）
.nojekyll       保留，禁用 Jekyll
README.md       项目说明
STATUS.md       本文件
```

---

## 公网复核

复核时间：**2026-12-06 14:59–15:02（北京时间，UTC+8）**。

### 资源 HTTP 状态

使用带缓存破坏参数的 `curl -sL -o /dev/null -w '%{http_code} %{content_type} %{size_download}'` 逐项检查：

| URL | 状态码 | Content-Type | 大小 |
|---|---:|---|---:|
| <https://zibi666.github.io/kaoyan-countdown/?cb=1796540346> | **200** | text/html; charset=utf-8 | 2131 B |
| <https://zibi666.github.io/kaoyan-countdown/index.html?cb=1796540346> | **200** | text/html; charset=utf-8 | 2131 B |
| <https://zibi666.github.io/kaoyan-countdown/styles.css?cb=1796540346> | **200** | text/css; charset=utf-8 | 6329 B |
| <https://zibi666.github.io/kaoyan-countdown/main.js?cb=1796540346> | **200** | application/javascript; charset=utf-8 | 7929 B |
| <https://zibi666.github.io/kaoyan-countdown/favicon.svg?cb=1796540346> | **200** | image/svg+xml | 268 B |
| <https://zibi666.github.io/kaoyan-countdown/.nojekyll?cb=1796540346> | **200** | application/octet-stream | 0 B |

### 公网文件与本地一致性（SHA-256）

| 文件 | SHA-256 | 结果 |
|---|---|---|
| index.html | `b01cf026f4bc8c7f085de90116cd7275695192993fd2d33fed27b7d8719df33a` | 公网与本地一致 |
| styles.css | `33a3215956f9fb7d3aceb3b5ad3b3b242b7187d772aad840ffd238b8b860e3bf` | 公网与本地一致 |
| main.js | `68e321b05603ee39dad61c45b1fa72084dbe315d4aceca1bdb44768d6d9c5718` | 公网与本地一致 |
| favicon.svg | `7dc9dccfb68274ebdf718e3bf5a3dbb2d70062806cb34e0d1ff78650584c724f` | 公网与本地一致 |
| .nojekyll | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` | 公网与本地一致（空文件） |

### Pages 状态

```console
$ gh api repos/zibi666/kaoyan-countdown/pages --jq '{status,html_url,source,build_type,https_enforced}'
{"build_type":"legacy","html_url":"https://zibi666.github.io/kaoyan-countdown/","https_enforced":true,"source":{"branch":"main","path":"/"},"status":"built"}

$ gh api repos/zibi666/kaoyan-countdown/pages/builds/latest --jq '{status,commit,created_at,updated_at,url,duration,error}'
{"commit":"c08213952da0256f904fe6d5d4d2c59f802839db","created_at":"2026-12-06T06:58:44Z","duration":16975,"error":{"message":null},"status":"built","updated_at":"2026-12-06T06:59:00Z","url":"https://api.github.com/repos/zibi666/kaoyan-countdown/pages/builds/1436745683"}
```

### 公网内容抽查

- 公网 `main.js` 第 12 行仍为：

  ```console
  $ curl -sL https://zibi666.github.io/kaoyan-countdown/main.js | grep -n 'new Date("2026-12-19'
  12:  var TARGET = new Date("2026-12-19T08:30:00+08:00");
  ```

- 公网 HTML/CSS/JS 已是新版：存在 `#heading`、`.days`、`.digit-slot`、`site-footer`、`day-sink`、`digit-in`/`digit-out`；不存在旧版 canvas 飘雪、aurora、胶囊、渐变裁切字。
- 公网页面资源请求只有同源的 `styles.css`、`main.js`、`favicon.svg`；没有字体文件或第三方域名。
- 公网 HTML/JS 中无旧版开考后口号；无 `fonts.googleapis.com`、`@import`、CDN 外链。
- 公网 HTML 的 title 为「考研倒计时 · 2026」，h1 为「考研倒计时」，页脚含「2026 年 12 月 19 日 08:30 开考 · 北京时间」与「当前北京时间」。

---

## 倒计时正确性核验

### 同一时刻的独立复算与页面读数

- 核验时刻（Asia/Shanghai）：**2026-12-06 15:00:18.649**
- 目标时刻：**2026-12-19 08:30:00+08:00**（UTC：`2026-12-19T00:30:00.000Z`）
- `nowMs`：`1796540418649`
- `targetMs`：`1797640200000`
- 绝对毫秒差：`1099781351 ms`
- 总秒数：`1099781`
- 独立计算：**12 天 17 小时 29 分 41 秒**
- 页面读数：**12 天 / 17 时 / 29 分 / 41 秒**
- 页面页脚当前北京时间：**15:00:18**

Python 独立复算输出：

```text
now(Asia/Shanghai) = 2026-12-06T15:00:18.649+08:00
target             = 2026-12-19T08:30:00+08:00
target UTC         = 2026-12-19T00:30:00.000+00:00
diff               = 12 days, 17:29:41.351000
total seconds      = 1099781
days/hours/mins/sec= 12 17 29 41
```

### 时区独立性

在公网页面通过 CDP `Emulation.setTimezoneOverride` 把浏览器时区改为 `America/New_York` 后：

- `Intl.DateTimeFormat().resolvedOptions().timeZone` → `America/New_York`
- 浏览器本地时间 → `Sun Dec 06 2026 02:00:18 GMT-0500`
- 目标毫秒 → `1797640200000`（不变）
- 目标 UTC ISO → `2026-12-19T00:30:00.000Z`（不变）
- 页面北京时间 → `15:00:18`（仍为北京时间）
- 页面读数 → `12` 天，`17:29:41`

说明脚本使用带 `+08:00` 的绝对时刻，而非访客本地时区。

---

## 动效、日切与开考后核验

### 入场与首帧

通过 CDP 读取公网页面计算样式：

| 元素 | 动画 | 时长 | 延迟 | 曲线 |
|---|---|---:|---:|---|
| 标题 | `enter` | 0.6s | 0s | `cubic-bezier(0.22, 1, 0.36, 1)` |
| 天数 | `enter` | 0.6s | 0.075s | 同上 |
| 「天」 | `enter` | 0.6s | 0.15s | 同上 |
| 时分秒 | `enter` | 0.6s | 0.225s | 同上 |
| 页脚 | `enter` | 0.6s | 0.3s | 同上 |

总时长 0.9s。首帧深色验证：在 `DOMContentLoaded` 与首个 `requestAnimationFrame` 时，`html` / `body` 计算背景均为 `rgb(18, 17, 15)`（`#12110F`）；head 内另有首帧内联深色样式，未出现先白后黑。

### 秒位切换（公网 headless Chrome 实测）

在公网页面观察 `[data-slot="s1"]` 的 DOM 变更：

- 秒个位 `2 → 1`，旧数位 `is-leaving`，新数位 `is-entering`。
- 动画名：`digit-out` / `digit-in`；时长均为 `0.28s`；曲线 `cubic-bezier(0.22, 1, 0.36, 1)`。
- 槽位 `overflow: hidden`；槽位宽度 `22.875px`（桌面）。
- 120ms 时旧数位 `translateY` 为负、新数位为正，确认是遮罩上下替换。
- 400ms 后动画类全部移除，槽位只剩 1 个子节点，读数稳定为 `17:29:41`。
- 同一拍内 `s0` 未变化，子节点数保持 1，未被动过。

稳定时刻（400ms 后）再次独立复算，与页面完全一致：

```text
nowMs: 1796540418649
nowBeijing: 15:00:18
targetMs: 1797640200000
expected: 12 天 17 时 29 分 41 秒
ui:       12 天 17 时 29 分 41 秒
match: true
```

### 日切（模拟验证）

**真实 08:30 未等待，使用模拟方法验证，不声称等到了真实 08:30。**

方法 1：把一份站点临时副本的目标改为载入时 `Date.now() + 86400000 + 4000`（剩余 1 天 4 秒），等剩余整天数从 1 降到 0；生产文件和公网目标时刻未改动。使用 CDP 观察：

- 天数旧值 `1` 离开、新值 `0` 进入，`.day-number.is-entering` / `.is-leaving`。
- 天数动画 `digit-in` / `digit-out`，时长均为 **0.6s**。
- 天数容器 `overflow: hidden`。
- 「天」字同时获得 `.is-sinking`，`day-sink` 动画 0.6s；150ms 时 `translateY` 约 `+3.95px`，随后恢复。
- 600ms 后：天数只剩 1 个子节点，`is-entering` / `is-leaving` 均消失；「天」的 `.is-sinking` 移除，`transform: none`。
- 过渡后读数 `0 天 23:59:59`，无负数。

方法 2（aria）：通过 CDP 注入 `Date.now` 偏移，把剩余时间设为 1 天 0 小时 3 秒，观察读屏文本从「1 天 0 小时」变为「0 天 23 小时」，只在日切时发生一次。

### 开考后归零与文案

使用一份站点临时副本，把目标改为过去的 `2024-12-19T08:30:00+08:00`；生产目标未改。结果：

- 可见标题：`已开考`
- 浏览器标题：`已开考 · 2026 考研`
- clock aria-label：`2026 年考研已开考`
- aria-live：`2026 年考研已开考。`
- 天数：`0`；时分秒：`00:00:00`
- 1 秒后仍为 `0` / `00:00:00`，无负数
- 页面正文与标题中无旧版开考后口号
- 截图：`/tmp/kaoyan-started-desktop.png`

### aria-live 节流

- 6 秒采样内，小时变化时只发生 1 次更新：`0 天 2 小时` → `0 天 1 小时`（约 2.4s 时）。
- 日切模拟中只发生 1 次更新：`1 天 0 小时` → `0 天 23 小时`（约 2.9s 时）。
- 公网页面连续 2.6 秒采样，aria-live 无任何变化，未逐秒播报。

### 减少动态效果

通过 CDP `Emulation.setEmulatedMedia` 设置 `prefers-reduced-motion: reduce` 后重新加载：

- `.title` / `.days` / `.time` / `.site-footer` 的 `animation-name` 均为 `none`。
- 标题 `opacity: 1`、`transform: none`，直接显示终态。
- 2.5 秒内所有数位槽的 `is-entering` / `is-leaving` 数量始终为 0，秒数仍正常跳变（直接切换，无动画）。
- 页面本来没有飘雪、极光等背景动效，无需额外停止。

### 天数 9/10 宽度稳定

在 390px 视口手动把天数文本依次设为 `0` / `9` / `10` / `12`，`.days` 容器宽度始终为 `137.265625px`（2ch），不发生布局跳动。

---

## 布局与截图

### 桌面 1440×913

- `scrollWidth = 1440`，`scrollHeight = 913`，无横向/纵向溢出。
- 标题、天数、「天」、时分秒、页脚中心 X 均为 `720`。
- 标题 36px，天数 208px，时分秒 40px，「天」40px。
- 间距实测：标题底 231 → 天数顶 279（48px）；天数组底 535 → 时分秒顶 567（32px）；时分秒底 615 → 页脚顶 663（48px）。
- 内容块顶 185、底 728，垂直中心 456.5，视口中心 456.5。
- 截图：`/tmp/kaoyan-live-desktop.png`

### 窄屏 390×844

- `scrollWidth = 390`，`scrollHeight = 844`，无横向溢出。
- 标题、天数、「天」、时分秒、页脚中心 X 均为 `195`。
- 标题 24px，天数 120px，时分秒 28px，「天」28px。
- 6 个数位槽的 `top` 全部为 `486`，确认时分秒同一行横排，不是 2×2。
- 截图：`/tmp/kaoyan-live-390.png`

### 窄屏 320×700

- `scrollWidth = 320`，`scrollHeight = 700`，无横向溢出。
- 标题、天数、「天」、时分秒、页脚中心 X 均为 `160`。
- 标题 24px，天数 120px，时分秒 28px，「天」28px。
- 6 个数位槽的 `top` 全部为 `414`，仍为横排单行。
- 截图：`/tmp/kaoyan-live-320.png`

说明：截图为 Linux 容器内 headless Chrome 渲染，中文由 Noto Sans CJK / Noto Serif CJK 回退显示；macOS / Windows / Android 会按写死的字体栈命中 Songti SC / SimSun / PingFang SC / Microsoft YaHei / Noto Sans SC。

---

## 发布过程与工具

1. 确认 `/workspace/kaoyan-countdown/` 已是 `zibi666/kaoyan-countdown` 的 git checkout，`origin` 指向同一仓库，分支 `main`。
2. 在仓库根目录直接改 `index.html`、`styles.css`、`main.js`、`favicon.svg`、`README.md`，保留 `.nojekyll`。
3. 本地 `python3 -m http.server` + headless Chrome/CDP 自测：布局、数位动画、日切、开考后、aria、减少动态、时区。
4. 提交 `c082139`，`git push origin main` 首次成功，未遇到凭据错误，未执行 `gh auth login`。
5. 轮询 `gh api .../pages/builds/latest`，状态由 `building` 变为 `built`。
6. 公网 `curl` 检查全部资源 200，SHA-256 与本地一致；公网 headless Chrome 复查布局、动效、时区、控制台错误。
7. 本文档作为后续文档提交推送；文档提交后再次确认 Pages 为 `built` 且站点资源未变。

使用工具：`shell`、`curl`、`git 2.47.3`、`gh 2.103.0`、`Python 3.13.5`、`Node.js v24.22.1`（原生 WebSocket + Chrome DevTools Protocol）、`Google Chrome 156.0.8078.47`（headless）。

未读取、打印、复制或回传任何 token、auth.json、cookies 或密钥。推送未被平台 Auto-review 拦截；未发生需要原样粘贴的发布报错。

---

## 说明与边界

- **日切未在真实 08:30 等待**：使用临时副本把剩余时间模拟到跨过整天边界，并观察 600ms 天数过渡与「天」字下沉；生产目标时刻未改，公网 `main.js` 已确认仍为 `2026-12-19T08:30:00+08:00`。
- **开考后未在真实 2026-12-19 08:30 等待**：使用目标设为过去的临时副本验证归零与「已开考」文案；生产目标未改。
- 移动端为 headless Chrome 390px / 320px 视口模拟，不是实体手机；已检查无横向溢出、单列、时分秒同排。
- 文档提交会触发一次新的 Pages 构建，但只包含本文档变更；站点资源 SHA-256 与上表一致。若需查看最新 `main` HEAD，请以仓库 `git log -1` 为准。

---

## Commit 说明

- `c082139` — feat: 「静笃」改版——单列宋体版式与数位遮罩走时（改版站点内容 commit，Pages build `1436745683` 已 built）
- `8bf029b` — fix: 倒计时对齐整秒并补齐后台恢复校准（**本次工程验收补丁，最终站点内容 commit**，Pages build `1436781494` 已 built）
- 本文档随后单独提交，不修改任何站点资源；站点内容仍由 `8bf029b` 决定。

---

# 工程验收补丁

本任务由 OpenCode 模型 **opencode-go/deepseek-v4.1-flash** 完成。

## 补丁内容

- `main.js`：目标时刻行保持 `var TARGET = new Date("2026-12-19T08:30:00+08:00");` 不变；删除 `setInterval(..., 250)`，改为链式 `setTimeout`，按 `1000 - (Date.now() % 1000) + 10` 调度到下一整秒之后。
- `main.js`：首次调用改为 `render(true)`，在入场动画开始前写入正确读数且不播放数位动画；新增 `pageshow` 监听，与 `visibilitychange` 一样在回到前台时用 `Date.now()` 立即重算并取消/重建整秒定时器。
- `main.js`：日切创建新天数节点时保留 `id="day-value"`，让当前天数节点在过渡后仍可被稳定查询。
- `index.html` / `styles.css`：增加 `is-booting` 首帧保护，首次 render 前隐藏数字区域（保留布局），render 完成后立即移除；避免网络较慢时先露出 `--` 或空槽。
- 未加入雪、极光或 canvas；未改生产目标时刻，未改「静笃」布局、字体、配色、280ms 数位遮罩与 600ms 日切。

**站点内容 commit**：`8bf029b5e648e315ac2e002456c0cacdef67c5eb`（`fix: 倒计时对齐整秒并补齐后台恢复校准`）

---

## 逐条核验（1–8）

核验环境：Linux 容器，Google Chrome 156.0.8078.47 headless，Node.js v24.22.1 原生 WebSocket + CDP，公网 `https://zibi666.github.io/kaoyan-countdown/`。

### 1. 目标时刻

方法：公网拉取 `main.js` 后 grep 目标行，与本地第 12 行对照。

```console
$ curl -sL 'https://zibi666.github.io/kaoyan-countdown/main.js?cb=...' -o /tmp/opencode/public/main.js
$ grep -n 'new Date("2026-12-19T08:30:00+08:00")' /tmp/opencode/public/main.js
12:  var TARGET = new Date("2026-12-19T08:30:00+08:00");
```

结果：**通过**。公网与本地均保留带 `+08:00` 的绝对时刻；差值仍由 `TARGET_MS - Date.now()` 计算，未使用访客本地时区构造开考时刻。

### 2. 整秒对齐与不再 250ms 轮询

方法一：公网 `main.js` 搜索 `setInterval`。

```console
$ grep -n 'setInterval' /tmp/opencode/public/main.js
NONE
```

方法二：在公网页面用 `MutationObserver` 记录秒个位每次稳定文本变化的时间戳，连续观察 6.2 秒。

```text
t=1796541387010  text=2  Date.now()%1000=10
t=1796541388011  text=1  Date.now()%1000=11
t=1796541389010  text=0  Date.now()%1000=10
t=1796541390011  text=9  Date.now()%1000=11
t=1796541391011  text=8  Date.now()%1000=11
t=1796541392010  text=7  Date.now()%1000=10
相邻间隔：1001 / 999 / 1001 / 1000 / 999 ms
```

结果：**通过**。变化间隔约 1000ms，每次都在整秒后约 10–11ms 触发，不再出现 250ms 乱跳；公网代码不含 `setInterval`。

### 3. 后台切回前台立即校准（visibilitychange + pageshow）

方法：CDP 在公网页面把 `document.hidden` 覆写为 `true` 并派发 `visibilitychange`，等待 3.2 秒（期间倒计时不更新），再恢复 `false` 并派发 `visibilitychange`；独立用 `Date.now()` 复算期望读数。随后用同样方式模拟 bfcache，只派发 `pageshow`（不派发 `visibilitychange`）。

```text
visibilitychange：
  atHide      = 12 天 17:13:27，页脚 15:16:32
  whileHidden = 12 天 17:13:27，页脚 15:16:32（3.2s 后仍是旧值）
  atShow      = 12 天 17:13:24，页脚 15:16:35
  now         = 1796541395450
  expected    = 12 天 17:13:24
  match       = true

pageshow：
  before = 12 天 17:13:24
  stale  = 12 天 17:13:24（2.4s 后仍是旧值）
  after  = 12 天 17:13:22
  expected = 12 天 17:13:22
  match  = true
```

结果：**通过**。回到前台或 `pageshow` 后直接按 `Date.now()` 重算，显示值从旧值跳到当前正确值（3 秒 / 2 秒），不是继续在旧值上逐秒减；随后重新对齐下一整秒。

### 4. 刷新首屏不闪 0 / 00:00:00 / `--`

方法：用 `Page.addScriptToEvaluateOnNewDocument` 在文档开始前安装采样，记录 `is-booting` 移除时刻、`first-paint`、首个 rAF 时的天数与时分秒；另一次运行在 700ms 后读取首屏稳定读数。

```text
is-booting 移除：performance.now() = 49.3ms
first-paint：performance.now() = 60.0ms
首个 rAF 采样：day = 12，time = 17:13:35，booting = false，clock visibility = visible
700ms 后首屏读数：day = 12，time = 17:12:15
```

结果：**通过**。正确数字在 `first-paint` 之前写入，`is-booting` 在首帧前移除；采样中没有出现 `0`、`00:00:00` 或 `--` 再跳变。入场动画只是对已经写好的数字做淡入上移。

### 5. 只动变化位（280ms）与日切（600ms）

方法一（生产公网）：观察秒个位从 `1 → 0`，读取离开/进入数位的计算样式，并检查未变化的秒十位 `s0`。

```text
离开位：digit-out，0.28s，cubic-bezier(0.22, 1, 0.36, 1)
进入位：digit-in， 0.28s，cubic-bezier(0.22, 1, 0.36, 1)
槽位 overflow = hidden，过渡瞬间 children = 2
同一拍 s0：children = 1，无 is-leaving / is-entering
400ms 后秒个位：children = 1，动画类全部移除
```

方法二（日切模拟，临时副本）：复制站点到 `/tmp/opencode/daytest/`，仅把副本目标改为载入时 `Date.now() + 86400000 + 6000`，等整天数从 `1` 降到 `0`；生产文件与公网目标未改。

```text
进入天数：digit-in，0.6s
离开天数：digit-out，0.6s
天数容器 overflow = hidden
「天」：day-sink，0.6s；150ms 时 translateY 约 +2.79px，随后恢复
约 800ms 后：children = 1，is-entering / is-leaving 均消失，「天」transform = none
过渡后稳定读数：0 天 23:59:59
```

结果：**通过**。只对变化数位做 280ms 遮罩替换，日切为 600ms 整块替换并让「天」字略沉。**真实 08:30 未等待，日切为临时副本模拟，不声称已在真实 08:30 验证。**

### 6. `prefers-reduced-motion: reduce`

方法：CDP `Emulation.setEmulatedMedia` 设置 `prefers-reduced-motion: reduce` 后重载公网页面，读取计算样式并连续 1.2 秒采样动画类。

```text
.title / .days / .time / .site-footer：
  animation-name = none，duration = 0s，opacity = 1，transform = none
1.2 秒内每 100ms 采样：
  is-leaving = 0，is-entering = 0，is-sinking = 0
```

结果：**通过**。入场、数位、日切动画全部关闭，数字瞬间切换；首屏读数仍正确（12 天，17:13:20）。

### 7. 无雪、无极光、无外网字体

方法：对公网 `index.html` / `styles.css` / `main.js` 做不区分大小写 grep，并在页面检查 `canvas` 数量与资源请求。

```console
$ grep -RniE 'snow|aurora|canvas|飘雪|极光|fonts\.googleapis|@import|cdn\.' \
    /tmp/opencode/public/index.html /tmp/opencode/public/styles.css /tmp/opencode/public/main.js
NO_MATCH
```

```text
document.querySelectorAll("canvas").length = 0
performance resource entries：
  https://zibi666.github.io/kaoyan-countdown/styles.css
  https://zibi666.github.io/kaoyan-countdown/main.js
link/script 引用：
  ./favicon.svg、./styles.css、./main.js（全部同源相对路径）
```

结果：**通过**。无 snow / aurora / 飘雪 canvas / 极光装饰，无外网字体 CDN。

### 8. 发布与公网资源

方法：`git push origin main` 后轮询 `gh api repos/zibi666/kaoyan-countdown/pages/builds/latest` 至 `built`，再逐项 `curl` 公网资源并计算 SHA-256 与本地对比。

```text
Pages：
  status = built
  build  = 1436781494
  commit = 8bf029b5e648e315ac2e002456c0cacdef67c5eb
  created_at = 2026-12-06T07:15:26Z
  updated_at = 2026-12-06T07:15:50Z
  duration   = 24897ms
  error      = null

HTTP（带缓存破坏参数）：
  /            200  text/html; charset=utf-8          2150 B
  index.html   200  text/html; charset=utf-8          2150 B
  styles.css   200  text/css; charset=utf-8           6530 B
  main.js      200  application/javascript; charset=utf-8  9183 B
  favicon.svg  200  image/svg+xml                      268 B
  .nojekyll    200  application/octet-stream             0 B
```

| 文件 | 本地 / 公网 SHA-256 | 结果 |
|---|---|---|
| index.html | `80ba208cd14485bef5a862f6f9d0460eb3105593da56681f6b12d2566b57a745` | 一致 |
| styles.css | `569590a6e3329103e1f88d523e349ca538ccf5486220b4a8fb325cbcec592ba2` | 一致 |
| main.js | `2e34f58c1218347e08cf719fdd6e05d1b1f7d6ac9c366faf6f08fd94a4a2dcbb` | 一致 |
| favicon.svg | `7dc9dccfb68274ebdf718e3bf5a3dbb2d70062806cb34e0d1ff78650584c724f` | 一致 |
| .nojekyll | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` | 一致（空文件） |

结果：**通过**。同一仓库 `origin/main`，保留 `.nojekyll` 与相对路径；Pages 状态 `built`，公网资源与本地 SHA-256 一致。

---

## 同一时刻抽查

在公网页面同时读取 `Date.now()`、页面天数/时分秒和页脚北京时间，并在 Node 侧用固定目标 `Date.UTC(2026, 11, 19, 0, 30, 0)` 独立复算。

```text
now                 = 1796541438757
北京时间            = 2026-12-06 15:17:18
绝对毫秒差          = 1098761243 ms
剩余总秒数          = 1098761
独立计算            = 12 天 17:12:41
页面读数            = 12 天 / 17:12:41
页脚北京时间        = 15:17:18
match               = true
```

结果：页面读数与独立计算一致。

## 开考后文案（临时副本）

复制站点到 `/tmp/opencode/startedtest/`，仅把副本目标改为载入前 5 秒，生产目标未改：

```text
heading      = 已开考
document.title = 已开考 · 2026 考研
clock aria   = 2026 年考研已开考
aria-live    = 2026 年考研已开考。
day          = 0
time         = 00:00:00
1.5 秒后     = 0 / 00:00:00（仍为已开考，无负数）
```

**真实 2026-12-19 08:30 未等待，开考后状态为临时副本模拟，不声称已在真实开考时刻验证。**

## 发布过程与边界

- `git push origin main` 首次成功，未遇到凭据错误，未执行 `gh auth setup-git` / `gh auth login`。
- 未被 Auto-review 拦截。
- 未读取、打印、复制或回传 token、auth.json、cookies 或密钥。
- 本文档随后单独提交，会触发一次只含文档变更的 Pages 构建；站点资源仍由 `8bf029b` 决定，上表 SHA-256 不变。
- 真实 08:30 日切与真实开考时刻均未等待，使用临时副本模拟并在上文注明；生产目标时刻保持 `2026-12-19T08:30:00+08:00`。

---

## 视觉审核补丁

日期：2026-12-06（北京时间）。执行环境：本机 `/workspace/kaoyan-countdown/`，以 `main` 的 `d12d800` 为起点。视觉审核对照的早期版本为 `c082139`；本轮未回退，`8bf029b` 的整秒调度、`visibilitychange` 与 `pageshow` 均保留。

### 改动范围

只修改 `styles.css` 三处：

| 项目 | 改前 | 改后 |
|---|---|---|
| `.days` 天数最小字号 | `clamp(7.5rem, 16vw, 13rem)` | `clamp(8.75rem, 16vw, 13rem)` |
| `.day-label-wrap` 与天数字的间距 | `margin-top: 8px` | `margin-top: 24px` |
| `.live-now` 「当前北京时间」行 | `var(--ink-faint)` `#7A756C` | `var(--ink-soft)` `#B4AFA6` |

未改 `index.html`、`main.js`、`favicon.svg`、`.nojekyll`。未新增演示开关、query 参数分支或外网依赖。

### P2-1 走时对齐整秒

现网 `main.js` 已使用 `scheduleTick()`：

```js
var delay = 1000 - (now % 1000);
if (delay < 1) delay = 1;
tickTimer = window.setTimeout(function () {
  tickTimer = null;
  render(false);
  scheduleTick();
}, delay + 10);
```

没有 `setInterval`，没有 250ms 轮询。公网页面用 CDP 连续观察 6 次相邻秒位变化：

```text
offsetMs（相对整秒）: 13, 13, 13, 13, 13, 13
相邻间隔 ms:          1000, 1000, 1000, 1000, 1000
```

本地同法观察为 `+22/23ms`、间隔 `999–1001ms`（页面内用 rAF 采样，存在一帧内检测误差）。说明每次 render 都落在整秒后约 10ms 的预留余量内，且不累积漂移。

### P2-2 「天」字间距

`.day-label-wrap` 由 `8px` 改为 `24px`（8 的倍数，采用推荐值）。用公网截图做像素测量（取天数区域中央 80% 宽度，逐行统计与背景 `#12110F` 色差总和 > 60 的像素，取数字墨迹最后一行到「天」字墨迹第一行）：

| 视口 | 天数计算字号 | CSS 盒间距 | 实际墨迹空隙 |
|---|---|---|---|
| 1440×900 | 208px（13rem 上限） | 24px | 52px |
| 390×844 | 140px（8.75rem 下限） | 24px | 43px |
| 320×568 | 140px（8.75rem 下限） | 24px | 43px |

桌面 208px 下不再显得贴着「天」字；窄屏仍保持天数独大、下方留白清楚。

### P2-3 页脚「当前北京时间」对比度

该行文字（含 `time` 数字）统一使用已有次级色 `#B4AFA6`，朱砂色未用于该行。按 WCAG 相对亮度公式计算：

```text
线性化：c/255 <= 0.04045 ? c/12.92 : ((c/255+0.055)/1.055)^2.4
相对亮度 L = 0.2126R + 0.7152G + 0.0722B
对比度 = (L亮 + 0.05) / (L暗 + 0.05)

背景 #12110F：L = 0.0056399
改前 #7A756C：L = 0.1794286，对比度 4.123:1
改后 #B4AFA6：L = 0.4311642，对比度 8.648:1
```

明显高于原先约 4.1:1，也高于 4.5:1；页脚考试时间仍为同一 `--ink-soft`，没有把 `--ink-faint` 全局提亮。朱砂仍只出现在「天」字（`.day-label`）和当前时间小点（`.live-dot`）。

### P3-4 pageshow 校准

`main.js` 保留：

```js
window.addEventListener("pageshow", function () {
  render(true);
  scheduleTick();
});
```

公网页面验证方法：把 DOM 读数改为陈旧值（99 天、`99:90:00`、页脚 `00:00:00`），随后派发 `new PageTransitionEvent("pageshow", { persisted: true })`。同一 JS 执行回合内读数立即恢复为：

```text
12 天 / 17:01:10，页脚 15:28:49
恢复耗时 elapsedMs = 0
```

随后重新对齐整秒，下两次变化在 `+997ms`、`+1997ms`（偏移 13ms）。这是 bfcache 恢复的模拟验证，不是真实往返缓存往返；真实 `pageshow` 监听已存在于生产代码。

### P3-5 手机天数最小字号

`clamp` 最小值由 `7.5rem`（120px）提高到 `8.75rem`（140px），390 与 320 均取到 140px。实测：

| 视口 | scrollWidth / innerWidth | 横向溢出 | 天数容器宽 | 时分秒 |
|---|---|---|---|---|
| 1440×900 | 1440 / 1440 | 无 | 237.94px | 同一行 |
| 390×844 | 390 / 390 | 无 | 160.16px | 同一行 |
| 320×568 | 320 / 320 | 无 | 160.16px | 同一行 |

320×568 下内容整体仍在首屏内（页脚底部 505.08px < 568px），标题、天数、时分秒、页脚无叠压；天数仍不补零，容器仍按 `2ch` 两位数预留。选择 140px 而非 144px，是在 320 宽度下保留 24px 页边距和上下留白后的稳妥值。

### 公网、仓库与站点版本

```text
公网 URL：https://zibi666.github.io/kaoyan-countdown/
仓库：    https://github.com/zibi666/kaoyan-countdown
站点资源 commit：3a2f9c1bd2bc8ce9d88aa2b71bf959ca4b902251
OpenCode 模型：opencode-go/deepseek-v4.1-flash
```

Pages 构建：

```text
status      = built
build       = 1436806883
commit      = 3a2f9c1bd2bc8ce9d88aa2b71bf959ca4b902251
created_at  = 2026-12-06T07:27:49Z
updated_at  = 2026-12-06T07:28:05Z
duration    = 16869ms
error       = null
```

HTTP 与 SHA-256（公网带缓存破坏参数）：

```text
/            200  text/html; charset=utf-8              2150 B
index.html   200  text/html; charset=utf-8              2150 B
styles.css   200  text/css; charset=utf-8               6531 B
main.js      200  application/javascript; charset=utf-8 9183 B
favicon.svg  200  image/svg+xml                          268 B
.nojekyll    200  application/octet-stream                 0 B
```

| 文件 | 本地 / 公网 SHA-256 | 结果 |
|---|---|---|
| index.html | `80ba208cd14485bef5a862f6f9d0460eb3105593da56681f6b12d2566b57a745` | 一致 |
| styles.css | `604bf8411ae8219f00eb99e2e1fe4a97d96890e13bacede9053f666ac3fe48ce` | 一致 |
| main.js | `2e34f58c1218347e08cf719fdd6e05d1b1f7d6ac9c366faf6f08fd94a4a2dcbb` | 一致 |
| favicon.svg | `7dc9dccfb68274ebdf718e3bf5a3dbb2d70062806cb34e0d1ff78650584c724f` | 一致 |
| .nojekyll | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` | 一致（空文件） |

公网 `main.js` 目标仍为：

```js
var TARGET = new Date("2026-12-19T08:30:00+08:00");
```

公网代码中没有 `URLSearchParams`、`location.search/hash`、demo/preview/test 分支，没有 `Date.now() + ...` 形式的生产目标，没有 `setInterval`，没有 snow / aurora / canvas 装饰，没有外网字体 CDN 或 `@import`；`main.js`、`styles.css`、`favicon.svg` 均为相对路径。

### 截图与视口检查

公网页面截图（headless Chrome 156，deviceScaleFactor=1，数字动画稳定后截取）：

```text
/workspace/kaoyan-countdown-shots/live-patch-desktop.png  （1440×900）
/workspace/kaoyan-countdown-shots/live-patch-390.png      （390×844）
/workspace/kaoyan-countdown-shots/live-patch-320.png      （320×568）
```

同时保留本地同条件截图：

```text
/workspace/kaoyan-countdown-shots/visual-patch-desktop.png
/workspace/kaoyan-countdown-shots/visual-patch-390.png
/workspace/kaoyan-countdown-shots/visual-patch-320.png
```

三种视口均确认：单列垂直居中、天数独大、时分秒横排未变 2×2；标题/天数/时分秒/页脚不叠压；无横向滚动（`scrollWidth === innerWidth`）。

### 同一时刻抽查

公网页面 1440×900 视口读取（2026-12-06 北京时间）：

```text
Date.now()        = 1796542117452
北京时间          = 2026-12-06 15:28:37
目标              = 2026-12-19 08:30:00 +08:00
剩余毫秒差        = 1098082548
独立计算          = 12 天 17 小时 1 分 22 秒
页面读数          = 12 天 / 17:01:22
页脚北京时间      = 15:28:37
```

390 与 320 视口分别抽查到 `12 天 / 17:01:20`（15:28:39）与 `12 天 / 17:01:18`（15:28:41），均与独立计算一致。

### 日切与「已开考」模拟

生产文件未改目标。复制站点到 `/tmp/opencode/rollover/`、`/tmp/opencode/started/`，在两个临时副本的 `index.html` 中、`main.js` 之前注入**仅测试用**的 `Date.now()` 假时钟；`main.js` 的 `TARGET` 保持 `2026-12-19T08:30:00+08:00` 不变：

- 日切副本假时钟从 `2026-12-18 08:29:57 +08:00` 开始：
  - `08:29:57` → `1 天 00:00:02`
  - `08:29:59` → `1 天 00:00:00`
  - `08:30:00`（整秒 tick 后）→ `0 天 23:59:59`
  - 之后按 23:59:58、23:59:57 继续，无负数。
- 开考副本假时钟从 `2026-12-19 08:29:57 +08:00` 开始：
  - `08:29:57` → `0 天 00:00:02`，标题「考研倒计时」
  - `08:30:00`（整秒 tick 后）→ 标题「已开考」、`document.title = 已开考 · 2026 考研`、`body.is-started`、读数 `0 / 00:00:00`、aria-live「2026 年考研已开考。」
  - 继续观察到 6 秒结束，读数保持全零，无负数，无「开考了，加油」。

测试后重新检查生产 `main.js` 与公网 `main.js`，目标仍为 `new Date("2026-12-19T08:30:00+08:00")`，无演示开关。

### 发布过程与边界

- `git push origin main` 首次成功，未遇到凭据错误，未执行 `gh auth setup-git` / `gh auth login`。
- 未被 Auto-review 拦截。
- 未读取、打印、复制或回传 token、auth.json、cookies 或密钥。
- 本文档单独提交后会再触发一次 Pages 构建；HTML/CSS/JS 资源 SHA-256 仍与上表一致，站点资源版本仍是 `3a2f9c1`。
- 真实 2026-12-19 08:30 开考时刻与真实日切未等待，日切/开考为假时钟临时副本模拟，已在上述方法中注明，不声称已在真实时刻验证。

---

## 精确值补丁

日期：2026-12-06 15:35（北京时间）。执行模型：`opencode-go/deepseek-v4.1-flash`。执行环境：本机 `/workspace/kaoyan-countdown/`。

起点 `a56b9da`。改前核对本地与公网 `styles.css` 逐字节一致：第 1 项 `margin-top` 已是 `24px`，第 2 项页脚已是 `var(--ink-soft)` 且 `--ink-soft: #B4AFA6`，两项均保持不回退；仅第 3 项将 `.days` 的 `8.75rem` 改为 `9rem`。提交 `5eb8042`，已推送 `origin main`；GitHub Pages 对应该提交的构建状态为 `built`。

### 公网 CSS 原文（带缓存破坏参数重新拉取）

1）`.day-label-wrap` 的 `margin-top`：

```css
.day-label-wrap {
  display: block;
  margin-top: 24px;
  line-height: 1;
}
```

2）页脚「当前北京时间」次级色：

```css
.live-now {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 8px !important;
  color: var(--ink-soft);
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum" 1;
}

.live-now time {
  color: var(--ink-soft);
}
```

根变量原文为 `--ink-soft: #B4AFA6;`。浏览器计算值 `.live-now` 与 `.live-now time` 均为 `rgb(180, 175, 166)`，即 `#B4AFA6`。朱砂 `--cinnabar: #C65F45` 仍只用于「天」字与当前时间小点。

3）`.days` 字号：

```css
.days {
  position: relative;
  width: 2ch;
  height: 1em;
  overflow: hidden;
  color: var(--ink);
  font-size: clamp(9rem, 16vw, 13rem);
  font-weight: 400;
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum" 1;
  line-height: 1;
}
```

### 公网 main.js 复核

- 生产目标仍为 `var TARGET = new Date("2026-12-19T08:30:00+08:00");`。
- `scheduleTick()` 仍存在，`var delay = 1000 - (now % 1000);`，随后 `setTimeout(..., delay + 10)`；未回到 250ms `setInterval`。
- `visibilitychange` 与 `pageshow` 均先 `render(true)` 再 `scheduleTick()`，立即按 `Date.now()` 校准。
- 无 `setInterval`、无 demo/DEMO 演示开关、无外网 CDN/外部脚本；浏览器请求监听仅本站资源。
- 本地与公网 `main.js` SHA-256 均为 `2e34f58c1218347e08cf719fdd6e05d1b1f7d6ac9c366faf6f08fd94a4a2dcbb`；本地与公网 `styles.css` SHA-256 均为 `bef62f577580908f32160e8aef4555a462193f01969b455b3d68708081af9cf2`。

### 390 / 320 视口验证（公网页面）

headless Chrome 156，deviceScaleFactor=1，动画稳定后读取：

- 390×844：`scrollWidth 390 = innerWidth 390`；`.days` font-size `144px`，容器实际宽 `164.73px`，数字内容宽 `165px`，未撑破遮罩；时分秒仍为单行 flex 横排，未变 2×2。
- 320×568：`scrollWidth 320 = innerWidth 320`；`.days` font-size `144px`，容器与数字宽度同上；无横向滚动、无叠压、无溢出。
- 1440×900：`.days` font-size `208px`（clamp 上限 13rem），容器宽 `237.94px`，正常。

### 截图

公网页面截图保存在 `/workspace/kaoyan-countdown-shots/`：

```text
exact-live-desktop.png  （1440×900）
exact-live-390.png      （390×844）
exact-live-320.png      （320×568）
```

本地同条件截图另存为 `exact-desktop.png`、`exact-390.png`、`exact-320.png`。

### 当前北京时间与剩余读数抽查

同一轮公网读取：

```text
桌面 1440×900：当前北京时间 15:34:33，剩余 12 天 / 16:55:26
390×844：      当前北京时间 15:34:35，剩余 12 天 / 16:55:24
320×568：      当前北京时间 15:34:37，剩余 12 天 / 16:55:22
```

三档读数随时间连续递减，且与目标 `2026-12-19 08:30:00 +08:00` 的独立计算一致。

### 日切与「已开考」临时副本

只在 `/tmp/opencode/demo-rollover/` 与 `/tmp/opencode/demo-started/` 的副本中替换 `TARGET` 验证，未改生产文件：

- 日切副本：天数由 `1` 变为 `0`，同时 `#day-label` 带 `is-sinking` 且 `animation-name: day-sink`。
- 开考副本：标题「已开考」、`document.title = 已开考 · 2026 考研`、`body.is-started`、读数 `0 / 00:00:00`、aria-live「2026 年考研已开考。」，无负数。
- 测后已确认生产 `main.js` 目标仍为 `2026-12-19T08:30:00+08:00`，无演示开关残留。

### 结论与边界

三项精确值均已出现在公网 `styles.css` 原文中，可交视觉审核复验。真实 2026-12-19 08:30 日切与开考时刻未等待，仍以临时副本模拟，不声称已在真实时刻验证。

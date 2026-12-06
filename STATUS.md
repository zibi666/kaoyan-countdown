# 考研倒计时 ·「静笃」改版交付状态

## 结论

已按前端设计组「静笃」稿完成现网改版，并发布到原有 GitHub 仓库与同一 GitHub Pages。纯静态 HTML/CSS/JS，无构建步骤、无框架、无外网字体或 CDN。

- **公网 URL**：<https://zibi666.github.io/kaoyan-countdown/>
- **仓库地址**：<https://github.com/zibi666/kaoyan-countdown>
- **仓库可见性**：PUBLIC
- **Pages 配置**：source = `main` 分支 / 仓库根目录（`/`），`build_type: legacy`，HTTPS enforced
- **最终站点内容 commit**：`c08213952da0256f904fe6d5d4d2c59f802839db`
- **Pages 构建**：build `1436745683`，`status: built`，commit `c08213952da0256f904fe6d5d4d2c59f802839db`
- **构建时间**：created `2026-12-06T06:58:44Z` / updated `2026-12-06T06:59:00Z`，duration `16975ms`

本文档作为站点构建之后的说明文档提交；文档提交本身不改变任何站点资源。最新 `main` HEAD 以 `git log -1` 为准，线上站点资源仍由上述 `c082139` 决定。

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

- `c082139` — feat: 「静笃」改版——单列宋体版式与数位遮罩走时（**最终站点内容 commit**，Pages build `1436745683` 已 built）
- 本文档随后单独提交，不修改任何站点资源；站点内容仍由 `c082139` 决定。

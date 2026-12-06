# 考研倒计时 · 交付状态

## 结论

已完成并上线。纯静态站点，按北京时间（Asia/Shanghai，UTC+8）计算，GitHub Pages 状态 `built`。

- **公网 URL**：<https://zibi666.github.io/kaoyan-countdown/>
- **仓库地址**：<https://github.com/zibi666/kaoyan-countdown>
- **仓库可见性**：PUBLIC
- **Pages 配置**：source = `main` 分支 / 仓库根目录（`/`），非 docs、非 gh-pages
- **最终站点内容 commit**：`9de5577c82a0e8d8735003a24265076921a1fe1f`
- **首次发布 commit**：`27c62e2`（feat: 考研倒计时静态站点）
- **Pages 构建**：build `1436666762`，`status: built`，commit `9de5577c82a0e8d8735003a24265076921a1fe1f`

本任务由 OpenCode 模型 **opencode-go/deepseek-v4.1-flash** 完成。

---

## 做了什么

### 倒计时逻辑

目标时刻使用带明确偏移的绝对时刻，不使用访客本地时区：

```js
// main.js
var TARGET = new Date("2026-12-19T08:30:00+08:00");
var diff = TARGET.getTime() - Date.now();
var total = Math.floor(diff / 1000);
```

- 每小时/分/秒均补零到两位（天也补零到两位），每秒刷新（250ms 轮询 + 可见性恢复时立即重算）。
- 到达 `2026-12-19T08:30:00+08:00` 及之后：`diff <= 0`，数字归零为 `00 00 00 00`，文案切换为「开考了，加油」，页面标题变为「考研已开考 · 加油」，不会出现负数。
- 页面页脚说明计算方式，并显示由 `Intl.DateTimeFormat` + `timeZone: "Asia/Shanghai"` 生成的实时北京时间，用于直观确认时区。
- 目标时刻与访客时区无关：`Date` 的绝对毫秒值固定，页面中的北京时钟也强制使用 `Asia/Shanghai`。

### 设计与交互

- 冬夜冷蓝氛围：深色径向渐变、极淡极光、静态星点、Canvas 缓慢飘雪、轻微胶片颗粒。
- 大号细排数字为视觉中心，等宽数字（`tabular-nums`），渐变文字，细分隔线与小字标签。
- 全中文文案；标题和主标题为「考研倒计时」；目标信息胶囊显示「2026 年 12 月 19 日 08:30 · 北京时间 UTC+8」。
- 响应式：桌面为四列横排；≤760px 自动变为 2×2 网格，数字保持约 68px（390px 视口），不拥挤、不缩小到看不清。
- 尊重 `prefers-reduced-motion`：减少动态效果时停止飘雪与光晕动画。
- 无框架、无构建步骤、无外网 CDN；仅使用系统/CSS 字体栈，无 Google Fonts；所有资源相对路径引用。
- 仓库含 `.nojekyll`；包含本地 `favicon.svg`。

### 文件

```text
index.html      页面结构
styles.css      视觉、响应式、动画
main.js         倒计时、北京时间时钟、飘雪
favicon.svg     站点图标
.nojekyll       禁用 Jekyll
README.md       项目说明
STATUS.md       本文件
```

---

## 公网复核

复核时间：**2026-12-06 14:19（北京时间，UTC+8）**。

### 资源 HTTP 状态

使用 `curl -sL -o /dev/null -w "HTTP %{http_code} ..."` 逐项检查：

| URL | 状态码 | Content-Type | 大小 |
|---|---:|---|---:|
| <https://zibi666.github.io/kaoyan-countdown/> | **200** | text/html; charset=utf-8 | 2266 B |
| <https://zibi666.github.io/kaoyan-countdown/index.html> | **200** | text/html; charset=utf-8 | 2266 B |
| <https://zibi666.github.io/kaoyan-countdown/styles.css> | **200** | text/css; charset=utf-8 | 10920 B |
| <https://zibi666.github.io/kaoyan-countdown/main.js> | **200** | application/javascript; charset=utf-8 | 5974 B |
| <https://zibi666.github.io/kaoyan-countdown/favicon.svg> | **200** | image/svg+xml | 572 B |
| <https://zibi666.github.io/kaoyan-countdown/.nojekyll> | **200** | application/octet-stream | 0 B |

无字体文件（使用系统字体栈），因此无字体资源请求。

### 公网文件与本地一致性（SHA-256）

| 文件 | SHA-256 | 结果 |
|---|---|---|
| index.html | `64e2d7b638c5eb04e5741364655c923eac1bd0e5eec8392931da0bce1396a7b7` | 公网与本地一致 |
| styles.css | `f2980cc25fed89126ff63c6e6bf62189ab6e4a716b5babe2f530a8999d770f90` | 公网与本地一致 |
| main.js | `14fa27a08ada4fbe603b4aac3a7151a2cee4a3f82b1afe531523cdb45d1def6d` | 公网与本地一致 |
| favicon.svg | `c6110ddba8a336286441c4c6e39b5a61ef5b59c03930834c91552f9fb33201a2` | 公网与本地一致 |

### Pages 状态查询

```console
$ gh api repos/zibi666/kaoyan-countdown/pages --jq '{status,html_url,source,build_type,https_enforced}'
{"build_type":"legacy","html_url":"https://zibi666.github.io/kaoyan-countdown/","https_enforced":true,"source":{"branch":"main","path":"/"},"status":"built"}

$ gh api repos/zibi666/kaoyan-countdown/pages/builds/latest --jq '{status,commit,created_at,updated_at,url,duration}'
{"commit":"9de5577c82a0e8d8735003a24265076921a1fe1f","created_at":"2026-12-06T06:17:49Z","duration":18070,"status":"built","updated_at":"2026-12-06T06:18:07Z","url":"https://api.github.com/repos/zibi666/kaoyan-countdown/pages/builds/1436666762"}
```

结论：Pages 状态为 **built**，构建的就是最终站点 commit `9de5577`。

---

## 倒计时正确性核验（必做项）

### 核验时的北京时间与差值

- 核验时刻（Asia/Shanghai）：**2026-12-06 14:18:51**
- 目标时刻：**2026-12-19 08:30:00+08:00**（等价 UTC：`2026-12-19T00:30:00.000Z`）
- 绝对毫秒差：`1797640200000 - 1796537931984 = 1102268016 ms`
- 差值：**12 天 18 小时 11 分 08 秒**
- 页面同时刻 UI 读数：`12 / 18 / 11 / 08`，标签为 `天 / 时 / 分 / 秒`；页面北京时钟 `14:18:51`

### 核验方法 1：headless Chrome + CDP 读取页面真实运行值

用 Chrome DevTools Protocol 在公网页面执行（`Runtime.evaluate`），同一次调用内读取 `Date.now()`、目标绝对毫秒、DOM 中的四个数字：

```js
const target = new Date('2026-12-19T08:30:00+08:00');
const now = Date.now();
const diff = target.getTime() - now;
const total = Math.floor(diff / 1000);
return {
  nowBeijing: '2026-12-06 14:18:51',
  targetIsoWithOffset: '2026-12-19T08:30:00+08:00',
  targetUtcIso: target.toISOString(),
  targetMs: target.getTime(),
  nowMs: now,
  diffMs: diff,
  diffDays: Math.floor(total / 86400),
  diffHours: Math.floor((total % 86400) / 3600),
  diffMinutes: Math.floor((total % 3600) / 60),
  diffSeconds: total % 60,
  ui: Array.from(document.querySelectorAll('.value')).map(el => el.textContent)
};
```

实际输出（公网页面）：

```json
{
  "nowBeijingFull": "2026-12-06 14:18:51",
  "targetIsoWithOffset": "2026-12-19T08:30:00+08:00",
  "targetUtcIso": "2026-12-19T00:30:00.000Z",
  "targetMs": 1797640200000,
  "nowMs": 1796537931984,
  "diffMs": 1102268016,
  "diffDays": 12,
  "diffHours": 18,
  "diffMinutes": 11,
  "diffSeconds": 8,
  "ui": ["12", "18", "11", "08"],
  "labels": ["天", "时", "分", "秒"],
  "pageBeijingClock": "14:18:51",
  "lede": "距离 2026 年考研开考还有"
}
```

UI 读数与独立计算的 `12/18/11/08` 完全一致。

### 核验方法 2：Python 对同一绝对毫秒独立复算

```python
from datetime import datetime, timezone, timedelta
bj = timezone(timedelta(hours=8))
now_ms = 1796537931984          # 与 CDP 读取到的 Date.now() 相同
target = datetime(2026, 12, 19, 8, 30, 0, tzinfo=bj)
now = datetime.fromtimestamp(now_ms / 1000, bj)
diff = target - now
sec = int(diff.total_seconds())
print(now.isoformat(timespec="milliseconds"))
print(target.isoformat())
print(diff)
print(sec//86400, sec%86400//3600, sec%3600//60, sec%60)
```

输出：

```text
now(Asia/Shanghai) = 2026-12-06T14:18:51.984+08:00
target             = 2026-12-19T08:30:00+08:00
diff               = 12 days, 18:11:08.016000
days=12 hours=18 minutes=11 seconds=8
UI expected        = 12 / 18 / 11 / 08
```

### 核验方法 3：把浏览器时区改成纽约，确认目标不受访客时区影响

在同一页面通过 CDP `Emulation.setTimezoneOverride` 将浏览器时区设为 `America/New_York`：

- `Intl.DateTimeFormat().resolvedOptions().timeZone` → `America/New_York`
- 浏览器本地时间 → `Sun Dec 06 2026 01:18:54 GMT-0500`
- 页面北京时钟 → `14:18:5x`（仍为北京时间）
- 目标毫秒 → `1797640200000`（不变）
- 目标 UTC ISO → `2026-12-19T00:30:00.000Z`（不变）
- 倒计时 UI 仍为 `12 天 18 时 11 分`，秒数与绝对时间同步推进

说明页面脚本使用的是带 `+08:00` 的绝对时刻，而非访客本地时区。公网 `main.js` 中已确认：

```console
$ curl -sL https://zibi666.github.io/kaoyan-countdown/main.js | grep -n 'new Date("2026-12-19'
12:  var TARGET = new Date("2026-12-19T08:30:00+08:00");
```

### 核验方法 4：开考后分支

用一份目标时刻设为过去的临时副本（**未修改生产文件**）测试：

- `<title>` → `考研已开考 · 加油`
- 文案 → `开考了，加油`
- 四个数字 → `00 / 00 / 00 / 00`
- `<body class="is-started">`
- 无负数出现

---

## 浏览器与布局核验

使用 headless Chrome 156 打开公网页面，CDP 重载并监听 `Runtime.exceptionThrown`、`Log.entryAdded`、`Runtime.consoleAPICalled(type=error)`：

- **页面 JS 异常 / 控制台错误：`[]`（无）**
- 桌面 1440×913：`scrollWidth = 1440`，无横向溢出；四列 flex 布局；数字字号 150.4px。
- 移动端 390×844 @2x：`scrollWidth = 390`，无横向溢出；2×2 grid（两列各 175.5px）；数字字号 68.25px，清晰可读。
- 额外检查 320×700 视口，2×2 布局正常、页脚不溢出。
- 已查看桌面与移动端截图，视觉可接受；飘雪、极光、颗粒均不遮挡读数。

（Chrome 启动日志中的 D-Bus / GPU 系统提示属于容器环境噪声，页面自身无错误。）

---

## 发布过程与工具

1. 创建 `/workspace/kaoyan-countdown/`，写入 `index.html`、`styles.css`、`main.js`、`favicon.svg`、`.nojekyll`、`README.md`。
2. 本地 `python3 -m http.server` 预览，用 headless Chrome 读取 DOM 数字、截图、检查布局和控制台。
3. `git init -b main`，提交站点；`gh repo create zibi666/kaoyan-countdown --public --source=. --remote=origin`；`git push -u origin main`（首次推送成功，未遇到凭据错误）。
4. `gh api --method POST repos/zibi666/kaoyan-countdown/pages` 设置 Pages source 为 `main` / `/`。
5. 轮询 `gh api .../pages` 与 `.../pages/builds/latest`，状态由 `building` 变为 `built`。
6. 公网 `curl` 检查全部资源 200，校验 SHA-256 与本地一致。
7. CDP 复核倒计时、时区独立性、开考后分支、移动端布局与零控制台错误。

使用工具：`shell`、`curl`、`git 2.47.3`、`gh 2.103.0`、`Python 3.13.5`、`Node.js v24.22.1`、`Google Chrome 156.0.8078.47`（headless / CDP）。

未读取、打印或回传任何 token、auth.json、cookies 或密钥；未触发平台 Auto-review 拦截，无失败需要贴出。

---

## Commit 说明

- `27c62e2` — feat: 考研倒计时静态站点（北京时间 UTC+8）
- `9de5577` — style: 稳定秒数显示并优化窄屏页脚（**最终站点内容 commit**，Pages build `1436666762` 已 built）
- `STATUS.md` 作为随后的一笔文档提交推送，不修改任何站点资源。由于 Git 无法在文件内写入其自身提交的 SHA，如需查看最新 `main` HEAD，请以仓库 `git log -1` 为准；线上站点内容仍由上述 `9de5577` 决定。

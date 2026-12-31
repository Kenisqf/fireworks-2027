# 2027 跨年烟花夜 · 三场烟花秀合集

> 跨年夜放在桌面 / 手机上的烟花合集：**点开即放，不用安装，离线可用**。
> 首页是合集入口，点卡片进入三场风格完全不同的烟花秀。

在线（手机直接打开）：**https://kenisqf.github.io/fireworks-2027/**

---

## 三场烟花秀

| # | 名称 | 是什么 | 入口 |
|---|------|--------|------|
| 01 | **飞越 2027** | 无人机 FPV 第一视角的跨年烟火大会：30 秒卡点大秀（掠海 → 绕桥 → 俯冲穿心 → 2027 压轴 + 金色四尺玉）。单击放烟花、手势互动（食指指向 / 捏合四连发 / 握拳松开齐射）、可把手机相册里的照片直接插进快闪（存在本机，刷新还在）。 | `apps/fpv-2027/` |
| 02 | **盛典烟花** | 照片级 WebGL 烟花引擎，15 种花型（含 **金鱼烟花 `dragon_fish`**）、长曝光光轨、文字烟花、8 套配色、月夜电影场景。可把手机照片插进来当夜空，烟花在你的照片上绽放。 | `apps/grand-fireworks/examples/…` |
| 03 | **点哪放哪** | 经典 HTML5 Canvas 烟花模拟器：手指点屏幕任意处就升空炸开，12 种花弹、齐放 Finale、长曝光快门、音效。右下角「🖼 照片」可把手机相册照片铺在烟花下方当夜空。 | `apps/shell-sim/` |

### 盛典烟花里推荐的几场（首页卡片里有直达按钮）

- **我的照片烟花** `apps/grand-fireworks/examples/photo-fireworks.html` —— 本合集原创：从手机相册选 1～12 张照片铺满全屏当夜空（多张会轮播），金鱼烟花＋群花在你的照片上绽放；可切「金鱼＋群花 / 金鱼专场 / 压轴齐放」。刷新或下次打开照片还在。
- **金鱼烟花专场** `apps/grand-fireworks/examples/dragon-fish.html` —— 本合集原创的编排页：只放 `dragon_fish` 金鱼烟花，可切换「金鱼专场 / 金鱼＋群花 / 压轴齐放」，点屏幕任意处手动再放一朵；右侧「📷 插入照片」可把手机照片当夜空。
- **月夜地平线** `apps/grand-fireworks/examples/moonlit-horizon.html` —— 带配乐的电影感月夜场景（进入时先选「With sound / Without sound」）。
- **配色主题** `apps/grand-fireworks/examples/themes.html` —— 一屏换 8 套配色（Ice Blue / Ember Red / Neon Green …），同样支持「📷 插入照片」。
- **自动大秀** `apps/grand-fireworks/examples/default-show.html` —— 打开就自己放，同样支持「📷 插入照片」。
- **写句祝福放上天** `apps/grand-fireworks/examples/text-custom.html` —— 输入文字，用烟花把字放上天。
- **自定义工作台** `apps/grand-fireworks/examples/guided-builder.html` —— 进阶：自己调参数（电脑上体验更佳）。

> 更多原版示例都在 `apps/grand-fireworks/examples/` 里（`lucky.html`、`timed-show.html`、`timed-finale.html`、`contained.html`、`background.html`、`manual.html`、`fireworks-command/` 小游戏等），以及作者原版文档 `apps/grand-fireworks/index.html`。其中 `lucky.html` 也带「📷 插入照片」。

---

## 怎么用

### 电脑（本机桌面版）

1. 双击桌面快捷方式 **「跨年烟花」**（或合集文件夹里的 `一键启动.bat`）。
2. 脚本会自动找 Node.js → 在 `8093–8102` 里挑一个空闲端口起本地服务 → 打开浏览器进入合集首页。
3. 使用期间保留任务栏里最小化的 Node 窗口；要停止服务可双击 `停止服务.bat`，或直接关掉那个窗口。
4. 重复双击不会启动多个服务：检测到已在运行会直接复用并打开浏览器。

> 为什么要本地服务？「飞越 2027」用 ES Modules 和摄像头手势，浏览器要求页面必须从 http(s) 打开，不能直接双击 html 文件。

### 手机（直接打开）

- 手机浏览器 / 微信里打开：**https://kenisqf.github.io/fireworks-2027/**（或扫桌面上的 `手机扫码打开.png`）。
- iOS：Safari 打开后「分享 → 添加到主屏幕」；安卓：浏览器菜单「添加到主屏幕 / 桌面」，之后像 App 一样一点就开。
- 三个作品都按 390×844 的手机竖屏实测过；横屏也支持（「飞越 2027」横屏更震撼）。

### 小提示

- **声音**：浏览器要求必须由用户亲手点一下才允许出声，所以多数页面默认静音，进页面后点一下右上角的「开启声音 / 🔇 Sound」即可。
- **手势**：「飞越 2027」的手势识别需要授权摄像头，画面只在本机计算，不上传。
- **手机直接插照片（三个作品都支持）**：照片只存在你自己手机浏览器本地（IndexedDB），不上传任何服务器，刷新 / 下次打开自动还在，随时可一键移除或恢复默认：
  - **飞越 2027**：点底部「照片」按钮 → 菜单里点「换照片 · 手机相册」→ 从手机相册 / 拍照选图（最多 24 张，自动压缩成 ≤1280px 再上台）；菜单里的「恢复默认照片」可清掉自己的照片回到 12 张占位图。选完会提示「已插入 N 张照片，已存在本机」。
  - **盛典烟花**：「我的照片烟花」「金鱼烟花专场」页面的按钮在底部/右侧；「配色主题」「自动大秀」「每日手气(lucky)」页面在右侧中部悬浮「📷 插入照片 / ✕ 移除照片」按钮。照片铺满全屏当夜空，烟花在照片上方绽放；一次最多 12 张，多张每 8 秒柔和轮播。
  - **点哪放哪**：右下角「🖼 照片」按钮 → 从手机相册选 1 张，照片铺在烟花画布下方当夜空（烟花用 lighten 混合叠在照片上）；旁边的「✕ 移除」恢复黑色夜空。

---

## 目录结构

```
fireworks-2027/
├─ index.html                  ← 合集首页（暗夜金 · 手机自适应 · 自带轻量背景烟花）
├─ manifest.webmanifest        ← PWA 清单（可「添加到主屏幕」）
├─ favicon.ico / icon-*.png / apple-touch-icon.png
├─ serve.mjs                   ← 本地静态服务（零依赖，仅用 Node 内置模块）
├─ launch.ps1 / 一键启动.bat    ← 一键启动（找 Node → 挑端口 → 起服务 → 开浏览器）
├─ stop.ps1 / 停止服务.bat      ← 停止本地服务
├─ README.md / 使用说明.txt
├─ .github/workflows/pages.yml ← 推送到 main 即自动部署 GitHub Pages
└─ apps/
   ├─ fpv-2027/                ← 飞越 2027（flight-to-2027 原样保留，含 LICENSE 与作者署名）
   │  ├─ js/photoStore.js      ← [合集增强] 手机插图的本机仓库（IndexedDB）
   │  └─ js/photoMontage.js    ← [合集增强] 插图压缩 → 显示 + 存本机，及恢复默认
   ├─ grand-fireworks/         ← 盛典烟花（grand-fireworks-js，CDN 脚本已换成本地 dist/）
   │  ├─ dist/GrandFireworks.min.js
   │  ├─ examples/dragon-fish.html      ← 本合集原创「金鱼烟花专场」
   │  ├─ examples/photo-fireworks.html  ← 本合集原创「我的照片烟花（用手机照片当夜空）」
   │  ├─ examples/photo-sky.js          ← [合集增强] 「照片当夜空」手机插图脚本（照片层 + 选图 + 本机保存）
   │  └─ …
   └─ shell-sim/               ← 点哪放哪（Y1522/Fireworks）
      ├─ lib/                  ← 原外链的 3 个脚本（fscreen / Stage / MyMath）已本地化
      ├─ sounds/               ← 原外链的 9 个音效已本地化
      └─ photo-bg.js           ← [合集增强] 右下角「🖼 照片」手机插图（照片铺在烟花画布下方 + 本机保存）
```

## 相对上游做的改动（透明说明）

- **飞越 2027**：整体原样拷贝（保留 `LICENSE`、README、作者署名链接「by 吮指原味小p」）；只做了一处**合集增强**——手机端照片插入：新增 `js/photoStore.js`（IndexedDB），`photoMontage.js` / `main.js` / `index.html` / `css/style.css` 小改，使「换照片」选的照片压缩后存本机、刷新自动恢复，并在照片菜单里加了「恢复默认照片」。原有全部功能、画面与交互未删改。
- **盛典烟花**：把 18 个示例+文档页里指向 `cdn.jsdelivr.net` 的 `GrandFireworks.min.js` 换成本地 `dist/GrandFireworks.min.js`（断网/国内直连都能跑）；去掉 6.4MB 未使用的 `assets/not use`、测试与构建脚本；新增 `examples/dragon-fish.html`（金鱼烟花专场）；新增 `examples/photo-fireworks.html`（我的照片烟花）与 `examples/photo-sky.js`（照片当夜空手机插图），并在 `dragon-fish.html` / `default-show.html` / `themes.html` / `lucky.html` 末尾各加一行 `<script src="photo-sky.js">`（不改这些页面原有代码）；其余文件原样。
- **点哪放哪**：把 `index.html` 里来自 `s3-us-west-2.amazonaws.com` 的 3 个脚本（fscreen / Stage / MyMath）和 `script.js` 里的 9 个音效地址改成本地 `lib/` 与 `sounds/`；`Style.css` 末尾追加一行去默认边距的适配（原来画布右下会被裁掉 8px、底部留黑边）；新增 `photo-bg.js` 并在 `index.html` 末尾引入（右下角「🖼 照片」手机插图，不随菜单隐藏、不会误触发放烟花）。
- **新增**：合集首页、图标、启动器、手机扫码卡片、Pages 部署工作流。

## 版权与致谢（非商业个人分享）

- **飞越 2027** — flight-to-2027 by 吮指原味小p · <https://github.com/cccwinp/flight-to-2027> · **CC BY-NC-SA 4.0**（必须保留作者署名、禁止商用、二次分发需同协议）
- **盛典烟花** — Grand Fireworks JS by Travis MacDonald · <https://github.com/travisjmac/grand-fireworks-js> · **MIT License**
- **点哪放哪** — Fireworks by Y1522 · <https://github.com/Y1522/Fireworks> · 原仓库未声明许可证，此处仅作个人学习娱乐用途；原始灵感来自 Caleb Miller（Fireworks Simulator）
- 合集整理、金鱼专场页、照片烟花页、首页与部署：Kenisqf

如你是原作者并希望移除，联系即删。

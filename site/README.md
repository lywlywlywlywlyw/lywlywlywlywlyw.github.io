# 刘一苇 · 个人主页（纯静态改版）

这是基于原 Academic Pages 站点内容改版的纯静态个人主页：**纯 HTML + 原生 CSS + 少量原生 JS**，没有 Tailwind 构建步骤，也没有 React/Vue 等框架。直接上传到 GitHub Pages 即可运行。

原站的个人简介、研究兴趣、教育背景、实习经历、技能、竞赛、6 个项目、简历入口、GitHub / Kaggle / Email 联系方式均保留；原有 `/cv/`、`/resume`、`/about/`、`/about.html`、`/sitemap/` 路径也保留了。

> 两套风格的完整预览截图、深色/英文截图和简历打印 PDF 样例见仓库里的 `preview/` 目录（不参与部署）。

---

## 1. 目录结构

```text
site/
├─ index.html                 # 首页（Hero / 关于 / 项目 / 联系）
├─ cv/index.html              # 简历页，对应 /cv/
├─ about/index.html           # /about/ → / 的跳转
├─ about.html                 # /about.html → / 的跳转
├─ resume/index.html          # /resume/ → /cv/ 的跳转
├─ resume.html                # /resume.html → /cv/ 的跳转
├─ sitemap/index.html         # /sitemap/ 页面
├─ 404.html                   # GitHub Pages 自定义 404
├─ assets/
│  ├─ css/base.css            # 设计变量、组件、打印样式
│  ├─ js/main.js              # 语言 / 主题切换、滚动动画、打印
│  └─ img/                    # 头像、WebP/JPG、favicon、manifest
├─ robots.txt
├─ sitemap.xml
├─ .nojekyll                  # 告诉 GitHub Pages 不要用 Jekyll 处理
└─ README.md
```

> 旧 Jekyll / Academic Pages 代码仍保留在仓库根目录（`_pages/`、`_sass/` 等），**不会被打包发布**，只作对照和内容备份。新站点是独立的 `site/` 目录。

---

## 2. 风格

站点已定稿为 **Minimal** 风格：干净的技术博客风，暖白底 + 低饱和墨绿；顶部导航、单栏内容、大字号姓名、右侧竖幅头像、卡片式项目，带完整的浅色 / 深色模式和移动端适配。

> 最初的 Style B（Editorial）只是备选方案，现已彻底移除，不再有切换按钮；`preview/` 里仍保留当时的 Style B 截图和打印样例，仅作记录。

---

## 3. 本地预览

不需要安装任何依赖，在 `site/` 目录启动一个静态服务器即可（推荐，保证 `/cv/`、`/about/` 等路径和线上一致）：

```bash
cd site
python -m http.server 8000
# 打开 http://localhost:8000/
```

也可以用 `npx serve site`、VS Code Live Server 等任意静态服务器。直接双击 `index.html` 也能看，但目录型链接（`cv/`、`resume/`）在 `file://` 下行为会不同。

---

## 4. 部署到 GitHub Pages（简短注意事项）

1. 确认仓库的 **Settings → Pages → Build and deployment → Source** 是 **GitHub Actions**（原站就是 Actions 部署，无需改动）。
2. 把本仓库改动 `git add`、`git commit`、`git push` 到 `master`。
3. 工作流 `.github/workflows/pages.yml` 会自动把 `site/` 目录作为静态站点发布；不需要 Ruby、Node、Jekyll 构建。
4. 在仓库 **Actions** 页确认 `Deploy static site to Pages` 成功，通常 1–2 分钟即可访问 `https://lywlywlywlywlyw.github.io/`。
5. 不要同时保留旧的 `jekyll.yml`：它会继续构建旧 Jekyll 站点并覆盖新站。新工作流已经替换掉它。
6. 如果以后改绑自定义域名，需要在 Pages 设置里配置，并在 `site/` 下新增 `CNAME` 文件；同时替换 `index.html`、`cv/index.html`、`about/`、`resume/`、`sitemap/`、`sitemap.xml`、`robots.txt` 里的 `lywlywlywlywlyw.github.io` 地址。
7. 当前是用户主页仓库（`用户名.github.io`），所以使用相对路径 + 根路径；如果以后放到子路径仓库，`about/`、`resume/` 里的绝对跳转 `/`、`/cv/` 需要改成带仓库前缀。

> 想继续用“Deploy from a branch”也可以，但需要把 `site/` 里的文件移到仓库根目录，或把仓库 Pages 的发布目录设为 `/docs` 并同步文件；当前默认走 Actions，最省事。

---

## 5. 需要替换成你自己信息的位置

源码里所有需要改的地方都用注释标了 **`【这里替换成你自己的信息】`**，可以直接全局搜索：

| 位置 | 文件 | 说明 |
| --- | --- | --- |
| 姓名 / 身份 / 简介 / 邮箱 | `index.html`、`cv/index.html` | 搜索 `刘一苇`、`Yiwei Liu`、`yl889@sussex.ac.uk` |
| 头像 | `assets/img/profile.jpg`、`profile.webp` | 当前是 4:5 竖图（720×1196），可替换为任意 4:5 图片；**记得两个格式一起换**，或删掉 `<source>` 只留 JPG |
| 社交链接 | `index.html` | 搜索 `github.com/lywlywlywlywlyw`、`kaggle.com/evansussex` |
| 首页项目卡片 | `index.html` | 搜索 `project-card`，共 6 张；标题/描述有中英两套 |
| 简历内容 | `cv/index.html` | 教育、实习、技能、获奖、项目；中英双语段落一一对应 |
| 博客入口 | `index.html` | 搜索 `博客入口`，原站没有真实博客链接，默认是注释掉的，填好 URL 后取消注释即可 |
| 个人简历 PDF | — | 没有现成 PDF 文件，所以简历页提供「打印 / 导出 PDF」按钮，用浏览器打印即可；如已有 PDF，可放到 `site/files/` 并把按钮改成下载链接 |
| 404 文案 | `404.html` | 搜索 `【这里替换成你自己的信息】` |
| 站点域名 | `index.html`、`cv/index.html`、`sitemap.xml`、`robots.txt` | 替换 `lywlywlywlywlyw.github.io` |

> **关于博客链接**：我检查了原站代码与已发布页面，未发现真实博客地址（只有模板自带的示例文章和隐藏的 `/year-archive/`）。所以没有编造链接；首页联系区预留了注释位置。

---

## 6. 内容保留与微调说明

**保留的原站内容：**

- 首页：个人简介（中/英）、6 个研究兴趣、当前关注、CV 快速入口（保留了原「快速入口」提示语）；
- 侧栏信息：头像、姓名、代词、身份、所在地、学校、Email、GitHub、Kaggle；
- 简历：研究兴趣、教育背景（2 段）、实习经历（2 段）、技能（7 个标签 + 8 条说明）、竞赛获奖（3 项）、项目经历（6 个，含完整描述）；
- 跳转：`/cv/`、`/resume`、`/about/`、`/about.html`、`/sitemap/`；外链仍为原来的 GitHub、Kaggle 与邮箱地址。

**做过的小调整（如不需要可回退）：**

- 英文简介里的 `Computer Vision、atural Language Processing` 修正为 `Computer Vision, Natural Language Processing`；
- 原简历部分中文条目比英文详细，我为保持双语信息一致，补译了少量英文短句（如 Coze 项目的第二条、Dify 项目的第二条、GitHub 协作经验、电商项目的渠道类型说明）；
- 简历页的「更新于 2026.01」取自原站最后一次内容提交时间（2026-01-08），后面你更新内容时记得同步；
- 原站首页标题「欢迎来到我的学术网站」改成了更现代的「姓名 + 身份」首屏；个人简介正文原样保留；
- 「目前就读于……」按原文保留，如果现在已经毕业/入学状态变化，记得手动更新；
- 新增了一个简短的「联系我」区块（通用文案，可自由改）；
- 首页项目卡片会跳到简历页对应的项目锚点（`cv/#project-1` … `cv/#project-6`），不是外部链接；
- 没有引入任何外部字体、图标库、统计脚本或 CDN 请求，加载只需要本地 HTML/CSS/JS 和一张头像图。

---

## 7. 自定义设计

- 颜色、字号、圆角、间距：见 `assets/css/base.css` 顶部 `:root` 与 `html[data-theme="dark"]`。
- 默认语言：HTML 里是 `data-lang="zh"`；如需默认英文改成 `data-lang="en"` 并同步 `lang="en"`。
- 默认主题：HTML 里是 `data-theme="light"`；默认跟随系统深色可自行加一段 `matchMedia('(prefers-color-scheme: dark)')` 判断。
- 改默认值后，旧访客浏览器里可能还存着之前的 `lang` / `theme` 偏好（`localStorage`）；清一下站点数据或改 key 名称即可。`?lang=en&theme=dark` 这类 URL 参数可以临时覆盖并写入偏好。
- 语言切换文案：`assets/js/main.js` 的 `updateUi()`。
- 动效：首页 `.reveal` 的淡入由 `initReveal()` 控制，已自动尊重 `prefers-reduced-motion`；项目卡片 hover 在 `.project-card`。
- 打印简历：`base.css` 末尾 `@media print`，简历页按钮调用 `window.print()`。

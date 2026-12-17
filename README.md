# pixiv · 王鹏宇视觉灵感创作社区（高级网页设计 I 期末大作业）

- **作者**：王鹏宇
- **学号**：24001010218
- **院校**：大连东软信息学院 · 高级网页设计 I
- **技术栈**：原生 HTML5 + CSS3 + JavaScript (ES6+) + Supabase (PostgreSQL + RLS + RPC) + 本地化 ECharts 5 + 本地化 Iconfont 矢量字体图标
- **严格遵循**：无 Vue/React/jQuery/Bootstrap，无任何在线 CDN 依赖（所有 JS 库、字体图标与图片素材均已本地存储于 `frontend/` 下），无 `node_modules` 目录。

---

## 一、项目目录结构

```text
24001010218-王鹏宇-高级网页设计/
├── AGENTS.md                  # 项目开发规范与命名约定
├── README.md                  # 项目说明与本地运行步骤
├── wangpengyu_prompt.md       # AI 提示词全记录（追加写入）
├── wang_database.md           # 数据库建表、RLS、RPC 与测试数据 SQL 文档（追加写入）
└── frontend/
    ├── index.html             # 首页（仿 Pixiv PC 端发现页）
    ├── discover.html          # 插画广场栏目列表页（分类/风格/比例/排序/分页）
    ├── ranking.html           # 作品排行榜（今日/本周/本月/新锐榜）
    ├── search.html            # 搜索与 20 热门标签云页
    ├── creators.html          # 画师广场与创作者主页 (?uid=)
    ├── detail.html            # 作品详情页（支持 ?id= 本地详情与 ?pid= 镜像作品详情）
    ├── mirror.html            # Pixiv 实时镜像访问站（排行榜/安全检索/PID直达/一键收录）
    ├── submit.html            # 创作者投稿发布与 Pixiv Sketch Canvas 涂鸦画板
    ├── login.html             # 前台用户登录页
    ├── register.html          # 前台用户注册页
    ├── profile.html           # 个人中心（收藏夹/投稿/关注/浏览历史/资料设置）
    ├── admin_login.html       # 后台管理员登录与注册页
    ├── admin.html             # 后台管理控制台（未登录拦截 + ECharts 仪表盘 + 4实体 CRUD）
    ├── css/
    │   ├── wang_style.css
    │   └── wang_animations.css
    ├── js/
    │   ├── wang_supabase.min.js  # 本地化的 @supabase/supabase-js v2 UMD
    │   ├── wang_echarts.min.js   # 本地化的 ECharts 5 图表库
    │   ├── wang_supabase.js      # Supabase 接口封装（统一 console.log / console.error）
    │   ├── wang_canvas.js        # Canvas 樱花/星尘粒子动画 + Sketch 涂鸦画板
    │   ├── wang_common.js        # 公共导航壳层、onscroll、搜索历史、浏览历史、卡片渲染
    │   └── wang_*.js             # 各页面专属逻辑脚本
    ├── fonts/
    │   ├── wang_iconfont.css     # 自定义 wang_icon_* 矢量图标样式
    │   ├── wang_iconfont.woff2
    │   ├── wang_iconfont.woff
    │   └── wang_iconfont.ttf
    └── images/
        ├── artworks/             # 20 张本地高清插画作品 (wang_art_01 ~ wang_art_20)
        ├── avatars/              # 20 张本地画师头像 (wang_avatar_01 ~ wang_avatar_20)
        └── banners/              # 4 张本地主题横幅 (wang_banner_01 ~ wang_banner_04)
```

---

## 二、本地运行步骤

1. **方式一（推荐）：一键双击启动**
   - 直接双击项目根目录下的 `wang_start.bat`，脚本会自动检测空闲端口（默认从 `8218` 起）、优先调用 Python 3（若未安装则自动回退到 Node.js 内置静态服务器）启动服务，并自动打开默认浏览器访问首页。
2. **方式二：手动命令行启动**
   - 确保本地已安装 Python 3（或 Node.js / VS Code Live Server），打开终端进入 `frontend/` 目录：
   ```powershell
   cd "e:\24001010218-王鹏宇-高级网页设计\frontend"
   python -m http.server 8218
   ```
3. 在浏览器中打开：
   - 前台首页：`http://127.0.0.1:8218/index.html`
   - 后台管理系统：`http://127.0.0.1:8218/admin_login.html`（直接访问 `admin.html` 时若未登录将被自动拦截）
4. 打开浏览器开发者工具（F12 -> Console），可实时查看所有 Supabase 请求的返回 JSON 与错误日志。

---

## 三、测试账号信息（均在数据库中真实加密落库）

| 角色 | 用户名 | 密码 | 说明 |
| :--- | :--- | :--- | :--- |
| **管理员** | `admin_wang` | `Wang123456!` | 可登录 `admin_login.html` 与 `admin.html` 操作仪表盘及 4 实体 CRUD |
| **认证画师** | `hoshino_eri` | `Wang123456!` | 可登录前台进行投稿、点赞、收藏、关注与评论 |
| **普通成员** | `mei_viewer` | `Wang123456!` | 拥有多条收藏夹与关注画师示例数据 |
| **管理员注册邀请码** | — | `PIXIV2026` | 在 `admin_login.html` 切换到“管理员注册”时使用 |

---

## 四、核心亮点与评分项覆盖说明

1. **页面数量与层级**：前台共 **11 个独立页面**（含首页、列表页、URL `?id=`/`?pid=` 详情页、Pixiv 镜像直连站 `mirror.html`、登录页、注册页、个人中心、排行榜、搜索页、画师广场、投稿页），另独立建设 `admin_login.html` 与 `admin.html` 后台管理页面。
2. **双数据源与 Pixiv 实时镜像**：默认以 Pixiv 实时镜像源模式启动（覆盖首页推荐/排行/特辑轮播/人气标签/推荐画师三连图、`discover.html` 发现与作品栏目广场、`ranking.html`、`search.html`、`creators.html` 及 `mirror.html`），通过 Supabase Edge Function `wang-pixiv-mirror`（v2）与 `i.pixiv.re / i.pixiv.nl` 实时拉取全年龄 Pixiv 作品、画师头像与多页分镜；同时支持点击顶部「数据源切换」按钮随时切回纯本地 20 条/表 Supabase 静态资源模式（镜像异常时亦自动回退）。
2. **纯本地化静态资源**：所有图片（44 张本地艺术图/头像/横幅）、图标字体（`wang_iconfont` 多达 50+ 处调用）、第三方库（`wang_supabase.min.js`、`wang_echarts.min.js`）全部本地加载。
3. **JS 效果与动画**：涵盖轮播图、Tab 选项卡、`window.onscroll` 导航吸顶与回到顶部、`localStorage` 浏览/搜索/点赞历史、表单实时校验、关键词与标签云过滤、原图灯箱缩放，以及 HTML5 `<canvas>` 粒子/涂鸦画板、`transition` 悬停微动、`@keyframes` 关键帧动画。
4. **Supabase 真实后台与拦截机制**：8 张业务表（`wang_pixiv_users` / `credentials` / `sessions` / `artworks` / `tags` / `comments` / `collections` / `follows`），每表均含 **20 条有意义的真实模拟数据**；后台管理接口通过 Postgres `wang_fn_require_admin` 校验 `x-wang-token` 会话令牌，未登录访问直接被数据库与前端双重拦截。

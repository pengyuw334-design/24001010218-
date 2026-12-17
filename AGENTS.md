# AGENTS.md

## 项目结构与技术栈
- 前端：`frontend/` 目录
  - 原生 HTML、CSS、JavaScript
  - 目录结构：`frontend/` 下建 `css/`、`js/`、`fonts/`、`images/` 子目录；
    `fonts/` 存放 iconfont 图标文件（如果有）
- 后台和数据库使用 Supabase，CDN 资源全部下载到本地（禁止在线引入任何第三方库 CDN），每个表里有 20 条有意义的模拟数据。
- 所有网站修改和前端源代码文件都在 `frontend/` 目录下，数据库操作使用 Supabase MCP。

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 `wang_` 开头
- 每个代码文件头部必须包含注释块：
  `姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}`

## 记录文件（一律追加写入，禁止覆盖已有内容）
- `wangpengyu_prompt.md`（项目根目录）：每次向 AI 发出开发指令后，追加记录：`时间 | 提示词全文 | 大模型名称`
- `wang_database.md`（项目根目录）：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT）

## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` / `console.error`）；
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；文件名包含 `detail` 的页面除外。

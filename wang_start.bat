@echo off
chcp 65001 >nul
:: 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-12-07 | 大模型：Gemini 4 Hydrogen
setlocal EnableExtensions

title pixiv - 王鹏宇 (24001010218) 一键启动服务

cd /d "%~dp0"
set "WANG_ROOT_DIR=%~dp0"
set "WANG_FRONTEND_DIR=%WANG_ROOT_DIR%frontend"

if not exist "%WANG_FRONTEND_DIR%\index.html" (
    echo [错误] 未找到前端入口文件："%WANG_FRONTEND_DIR%\index.html"
    echo 请确认本批处理文件位于项目根目录，且与 frontend 文件夹同级。
    if not "%WANG_NO_PAUSE%"=="1" pause
    exit /b 1
)

:: 从 8218 开始自动探测空闲端口 (8218 - 8238)
set "WANG_PORT="
for /L %%P in (8218,1,8238) do (
    netstat -ano -p tcp | findstr /R /C:":%%P .*LISTENING" >nul 2>nul
    if errorlevel 1 (
        set "WANG_PORT=%%P"
        goto :wang_port_found
    )
)

:wang_port_found
if not defined WANG_PORT set "WANG_PORT=8218"

set "WANG_URL=http://127.0.0.1:%WANG_PORT%/index.html"
set "WANG_ADMIN_URL=http://127.0.0.1:%WANG_PORT%/admin_login.html"

echo ====================================================================
echo   pixiv · 王鹏宇视觉灵感创作社区 (学号: 24001010218)
echo ====================================================================
echo   前端目录 : "%WANG_FRONTEND_DIR%"
echo   前台首页 : %WANG_URL%
echo   后台登录 : %WANG_ADMIN_URL%
echo   测试账号 : admin_wang / Wang123456!  (或画师 hoshino_eri)
echo --------------------------------------------------------------------
echo   提示: 服务就绪后将自动打开浏览器，按 Ctrl+C 或关闭本窗口即可停止服务。
echo ====================================================================
echo.

:: 按优先级检测可用 HTTP 服务运行环境：python -> py -3 -> node
if /I "%WANG_FORCE_RUNNER%"=="node" goto :wang_check_node

python -c "import http.server" >nul 2>nul
if not errorlevel 1 goto :wang_run_python

py -3 -c "import http.server" >nul 2>nul
if not errorlevel 1 goto :wang_run_py3

:wang_check_node
node -v >nul 2>nul
if not errorlevel 1 goto :wang_run_node

echo [错误] 未检测到可用的 Python 3 或 Node.js 运行环境。
echo 请先安装 Python 3 (推荐) 或 Node.js 后再次双击运行。
if not "%WANG_NO_PAUSE%"=="1" pause
exit /b 1

:wang_run_python
echo [启动引擎] Python 3 http.server (端口 %WANG_PORT%)
call :wang_open_browser
python -m http.server %WANG_PORT% --bind 127.0.0.1 --directory "%WANG_FRONTEND_DIR%"
goto :wang_end

:wang_run_py3
echo [启动引擎] py -3 http.server (端口 %WANG_PORT%)
call :wang_open_browser
py -3 -m http.server %WANG_PORT% --bind 127.0.0.1 --directory "%WANG_FRONTEND_DIR%"
goto :wang_end

:wang_run_node
echo [启动引擎] Node.js 内置静态服务器 (端口 %WANG_PORT%)
call :wang_open_browser
set "WANG_NODE_ROOT=%WANG_FRONTEND_DIR%"
set "WANG_NODE_PORT=%WANG_PORT%"
node -e "const http=require('http'),fs=require('fs'),path=require('path');const root=path.resolve(process.env.WANG_NODE_ROOT),port=Number(process.env.WANG_NODE_PORT);const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.json':'application/json; charset=utf-8'};http.createServer((req,res)=>{let p=(req.url||'/').split('?')[0];if(p==='/')p='/index.html';const full=path.resolve(root,'.'+decodeURIComponent(p));if(full!==root&&!full.startsWith(root+path.sep)){res.writeHead(403);return res.end('Forbidden');}fs.readFile(full,(err,buf)=>{if(err){res.writeHead(404);return res.end('Not Found');}const ext=path.extname(full).toLowerCase();res.writeHead(200,{'Content-Type':mime[ext]||'application/octet-stream'});res.end(buf);});}).listen(port,'127.0.0.1',()=>console.log('Node HTTP listening at http://127.0.0.1:'+port));"
goto :wang_end

:wang_open_browser
if "%WANG_NO_BROWSER%"=="1" goto :eof
start "wang_open_browser" /min cmd /c "ping -n 2 127.0.0.1 >nul && start %WANG_URL%"
goto :eof

:wang_end
echo.
echo [停止] 本地静态服务已退出。
if not "%WANG_NO_PAUSE%"=="1" pause

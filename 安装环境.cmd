@echo off
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
    echo 请先安装Node.js
    pause
    exit /b 1
)

call npm install

if errorlevel 1 (
    echo 依赖安装失败
    pause
    exit /b 1
)

echo 环境安装完成
pause
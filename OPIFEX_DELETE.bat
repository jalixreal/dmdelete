@echo off
chcp 65001 >nul 2>&1
title OPİFEX DELETE - Discord DM Mesaj Silici
node "%~dp0opifex_delete.js"
pause

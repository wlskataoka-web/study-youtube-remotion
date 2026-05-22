@echo off
setlocal
chcp 65001 >nul

cd /d "%~dp0\.."

git add -N .
if not "%ERRORLEVEL%"=="0" exit /b %ERRORLEVEL%

git diff > codex-diff.txt
if not "%ERRORLEVEL%"=="0" exit /b %ERRORLEVEL%

for %%A in (codex-diff.txt) do set "DIFF_SIZE=%%~zA"
if "%DIFF_SIZE%"=="0" (
  echo 差分なし
  exit /b 0
)

claude -p "docs/prompts/claude-diff-review.md の指示に従って、以下の git diff だけをレビューしてください。最初はファイル編集せず、問題点だけを指摘してください。" < codex-diff.txt > claude-review.md
if not "%ERRORLEVEL%"=="0" exit /b %ERRORLEVEL%

notepad claude-review.md

endlocal

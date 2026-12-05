@echo off
rem Longplay CLI wrapper for Windows (cmd / PowerShell: .\longplay ...).
set PYTHONUTF8=1
"%~dp0.venv\Scripts\python.exe" "%~dp0tools\longplay.py" %*

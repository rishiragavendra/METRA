@echo off
setlocal EnableDelayedExpansion

title NAWI SMARTTEST — One-Click Launcher

echo.
echo  ======================================================================
echo   NAWI SMARTTEST — OIML R 76 Metrology Platform
echo   SIH26035 — One-Click Launcher (Docker + Local Auto-Fallback)
echo  ======================================================================
echo.

set "SCRIPT_DIR=%~dp0"
cd /d "%SCRIPT_DIR%"

:: ─────────────────────────────────────────────────────────────────────────
:: STEP 1 — Check Docker Availability
:: ─────────────────────────────────────────────────────────────────────────
echo  [1/4] Checking runtime environment...

set "USE_DOCKER=0"
where docker >nul 2>&1
if not errorlevel 1 (
    docker info >nul 2>&1
    if not errorlevel 1 (
        set "USE_DOCKER=1"
        echo        Docker Desktop is running. Using Docker Compose mode.
    ) else (
        echo        Docker CLI found but daemon not responding.
        echo        Attempting to start Docker Desktop...
        
        set "DOCKER_EXE="
        if exist "%ProgramFiles%\Docker\Docker\Docker Desktop.exe" (
            set "DOCKER_EXE=%ProgramFiles%\Docker\Docker\Docker Desktop.exe"
        ) else if exist "%LocalAppData%\Docker\Docker Desktop.exe" (
            set "DOCKER_EXE=%LocalAppData%\Docker\Docker Desktop.exe"
        )
        
        if defined DOCKER_EXE (
            start "" "!DOCKER_EXE!"
            echo        Waiting for Docker to become ready (up to 30s)...
            set /a DWAIT=0
            :DOCKER_POLL
            docker info >nul 2>&1
            if not errorlevel 1 (
                set "USE_DOCKER=1"
                echo        Docker Desktop started successfully.
                goto DOCKER_DECIDED
            )
            if !DWAIT! GEQ 30 goto DOCKER_FALLBACK
            set /a DWAIT+=5
            timeout /t 5 /nobreak >nul
            goto DOCKER_POLL
        )
        :DOCKER_FALLBACK
        echo        Docker Desktop not active. Falling back to native local mode.
    )
) else (
    echo        Docker not found on PATH. Falling back to native local mode.
)

:DOCKER_DECIDED

:: ─────────────────────────────────────────────────────────────────────────
:: DOCKER COMPOSE MODE
:: ─────────────────────────────────────────────────────────────────────────
if "!USE_DOCKER!"=="1" (
    echo.
    echo  [2/4] Starting Docker Compose containers...
    docker compose down --remove-orphans >nul 2>&1
    docker compose up -d --build
    if errorlevel 1 (
        echo.
        echo  [WARNING] Docker compose failed. Switching to native local mode...
        goto LOCAL_MODE
    )
    
    echo.
    echo  [3/4] Waiting for backend and database health...
    set /a WAIT=0
    :DOCKER_BACKEND_WAIT
    powershell -Command "$r = try { (Invoke-WebRequest -Uri 'http://localhost:8000/' -UseBasicParsing -TimeoutSec 3).StatusCode } catch { 0 }; exit ($r -eq 200 ? 0 : 1)" >nul 2>&1
    if not errorlevel 1 goto DOCKER_BACKEND_OK
    if !WAIT! GEQ 120 (
        echo        [WARNING] Backend taking longer than expected. Continuing...
        goto DOCKER_FRONTEND_WAIT
    )
    set /a WAIT+=5
    timeout /t 5 /nobreak >nul
    echo        Waiting for backend... (!WAIT!s)
    goto DOCKER_BACKEND_WAIT

    :DOCKER_BACKEND_OK
    echo        Backend is healthy.

    :DOCKER_FRONTEND_WAIT
    echo.
    echo  [4/4] Waiting for frontend availability...
    set /a WAIT=0
    :DOCKER_FRONTEND_POLL
    powershell -Command "$r = try { (Invoke-WebRequest -Uri 'http://localhost:3000/' -UseBasicParsing -TimeoutSec 3).StatusCode } catch { 0 }; exit ($r -eq 200 ? 0 : 1)" >nul 2>&1
    if not errorlevel 1 goto LAUNCH_COMPLETE
    if !WAIT! GEQ 180 (
        echo        [WARNING] Frontend build taking longer than expected.
        echo        Opening browser — please refresh after 30 seconds if needed.
        goto LAUNCH_COMPLETE
    )
    set /a WAIT+=5
    timeout /t 5 /nobreak >nul
    echo        Waiting for frontend... (!WAIT!s)
    goto DOCKER_FRONTEND_POLL
)

:: ─────────────────────────────────────────────────────────────────────────
:: NATIVE LOCAL MODE (Python Backend + Next.js Frontend)
:: ─────────────────────────────────────────────────────────────────────────
:LOCAL_MODE
echo.
echo  ======================================================================
echo   RUNNING IN NATIVE LOCAL MODE (No Docker Required)
echo  ======================================================================
echo.

:: Free any stale processes on 8000 and 3000
powershell -Command "
Get-Process -Id (Get-NetTCPConnection -LocalPort 8000 -ErrorAction SilentlyContinue).OwningProcess -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue).OwningProcess -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
" >nul 2>&1

echo  [2/4] Starting FastAPI Backend (SQLite + OIML R76 Rules Engine)...
start "NAWI Backend (Port 8000)" /min cmd /c "cd /d "%SCRIPT_DIR%backend" && python -m uvicorn app.main:app --port 8000 --reload"

echo  [3/4] Starting Next.js Frontend (Port 3000)...
start "NAWI Frontend (Port 3000)" /min cmd /c "cd /d "%SCRIPT_DIR%frontend" && npm run dev"

echo.
echo  [4/4] Waiting for services to initialize...

set /a WAIT=0
:LOCAL_BACKEND_WAIT
powershell -Command "$r = try { (Invoke-WebRequest -Uri 'http://localhost:8000/' -UseBasicParsing -TimeoutSec 2).StatusCode } catch { 0 }; exit ($r -eq 200 ? 0 : 1)" >nul 2>&1
if not errorlevel 1 goto LOCAL_BACKEND_OK
if !WAIT! GEQ 60 (
    echo        Backend starting up...
    goto LOCAL_FRONTEND_WAIT
)
set /a WAIT+=3
timeout /t 3 /nobreak >nul
echo        Waiting for backend... (!WAIT!s)
goto LOCAL_BACKEND_WAIT

:LOCAL_BACKEND_OK
echo        Backend is online at http://localhost:8000

:LOCAL_FRONTEND_WAIT
set /a WAIT=0
:LOCAL_FRONTEND_POLL
powershell -Command "$r = try { (Invoke-WebRequest -Uri 'http://localhost:3000/' -UseBasicParsing -TimeoutSec 2).StatusCode } catch { 0 }; exit ($r -eq 200 ? 0 : 1)" >nul 2>&1
if not errorlevel 1 goto LAUNCH_COMPLETE
if !WAIT! GEQ 90 (
    echo        Frontend starting up...
    goto LAUNCH_COMPLETE
)
set /a WAIT+=3
timeout /t 3 /nobreak >nul
echo        Waiting for frontend... (!WAIT!s)
goto LOCAL_FRONTEND_POLL

:: ─────────────────────────────────────────────────────────────────────────
:: LAUNCH COMPLETE
:: ─────────────────────────────────────────────────────────────────────────
:LAUNCH_COMPLETE
echo.
echo  ======================================================================
echo.
echo   NAWI SMARTTEST IS READY AND RUNNING
echo.
echo   Dashboard:      http://localhost:3000
echo   Edge Cases:     http://localhost:3000/edge-cases
echo   API Docs:       http://localhost:8000/docs
echo   Health Check:   http://localhost:8000/
echo.
echo   To stop all services:
echo     - If Docker: run 'docker compose down'
echo     - If Local: close the minimized backend and frontend command windows
echo.
echo  ======================================================================
echo.

start "" http://localhost:3000

echo  Press any key to close this launcher window.
echo  (Services will continue running in the background.)
pause >nul

endlocal

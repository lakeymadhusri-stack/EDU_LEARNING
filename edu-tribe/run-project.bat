@echo off
set "PROJECT_ROOT=%~dp0"

start "EDU TRIBE Backend" /D "%PROJECT_ROOT%backend" cmd /k "npm run dev"
start "EDU TRIBE Frontend" /D "%PROJECT_ROOT%frontend" cmd /k "npm run dev"

echo.
echo Keep both terminal windows open while using the app.
echo Open http://localhost:5173 after both servers start.
echo If the backend reports a MongoDB error, start the MongoDB service first.

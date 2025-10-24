@echo off
echo Starting Firebase Emulators Test...
echo.

echo Checking if emulators are running...
netstat -an | findstr "8080\|9099"

echo.
echo Starting Firebase emulators...
firebase emulators:start --only auth,firestore

pause


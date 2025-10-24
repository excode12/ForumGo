@echo off
echo Starting Firebase Emulators...
echo.
echo This will start:
echo - Auth Emulator on port 9099
echo - Firestore Emulator on port 8080
echo - Storage Emulator on port 9199
echo - Emulator UI on port 4000
echo.
echo Press Ctrl+C to stop the emulators
echo.

firebase emulators:start


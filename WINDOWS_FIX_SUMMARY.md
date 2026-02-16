# Windows Docker Fix Summary

## ✅ Changes Made

### 1. Removed Obsolete `version:` from docker-compose.yml
**File**: `docker-compose.yml`
**Change**: Removed `version: '3.8'` line (obsolete in Docker Compose v2+)

### 2. Created Comprehensive Windows Guide
**File**: `WINDOWS_SETUP.md`
**Contents**:
- Docker Desktop installation and configuration
- WSL2 setup instructions
- Troubleshooting for "pipe/dockerDesktopLinuxEngine" error
- Local development without Docker
- PowerShell-specific commands
- Complete troubleshooting guide

### 3. Updated README.md
**Changes**:
- Added Windows-specific prerequisites
- Link to WINDOWS_SETUP.md
- Docker troubleshooting quick tips
- PowerShell commands for local development

### 4. Updated QUICKSTART.md
**Changes**:
- Windows-specific setup instructions
- Docker verification steps for Windows
- Troubleshooting section for pipe error
- PowerShell commands throughout
- Alternative local development guide

### 5. Created Windows Command Reference
**File**: `WINDOWS_COMMANDS.md`
**Contents**:
- Complete PowerShell command reference
- Docker commands for Windows
- Troubleshooting commands
- Port management
- Quick reference guide

---

## 🚀 Exact Commands to Run on Windows

### Step 1: Verify Docker Desktop

Open PowerShell and run:

```powershell
# Check if Docker Desktop is running
Get-Process "Docker Desktop" -ErrorAction SilentlyContinue

# If not running, start Docker Desktop from Start Menu
# Wait for "Docker Desktop is running" in system tray

# Verify Docker is working
docker --version
docker info

# Check Docker context
docker context ls

# If you see an error, switch context
docker context use default
```

### Step 2: Fix Common Issues

If you see "open //./pipe/dockerDesktopLinuxEngine" error:

```powershell
# Solution 1: Restart Docker Desktop
# Right-click Docker Desktop icon in system tray → Restart

# Solution 2: Switch context
docker context use default

# Solution 3: Verify WSL2
wsl --list --verbose
wsl --update

# Solution 4: Enable Linux containers
# Right-click Docker Desktop icon
# Ensure "Switch to Windows containers..." is NOT selected
```

### Step 3: Start ResQNow

```powershell
# Navigate to project
cd path\to\resqnow

# Copy environment file
copy .env.example .env

# Start application (this will take 5-10 minutes first time)
docker-compose up --build

# Or run in background
docker-compose up -d --build
```

### Step 4: Verify It's Working

```powershell
# Check containers are running
docker ps

# Should see 2 containers:
# - resqnow-app
# - resqnow-db

# Check application health
curl http://localhost:3000/api/health

# Or open in browser
start http://localhost:3000
```

---

## 🔧 Alternative: Run Without Docker

If Docker still doesn't work:

### Option A: Use PostgreSQL in Docker Only

```powershell
# Start only PostgreSQL in Docker
docker run -d --name resqnow-postgres `
  -e POSTGRES_USER=resqnow `
  -e POSTGRES_PASSWORD=your-secure-password `
  -e POSTGRES_DB=resqnow `
  -p 5432:5432 `
  postgres:16-alpine

# Install dependencies
npm install

# Run migrations
npx prisma generate
npx prisma migrate deploy
npm run db:seed

# Start development server
npm run dev
```

### Option B: Install PostgreSQL Locally

```powershell
# Install PostgreSQL using Chocolatey
choco install postgresql

# Or download from: https://www.postgresql.org/download/windows/

# Create database (in psql)
# CREATE DATABASE resqnow;
# CREATE USER resqnow WITH PASSWORD 'your-secure-password';
# GRANT ALL PRIVILEGES ON DATABASE resqnow TO resqnow;

# Update .env
# DATABASE_URL="postgresql://resqnow:your-secure-password@localhost:5432/resqnow?schema=public"

# Install dependencies
npm install

# Run migrations
npx prisma generate
npx prisma migrate deploy
npm run db:seed

# Start development server
npm run dev
```

---

## 📋 Troubleshooting Checklist

- [ ] Docker Desktop is installed
- [ ] Docker Desktop is running (check system tray)
- [ ] WSL2 is enabled and updated (`wsl --update`)
- [ ] Linux containers mode is enabled (not Windows containers)
- [ ] `docker --version` works
- [ ] `docker info` shows no errors
- [ ] `docker context ls` shows default or desktop-linux
- [ ] Port 3000 is not in use
- [ ] Port 5432 is not in use
- [ ] `.env` file exists
- [ ] No firewall blocking Docker

---

## 🆘 Still Having Issues?

### Check Docker Desktop Logs
1. Open Docker Desktop
2. Click Settings (gear icon)
3. Click Troubleshoot
4. Click "View logs"

### Get System Information
```powershell
# Windows version
winver

# Docker version
docker version

# Docker info
docker info

# Docker context
docker context ls

# WSL status
wsl --list --verbose
```

### Common Error Solutions

| Error | Solution |
|-------|----------|
| "Docker daemon is not running" | Start Docker Desktop |
| "Cannot connect to Docker daemon" | Restart Docker Desktop, wait 60 seconds |
| "WSL 2 installation is incomplete" | Run `wsl --update` |
| "open //./pipe/dockerDesktopLinuxEngine" | Run `docker context use default` |
| "Port 3000 is already in use" | Run `netstat -ano \| findstr :3000` and kill process |
| "version is obsolete" | Fixed - removed from docker-compose.yml |

---

## 📚 Documentation Files

1. **WINDOWS_SETUP.md** - Complete Windows setup guide
2. **WINDOWS_COMMANDS.md** - PowerShell command reference
3. **QUICKSTART.md** - Quick start with Windows instructions
4. **README.md** - Updated with Windows notes
5. **WINDOWS_FIX_SUMMARY.md** - This file

---

## ✅ Success Indicators

When everything is working:

1. ✅ Docker Desktop shows "Docker Desktop is running" (green)
2. ✅ `docker ps` shows 2 containers running
3. ✅ http://localhost:3000 loads the ResQNow homepage
4. ✅ No errors in `docker-compose logs`
5. ✅ You can login with demo credentials

---

## 🎯 Final Commands Summary

```powershell
# Quick start (if Docker is working)
cd resqnow
copy .env.example .env
docker-compose up --build

# Alternative (if Docker has issues)
cd resqnow
copy .env.example .env
npm install
# Setup PostgreSQL (see WINDOWS_SETUP.md)
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run dev
```

---

**All Windows-specific issues have been addressed!** 🎉

For detailed instructions, see:
- **WINDOWS_SETUP.md** - Complete guide
- **WINDOWS_COMMANDS.md** - Command reference
- **QUICKSTART.md** - Quick start guide

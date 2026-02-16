# Windows Setup Guide for ResQNow

## 🪟 Windows-Specific Instructions

### Prerequisites

1. **Docker Desktop for Windows**
   - Download from: https://www.docker.com/products/docker-desktop/
   - Version: 4.0.0 or higher
   - Requires Windows 10/11 Pro, Enterprise, or Education (64-bit)

2. **WSL2 (Windows Subsystem for Linux 2)**
   - Required for Docker Desktop
   - Installation: https://docs.microsoft.com/en-us/windows/wsl/install

3. **Node.js 20+** (for local development without Docker)
   - Download from: https://nodejs.org/

---

## 🐳 Docker Desktop Setup (Recommended)

### Step 1: Install and Configure Docker Desktop

1. **Install Docker Desktop**
   ```powershell
   # Download and run the installer from:
   # https://www.docker.com/products/docker-desktop/
   ```

2. **Enable WSL2 Backend**
   - Open Docker Desktop
   - Go to Settings → General
   - ✅ Check "Use the WSL 2 based engine"
   - Click "Apply & Restart"

3. **Enable Linux Containers**
   - Right-click Docker Desktop system tray icon
   - Ensure "Switch to Windows containers..." is NOT selected
   - (If you see "Switch to Linux containers...", click it)

4. **Start Docker Desktop**
   - Wait for Docker Desktop to fully start
   - Look for "Docker Desktop is running" in system tray

### Step 2: Verify Docker Installation

Open PowerShell and run:

```powershell
# Check Docker version
docker --version
# Expected: Docker version 24.x.x or higher

# Check Docker is running
docker info
# Should show server information without errors

# Check Docker context
docker context ls
# Should show "default" or "desktop-linux" with a star (*)

# If needed, switch context
docker context use default
# or
docker context use desktop-linux
```

### Step 3: Troubleshoot Common Issues

#### Issue: "open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified"

**Solutions**:

1. **Ensure Docker Desktop is Running**
   ```powershell
   # Check if Docker Desktop is running
   Get-Process "Docker Desktop" -ErrorAction SilentlyContinue
   
   # If not running, start it from Start Menu
   ```

2. **Restart Docker Desktop**
   - Right-click Docker Desktop in system tray
   - Click "Restart"
   - Wait 30-60 seconds

3. **Switch Docker Context**
   ```powershell
   docker context ls
   docker context use default
   ```

4. **Reset Docker Desktop**
   - Open Docker Desktop
   - Settings → Troubleshoot → Reset to factory defaults
   - Restart Docker Desktop

5. **Check WSL2**
   ```powershell
   wsl --list --verbose
   # Should show WSL2 distributions
   
   # If needed, set WSL2 as default
   wsl --set-default-version 2
   ```

#### Issue: "version is obsolete" warning

**Fixed**: The `version:` field has been removed from docker-compose.yml

#### Issue: Port Already in Use

```powershell
# Check what's using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or change port in docker-compose.yml
# ports:
#   - "3001:3000"
```

### Step 4: Run ResQNow with Docker

```powershell
# Navigate to project directory
cd path\to\resqnow

# Copy environment file
copy .env.example .env

# Start services (this will take 5-10 minutes first time)
docker-compose up --build

# Or run in background
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop and remove volumes (clean slate)
docker-compose down -v
```

---

## 💻 Local Development Without Docker

If Docker doesn't work, you can run ResQNow locally:

### Step 1: Install PostgreSQL

**Option A: Using Chocolatey**
```powershell
# Install Chocolatey if not installed
# https://chocolatey.org/install

choco install postgresql
```

**Option B: Manual Installation**
- Download from: https://www.postgresql.org/download/windows/
- Install with default settings
- Remember the password you set for postgres user

### Step 2: Create Database

```powershell
# Open psql (PostgreSQL command line)
# Start Menu → PostgreSQL → SQL Shell (psql)

# Login as postgres user, then:
CREATE DATABASE resqnow;
CREATE USER resqnow WITH PASSWORD 'your-secure-password';
GRANT ALL PRIVILEGES ON DATABASE resqnow TO resqnow;
\q
```

### Step 3: Setup Project

```powershell
# Navigate to project
cd path\to\resqnow

# Install dependencies
npm install

# Copy and configure environment
copy .env.example .env

# Edit .env file with your database URL
# DATABASE_URL="postgresql://resqnow:your-secure-password@localhost:5432/resqnow?schema=public"
notepad .env
```

### Step 4: Run Migrations and Seed

```powershell
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Seed database
npm run db:seed
```

### Step 5: Start Development Server

```powershell
# Start the app
npm run dev

# Open browser to http://localhost:3000
```

---

## 🔧 PowerShell Commands Reference

### Docker Commands

```powershell
# Start services
docker-compose up --build

# Start in background
docker-compose up -d --build

# Stop services
docker-compose down

# View logs
docker-compose logs -f app
docker-compose logs -f postgres

# Restart a service
docker-compose restart app

# Remove everything and start fresh
docker-compose down -v
docker-compose up --build

# Check running containers
docker ps

# Access database
docker exec -it resqnow-db psql -U resqnow -d resqnow

# Access app container
docker exec -it resqnow-app sh
```

### Local Development Commands

```powershell
# Install dependencies
npm install

# Run development server
npm run dev

# Run production build
npm run build
npm run start

# Database commands
npx prisma migrate dev
npx prisma migrate deploy
npx prisma db seed
npx prisma studio

# Testing
npm run lint
npm run typecheck
npm test
```

---

## 🐛 Troubleshooting Guide

### Docker Desktop Won't Start

1. **Check Windows Features**
   ```powershell
   # Run as Administrator
   dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
   dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart
   
   # Restart computer
   ```

2. **Update WSL2**
   ```powershell
   wsl --update
   wsl --set-default-version 2
   ```

3. **Check Hyper-V** (Windows Pro/Enterprise)
   - Control Panel → Programs → Turn Windows features on or off
   - ✅ Enable Hyper-V
   - Restart computer

### Database Connection Issues

```powershell
# Check if PostgreSQL is running (local)
Get-Service postgresql*

# Start PostgreSQL service
Start-Service postgresql-x64-16

# Check if port 5432 is in use
netstat -ano | findstr :5432
```

### Build Errors

```powershell
# Clear npm cache
npm cache clean --force

# Remove node_modules and reinstall
Remove-Item -Recurse -Force node_modules
npm install

# Clear Next.js cache
Remove-Item -Recurse -Force .next
npm run build
```

### Permission Errors

```powershell
# Run PowerShell as Administrator
# Right-click PowerShell → Run as Administrator

# Or set execution policy
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

---

## 📋 Quick Start Checklist

- [ ] Docker Desktop installed and running
- [ ] WSL2 enabled and updated
- [ ] Linux containers mode enabled
- [ ] `docker --version` works
- [ ] `docker info` shows no errors
- [ ] `.env` file created from `.env.example`
- [ ] `docker-compose up --build` runs successfully
- [ ] http://localhost:3000 loads

---

## 🆘 Still Having Issues?

### Check Docker Desktop Status

```powershell
# Check if Docker Desktop is running
Get-Process "Docker Desktop" -ErrorAction SilentlyContinue

# Check Docker service
Get-Service com.docker.service

# View Docker Desktop logs
# Docker Desktop → Troubleshoot → View logs
```

### Get System Information

```powershell
# Windows version
winver

# System info
systeminfo | findstr /B /C:"OS Name" /C:"OS Version"

# Docker info
docker version
docker info
docker context ls
```

### Common Error Messages

| Error | Solution |
|-------|----------|
| "Docker daemon is not running" | Start Docker Desktop |
| "Cannot connect to Docker daemon" | Restart Docker Desktop |
| "WSL 2 installation is incomplete" | Run `wsl --update` |
| "Port 3000 is already in use" | Kill process or change port |
| "EACCES: permission denied" | Run as Administrator |

---

## 📞 Getting Help

1. Check Docker Desktop logs: Settings → Troubleshoot → View logs
2. Check application logs: `docker-compose logs -f`
3. Review error messages carefully
4. Search for specific error messages online
5. Open an issue on GitHub with:
   - Windows version
   - Docker Desktop version
   - Complete error message
   - Steps to reproduce

---

## ✅ Success Indicators

When everything is working correctly:

1. Docker Desktop shows "Docker Desktop is running" (green)
2. `docker ps` shows 2 containers running (resqnow-app, resqnow-db)
3. http://localhost:3000 loads the ResQNow homepage
4. No errors in `docker-compose logs`
5. You can login with demo credentials

---

**Windows setup complete!** 🎉

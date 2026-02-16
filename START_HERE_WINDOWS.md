# 🪟 START HERE - Windows Users

## Quick Start for Windows

### ⚡ 3-Minute Setup

1. **Ensure Docker Desktop is Running**
   - Look for Docker icon in system tray
   - Should show "Docker Desktop is running"
   - If not, start it from Start Menu

2. **Open PowerShell** (as regular user, not admin)

3. **Run These Commands**:
   ```powershell
   # Navigate to project
   cd path\to\resqnow
   
   # Copy environment file
   copy .env.example .env
   
   # Verify Docker is working
   docker --version
   docker context use default
   
   # Start application
   docker-compose up --build
   ```

4. **Wait 5-10 minutes** (first time only)

5. **Open Browser**: http://localhost:3000

6. **Login**:
   - Check the Docker logs for generated credentials:
     ```powershell
     docker-compose logs app | Select-String "Created"
     ```
   - Or set custom credentials in `.env` file before starting

---

## ❌ Getting an Error?

### Error: "open //./pipe/dockerDesktopLinuxEngine"

**Quick Fix**:
```powershell
# 1. Restart Docker Desktop
# Right-click Docker icon → Restart

# 2. Wait 60 seconds

# 3. Run this command
docker context use default

# 4. Try again
docker-compose up --build
```

**Still not working?** See [WINDOWS_SETUP.md](WINDOWS_SETUP.md) for detailed troubleshooting.

---

## 🔧 Docker Not Working at All?

### Run Without Docker

```powershell
# 1. Install PostgreSQL
# Download from: https://www.postgresql.org/download/windows/
# Or use: choco install postgresql

# 2. Create database (in psql)
# CREATE DATABASE resqnow;
# CREATE USER resqnow WITH PASSWORD 'your-secure-password';
# GRANT ALL PRIVILEGES ON DATABASE resqnow TO resqnow;

# 3. Setup project
cd resqnow
copy .env.example .env
npm install

# 4. Edit .env file
# DATABASE_URL="postgresql://resqnow:your-secure-password@localhost:5432/resqnow?schema=public"

# 5. Run migrations
npx prisma generate
npx prisma migrate deploy
npm run db:seed

# 6. Start server
npm run dev

# 7. Open http://localhost:3000
```

---

## 📚 Need More Help?

### Documentation Files

1. **WINDOWS_SETUP.md** - Complete Windows guide (READ THIS FIRST)
2. **WINDOWS_COMMANDS.md** - All PowerShell commands
3. **WINDOWS_FIX_SUMMARY.md** - Summary of fixes
4. **QUICKSTART.md** - Quick start guide
5. **README.md** - Full documentation

### Common Issues

| Problem | Solution |
|---------|----------|
| Docker Desktop won't start | Enable WSL2, restart computer |
| "version is obsolete" warning | Fixed - ignore if you see it |
| Port 3000 in use | `netstat -ano \| findstr :3000` then kill process |
| Can't connect to database | Restart Docker Desktop |
| Build takes forever | Normal first time (5-10 min) |

---

## ✅ Checklist

Before asking for help, verify:

- [ ] Docker Desktop is installed
- [ ] Docker Desktop is running (green icon in tray)
- [ ] WSL2 is enabled (`wsl --update`)
- [ ] Using Linux containers (not Windows containers)
- [ ] `docker --version` works
- [ ] `docker info` shows no errors
- [ ] `.env` file exists
- [ ] Ports 3000 and 5432 are free

---

## 🎯 What to Do Next

### If Docker Works:
```powershell
docker-compose up --build
# Wait for "Ready in Xms"
# Open http://localhost:3000
```

### If Docker Doesn't Work:
1. Read [WINDOWS_SETUP.md](WINDOWS_SETUP.md)
2. Try local development (see above)
3. Check troubleshooting section

---

## 💡 Pro Tips

1. **First time is slow** - Docker downloads images (5-10 min)
2. **Subsequent starts are fast** - Just `docker-compose up`
3. **Use PowerShell** - Not CMD
4. **Don't use admin** - Run as regular user
5. **Check system tray** - Docker icon shows status

---

## 🆘 Emergency Commands

```powershell
# Complete reset
docker-compose down -v
docker-compose up --build

# Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Restart Docker Desktop
# Right-click icon → Restart

# Switch Docker context
docker context use default
```

---

**Start with the 3-minute setup above. If it doesn't work, read WINDOWS_SETUP.md for detailed help.** 🚀

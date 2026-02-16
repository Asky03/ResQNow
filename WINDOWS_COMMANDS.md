# Windows PowerShell Commands for ResQNow

## 🚀 Quick Start Commands

### First Time Setup

```powershell
# 1. Verify Docker Desktop is running
Get-Process "Docker Desktop" -ErrorAction SilentlyContinue

# 2. Check Docker installation
docker --version
docker info

# 3. Check Docker context
docker context ls
docker context use default

# 4. Clone and setup
git clone <repository-url>
cd resqnow
copy .env.example .env

# 5. Start application
docker-compose up --build
```

---

## 🐳 Docker Commands

### Starting and Stopping

```powershell
# Start services (first time - builds images)
docker-compose up --build

# Start services (subsequent times)
docker-compose up

# Start in background (detached mode)
docker-compose up -d

# Stop services
docker-compose down

# Stop and remove volumes (clean slate)
docker-compose down -v

# Restart services
docker-compose restart

# Restart specific service
docker-compose restart app
docker-compose restart postgres
```

### Viewing Logs

```powershell
# View all logs
docker-compose logs

# Follow logs (live updates)
docker-compose logs -f

# View specific service logs
docker-compose logs app
docker-compose logs postgres

# Follow specific service logs
docker-compose logs -f app

# View last 100 lines
docker-compose logs --tail=100 app
```

### Container Management

```powershell
# List running containers
docker ps

# List all containers (including stopped)
docker ps -a

# Stop a specific container
docker stop resqnow-app
docker stop resqnow-db

# Remove a container
docker rm resqnow-app

# Remove all stopped containers
docker container prune
```

### Image Management

```powershell
# List images
docker images

# Remove an image
docker rmi resqnow-app

# Remove unused images
docker image prune

# Remove all unused images
docker image prune -a
```

### Accessing Containers

```powershell
# Access app container shell
docker exec -it resqnow-app sh

# Access database
docker exec -it resqnow-db psql -U resqnow -d resqnow

# Run command in container
docker exec resqnow-app npx prisma migrate deploy
```

---

## 💻 Local Development Commands (Without Docker)

### Setup

```powershell
# Install dependencies
npm install

# Generate Prisma Client
npx prisma generate

# Create database (in PostgreSQL)
# psql -U postgres
# CREATE DATABASE resqnow;
# CREATE USER resqnow WITH PASSWORD 'your-secure-password';
# GRANT ALL PRIVILEGES ON DATABASE resqnow TO resqnow;

# Run migrations
npx prisma migrate deploy

# Seed database
npm run db:seed
```

### Development

```powershell
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linter
npm run lint

# Run type checking
npm run typecheck

# Run tests
npm test
```

### Database Commands

```powershell
# Open Prisma Studio (database GUI)
npx prisma studio

# Create a new migration
npx prisma migrate dev --name description

# Deploy migrations
npx prisma migrate deploy

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Seed database
npm run db:seed

# Generate Prisma Client
npx prisma generate
```

---

## 🔧 Troubleshooting Commands

### Docker Desktop Issues

```powershell
# Check if Docker Desktop is running
Get-Process "Docker Desktop" -ErrorAction SilentlyContinue

# Check Docker service status
Get-Service com.docker.service

# Restart Docker Desktop (from PowerShell)
Stop-Process -Name "Docker Desktop" -Force
Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"

# Check Docker context
docker context ls

# Switch Docker context
docker context use default
docker context use desktop-linux

# Check Docker version
docker version

# Get detailed Docker info
docker info
```

### Port Issues

```powershell
# Check what's using port 3000
netstat -ano | findstr :3000

# Check what's using port 5432
netstat -ano | findstr :5432

# Kill a process by PID
taskkill /PID <PID> /F

# Example: Kill process on port 3000
$port = 3000
$processId = (Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue).OwningProcess
if ($processId) {
    Stop-Process -Id $processId -Force
    Write-Host "Killed process $processId on port $port"
} else {
    Write-Host "No process found on port $port"
}
```

### Database Issues

```powershell
# Check if PostgreSQL container is running
docker ps | findstr postgres

# View PostgreSQL logs
docker-compose logs postgres

# Restart PostgreSQL
docker-compose restart postgres

# Access PostgreSQL shell
docker exec -it resqnow-db psql -U resqnow -d resqnow

# Check database connection from app
docker exec resqnow-app npx prisma db pull
```

### Application Issues

```powershell
# View application logs
docker-compose logs app

# Restart application
docker-compose restart app

# Rebuild application
docker-compose up --build app

# Check application health
curl http://localhost:3000/api/health

# Or using Invoke-WebRequest
Invoke-WebRequest -Uri http://localhost:3000/api/health
```

### Clean Slate

```powershell
# Stop everything
docker-compose down -v

# Remove all containers
docker container prune -f

# Remove all images
docker image prune -a -f

# Remove all volumes
docker volume prune -f

# Remove node_modules and reinstall
Remove-Item -Recurse -Force node_modules
npm install

# Remove .next cache
Remove-Item -Recurse -Force .next

# Start fresh
docker-compose up --build
```

---

## 📊 Monitoring Commands

### System Resources

```powershell
# Check Docker disk usage
docker system df

# Check container resource usage
docker stats

# Check specific container stats
docker stats resqnow-app resqnow-db
```

### Health Checks

```powershell
# Check application health
curl http://localhost:3000/api/health

# Check if services are running
docker-compose ps

# Check container health status
docker inspect --format='{{.State.Health.Status}}' resqnow-app
```

---

## 🧪 Testing Commands

### API Testing

```powershell
# Test health endpoint
Invoke-WebRequest -Uri http://localhost:3000/api/health | Select-Object -ExpandProperty Content

# Create incident (using Invoke-WebRequest)
$body = @{
    title = "Test Incident"
    description = "Testing from PowerShell"
    type = "fire"
    severity = "high"
    lat = 40.7128
    lng = -74.0060
} | ConvertTo-Json

Invoke-WebRequest -Uri http://localhost:3000/api/incidents `
    -Method POST `
    -ContentType "application/json" `
    -Body $body

# List incidents
Invoke-WebRequest -Uri http://localhost:3000/api/incidents | Select-Object -ExpandProperty Content
```

### Using curl (if installed)

```powershell
# Install curl via Chocolatey (if not installed)
# choco install curl

# Test health endpoint
curl http://localhost:3000/api/health

# Create incident
curl -X POST http://localhost:3000/api/incidents `
  -H "Content-Type: application/json" `
  -d '{\"title\":\"Test\",\"description\":\"Test\",\"type\":\"fire\",\"severity\":\"high\",\"lat\":40.7128,\"lng\":-74.0060}'

# List incidents
curl http://localhost:3000/api/incidents
```

---

## 🔐 Environment Management

### Environment Variables

```powershell
# View environment variables
Get-Content .env

# Edit environment file
notepad .env

# Set environment variable for current session
$env:DATABASE_URL = "postgresql://resqnow:your-secure-password@localhost:5432/resqnow"

# Set environment variable permanently (user level)
[System.Environment]::SetEnvironmentVariable("DATABASE_URL", "postgresql://resqnow:your-secure-password@localhost:5432/resqnow", "User")
```

---

## 📦 Package Management

### npm Commands

```powershell
# Install dependencies
npm install

# Install specific package
npm install <package-name>

# Install dev dependency
npm install --save-dev <package-name>

# Update packages
npm update

# Check for outdated packages
npm outdated

# Clean npm cache
npm cache clean --force

# Audit for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix
```

---

## 🎯 Quick Reference

### Most Common Commands

```powershell
# Start application
docker-compose up --build

# Stop application
docker-compose down

# View logs
docker-compose logs -f

# Restart application
docker-compose restart app

# Access database
docker exec -it resqnow-db psql -U resqnow -d resqnow

# Run migrations
docker exec resqnow-app npx prisma migrate deploy

# Check health
curl http://localhost:3000/api/health
```

### Emergency Commands

```powershell
# Complete reset
docker-compose down -v
Remove-Item -Recurse -Force node_modules, .next
npm install
docker-compose up --build

# Kill all Docker containers
docker stop $(docker ps -aq)
docker rm $(docker ps -aq)

# Free up disk space
docker system prune -a --volumes -f
```

---

## 💡 Tips and Tricks

### Aliases (Add to PowerShell Profile)

```powershell
# Edit profile
notepad $PROFILE

# Add these aliases:
function dc { docker-compose $args }
function dcu { docker-compose up $args }
function dcd { docker-compose down $args }
function dcl { docker-compose logs -f $args }
function dcr { docker-compose restart $args }

# Usage:
# dc up --build
# dcl app
# dcr app
```

### Useful Functions

```powershell
# Function to check if port is in use
function Test-Port {
    param([int]$Port)
    $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
    if ($connection) {
        Write-Host "Port $Port is in use by process $($connection.OwningProcess)"
        return $true
    } else {
        Write-Host "Port $Port is available"
        return $false
    }
}

# Usage: Test-Port 3000
```

---

**Save this file for quick reference!** 📋

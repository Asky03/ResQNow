# ResQNow Quick Start Guide

Get ResQNow running in 3 minutes!

## Prerequisites

- Docker and Docker Compose installed
- Git installed

**🪟 Windows Users**: 
- See [WINDOWS_SETUP.md](WINDOWS_SETUP.md) for detailed Windows-specific instructions
- Ensure Docker Desktop is running before proceeding
- Enable WSL2 backend and Linux containers mode

## Step 1: Clone and Setup (30 seconds)

**Windows PowerShell**:
```powershell
# Clone the repository
git clone <repository-url>
cd resqnow

# Copy environment file
copy .env.example .env
```

**Linux/macOS**:
```bash
# Clone the repository
git clone <repository-url>
cd resqnow

# Copy environment file
cp .env.example .env
```

## Step 2: Verify Docker (Windows Only)

```powershell
# Check Docker is running
docker --version
docker info

# Check context (should show default or desktop-linux)
docker context ls

# If needed, switch context
docker context use default
```

## Step 3: Start Everything (2 minutes)

```bash
# Start with Docker Compose (builds and starts everything)
docker-compose up --build
```

This will:
- Start PostgreSQL database
- Build the Next.js application
- Run database migrations
- Seed initial data (admin + responder users + sample incidents)
- Start the application on port 3000

## Step 3: Access the Application (30 seconds)

Open your browser and navigate to:
```
http://localhost:3000
```

## Default Login Credentials

Credentials are generated during database seeding. Check the console output or Docker logs:

```bash
# View seed output
docker-compose logs app | grep "Created"
```

You'll see output like:
```
✅ Created admin user: admin@example.com
⚠️  Generated admin password: [random-password]
✅ Created responder user: responder@example.com
⚠️  Generated responder password: [random-password]
```

**To set custom credentials**, create a `.env` file with:
```env
SEED_ADMIN_EMAIL="your-admin@example.com"
SEED_ADMIN_PASSWORD="your-secure-password"
SEED_RESPONDER_EMAIL="your-responder@example.com"
SEED_RESPONDER_PASSWORD="your-secure-password"
```

## What You Can Do Now

### As a Public User (No Login Required)
1. View the incident map with all reported incidents
2. Browse the incident list with filters
3. Report a new incident using the "Report Incident" button
4. Click on map markers to see incident details
5. Filter incidents by type, severity, or status

### As a Logged-In Responder
1. Click "Login" in the top right
2. Use responder credentials
3. Access the dashboard at `/dashboard`
4. View all incidents with action buttons
5. Acknowledge open incidents
6. Assign incidents to yourself
7. Resolve incidents
8. View audit logs for each incident

## Quick Test

### Test Incident Reporting
1. Click "Report Incident"
2. Fill in the form:
   - Title: "Test Flood"
   - Description: "Testing the system"
   - Type: Flood
   - Severity: High
   - Lat: 40.7128
   - Lng: -74.0060
3. Submit
4. See it appear on the map and list

### Test Deduplication
1. Report another incident with similar coordinates:
   - Lat: 40.7130 (very close)
   - Lng: -74.0062
2. Notice it merges with the existing incident
3. Report count increases

### Test Responder Actions
1. Login as responder
2. Go to dashboard
3. Click "Acknowledge" on an open incident
4. Click "Assign to Me"
5. Click "Resolve"
6. View the audit log

## Stopping the Application

```bash
# Stop and remove containers
docker-compose down

# Stop and remove containers + volumes (deletes database)
docker-compose down -v
```

## Troubleshooting

### Windows: "open //./pipe/dockerDesktopLinuxEngine" Error

**Solutions**:
1. **Start Docker Desktop** - Ensure it's running (check system tray)
2. **Restart Docker Desktop** - Right-click icon → Restart
3. **Switch Context**:
   ```powershell
   docker context use default
   ```
4. **Enable WSL2** - Docker Desktop → Settings → General → Use WSL 2 based engine
5. **Use Linux Containers** - Right-click Docker icon → ensure "Switch to Windows containers" is NOT selected

**Full Windows Guide**: See [WINDOWS_SETUP.md](WINDOWS_SETUP.md)

### Port 3000 Already in Use

**Windows**:
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID)
taskkill /PID <PID> /F
```

**Linux/macOS**:
```bash
# Find and kill process
lsof -ti:3000 | xargs kill -9
```

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker ps

# View logs
docker-compose logs postgres

# Restart services
docker-compose restart
```

### Application Won't Start
```bash
# View application logs
docker-compose logs app

# Rebuild from scratch
docker-compose down -v
docker-compose up --build
```

## Next Steps

- Read [README.md](README.md) for detailed documentation
- Check [TESTING.md](TESTING.md) for test cases
- See [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment
- Review [CONTRIBUTING.md](CONTRIBUTING.md) to contribute

## API Testing

Test the API with cURL:

```bash
# Create an incident
curl -X POST http://localhost:3000/api/incidents \
  -H "Content-Type: application/json" \
  -d '{
    "title": "API Test",
    "description": "Testing via API",
    "type": "fire",
    "severity": "high",
    "lat": 40.7500,
    "lng": -73.9900
  }'

# List all incidents
curl http://localhost:3000/api/incidents

# Health check
curl http://localhost:3000/api/health
```

Or use the provided test script:
```bash
chmod +x scripts/test-api.sh
./scripts/test-api.sh
```

## Development Mode

For local development without Docker:

### Windows PowerShell

```powershell
# Install dependencies
npm install

# Install and setup PostgreSQL (see WINDOWS_SETUP.md for details)
# Or use existing PostgreSQL installation

# Edit .env file with your database URL
# DATABASE_URL="postgresql://resqnow:your-secure-password@localhost:5432/resqnow?schema=public"

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Seed database
npm run db:seed

# Start development server
npm run dev
```

### Linux/macOS

```bash
# Install dependencies
npm install

# Start PostgreSQL
docker run -d --name resqnow-postgres \
  -e POSTGRES_USER=resqnow \
  -e POSTGRES_PASSWORD=your-secure-password \
  -e POSTGRES_DB=resqnow \
  -p 5432:5432 \
  postgres:16-alpine

# Run migrations
npm run db:migrate

# Seed database
npm run db:seed

# Start development server
npm run dev
```

Open http://localhost:3000

## Common Commands

```bash
# View logs
docker-compose logs -f

# Restart application
docker-compose restart app

# Access database
docker exec -it resqnow-db psql -U resqnow -d resqnow

# Run migrations manually
docker exec -it resqnow-app npx prisma migrate deploy

# Seed database manually
docker exec -it resqnow-app npx prisma db seed
```

## Support

- Check [TESTING.md](TESTING.md) for comprehensive test cases
- Review [README.md](README.md) for detailed documentation
- Open an issue on GitHub for bugs or questions

---

**That's it! You now have a fully functional disaster incident reporting system running locally.** 🚀

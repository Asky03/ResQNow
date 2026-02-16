# ResQNow Verification Guide

This guide helps you verify that ResQNow is working correctly after setup.

## Pre-Flight Checklist

Before starting, ensure you have:
- [ ] Docker and Docker Compose installed
- [ ] Git installed
- [ ] Port 3000 available
- [ ] Port 5432 available (for PostgreSQL)

## Step 1: Start the Application

```bash
# From the project root
docker-compose up --build
```

Expected output:
```
✅ resqnow-db    | database system is ready to accept connections
✅ resqnow-app   | Prisma schema loaded from prisma/schema.prisma
✅ resqnow-app   | Running seed command...
✅ resqnow-app   | ✅ Created admin user: admin@example.com (or your SEED_ADMIN_EMAIL)
✅ resqnow-app   | ✅ Created responder user: responder@example.com (or your SEED_RESPONDER_EMAIL)
✅ resqnow-app   | 🎉 Seeding completed!
✅ resqnow-app   | ▲ Next.js 14.x.x
✅ resqnow-app   | - Local:        http://localhost:3000
✅ resqnow-app   | ✓ Ready in Xms
```

## Step 2: Verify Health Check

```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T...",
  "database": "connected"
}
```

## Step 3: Verify Database

```bash
# Connect to database
docker exec -it resqnow-db psql -U resqnow -d resqnow

# Check tables exist
\dt

# Should see:
# - User
# - Incident
# - IncidentReport
# - IncidentAuditLog
# - _prisma_migrations

# Check users
SELECT email, role FROM "User";

# Should see:
# admin@example.com     | ADMIN  (or your SEED_ADMIN_EMAIL)
# responder@example.com | RESPONDER  (or your SEED_RESPONDER_EMAIL)

# Check incidents
SELECT COUNT(*) FROM "Incident";

# Should see: 2 (from seed data)

# Exit
\q
```

## Step 4: Verify Frontend

### 4.1 Home Page
1. Open http://localhost:3000
2. Verify you see:
   - [ ] "ResQNow" header
   - [ ] "Report Incident" button
   - [ ] "Login" link
   - [ ] Map with markers
   - [ ] Incident list on the right
   - [ ] Filter dropdowns (Type, Severity, Status)

### 4.2 Map Functionality
1. Verify map loads with OpenStreetMap tiles
2. Verify you see 2 incident markers (from seed data)
3. Click on a marker
4. Verify popup shows:
   - [ ] Incident title
   - [ ] Description
   - [ ] Severity badge
   - [ ] Type label

### 4.3 Incident List
1. Verify right sidebar shows 2 incidents
2. Verify each incident shows:
   - [ ] Title
   - [ ] Description
   - [ ] Status badge
   - [ ] Type and severity
   - [ ] Time ago
3. Test filters:
   - [ ] Select "Flood" type - list updates
   - [ ] Select "High" severity - list updates
   - [ ] Select "Open" status - list updates
   - [ ] Reset to "All" - shows all incidents

## Step 5: Verify Incident Reporting

### 5.1 Create New Incident
1. Click "Report Incident" button
2. Verify modal opens
3. Fill in form:
   - Title: "Test Verification Incident"
   - Description: "This is a test to verify the system works"
   - Type: Fire
   - Severity: Medium
   - Lat: 40.7580
   - Lng: -73.9855
   - Address: "Times Square, NYC"
4. Click "Submit Report"
5. Verify:
   - [ ] Success toast appears
   - [ ] Modal closes
   - [ ] Page reloads
   - [ ] New marker appears on map
   - [ ] New incident in list

### 5.2 Test Deduplication
1. Click "Report Incident" again
2. Fill in form with nearby coordinates:
   - Title: "Duplicate Test"
   - Description: "Testing deduplication"
   - Type: Fire
   - Severity: Medium
   - Lat: 40.7582 (very close to previous)
   - Lng: -73.9857
3. Submit
4. Verify:
   - [ ] Toast says "Report added to existing incident"
   - [ ] No new marker appears
   - [ ] Report count increased on existing incident

## Step 6: Verify Authentication

### 6.1 Login Page
1. Navigate to http://localhost:3000/login
2. Verify you see:
   - [ ] "ResQNow" title
   - [ ] Email field
   - [ ] Password field
   - [ ] "Sign in" button
   - [ ] Demo credentials displayed

### 6.2 Login as Responder
1. Enter credentials from seed output:
   ```bash
   docker-compose logs app | grep "Created responder"
   ```
2. Click "Sign in"
3. Verify:
   - [ ] Success toast appears
   - [ ] Redirected to /dashboard
   - [ ] User name displayed in header
   - [ ] Role displayed (RESPONDER)
   - [ ] "Logout" button visible

### 6.3 Invalid Login
1. Logout
2. Try to login with wrong password
3. Verify:
   - [ ] Error toast appears
   - [ ] No redirect
   - [ ] Still on login page

## Step 7: Verify Dashboard

### 7.1 Dashboard Access
1. Login as responder
2. Navigate to http://localhost:3000/dashboard
3. Verify you see:
   - [ ] "ResQNow Dashboard" header
   - [ ] User name and role
   - [ ] "Logout" button
   - [ ] Sort dropdown
   - [ ] List of all incidents
   - [ ] Action buttons on each incident

### 7.2 Sort Functionality
1. Select "Sort by Newest"
2. Verify incidents sorted by creation date
3. Select "Sort by Severity"
4. Verify high severity incidents appear first

### 7.3 Incident Actions

#### Acknowledge Action
1. Find an incident with status "open"
2. Click "Acknowledge" button
3. Verify:
   - [ ] Success toast appears
   - [ ] Status changes to "acknowledged"
   - [ ] Audit log appears showing action
   - [ ] Actor name displayed

#### Assign Action
1. Find an "acknowledged" incident
2. Click "Assign to Me" button
3. Verify:
   - [ ] Success toast appears
   - [ ] Status changes to "assigned"
   - [ ] Audit log updated

#### Resolve Action
1. Find an "assigned" incident
2. Click "Resolve" button
3. Verify:
   - [ ] Success toast appears
   - [ ] Status changes to "resolved"
   - [ ] Audit log updated

## Step 8: Verify Incident Detail Page

1. Click on any incident from the list
2. Verify you see:
   - [ ] Full incident title
   - [ ] Status badge
   - [ ] Complete description
   - [ ] Type and severity
   - [ ] Location (address or coordinates)
   - [ ] Report count
   - [ ] Timeline section
   - [ ] "Incident Created" entry
   - [ ] All additional reports (if any)
   - [ ] All audit log entries
   - [ ] Actor names in audit logs
   - [ ] Relative timestamps
   - [ ] "Back to map" link

## Step 9: Verify API Endpoints

### 9.1 Create Incident
```bash
curl -X POST http://localhost:3000/api/incidents \
  -H "Content-Type: application/json" \
  -d '{
    "title": "API Test Incident",
    "description": "Testing via API",
    "type": "medical",
    "severity": "high",
    "lat": 40.7500,
    "lng": -73.9900
  }'
```

Expected: 200 OK with incident object

### 9.2 List Incidents
```bash
curl http://localhost:3000/api/incidents
```

Expected: 200 OK with array of incidents

### 9.3 Filter Incidents
```bash
curl "http://localhost:3000/api/incidents?type=fire&severity=high"
```

Expected: 200 OK with filtered incidents

### 9.4 Get Incident Details
```bash
# Replace <id> with actual incident ID
curl http://localhost:3000/api/incidents/<id>
```

Expected: 200 OK with incident details

### 9.5 Unauthorized Action
```bash
curl -X POST http://localhost:3000/api/incidents/<id>/actions \
  -H "Content-Type: application/json" \
  -d '{"action": "acknowledge"}'
```

Expected: 401 Unauthorized

## Step 10: Verify Build and Production Mode

### 10.1 Build Application
```bash
# Stop docker-compose
docker-compose down

# Build production image
docker build -t resqnow:test .
```

Expected: Build succeeds without errors

### 10.2 Run Production Build
```bash
# Start with production build
docker-compose up
```

Expected: Application starts and works identically

## Step 11: Verify CI/CD

### 11.1 Lint Check
```bash
npm run lint
```

Expected: No errors

### 11.2 Type Check
```bash
npm run typecheck
```

Expected: No TypeScript errors

### 11.3 Build Check
```bash
npm run build
```

Expected: Build succeeds

## Step 12: Verify Database Migrations

```bash
# Check migration status
docker exec -it resqnow-app npx prisma migrate status

# Should show all migrations applied
```

## Step 13: Browser Compatibility

Test on:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

Verify:
- [ ] Map loads correctly
- [ ] Forms work
- [ ] Buttons clickable
- [ ] Responsive design works
- [ ] No console errors

## Step 14: Mobile Responsiveness

1. Open DevTools
2. Toggle device toolbar
3. Test on:
   - [ ] iPhone SE (375px)
   - [ ] iPhone 12 Pro (390px)
   - [ ] iPad (768px)
   - [ ] iPad Pro (1024px)

Verify:
- [ ] Layout adapts
- [ ] Map visible
- [ ] Forms usable
- [ ] Buttons accessible

## Step 15: Performance Check

### 15.1 Page Load Time
1. Open DevTools Network tab
2. Reload page
3. Verify:
   - [ ] Initial load < 3 seconds
   - [ ] Map loads < 2 seconds
   - [ ] No failed requests

### 15.2 Database Query Performance
```bash
# Check slow queries (if any)
docker exec -it resqnow-db psql -U resqnow -d resqnow -c "
  SELECT query, calls, total_time, mean_time 
  FROM pg_stat_statements 
  ORDER BY mean_time DESC 
  LIMIT 10;
"
```

## Step 16: Security Verification

### 16.1 Password Hashing
```bash
docker exec -it resqnow-db psql -U resqnow -d resqnow -c "
  SELECT email, substring(\"passwordHash\", 1, 10) as hash_preview 
  FROM \"User\";
"
```

Verify: Passwords are hashed (start with $2b$)

### 16.2 XSS Protection
1. Try to create incident with title: `<script>alert('xss')</script>`
2. Verify: Script is escaped and displayed as text

### 16.3 SQL Injection Protection
1. Try to create incident with title: `'; DROP TABLE "Incident"; --`
2. Verify: Treated as regular text, no SQL execution

## Troubleshooting

### Issue: Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Kill process or change port in docker-compose.yml
```

### Issue: Database Connection Failed
```bash
# Check PostgreSQL logs
docker-compose logs postgres

# Restart database
docker-compose restart postgres
```

### Issue: Application Won't Start
```bash
# View application logs
docker-compose logs app

# Rebuild from scratch
docker-compose down -v
docker-compose up --build
```

### Issue: Migrations Failed
```bash
# Reset database
docker-compose down -v
docker-compose up --build
```

## Success Criteria

All checks should pass:
- [x] Health check returns healthy
- [x] Database has all tables
- [x] Seed data loaded (2 users, 2 incidents)
- [x] Frontend loads without errors
- [x] Map displays with markers
- [x] Incident reporting works
- [x] Deduplication works
- [x] Authentication works
- [x] Dashboard accessible
- [x] Actions work (acknowledge, assign, resolve)
- [x] Audit logs created
- [x] API endpoints respond correctly
- [x] Build succeeds
- [x] No TypeScript errors
- [x] No ESLint errors
- [x] Responsive design works
- [x] Security measures in place

## Final Verification

Run the automated test script:
```bash
chmod +x scripts/test-api.sh
./scripts/test-api.sh
```

Expected: All API tests pass

---

**If all checks pass, ResQNow is fully functional and ready for use!** ✅

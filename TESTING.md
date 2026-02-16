# Testing Guide for ResQNow

## Manual Testing Checklist

### 1. Public Incident Reporting

#### Test Case 1.1: Create New Incident
1. Navigate to http://localhost:3000
2. Click "Report Incident" button
3. Fill in the form:
   - Title: "Test Flood Incident"
   - Description: "Heavy flooding on Main Street"
   - Type: Flood
   - Severity: High
   - Lat: 40.7128
   - Lng: -74.0060
   - Address: "Main Street, NYC"
4. Click "Submit Report"
5. Verify success toast appears
6. Verify incident appears on map and in list

#### Test Case 1.2: Duplicate Report (Deduplication)
1. Click "Report Incident" again
2. Fill in similar details with coordinates within 300m:
   - Title: "Another Flood Report"
   - Description: "Same flooding area"
   - Type: Flood
   - Severity: High
   - Lat: 40.7130 (very close to previous)
   - Lng: -74.0062
3. Submit report
4. Verify toast says "Report added to existing incident"
5. Verify report count increased on existing incident
6. No new marker should appear on map

#### Test Case 1.3: Different Location
1. Report incident at different location (>300m away):
   - Lat: 40.7580
   - Lng: -73.9855
2. Verify new incident is created
3. Verify new marker appears on map

### 2. Map Functionality

#### Test Case 2.1: View Incidents on Map
1. Verify all incidents show as markers
2. Click on a marker
3. Verify popup shows incident details
4. Verify severity color coding

#### Test Case 2.2: Map Interaction
1. Zoom in/out on map
2. Pan around map
3. Verify markers remain accurate

### 3. Incident List

#### Test Case 3.1: View All Incidents
1. Check right sidebar
2. Verify all incidents are listed
3. Verify each shows: title, description, type, severity, status, time

#### Test Case 3.2: Filter by Type
1. Select "Flood" from type dropdown
2. Verify only flood incidents shown
3. Select "All Types"
4. Verify all incidents shown again

#### Test Case 3.3: Filter by Severity
1. Select "High" from severity dropdown
2. Verify only high severity incidents shown

#### Test Case 3.4: Filter by Status
1. Select "Open" from status dropdown
2. Verify only open incidents shown

### 4. Authentication

#### Test Case 4.1: Login as Admin
1. Navigate to http://localhost:3000/login
2. Enter credentials from seed output (check Docker logs):
   ```bash
   docker-compose logs app | grep "Created admin"
   ```
3. Click "Sign in"
4. Verify redirect to dashboard
5. Verify user name and role displayed

#### Test Case 4.2: Login as Responder
1. Logout
2. Login with responder credentials from seed output:
   ```bash
   docker-compose logs app | grep "Created responder"
   ```
3. Verify successful login

#### Test Case 4.3: Invalid Credentials
1. Logout
2. Try login with wrong password
3. Verify error message appears
4. Verify no redirect

### 5. Responder Dashboard

#### Test Case 5.1: View Dashboard
1. Login as responder
2. Verify dashboard shows all incidents
3. Verify action buttons visible

#### Test Case 5.2: Acknowledge Incident
1. Find an "open" incident
2. Click "Acknowledge" button
3. Verify success toast
4. Verify status changes to "acknowledged"
5. Verify audit log entry created

#### Test Case 5.3: Assign Incident
1. Find an "acknowledged" incident
2. Click "Assign to Me" button
3. Verify status changes to "assigned"
4. Verify audit log shows assignment

#### Test Case 5.4: Resolve Incident
1. Find an "assigned" incident
2. Click "Resolve" button
3. Verify status changes to "resolved"
4. Verify audit log shows resolution

#### Test Case 5.5: Sort by Newest
1. Select "Sort by Newest" dropdown
2. Verify incidents sorted by creation date (newest first)

#### Test Case 5.6: Sort by Severity
1. Select "Sort by Severity"
2. Verify high severity incidents appear first

### 6. Incident Detail Page

#### Test Case 6.1: View Incident Details
1. Click on an incident from list
2. Verify detail page shows:
   - Title, description
   - Type, severity, status
   - Location
   - Report count
   - Timeline with all reports and audit logs

#### Test Case 6.2: Timeline Accuracy
1. Verify timeline shows events in chronological order
2. Verify "Incident Created" appears first
3. Verify additional reports shown
4. Verify audit log actions shown with actor names

### 7. API Testing with cURL

#### Test Case 7.1: Create Incident via API
```bash
curl -X POST http://localhost:3000/api/incidents \
  -H "Content-Type: application/json" \
  -d '{
    "title": "API Test Incident",
    "description": "Testing via API",
    "type": "fire",
    "severity": "medium",
    "lat": 40.7500,
    "lng": -73.9900
  }'
```
Expected: 200 OK with incident object

#### Test Case 7.2: List Incidents
```bash
curl http://localhost:3000/api/incidents
```
Expected: 200 OK with array of incidents

#### Test Case 7.3: Filter Incidents
```bash
curl "http://localhost:3000/api/incidents?type=fire&severity=high"
```
Expected: 200 OK with filtered incidents

#### Test Case 7.4: Get Incident Details
```bash
curl http://localhost:3000/api/incidents/<incident-id>
```
Expected: 200 OK with incident details including reports and audit logs

#### Test Case 7.5: Unauthorized Action
```bash
curl -X POST http://localhost:3000/api/incidents/<incident-id>/actions \
  -H "Content-Type: application/json" \
  -d '{"action": "acknowledge"}'
```
Expected: 401 Unauthorized

### 8. Edge Cases

#### Test Case 8.1: Invalid Coordinates
1. Try to create incident with lat > 90
2. Verify validation error

#### Test Case 8.2: Missing Required Fields
1. Try to submit incident without title
2. Verify form validation

#### Test Case 8.3: Very Long Description
1. Submit incident with 2000+ character description
2. Verify it's accepted (within limit)
3. Try 2001+ characters
4. Verify validation error

#### Test Case 8.4: Special Characters
1. Submit incident with special characters in title: `<script>alert('xss')</script>`
2. Verify it's properly escaped and displayed safely

### 9. Performance Testing

#### Test Case 9.1: Multiple Incidents
1. Create 50+ incidents via API
2. Verify map loads without lag
3. Verify list scrolls smoothly

#### Test Case 9.2: Concurrent Reports
1. Open multiple browser tabs
2. Submit reports simultaneously
3. Verify all are processed correctly

### 10. Database Testing

#### Test Case 10.1: Verify Indexes
```sql
-- Connect to database
docker exec -it resqnow-db psql -U resqnow -d resqnow

-- Check indexes
\di

-- Should see indexes on:
-- - Incident.createdAt
-- - Incident.status
-- - Incident.type
-- - Incident.severity
-- - Incident.lat, lng
```

#### Test Case 10.2: Verify Seed Data
```sql
-- Check users
SELECT email, role FROM "User";

-- Should see:
-- admin@example.com | ADMIN  (or your SEED_ADMIN_EMAIL)
-- responder@example.com | RESPONDER  (or your SEED_RESPONDER_EMAIL)

-- Check incidents
SELECT COUNT(*) FROM "Incident";
```

## Automated Testing

### Run Tests
```bash
npm test
```

### Run with Coverage
```bash
npm test -- --coverage
```

### Run Specific Test
```bash
npm test -- incidents.test.ts
```

## Load Testing with Apache Bench

### Test Incident Creation
```bash
ab -n 100 -c 10 -p incident.json -T application/json \
  http://localhost:3000/api/incidents
```

### Test Incident Listing
```bash
ab -n 1000 -c 50 http://localhost:3000/api/incidents
```

## Browser Testing

Test on:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Chrome (iOS/Android)
- [ ] Mobile Safari (iOS)

## Accessibility Testing

1. Test keyboard navigation
2. Test screen reader compatibility
3. Verify color contrast ratios
4. Test with browser zoom at 200%

## Security Testing

### Test Case: SQL Injection
Try submitting: `'; DROP TABLE "Incident"; --` in title field
Expected: Properly escaped, no SQL execution

### Test Case: XSS
Try submitting: `<script>alert('xss')</script>` in description
Expected: Properly escaped, no script execution

### Test Case: CSRF
Try making API request without proper session
Expected: Request rejected

## Regression Testing Checklist

Before each release:
- [ ] All manual test cases pass
- [ ] All automated tests pass
- [ ] No console errors in browser
- [ ] No TypeScript errors
- [ ] Linting passes
- [ ] Build succeeds
- [ ] Docker image builds successfully
- [ ] Database migrations run successfully
- [ ] Seed data loads correctly

## Bug Report Template

When reporting bugs, include:
1. Steps to reproduce
2. Expected behavior
3. Actual behavior
4. Screenshots/videos
5. Browser/OS information
6. Console errors
7. Network tab information

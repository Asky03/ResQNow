#!/bin/bash

# API Testing Script for ResQNow

BASE_URL="http://localhost:3000"

echo "🧪 Testing ResQNow API"
echo "====================="

# Test 1: Health Check
echo ""
echo "Test 1: Health Check"
curl -s "$BASE_URL/api/health" | jq .

# Test 2: Create Incident
echo ""
echo "Test 2: Create Incident"
INCIDENT_RESPONSE=$(curl -s -X POST "$BASE_URL/api/incidents" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Flood Incident",
    "description": "Heavy flooding on Main Street blocking traffic",
    "type": "flood",
    "severity": "high",
    "lat": 40.7128,
    "lng": -74.0060,
    "addressText": "Main Street, NYC"
  }')

echo "$INCIDENT_RESPONSE" | jq .

INCIDENT_ID=$(echo "$INCIDENT_RESPONSE" | jq -r '.incident.id')
echo "Created incident ID: $INCIDENT_ID"

# Test 3: List All Incidents
echo ""
echo "Test 3: List All Incidents"
curl -s "$BASE_URL/api/incidents" | jq '.incidents | length'

# Test 4: Filter by Type
echo ""
echo "Test 4: Filter by Type (flood)"
curl -s "$BASE_URL/api/incidents?type=flood" | jq '.incidents | length'

# Test 5: Get Incident Details
echo ""
echo "Test 5: Get Incident Details"
curl -s "$BASE_URL/api/incidents/$INCIDENT_ID" | jq '.incident.title'

# Test 6: Create Duplicate (should merge)
echo ""
echo "Test 6: Create Duplicate Report (should merge)"
DUPLICATE_RESPONSE=$(curl -s -X POST "$BASE_URL/api/incidents" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Another Flood Report",
    "description": "Same flooding area",
    "type": "flood",
    "severity": "high",
    "lat": 40.7130,
    "lng": -74.0062,
    "reporterNote": "This is a duplicate report"
  }')

echo "$DUPLICATE_RESPONSE" | jq '.merged'

# Test 7: Verify Report Count Increased
echo ""
echo "Test 7: Verify Report Count"
curl -s "$BASE_URL/api/incidents/$INCIDENT_ID" | jq '.incident.reportCount'

echo ""
echo "✅ API tests completed!"

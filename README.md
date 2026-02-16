# ResQNow - Disaster Incident Reporting System

A production-quality MVP for disaster incident reporting and NGO/responder triage built with the PERN stack and Next.js.

## Features

- **Public Incident Reporting**: Citizens can report disasters with location, type, severity, and description
- **Interactive Map**: Real-time visualization of incidents using Leaflet and OpenStreetMap
- **Smart Deduplication**: Automatically merges reports within 300m and 30 minutes
- **Responder Dashboard**: Protected dashboard for NGOs and responders to manage incidents
- **Audit Trail**: Complete history of all actions taken on incidents
- **Role-Based Access**: Admin and Responder roles with appropriate permissions

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, TailwindCSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Auth**: NextAuth.js with Credentials provider
- **Maps**: Leaflet + react-leaflet with OpenStreetMap tiles
- **Containerization**: Docker + Docker Compose

## Quick Start

### Prerequisites

- Node.js 20+
- Docker and Docker Compose
- Git

**Windows Users**: See [WINDOWS_SETUP.md](WINDOWS_SETUP.md) for detailed Windows-specific instructions and troubleshooting.

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd resqnow
```

2. Copy environment variables:
```bash
cp .env.example .env
```

3. Start with Docker Compose (recommended):
```bash
docker-compose up --build
```

The application will be available at http://localhost:3000

**Troubleshooting Docker on Windows**:
- Ensure Docker Desktop is running
- Enable WSL2 backend in Docker Desktop settings
- Use Linux containers mode (not Windows containers)
- Run `docker context use default` if you see pipe errors
- See [WINDOWS_SETUP.md](WINDOWS_SETUP.md) for complete guide

### Local Development (without Docker)

**Windows PowerShell**:
```powershell
# Install dependencies
npm install

# Setup PostgreSQL locally (see WINDOWS_SETUP.md)
# Then set DATABASE_URL in .env

# Run migrations
npx prisma generate
npx prisma migrate deploy
npm run db:seed

# Start development server
npm run dev
```

**Linux/macOS**:
```bash
# Install dependencies
npm install

# Start PostgreSQL (or use Docker)
docker run -d \
  --name resqnow-postgres \
  -e POSTGRES_USER=resqnow \
  -e POSTGRES_PASSWORD=your-secure-password \
  -e POSTGRES_DB=resqnow \
  -p 5432:5432 \
  postgres:16-alpine

# Run migrations and seed
npm run db:migrate
npm run db:seed

# Start development server
npm run dev
```

## Default Credentials

After seeding, credentials are displayed in the console output. If you set environment variables `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_RESPONDER_EMAIL`, and `SEED_RESPONDER_PASSWORD`, those will be used. Otherwise, secure random passwords are generated.

Check the seed output in your terminal or Docker logs:
```bash
docker-compose logs app | grep "Created admin user"
```

**Security Note**: Never use default or weak passwords in production. Always set strong passwords via environment variables.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking
- `npm test` - Run tests
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed database with initial data
- `npm run db:studio` - Open Prisma Studio

Or use the Makefile:
- `make dev` - Start development
- `make docker-up` - Start with Docker Compose
- `make docker-down` - Stop Docker Compose

## API Endpoints

### Public Endpoints

- `POST /api/incidents` - Create or merge incident report
- `GET /api/incidents` - List incidents with optional filters (?type=&severity=&status=)
- `GET /api/incidents/:id` - Get incident details with reports and audit logs

### Protected Endpoints (requires authentication)

- `POST /api/incidents/:id/actions` - Perform action on incident
  - Body: `{ action: "acknowledge" | "assign" | "resolve", note?: string }`

## Project Structure

```
resqnow/
├── app/                      # Next.js App Router
│   ├── api/                  # API routes
│   │   ├── auth/            # NextAuth endpoints
│   │   └── incidents/       # Incident endpoints
│   ├── dashboard/           # Protected dashboard
│   ├── incidents/[id]/      # Incident detail page
│   ├── login/               # Login page
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Home page (map + list)
│   ├── providers.tsx        # Client providers
│   └── globals.css          # Global styles
├── components/              # React components
│   ├── DashboardClient.tsx
│   ├── IncidentList.tsx
│   ├── Map.tsx
│   ├── MapView.tsx
│   ├── ReportIncidentButton.tsx
│   └── ReportIncidentModal.tsx
├── lib/                     # Utilities and configurations
│   ├── auth.ts             # NextAuth configuration
│   ├── db.ts               # Prisma client
│   ├── env.ts              # Environment validation
│   ├── geo.ts              # Geospatial utilities
│   └── validations.ts      # Zod schemas
├── prisma/
│   ├── schema.prisma       # Database schema
│   ├── seed.ts             # Seed script
│   └── migrations/         # Database migrations
├── __tests__/              # Test files
├── .github/workflows/      # CI/CD workflows
├── docker-compose.yml      # Docker Compose configuration
├── Dockerfile              # Production Docker image
└── README.md
```

## Database Schema

### User
- id, name, email, passwordHash, role (ADMIN|RESPONDER)

### Incident
- id, title, description, type, severity, status, lat, lng, addressText, reportCount
- Types: flood, fire, medical, roadblock, landslide, other
- Severity: low, medium, high
- Status: open, acknowledged, assigned, resolved

### IncidentReport
- id, incidentId, reporterNote, createdAt
- Tracks merged duplicate reports

### IncidentAuditLog
- id, incidentId, actorUserId, action, note, createdAt
- Actions: ACKNOWLEDGED, ASSIGNED, RESOLVED

## Deduplication Logic

When a new incident is reported:
1. Query incidents created in the last 30 minutes
2. Filter to non-resolved incidents
3. Calculate Haversine distance to each
4. If any incident is within 300 meters:
   - Increment reportCount on existing incident
   - Create IncidentReport entry
   - Return merged incident
5. Otherwise, create new incident

## Testing the API

### Create Incident
```bash
curl -X POST http://localhost:3000/api/incidents \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Flooding on Main Street",
    "description": "Heavy flooding blocking the road",
    "type": "flood",
    "severity": "high",
    "lat": 40.7128,
    "lng": -74.0060,
    "addressText": "Main Street, Downtown"
  }'
```

### List Incidents
```bash
curl http://localhost:3000/api/incidents
```

### Filter Incidents
```bash
curl "http://localhost:3000/api/incidents?type=flood&severity=high&status=open"
```

### Get Incident Details
```bash
curl http://localhost:3000/api/incidents/<incident-id>
```

## Deployment

### Option A: AWS ECS Fargate + RDS (Recommended for Production)

1. **Setup RDS PostgreSQL**:
   - Create RDS PostgreSQL instance
   - Note the connection string

2. **Build and Push Docker Image**:
```bash
# Build image
docker build -t resqnow:latest .

# Tag for ECR
docker tag resqnow:latest <account-id>.dkr.ecr.<region>.amazonaws.com/resqnow:latest

# Push to ECR
aws ecr get-login-password --region <region> | docker login --username AWS --password-stdin <account-id>.dkr.ecr.<region>.amazonaws.com
docker push <account-id>.dkr.ecr.<region>.amazonaws.com/resqnow:latest
```

3. **Create ECS Task Definition**:
   - Container: Use ECR image
   - Environment variables:
     - DATABASE_URL: RDS connection string
     - NEXTAUTH_URL: Your domain
     - NEXTAUTH_SECRET: Generate with `openssl rand -base64 32`
   - Port mapping: 3000

4. **Create ECS Service**:
   - Launch type: Fargate
   - Load balancer: Application Load Balancer
   - Target group: Port 3000
   - Health check: /

5. **Run Migrations**:
```bash
# One-time task or in container startup
npx prisma migrate deploy
npx prisma db seed
```

### Option B: EC2 with Docker Compose (Cost-Effective)

1. **Launch EC2 Instance**:
   - AMI: Amazon Linux 2023 or Ubuntu
   - Instance type: t3.small or larger
   - Security group: Allow ports 22, 80, 443, 3000

2. **Install Docker**:
```bash
# Amazon Linux 2023
sudo yum update -y
sudo yum install -y docker
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -a -G docker ec2-user

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

3. **Deploy Application**:
```bash
# Clone repository
git clone <repository-url>
cd resqnow

# Update .env with production values
cp .env.example .env
nano .env

# Start services
docker-compose up -d
```

4. **Setup Nginx Reverse Proxy** (optional):
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Environment Variables for Production

```env
DATABASE_URL="postgresql://user:password@host:5432/resqnow?schema=public"
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="<generate-with-openssl-rand-base64-32>"
NODE_ENV="production"
```

## Security Considerations

- All inputs validated with Zod schemas
- Passwords hashed with bcrypt (10 rounds)
- NextAuth JWT sessions
- SQL injection protection via Prisma
- XSS protection via React's built-in escaping
- CSRF protection via NextAuth
- Rate limiting: TODO (implement with upstash-ratelimit or similar)

## Performance Optimizations

- Database indexes on: createdAt, status, type, severity, (lat, lng)
- Next.js standalone output for smaller Docker images
- Static asset optimization
- Prisma connection pooling
- React Server Components for reduced client bundle

## Monitoring and Logging

- Application logs: stdout/stderr (captured by Docker)
- Database logs: PostgreSQL logs
- Recommended: Add Sentry for error tracking
- Recommended: Add Prometheus + Grafana for metrics

## Future Enhancements

- [ ] SMS/Email notifications for responders
- [ ] Real-time updates with WebSockets
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Image upload for incidents
- [ ] Geocoding API integration
- [ ] Rate limiting implementation
- [ ] Advanced clustering for map markers

## License

MIT

## Support

For issues and questions, please open a GitHub issue.

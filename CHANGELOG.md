# Changelog

All notable changes to ResQNow will be documented in this file.

## [1.0.0] - 2024-01-15

### Added
- Initial MVP release
- Public incident reporting with map interface
- Interactive map using Leaflet and OpenStreetMap
- Incident deduplication based on proximity (300m) and time (30 minutes)
- NGO/Responder dashboard with authentication
- Role-based access control (Admin, Responder)
- Incident status management (open, acknowledged, assigned, resolved)
- Audit logging for all incident actions
- Filtering by type, severity, and status
- Incident detail pages with timeline
- Docker and Docker Compose support
- CI/CD pipeline with GitHub Actions
- Comprehensive documentation
- Database migrations and seeding
- Health check endpoint
- Production-ready deployment configurations

### Features
- **Incident Types**: flood, fire, medical, roadblock, landslide, other
- **Severity Levels**: low, medium, high
- **Status Workflow**: open → acknowledged → assigned → resolved
- **Geospatial**: Haversine distance calculation for deduplication
- **Security**: bcrypt password hashing, NextAuth JWT sessions, Zod validation
- **Performance**: Database indexes, Next.js standalone output, Prisma connection pooling

### Technical Stack
- Next.js 14 with App Router
- TypeScript
- PostgreSQL with Prisma ORM
- NextAuth.js for authentication
- TailwindCSS for styling
- Leaflet for maps
- Docker for containerization

### Documentation
- README.md with quick start guide
- DEPLOYMENT.md with AWS and EC2 deployment instructions
- TESTING.md with comprehensive test cases
- API documentation with cURL examples

## [Unreleased]

### Planned Features
- SMS/Email notifications
- Real-time updates with WebSockets
- Mobile app (React Native)
- Advanced analytics dashboard
- Multi-language support
- Image upload for incidents
- Geocoding API integration
- Rate limiting implementation
- Advanced map clustering

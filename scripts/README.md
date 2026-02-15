# ResQNow Scripts

Utility scripts for ResQNow development and testing.

## Available Scripts

### setup.sh
**Purpose**: Initial project setup  
**Usage**: `./scripts/setup.sh`

**What it does**:
- Checks Node.js installation
- Checks Docker installation
- Creates .env file from .env.example
- Installs npm dependencies
- Generates Prisma Client
- Provides next steps

**When to use**:
- First time setting up the project
- After cloning the repository
- Setting up a new development environment

### test-api.sh
**Purpose**: Quick API endpoint testing  
**Usage**: `./scripts/test-api.sh`

**What it does**:
- Tests health check endpoint
- Creates a test incident
- Lists all incidents
- Filters incidents by type
- Gets incident details
- Tests deduplication
- Verifies report count

**Requirements**:
- Application must be running (docker-compose up)
- jq must be installed (for JSON parsing)

**When to use**:
- After starting the application
- Verifying API functionality
- Quick smoke testing
- Debugging API issues

## Making Scripts Executable

On Unix-based systems (Linux, macOS):
```bash
chmod +x scripts/setup.sh
chmod +x scripts/test-api.sh
```

On Windows:
- Use Git Bash or WSL to run the scripts
- Or run with: `bash scripts/setup.sh`

## Script Dependencies

### setup.sh
- Node.js 20+
- Docker
- npm

### test-api.sh
- Running ResQNow instance
- curl
- jq (optional, for pretty JSON output)

## Installing jq

### macOS
```bash
brew install jq
```

### Ubuntu/Debian
```bash
sudo apt-get install jq
```

### Windows
```bash
# Using Chocolatey
choco install jq

# Or download from: https://stedolan.github.io/jq/download/
```

## Troubleshooting

### Permission Denied
```bash
chmod +x scripts/*.sh
```

### Script Not Found
```bash
# Make sure you're in the project root
cd /path/to/resqnow
./scripts/setup.sh
```

### jq Not Found
Install jq or remove `| jq .` from test-api.sh commands

## Adding New Scripts

When adding new scripts:
1. Create script in `scripts/` directory
2. Add shebang: `#!/bin/bash`
3. Make executable: `chmod +x scripts/your-script.sh`
4. Document in this README
5. Add to .gitignore if needed

## Future Scripts

Potential scripts to add:
- `backup-db.sh` - Database backup
- `restore-db.sh` - Database restore
- `deploy.sh` - Automated deployment
- `load-test.sh` - Load testing
- `migrate.sh` - Database migration helper

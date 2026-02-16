# Security Policy

## 🔒 Security Best Practices

### Never Commit Secrets

**NEVER commit the following to version control:**
- `.env` files with real credentials
- Database passwords
- API keys
- JWT secrets
- Private keys or certificates
- User credentials (emails/passwords)

### Environment Variables

All sensitive configuration must be stored in environment variables:

```bash
# Generate secure secrets
openssl rand -base64 32

# Set environment variables
export DATABASE_URL="postgresql://user:password@host:5432/db"
export NEXTAUTH_SECRET="your-generated-secret-here"
export SEED_ADMIN_EMAIL="admin@yourdomain.com"
export SEED_ADMIN_PASSWORD="your-secure-password"
```

### Seed Data Security

The seed script (`prisma/seed.ts`) now:
- Reads credentials from environment variables
- Generates secure random passwords if not provided
- Displays generated passwords ONCE during seeding
- Never hardcodes credentials in source code

**To seed with custom credentials:**
```bash
export SEED_ADMIN_EMAIL="admin@yourdomain.com"
export SEED_ADMIN_PASSWORD="YourSecurePassword123!"
export SEED_RESPONDER_EMAIL="responder@yourdomain.com"
export SEED_RESPONDER_PASSWORD="AnotherSecurePassword456!"

npm run db:seed
```

**To seed with auto-generated passwords:**
```bash
npm run db:seed
# Save the displayed passwords immediately!
```

## 🛡️ Production Deployment Security

### 1. Generate Secure Secrets

```bash
# Generate NEXTAUTH_SECRET
openssl rand -base64 32

# Generate database password
openssl rand -base64 24
```

### 2. Set Environment Variables

**Never use default or example values in production!**

```bash
# Required environment variables
DATABASE_URL="postgresql://user:SECURE_PASSWORD@host:5432/db"
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="GENERATED_SECRET_HERE"
NODE_ENV="production"

# Seed credentials (optional, for initial setup)
SEED_ADMIN_EMAIL="admin@yourdomain.com"
SEED_ADMIN_PASSWORD="SECURE_PASSWORD_HERE"
SEED_RESPONDER_EMAIL="responder@yourdomain.com"
SEED_RESPONDER_PASSWORD="ANOTHER_SECURE_PASSWORD"
```

### 3. Rotate Credentials Regularly

- Change database passwords every 90 days
- Rotate NEXTAUTH_SECRET every 6 months
- Update user passwords regularly
- Revoke and regenerate API keys periodically

## 🚨 If Credentials Were Exposed

If you accidentally committed secrets to Git:

### 1. Immediately Rotate All Credentials

```bash
# Generate new secrets
NEW_SECRET=$(openssl rand -base64 32)
NEW_DB_PASSWORD=$(openssl rand -base64 24)

# Update environment variables
# Update database password
# Update NEXTAUTH_SECRET
# Update all user passwords
```

### 2. Rewrite Git History

See [GIT_HISTORY_CLEANUP.md](GIT_HISTORY_CLEANUP.md) for detailed instructions.

### 3. Force Push (Carefully!)

```bash
# After rewriting history
git push --force-with-lease origin main
```

### 4. Notify Team

- Inform all team members
- Ensure everyone pulls the cleaned history
- Verify no one has the old credentials cached

## 🔍 Secret Scanning

### Local Scanning with gitleaks

```bash
# Install gitleaks
# macOS
brew install gitleaks

# Windows
choco install gitleaks

# Linux
wget https://github.com/gitleaks/gitleaks/releases/download/v8.18.0/gitleaks_8.18.0_linux_x64.tar.gz
tar -xzf gitleaks_8.18.0_linux_x64.tar.gz

# Scan repository
gitleaks detect --source . --verbose

# Scan before commit
gitleaks protect --staged --verbose
```

### Pre-commit Hook

Install the pre-commit hook to prevent committing secrets:

```bash
# Copy the hook
cp .githooks/pre-commit .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
```

### GitHub Actions

The repository includes a GitHub Actions workflow that:
- Scans for secrets on every PR
- Blocks merges if secrets are detected
- Runs gitleaks automatically

## 📋 Security Checklist

Before deploying to production:

- [ ] All secrets are in environment variables
- [ ] No hardcoded credentials in code
- [ ] `.env` files are in `.gitignore`
- [ ] NEXTAUTH_SECRET is generated and secure (32+ chars)
- [ ] Database password is strong and unique
- [ ] Seed credentials are set via environment variables
- [ ] All default/example credentials are changed
- [ ] Git history is clean (no committed secrets)
- [ ] Secret scanning is enabled
- [ ] Team is trained on security practices

## 🔐 Password Requirements

### User Passwords
- Minimum 12 characters
- Mix of uppercase, lowercase, numbers, symbols
- No common words or patterns
- Use a password manager

### System Secrets
- Minimum 32 characters
- Generated using cryptographically secure methods
- Unique per environment (dev/staging/prod)
- Never reused across systems

## 📞 Reporting Security Issues

If you discover a security vulnerability:

1. **DO NOT** open a public issue
2. Email security@yourdomain.com
3. Include:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

## 🔄 Security Updates

- Review security practices quarterly
- Update dependencies regularly
- Monitor security advisories
- Conduct security audits annually

## 📚 Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)
- [CIS Controls](https://www.cisecurity.org/controls)
- [GitHub Security Best Practices](https://docs.github.com/en/code-security)

---

**Remember: Security is everyone's responsibility!** 🛡️

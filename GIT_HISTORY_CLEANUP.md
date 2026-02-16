# Git History Cleanup - Remove Committed Secrets

## ⚠️ WARNING

**This process rewrites Git history and requires force pushing. Coordinate with your team before proceeding!**

## 🎯 What This Does

Removes all traces of committed secrets from Git history:
- Hardcoded passwords (admin123, responder123, resqnow123)
- Email addresses (admin@resqnow.com, responder@resqnow.com)
- Database connection strings with credentials
- NEXTAUTH_SECRET values
- Any committed `.env` files

## 📋 Prerequisites

1. **Backup your repository**
   ```bash
   git clone --mirror <repository-url> backup-repo.git
   ```

2. **Install git-filter-repo**
   ```bash
   # macOS
   brew install git-filter-repo
   
   # Linux
   pip3 install git-filter-repo
   
   # Windows
   pip install git-filter-repo
   ```

3. **Notify your team**
   - Everyone must stop pushing
   - Everyone must re-clone after cleanup
   - Coordinate a maintenance window

## 🔧 Step 1: Create Replacements File

Create a file named `replacements.txt`:

```bash
cat > replacements.txt << 'EOF'
# Passwords
admin123==>REDACTED_PASSWORD
responder123==>REDACTED_PASSWORD
resqnow123==>REDACTED_PASSWORD

# Email addresses
admin@resqnow.com==>admin@example.com
responder@resqnow.com==>responder@example.com

# Database URLs with credentials
postgresql://resqnow:resqnow123@==>postgresql://username:password@
postgresql://resqnow:resqnow123@localhost:5432/resqnow==>postgresql://username:password@localhost:5432/resqnow
postgresql://resqnow:resqnow123@postgres:5432/resqnow==>postgresql://username:password@postgres:5432/resqnow

# NextAuth secrets
change-this-to-a-random-secret-in-production-min-32-chars==>GENERATE_YOUR_OWN_SECRET
local-dev-secret-change-in-production-min-32-chars==>GENERATE_YOUR_OWN_SECRET

# Environment variable values
POSTGRES_PASSWORD=resqnow123==>POSTGRES_PASSWORD=changeme
POSTGRES_PASSWORD: resqnow123==>POSTGRES_PASSWORD: changeme
EOF
```

## 🔧 Step 2: Remove Committed .env Files

```bash
# Remove any .env files from history
git-filter-repo --invert-paths --path .env --path .env.local --path .env.production --force
```

## 🔧 Step 3: Replace Secrets in History

```bash
# Replace all occurrences of secrets
git-filter-repo --replace-text replacements.txt --force
```

## 🔧 Step 4: Verify Changes

```bash
# Search for any remaining secrets
git log --all --full-history --source --pretty=format: -S "admin123"
git log --all --full-history --source --pretty=format: -S "resqnow123"
git log --all --full-history --source --pretty=format: -S "admin@resqnow.com"

# If any results appear, repeat step 3 with updated replacements
```

## 🔧 Step 5: Force Push (DANGEROUS!)

```bash
# Add remote back (git-filter-repo removes it)
git remote add origin <repository-url>

# Force push with lease (safer than --force)
git push --force-with-lease --all origin
git push --force-with-lease --tags origin

# If force-with-lease fails, use --force (only if you're sure!)
# git push --force --all origin
# git push --force --tags origin
```

## 🔧 Step 6: Invalidate GitHub Cached Secrets

### GitHub Actions

1. Go to repository Settings → Secrets and variables → Actions
2. Delete and recreate all secrets
3. Update with new secure values

### GitHub Pages (if used)

1. Go to Settings → Pages
2. Disable and re-enable to clear cache

### GitHub Packages (if used)

1. Delete old packages
2. Republish with new credentials

## 🔧 Step 7: Rotate All Credentials

**Immediately change all exposed credentials:**

```bash
# Generate new secrets
NEW_NEXTAUTH_SECRET=$(openssl rand -base64 32)
NEW_DB_PASSWORD=$(openssl rand -base64 24)

# Update production environment
# Update staging environment
# Update development .env files (locally only)
```

### Database Password

```sql
-- Connect to PostgreSQL
psql -U postgres

-- Change password
ALTER USER resqnow WITH PASSWORD 'NEW_SECURE_PASSWORD';
```

### User Passwords

```bash
# Reset all user passwords via admin panel or database
# Force password reset on next login
```

## 📢 Step 8: Notify Team

Send this message to your team:

```
🚨 URGENT: Git History Rewrite Completed

The repository history has been rewritten to remove committed secrets.

ACTION REQUIRED:
1. Delete your local repository
2. Clone fresh from GitHub: git clone <repository-url>
3. Update your .env file with new credentials (check team docs)
4. DO NOT push from old clones

New credentials:
- Database password: [see secure channel]
- NEXTAUTH_SECRET: [see secure channel]
- Seed credentials: [see secure channel]

Questions? Contact [security lead]
```

## 🔍 Step 9: Verify Cleanup

```bash
# Clone fresh copy
git clone <repository-url> verify-repo
cd verify-repo

# Search for secrets
git log --all --full-history -S "admin123"
git log --all --full-history -S "resqnow123"
git grep -i "admin@resqnow.com" $(git rev-list --all)

# Should return no results
```

## 🛡️ Step 10: Prevent Future Leaks

### Install Pre-commit Hook

```bash
# Install gitleaks
brew install gitleaks  # macOS
choco install gitleaks # Windows

# Setup pre-commit hook
cat > .git/hooks/pre-commit << 'EOF'
#!/bin/sh
gitleaks protect --staged --verbose
EOF

chmod +x .git/hooks/pre-commit
```

### Enable GitHub Secret Scanning

1. Go to Settings → Code security and analysis
2. Enable "Secret scanning"
3. Enable "Push protection"

## 📋 Cleanup Checklist

- [ ] Backup created
- [ ] Team notified (before)
- [ ] git-filter-repo installed
- [ ] Replacements file created
- [ ] .env files removed from history
- [ ] Secrets replaced in history
- [ ] Changes verified
- [ ] Force push completed
- [ ] GitHub secrets invalidated
- [ ] All credentials rotated
- [ ] Team notified (after)
- [ ] Everyone re-cloned
- [ ] Pre-commit hooks installed
- [ ] Secret scanning enabled

## 🆘 Troubleshooting

### "remote: error: GH013: Repository rule violations found"

GitHub detected secrets in your push. Review the error and update `replacements.txt`.

### "Updates were rejected because the remote contains work"

Someone pushed after you started. Coordinate with team and retry.

### "fatal: refusing to merge unrelated histories"

Expected after history rewrite. Team must delete and re-clone.

### Secrets still appear in GitHub UI

- GitHub caches may take 24-48 hours to clear
- Contact GitHub Support to force cache invalidation
- Rotate credentials immediately regardless

## 📞 Need Help?

If you're unsure about any step:
1. Stop and ask for help
2. Don't force push without verification
3. Keep your backup safe
4. Document what you did

## 🔄 Alternative: Start Fresh

If history rewrite is too risky:

1. Create new repository
2. Copy current code (without .git)
3. Initialize new Git history
4. Migrate issues/PRs manually
5. Archive old repository

---

**Remember: Prevention is better than cleanup. Never commit secrets!** 🔒

# Git Guide - Full-Stack Next.js App

## Repository Overview

This repository contains a full-stack Next.js application with Docker deployment capabilities.

## Current Status

```bash
Branch: main
Commit: Initial commit with full Docker setup
```

## Git Configuration

### Recommended Git Settings

```bash
# Set your name and email (if not already set)
git config user.name "Your Name"
git config user.email "your.email@example.com"

# For this project only
git config --local user.name "Your Name"
git config --local user.email "your.email@example.com"

# Enable colored output
git config --global color.ui auto

# Set default branch name
git config --global init.defaultBranch main
```

## Common Git Commands

### Checking Status

```bash
# Check current status
git status

# Short status
git status -s

# Show branch info
git branch -v
```

### Making Commits

```bash
# Stage all changes
git add .

# Stage specific files
git add src/app/page.tsx

# Commit with message
git commit -m "Add new feature"

# Commit with detailed message
git commit -m "Feature: Add user authentication

- Implement login/logout
- Add JWT tokens
- Create auth middleware

🤖 Generated with Claude Code"

# Amend last commit
git commit --amend -m "Updated message"
```

### Viewing History

```bash
# View commit history
git log

# One line per commit
git log --oneline

# Last 5 commits
git log --oneline -5

# Graphical view
git log --oneline --graph --all

# Show changes in commits
git log -p

# See who changed what
git blame src/app/page.tsx
```

### Working with Branches

```bash
# List branches
git branch

# Create new branch
git branch feature/user-auth

# Switch to branch
git checkout feature/user-auth

# Create and switch in one command
git checkout -b feature/user-auth

# Delete branch
git branch -d feature/user-auth

# Force delete
git branch -D feature/user-auth

# Rename current branch
git branch -m new-branch-name
```

### Undoing Changes

```bash
# Discard changes in working directory
git restore src/app/page.tsx

# Unstage files
git restore --staged src/app/page.tsx

# Revert last commit (creates new commit)
git revert HEAD

# Reset to previous commit (careful!)
git reset --soft HEAD~1  # Keep changes staged
git reset --hard HEAD~1  # Discard all changes
```

## Working with Remote Repository

### Initial Setup

```bash
# Add remote repository
git remote add origin https://github.com/username/fullstack-app.git

# Or with SSH
git remote add origin git@github.com:username/fullstack-app.git

# Verify remote
git remote -v
```

### Pushing Changes

```bash
# Push to remote
git push origin main

# Set upstream and push
git push -u origin main

# Push all branches
git push --all origin

# Push tags
git push --tags
```

### Pulling Changes

```bash
# Fetch and merge
git pull origin main

# Fetch only
git fetch origin

# Pull with rebase
git pull --rebase origin main
```

### Syncing with Remote

```bash
# Update all remote branches
git fetch --all

# See remote branches
git branch -r

# Checkout remote branch
git checkout -b feature/new-feature origin/feature/new-feature
```

## Git Workflow

### Feature Branch Workflow

```bash
# 1. Update main branch
git checkout main
git pull origin main

# 2. Create feature branch
git checkout -b feature/add-comments

# 3. Make changes and commit
git add .
git commit -m "Add comments feature"

# 4. Push feature branch
git push -u origin feature/add-comments

# 5. Create Pull Request on GitHub/GitLab

# 6. After merge, cleanup
git checkout main
git pull origin main
git branch -d feature/add-comments
```

### Hotfix Workflow

```bash
# 1. Create hotfix branch from main
git checkout main
git checkout -b hotfix/fix-login-bug

# 2. Fix the bug
git add .
git commit -m "Fix: Resolve login authentication issue"

# 3. Push and merge
git push -u origin hotfix/fix-login-bug

# 4. After merge, update main
git checkout main
git pull origin main
```

## .gitignore

Important files already ignored:

```
# Dependencies
node_modules/

# Environment files
.env*
!.env.example
!.env.production.example

# Next.js
.next/
out/

# Database
*.sql
backup_*.sql

# Docker
docker-compose.override.yml

# IDE
.vscode/
.idea/
```

## Git Aliases (Optional)

Add to `~/.gitconfig`:

```ini
[alias]
    st = status
    co = checkout
    br = branch
    ci = commit
    unstage = restore --staged
    last = log -1 HEAD
    visual = log --oneline --graph --all --decorate
    amend = commit --amend --no-edit
```

Usage:
```bash
git st          # Instead of git status
git co main     # Instead of git checkout main
git visual      # Pretty log view
```

## Best Practices

### Commit Messages

**Good commit message structure:**

```
Type: Short description (50 chars or less)

Longer explanation if needed (wrap at 72 chars)
- Bullet points are okay
- Use imperative mood: "Add" not "Added"

🤖 Generated with Claude Code
```

**Commit types:**
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Formatting, missing semicolons, etc.
- `refactor:` Code restructuring
- `test:` Adding tests
- `chore:` Maintenance tasks

**Examples:**

```bash
git commit -m "feat: Add user profile page"
git commit -m "fix: Resolve database connection timeout"
git commit -m "docs: Update API documentation"
git commit -m "refactor: Simplify authentication logic"
```

### When to Commit

- ✅ After completing a logical unit of work
- ✅ Before switching branches
- ✅ At the end of each work session
- ✅ When tests are passing
- ❌ Don't commit broken code
- ❌ Don't commit sensitive data

### What to Commit

✅ **Include:**
- Source code
- Configuration files
- Documentation
- Tests
- `.env.example` files

❌ **Don't include:**
- `node_modules/`
- `.env` with secrets
- Build artifacts (`dist/`, `.next/`)
- Database files
- IDE settings (unless team-shared)
- Logs

## GitHub/GitLab Setup

### Create Repository on GitHub

1. Go to https://github.com/new
2. Name: `fullstack-app` or similar
3. Don't initialize with README (we already have one)
4. Create repository

### Connect Local to Remote

```bash
# Add remote
git remote add origin git@github.com:username/fullstack-app.git

# Push initial commit
git push -u origin main

# Verify
git remote -v
```

### SSH Key Setup (Recommended)

```bash
# Generate SSH key
ssh-keygen -t ed25519 -C "your.email@example.com"

# Copy public key
cat ~/.ssh/id_ed25519.pub

# Add to GitHub: Settings → SSH and GPG keys → New SSH key

# Test connection
ssh -T git@github.com
```

## Useful Git Commands for This Project

### Check What's Changed

```bash
# See modified files
git status -s

# See actual changes
git diff

# See changes in staged files
git diff --staged

# See changes in specific file
git diff src/app/page.tsx
```

### Working with Docker Files

```bash
# Add only Docker files
git add Dockerfile docker-compose*.yml .dockerignore

# Commit Docker changes
git commit -m "chore: Update Docker configuration"

# See Docker-related changes
git log --oneline -- docker-compose.yml
```

### Tagging Versions

```bash
# Create tag
git tag v1.0.0

# Create annotated tag
git tag -a v1.0.0 -m "Version 1.0.0 - Initial release"

# Push tags
git push --tags

# List tags
git tag -l

# Checkout tag
git checkout v1.0.0
```

## Troubleshooting

### Problem: Committed Sensitive File

```bash
# Remove from last commit
git rm --cached .env
git commit --amend --no-edit

# Remove from history (careful!)
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch .env" \
  --prune-empty --tag-name-filter cat -- --all
```

### Problem: Wrong Commit Message

```bash
# Fix last commit message
git commit --amend -m "New message"

# If already pushed
git commit --amend -m "New message"
git push --force-with-lease origin main
```

### Problem: Accidentally Committed to Main

```bash
# Move last commit to new branch
git branch feature/my-feature
git reset --hard HEAD~1
git checkout feature/my-feature
```

### Problem: Need to Undo Last Commit

```bash
# Keep changes
git reset --soft HEAD~1

# Discard changes
git reset --hard HEAD~1
```

## Git Hooks (Optional)

Create `.git/hooks/pre-commit`:

```bash
#!/bin/bash

# Run linter before commit
npm run lint

# Run tests
npm run test
```

Make executable:
```bash
chmod +x .git/hooks/pre-commit
```

## Quick Reference

```bash
# Daily workflow
git pull                    # Update from remote
git checkout -b feature/x   # Create feature branch
# ... make changes ...
git add .                   # Stage changes
git commit -m "message"     # Commit
git push -u origin feature/x  # Push to remote

# Check status
git status
git log --oneline

# Undo changes
git restore file.txt        # Discard changes
git restore --staged file.txt  # Unstage

# Branch management
git branch                  # List branches
git checkout main           # Switch branch
git merge feature/x         # Merge branch
git branch -d feature/x     # Delete branch
```

## Resources

- [Git Documentation](https://git-scm.com/doc)
- [GitHub Guides](https://guides.github.com/)
- [Git Cheat Sheet](https://education.github.com/git-cheat-sheet-education.pdf)
- [Conventional Commits](https://www.conventionalcommits.org/)

## Next Steps

1. **Create GitHub/GitLab repository**
2. **Push code:**
   ```bash
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
3. **Set up branch protection rules**
4. **Configure CI/CD** (GitHub Actions, GitLab CI)
5. **Invite collaborators**

---

**Repository initialized and ready for collaboration! 🚀**

# Files Excluded from Git Repository

This document lists the types of files that are intentionally excluded from version control via `.gitignore`.

## Environment & Secrets
- `.env` - Environment variables with sensitive data (API keys, passwords)
- `.env.local` - Local environment overrides
- `backend/.env` - Backend-specific environment file
- **Note**: `.env.example` and `.env.docker` ARE committed as templates

## Build Artifacts & Dependencies
- `node_modules/` - NPM dependencies (frontend)
- `venv/`, `env/`, `ENV/` - Python virtual environments
- `.next/` - Next.js build output
- `out/` - Next.js static export
- `build/`, `dist/` - Build directories

## Database & Static Files
- `db.sqlite3` - SQLite database (if used)
- `postgres_data/` - PostgreSQL data volume
- `staticfiles/`, `backend/staticfiles/` - Collected Django static files
- `media/`, `backend/media/` - User-uploaded files
- `static_volume/`, `media_volume/` - Docker volumes

## Logs & Cache
- `*.log` - All log files
- `*.pyc`, `__pycache__/` - Python bytecode
- `.pytest_cache/` - Pytest cache
- `.coverage`, `htmlcov/` - Test coverage data
- `*.tsbuildinfo` - TypeScript build info
- `next-env.d.ts` - Next.js TypeScript declarations

## IDE & OS Files
- `.vscode/`, `.idea/` - IDE settings
- `.DS_Store` - macOS metadata
- `Thumbs.db` - Windows thumbnails
- `*.swp`, `*.swo`, `*~` - Editor temp files

## What IS Committed
✅ Source code (Python, TypeScript, JavaScript)
✅ Configuration templates (`.env.example`, `.env.docker`)
✅ Docker configuration (`Dockerfile`, `docker-compose.yml`)
✅ Database migrations (`*/migrations/*.py`)
✅ Documentation (`*.md`)
✅ Package definitions (`package.json`, `requirements.txt`)
✅ Git configuration (`.gitignore`)

## Security Best Practices
- Never commit `.env` files with real credentials
- Never commit API keys or passwords
- Always use `.env.example` as templates
- Keep sensitive data in environment variables
- Use different credentials for development and production

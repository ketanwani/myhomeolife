# 🐳 Docker Quick Start - HomeoCare

Get HomeoCare running with Docker in **3 minutes**!

## Prerequisites

✅ Docker Desktop installed (Windows/Mac) or Docker Engine (Linux)

## Setup & Run

### 1️⃣ Configure Environment
```bash
# Copy environment template
cp .env.docker .env

# (Optional) Edit .env for custom settings
```

### 2️⃣ Start Everything
```bash
# Build and start all services
docker-compose up -d --build
```

**Wait 30-60 seconds for services to initialize...**

### 3️⃣ Create Admin User
```bash
# Create superuser account
docker-compose exec backend python manage.py createsuperuser
```

### 4️⃣ Access Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api
- **Django Admin**: http://localhost:8000/admin

## 🎉 That's It!

You're now running:
- ✅ Next.js Frontend (port 3000)
- ✅ Django Backend (port 8000)
- ✅ PostgreSQL Database (port 5432)

## Common Commands

```bash
# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Restart services
docker-compose restart

# Backend shell
docker-compose exec backend bash

# Database backup
docker-compose exec db pg_dump -U postgres homeocare_db > backup.sql
```

## Troubleshooting

**Services not starting?**
```bash
docker-compose logs
```

**Port already in use?**
```bash
# Stop all containers
docker-compose down

# Check what's using the port
netstat -ano | findstr :3000  # Windows
lsof -i :3000  # Mac/Linux
```

**Need to reset everything?**
```bash
docker-compose down -v
docker-compose up -d --build
```

## Next Steps

1. Open http://localhost:3000
2. Click "Register" to create doctor account
3. Add patients, consultations, and invoices!

## Full Documentation

For detailed Docker documentation, see [DOCKER_SETUP.md](DOCKER_SETUP.md)

---

**Happy Dockerizing! 🐳**

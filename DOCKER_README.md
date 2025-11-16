# 🐳 HomeoCare Docker Configuration

## What's Included

Your HomeoCare project now has **complete Docker support** for easy deployment and development!

## 📦 Docker Files Created

### Core Configuration
- **docker-compose.yml** - Multi-container orchestration
- **.env.docker** - Environment template for Docker
- **backend/Dockerfile** - Backend container definition
- **backend/docker-entrypoint.sh** - Backend startup script
- **frontend/Dockerfile** - Frontend container with multi-stage build
- **backend/.dockerignore** - Exclude unnecessary files
- **frontend/.dockerignore** - Exclude unnecessary files

### Production Support
- **nginx/nginx.conf** - Main Nginx configuration
- **nginx/conf.d/default.conf** - Reverse proxy settings
- Support for SSL/TLS certificates

### Documentation
- **DOCKER_QUICKSTART.md** - 3-minute setup guide
- **DOCKER_SETUP.md** - Comprehensive Docker documentation
- Updated **README.md** with Docker instructions

## 🚀 Quick Start

```bash
# 1. Copy environment file
cp .env.docker .env

# 2. Start all services
docker-compose up -d --build

# 3. Create admin user
docker-compose exec backend python manage.py createsuperuser

# 4. Open browser
http://localhost:3000
```

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Nginx (Optional)                  │
│              Reverse Proxy & SSL                     │
│                   Port 80/443                        │
└─────────────┬───────────────────────┬────────────────┘
              │                       │
    ┌─────────▼─────────┐   ┌────────▼──────────┐
    │   Next.js         │   │   Django          │
    │   Frontend        │   │   Backend         │
    │   Port 3000       │   │   Port 8000       │
    └───────────────────┘   └────────┬──────────┘
                                     │
                            ┌────────▼──────────┐
                            │   PostgreSQL      │
                            │   Database        │
                            │   Port 5432       │
                            └───────────────────┘
```

## 🎯 Containers

### 1. Database Container (PostgreSQL)
- **Image**: postgres:14-alpine
- **Port**: 5432
- **Volume**: postgres_data (persistent)
- **Health Check**: pg_isready

### 2. Backend Container (Django)
- **Build**: backend/Dockerfile
- **Port**: 8000
- **Volumes**:
  - Code (for hot reload)
  - Static files
  - Media files
- **Auto-runs**: Migrations, collectstatic
- **Server**: Gunicorn (3 workers)

### 3. Frontend Container (Next.js)
- **Build**: Multi-stage Dockerfile
- **Port**: 3000
- **Optimized**: Standalone output mode
- **User**: Non-root (nextjs)

### 4. Nginx Container (Production)
- **Image**: nginx:alpine
- **Ports**: 80, 443
- **Config**: Reverse proxy for backend & frontend
- **Profile**: Production only

## 📝 Environment Variables

### Database
```bash
DATABASE_NAME=homeocare_db
DATABASE_USER=postgres
DATABASE_PASSWORD=secure_password
DATABASE_HOST=db
DATABASE_PORT=5432
```

### Django
```bash
SECRET_KEY=your-secret-key
DEBUG=False
ALLOWED_HOSTS=localhost,yourdomain.com
```

### Frontend
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

### Clinic Info
```bash
CLINIC_NAME=Your Clinic Name
CLINIC_ADDRESS=Your Address
CLINIC_PHONE=+1234567890
CLINIC_EMAIL=info@clinic.com
```

## 🔧 Common Commands

### Service Management
```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# Restart service
docker-compose restart backend

# View logs
docker-compose logs -f backend
```

### Development
```bash
# Backend shell
docker-compose exec backend bash

# Run migrations
docker-compose exec backend python manage.py migrate

# Create superuser
docker-compose exec backend python manage.py createsuperuser

# Frontend shell
docker-compose exec frontend sh
```

### Database
```bash
# PostgreSQL shell
docker-compose exec db psql -U postgres -d homeocare_db

# Backup database
docker-compose exec db pg_dump -U postgres homeocare_db > backup.sql

# Restore database
docker-compose exec -T db psql -U postgres homeocare_db < backup.sql
```

## 🌍 Deployment Options

### 1. Docker Compose (VPS)
```bash
# On your server
git clone your-repo
cd homeolife
cp .env.docker .env
# Edit .env with production values
docker-compose --profile production up -d
```

### 2. AWS ECS
- Push images to ECR
- Create task definitions
- Deploy services

### 3. DigitalOcean App Platform
- Connect GitHub
- Auto-detects Dockerfiles
- One-click deploy

### 4. Railway
- Import repository
- Automatic deployment
- Built-in PostgreSQL

### 5. Google Cloud Run
- Build containers
- Deploy to Cloud Run
- Auto-scaling

## 🔒 Production Checklist

Before deploying:

- [ ] Change `SECRET_KEY` to strong random value
- [ ] Set `DEBUG=False`
- [ ] Update `ALLOWED_HOSTS` with domain
- [ ] Set strong `DATABASE_PASSWORD`
- [ ] Configure SSL certificates (Nginx)
- [ ] Update CORS origins
- [ ] Set up database backups
- [ ] Configure monitoring
- [ ] Review security settings
- [ ] Test all functionality

## 🎨 Customization

### Add Python Package
1. Add to `backend/requirements.txt`
2. Rebuild: `docker-compose build backend`

### Add NPM Package
1. `docker-compose exec frontend npm install package`
2. Or add to package.json and rebuild

### Change Ports
Edit `docker-compose.yml`:
```yaml
services:
  backend:
    ports:
      - "8001:8000"  # Host:Container
```

### Custom Nginx Config
Edit `nginx/conf.d/default.conf`

## 🐛 Troubleshooting

### Port Conflicts
```bash
# Check what's using port
netstat -ano | findstr :8000  # Windows
lsof -i :8000  # Mac/Linux

# Use different port
# Edit docker-compose.yml ports section
```

### Database Connection Failed
```bash
# Check database is running
docker-compose ps db

# View database logs
docker-compose logs db

# Verify connection from backend
docker-compose exec backend python manage.py dbshell
```

### Container Keeps Restarting
```bash
# Check logs
docker-compose logs backend

# Check health
docker-compose ps
```

### Out of Disk Space
```bash
# Clean up
docker system prune -a --volumes

# Check usage
docker system df
```

## 📊 Monitoring

### Health Checks
```bash
# Check all services
docker-compose ps

# Container stats
docker stats
```

### Logs
```bash
# All logs
docker-compose logs -f

# Specific service
docker-compose logs -f backend

# Last 100 lines
docker-compose logs --tail=100 backend
```

## 🔄 Updates

### Update Code
```bash
git pull
docker-compose build
docker-compose up -d
```

### Update Images
```bash
docker-compose pull
docker-compose up -d
```

## 💾 Backup Strategy

### Database Backup
```bash
# Create backup
docker-compose exec db pg_dump -U postgres homeocare_db > backup_$(date +%Y%m%d).sql

# Automated daily backup (cron)
0 2 * * * cd /path/to/homeolife && docker-compose exec -T db pg_dump -U postgres homeocare_db > backup_$(date +\%Y\%m\%d).sql
```

### Volume Backup
```bash
docker run --rm -v homeolife_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres_data.tar.gz /data
```

## 🚀 Performance Tips

1. **Use .dockerignore** - Already configured
2. **Multi-stage builds** - Frontend uses this
3. **Layer caching** - Optimize Dockerfile order
4. **Volume mounts** - For development hot reload
5. **Resource limits** - Set in docker-compose.yml

## 📚 Resources

- **Quick Start**: [DOCKER_QUICKSTART.md](DOCKER_QUICKSTART.md)
- **Full Guide**: [DOCKER_SETUP.md](DOCKER_SETUP.md)
- **Main README**: [README.md](README.md)

## ✅ Benefits of Docker Setup

✅ **One Command Setup** - No manual dependency installation
✅ **Consistent Environment** - Same on all machines
✅ **Easy Deployment** - Deploy anywhere Docker runs
✅ **Isolated Services** - Each service in own container
✅ **Production Ready** - Includes Nginx, SSL support
✅ **Development Friendly** - Hot reload enabled
✅ **Easy Scaling** - Scale services independently
✅ **Portable** - Works on Windows, Mac, Linux

---

**Your HomeoCare application is now fully Dockerized! 🐳**

Start developing with `docker-compose up -d` and deploy anywhere! 🚀

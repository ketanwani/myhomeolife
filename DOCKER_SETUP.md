# HomeoCare - Docker Setup Guide

Complete guide for running HomeoCare with Docker for easy deployment and development.

## 🐳 Prerequisites

- **Docker** 20.10 or higher
- **Docker Compose** 2.0 or higher

### Install Docker

**Windows:**
- Download Docker Desktop from https://www.docker.com/products/docker-desktop

**Mac:**
- Download Docker Desktop from https://www.docker.com/products/docker-desktop

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install docker.io docker-compose
sudo usermod -aG docker $USER
```

Verify installation:
```bash
docker --version
docker-compose --version
```

## 🚀 Quick Start (3 minutes)

### 1. Clone and Configure

```bash
cd homeolife

# Copy environment file
cp .env.docker .env

# Edit .env with your settings (optional for development)
nano .env
```

### 2. Build and Run

```bash
# Build and start all containers
docker-compose up --build

# Or run in background (detached mode)
docker-compose up -d --build
```

That's it! The application is now running:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api
- **Django Admin**: http://localhost:8000/admin

### 3. Create Admin User

```bash
# Create superuser for Django admin
docker-compose exec backend python manage.py createsuperuser
```

Follow the prompts to create your admin account.

### 4. Access the Application

Open browser to http://localhost:3000 and register your first doctor account!

## 📋 Docker Commands Cheat Sheet

### Container Management

```bash
# Start all services
docker-compose up

# Start in background
docker-compose up -d

# Stop all services
docker-compose down

# Stop and remove volumes (deletes database!)
docker-compose down -v

# Restart all services
docker-compose restart

# Restart specific service
docker-compose restart backend
docker-compose restart frontend
```

### Logs and Monitoring

```bash
# View logs (all services)
docker-compose logs

# View logs (specific service)
docker-compose logs backend
docker-compose logs frontend
docker-compose logs db

# Follow logs in real-time
docker-compose logs -f

# View last 100 lines
docker-compose logs --tail=100
```

### Execute Commands in Containers

```bash
# Backend shell
docker-compose exec backend bash

# Run Django management commands
docker-compose exec backend python manage.py migrate
docker-compose exec backend python manage.py createsuperuser
docker-compose exec backend python manage.py collectstatic

# Database shell
docker-compose exec db psql -U postgres -d homeocare_db

# Frontend shell
docker-compose exec frontend sh
```

### Database Operations

```bash
# Backup database
docker-compose exec db pg_dump -U postgres homeocare_db > backup.sql

# Restore database
docker-compose exec -T db psql -U postgres homeocare_db < backup.sql

# Access PostgreSQL CLI
docker-compose exec db psql -U postgres -d homeocare_db
```

### Rebuild and Update

```bash
# Rebuild specific service
docker-compose build backend
docker-compose build frontend

# Rebuild without cache
docker-compose build --no-cache

# Pull latest images
docker-compose pull

# Update and restart
docker-compose up -d --build
```

## 🔧 Configuration

### Environment Variables

Edit `.env` file in the root directory:

```bash
# Database
DATABASE_NAME=homeocare_db
DATABASE_USER=postgres
DATABASE_PASSWORD=your_secure_password
DATABASE_HOST=db
DATABASE_PORT=5432

# Django
SECRET_KEY=your-secret-key-min-50-chars
DEBUG=False
ALLOWED_HOSTS=localhost,127.0.0.1,yourdomain.com

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:8000/api

# Clinic Info
CLINIC_NAME=Your Clinic Name
CLINIC_ADDRESS=Your Address
CLINIC_PHONE=Your Phone
CLINIC_EMAIL=your@email.com

# OpenAI (optional)
OPENAI_API_KEY=sk-your-key
```

### Port Configuration

Default ports in `docker-compose.yml`:
- **Frontend**: 3000
- **Backend**: 8000
- **Database**: 5432
- **Nginx** (production): 80, 443

To change ports, edit `docker-compose.yml`:
```yaml
services:
  backend:
    ports:
      - "8001:8000"  # Map to different host port
```

## 🏭 Production Deployment

### Option 1: Docker Compose with Nginx

Enable Nginx reverse proxy:

```bash
# Start with production profile
docker-compose --profile production up -d
```

This starts all services including Nginx on port 80.

### Option 2: Deploy to Cloud

#### Deploy to AWS ECS

1. **Build and push images:**
```bash
# Login to AWS ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ECR_URL

# Build and tag
docker build -t homeocare-backend ./backend
docker tag homeocare-backend:latest YOUR_ECR_URL/homeocare-backend:latest

docker build -t homeocare-frontend ./frontend
docker tag homeocare-frontend:latest YOUR_ECR_URL/homeocare-frontend:latest

# Push
docker push YOUR_ECR_URL/homeocare-backend:latest
docker push YOUR_ECR_URL/homeocare-frontend:latest
```

2. **Create ECS task definitions and services**

#### Deploy to DigitalOcean App Platform

1. Connect GitHub repository
2. Configure build settings:
   - Backend: Dockerfile at `backend/Dockerfile`
   - Frontend: Dockerfile at `frontend/Dockerfile`
3. Add environment variables
4. Deploy

#### Deploy to Railway

1. Create new project
2. Add PostgreSQL database
3. Deploy from GitHub
4. Configure environment variables
5. Railway auto-detects Dockerfile

### Production Checklist

Before deploying to production:

- [ ] Change `SECRET_KEY` to a strong random value
- [ ] Set `DEBUG=False`
- [ ] Update `ALLOWED_HOSTS` with your domain
- [ ] Set strong `DATABASE_PASSWORD`
- [ ] Configure SSL certificates for Nginx
- [ ] Set up database backups
- [ ] Configure log aggregation
- [ ] Set up monitoring (health checks)
- [ ] Review and update CORS settings
- [ ] Set up firewall rules
- [ ] Enable HTTPS only

## 🔒 Security

### SSL/TLS Setup (Nginx)

1. **Get SSL certificates** (Let's Encrypt):
```bash
# On host machine
sudo apt-get install certbot
sudo certbot certonly --standalone -d yourdomain.com
```

2. **Copy certificates to project:**
```bash
mkdir -p nginx/ssl
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem nginx/ssl/
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem nginx/ssl/
```

3. **Update Nginx config** in `nginx/conf.d/default.conf` (uncomment HTTPS server block)

4. **Restart Nginx:**
```bash
docker-compose restart nginx
```

### Docker Security Best Practices

- ✅ Run containers as non-root user (already configured)
- ✅ Use specific image versions (not `latest`)
- ✅ Scan images for vulnerabilities
- ✅ Limit container resources
- ✅ Use Docker secrets for sensitive data
- ✅ Regular security updates

## 📊 Monitoring

### Health Checks

Docker Compose includes health checks for all services:

```bash
# Check service health
docker-compose ps
```

### Resource Usage

```bash
# Monitor resource usage
docker stats

# Specific container
docker stats homeocare_backend
```

### Application Logs

```bash
# Stream all logs
docker-compose logs -f

# Filter by service
docker-compose logs -f backend | grep ERROR
```

## 🐛 Troubleshooting

### Container Won't Start

```bash
# Check logs
docker-compose logs backend

# Rebuild without cache
docker-compose build --no-cache backend

# Check if ports are in use
netstat -ano | findstr :8000  # Windows
lsof -i :8000  # Mac/Linux
```

### Database Connection Issues

```bash
# Verify database is running
docker-compose ps db

# Check database logs
docker-compose logs db

# Test connection
docker-compose exec backend python manage.py dbshell
```

### Frontend Can't Connect to Backend

1. Check `NEXT_PUBLIC_API_URL` in `.env`
2. Verify backend is running: `docker-compose ps backend`
3. Test API: `curl http://localhost:8000/api/`
4. Check CORS settings in `backend/homeocare/settings.py`

### Permission Errors

```bash
# Fix file permissions
sudo chown -R $USER:$USER .

# On Windows with WSL2, ensure files are in WSL filesystem
```

### Out of Disk Space

```bash
# Clean up unused containers, images, volumes
docker system prune -a --volumes

# WARNING: This removes ALL unused Docker data
```

### Reset Everything

```bash
# Stop and remove all containers, networks, volumes
docker-compose down -v

# Remove all images
docker-compose down --rmi all

# Start fresh
docker-compose up --build
```

## 🔄 Development Workflow

### Hot Reload

Both backend and frontend support hot reload:

**Backend**: Code changes trigger automatic reload (Django development server)
**Frontend**: Next.js fast refresh

### Running Tests

```bash
# Backend tests
docker-compose exec backend python manage.py test

# Frontend tests
docker-compose exec frontend npm test
```

### Database Migrations

```bash
# Create migrations
docker-compose exec backend python manage.py makemigrations

# Apply migrations
docker-compose exec backend python manage.py migrate

# Show migrations
docker-compose exec backend python manage.py showmigrations
```

### Add Python Package

1. Add to `backend/requirements.txt`
2. Rebuild backend:
```bash
docker-compose build backend
docker-compose up -d backend
```

### Add NPM Package

1. Add to `frontend/package.json` or:
```bash
docker-compose exec frontend npm install package-name
```
2. Rebuild frontend:
```bash
docker-compose build frontend
docker-compose up -d frontend
```

## 📦 Volumes

Docker volumes persist data:

```bash
# List volumes
docker volume ls

# Inspect volume
docker volume inspect homeolife_postgres_data

# Backup volume
docker run --rm -v homeolife_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres_backup.tar.gz /data
```

## 🌐 Multi-Environment Setup

### Development
```bash
docker-compose up
```

### Staging
```bash
docker-compose -f docker-compose.yml -f docker-compose.staging.yml up
```

### Production
```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml --profile production up -d
```

## 💡 Tips & Tricks

### Speed Up Builds

1. Use `.dockerignore` files (already included)
2. Leverage build cache
3. Multi-stage builds (already implemented for frontend)

### Reduce Image Size

```bash
# Check image sizes
docker images | grep homeocare

# Use alpine-based images (already configured)
# Clean up between layers
```

### Auto-restart on Host Reboot

```yaml
# In docker-compose.yml (already configured)
services:
  backend:
    restart: unless-stopped
```

### Access from Other Devices (Local Network)

1. Find your local IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. Access from other device: `http://YOUR_IP:3000`
3. Update `ALLOWED_HOSTS` in backend `.env`

## 📚 Additional Resources

- Docker Documentation: https://docs.docker.com
- Docker Compose Reference: https://docs.docker.com/compose
- Django in Docker: https://docs.docker.com/samples/django
- Next.js Docker: https://nextjs.org/docs/deployment#docker-image

## 🆘 Getting Help

If you encounter issues:

1. Check logs: `docker-compose logs`
2. Review this guide
3. Check Docker documentation
4. Create an issue in the repository

---

**Docker setup complete! 🐳 Your HomeoCare application is containerized and ready to deploy anywhere!**

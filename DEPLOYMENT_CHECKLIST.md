# HomeoCare - Deployment Checklist

Use this checklist when deploying to production.

## Pre-Deployment

### Backend Security
- [ ] Set `DEBUG=False` in production settings
- [ ] Generate new strong `SECRET_KEY` (never use dev key)
- [ ] Update `ALLOWED_HOSTS` with your domain
- [ ] Set `CORS_ALLOWED_ORIGINS` to frontend domain only
- [ ] Use environment variables for all secrets
- [ ] Enable HTTPS only (set `SECURE_SSL_REDIRECT=True`)
- [ ] Configure `SECURE_HSTS_SECONDS`
- [ ] Set `SESSION_COOKIE_SECURE=True`
- [ ] Set `CSRF_COOKIE_SECURE=True`

### Database
- [ ] Use production PostgreSQL database
- [ ] Backup database before deployment
- [ ] Run migrations: `python manage.py migrate`
- [ ] Create superuser for production
- [ ] Set up automated database backups
- [ ] Configure database connection pooling

### Static Files
- [ ] Run `python manage.py collectstatic`
- [ ] Configure static file serving (Whitenoise or CDN)
- [ ] Set up media file storage

### Environment Variables
```bash
# Required production .env variables
SECRET_KEY=<strong-random-key>
DEBUG=False
DATABASE_NAME=<production-db-name>
DATABASE_USER=<production-db-user>
DATABASE_PASSWORD=<strong-password>
DATABASE_HOST=<db-host>
DATABASE_PORT=5432
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
CORS_ALLOWED_ORIGINS=https://yourdomain.com
OPENAI_API_KEY=<your-openai-key>
CLINIC_NAME=Your Clinic Name
CLINIC_ADDRESS=Your Address
CLINIC_PHONE=Your Phone
CLINIC_EMAIL=Your Email
```

### Frontend
- [ ] Update `NEXT_PUBLIC_API_URL` to production API
- [ ] Build production bundle: `npm run build`
- [ ] Test production build locally: `npm start`
- [ ] Configure error tracking (Sentry, etc.)
- [ ] Set up analytics (optional)

## Server Setup

### Backend Server
- [ ] Install Python 3.10+ on server
- [ ] Install PostgreSQL
- [ ] Create virtual environment
- [ ] Install dependencies from requirements.txt
- [ ] Set up process manager (systemd, supervisor)
- [ ] Install and configure Gunicorn or uWSGI
- [ ] Set up Nginx as reverse proxy
- [ ] Configure SSL certificate (Let's Encrypt)
- [ ] Set up log rotation
- [ ] Configure firewall rules

### Frontend Server
- [ ] Install Node.js 18+
- [ ] Upload built files or set up build process
- [ ] Use PM2 or similar for process management
- [ ] Configure Nginx for Next.js
- [ ] Set up SSL certificate
- [ ] Configure caching headers

## Example Nginx Configuration

### Backend (Django API)
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;

    location /static/ {
        alias /path/to/your/staticfiles/;
    }

    location /media/ {
        alias /path/to/your/media/;
    }

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Frontend (Next.js)
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Systemd Service Files

### Backend Service
```ini
# /etc/systemd/system/homeocare-backend.service
[Unit]
Description=HomeoCare Django Backend
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/path/to/backend
Environment="PATH=/path/to/venv/bin"
ExecStart=/path/to/venv/bin/gunicorn --workers 3 --bind 127.0.0.1:8000 homeocare.wsgi:application

[Install]
WantedBy=multi-user.target
```

### Frontend Service
```ini
# /etc/systemd/system/homeocare-frontend.service
[Unit]
Description=HomeoCare Next.js Frontend
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/path/to/frontend
Environment="NODE_ENV=production"
ExecStart=/usr/bin/npm start

[Install]
WantedBy=multi-user.target
```

Enable and start services:
```bash
sudo systemctl enable homeocare-backend
sudo systemctl start homeocare-backend
sudo systemctl enable homeocare-frontend
sudo systemctl start homeocare-frontend
```

## Cloud Deployment Options

### Option 1: Traditional VPS (DigitalOcean, Linode, AWS EC2)
**Pros**: Full control, cost-effective
**Cons**: Manual setup required

**Steps**:
1. Provision Ubuntu 22.04 server
2. Install PostgreSQL, Python, Node.js
3. Follow server setup above
4. Configure Nginx and SSL
5. Set up automated backups

### Option 2: Platform as a Service

#### Backend: Railway / Render / Heroku
**Pros**: Easy deployment, managed database
**Cons**: Higher cost

**Steps**:
1. Connect GitHub repository
2. Set environment variables
3. Configure build command
4. Deploy

#### Frontend: Vercel / Netlify
**Pros**: Excellent Next.js support, automatic SSL
**Cons**: Need to configure API URL

**Steps**:
1. Import GitHub repository
2. Set `NEXT_PUBLIC_API_URL` environment variable
3. Deploy (automatic)

### Option 3: Docker Deployment
Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  db:
    image: postgres:14
    environment:
      POSTGRES_DB: homeocare_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    command: gunicorn homeocare.wsgi:application --bind 0.0.0.0:8000
    volumes:
      - ./backend:/app
      - static_volume:/app/staticfiles
    environment:
      - DATABASE_URL=postgresql://postgres:${DB_PASSWORD}@db:5432/homeocare_db
    depends_on:
      - db

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=https://api.yourdomain.com

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - static_volume:/static
    depends_on:
      - backend
      - frontend

volumes:
  postgres_data:
  static_volume:
```

## Post-Deployment

### Testing
- [ ] Test user registration
- [ ] Test login/logout
- [ ] Test all CRUD operations
- [ ] Test AI analysis
- [ ] Test PDF generation
- [ ] Test print functionality
- [ ] Check all pages load correctly
- [ ] Test on mobile devices
- [ ] Verify SSL certificate
- [ ] Test error pages (404, 500)

### Monitoring
- [ ] Set up application monitoring (New Relic, Datadog)
- [ ] Configure error tracking (Sentry)
- [ ] Set up uptime monitoring (UptimeRobot)
- [ ] Configure log aggregation
- [ ] Set up performance monitoring
- [ ] Configure alerts for errors/downtime

### Backup Strategy
- [ ] Automated daily database backups
- [ ] Weekly full system backups
- [ ] Test restore procedure
- [ ] Store backups off-site
- [ ] Document backup locations and procedures

### Documentation
- [ ] Update README with production URLs
- [ ] Document deployment process
- [ ] Create runbook for common issues
- [ ] Document backup/restore procedures
- [ ] Share credentials securely with team

### Maintenance
- [ ] Schedule regular security updates
- [ ] Plan for database maintenance windows
- [ ] Set up automated SSL renewal
- [ ] Monitor disk space usage
- [ ] Review logs regularly

## Security Best Practices

### Django Security
```python
# Additional production settings
SECURE_SSL_REDIRECT = True
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = 'DENY'
```

### Rate Limiting
Consider adding Django rate limiting:
```bash
pip install django-ratelimit
```

### API Security
- [ ] Implement rate limiting
- [ ] Add request throttling
- [ ] Log suspicious activity
- [ ] Regular security audits

## Rollback Plan

If deployment fails:
1. Keep previous version running
2. Switch DNS back to old server
3. Restore database from backup if needed
4. Review logs to identify issue
5. Fix in development
6. Test thoroughly before redeploying

## Support

After deployment, monitor:
- Server resources (CPU, RAM, disk)
- Database performance
- API response times
- Error rates
- User feedback

---

**Deployment completed?** 🎉
- Update this checklist
- Share production URLs with team
- Celebrate! 🚀

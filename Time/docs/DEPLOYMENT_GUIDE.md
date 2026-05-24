# Deployment Guide

## Overview

This guide covers the deployment of the Cryptocurrency Volatility Forecasting System to production environments.

## Prerequisites

### System Requirements
- **Backend**: Python 3.8+, 4GB RAM minimum, 2 CPU cores minimum
- **Frontend**: Node.js 16+, 2GB RAM minimum
- **Database**: PostgreSQL 12+ (recommended) or MySQL 8+
- **Web Server**: Nginx or Apache
- **SSL Certificate**: For HTTPS

### External Services
- **Data APIs**: Binance API, CoinGecko API (optional)
- **Monitoring**: Application monitoring service (recommended)

## Environment Setup

### Backend Environment Variables

Create a `.env` file in the backend directory:

```bash
# Production Configuration
FLASK_ENV=production
SECRET_KEY=your-production-secret-key
JWT_SECRET_KEY=your-production-jwt-secret

# Database
DATABASE_URL=postgresql://username:password@localhost:5432/crypto_volatility

# API Keys
BINANCE_API_KEY=your-binance-api-key
COINGECKO_API_KEY=your-coingecko-api-key

# Security
DEBUG=False
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
```

### Frontend Environment Variables

Create a `.env.production` file in the frontend directory:

```bash
REACT_APP_API_URL=https://api.yourdomain.com
REACT_APP_WS_URL=wss://api.yourdomain.com/ws
```

## Database Setup

### PostgreSQL (Recommended)

```bash
# Install PostgreSQL
sudo apt-get install postgresql postgresql-contrib

# Create database and user
sudo -u postgres psql
CREATE DATABASE crypto_volatility;
CREATE USER crypto_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE crypto_volatility TO crypto_user;
\q

# Install required extensions
sudo -u postgres psql -d crypto_volatility -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";"
```

### Database Migration

```bash
cd backend
python -m pip install -r requirements.txt

# Initialize database (if using SQLAlchemy migrations)
python manage.py db init
python manage.py db migrate
python manage.py db upgrade
```

## Backend Deployment

### Using Gunicorn

```bash
# Install Gunicorn
pip install gunicorn

# Create Gunicorn config file
cat > gunicorn.conf.py << EOF
bind = "127.0.0.1:5000"
workers = 4
worker_class = "sync"
worker_connections = 1000
max_requests = 1000
max_requests_jitter = 50
preload_app = True
timeout = 30
keepalive = 2
EOF

# Start Gunicorn
gunicorn --config gunicorn.conf.py app:app
```

### Using Systemd Service

Create a systemd service file:

```bash
sudo nano /etc/systemd/system/crypto-volatility.service
```

```ini
[Unit]
Description=Crypto Volatility Forecasting API
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/crypto-volatility/backend
Environment="PATH=/var/www/crypto-volatility/venv/bin"
ExecStart=/var/www/crypto-volatility/venv/bin/gunicorn --config gunicorn.conf.py app:app
ExecReload=/bin/kill -s HUP $MAINPID
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
# Enable and start service
sudo systemctl daemon-reload
sudo systemctl enable crypto-volatility
sudo systemctl start crypto-volatility
```

## Frontend Deployment

### Build for Production

```bash
cd frontend
npm install
npm run build
```

### Using Nginx

Create Nginx configuration:

```bash
sudo nano /etc/nginx/sites-available/crypto-volatility
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /path/to/ssl/cert.pem;
    ssl_certificate_key /path/to/ssl/private.key;

    # Frontend static files
    location / {
        root /var/www/crypto-volatility/frontend/build;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
    }

    # API proxy
    location /api/ {
        proxy_pass http://127.0.0.1:5000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # WebSocket proxy
    location /ws {
        proxy_pass http://127.0.0.1:5000/ws;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }

    # Static file caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/crypto-volatility /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## SSL Certificate Setup

### Using Let's Encrypt

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Set up auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## Monitoring and Logging

### Application Monitoring

```bash
# Install monitoring tools
pip install prometheus-client

# Add metrics to Flask app
from prometheus_client import Counter, Histogram, generate_latest

REQUEST_COUNT = Counter('requests_total', 'Total requests')
REQUEST_LATENCY = Histogram('request_latency_seconds', 'Request latency')
```

### Log Management

```bash
# Configure log rotation
sudo nano /etc/logrotate.d/crypto-volatility
```

```
/var/log/crypto-volatility/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    postrotate
        systemctl reload crypto-volatility
    endscript
}
```

## Security Hardening

### Firewall Configuration

```bash
# Configure UFW
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

### Application Security

```python
# Add security headers to Flask app
@app.after_request
def security_headers(response):
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'DENY'
    response.headers['X-XSS-Protection'] = '1; mode=block'
    response.headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'
    return response
```

## Performance Optimization

### Database Optimization

```sql
-- Create indexes for better performance
CREATE INDEX idx_crypto_data_symbol_date ON crypto_data(symbol, date);
CREATE INDEX idx_forecasts_symbol_created ON forecasts(symbol, created_at);

-- Configure PostgreSQL settings
-- postgresql.conf
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
```

### Caching

```python
# Add Redis caching
import redis
from flask_caching import Cache

cache = Cache(config={
    'CACHE_TYPE': 'redis',
    'CACHE_REDIS_URL': 'redis://localhost:6379/0'
})

@app.route('/get-crypto-data')
@cache.cached(timeout=300)  # Cache for 5 minutes
def get_crypto_data():
    # ... existing code
```

## Backup Strategy

### Database Backup

```bash
#!/bin/bash
# backup.sh
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/crypto-volatility"
DB_NAME="crypto_volatility"

# Create backup
pg_dump -h localhost -U crypto_user -d $DB_NAME > $BACKUP_DIR/backup_$DATE.sql

# Compress backup
gzip $BACKUP_DIR/backup_$DATE.sql

# Remove old backups (keep 30 days)
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +30 -delete
```

```bash
# Schedule daily backups
sudo crontab -e
# Add: 0 2 * * * /path/to/backup.sh
```

### File Backup

```bash
# Backup model files and data
rsync -av --delete /var/www/crypto-volatility/ /backup/crypto-volatility/
```

## Scaling Considerations

### Horizontal Scaling

- Use load balancer (HAProxy, AWS ALB)
- Deploy multiple backend instances
- Use Redis for session storage
- Implement database read replicas

### Vertical Scaling

- Increase CPU and memory resources
- Optimize database queries
- Use faster storage (SSD)
- Implement connection pooling

## Troubleshooting

### Common Issues

1. **Database Connection Errors**
   - Check database credentials
   - Verify database is running
   - Check network connectivity

2. **High Memory Usage**
   - Monitor model training jobs
   - Implement memory limits
   - Use batch processing

3. **Slow API Response**
   - Check database indexes
   - Monitor server resources
   - Implement caching

### Health Checks

```bash
# Backend health check
curl -f http://localhost:5000/health || exit 1

# Frontend health check
curl -f http://localhost:3000 || exit 1

# Database health check
pg_isready -h localhost -U crypto_user
```

## Maintenance

### Regular Tasks

- Update dependencies monthly
- Review security advisories
- Monitor system resources
- Check backup integrity
- Update SSL certificates

### Update Process

```bash
# Backend update
cd /var/www/crypto-volatility/backend
git pull origin main
pip install -r requirements.txt
systemctl restart crypto-volatility

# Frontend update
cd /var/www/crypto-volatility/frontend
git pull origin main
npm install
npm run build
systemctl reload nginx
```

This deployment guide provides a comprehensive setup for production deployment. Adjust configurations based on your specific infrastructure and requirements.

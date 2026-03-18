# BoniCare Backend Deployment Guide

This guide covers the complete deployment process for the BoniCare backend system across different environments and platforms.

## 📋 Prerequisites

### System Requirements

- **CPU**: 2+ cores (4+ recommended for production)
- **RAM**: 4GB minimum (8GB+ recommended for production)
- **Storage**: 50GB+ SSD storage
- **Network**: Stable internet connection with low latency

### Software Requirements

- **Node.js**: 18.0.0 or higher
- **MongoDB**: 5.0 or higher
- **Redis**: 6.0 or higher
- **Docker**: 20.10+ (for containerized deployment)
- **Kubernetes**: 1.20+ (for orchestrated deployment)

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Load Balancer │────│   API Gateway    │────│   Backend API    │
│   (Nginx)       │    │   (Express)      │    │   (Node.js)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Background    │    │   Database      │    │   Cache Layer   │
│   Workers       │    │   (MongoDB)     │    │   (Redis)       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   File Storage  │    │   AI Service    │    │   Monitoring   │
│   (S3/MinIO)    │    │   (External)    │    │   (Prometheus)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Deployment Options

### Option 1: Docker Compose (Recommended for Development/Staging)

#### Step 1: Environment Setup

```bash
# Clone repository
git clone https://github.com/bonicare/backend.git
cd backend

# Copy environment template
cp env.example .env

# Edit environment variables
nano .env
```

#### Step 2: Configure Environment Variables

```bash
# Server Configuration
NODE_ENV=production
PORT=3000
API_VERSION=v1

# Database
MONGODB_URI=mongodb://mongodb:27017/bonicare
REDIS_URL=redis://redis:6379

# Security
JWT_SECRET=your-super-secret-jwt-key-32-chars-min
JWT_REFRESH_SECRET=your-super-secret-refresh-key-32-chars-min
ENCRYPTION_KEY=your-32-character-encryption-key

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# File Storage
STORAGE_TYPE=s3
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_BUCKET=bonicare-files
```

#### Step 3: Deploy with Docker Compose

```bash
# Build and start services
docker-compose up -d

# Check service status
docker-compose ps

# View logs
docker-compose logs -f api
```

#### Step 4: Initialize Database

```bash
# Run database migrations
docker-compose exec api npm run migrate

# Seed initial data (optional)
docker-compose exec api npm run seed
```

### Option 2: Kubernetes (Production)

#### Step 1: Create Namespace

```bash
kubectl create namespace bonicare
kubectl config set-context --current --namespace=bonicare
```

#### Step 2: Create Secrets

```bash
# Create secrets from environment file
kubectl create secret generic bonicare-secrets \
  --from-env-file=.env.production

# Create TLS secret for HTTPS
kubectl create secret tls bonicare-tls \
  --cert=path/to/cert.pem \
  --key=path/to/key.pem
```

#### Step 3: Deploy Database Services

```bash
# Deploy MongoDB
kubectl apply -f deployment/kubernetes/mongodb-deployment.yaml

# Deploy Redis
kubectl apply -f deployment/kubernetes/redis-deployment.yaml
```

#### Step 4: Deploy Application

```bash
# Deploy API service
kubectl apply -f deployment/kubernetes/api-deployment.yaml

# Deploy background workers
kubectl apply -f deployment/kubernetes/worker-deployment.yaml

# Deploy ingress
kubectl apply -f deployment/kubernetes/ingress.yaml
```

#### Step 5: Verify Deployment

```bash
# Check pod status
kubectl get pods

# Check service status
kubectl get services

# Check ingress
kubectl get ingress

# View logs
kubectl logs -f deployment/bonicare-api
```

### Option 3: Manual Deployment

#### Step 1: Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org

# Install Redis
sudo apt install redis-server -y
```

#### Step 2: Application Deployment

```bash
# Clone and setup application
git clone https://github.com/bonicare/backend.git
cd backend
npm install
npm run build

# Setup environment
cp env.example .env
# Edit .env with production values

# Start services
sudo systemctl start mongod
sudo systemctl start redis-server

# Start application
npm start
```

#### Step 3: Process Management

```bash
# Install PM2 for process management
npm install -g pm2

# Start application with PM2
pm2 start dist/server.js --name bonicare-api

# Setup PM2 startup
pm2 startup
pm2 save
```

## 🔧 Configuration

### Database Configuration

#### MongoDB Setup

```bash
# Create database user
mongo
use bonicare
db.createUser({
  user: "bonicare_user",
  pwd: "secure_password",
  roles: [
    { role: "readWrite", db: "bonicare" }
  ]
})
```

#### Redis Configuration

```bash
# Configure Redis for production
sudo nano /etc/redis/redis.conf

# Set password
requirepass your_redis_password

# Configure memory policy
maxmemory 2gb
maxmemory-policy allkeys-lru

# Restart Redis
sudo systemctl restart redis-server
```

### SSL/TLS Configuration

#### Using Let's Encrypt

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtain certificate
sudo certbot --nginx -d api.bonicare.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

#### Using Custom Certificates

```bash
# Copy certificates
sudo cp your-cert.pem /etc/ssl/certs/bonicare.crt
sudo cp your-key.pem /etc/ssl/private/bonicare.key

# Update Nginx configuration
sudo nano /etc/nginx/sites-available/bonicare
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name api.bonicare.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.bonicare.com;

    ssl_certificate /etc/ssl/certs/bonicare.crt;
    ssl_certificate_key /etc/ssl/private/bonicare.key;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req zone=api burst=20 nodelay;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 📊 Monitoring Setup

### Prometheus Configuration

```yaml
# prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'bonicare-api'
    static_configs:
      - targets: ['localhost:3000']
    metrics_path: '/metrics'
    scrape_interval: 5s
```

### Grafana Dashboard

1. Access Grafana at `http://your-server:3001`
2. Import dashboard from `deployment/grafana/dashboard.json`
3. Configure data source to point to Prometheus

### Log Management

```bash
# Setup log rotation
sudo nano /etc/logrotate.d/bonicare

# Add configuration
/var/log/bonicare/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 bonicare bonicare
}
```

## 🔒 Security Hardening

### Firewall Configuration

```bash
# Configure UFW
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### Database Security

```bash
# MongoDB security
sudo nano /etc/mongod.conf

# Enable authentication
security:
  authorization: enabled

# Bind to localhost only
net:
  bindIp: 127.0.0.1
```

### Application Security

```bash
# Set secure file permissions
chmod 600 .env
chmod 700 logs/
chmod 700 uploads/

# Create non-root user
sudo useradd -m -s /bin/bash bonicare
sudo chown -R bonicare:bonicare /opt/bonicare
```

## 🚨 Backup Strategy

### Database Backup

```bash
# Create backup script
sudo nano /opt/backup/mongodb-backup.sh

#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --db bonicare --out /opt/backup/mongodb_$DATE
tar -czf /opt/backup/mongodb_$DATE.tar.gz /opt/backup/mongodb_$DATE
rm -rf /opt/backup/mongodb_$DATE

# Schedule backup
crontab -e
# Add: 0 2 * * * /opt/backup/mongodb-backup.sh
```

### File Storage Backup

```bash
# S3 backup script
aws s3 sync /opt/bonicare/uploads s3://bonicare-backups/uploads/$(date +%Y%m%d)
```

## 🔄 Maintenance

### Health Checks

```bash
# API health check
curl -f http://localhost:3000/health

# Database health check
mongo --eval "db.adminCommand('ping')"

# Redis health check
redis-cli ping
```

### Performance Monitoring

```bash
# Check system resources
htop
iostat -x 1
netstat -tulpn

# Check application logs
tail -f /var/log/bonicare/api.log
```

### Updates and Patches

```bash
# Update application
git pull origin main
npm install
npm run build
pm2 restart bonicare-api

# Update system packages
sudo apt update && sudo apt upgrade -y
```

## 🆘 Troubleshooting

### Common Issues

#### Application Won't Start

```bash
# Check logs
pm2 logs bonicare-api

# Check port availability
netstat -tulpn | grep :3000

# Check environment variables
pm2 env bonicare-api
```

#### Database Connection Issues

```bash
# Check MongoDB status
sudo systemctl status mongod

# Check connection
mongo --host localhost --port 27017

# Check authentication
mongo -u bonicare_user -p
```

#### Redis Connection Issues

```bash
# Check Redis status
sudo systemctl status redis-server

# Test connection
redis-cli ping

# Check configuration
redis-cli config get requirepass
```

### Performance Issues

#### High Memory Usage

```bash
# Check memory usage
free -h
ps aux --sort=-%mem

# Check for memory leaks
node --inspect dist/server.js
```

#### Slow Database Queries

```bash
# Enable MongoDB profiling
mongo
db.setProfilingLevel(2, { slowms: 100 })

# Check slow queries
db.system.profile.find().sort({ ts: -1 }).limit(5)
```

## 📞 Support

For deployment issues:

1. Check the logs: `pm2 logs bonicare-api`
2. Verify configuration: `pm2 env bonicare-api`
3. Test connectivity: `curl -f http://localhost:3000/health`
4. Create an issue on GitHub
5. Contact the development team

---

**Deployment Guide** - BoniCare Backend v1.0.0

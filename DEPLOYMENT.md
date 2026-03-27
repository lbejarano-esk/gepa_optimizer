# Deployment Guide

This guide covers deploying the GEPA Optimizer application to production environments.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Docker Compose Deployment](#docker-compose-deployment)
3. [Cloud Platform Deployments](#cloud-platform-deployments)
4. [Configuration](#configuration)
5. [Monitoring & Maintenance](#monitoring--maintenance)
6. [Security Best Practices](#security-best-practices)

## Prerequisites

### Required

- Docker 20.10+ and Docker Compose 2.0+
- API Keys:
  - Anthropic API Key
  - OpenAI API Key
- Domain name (for production)
- SSL certificate (for HTTPS)

### Recommended

- 2+ CPU cores
- 4GB+ RAM
- 20GB+ storage
- Reverse proxy (nginx/Caddy)
- Monitoring solution (Prometheus/Grafana)

## Docker Compose Deployment

### 1. Development Deployment

```bash
# Clone repository
git clone <repo-url>
cd gepa_optimizer

# Configure environment
cp .env.example .env
nano .env  # Add your API keys

# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Access application
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
```

### 2. Production Deployment

```bash
# Use production compose file
docker-compose -f docker-compose.prod.yml up -d

# Check service health
docker-compose -f docker-compose.prod.yml ps

# Monitor logs
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f frontend
```

### 3. Scaling

```bash
# Scale backend workers
docker-compose -f docker-compose.prod.yml up -d --scale backend=3

# Update services without downtime
docker-compose -f docker-compose.prod.yml up -d --no-deps --build backend
```

## Cloud Platform Deployments

### AWS Deployment

#### Option 1: ECS/Fargate

1. **Create ECR repositories**

```bash
aws ecr create-repository --repository-name gepa-backend
aws ecr create-repository --repository-name gepa-frontend
```

2. **Build and push images**

```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Build and tag
docker build -t gepa-backend ./backend
docker tag gepa-backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/gepa-backend:latest

docker build -t gepa-frontend ./frontend
docker tag gepa-frontend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/gepa-frontend:latest

# Push
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/gepa-backend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/gepa-frontend:latest
```

3. **Create ECS Task Definition**

- Use AWS Console or CLI
- Configure environment variables from Secrets Manager
- Set resource limits (CPU: 2048, Memory: 4096)
- Configure health checks

4. **Create ECS Service**

- Use Application Load Balancer
- Configure target groups for ports 8000 and 80
- Enable auto-scaling

#### Option 2: EC2 with Docker Compose

```bash
# SSH into EC2 instance
ssh -i key.pem ubuntu@<instance-ip>

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Clone and deploy
git clone <repo-url>
cd gepa_optimizer
cp .env.example .env
nano .env  # Configure

docker-compose -f docker-compose.prod.yml up -d
```

### DigitalOcean Deployment

#### App Platform

1. **Connect Repository**

- Link GitHub repository
- Select branch (main/production)

2. **Configure Backend**

```yaml
name: gepa-backend
services:
  - name: backend
    source_dir: /backend
    dockerfile_path: backend/Dockerfile
    http_port: 8000
    instance_count: 2
    instance_size_slug: professional-xs
    envs:
      - key: ANTHROPIC_API_KEY
        scope: RUN_TIME
        type: SECRET
      - key: OPENAI_API_KEY
        scope: RUN_TIME
        type: SECRET
```

3. **Configure Frontend**

```yaml
- name: frontend
  source_dir: /frontend
  dockerfile_path: frontend/Dockerfile
  http_port: 80
  instance_count: 1
  instance_size_slug: basic-xxs
```

### Railway Deployment

1. **Create New Project**

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Initialize
railway init
```

2. **Deploy Backend**

```bash
cd backend
railway up
railway variables set ANTHROPIC_API_KEY=<key>
railway variables set OPENAI_API_KEY=<key>
```

3. **Deploy Frontend**

```bash
cd frontend
railway up
```

### Render Deployment

1. **Create Web Services**

- Backend: Docker service from `backend/Dockerfile`
- Frontend: Static site from `frontend/dist`

2. **Configure Environment**

- Add API keys in Render dashboard
- Set ALLOWED_ORIGINS to frontend URL

## Configuration

### Environment Variables

**Backend (.env)**

```bash
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
PYTHONUNBUFFERED=1
LOG_LEVEL=INFO
```

**Frontend (.env)**

```bash
VITE_API_URL=https://api.yourdomain.com
VITE_WS_URL=wss://api.yourdomain.com
```

### Nginx Configuration (Production)

For external nginx reverse proxy:

```nginx
# /etc/nginx/sites-available/gepa-optimizer

upstream backend {
    server localhost:8000;
}

upstream frontend {
    server localhost:3000;
}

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

    # Frontend
    location / {
        proxy_pass http://frontend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Backend API
    location /api {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # WebSocket
    location /ws {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 86400;
    }
}
```

### SSL/TLS Setup

**Using Let's Encrypt:**

```bash
# Install certbot
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

## Monitoring & Maintenance

### Health Checks

```bash
# Check service health
curl http://localhost:8000/
curl http://localhost:3000/

# Docker health status
docker ps
docker inspect <container-id> | grep Health
```

### Logging

```bash
# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Specific service
docker-compose -f docker-compose.prod.yml logs -f backend

# Last 100 lines
docker-compose -f docker-compose.prod.yml logs --tail=100 backend
```

### Backup

```bash
# Backup workspace data
tar -czf workspace-backup-$(date +%Y%m%d).tar.gz workspace/

# Backup environment
cp .env .env.backup

# Backup Docker volumes
docker run --rm -v gepa_optimizer_backend-cache:/data -v $(pwd):/backup alpine tar czf /backup/backend-cache-backup.tar.gz /data
```

### Updates

```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose -f docker-compose.prod.yml up -d --build

# Or zero-downtime update
docker-compose -f docker-compose.prod.yml up -d --no-deps --build backend
```

## Security Best Practices

### 1. API Key Management

- Use environment variables, never hardcode
- Rotate keys regularly
- Use secrets management (AWS Secrets Manager, HashiCorp Vault)

### 2. Network Security

- Use HTTPS/WSS in production
- Configure firewall rules
- Limit exposed ports
- Use private networks for service communication

### 3. Container Security

- Run containers as non-root user
- Use minimal base images
- Scan images for vulnerabilities
- Keep dependencies updated

### 4. Application Security

- Enable CORS only for trusted origins
- Implement rate limiting
- Validate all inputs
- Set security headers

### 5. Monitoring

- Set up alerts for errors
- Monitor resource usage
- Track API usage
- Log security events

## Troubleshooting

### Container Won't Start

```bash
# Check logs
docker-compose logs backend

# Inspect container
docker inspect <container-id>

# Check resource usage
docker stats
```

### High Memory Usage

```bash
# Increase limits in docker-compose.prod.yml
deploy:
  resources:
    limits:
      memory: 8G
```

### WebSocket Connection Issues

- Verify nginx WebSocket configuration
- Check firewall allows WebSocket
- Ensure proper CORS headers

### Database Connection Errors

- Verify Redis is running
- Check network connectivity
- Validate credentials

## Performance Optimization

### 1. Caching

- Enable Redis for session management
- Configure nginx caching
- Use CDN for static assets

### 2. Resource Limits

- Set appropriate CPU/memory limits
- Use auto-scaling
- Monitor and adjust based on usage

### 3. Database Optimization

- Use connection pooling
- Implement query caching
- Regular maintenance

## Support

For deployment issues:

- Check logs first
- Review this guide
- Open GitHub issue
- Contact support team

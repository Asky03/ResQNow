# ResQNow Deployment Guide

## Pre-Deployment Checklist

- [ ] Update NEXTAUTH_SECRET with a secure random string (min 32 chars)
- [ ] Set production DATABASE_URL
- [ ] Set production NEXTAUTH_URL to your domain
- [ ] Review and update CORS settings if needed
- [ ] Enable SSL/TLS certificates
- [ ] Configure backup strategy for database
- [ ] Set up monitoring and alerting
- [ ] Review security settings

## AWS ECS Fargate Deployment (Recommended)

### Step 1: Create RDS PostgreSQL Database

```bash
aws rds create-db-instance \
  --db-instance-identifier resqnow-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version 16.1 \
  --master-username resqnow \
  --master-user-password <secure-password> \
  --allocated-storage 20 \
  --vpc-security-group-ids <security-group-id> \
  --db-subnet-group-name <subnet-group> \
  --backup-retention-period 7 \
  --publicly-accessible false
```

### Step 2: Create ECR Repository

```bash
aws ecr create-repository --repository-name resqnow
```

### Step 3: Build and Push Docker Image

```bash
# Authenticate Docker to ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin \
  <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Build image
docker build -t resqnow:latest .

# Tag image
docker tag resqnow:latest \
  <account-id>.dkr.ecr.us-east-1.amazonaws.com/resqnow:latest

# Push image
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/resqnow:latest
```

### Step 4: Create ECS Cluster

```bash
aws ecs create-cluster --cluster-name resqnow-cluster
```

### Step 5: Create Task Definition

Create `task-definition.json`:

```json
{
  "family": "resqnow-task",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "executionRoleArn": "arn:aws:iam::<account-id>:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "resqnow",
      "image": "<account-id>.dkr.ecr.us-east-1.amazonaws.com/resqnow:latest",
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        },
        {
          "name": "NEXTAUTH_URL",
          "value": "https://your-domain.com"
        }
      ],
      "secrets": [
        {
          "name": "DATABASE_URL",
          "valueFrom": "arn:aws:secretsmanager:region:account-id:secret:resqnow/database-url"
        },
        {
          "name": "NEXTAUTH_SECRET",
          "valueFrom": "arn:aws:secretsmanager:region:account-id:secret:resqnow/nextauth-secret"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/resqnow",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

Register task definition:
```bash
aws ecs register-task-definition --cli-input-json file://task-definition.json
```

### Step 6: Create Application Load Balancer

```bash
# Create ALB
aws elbv2 create-load-balancer \
  --name resqnow-alb \
  --subnets <subnet-1> <subnet-2> \
  --security-groups <security-group-id>

# Create target group
aws elbv2 create-target-group \
  --name resqnow-tg \
  --protocol HTTP \
  --port 3000 \
  --vpc-id <vpc-id> \
  --target-type ip \
  --health-check-path /

# Create listener
aws elbv2 create-listener \
  --load-balancer-arn <alb-arn> \
  --protocol HTTP \
  --port 80 \
  --default-actions Type=forward,TargetGroupArn=<target-group-arn>
```

### Step 7: Create ECS Service

```bash
aws ecs create-service \
  --cluster resqnow-cluster \
  --service-name resqnow-service \
  --task-definition resqnow-task \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[<subnet-1>,<subnet-2>],securityGroups=[<security-group-id>],assignPublicIp=ENABLED}" \
  --load-balancers "targetGroupArn=<target-group-arn>,containerName=resqnow,containerPort=3000"
```

### Step 8: Run Database Migrations

Create a one-time ECS task to run migrations:

```bash
aws ecs run-task \
  --cluster resqnow-cluster \
  --task-definition resqnow-task \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[<subnet-1>],securityGroups=[<security-group-id>],assignPublicIp=ENABLED}" \
  --overrides '{"containerOverrides":[{"name":"resqnow","command":["sh","-c","npx prisma migrate deploy && npx prisma db seed"]}]}'
```

## EC2 Deployment (Cost-Effective)

### Step 1: Launch EC2 Instance

```bash
aws ec2 run-instances \
  --image-id ami-xxxxxxxxx \
  --instance-type t3.small \
  --key-name your-key-pair \
  --security-group-ids <security-group-id> \
  --subnet-id <subnet-id> \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=resqnow-server}]'
```

### Step 2: Connect and Setup

```bash
# SSH into instance
ssh -i your-key.pem ec2-user@<instance-ip>

# Update system
sudo yum update -y

# Install Docker
sudo yum install -y docker
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -a -G docker ec2-user

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Git
sudo yum install -y git

# Logout and login again for group changes
exit
```

### Step 3: Deploy Application

```bash
# Clone repository
git clone <your-repo-url>
cd resqnow

# Create .env file
cat > .env << EOF
DATABASE_URL="postgresql://resqnow:resqnow123@postgres:5432/resqnow?schema=public"
NEXTAUTH_URL="http://<your-domain-or-ip>:3000"
NEXTAUTH_SECRET="$(openssl rand -base64 32)"
NODE_ENV="production"
EOF

# Start services
docker-compose up -d

# Check logs
docker-compose logs -f
```

### Step 4: Setup Nginx (Optional but Recommended)

```bash
# Install Nginx
sudo yum install -y nginx

# Configure Nginx
sudo tee /etc/nginx/conf.d/resqnow.conf << EOF
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

# Start Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### Step 5: Setup SSL with Let's Encrypt

```bash
# Install Certbot
sudo yum install -y certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal is configured automatically
```

## Vercel Deployment (Alternative)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

Note: You'll need an external PostgreSQL database (e.g., Supabase, Neon, or AWS RDS)

## Database Backup Strategy

### Automated Backups (RDS)

RDS automatically creates daily backups. Configure retention period:

```bash
aws rds modify-db-instance \
  --db-instance-identifier resqnow-db \
  --backup-retention-period 30 \
  --apply-immediately
```

### Manual Backup (EC2)

```bash
# Create backup script
cat > backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
docker exec resqnow-db pg_dump -U resqnow resqnow > $BACKUP_DIR/resqnow_$TIMESTAMP.sql
# Upload to S3
aws s3 cp $BACKUP_DIR/resqnow_$TIMESTAMP.sql s3://your-backup-bucket/
# Keep only last 30 days locally
find $BACKUP_DIR -name "resqnow_*.sql" -mtime +30 -delete
EOF

chmod +x backup.sh

# Add to crontab (daily at 2 AM)
(crontab -l 2>/dev/null; echo "0 2 * * * /path/to/backup.sh") | crontab -
```

## Monitoring Setup

### CloudWatch (AWS)

Logs are automatically sent to CloudWatch when using ECS.

### Custom Monitoring

Add health check endpoint in `app/api/health/route.ts`:

```typescript
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: 'healthy' });
  } catch (error) {
    return NextResponse.json({ status: 'unhealthy' }, { status: 503 });
  }
}
```

## Scaling Considerations

### Horizontal Scaling (ECS)

```bash
aws ecs update-service \
  --cluster resqnow-cluster \
  --service resqnow-service \
  --desired-count 4
```

### Database Scaling (RDS)

```bash
aws rds modify-db-instance \
  --db-instance-identifier resqnow-db \
  --db-instance-class db.t3.medium \
  --apply-immediately
```

## Troubleshooting

### Check Application Logs

```bash
# Docker Compose
docker-compose logs -f app

# ECS
aws logs tail /ecs/resqnow --follow
```

### Database Connection Issues

```bash
# Test connection
docker exec -it resqnow-db psql -U resqnow -d resqnow -c "SELECT 1"
```

### Reset Database

```bash
# WARNING: This will delete all data
docker-compose down -v
docker-compose up -d
```

## Cost Estimation

### AWS ECS Fargate (Monthly)
- ECS Fargate (2 tasks, 0.5 vCPU, 1GB): ~$30
- RDS PostgreSQL (db.t3.micro): ~$15
- ALB: ~$20
- Data transfer: ~$10
- **Total: ~$75/month**

### EC2 (Monthly)
- EC2 t3.small: ~$15
- EBS storage (20GB): ~$2
- Data transfer: ~$5
- **Total: ~$22/month**

## Security Hardening

1. Enable VPC security groups with minimal access
2. Use AWS Secrets Manager for sensitive data
3. Enable RDS encryption at rest
4. Use SSL/TLS for all connections
5. Implement rate limiting
6. Regular security updates
7. Enable AWS WAF for DDoS protection
8. Use IAM roles with least privilege

## Post-Deployment

1. Test all endpoints
2. Verify database migrations
3. Check monitoring and alerts
4. Test backup and restore procedures
5. Load testing
6. Security audit
7. Documentation update

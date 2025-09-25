# Deployment Guide

## Overview

This guide provides comprehensive instructions for deploying JessicaAI to production environments. The application is optimized for deployment on Vercel but includes instructions for other platforms.

## 🚀 Quick Deploy (Recommended)

### Vercel Deployment

1. **Connect Repository**
   ```bash
   # Deploy to Vercel with one command
   npx vercel --prod

   # Or use GitHub integration
   # 1. Connect your GitHub repo to Vercel
   # 2. Configure environment variables
   # 3. Deploy automatically on push to main
   ```

2. **Configure Environment Variables**
   In your Vercel dashboard, add these environment variables:

   ```bash
   # Core Configuration
   NODE_ENV=production
   NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app

   # Supabase
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

   # Redis
   UPSTASH_REDIS_REST_URL=https://your-redis.upstash.io
   UPSTASH_REDIS_REST_TOKEN=your-redis-token

   # AI Providers
   OPENAI_API_KEY=sk-...
   ANTHROPIC_API_KEY=sk-ant-...
   GOOGLE_AI_API_KEY=your-google-key

   # Security
   NEXTAUTH_SECRET=your-32-char-secret
   ENCRYPT_KEY=your-encryption-key
   ```

3. **Database Setup**
   ```bash
   # Run production migrations
   npm run db:migrate:prod
   npm run db:seed:prod
   ```

## 🏗️ Manual Deployment

### Prerequisites

- Node.js 20.14.x (LTS)
- Docker (optional, for containerized deployment)
- SSL certificate for HTTPS
- Domain name configured

### Build Process

1. **Environment Setup**
   ```bash
   # Clone repository
   git clone <your-repo>
   cd jessicaai-complete-codebase

   # Install dependencies
   npm ci --production

   # Configure environment
   cp .env.example .env.production
   # Edit .env.production with production values
   ```

2. **Build Application**
   ```bash
   # Run full build process
   npm run build

   # Verify build
   npm run build:analyze
   ```

3. **Database Migration**
   ```bash
   # Set production database URL
   export DATABASE_URL="postgresql://user:pass@host:5432/dbname"

   # Run migrations
   npm run db:migrate

   # Verify RLS policies
   npm run db:leak-test
   ```

### Docker Deployment

1. **Build Container**
   ```bash
   # Build production image
   docker build -t jessicaai:latest .

   # Or use multi-stage build
   docker build --target production -t jessicaai:prod .
   ```

2. **Run Container**
   ```bash
   docker run -d \
     --name jessicaai \
     -p 3000:3000 \
     --env-file .env.production \
     jessicaai:latest
   ```

3. **Docker Compose**
   ```yaml
   # docker-compose.prod.yml
   version: '3.8'
   services:
     app:
       build:
         context: .
         target: production
       ports:
         - "3000:3000"
       env_file:
         - .env.production
       restart: unless-stopped
       healthcheck:
         test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
         interval: 30s
         timeout: 10s
         retries: 3
   ```

## 🌐 Infrastructure Setup

### Supabase Configuration

1. **Project Setup**
   ```bash
   # Create new Supabase project
   supabase projects create jessicaai-prod

   # Link to project
   supabase link --project-ref your-project-ref

   # Deploy database changes
   supabase db push
   ```

2. **Row Level Security**
   ```sql
   -- Enable RLS on all tables
   ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
   -- ... (all other tables)

   -- Verify RLS policies
   SELECT schemaname, tablename, policyname, cmd, qual
   FROM pg_policies
   WHERE schemaname = 'public';
   ```

3. **Database Optimization**
   ```sql
   -- Add production indexes
   CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sessions_user_id
   ON public.sessions (user_id);

   CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_messages_session_id
   ON public.messages (session_id);

   CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_cognitive_memories_user_id
   ON public.cognitive_memories (user_id);
   ```

### Redis/Upstash Setup

1. **Create Upstash Database**
   ```bash
   # Via Upstash CLI
   upstash redis create jessicaai-prod --region us-east-1

   # Configure connection
   export UPSTASH_REDIS_REST_URL=https://your-db.upstash.io
   export UPSTASH_REDIS_REST_TOKEN=your-token
   ```

2. **Caching Strategy**
   ```typescript
   // Production cache configuration
   const cacheConfig = {
     defaultTTL: 3600, // 1 hour
     maxMemory: '100mb',
     evictionPolicy: 'allkeys-lru',
     keyPrefix: 'jessicaai:prod:'
   };
   ```

### CDN and Static Assets

1. **Vercel Edge Network** (automatic with Vercel deployment)
   - Global CDN for static assets
   - Edge caching for API routes
   - Automatic image optimization

2. **Custom CDN Setup**
   ```bash
   # Upload static assets to CDN
   aws s3 sync ./public s3://your-cdn-bucket

   # Configure CloudFront distribution
   # Point to S3 bucket for static assets
   # Configure custom domain
   ```

## 🔒 Security Configuration

### HTTPS and SSL

1. **Automatic HTTPS** (Vercel)
   - Automatic SSL certificate provisioning
   - HTTP to HTTPS redirects
   - HSTS headers configured

2. **Custom SSL Setup**
   ```bash
   # Generate SSL certificate with Let's Encrypt
   certbot --nginx -d your-domain.com

   # Configure nginx
   server {
     listen 443 ssl;
     server_name your-domain.com;

     ssl_certificate /path/to/certificate;
     ssl_certificate_key /path/to/private-key;

     location / {
       proxy_pass http://localhost:3000;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
     }
   }
   ```

### Environment Security

1. **Secret Management**
   ```bash
   # Use environment-specific secrets
   # Never commit .env files to version control
   # Rotate secrets regularly

   # Example secret rotation script
   ./scripts/rotate-secrets.sh production
   ```

2. **Security Headers**
   ```typescript
   // Next.js security headers (in next.config.js)
   const securityHeaders = [
     {
       key: 'Strict-Transport-Security',
       value: 'max-age=63072000; includeSubDomains; preload'
     },
     {
       key: 'Content-Security-Policy',
       value: "default-src 'self'; script-src 'self' 'unsafe-eval'; ..."
     }
   ];
   ```

## 📊 Monitoring and Observability

### Application Monitoring

1. **Error Tracking**
   ```bash
   # Configure Sentry
   npm install @sentry/nextjs

   # Add to next.config.js
   const { withSentryConfig } = require('@sentry/nextjs');
   ```

2. **Performance Monitoring**
   ```typescript
   // Custom metrics collection
   export const metrics = {
     llmRequestDuration: new Histogram({
       name: 'llm_request_duration_seconds',
       help: 'Duration of LLM requests'
     }),

     userSessions: new Counter({
       name: 'user_sessions_total',
       help: 'Total user sessions'
     })
   };
   ```

### Database Monitoring

1. **Query Performance**
   ```sql
   -- Enable query logging
   ALTER SYSTEM SET log_statement = 'all';
   ALTER SYSTEM SET log_duration = on;

   -- Monitor slow queries
   SELECT query, mean_exec_time, calls
   FROM pg_stat_statements
   ORDER BY mean_exec_time DESC
   LIMIT 10;
   ```

2. **Connection Pooling**
   ```bash
   # Configure PgBouncer for production
   # Maximum connections: 100
   # Pool mode: transaction
   # Connection timeout: 30s
   ```

## 🚦 Health Checks and Readiness

### Application Health

1. **Health Check Endpoint**
   ```typescript
   // pages/api/health.ts
   export default async function handler(req: NextRequest) {
     const health = {
       status: 'ok',
       timestamp: new Date().toISOString(),
       uptime: process.uptime(),
       database: await checkDatabase(),
       redis: await checkRedis(),
       llmProviders: await checkLLMProviders()
     };

     const allHealthy = Object.values(health)
       .filter(v => typeof v === 'object')
       .every(check => check.status === 'ok');

     return NextResponse.json(health, {
       status: allHealthy ? 200 : 503
     });
   }
   ```

2. **Readiness Checks**
   ```bash
   # Kubernetes readiness probe
   readinessProbe:
     httpGet:
       path: /api/health
       port: 3000
     initialDelaySeconds: 10
     periodSeconds: 5
   ```

### Load Balancing

1. **Nginx Configuration**
   ```nginx
   upstream jessicaai {
     server localhost:3000;
     server localhost:3001 backup;
   }

   server {
     location / {
       proxy_pass http://jessicaai;
       health_check uri=/api/health;
     }
   }
   ```

## 📈 Scaling and Performance

### Horizontal Scaling

1. **Multiple Instances**
   ```bash
   # PM2 cluster mode
   pm2 start ecosystem.config.js --env production

   # Docker Swarm
   docker service create \
     --name jessicaai \
     --replicas 3 \
     --publish 3000:3000 \
     jessicaai:latest
   ```

2. **Database Read Replicas**
   ```typescript
   // Configure read replicas
   const dbConfig = {
     write: 'postgresql://user:pass@primary:5432/db',
     read: [
       'postgresql://user:pass@replica1:5432/db',
       'postgresql://user:pass@replica2:5432/db'
     ]
   };
   ```

### Performance Optimization

1. **Caching Strategy**
   ```typescript
   // Multi-layer caching
   const cacheStrategy = {
     browser: '1h',      // Browser cache
     cdn: '24h',         // CDN cache
     application: '15m', // Redis cache
     database: '5m'      // Query cache
   };
   ```

2. **Resource Optimization**
   ```bash
   # Bundle analysis
   npm run build:analyze

   # Image optimization
   npm install sharp

   # Font optimization
   # Use next/font for automatic font optimization
   ```

## 🔄 CI/CD Pipeline

### GitHub Actions

1. **Deployment Workflow**
   ```yaml
   # .github/workflows/deploy.yml
   name: Deploy to Production

   on:
     push:
       branches: [main]

   jobs:
     deploy:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
           with:
             node-version: '20.14.x'

         - run: npm ci
         - run: npm run build
         - run: npm run test
         - run: npm run db:migrate:check

         - name: Deploy to Vercel
           uses: amondnet/vercel-action@v25
           with:
             vercel-token: ${{ secrets.VERCEL_TOKEN }}
             vercel-org-id: ${{ secrets.ORG_ID }}
             vercel-project-id: ${{ secrets.PROJECT_ID }}
             vercel-args: '--prod'
   ```

### Database Migrations

1. **Migration Pipeline**
   ```bash
   # Pre-deployment checks
   npm run db:migration:validate
   npm run db:leak-test

   # Deploy migrations
   npm run db:migrate:prod

   # Post-deployment verification
   npm run db:verify
   ```

## 📋 Deployment Checklist

### Pre-Deployment
- [ ] All tests passing (`npm run test:all`)
- [ ] Security scan complete (`npm run security:scan`)
- [ ] Performance benchmarks met
- [ ] Database migrations tested
- [ ] Environment variables configured
- [ ] SSL certificates valid
- [ ] Monitoring configured

### Deployment
- [ ] Create deployment branch
- [ ] Run database migrations
- [ ] Deploy application
- [ ] Verify health checks
- [ ] Test critical user flows
- [ ] Monitor error rates
- [ ] Update DNS if needed

### Post-Deployment
- [ ] Verify all functionality
- [ ] Check performance metrics
- [ ] Monitor error logs
- [ ] Test backup procedures
- [ ] Update documentation
- [ ] Notify stakeholders

## 🆘 Rollback Procedures

### Application Rollback

1. **Vercel Rollback**
   ```bash
   # Rollback to previous deployment
   vercel rollback

   # Or rollback to specific deployment
   vercel rollback --deployment dpl_xyz123
   ```

2. **Database Rollback**
   ```bash
   # Rollback migrations (if safe)
   npm run db:rollback --to=migration-id

   # Restore from backup
   pg_restore --clean --if-exists \
     -d production_db backup_file.sql
   ```

### Emergency Procedures

1. **Circuit Breaker**
   ```bash
   # Enable maintenance mode
   vercel env add MAINTENANCE_MODE true

   # Disable specific features
   vercel env add ENABLE_AI_FEATURES false
   ```

2. **Traffic Switching**
   ```bash
   # Switch DNS to backup environment
   # Update load balancer configuration
   # Redirect traffic to static maintenance page
   ```

---

**This deployment guide covers production-ready deployment scenarios. For development and staging deployments, refer to the main README.md.**

For deployment questions or issues, contact: devops@yourcompany.com

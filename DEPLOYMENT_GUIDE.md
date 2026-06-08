# Spendzz Backend - Deployment Guide

## Table of Contents
1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Building the Application](#building-the-application)
3. [Docker Deployment](#docker-deployment)
4. [Kubernetes Deployment](#kubernetes-deployment)
5. [Cloud Platform Deployment](#cloud-platform-deployment)
6. [Database Migration](#database-migration)
7. [Performance Tuning](#performance-tuning)
8. [Monitoring & Logging](#monitoring--logging)
9. [Rollback Procedures](#rollback-procedures)

---

## Pre-Deployment Checklist

- [ ] All tests passing (`mvn test`)
- [ ] Code review completed
- [ ] Security scan passed (OWASP Top 10)
- [ ] Performance benchmarks met
- [ ] Database schema validated
- [ ] SSL certificates obtained and validated
- [ ] Environment variables documented
- [ ] Backup procedures tested
- [ ] Incident response playbook ready
- [ ] Monitoring dashboards configured

---

## Building the Application

### 1. Clean Build
```bash
mvn clean package -DskipTests
```

### 2. Build with Tests
```bash
mvn clean verify
```

### 3. Build Production JAR
```bash
mvn clean package -P prod -DskipTests -Dmaven.test.skip=true
```

### 4. Verify JAR
```bash
java -jar target/spendzz-backend-1.0.0.jar --version
```

---

## Docker Deployment

### 1. Build Docker Image

**Dockerfile:**
```dockerfile
FROM openjdk:17-jdk-slim

# Install curl for health checks
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY target/spendzz-backend-1.0.0.jar app.jar

# Create non-root user for security
RUN useradd -m -u 1000 appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 8080

# Graceful shutdown with SIGTERM
STOPSIGNAL SIGTERM

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:8080/spendzz/actuator/health/liveness || exit 1

ENTRYPOINT ["java", \
            "-server", \
            "-Xms512m", \
            "-Xmx1024m", \
            "-XX:+UseG1GC", \
            "-XX:MaxGCPauseMillis=200", \
            "-XX:InitiatingHeapOccupancyPercent=35", \
            "-XX:G1HeapRegionSize=16M", \
            "-XX:MinMetaspaceSize=128m", \
            "-XX:MaxMetaspaceSize=512m", \
            "-XX:+PrintGCDetails", \
            "-XX:+PrintGCTimeStamps", \
            "-XX:+UnlockDiagnosticVMOptions", \
            "-XX:G1SummarizeRSetStatsPeriod=1", \
            "-Djava.security.egd=file:/dev/./urandom", \
            "-Dspring.profiles.active=prod", \
            "-jar", "app.jar"]
```

**Build Image:**
```bash
docker build -t spendzz-backend:1.0.0 .
```

### 2. Push to Registry
```bash
# Docker Hub
docker tag spendzz-backend:1.0.0 your-registry/spendzz-backend:1.0.0
docker push your-registry/spendzz-backend:1.0.0

# ECR (AWS)
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com
docker tag spendzz-backend:1.0.0 <account>.dkr.ecr.us-east-1.amazonaws.com/spendzz-backend:1.0.0
docker push <account>.dkr.ecr.us-east-1.amazonaws.com/spendzz-backend:1.0.0
```

### 3. Docker Compose Deployment (Development/Staging)
```bash
docker-compose up -d
```

**Verify containers:**
```bash
docker-compose ps
```

**View logs:**
```bash
docker-compose logs -f spendzz-backend
```

---

## Kubernetes Deployment

### 1. Create Namespace
```bash
kubectl create namespace spendzz
```

### 2. Deploy ConfigMap
```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: spendzz-config
  namespace: spendzz
data:
  spring.profiles.active: "prod"
  app.rate-limit.enabled: "true"
  app.rate-limit.requests-per-minute: "100"
```

### 3. Deploy Secrets
```bash
kubectl create secret generic spendzz-secrets \
  --from-literal=DB_URL=jdbc:postgresql://postgres:5432/spendzz_db \
  --from-literal=DB_USER=postgres \
  --from-literal=DB_PASSWORD=<secure-password> \
  --from-literal=REDIS_HOST=redis \
  --from-literal=REDIS_PORT=6379 \
  -n spendzz
```

### 4. Deploy PostgreSQL
```yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: spendzz
spec:
  serviceName: postgres
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
      - name: postgres
        image: postgres:15-alpine
        ports:
        - containerPort: 5432
          name: postgres
        env:
        - name: POSTGRES_DB
          value: spendzz_db
        - name: POSTGRES_USER
          valueFrom:
            secretKeyRef:
              name: spendzz-secrets
              key: DB_USER
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: spendzz-secrets
              key: DB_PASSWORD
        volumeMounts:
        - name: postgres-storage
          mountPath: /var/lib/postgresql/data
        livenessProbe:
          exec:
            command:
            - /bin/sh
            - -c
            - pg_isready -U postgres
          initialDelaySeconds: 30
          periodSeconds: 10
  volumeClaimTemplates:
  - metadata:
      name: postgres-storage
    spec:
      accessModes: ["ReadWriteOnce"]
      resources:
        requests:
          storage: 20Gi
```

### 5. Deploy Redis
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: spendzz
spec:
  replicas: 1
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
    spec:
      containers:
      - name: redis
        image: redis:7-alpine
        command:
          - redis-server
          - "--appendonly"
          - "yes"
          - "--maxmemory"
          - "512mb"
          - "--maxmemory-policy"
          - "allkeys-lru"
        ports:
        - containerPort: 6379
        volumeMounts:
        - name: redis-storage
          mountPath: /data
      volumes:
      - name: redis-storage
        emptyDir: {}
```

### 6. Deploy Spendzz Backend
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: spendzz-backend
  namespace: spendzz
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: spendzz-backend
  template:
    metadata:
      labels:
        app: spendzz-backend
    spec:
      affinity:
        podAntiAffinity:
          preferredDuringSchedulingIgnoredDuringExecution:
          - weight: 100
            podAffinityTerm:
              labelSelector:
                matchExpressions:
                - key: app
                  operator: In
                  values:
                  - spendzz-backend
              topologyKey: kubernetes.io/hostname
      containers:
      - name: spendzz-backend
        image: your-registry/spendzz-backend:1.0.0
        imagePullPolicy: IfNotPresent
        ports:
        - containerPort: 8080
          name: http
        env:
        - name: SPRING_PROFILES_ACTIVE
          valueFrom:
            configMapKeyRef:
              name: spendzz-config
              key: spring.profiles.active
        - name: SPRING_DATASOURCE_URL
          valueFrom:
            secretKeyRef:
              name: spendzz-secrets
              key: DB_URL
        - name: SPRING_DATASOURCE_USERNAME
          valueFrom:
            secretKeyRef:
              name: spendzz-secrets
              key: DB_USER
        - name: SPRING_DATASOURCE_PASSWORD
          valueFrom:
            secretKeyRef:
              name: spendzz-secrets
              key: DB_PASSWORD
        - name: SPRING_REDIS_HOST
          valueFrom:
            secretKeyRef:
              name: spendzz-secrets
              key: REDIS_HOST
        - name: APP_RATE_LIMIT_ENABLED
          valueFrom:
            configMapKeyRef:
              name: spendzz-config
              key: app.rate-limit.enabled
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "1024Mi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /spendzz/actuator/health/liveness
            port: 8080
          initialDelaySeconds: 40
          periodSeconds: 10
          timeoutSeconds: 5
          failureThreshold: 3
        readinessProbe:
          httpGet:
            path: /spendzz/actuator/health/readiness
            port: 8080
          initialDelaySeconds: 20
          periodSeconds: 5
          timeoutSeconds: 5
          failureThreshold: 2
        lifecycle:
          preStop:
            exec:
              command: ["/bin/sh", "-c", "sleep 15"]
```

### 7. Deploy Service
```yaml
apiVersion: v1
kind: Service
metadata:
  name: spendzz-backend
  namespace: spendzz
spec:
  type: LoadBalancer
  selector:
    app: spendzz-backend
  ports:
  - port: 80
    targetPort: 8080
    protocol: TCP
    name: http
```

### 8. Deploy Ingress
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: spendzz-ingress
  namespace: spendzz
  annotations:
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
    nginx.ingress.kubernetes.io/rate-limit: "100"
    nginx.ingress.kubernetes.io/rate-limit-window: "1m"
spec:
  ingressClassName: nginx
  tls:
  - hosts:
    - api.spendzz.com
    secretName: spendzz-tls
  rules:
  - host: api.spendzz.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: spendzz-backend
            port:
              number: 80
```

### 9. Apply Manifests
```bash
kubectl apply -f postgres.yaml
kubectl apply -f redis.yaml
kubectl apply -f spendzz-backend.yaml
kubectl apply -f spendzz-service.yaml
kubectl apply -f spendzz-ingress.yaml
```

### 10. Verify Deployment
```bash
# Check pod status
kubectl get pods -n spendzz

# Check service
kubectl get svc -n spendzz

# View logs
kubectl logs -f deployment/spendzz-backend -n spendzz

# Port forward for testing
kubectl port-forward svc/spendzz-backend 8080:80 -n spendzz
```

---

## Cloud Platform Deployment

### AWS ECS

**Create task definition:**
```json
{
  "family": "spendzz-backend",
  "containerDefinitions": [
    {
      "name": "spendzz-backend",
      "image": "<account>.dkr.ecr.us-east-1.amazonaws.com/spendzz-backend:1.0.0",
      "cpu": 512,
      "memory": 1024,
      "portMappings": [
        {
          "containerPort": 8080,
          "hostPort": 8080,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "SPRING_PROFILES_ACTIVE",
          "value": "prod"
        }
      ],
      "secrets": [
        {
          "name": "SPRING_DATASOURCE_PASSWORD",
          "valueFrom": "arn:aws:secretsmanager:us-east-1:<account>:secret:spendzz/db/password"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/spendzz-backend",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      },
      "healthCheck": {
        "command": ["CMD-SHELL", "curl -f http://localhost:8080/spendzz/actuator/health || exit 1"],
        "interval": 30,
        "timeout": 10,
        "retries": 3,
        "startPeriod": 40
      }
    }
  ],
  "executionRoleArn": "arn:aws:iam::<account>:role/ecsTaskExecutionRole",
  "taskRoleArn": "arn:aws:iam::<account>:role/ecsTaskRole",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "networkMode": "awsvpc"
}
```

### Google Cloud Run

```bash
gcloud run deploy spendzz-backend \
  --image gcr.io/<project>/spendzz-backend:1.0.0 \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 1024Mi \
  --cpu 1 \
  --timeout 3600 \
  --set-env-vars SPRING_PROFILES_ACTIVE=prod \
  --set-cloudsql-instances <project>:<region>:spendzz-db \
  --add-cloudsql-instances <project>:<region>:spendzz-db
```

---

## Database Migration

### 1. Pre-Migration Backup
```bash
# PostgreSQL backup
pg_dump -U postgres -d spendzz_db -Fc -f spendzz_db_backup_$(date +%Y%m%d_%H%M%S).dump
```

### 2. Run Schema Migration
```bash
# Via SQL script
psql -U postgres -d spendzz_db -f db/schema.sql

# Via Liquibase (if configured)
mvn liquibase:update -Ddb.url=jdbc:postgresql://localhost:5432/spendzz_db
```

### 3. Verify Migration
```sql
-- Check tables exist
\dt

-- Check indexes
\di

-- Verify constraints
\d wallets
```

---

## Performance Tuning

### JVM Tuning
```bash
JAVA_OPTS="-Xms512m \
           -Xmx1024m \
           -XX:+UseG1GC \
           -XX:MaxGCPauseMillis=200 \
           -XX:InitiatingHeapOccupancyPercent=35 \
           -XX:+PrintGCDetails \
           -XX:+PrintGCTimeStamps"
```

### Database Connection Pool
```properties
spring.datasource.hikari.maximum-pool-size=30
spring.datasource.hikari.minimum-idle=10
spring.datasource.hikari.connection-timeout=10000
spring.datasource.hikari.idle-timeout=300000
```

### Redis Optimization
```properties
spring.redis.jedis.pool.max-active=20
spring.redis.jedis.pool.max-idle=20
spring.redis.jedis.pool.min-idle=5
```

---

## Monitoring & Logging

### Enable Prometheus Metrics
```properties
management.endpoints.web.exposure.include=prometheus,health,metrics
management.metrics.export.prometheus.enabled=true
```

### Configure Centralized Logging
```bash
# Example: ELK Stack
docker run -d --name elasticsearch docker.elastic.co/elasticsearch/elasticsearch:7.14.0
docker run -d --name logstash docker.elastic.co/logstash/logstash:7.14.0
docker run -d --name kibana docker.elastic.co/kibana/kibana:7.14.0
```

---

## Rollback Procedures

### Docker
```bash
# Rollback to previous image
docker service update --image=spendzz-backend:previous spendzz-backend
```

### Kubernetes
```bash
# Check rollout history
kubectl rollout history deployment/spendzz-backend -n spendzz

# Rollback to previous version
kubectl rollout undo deployment/spendzz-backend -n spendzz

# Rollback to specific revision
kubectl rollout undo deployment/spendzz-backend -n spendzz --to-revision=2
```

### Database Rollback
```bash
# Restore from backup
pg_restore -U postgres -d spendzz_db spendzz_db_backup_20260608_100000.dump
```

---

## Post-Deployment Verification

```bash
# 1. Health check
curl http://api.spendzz.com/spendzz/actuator/health

# 2. Test transfer endpoint
curl -X POST http://api.spendzz.com/spendzz/api/v1/wallets/transfer \
  -H "Content-Type: application/json" \
  -d '{"senderUserId":"test1","receiverUserId":"test2","amount":10,"currency":"INR"}'

# 3. Monitor logs
kubectl logs -f deployment/spendzz-backend -n spendzz

# 4. Check metrics
curl http://api.spendzz.com/spendzz/actuator/prometheus | grep spendzz

# 5. Load test
ab -n 1000 -c 100 http://api.spendzz.com/spendzz/actuator/health
```

---

## Support

For deployment issues:
- Check logs: `kubectl logs -f pod/<pod-name> -n spendzz`
- Verify secrets: `kubectl get secrets -n spendzz`
- Check events: `kubectl describe pod/<pod-name> -n spendzz`

# Spendzz - Complete Setup Guide

Complete end-to-end guide to run the Spendzz fintech application with both backend and frontend.

## 📋 Prerequisites

- **Java 17+** (for backend)
- **Node.js 18+** (for frontend)
- **PostgreSQL 14+** (database)
- **Redis 7.0+** (caching)
- **Maven 3.8.1+** (Java builds)
- **npm or yarn** (Node package manager)
- **Git** (version control)

## 🚀 Quick Start (5 minutes)

### Step 1: Start Infrastructure (Docker)

```bash
# From project root, start all services
docker-compose up -d

# Verify services are running
docker-compose ps

# Check logs if needed
docker-compose logs postgres
docker-compose logs redis
```

This starts:
- PostgreSQL (port 5432)
- Redis (port 6379)
- Redis Commander UI (port 8081)
- pgAdmin (port 5050)

### Step 2: Backend Setup & Run

```bash
# Build the backend
mvn clean package -DskipTests

# Run the backend
java -jar target/spendzz-backend-1.0.0.jar

# Or from Maven directly
mvn spring-boot:run -Dspring-boot.run.arguments="--spring.profiles.active=dev"
```

Backend runs at: `http://localhost:8080/spendzz`

### Step 3: Frontend Setup & Run

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs at: `http://localhost:3000`

### Step 4: Test the Application

```bash
# Health check
curl http://localhost:8080/spendzz/actuator/health

# Open in browser
http://localhost:3000

# Create a wallet (via frontend or API)
curl -X POST "http://localhost:8080/spendzz/api/v1/wallets?userId=user_john_001&currency=INR&initialBalance=10000"
```

## 🔧 Detailed Setup

### Backend Setup

#### 1. Database Initialization

```bash
# Option A: Using Docker (recommended)
docker-compose up postgres -d

# Option B: Local PostgreSQL
psql -U postgres

# Run in psql:
CREATE DATABASE spendzz_db;
CREATE USER postgres_user WITH PASSWORD 'postgres_password';
ALTER ROLE postgres_user WITH CREATEDB;
GRANT ALL PRIVILEGES ON DATABASE spendzz_db TO postgres_user;
\c spendzz_db
```

#### 2. Load Schema

```bash
# Using Docker
docker exec -i spendzz-postgres psql -U postgres spendzz_db < db/schema.sql

# Using local PostgreSQL
psql -U postgres -d spendzz_db -f db/schema.sql
```

#### 3. Redis Setup

```bash
# Using Docker (from docker-compose)
docker-compose up redis -d

# Using local Redis
redis-server --port 6379
```

#### 4. Build Backend

```bash
# Navigate to project root (where pom.xml is)
cd /Users/nishantsrivastava/Desktop/untitled\ folder/Spendzz_app

# Build
mvn clean install -DskipTests

# Run
java -jar target/spendzz-backend-1.0.0.jar
```

#### 5. Verify Backend

```bash
# Health endpoint
curl http://localhost:8080/spendzz/actuator/health

# Create test wallet
curl -X POST "http://localhost:8080/spendzz/api/v1/wallets?userId=test_user&currency=INR&initialBalance=5000"

# Get wallet
curl http://localhost:8080/spendzz/api/v1/wallets/test_user
```

### Frontend Setup

#### 1. Install Dependencies

```bash
cd frontend

npm install
# or
yarn install
```

#### 2. Environment Configuration

```bash
# .env.local already created with:
VITE_API_URL=http://localhost:8080/spendzz
```

#### 3. Start Development Server

```bash
npm run dev

# Frontend will be at http://localhost:3000
```

#### 4. Build for Production

```bash
npm run build

# Output in dist/
# Deploy dist/ folder to hosting
```

## 📊 Full Stack Architecture

```
┌─────────────────────────────────────────────────────┐
│           Frontend (React + TypeScript)              │
│              http://localhost:3000                   │
│  - Dashboard, Transfer, Invest, My Spendzz, Profile  │
└──────────────────┬──────────────────────────────────┘
                   │
                   │ Axios HTTP Requests
                   │
┌──────────────────▼──────────────────────────────────┐
│         API Gateway / Spring Boot                   │
│      http://localhost:8080/spendzz/api              │
│  - Transfer Logic, Wallet Management, Transactions  │
└──────────────────┬──────────────────────────────────┘
                   │
      ┌────────────┼────────────┐
      │            │            │
      ▼            ▼            ▼
  PostgreSQL   Redis         Kafka (optional)
  (Wallets,    (Cache,       (Event
   Trans.)     Locks)        Streaming)
```

## 🧪 Testing Workflow

### 1. Create Wallets

```bash
# Sender wallet
curl -X POST "http://localhost:8080/spendzz/api/v1/wallets?userId=alice&currency=INR&initialBalance=10000"

# Receiver wallet
curl -X POST "http://localhost:8080/spendzz/api/v1/wallets?userId=bob&currency=INR&initialBalance=5000"
```

### 2. Transfer Money (via API)

```bash
curl -X POST http://localhost:8080/spendzz/api/v1/wallets/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "senderUserId": "alice",
    "receiverUserId": "bob",
    "amount": 1000,
    "currency": "INR",
    "description": "Payment for coffee"
  }'
```

### 3. Check Balances

```bash
curl http://localhost:8080/spendzz/api/v1/wallets/alice
curl http://localhost:8080/spendzz/api/v1/wallets/bob
```

### 4. Frontend Testing

```
1. Open http://localhost:3000
2. View dashboard with wallet balance
3. Click "Send" button
4. Enter recipient and amount
5. Confirm transfer
6. See updated balance
7. Check "Recent Activity" for new transaction
```

## 📈 Monitoring

### PostgreSQL

```bash
# Access pgAdmin at http://localhost:5050
# Default: admin@spendzz.com / admin

# Or use psql
psql -U postgres -d spendzz_db

# Check tables
\dt

# Check wallet data
SELECT * FROM wallets;
SELECT * FROM transactions;
```

### Redis

```bash
# Redis Commander at http://localhost:8081

# Or use redis-cli
redis-cli

# Check cache
KEYS wallet:*
GET wallet:user:alice
```

### Backend Metrics

```bash
# Prometheus metrics
curl http://localhost:8080/spendzz/actuator/prometheus

# Health endpoints
curl http://localhost:8080/spendzz/actuator/health
curl http://localhost:8080/spendzz/actuator/health/liveness
curl http://localhost:8080/spendzz/actuator/health/readiness
```

## 🔄 Development Workflow

### Making Backend Changes

```bash
# 1. Edit Java files
# 2. Rebuild
mvn clean package -DskipTests

# 3. Stop current instance (Ctrl+C)
# 4. Run new version
java -jar target/spendzz-backend-1.0.0.jar
```

### Making Frontend Changes

```bash
# 1. Edit React/TypeScript files
# 2. Frontend hot-reloads automatically (Vite)
# 3. Check http://localhost:3000
```

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Find process using port
lsof -i :8080
lsof -i :3000
lsof -i :5432

# Kill process
kill -9 <PID>
```

### Database Connection Error

```bash
# Verify PostgreSQL is running
docker-compose ps postgres

# Check credentials in application.properties
# Default: postgres/postgres

# Reset database
docker-compose down postgres
docker volume rm spendzz_app_postgres_data
docker-compose up postgres -d
```

### Redis Connection Error

```bash
# Verify Redis is running
docker-compose ps redis

# Test connection
redis-cli ping
# Should return: PONG
```

### API Not Responding

```bash
# Check backend logs
tail -f logs/application.log

# Verify API endpoint
curl -v http://localhost:8080/spendzz/actuator/health

# Check firewall settings
sudo lsof -i -P -n | grep LISTEN
```

### Frontend Can't Reach Backend

```bash
# Verify CORS is enabled in backend
# Check application.properties for CORS settings

# Test backend directly
curl http://localhost:8080/spendzz/api/v1/wallets/user_john_001

# Check .env.local in frontend
cat frontend/.env.local
```

## 📱 Mobile Testing

### Desktop Browser DevTools

```bash
# Chrome/Firefox DevTools
Ctrl+Shift+I (or Cmd+Option+I on Mac)

# Toggle device toolbar
Ctrl+Shift+M (or Cmd+Shift+M on Mac)

# Select iPhone 12/13 from device dropdown
```

### Real Device Testing

```bash
# Get local IP
ipconfig getifaddr en0  # macOS
ip addr show             # Linux

# Update frontend .env.local
VITE_API_URL=http://<YOUR_IP>:8080/spendzz

# Access from phone
http://<YOUR_IP>:3000
```

## 🚀 Deployment Checklist

- [ ] Run tests: `mvn test` and `npm test`
- [ ] Build backend: `mvn clean package`
- [ ] Build frontend: `npm run build`
- [ ] Update .env for production URLs
- [ ] Set up database backups
- [ ] Configure Redis persistence
- [ ] Enable HTTPS/SSL
- [ ] Set up monitoring (Prometheus/Grafana)
- [ ] Enable logging (ELK stack)
- [ ] Test end-to-end on staging

## 📚 Documentation

- Backend: `/Spendzz_app/README.md`
- Frontend: `/Spendzz_app/frontend/README.md`
- API Docs: `/Spendzz_app/API_DOCUMENTATION.md`
- Scaling: `/Spendzz_app/SCALING_BLUEPRINT.md`
- Deployment: `/Spendzz_app/DEPLOYMENT_GUIDE.md`

## 🆘 Quick Support

| Issue | Solution |
|-------|----------|
| Backend won't start | Check Java version, port 8080, PostgreSQL running |
| Frontend won't start | Check Node version, port 3000, npm dependencies installed |
| API 404 error | Verify backend URL in .env.local |
| Transfer fails | Check wallet exists, amount valid, sufficient balance |
| Rate limit 429 | Wait 1 minute, then retry |
| Database locked | Restart PostgreSQL: `docker-compose restart postgres` |

## 🔐 Security Notes

- Change default passwords in production
- Use environment variables for secrets
- Enable HTTPS
- Set up firewall rules
- Regular security audits
- Keep dependencies updated

---

**Now you're ready to develop and test the complete Spendzz application!**

```bash
# Complete startup command (from project root)
docker-compose up -d && \
mvn spring-boot:run -Dspring-boot.run.arguments="--spring.profiles.active=dev" & \
cd frontend && npm run dev
```

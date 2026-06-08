# Spendzz - Local Development Setup (Without Docker, Using STS)

Complete guide to run Spendzz locally using Spring Tool Suite and native installations.

## 📋 Prerequisites

Install these locally on your system:

- **Java 17+** - Download from [oracle.com](https://www.oracle.com/java/technologies/downloads/#java17) or [openjdk.java.net](https://openjdk.java.net/)
- **PostgreSQL 14+** - Download from [postgresql.org](https://www.postgresql.org/download/)
- **Redis** - Download from [redis.io](https://redis.io/download) or use Windows/Mac specific installers
- **Spring Tool Suite** - Download from [spring.io/tools](https://spring.io/tools)
- **Node.js 18+** - Download from [nodejs.org](https://nodejs.org/)
- **Maven 3.8.1+** - Usually bundled with STS

---

## 1️⃣ Install PostgreSQL

### Windows
```
1. Download PostgreSQL installer from https://www.postgresql.org/download/windows/
2. Run the installer
3. Choose installation directory (e.g., C:\Program Files\PostgreSQL\15)
4. Set superuser password: postgres
5. Set port: 5432
6. Choose default locale
7. Complete installation
```

### macOS
```bash
# Using Homebrew
brew install postgresql@15

# Start PostgreSQL
brew services start postgresql@15

# Verify
psql --version
```

### Linux (Ubuntu)
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start PostgreSQL
sudo systemctl start postgresql

# Verify
psql --version
```

---

## 2️⃣ Setup PostgreSQL Database

### Connect to PostgreSQL

**Windows (Command Prompt):**
```bash
psql -U postgres
```

**macOS/Linux:**
```bash
psql -U postgres
```

When prompted, enter password: `postgres`

### Create Database and User

```sql
-- Copy and paste these commands in psql:

CREATE DATABASE spendzz_db;

CREATE USER spendzz_user WITH PASSWORD 'spendzz_password';

ALTER ROLE spendzz_user WITH CREATEDB;

GRANT ALL PRIVILEGES ON DATABASE spendzz_db TO spendzz_user;

\c spendzz_db

-- Create schema and tables
\i 'C:\path\to\Spendzz_app\db\schema.sql'

-- Verify (should show tables)
\dt

-- Exit
\q
```

### Verify Setup

```bash
# Login as spendzz_user
psql -U spendzz_user -d spendzz_db -W

# Password: spendzz_password

# You should see:
# psql (15.x)
# Type "help" for help.
# spendzz_db=>

# List tables
\dt

# Should show:
# wallets
# transactions
# transaction_audit
```

---

## 3️⃣ Install Redis

### Windows

```
1. Download Redis from https://github.com/microsoftarchive/redis/releases
2. Download: Redis-x64-7.0.msi (or latest version)
3. Run installer
4. Choose installation directory (e.g., C:\Program Files\Redis)
5. Check "Port" - should be 6379
6. Complete installation
7. Redis runs as Windows Service automatically
```

**Verify Redis is running:**
```bash
# Open Command Prompt
redis-cli ping

# Should return: PONG
```

### macOS

```bash
# Using Homebrew
brew install redis

# Start Redis
brew services start redis

# Verify
redis-cli ping
# Should return: PONG
```

### Linux (Ubuntu)

```bash
sudo apt update
sudo apt install redis-server

# Start Redis
sudo systemctl start redis-server

# Verify
redis-cli ping
# Should return: PONG
```

---

## 4️⃣ Update Backend Configuration

### Edit Application Properties

Open: `/Spendzz_app/src/main/resources/application.properties`

Update these values:

```properties
# Database Configuration
spring.datasource.url=jdbc:postgresql://localhost:5432/spendzz_db
spring.datasource.username=spendzz_user
spring.datasource.password=spendzz_password
spring.datasource.driver-class-name=org.postgresql.Driver

# Redis Configuration
spring.redis.host=localhost
spring.redis.port=6379
spring.redis.database=0
spring.redis.timeout=2000ms

# JPA/Hibernate
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false

# Logging
logging.level.root=INFO
logging.level.com.spendzz=DEBUG

# Application-specific
app.rate-limit.enabled=true
app.rate-limit.requests-per-minute=100
```

---

## 5️⃣ Import Backend into Spring Tool Suite

### Step 1: Open STS

Launch Spring Tool Suite from your system.

### Step 2: Import Project

```
1. File → Import
2. Select "Existing Maven Projects"
3. Click Next
4. Browse to: /Spendzz_app (where pom.xml is located)
5. Click "Select All" (should show spendzz-backend)
6. Click Finish
```

### Step 3: Wait for Maven Download

- STS will automatically download all dependencies (first time takes 2-3 minutes)
- You'll see progress in the "Console" tab
- Wait until you see: "BUILD SUCCESS"

### Step 4: Verify Project Setup

```
1. In Project Explorer on left, expand spendzz-backend
2. Right-click on project
3. Select "Maven" → "Update Project"
4. Check "Force Update of Snapshots/Releases"
5. Click OK
6. Wait for Maven to complete
```

---

## 6️⃣ Run Backend from STS

### Option A: Run as Spring Boot App (Easiest)

```
1. Right-click on project (spendzz-backend)
2. Select "Run As" → "Spring Boot App"
3. Backend starts automatically
4. You'll see in Console:
   
   "Started SpendzAppApplication in X.XXX seconds"
   
5. Open http://localhost:8080/spendzz/actuator/health
6. You should see: {"status":"UP"}
```

### Option B: Run as Maven Build

```
1. Right-click on project
2. Select "Run As" → "Maven clean"
3. Wait for completion
4. Right-click again → "Run As" → "Maven install"
5. Wait for BUILD SUCCESS
6. Right-click → "Run As" → "Spring Boot App"
```

### Troubleshooting Backend Start

If backend won't start:

```
1. Check PostgreSQL is running:
   - Windows: Services → PostgreSQL should be Running
   - macOS: brew services list (postgresql should be started)
   - Linux: sudo systemctl status postgresql

2. Check Redis is running:
   - Command: redis-cli ping
   - Should return: PONG

3. Check application.properties:
   - Database username: spendzz_user
   - Database password: spendzz_password
   - Database URL: jdbc:postgresql://localhost:5432/spendzz_db

4. Clear Maven cache:
   - Right-click project → Maven → Update Project
   - Check "Force Update..."
```

---

## 7️⃣ Setup Frontend

### Step 1: Navigate to Frontend Directory

```bash
# Open Command Prompt / Terminal
cd /path/to/Spendzz_app/frontend

# Example paths:
# Windows: cd C:\Users\YourName\Desktop\untitled folder\Spendzz_app\frontend
# macOS: cd ~/Desktop/untitled\ folder/Spendzz_app/frontend
# Linux: cd ~/Desktop/untitled\ folder/Spendzz_app/frontend
```

### Step 2: Install Dependencies

```bash
npm install

# This takes 1-2 minutes first time
# You'll see:
# added XXX packages
```

### Step 3: Update API URL

Edit file: `frontend/.env.local`

```properties
VITE_API_URL=http://localhost:8080/spendzz
VITE_APP_NAME=Spendzz
VITE_APP_VERSION=1.0.0
```

---

## 8️⃣ Run Frontend

```bash
# From frontend directory
npm run dev

# You'll see:
# VITE v5.0.0  ready in XXX ms
# ➜  Local:   http://localhost:3000/
# ➜  press h to show help

# Open browser to http://localhost:3000
```

---

## 🔄 Complete Startup Sequence

### Terminal/Command Prompt 1: Start Backend (STS)

```
In Spring Tool Suite:
1. Right-click project → Run As → Spring Boot App

You'll see in Console:
- "Starting SpendzAppApplication"
- "Started SpendzAppApplication in X.XXX seconds"
- Application running at: http://localhost:8080/spendzz
```

### Terminal/Command Prompt 2: Start Frontend

```bash
cd frontend
npm run dev

# You'll see:
# VITE v5.0.0  ready in 123 ms
# ➜  Local:   http://localhost:3000/
```

### Open Application

```
Open browser: http://localhost:3000
```

---

## ✅ Verify Everything Works

### 1. Check Backend Health

```bash
curl http://localhost:8080/spendzz/actuator/health

# Expected response:
# {"status":"UP","components":{"...":"UP"}
```

### 2. Create Test Wallet

```bash
curl -X POST "http://localhost:8080/spendzz/api/v1/wallets?userId=test_user&currency=INR&initialBalance=10000"

# Expected response:
# {"success":true,"message":"Wallet created successfully","data":{"id":1,"userId":"test_user","balance":10000.00,"currency":"INR",...}
```

### 3. Get Wallet Balance

```bash
curl http://localhost:8080/spendzz/api/v1/wallets/test_user

# Expected response:
# {"success":true,"message":"Wallet retrieved successfully","data":{"id":1,"userId":"test_user","balance":10000.00,...}
```

### 4. Check Frontend

Open: http://localhost:3000 in browser

You should see:
- Dashboard with wallet balance
- "Hi Nishant! Welcome to your wallet"
- Balance display: ₹9,86,336.00
- Send button, Recent Activity

---

## 📊 Database Verification

### Check Wallets Table

```bash
# Connect to database
psql -U spendzz_user -d spendzz_db -W

# List wallets
SELECT * FROM wallets;

# View table structure
\d wallets

# Exit
\q
```

### Check Redis Cache

```bash
# Test Redis connection
redis-cli

# Ping Redis
ping
# Should return: PONG

# View cached items
KEYS wallet:*

# Exit
exit
```

---

## 🚀 Full Startup Commands Summary

### Windows

**Step 1: Check Services Running**
```bash
# Verify PostgreSQL
# Services → PostgreSQL → should be Running

# Verify Redis
redis-cli ping
# Should return: PONG
```

**Step 2: Start Backend (in STS)**
```
Right-click project → Run As → Spring Boot App
```

**Step 3: Start Frontend (in Command Prompt)**
```bash
cd C:\Users\YourName\Desktop\untitled folder\Spendzz_app\frontend
npm run dev
```

**Step 4: Open Application**
```
Browser: http://localhost:3000
```

### macOS

**Step 1: Check Services Running**
```bash
# Verify PostgreSQL
brew services list | grep postgresql

# Verify Redis
brew services list | grep redis

# If not running, start them:
brew services start postgresql@15
brew services start redis
```

**Step 2: Start Backend (in STS)**
```
Right-click project → Run As → Spring Boot App
```

**Step 3: Start Frontend (in Terminal)**
```bash
cd ~/Desktop/untitled\ folder/Spendzz_app/frontend
npm run dev
```

**Step 4: Open Application**
```
Browser: http://localhost:3000
```

### Linux (Ubuntu)

**Step 1: Check Services Running**
```bash
# Verify PostgreSQL
sudo systemctl status postgresql

# Verify Redis
sudo systemctl status redis-server

# If not running, start them:
sudo systemctl start postgresql
sudo systemctl start redis-server
```

**Step 2: Start Backend (in STS)**
```
Right-click project → Run As → Spring Boot App
```

**Step 3: Start Frontend (in Terminal)**
```bash
cd ~/Desktop/untitled\ folder/Spendzz_app/frontend
npm run dev
```

**Step 4: Open Application**
```
Browser: http://localhost:3000
```

---

## 🧪 Test the Application

### Create Wallets

```bash
# Create first user
curl -X POST "http://localhost:8080/spendzz/api/v1/wallets?userId=alice&currency=INR&initialBalance=50000"

# Create second user
curl -X POST "http://localhost:8080/spendzz/api/v1/wallets?userId=bob&currency=INR&initialBalance=10000"
```

### Make a Transfer

```bash
curl -X POST http://localhost:8080/spendzz/api/v1/wallets/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "senderUserId": "alice",
    "receiverUserId": "bob",
    "amount": 5000,
    "currency": "INR",
    "description": "Payment for dinner"
  }'
```

### Check Updated Balances

```bash
# Alice should have 45000 (50000 - 5000)
curl http://localhost:8080/spendzz/api/v1/wallets/alice

# Bob should have 15000 (10000 + 5000)
curl http://localhost:8080/spendzz/api/v1/wallets/bob
```

### Test in Frontend

```
1. Open http://localhost:3000
2. You should see wallet balance
3. Click "Send" button
4. Enter recipient: bob
5. Enter amount: 1000
6. Click "Send Money"
7. See success message
8. Check Recent Activity updated
```

---

## 🔧 Troubleshooting

### Backend Won't Start in STS

**Error: "Connection refused" or "Cannot connect to database"**
```
Solution:
1. Verify PostgreSQL is running:
   - Windows: Services → PostgreSQL Running
   - macOS: brew services list | grep postgresql
   - Linux: sudo systemctl status postgresql

2. Verify credentials in application.properties:
   - Username: spendzz_user
   - Password: spendzz_password
   - Database: spendzz_db
   
3. Test connection:
   psql -U spendzz_user -d spendzz_db -W
```

**Error: "Redis connection refused"**
```
Solution:
1. Verify Redis is running:
   redis-cli ping
   
2. If not running:
   - Windows: redis-server
   - macOS: brew services start redis
   - Linux: sudo systemctl start redis-server
```

**Error: "Port 8080 already in use"**
```
Solution:
1. Kill process on port 8080:
   - Windows: netstat -ano | findstr :8080
   - macOS/Linux: lsof -i :8080
   
2. Kill the process:
   - Windows: taskkill /PID <PID> /F
   - macOS/Linux: kill -9 <PID>
```

### Frontend Won't Start

**Error: "Port 3000 already in use"**
```bash
# Kill process on port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -i :3000
kill -9 <PID>
```

**Error: "npm: command not found"**
```
Solution:
1. Verify Node.js is installed:
   node --version
   npm --version

2. If not installed, download from https://nodejs.org/
3. Restart terminal/command prompt after install
```

**Error: "Cannot connect to backend API"**
```
Solution:
1. Check backend is running at http://localhost:8080/spendzz/actuator/health
2. Verify .env.local has correct API URL:
   VITE_API_URL=http://localhost:8080/spendzz
3. Check browser console for CORS errors
4. Restart both frontend and backend
```

---

## 📝 STS Tips

### Useful STS Shortcuts

```
Ctrl+Space         - Code autocomplete
Ctrl+Shift+F       - Format code
Ctrl+/             - Comment/uncomment
Alt+Shift+X → M    - Run as Maven build
Ctrl+F11           - Debug as Spring Boot App
F5                 - Refresh project
Ctrl+Shift+R       - Run configurations
```

### View Console Output

```
Window → Show View → Console

This shows backend logs in real-time
```

### Debug Backend

```
1. Set breakpoint (click left margin of line number)
2. Right-click project → Debug As → Spring Boot App
3. Code will pause at breakpoint
4. Use Step Over (F6), Step Into (F5), Resume (F8)
```

---

## ✨ You're Ready!

Once all 3 services are running:

✅ **Backend** at http://localhost:8080/spendzz  
✅ **Frontend** at http://localhost:3000  
✅ **PostgreSQL** running locally  
✅ **Redis** running locally  

You can now:
- 💳 Create wallets
- 💰 Transfer money
- 📊 View transactions
- 🎨 Use the complete app

---

## 📞 Quick Reference

| Service | Status Check | Start Command |
|---------|-------------|---------------|
| PostgreSQL | `psql -U postgres` | Starts automatically or `sudo systemctl start postgresql` |
| Redis | `redis-cli ping` | `redis-server` or `brew services start redis` |
| Backend | http://localhost:8080/spendzz/actuator/health | Right-click in STS → Run As → Spring Boot App |
| Frontend | http://localhost:3000 | `npm run dev` from frontend folder |

---

Now you're all set to run Spendzz locally without Docker! 🎉

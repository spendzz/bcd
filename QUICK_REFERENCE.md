# Spendzz - Developer Quick Reference

## 🚀 One-Liner Startup

```bash
# Terminal 1: Docker Infrastructure
docker-compose up -d

# Terminal 2: Backend (from project root)
java -jar target/spendzz-backend-1.0.0.jar

# Terminal 3: Frontend
cd frontend && npm run dev
```

Then open http://localhost:3000

## 📍 Key URLs

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:3000 | React app |
| Backend API | http://localhost:8080/spendzz/api | REST endpoints |
| Health Check | http://localhost:8080/spendzz/actuator/health | Backend status |
| Metrics | http://localhost:8080/spendzz/actuator/prometheus | Prometheus metrics |
| PostgreSQL | localhost:5432 | Database |
| Redis | localhost:6379 | Cache |
| pgAdmin | http://localhost:5050 | DB management |
| Redis Commander | http://localhost:8081 | Cache UI |

## 📦 File Structure

```
Spendzz_app/
├── src/main/java/com/spendzz/backend/
│   ├── model/              # Entities (Wallet, Transaction)
│   ├── repository/         # JPA Repositories
│   ├── service/            # Business Logic
│   ├── controller/         # REST Endpoints
│   ├── dto/                # Request/Response Objects
│   ├── exception/          # Custom Exceptions
│   ├── config/             # Redis, Cache Configuration
│   ├── filter/             # Rate Limiting Filter
│   └── SpendzAppApplication.java
├── src/main/resources/
│   └── application.properties
├── db/
│   └── schema.sql          # Database Schema
├── pom.xml                 # Maven Dependencies
├── frontend/
│   ├── src/
│   │   ├── pages/          # React Pages
│   │   ├── components/     # Reusable Components
│   │   ├── hooks/          # Custom Hooks
│   │   ├── services/       # API Client
│   │   ├── utils/          # Helpers
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
└── docker-compose.yml
```

## 🔌 API Endpoints

### Wallets
```bash
# Get wallet
GET /api/v1/wallets/{userId}

# Create wallet
POST /api/v1/wallets?userId=user1&currency=INR&initialBalance=5000

# Transfer money
POST /api/v1/wallets/transfer
{
  "senderUserId": "user1",
  "receiverUserId": "user2",
  "amount": 500,
  "currency": "INR"
}
```

## 🎯 Common Tasks

### Create Test Wallet

```bash
curl -X POST "http://localhost:8080/spendzz/api/v1/wallets?userId=testuser&currency=INR&initialBalance=10000"
```

### Make a Transfer

```bash
curl -X POST http://localhost:8080/spendzz/api/v1/wallets/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "senderUserId": "user1",
    "receiverUserId": "user2",
    "amount": 1000,
    "currency": "INR"
  }'
```

### Check Database

```bash
# Connect to PostgreSQL
docker exec -it spendzz-postgres psql -U postgres spendzz_db

# Query wallets
SELECT * FROM wallets;

# Query transactions
SELECT * FROM transactions;
```

### View Redis Cache

```bash
# Connect to Redis
docker exec -it spendzz-redis redis-cli

# List all keys
KEYS *

# View cache entry
GET wallet:user:user1
```

## 🛠 Frontend Development

### Add New Page

1. Create file in `src/pages/NewPage.tsx`
2. Add route in `src/App.tsx`
3. Add navigation link in `src/components/layout/index.tsx`

### Add New Component

1. Create in `src/components/`
2. Export from index.ts or directly import
3. Use in pages/other components

### Use Backend Data

```typescript
import { useWallet } from '@/hooks/useWallet'

export const MyComponent = () => {
  const { wallet, loading, error } = useWallet('user_id')
  
  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>
  
  return <div>Balance: ₹{wallet?.balance}</div>
}
```

## 🧪 Testing

### Backend
```bash
mvn test
mvn verify
```

### Frontend
```bash
cd frontend
npm run type-check
```

## 🔍 Debugging

### Backend Logs
```bash
# Follow logs
tail -f logs/application.log

# Or in console (if running from IDE)
```

### Frontend Console
```bash
# Open DevTools in browser
Ctrl+Shift+I (Windows/Linux) or Cmd+Option+I (Mac)

# Check network tab for API calls
# Check console for errors
```

### Database Issues
```bash
# Check PostgreSQL status
docker-compose ps postgres

# Check logs
docker-compose logs postgres

# Restart
docker-compose restart postgres
```

### Redis Issues
```bash
# Check Redis status
docker-compose ps redis

# Test connection
redis-cli ping
# Should return: PONG
```

## 📊 Monitoring

### Metrics
```bash
curl http://localhost:8080/spendzz/actuator/prometheus | grep spendzz
```

### Health Status
```bash
curl http://localhost:8080/spendzz/actuator/health | jq
```

## 🎨 Design Tokens

### Colors
```css
--accent: #61DA0F;
--dark-0: #000000;
--dark-100: #1a1d2e;
--dark-200: #262d3d;
--text-primary: #FFFFFF;
--text-secondary: #888888;
```

### Spacing
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px

### Border Radius
- Default: 12px
- Pill: 999px

## 🚨 Common Errors

| Error | Cause | Fix |
|-------|-------|-----|
| Connection refused :8080 | Backend not running | `java -jar target/spendzz-backend-1.0.0.jar` |
| ECONNREFUSED 3000 | Frontend not running | `cd frontend && npm run dev` |
| Database error | PostgreSQL not running | `docker-compose up postgres -d` |
| Rate limit 429 | Too many requests | Wait 1 minute |
| CORS error | Backend CORS not configured | Check `application.properties` |
| Wallet not found | Wrong user ID | Create wallet first |

## 💡 Tips & Tricks

```bash
# Format code
cd frontend && npx prettier --write src/

# Check TypeScript errors
cd frontend && npx tsc --noEmit

# Clean Docker resources
docker-compose down -v

# Rebuild backend
mvn clean package -DskipTests -X

# Clear npm cache
npm cache clean --force

# Kill stuck processes
lsof -ti:8080,3000,5432,6379 | xargs kill -9
```

## 📞 Support

**Backend Issues**: Check backend logs and database connections
**Frontend Issues**: Check browser console and DevTools
**API Issues**: Verify endpoint URLs and request format
**Database Issues**: Check PostgreSQL status and logs
**Cache Issues**: Check Redis connection and keys

---

**Built with ❤️ by Spendzz Engineering**

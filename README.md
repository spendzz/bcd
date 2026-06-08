# Spendzz - Production-Grade Fintech Backend

A mission-critical Spring Boot 3.x backend for the Spendzz Indian fintech wallet application, designed for high-throughput transaction processing with distributed locking, Redis caching, and comprehensive exception handling.

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│              REST API Controller Layer               │
│         (WalletController, TransactionController)    │
└──────────────────────┬──────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────┐
│            Service Layer                            │
│  (WalletService, TransactionService)                │
│  - Business Logic                                   │
│  - Transaction Management                          │
│  - Cache Management                                │
└──────────────────────┬──────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────┐
│        Data Access Layer (JPA)                      │
│  (WalletRepository, TransactionRepository)          │
│  - Pessimistic Locking for Wallet Updates          │
│  - Query Methods for Transactions                  │
└──────────────────────┬──────────────────────────────┘
                       │
      ┌────────────────┼────────────────┐
      │                │                │
   ┌──▼──┐          ┌──▼──┐        ┌──▼──┐
   │  DB │          │Redis│        │Kafka│
   └─────┘          └─────┘        └─────┘
```

## Prerequisites

- **Java 17+** (LTS release)
- **Apache Maven 3.8.1+**
- **Spring Tool Suite (STS)** or any IDE with Spring Boot support
- **PostgreSQL 14+** (or compatible database)
- **Redis 7.0+** (for caching and rate limiting)
- **Git**

## Technology Stack

| Component | Version | Purpose |
|-----------|---------|---------|
| Spring Boot | 3.3.0 | Application framework |
| Java | 17+ | Runtime |
| PostgreSQL | 14+ | Relational database |
| Redis | 7.0+ | Caching & rate limiting |
| Lettuce | Latest | Redis client |
| JPA/Hibernate | 6.x | ORM & persistence |
| Jackson | 2.x | JSON serialization |
| Lombok | 1.18+ | Code generation |
| Jakarta Validation | 3.x | Bean validation |

## Project Structure

```
spendzz-backend/
├── pom.xml                                 # Maven configuration
├── src/main/
│   ├── java/com/spendzz/backend/
│   │   ├── SpendzAppApplication.java        # Entry point
│   │   ├── controller/
│   │   │   └── WalletController.java        # REST endpoints
│   │   ├── service/
│   │   │   ├── WalletService.java           # Wallet business logic
│   │   │   ├── TransactionService.java      # Transaction management
│   │   │   └── RedissonLockService.java     # Distributed locking
│   │   ├── repository/
│   │   │   ├── WalletRepository.java        # Wallet JPA repository
│   │   │   └── TransactionRepository.java   # Transaction JPA repository
│   │   ├── model/
│   │   │   ├── Wallet.java                  # Entity
│   │   │   ├── Transaction.java             # Entity
│   │   │   └── TransactionStatus.java       # Enum
│   │   ├── dto/
│   │   │   ├── ApiResponse.java             # Generic response wrapper
│   │   │   ├── TransferRequest.java         # Transfer request DTO
│   │   │   ├── WalletDTO.java               # Wallet DTO
│   │   │   └── TransactionDTO.java          # Transaction DTO
│   │   ├── exception/
│   │   │   ├── GlobalExceptionHandler.java  # Exception handling
│   │   │   ├── ResourceNotFoundException.java
│   │   │   ├── InsufficientFundsException.java
│   │   │   └── InvalidTransferException.java
│   │   ├── config/
│   │   │   ├── RedisConfig.java             # Redis setup
│   │   │   └── CacheConfig.java             # Caching configuration
│   │   └── filter/
│   │       └── RateLimitFilter.java         # Token bucket rate limiting
│   └── resources/
│       └── application.properties           # Configuration
├── SCALING_BLUEPRINT.md                     # Horizontal scaling guide
└── README.md                                # This file
```

## Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd spendzz-backend
```

### 2. Configure PostgreSQL

```sql
-- Connect as postgres user
psql -U postgres

-- Create database
CREATE DATABASE spendzz_db;

-- Create user
CREATE USER postgres_user WITH PASSWORD 'postgres_password';

-- Grant privileges
ALTER ROLE postgres_user WITH CREATEDB;
GRANT ALL PRIVILEGES ON DATABASE spendzz_db TO postgres_user;

-- Connect to database and create schema
\c spendzz_db

-- Create tables
CREATE TABLE wallets (
    id BIGSERIAL PRIMARY KEY,
    user_id VARCHAR(50) UNIQUE NOT NULL,
    balance DECIMAL(19,2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    version BIGINT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_id ON wallets(user_id);
CREATE INDEX idx_updated_at ON wallets(updated_at);

CREATE TABLE transactions (
    id BIGSERIAL PRIMARY KEY,
    sender_wallet_id BIGINT NOT NULL,
    receiver_wallet_id BIGINT NOT NULL,
    amount DECIMAL(19,2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    status VARCHAR(20) NOT NULL,
    description VARCHAR(255),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reference_id VARCHAR(100) UNIQUE
);

CREATE INDEX idx_sender_wallet_id ON transactions(sender_wallet_id);
CREATE INDEX idx_receiver_wallet_id ON transactions(receiver_wallet_id);
CREATE INDEX idx_status ON transactions(status);
CREATE INDEX idx_timestamp ON transactions(timestamp);
```

### 3. Configure Redis
```bash
# Using Docker
docker run --name spendzz-redis -d -p 6379:6379 redis:7-alpine

# Or use existing Redis installation
redis-server --port 6379
```

### 4. Update Application Properties

Edit `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/spendzz_db
spring.datasource.username=postgres
spring.datasource.password=postgres

spring.redis.host=localhost
spring.redis.port=6379

# Optional: Kafka configuration (only needed for Phase 2)
# spring.kafka.bootstrap-servers=localhost:9092
```

### 5. Build the Application

```bash
mvn clean package
```

### 6. Run the Application

**From Maven:**
```bash
mvn spring-boot:run
```

**From JAR:**
```bash
java -jar target/spendzz-backend-1.0.0.jar
```

**From STS IDE:**
- Right-click on project → Run As → Spring Boot App

The application will start on `http://localhost:8080/spendzz`

## API Endpoints

### Create Wallet
```bash
POST /api/v1/wallets
Content-Type: application/json

?userId=user123&currency=INR&initialBalance=10000.00

Response:
{
  "success": true,
  "message": "Wallet created successfully",
  "data": {
    "id": 1,
    "userId": "user123",
    "balance": 10000.00,
    "currency": "INR",
    "version": 0,
    "createdAt": "2026-06-08T10:30:00",
    "updatedAt": "2026-06-08T10:30:00"
  },
  "timestamp": "2026-06-08T10:30:00"
}
```

### Get Wallet Balance
```bash
GET /api/v1/wallets/{userId}

curl http://localhost:8080/spendzz/api/v1/wallets/user123

Response:
{
  "success": true,
  "message": "Wallet retrieved successfully",
  "data": {
    "id": 1,
    "userId": "user123",
    "balance": 9000.00,
    "currency": "INR",
    "version": 1,
    "createdAt": "2026-06-08T10:30:00",
    "updatedAt": "2026-06-08T10:35:00"
  },
  "timestamp": "2026-06-08T10:35:00"
}
```

### Transfer Balance (Core Feature)
```bash
POST /api/v1/wallets/transfer
Content-Type: application/json

{
  "senderUserId": "user123",
  "receiverUserId": "user456",
  "amount": 1000.00,
  "currency": "INR",
  "description": "Payment for Zomato order",
  "referenceId": "ZOM_20260608_001"
}

Response:
{
  "success": true,
  "message": "Transfer completed successfully",
  "data": {
    "id": 1,
    "userId": "user123",
    "balance": 9000.00,
    "currency": "INR",
    "version": 2,
    "createdAt": "2026-06-08T10:30:00",
    "updatedAt": "2026-06-08T10:36:00"
  },
  "timestamp": "2026-06-08T10:36:00"
}
```

## Key Features

### 1. Pessimistic Locking
Prevents race conditions during concurrent wallet transfers by acquiring database locks:

```java
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("SELECT w FROM Wallet w WHERE w.id = :id")
Optional<Wallet> findByIdForUpdate(@Param("id") Long id);
```

### 2. Deadlock Prevention
Implements ID-based resource acquisition order:

```java
if (wallet1.getId() < wallet2.getId()) {
    senderWallet = wallet1;
    receiverWallet = wallet2;
}
```

### 3. Redis Caching
Caches wallet data with automatic invalidation:

```java
@Cacheable(value = "wallets", key = "'user:' + #userId")
public WalletDTO getWalletByUserId(String userId) { ... }
```

### 4. Rate Limiting
Token Bucket algorithm protects `/api/v1/wallets/transfer` endpoint:

```java
private boolean allowRequest(String rateLimitKey) {
    Long currentTokens = (Long) redisTemplate.opsForValue().get(rateLimitKey);
    if (currentTokens == null) {
        redisTemplate.opsForValue().set(rateLimitKey, (long) bucketSize - 1, 
            WINDOW_SIZE_SECONDS, TimeUnit.SECONDS);
        return true;
    }
    if (currentTokens > 0) {
        redisTemplate.opsForValue().decrement(rateLimitKey);
        return true;
    }
    return false;
}
```

### 5. Global Exception Handling
Centralized error responses with structured JSON:

```json
{
  "success": false,
  "message": "Insufficient funds in wallet 1",
  "errorCode": "INSUFFICIENT_FUNDS",
  "data": {
    "walletId": 1,
    "requiredAmount": 5000.00,
    "availableBalance": 2000.00
  },
  "timestamp": "2026-06-08T10:37:00"
}
```

## Configuration Guide

### Enable/Disable Features

**Rate Limiting:**
```properties
app.rate-limit.enabled=true
app.rate-limit.requests-per-minute=100
app.rate-limit.bucket-size=100
```

**Caching:**
```properties
spring.cache.type=redis
spring.cache.redis.time-to-live=600000
```

**Database:**
```properties
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.format_sql=true
```

## Performance Tuning

### Increase Connection Pool Size
```properties
spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.minimum-idle=5
```

### Enable Batch Processing
```properties
spring.jpa.properties.hibernate.jdbc.batch_size=20
spring.jpa.properties.hibernate.order_inserts=true
spring.jpa.properties.hibernate.order_updates=true
```

### Redis Connection Pooling
```properties
spring.redis.jedis.pool.max-active=16
spring.redis.jedis.pool.max-idle=16
spring.redis.jedis.pool.min-idle=2
```

## Testing

### Unit Tests
```bash
mvn test
```

### Integration Tests
```bash
mvn verify
```

### Load Testing Example (using Apache JMeter or cURL)
```bash
# Simulate 100 concurrent transfer requests
for i in {1..100}; do
  curl -X POST http://localhost:8080/spendzz/api/v1/wallets/transfer \
    -H "Content-Type: application/json" \
    -d '{
      "senderUserId": "user'$i'",
      "receiverUserId": "user'$((i+1))'",
      "amount": 100.00,
      "currency": "INR"
    }' &
done
wait
```

## Monitoring

### Health Check
```bash
curl http://localhost:8080/spendzz/actuator/health
```

### Metrics (Prometheus format)
```bash
curl http://localhost:8080/spendzz/actuator/prometheus
```

### Database Connections
```sql
SELECT count(*) FROM pg_stat_activity WHERE datname = 'spendzz_db';
```

### Redis Memory Usage
```bash
redis-cli INFO memory
```

## Troubleshooting

### Port Already in Use
```bash
lsof -i :8080
kill -9 <PID>
```

### Redis Connection Refused
```bash
redis-cli ping
# Should return: PONG
```

### Database Connection Failed
```bash
# Check PostgreSQL is running
psql -U postgres -d spendzz_db -c "SELECT 1"
```

### Rate Limit Returning 429
This is expected behavior. Adjust `app.rate-limit.requests-per-minute` to increase the limit.

## Scaling to Production

Refer to `SCALING_BLUEPRINT.md` for comprehensive guidance on:
- Distributed locking with Redisson
- Event-driven architecture with Kafka
- OAuth2 authentication & mTLS
- Database sharding
- Monitoring & observability

## Security Considerations

1. **Input Validation**: All DTOs use Jakarta Validation annotations
2. **SQL Injection Prevention**: JPA parametrized queries only
3. **Rate Limiting**: Token Bucket prevents DDoS attacks
4. **Optimistic/Pessimistic Locking**: Prevents race conditions
5. **BigDecimal for Amounts**: Prevents floating-point precision loss

## Deployment

### Docker
```dockerfile
FROM openjdk:17-jdk-slim
WORKDIR /app
COPY target/spendzz-backend-1.0.0.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### Kubernetes
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: spendzz-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: spendzz-backend
  template:
    metadata:
      labels:
        app: spendzz-backend
    spec:
      containers:
      - name: spendzz-backend
        image: spendzz-backend:1.0.0
        ports:
        - containerPort: 8080
        env:
        - name: SPRING_DATASOURCE_URL
          value: jdbc:postgresql://postgres-service:5432/spendzz_db
        - name: SPRING_REDIS_HOST
          value: redis-service
```

## Support & Documentation

- **Spring Boot**: https://spring.io/projects/spring-boot
- **JPA/Hibernate**: https://hibernate.org/orm/
- **Redis**: https://redis.io/documentation
- **PostgreSQL**: https://www.postgresql.org/docs/

## License

Proprietary - Spendzz Inc.

## Contributors

- Nishant Srivastava (Senior Java Backend Architect)

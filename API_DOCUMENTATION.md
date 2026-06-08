# Spendzz Backend API Documentation

## Base URL
```
http://localhost:8080/spendzz
```

## Authentication
Current version uses rate limiting by IP address. For production, OAuth2 authentication will be added.

## Response Format

All responses follow a standardized JSON structure:

```json
{
  "success": boolean,
  "message": string,
  "data": object|null,
  "timestamp": string (ISO 8601),
  "errorCode": string (only on error)
}
```

## Endpoints

### 1. Create Wallet

Creates a new wallet for a user.

**Endpoint:**
```
POST /api/v1/wallets
```

**Query Parameters:**
- `userId` (required): Unique identifier for the user (string, 1-50 chars)
- `currency` (required): 3-letter currency code (e.g., "INR")
- `initialBalance` (optional): Initial balance in the wallet (decimal)

**Example Request:**
```bash
curl -X POST "http://localhost:8080/spendzz/api/v1/wallets?userId=user_john_001&currency=INR&initialBalance=10000.00"
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Wallet created successfully",
  "data": {
    "id": 1,
    "userId": "user_john_001",
    "balance": 10000.00,
    "currency": "INR",
    "version": 0,
    "createdAt": "2026-06-08T10:30:00",
    "updatedAt": "2026-06-08T10:30:00"
  },
  "timestamp": "2026-06-08T10:30:00"
}
```

**Error Responses:**

Wallet already exists:
```json
{
  "success": false,
  "message": "Invalid transfer operation: Wallet already exists for userId: user_john_001",
  "errorCode": "INVALID_TRANSFER",
  "timestamp": "2026-06-08T10:31:00"
}
```

---

### 2. Get Wallet Balance

Retrieves wallet information including current balance.

**Endpoint:**
```
GET /api/v1/wallets/{userId}
```

**Path Parameters:**
- `userId` (required): User identifier

**Example Request:**
```bash
curl -X GET "http://localhost:8080/spendzz/api/v1/wallets/user_john_001"
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Wallet retrieved successfully",
  "data": {
    "id": 1,
    "userId": "user_john_001",
    "balance": 9500.00,
    "currency": "INR",
    "version": 2,
    "createdAt": "2026-06-08T10:30:00",
    "updatedAt": "2026-06-08T10:35:00"
  },
  "timestamp": "2026-06-08T10:35:00"
}
```

**Error Responses:**

Wallet not found:
```json
{
  "success": false,
  "message": "Wallet not found with userId: 'user_nonexistent'",
  "errorCode": "RESOURCE_NOT_FOUND",
  "timestamp": "2026-06-08T10:36:00"
}
```

HTTP Status: 404 Not Found

---

### 3. Transfer Balance (Core Feature)

Transfers funds from one wallet to another. This is the most critical endpoint with race condition prevention.

**Endpoint:**
```
POST /api/v1/wallets/transfer
Content-Type: application/json
```

**Request Body:**
```json
{
  "senderUserId": "user_john_001",
  "receiverUserId": "user_alice_002",
  "amount": 1000.00,
  "currency": "INR",
  "description": "Payment for Zomato order",
  "referenceId": "ZOM_20260608_001"
}
```

**Request Schema Validation:**
- `senderUserId` (required, string, 1-50 chars): Cannot be blank
- `receiverUserId` (required, string, 1-50 chars): Cannot be blank
- `amount` (required, decimal): Must be > 0 and <= 99,999,999.99
- `currency` (required, string): Must be 3-letter code (e.g., "INR")
- `description` (optional, string, max 255 chars): Transaction description
- `referenceId` (optional, string, max 100 chars): Idempotency key

**Example Request:**
```bash
curl -X POST "http://localhost:8080/spendzz/api/v1/wallets/transfer" \
  -H "Content-Type: application/json" \
  -d '{
    "senderUserId": "user_john_001",
    "receiverUserId": "user_alice_002",
    "amount": 1000.00,
    "currency": "INR",
    "description": "Zomato delivery payment",
    "referenceId": "ZOM_20260608_001"
  }'
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Transfer completed successfully",
  "data": {
    "id": 1,
    "userId": "user_john_001",
    "balance": 8500.00,
    "currency": "INR",
    "version": 3,
    "createdAt": "2026-06-08T10:30:00",
    "updatedAt": "2026-06-08T10:36:15"
  },
  "timestamp": "2026-06-08T10:36:15"
}
```

**Error Responses:**

**Case 1: Insufficient Funds (400 Bad Request)**
```json
{
  "success": false,
  "message": "Insufficient funds in wallet 1. Required: 5000.00, Available: 2000.00",
  "errorCode": "INSUFFICIENT_FUNDS",
  "data": {
    "walletId": 1,
    "requiredAmount": 5000.00,
    "availableBalance": 2000.00
  },
  "timestamp": "2026-06-08T10:37:00"
}
```

**Case 2: Self-Transfer (400 Bad Request)**
```json
{
  "success": false,
  "message": "Invalid transfer operation: Cannot transfer to the same wallet",
  "errorCode": "INVALID_TRANSFER",
  "timestamp": "2026-06-08T10:37:30"
}
```

**Case 3: Negative Amount (400 Bad Request)**
```json
{
  "success": false,
  "message": "Validation failed",
  "errorCode": "VALIDATION_ERROR",
  "data": {
    "amount": "Amount must be greater than 0"
  },
  "timestamp": "2026-06-08T10:37:45"
}
```

**Case 4: Rate Limit Exceeded (429 Too Many Requests)**
```json
{
  "success": false,
  "message": "Rate limit exceeded",
  "errorCode": "RATE_LIMIT_EXCEEDED",
  "timestamp": "2026-06-08T10:38:00"
}
```

**Case 5: Wallet Not Found (404 Not Found)**
```json
{
  "success": false,
  "message": "Sender Wallet not found with userId: 'user_nonexistent'",
  "errorCode": "RESOURCE_NOT_FOUND",
  "timestamp": "2026-06-08T10:38:15"
}
```

---

## HTTP Status Codes

| Code | Meaning | Use Case |
|------|---------|----------|
| 200 | OK | Successful transfer, wallet retrieval |
| 201 | Created | Wallet created successfully |
| 400 | Bad Request | Validation errors, insufficient funds, self-transfer |
| 404 | Not Found | Wallet not found |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected server error |

---

## Rate Limiting

The `/api/v1/wallets/transfer` endpoint is protected by a Token Bucket rate limiter.

**Configuration:**
- **Requests per minute:** 100 (configurable via `app.rate-limit.requests-per-minute`)
- **Bucket size:** 100 (configurable via `app.rate-limit.bucket-size`)
- **Identification:** By client IP address (supports X-Forwarded-For and X-Real-IP headers)

**Rate Limit Headers (future implementation):**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1623167400
```

**Exceeding Limits:**
When rate limit is exceeded, the API responds with HTTP 429 and includes error details.

---

## Concurrency & Race Condition Prevention

### Pessimistic Locking
The transfer endpoint uses database-level pessimistic locks (`LockModeType.PESSIMISTIC_WRITE`) to prevent race conditions.

### Deadlock Prevention
The system implements ID-based resource acquisition ordering to prevent deadlocks during concurrent bidirectional transfers.

**Example Scenario:**
- Thread A transfers from Wallet 1 → Wallet 2
- Thread B transfers from Wallet 2 → Wallet 1
- The system always acquires the lower ID first, preventing circular lock waits

---

## Caching Strategy

### Cache Behavior:
- **Wallet data** is cached in Redis with a 10-minute TTL
- Cache key: `wallet:user:{userId}`
- Cache is automatically invalidated upon successful transfer
- Get operations benefit from warm cache (sub-millisecond latency)

---

## Request/Response Examples

### Example 1: Successful Transfer
```bash
# Request
POST /api/v1/wallets/transfer
{
  "senderUserId": "user_john_001",
  "receiverUserId": "merchant_zomato",
  "amount": 500.00,
  "currency": "INR",
  "description": "Zomato food order"
}

# Response
200 OK
{
  "success": true,
  "message": "Transfer completed successfully",
  "data": {...},
  "timestamp": "2026-06-08T10:40:00"
}
```

### Example 2: Multiple Wallets (Dashboard)
```bash
# Create wallets for household expense tracking
POST /api/v1/wallets?userId=household_john&currency=INR&initialBalance=50000
POST /api/v1/wallets?userId=household_alice&currency=INR&initialBalance=30000

# Transfer for shared expense
POST /api/v1/wallets/transfer
{
  "senderUserId": "household_john",
  "receiverUserId": "household_alice",
  "amount": 2500.00,
  "currency": "INR",
  "description": "Rent reimbursement"
}
```

---

## Error Handling Best Practices

### Retry Logic:
- **429 (Rate Limit):** Implement exponential backoff (500ms → 1s → 2s)
- **500 (Server Error):** Retry with backoff after 5 seconds
- **400/404:** Do not retry (client error)

### Example Retry Handler (Java):
```java
int maxRetries = 3;
int retryCount = 0;
while (retryCount < maxRetries) {
    try {
        response = transferService.transfer(request);
        break;
    } catch (RateLimitException e) {
        retryCount++;
        Thread.sleep((long) Math.pow(2, retryCount) * 500);
    } catch (ValidationException e) {
        break; // Don't retry validation errors
    }
}
```

---

## Security Considerations

### Input Validation:
- Amount must be positive decimal
- Currency must be 3-letter ISO code
- User IDs bounded to 50 characters
- No SQL injection vectors (uses parameterized queries)

### Sensitive Data:
- Passwords are never logged
- Error messages don't leak internal system details
- Balance updates are atomic (no partial transfers)

### Audit Trail:
- All transactions are persisted with timestamp
- Failed transfers generate audit entries
- Reference IDs enable transaction reconciliation

---

## Monitoring & Debugging

### Check API Health:
```bash
curl http://localhost:8080/spendzz/actuator/health
```

### View Metrics:
```bash
curl http://localhost:8080/spendzz/actuator/metrics
```

### Check Redis Cache:
```bash
redis-cli GET wallet:user:user_john_001
```

### Database Query Logs:
Enable in `application-dev.properties`:
```properties
spring.jpa.show-sql=true
logging.level.org.hibernate.SQL=DEBUG
```

---

## Future Enhancements

1. **OAuth2 Authentication:** Each client will have API credentials
2. **Webhook Events:** Notify subscribers on transfer completion
3. **Recurring Transfers:** Scheduled automatic transfers
4. **Transaction History Pagination:** Full transaction ledger API
5. **Bulk Transfers:** Batch processing for multiple transfers
6. **Multi-currency Support:** Real-time exchange rate conversions

---

## Support & Contact

For API issues or questions:
- Email: backend-support@spendzz.com
- Slack: #spendzz-backend
- Documentation: https://docs.spendzz.com/api

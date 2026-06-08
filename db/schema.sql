-- Spendzz Backend Database Schema
-- PostgreSQL 14+
-- This script creates all necessary tables and indexes for production use

-- Create schema
CREATE SCHEMA IF NOT EXISTS spendzz;

-- Set default schema
SET search_path TO spendzz;

-- Drop existing tables if they exist (for testing/resetting)
-- Uncomment the lines below ONLY if you want to drop existing tables
-- DROP TABLE IF EXISTS transactions CASCADE;
-- DROP TABLE IF EXISTS wallets CASCADE;

-- ============================================================
-- WALLETS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS wallets (
    id BIGSERIAL PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL UNIQUE,
    balance DECIMAL(19,2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT balance_non_negative CHECK (balance >= 0),
    CONSTRAINT valid_currency CHECK (currency ~ '^[A-Z]{3}$')
);

-- Create indexes on wallets table for optimal query performance
CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON wallets(user_id);
CREATE INDEX IF NOT EXISTS idx_wallets_updated_at ON wallets(updated_at);
CREATE INDEX IF NOT EXISTS idx_wallets_currency ON wallets(currency);

-- Create composite index for wallet lookups with currency filter
CREATE INDEX IF NOT EXISTS idx_wallets_user_currency ON wallets(user_id, currency);

-- ============================================================
-- TRANSACTIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS transactions (
    id BIGSERIAL PRIMARY KEY,
    sender_wallet_id BIGINT NOT NULL,
    receiver_wallet_id BIGINT NOT NULL,
    amount DECIMAL(19,2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    description VARCHAR(255),
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reference_id VARCHAR(100) UNIQUE,

    CONSTRAINT amount_positive CHECK (amount > 0),
    CONSTRAINT valid_status CHECK (status IN ('PENDING', 'SUCCESS', 'FAILED', 'CANCELLED')),
    CONSTRAINT valid_currency CHECK (currency ~ '^[A-Z]{3}$'),
    CONSTRAINT different_wallets CHECK (sender_wallet_id != receiver_wallet_id),
    CONSTRAINT fk_sender_wallet FOREIGN KEY (sender_wallet_id) REFERENCES wallets(id) ON DELETE CASCADE,
    CONSTRAINT fk_receiver_wallet FOREIGN KEY (receiver_wallet_id) REFERENCES wallets(id) ON DELETE CASCADE
);

-- Create indexes on transactions table for optimal query performance
CREATE INDEX IF NOT EXISTS idx_transactions_sender_wallet_id ON transactions(sender_wallet_id);
CREATE INDEX IF NOT EXISTS idx_transactions_receiver_wallet_id ON transactions(receiver_wallet_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_timestamp ON transactions(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_reference_id ON transactions(reference_id);

-- Create composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_transactions_status_timestamp ON transactions(status, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_sender_status_timestamp ON transactions(sender_wallet_id, status, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_receiver_status_timestamp ON transactions(receiver_wallet_id, status, timestamp DESC);

-- ============================================================
-- AUDIT LOGGING TABLE (Optional - for compliance)
-- ============================================================
CREATE TABLE IF NOT EXISTS transaction_audit (
    id BIGSERIAL PRIMARY KEY,
    transaction_id BIGINT NOT NULL,
    action VARCHAR(50) NOT NULL,
    old_status VARCHAR(20),
    new_status VARCHAR(20),
    actor VARCHAR(100),
    audit_timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB,

    CONSTRAINT fk_audit_transaction FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE
);

-- Create index for audit lookups
CREATE INDEX IF NOT EXISTS idx_audit_transaction_id ON transaction_audit(transaction_id);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON transaction_audit(audit_timestamp DESC);

-- ============================================================
-- CREATE SEQUENCES (Optional - for custom ID generation)
-- ============================================================
CREATE SEQUENCE IF NOT EXISTS wallet_id_seq START 1000;
CREATE SEQUENCE IF NOT EXISTS transaction_id_seq START 1000;

-- ============================================================
-- ENABLE PARTITIONING FOR LARGE-SCALE DEPLOYMENTS
-- (Uncomment when transactions table grows beyond 100M rows)
-- ============================================================
-- ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY transactions_isolation ON transactions USING (true);

-- ============================================================
-- CREATE VIEWS FOR COMMON QUERIES
-- ============================================================

-- View: User transaction summary
CREATE OR REPLACE VIEW wallet_transaction_summary AS
SELECT
    w.id,
    w.user_id,
    w.balance,
    w.currency,
    COUNT(CASE WHEN t.status = 'SUCCESS' THEN 1 END) as successful_transactions,
    COUNT(CASE WHEN t.status = 'FAILED' THEN 1 END) as failed_transactions,
    SUM(CASE WHEN t.sender_wallet_id = w.id AND t.status = 'SUCCESS' THEN t.amount ELSE 0 END) as total_sent,
    SUM(CASE WHEN t.receiver_wallet_id = w.id AND t.status = 'SUCCESS' THEN t.amount ELSE 0 END) as total_received,
    MAX(t.timestamp) as last_transaction_date,
    w.created_at,
    w.updated_at
FROM
    wallets w
LEFT JOIN
    transactions t ON (w.id = t.sender_wallet_id OR w.id = t.receiver_wallet_id)
GROUP BY
    w.id, w.user_id, w.balance, w.currency, w.created_at, w.updated_at;

-- View: Daily transaction volume
CREATE OR REPLACE VIEW daily_transaction_volume AS
SELECT
    DATE(timestamp) as transaction_date,
    currency,
    status,
    COUNT(*) as transaction_count,
    SUM(amount) as total_amount,
    AVG(amount) as average_amount,
    MIN(amount) as min_amount,
    MAX(amount) as max_amount
FROM
    transactions
GROUP BY
    DATE(timestamp), currency, status
ORDER BY
    transaction_date DESC;

-- ============================================================
-- STORED PROCEDURES (Optional - for complex operations)
-- ============================================================

-- Procedure: Get wallet with audit trail
CREATE OR REPLACE FUNCTION get_wallet_audit_trail(p_wallet_id BIGINT, p_limit INT DEFAULT 50)
RETURNS TABLE (
    transaction_id BIGINT,
    action VARCHAR,
    old_status VARCHAR,
    new_status VARCHAR,
    actor VARCHAR,
    audit_timestamp TIMESTAMP
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        a.transaction_id,
        a.action,
        a.old_status,
        a.new_status,
        a.actor,
        a.audit_timestamp
    FROM
        transaction_audit a
    JOIN
        transactions t ON a.transaction_id = t.id
    WHERE
        t.sender_wallet_id = p_wallet_id OR t.receiver_wallet_id = p_wallet_id
    ORDER BY
        a.audit_timestamp DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- STATISTICS AND VACUUMING
-- ============================================================

-- Analyze tables to update query planner statistics
ANALYZE wallets;
ANALYZE transactions;
ANALYZE transaction_audit;

-- ============================================================
-- GRANT PERMISSIONS (For production security)
-- ============================================================

-- Create application user (if not exists)
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_user WHERE usename = 'spendzz_app') THEN
        CREATE USER spendzz_app WITH PASSWORD 'secure_password_here';
    END IF;
END
$$;

-- Grant schema permissions
GRANT USAGE ON SCHEMA spendzz TO spendzz_app;
GRANT CONNECT ON DATABASE spendzz_db TO spendzz_app;

-- Grant table permissions
GRANT SELECT, INSERT, UPDATE ON spendzz.wallets TO spendzz_app;
GRANT SELECT, INSERT, UPDATE ON spendzz.transactions TO spendzz_app;
GRANT SELECT, INSERT ON spendzz.transaction_audit TO spendzz_app;

-- Grant sequence permissions
GRANT USAGE, SELECT ON spendzz.wallet_id_seq TO spendzz_app;
GRANT USAGE, SELECT ON spendzz.transaction_id_seq TO spendzz_app;

-- Grant view permissions
GRANT SELECT ON spendzz.wallet_transaction_summary TO spendzz_app;
GRANT SELECT ON spendzz.daily_transaction_volume TO spendzz_app;

-- Grant function permissions
GRANT EXECUTE ON FUNCTION spendzz.get_wallet_audit_trail(BIGINT, INT) TO spendzz_app;

-- ============================================================
-- SAMPLE DATA (For testing - remove in production)
-- ============================================================

-- Insert sample wallets
INSERT INTO wallets (user_id, balance, currency, created_at, updated_at)
VALUES
    ('user_john_001', 986336.00, 'INR', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('user_alice_002', 50000.00, 'INR', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('user_bob_003', 25000.50, 'INR', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('merchant_zomato', 0.00, 'INR', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('merchant_paytm', 0.00, 'INR', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (user_id) DO NOTHING;

-- Insert sample transactions
INSERT INTO transactions (sender_wallet_id, receiver_wallet_id, amount, currency, status, description, reference_id)
SELECT
    (SELECT id FROM wallets WHERE user_id = 'user_john_001'),
    (SELECT id FROM wallets WHERE user_id = 'merchant_zomato'),
    500.00,
    'INR',
    'SUCCESS',
    'Zomato food delivery',
    'ZOM_' || TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDDHH24MISS') || '_001'
WHERE
    EXISTS(SELECT 1 FROM wallets WHERE user_id = 'user_john_001')
    AND EXISTS(SELECT 1 FROM wallets WHERE user_id = 'merchant_zomato');

-- ============================================================
-- VERIFICATION QUERIES
-- ============================================================

-- Verify schema is created
-- SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'spendzz';

-- Verify tables are created
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'spendzz';

-- Verify indexes are created
-- SELECT indexname FROM pg_indexes WHERE schemaname = 'spendzz';

-- ============================================================
-- END OF SCHEMA MIGRATION SCRIPT
-- ============================================================

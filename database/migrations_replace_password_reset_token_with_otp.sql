-- Run once after the previous password_reset_tokens token implementation.

ALTER TABLE password_reset_tokens
    ADD COLUMN otp_hash CHAR(64) NULL AFTER user_id,
    ADD COLUMN attempts TINYINT UNSIGNED NOT NULL DEFAULT 0 AFTER expires_at,
    ADD COLUMN resend_available_at DATETIME NULL AFTER attempts,
    ADD COLUMN verified_at DATETIME NULL AFTER resend_available_at,
    ADD COLUMN verification_token_hash CHAR(64) NULL AFTER verified_at,
    ADD COLUMN verification_expires_at DATETIME NULL AFTER verification_token_hash;

-- Existing reset links cannot be converted into OTP records, so invalidate them.
UPDATE password_reset_tokens
SET used_at = COALESCE(used_at, CURRENT_TIMESTAMP);

ALTER TABLE password_reset_tokens
    DROP INDEX uq_password_reset_token_hash,
    DROP INDEX idx_password_reset_lookup,
    DROP COLUMN token_hash,
    MODIFY COLUMN otp_hash CHAR(64) NOT NULL,
    ADD UNIQUE INDEX uq_password_reset_otp_hash (otp_hash),
    ADD INDEX idx_password_reset_lookup (otp_hash, expires_at, used_at);

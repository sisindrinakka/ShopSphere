USE shopsphere;

CREATE TABLE IF NOT EXISTS admin_notifications (
    notification_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    type ENUM(
        'customer_registration',
        'seller_registration',
        'order'
    ) NOT NULL,
    title VARCHAR(150) NOT NULL,
    message VARCHAR(500) NOT NULL,
    reference_type VARCHAR(30) NOT NULL,
    reference_id BIGINT UNSIGNED NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uq_admin_notification_event
        UNIQUE (type, reference_type, reference_id),
    INDEX idx_admin_notifications_unread
        (is_read, created_at)
);

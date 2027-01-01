-- Run once to allow each stock-restock transition to create its own notification.
ALTER TABLE seller_notifications
    ADD COLUMN event_key CHAR(36) NOT NULL DEFAULT '' AFTER reference_id,
    DROP INDEX uq_seller_notification_event,
    ADD UNIQUE INDEX uq_seller_notification_event
        (seller_id, type, reference_type, reference_id, event_key);

USE shopsphere;

ALTER TABLE payments
    MODIFY COLUMN payment_method ENUM(
        'razorpay',
        'stripe',
        'cod',
        'simulated'
    ) NOT NULL;

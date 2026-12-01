# Customer data integrations

The deployed development site keeps customer data collection and external delivery disabled. Review the privacy policy, consent wording, approved contact destinations and retention policy with the brokerage before activation.

## Shared configuration

Use a dedicated Redis database with an authenticated HTTPS REST endpoint and a brokerage-approved storage region. Configure the Turnstile host allowlist and Resend verified sender. Store credentials in Vercel environment variables. Generate unique random secrets for submission hashing, reminder encryption and scheduler authentication. Keep previews and production credentials isolated. Set the exact approved origin in CUSTOMER_DATA_ORIGIN. The APIs enforce same-origin requests, bounded JSON, strict validation, Turnstile and distributed rate limits before reaching downstream services. Set CUSTOMER_DATA_APPROVED only on the approved environment.

## Inquiry email

Set LEAD_COLLECTION_ENABLED and the approved recipient after sign-off. Callback requests require a phone number. Inquiry data is forwarded as plain text. Redis stores keyed hashes and short-lived counters and reservations, and the mail provider receives a stable idempotency key. The email provider and recipient mailbox hold the inquiry. Confirm mailbox access, retention and deletion with the brokerage. Check the delivery flow with a consented test account before opening collection.

## Renewal reminders

Set RENEWAL_REMINDERS_ENABLED, provide a 32-byte hex RENEWAL_ENCRYPTION_KEY and a strong CRON_SECRET, and provision an approved scheduler to call GET /api/renewal-reminders/deliver with a Bearer CRON_SECRET. Use at least hourly scheduling in the approved environment for the one-hour retry lease. Configure scheduler alerts for 5xx responses. The development project has no scheduled job.

A consented signup sends a confirmation link that expires in 24 hours. Its one-time token is carried in a URL fragment and submitted by an explicit button press. Only confirmed subscriptions are queued. The worker claims at most ten due records per invocation, retries failed sends until the delivery window expires, and uses a deterministic email idempotency key. Encrypted reminder records expire the day after delivery is due and are deleted after successful delivery. Queue entries with expired records are removed on the next worker pass. Unconfirmed signup data expires in 24 hours. Keep the encryption key available while outstanding records exist, and document rotation and deletion before launch. Verify confirmation, a scheduled send, a provider outage, retry and expiry with an isolated test mailbox and database before accepting customer signups.

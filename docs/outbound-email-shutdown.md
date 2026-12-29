# Outbound email shutdown

The website no longer sends membership welcome emails. Stripe subscription
webhooks still verify event signatures and update existing membership records,
but they do not initialize an email provider or send messages. This remains true
if an old `RESEND_API_KEY` is present in the deployment environment.

The Resend sender, membership email template, provider SDK, email development
command, and Resend environment configuration have been removed.
The legacy membership success page no longer promises a confirmation email or
looks up a customer's email address from a checkout session.

After deploying this change, revoke the website's Resend API key and remove it
from hosting and CI settings. Old deployments retain their old implementation
until they are retired or their credentials are revoked.

Newsletter signup retirement is a separate change. Reading past newsletters
continues to use EmailOctopus. Provider-managed emails, including Stripe receipts
and billing notifications, must be disabled in the relevant provider settings if
the organization wants those stopped too. This change does not cancel Stripe
subscriptions or alter billing.

Run the offline regression checks with:

```sh
node --test tests/outbound-email.test.mjs
```

The checks use locally signed Stripe test events, a mocked database, and a
restricted module loader with an outbound-network tripwire. They verify that
active events, including repeated deliveries, update membership without email
dependencies or network calls, and that invalid signatures are still rejected.

# Newsletter archive

New newsletter subscriptions are closed. The newsletter page keeps past editions available and contains no signup forms.

`POST /api/email-octopus` returns HTTP 410 for all requests, including malformed bodies and deployments that still have EmailOctopus credentials. It does not read the request body or call EmailOctopus. This explicit response also covers visitors using an older cached signup form.

The existing `GET /api/email-octopus/newsletters` route still retrieves past campaigns. Its EmailOctopus API key and list ID remain necessary until that content is exported to local archive files. Disabling website signup does not remove existing contacts or change provider-managed campaigns, automations, or subscription settings.

Run the regression checks with:

```sh
node --test tests/newsletter-signups.test.mjs
```

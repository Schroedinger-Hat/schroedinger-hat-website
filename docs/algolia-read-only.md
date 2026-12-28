# Read-only Algolia search

The archived website searches the existing index using only public app/index identifiers
and a search-only API key restricted to the website index. It does not update the index.
`POST /api/algolia` returns HTTP 410 without parsing the request or contacting Algolia or Sanity,
including requests with `initialIndex=true`. Remove the retired Sanity indexing webhook.

## Findings validated before mitigation

- The previous client environment schema explicitly included an Algolia admin key.
  The local public value matched the server admin-key value and appeared in 24 existing
  browser JavaScript bundles. Credential validity, permissions, and production exposure
  were not tested. No real credentials were printed, committed, or used for requests.
- Executing the previous route with isolated provider mocks confirmed anonymous create,
  update, delete, and full-indexing requests returned HTTP 200 and invoked provider writes.
  Validation made no external requests and changed no production data.

## Required credential cleanup

Removing the code prevents new bundles from referencing the admin key, but does not revoke
credentials or remove already published bundles. The account owner must:

1. Revoke/rotate every admin or write credential previously supplied to this website;
   treat a credential included in deployed browser bundles as exposed. Check provider activity
   and review other keys/indices accessible to that credential.
2. Remove obsolete public and server admin/write credentials from deployment environments
   and GitHub Actions secrets. Remove obsolete server-only Algolia app/search/index variables.
3. Redeploy this mitigation and retire old production/preview deployments that retain
   writable webhook code or exposed browser bundles.
4. Verify the retained public search key has search-only permissions, is limited to the intended
   public index, and has suitable provider usage limits. Search-only keys are intentionally public.

These provider operations are separate from this code change. The website can still incur
Algolia search usage until hosted search is replaced or disabled.

Run the regression checks with `node --test tests/algolia-read-only.test.mjs`.

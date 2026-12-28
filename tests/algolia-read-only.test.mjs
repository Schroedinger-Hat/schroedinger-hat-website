import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { runInNewContext } from "node:vm"
import ts from "typescript"

const root = fileURLToPath(new URL("../", import.meta.url))

test("retired indexing requests cannot initialize providers or make network requests", async () => {
  const source = readFileSync(new URL("../src/app/api/algolia/route.ts", import.meta.url), "utf8")
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const exports = {}
  const unexpectedOperation = () => assert.fail("Disabled indexing must not access a provider")
  runInNewContext(code, {
    exports,
    require: unexpectedOperation,
    fetch: unexpectedOperation,
    process: {
      env: {
        ALGOLIA_APP_ID: "dummy-app",
        ALGOLIA_ADMIN_API_KEY: "stale-write-credential",
        ALGOLIA_INDEX_NAME: "dummy-index",
      },
    },
    Response,
  })

  for (const operation of ["create", "update", "delete", "initialIndex", "malformed"]) {
    const request = new Request(
      `https://example.invalid/api/algolia${operation === "initialIndex" ? "?initialIndex=true" : ""}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body:
          operation === "malformed"
            ? "invalid JSON"
            : JSON.stringify({
                operation,
                _id: "archive-test",
                value: { _id: "archive-test", _type: "blogPost", slug: { current: "test" } },
              }),
      },
    )
    const response = await exports.POST(request)
    assert.equal(response.status, 410, operation)
    assert.deepEqual(await response.json(), { error: "Search indexing is disabled." })
  }
})

test("client environment ignores stale public admin credentials while preserving search", () => {
  const result = execFileSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `const { env } = await import('./src/env.js');
       console.log(JSON.stringify({
         publicAdmin: env.NEXT_PUBLIC_ALGOLIA_ADMIN_API_KEY ?? null,
         serverAdmin: env.ALGOLIA_ADMIN_API_KEY ?? null,
         search: env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY,
         app: env.NEXT_PUBLIC_ALGOLIA_APP_ID,
         index: env.NEXT_PUBLIC_ALGOLIA_INDEX_NAME,
       }));`,
    ],
    {
      cwd: root,
      env: {
        NODE_ENV: "test",
        DATABASE_URL: "postgresql://test:test@localhost:5432/test",
        CRON_SECRET: "dummy-cron",
        NEXT_PUBLIC_SANITY_PROJECT_ID: "dummy",
        NEXT_PUBLIC_SANITY_DATASET: "dummy",
        NEXT_PUBLIC_ALGOLIA_ADMIN_API_KEY: "dummy-public-admin-canary",
        ALGOLIA_ADMIN_API_KEY: "dummy-server-admin-canary",
        NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY: "dummy-search",
        NEXT_PUBLIC_ALGOLIA_APP_ID: "dummy-app",
        NEXT_PUBLIC_ALGOLIA_INDEX_NAME: "dummy-index",
      },
      encoding: "utf8",
    },
  )
  assert.deepEqual(JSON.parse(result), {
    publicAdmin: null,
    serverAdmin: null,
    search: "dummy-search",
    app: "dummy-app",
    index: "dummy-index",
  })
})

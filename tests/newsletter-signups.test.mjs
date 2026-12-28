import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import test from "node:test"
import vm from "node:vm"
import ts from "typescript"

const require = createRequire(import.meta.url)
const routeSource = readFileSync(new URL("../src/app/api/email-octopus/route.ts", import.meta.url), "utf8")
const routeCode = ts.transpileModule(routeSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText

for (const configured of [false, true]) {
  for (const body of [JSON.stringify({ email: "archive@example.invalid" }), "not JSON", ""]) {
    test(`newsletter signup returns 410 with ${configured ? "configured" : "missing"} credentials and ${body ? "nonempty" : "empty"} body: ${body}`, async () => {
      let providerCalls = 0
      const exports = {}
      vm.runInNewContext(routeCode, {
        exports,
        require(name) {
          assert.equal(name, "next/server", "the retired endpoint must not load provider clients")
          return require(name)
        },
        process: {
          env: configured
            ? { EMAIL_OCTOPUS_API_KEY: "test-only-key", EMAIL_OCTOPUS_LIST_ID: "test-only-list" }
            : {},
        },
        fetch() {
          providerCalls += 1
          throw new Error("Newsletter signup must never contact an external service")
        },
        console,
      })
      const request = new Request("https://archive.invalid/api/email-octopus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      })

      const response = await exports.POST(request)

      assert.equal(response.status, 410)
      assert.deepEqual(await response.json(), { error: "Newsletter subscriptions are closed." })
      assert.equal(request.bodyUsed, false, "the retired endpoint must not read personal data")
      assert.equal(providerCalls, 0)
    })
  }
}

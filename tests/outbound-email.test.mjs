import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import vm from "node:vm"
import Stripe from "stripe"
import ts from "typescript"

const stripe = new Stripe("local-regression-only")
const secret = "local-webhook-signing-secret"
const source = readFileSync(new URL("../src/app/api/webhooks/stripe/route.ts", import.meta.url), "utf8")
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText

function loadWebhook(signature) {
  const updates = []
  let networkCalls = 0
  const mocks = {
    "@/lib/stripe": { getStripe: () => stripe, isStripeAvailable: () => true },
    "next/headers": { headers: async () => new Headers({ "stripe-signature": signature }) },
    "@/server/db": {
      db: {
        member: {
          update: async (args) => {
            updates.push(args)
            return { email: "member@example.invalid", name: "Member" }
          },
        },
      },
    },
    "@/env": { env: { STRIPE_WEBHOOK_SECRET: secret, RESEND_API_KEY: "disabled-provider-key" } },
  }
  const module = { exports: {} }
  vm.runInNewContext(compiled, {
    module,
    exports: module.exports,
    require(id) {
      assert.ok(Object.hasOwn(mocks, id), `Unexpected dependency: ${id}`)
      return mocks[id]
    },
    Request,
    Response,
    Headers,
    console: { log() {}, error() {} },
    process: { env: { RESEND_API_KEY: "disabled-provider-key" } },
    fetch() {
      networkCalls++
      throw new Error("Outbound network requests are forbidden")
    },
  })
  return { POST: module.exports.POST, updates, networkCalls: () => networkCalls }
}

function request(body) {
  return new Request("https://example.invalid/api/webhooks/stripe", { method: "POST", body })
}

test("active subscription events update membership without sending email, including repeated events", async () => {
  const body = JSON.stringify({
    id: "evt_local",
    type: "customer.subscription.updated",
    data: { object: { customer: "cus_local", status: "active" } },
  })
  const signature = stripe.webhooks.generateTestHeaderString({ payload: body, secret })
  const webhook = loadWebhook(signature)

  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await webhook.POST(request(body))
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { received: true })
  }

  assert.equal(webhook.updates.length, 2)
  for (const update of webhook.updates) {
    // Values cross the VM boundary, so compare their serialized representation.
    assert.deepEqual(JSON.parse(JSON.stringify(update)), {
      where: { stripeCustomerId: "cus_local" },
      data: { status: "COMPLETED" },
    })
  }
  assert.equal(webhook.networkCalls(), 0)
})

test("invalid webhook signatures still reject the event before updating membership", async () => {
  const webhook = loadWebhook("invalid-signature")
  const response = await webhook.POST(request("{}"))

  assert.equal(response.status, 400)
  assert.equal(webhook.updates.length, 0)
  assert.equal(webhook.networkCalls(), 0)
})

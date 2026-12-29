import { NextResponse } from "next/server"

export type EmailOctopusErrorResponse = {
  error: {
    code?: number
    message?: string
  }
}

// Keep an explicit response for old clients without accepting or forwarding personal data.
export function POST() {
  return NextResponse.json({ error: "Newsletter subscriptions are closed." }, { status: 410 })
}

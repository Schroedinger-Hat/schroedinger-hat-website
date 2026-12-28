// Keep the retired webhook URL inert even while old integrations or credentials exist.
export function POST() {
  return Response.json({ error: "Search indexing is disabled." }, { status: 410 })
}

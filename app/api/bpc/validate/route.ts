import { createHash, timingSafeEqual } from "node:crypto"

export async function POST(request: Request) {
  const expectedCode = process.env.BLUEPAY_BPC_CODE
  if (!expectedCode) {
    return Response.json({ valid: false }, { status: 503 })
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return Response.json({ valid: false }, { status: 400 })
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("code" in payload) ||
    typeof payload.code !== "string" ||
    payload.code.length > 128
  ) {
    return Response.json({ valid: false }, { status: 400 })
  }

  const submittedCode = payload.code.trim().toUpperCase()
  const configuredCode = expectedCode.trim().toUpperCase()
  const submittedDigest = createHash("sha256").update(submittedCode).digest()
  const configuredDigest = createHash("sha256").update(configuredCode).digest()

  return Response.json({ valid: timingSafeEqual(submittedDigest, configuredDigest) })
}

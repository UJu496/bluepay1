export const BLUEPAY_BPC_PURCHASE_AMOUNT = 10850

export async function isValidBpcCode(value: string): Promise<boolean> {
  const response = await fetch("/api/bpc/validate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: value }),
  })

  if (!response.ok) {
    throw new Error("BPC code validation is unavailable")
  }

  const result: { valid?: unknown } = await response.json()
  return result.valid === true
}

import type { Metadata } from "next"
import { AirtimeSuccess } from "@/components/purchase-success/airtime-success"

export const metadata: Metadata = {
  title: "Airtime Purchase Receipt | BLUEPAY MOBILE",
  description: "Review the saved status and receipt for your BLUEPAY MOBILE airtime purchase.",
}

export default async function AirtimeSuccessPage({ searchParams }: { searchParams: Promise<{ transactionId?: string }> }) {
  const { transactionId } = await searchParams
  return <AirtimeSuccess transactionId={transactionId || ""} />
}

import type { Metadata } from "next"
import { AirtimeTransactionSuccess } from "@/components/purchase-success/airtime-success"

export const metadata: Metadata = {
  title: "Airtime Transaction Details | BLUEPAY MOBILE",
  description: "View the recorded details and status of your BLUEPAY MOBILE airtime purchase.",
}

export default async function AirtimeSuccessPage({ searchParams }: { searchParams: Promise<{ transactionId?: string }> }) {
  const { transactionId } = await searchParams
  return <AirtimeTransactionSuccess transactionId={transactionId || ""} />
}

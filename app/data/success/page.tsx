import type { Metadata } from "next"
import { DataTransactionSuccess } from "@/components/purchase-success/data-success"

export const metadata: Metadata = {
  title: "Data Transaction Details | BLUEPAY MOBILE",
  description: "View the recorded details and status of your BLUEPAY MOBILE data purchase.",
}

export default async function DataSuccessPage({ searchParams }: { searchParams: Promise<{ transactionId?: string }> }) {
  const { transactionId } = await searchParams
  return <DataTransactionSuccess transactionId={transactionId || ""} />
}

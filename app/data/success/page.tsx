import type { Metadata } from "next"
import { DataSuccess } from "@/components/purchase-success/data-success"

export const metadata: Metadata = {
  title: "Data Purchase Receipt | BLUEPAY MOBILE",
  description: "Review the saved status and receipt for your BLUEPAY MOBILE data purchase.",
}

export default async function DataSuccessPage({ searchParams }: { searchParams: Promise<{ transactionId?: string }> }) {
  const { transactionId } = await searchParams
  return <DataSuccess transactionId={transactionId || ""} />
}

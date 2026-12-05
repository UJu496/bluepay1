"use client"

import { PurchaseSuccessView } from "@/components/purchase-success/purchase-success-view"

export function DataSuccess({ transactionId }: { transactionId: string }) {
  return <PurchaseSuccessView transactionId={transactionId} kind="data" />
}

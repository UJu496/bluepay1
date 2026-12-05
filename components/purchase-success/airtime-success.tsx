"use client"

import { PurchaseSuccessView } from "@/components/purchase-success/purchase-success-view"

export function AirtimeSuccess({ transactionId }: { transactionId: string }) {
  return <PurchaseSuccessView transactionId={transactionId} kind="airtime" />
}

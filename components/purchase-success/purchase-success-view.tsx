"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Check, CircleAlert, Clock3, Headset, Share2, X } from "lucide-react"
import { getTransactionById, getTransactionStatusPresentation, getTransactionTypeLabel, type Transaction } from "@/lib/transactions"
import { supportedNetworks } from "@/lib/networks"

type PurchaseKind = "airtime" | "data"
type DetailRow = { label: string; value?: string }

export function PurchaseSuccessView({ transactionId, kind }: { transactionId: string; kind: PurchaseKind }) {
  const router = useRouter()
  const [transaction, setTransaction] = useState<Transaction | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [feedback, setFeedback] = useState("")

  useEffect(() => {
    const refresh = () => {
      const saved = transactionId ? getTransactionById(transactionId) : undefined
      const type = saved ? getTransactionTypeLabel(saved).toLowerCase() : ""
      setTransaction(saved && type.includes(kind) ? saved : null)
      setLoaded(true)
    }
    refresh()
    window.addEventListener("storage", refresh)
    window.addEventListener("bluepay:transactions-updated", refresh)
    return () => {
      window.removeEventListener("storage", refresh)
      window.removeEventListener("bluepay:transactions-updated", refresh)
    }
  }, [kind, transactionId])

  if (!loaded) return <main className="flex min-h-dvh items-center justify-center bg-background text-muted-foreground" role="status">Loading transaction…</main>

  if (!transaction) {
    return (
      <main className="min-h-dvh bg-background text-foreground">
        <TransactionHeader onBack={() => router.back()} />
        <section className="mx-auto max-w-lg px-5 py-10 text-center">
          <h2 className="text-lg font-semibold">Transaction not found</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">No saved {kind} transaction matches this receipt.</p>
          <button type="button" onClick={() => router.push("/transactions")} className="mt-5 rounded-xl bg-bluepay px-5 py-3 text-sm font-semibold text-white">View transactions</button>
        </section>
      </main>
    )
  }

  const status = getTransactionStatusPresentation(transaction.status)
  const network = supportedNetworks.find((item) => [item.name, item.id].some((value) => value.toLowerCase().replace(/[^a-z0-9]/g, "") === (transaction.network || "").toLowerCase().replace(/[^a-z0-9]/g, "")))
  const dateValue = transaction.timestamp || transaction.createdAt || transaction.date
  const dateLabel = dateValue && Number.isFinite(new Date(dateValue).getTime())
    ? new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(dateValue))
    : "Not recorded"
  const amount = transaction.amount
  const paid = parseMoney(transaction.totalAmountDebited) ?? amount
  const voucher = parseMoney(transaction.voucherUsed)
  const shareText = buildShareText(transaction, kind, status.label, paid, voucher)
  const isSuccessful = status.key === "successful"
  const StatusIcon = isSuccessful ? Check : status.key === "pending" ? Clock3 : status.key === "failed" || status.key === "reversed" ? X : CircleAlert
  const statusColor = isSuccessful ? "text-success" : status.key === "failed" || status.key === "reversed" ? "text-destructive" : "text-muted-foreground"

  const shareReceipt = async () => {
    try {
      if (navigator.share) await navigator.share({ title: `BLUEPAY MOBILE ${kind} transaction`, text: shareText })
      else {
        await navigator.clipboard.writeText(shareText)
        setFeedback("Receipt details copied and ready to share.")
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return
      setFeedback("Sharing is not available on this device.")
    }
  }

  const transactionRows: DetailRow[] = [
    { label: "Recipient Mobile", value: transaction.phoneNumber || "Not recorded" },
    { label: "Transaction Type", value: kind === "airtime" ? "Airtime" : "Data" },
    ...(kind === "data" ? [{ label: "Data Plan", value: transaction.plan || "Not recorded" }] : []),
    { label: "Payment Method", value: transaction.paymentMethod || "Not recorded" },
    { label: "Transaction Number", value: transaction.id },
    { label: "Transaction Date and Time", value: dateLabel },
  ]

  return (
    <main className="flex min-h-dvh flex-col bg-background text-foreground">
      <TransactionHeader onBack={() => router.back()} />
      <section className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-4 px-4 pb-5 pt-8 sm:px-6">
        <article className="rounded-[1.5rem] bg-card px-5 pb-5 pt-0 shadow-sm sm:px-7">
          <div className="-mt-1 flex flex-col items-center text-center">
            <div className="-mt-2 grid size-[4.5rem] place-items-center overflow-hidden rounded-full bg-white p-2.5">
              {network ? <img src={network.logoSrc} alt={`${network.name} logo`} className="size-full object-contain" /> : <span className="text-xs font-bold text-muted-foreground">—</span>}
            </div>
            <p className="mt-4 text-lg font-semibold">{transaction.network || "Network not recorded"}</p>
            {kind === "data" && <p className="mt-1 text-sm text-muted-foreground">{transaction.plan || "Data plan not recorded"}{transaction.validity ? ` · ${transaction.validity}` : ""}</p>}
            <p className="mt-5 text-4xl font-bold tracking-tight tabular-nums">{formatNaira(amount)}</p>
            <div className={`mt-3 inline-flex items-center gap-2 text-base font-medium ${statusColor}`} role="status" aria-live="polite">
              <span className={`grid size-7 place-items-center rounded-full ${isSuccessful ? "bg-success text-white" : "bg-muted"}`}><StatusIcon size={16} strokeWidth={2.6} /></span>
              {status.label}
            </div>
          </div>

          {kind === "data" && <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4">
            <SummaryRow label="Data Bundle Purchased" value={transaction.plan || "Not recorded"} />
            <SummaryRow label="Bundle Validity" value={transaction.validity || "Not recorded"} />
          </div>}
          <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4">
            <SummaryRow label="Amount" value={formatNaira(amount)} />
            {voucher !== null && voucher > 0 && <SummaryRow label="Voucher Used" value={`−${formatNaira(voucher)}`} />}
            <SummaryRow label="Amount Paid" value={formatNaira(paid)} strong />
          </div>
        </article>

        <article className="rounded-[1.5rem] bg-card px-5 py-5 shadow-sm sm:px-7 sm:py-6">
          <h2 className="mb-4 text-lg font-semibold">Transaction Details</h2>
          <dl className="flex flex-col gap-4">
            {transactionRows.map((row) => <div key={row.label} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] items-start gap-3">
              <dt className="text-sm leading-5 text-muted-foreground">{row.label}</dt>
              <dd className={`min-w-0 break-words text-right text-sm leading-5 text-foreground ${row.label === "Transaction Number" ? "font-mono text-xs" : "font-medium"}`}>{row.value}</dd>
            </div>)}
          </dl>
        </article>
        {feedback && <p role="status" aria-live="polite" className="text-center text-sm text-muted-foreground">{feedback}</p>}
        <div className="mt-auto pt-2">
          <button type="button" onClick={() => void shareReceipt()} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-success px-5 py-4 text-base font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success focus-visible:ring-offset-2">
            <Share2 size={19} aria-hidden="true" /> Share Receipt
          </button>
        </div>
      </section>
    </main>
  )
}

function TransactionHeader({ onBack }: { onBack: () => void }) {
  const router = useRouter()
  return <header className="bg-card px-4 py-4 shadow-sm sm:py-5">
    <div className="mx-auto flex max-w-lg items-center gap-4">
      <button type="button" onClick={onBack} aria-label="Go back" className="grid size-9 shrink-0 place-items-center rounded-full text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bluepay"><ArrowLeft size={21} /></button>
      <h1 className="min-w-0 flex-1 text-lg font-medium">Transaction Details</h1>
      <button type="button" onClick={() => router.push("/support")} aria-label="Contact customer support" className="grid size-9 shrink-0 place-items-center rounded-full text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bluepay"><Headset size={21} /></button>
    </div>
  </header>
}

function SummaryRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return <div className="flex items-start justify-between gap-4 text-sm"><span className="text-muted-foreground">{label}</span><span className={`text-right tabular-nums ${strong ? "font-semibold text-foreground" : "font-medium text-foreground"}`}>{value}</span></div>
}

function parseMoney(value: unknown): number | null {
  if (typeof value !== "number" && typeof value !== "string") return null
  const normalized = typeof value === "string" ? value.replace(/[^\d.-]/g, "") : value
  if (normalized === "") return null
  const number = Number(normalized)
  return Number.isFinite(number) ? number : null
}

function formatNaira(value: number) {
  return `NGN ${new Intl.NumberFormat("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}`
}

function buildShareText(transaction: Transaction, kind: PurchaseKind, status: string, amountPaid: number, voucher: number | null) {
  const lines = [
    "BLUEPAY MOBILE",
    `${kind === "airtime" ? "Airtime" : "Data"} Transaction Details`,
    `Status: ${status}`,
    `Network: ${transaction.network || "Not recorded"}`,
    ...(kind === "data" ? [`Data plan: ${transaction.plan || "Not recorded"}`, `Validity: ${transaction.validity || "Not recorded"}`] : []),
    `Amount: ${formatNaira(transaction.amount)}`,
    ...(voucher !== null && voucher > 0 ? [`Voucher used: ${formatNaira(voucher)}`] : []),
    `Amount paid: ${formatNaira(amountPaid)}`,
    `Recipient mobile: ${transaction.phoneNumber || "Not recorded"}`,
    `Payment method: ${transaction.paymentMethod || "Not recorded"}`,
    `Transaction number: ${transaction.id}`,
    `Date: ${transaction.timestamp || transaction.createdAt || transaction.date || "Not recorded"}`,
  ]
  return lines.join("\n")
}

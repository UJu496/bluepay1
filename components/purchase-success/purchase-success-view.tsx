"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  CircleAlert,
  CircleHelp,
  Clock3,
  Copy,
  Download,
  Phone,
  ReceiptText,
  Share2,
  Wifi,
  XCircle,
} from "lucide-react"
import {
  getTransactionById,
  getTransactionStatusPresentation,
  getTransactionTypeLabel,
  type Transaction,
} from "@/lib/transactions"
import { supportedNetworks } from "@/lib/networks"

type PurchaseKind = "airtime" | "data"
type ReceiptRow = { label: string; value: string }

export function PurchaseSuccessView({ transactionId, kind }: { transactionId: string; kind: PurchaseKind }) {
  const router = useRouter()
  const [transaction, setTransaction] = useState<Transaction | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [feedback, setFeedback] = useState("")

  useEffect(() => {
    const refreshTransaction = () => {
      const saved = transactionId ? getTransactionById(transactionId) : undefined
      const label = saved ? getTransactionTypeLabel(saved).toLowerCase() : ""
      setTransaction(saved && label.includes(kind) ? saved : null)
      setLoaded(true)
    }

    refreshTransaction()
    window.addEventListener("storage", refreshTransaction)
    window.addEventListener("bluepay:transactions-updated", refreshTransaction)
    return () => {
      window.removeEventListener("storage", refreshTransaction)
      window.removeEventListener("bluepay:transactions-updated", refreshTransaction)
    }
  }, [kind, transactionId])

  const status = useMemo(
    () => getTransactionStatusPresentation(transaction?.status),
    [transaction?.status],
  )

  if (!loaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-5 text-foreground">
        <p role="status" className="text-sm text-muted-foreground">Loading saved transaction…</p>
      </main>
    )
  }

  if (!transaction) {
    return (
      <main className="min-h-screen bg-background px-4 pb-8 text-foreground">
        <header className="bg-bluepay px-4 pb-5 pt-8 text-primary-foreground">
          <div className="mx-auto flex max-w-lg items-center gap-3">
            <button type="button" onClick={() => router.push("/dashboard")} aria-label="Back to dashboard" className="grid size-9 place-items-center rounded-full transition hover:bg-card/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
              <ArrowLeft size={19} />
            </button>
            <div><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-foreground/75">BLUEPAY MOBILE</p><h1 className="text-base font-bold">Purchase receipt</h1></div>
          </div>
        </header>
        <section className="mx-auto max-w-lg pt-6">
          <div className="rounded-3xl border border-border bg-card p-6 text-center shadow-sm">
            <CircleHelp className="mx-auto text-muted-foreground" size={30} />
            <h2 className="mt-3 text-base font-bold">Transaction not found</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">This receipt needs a saved {kind} transaction ID. No transaction details are available to display.</p>
            <button type="button" onClick={() => router.push("/transactions")} className="mt-5 rounded-xl bg-bluepay px-4 py-2.5 text-sm font-semibold text-primary-foreground">View transactions</button>
          </div>
        </section>
      </main>
    )
  }

  const statusIcon = status.key === "successful"
    ? <BadgeCheck size={28} />
    : status.key === "pending"
      ? <Clock3 size={27} />
      : status.key === "failed" || status.key === "reversed"
        ? <XCircle size={27} className="text-destructive" />
        : <CircleAlert size={27} />
  const isSuccessful = status.key === "successful"
  const isProblem = status.key === "failed" || status.key === "reversed"
  const statusStyle = isSuccessful
    ? "bg-success/10 text-success"
    : isProblem
      ? "bg-destructive/10 text-destructive"
      : status.key === "unrecorded"
        ? "bg-muted text-muted-foreground"
        : "bg-bluepay-soft text-bluepay"
  const purchaseName = kind === "airtime" ? "Airtime" : "Data"
  const title = isSuccessful
    ? `${purchaseName} Purchase Successful`
    : status.key === "unrecorded"
      ? `${purchaseName} Purchase — Status Not Recorded`
      : `${purchaseName} Purchase ${status.label}`
  const network = findNetwork(transaction.network)
  const rows = buildReceiptRows(transaction, kind, status.label)
  const amount = formatNaira(transaction.amount)
  const shareText = buildShareText(transaction, kind, rows)

  const copyValue = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setFeedback(`${label} copied.`)
    } catch {
      setFeedback("Clipboard access is unavailable in this browser.")
    }
  }

  const shareReceipt = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: `BLUEPAY MOBILE ${purchaseName} receipt`, text: shareText })
      } else {
        await navigator.clipboard.writeText(shareText)
        setFeedback("Receipt details copied and ready to share.")
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return
      setFeedback("Sharing is unavailable. You can download the receipt image instead.")
    }
  }

  const downloadReceipt = async () => {
    try {
      const blob = await createReceiptImage(transaction, kind, rows, amount, status.label)
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement("a")
      anchor.href = url
      anchor.download = `bluepay-${kind}-receipt-${safeFileName(transaction.id)}.png`
      anchor.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setFeedback("Receipt image downloaded.")
    } catch {
      setFeedback("The receipt image could not be created in this browser.")
    }
  }

  return (
    <main className="min-h-screen bg-background pb-6 text-foreground">
      <header className="bg-bluepay px-4 pb-4 pt-7 text-primary-foreground shadow-sm">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <button type="button" onClick={() => router.push("/dashboard")} aria-label="Back to dashboard" className="grid size-9 place-items-center rounded-full transition hover:bg-card/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <ArrowLeft size={19} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-foreground/75">BLUEPAY MOBILE</p>
            <h1 className="truncate text-base font-bold">{kind === "airtime" ? "Airtime receipt" : "Data receipt"}</h1>
          </div>
          <ReceiptText aria-hidden="true" size={19} className="text-primary-foreground/80" />
        </div>
      </header>

      <section className="mx-auto flex max-w-lg flex-col gap-4 px-4 pt-5">
        <div className="rounded-3xl border border-border bg-card px-5 pb-5 pt-6 text-center shadow-[0_12px_36px_rgba(15,23,42,0.06)]">
          <div className={`mx-auto grid size-16 place-items-center rounded-full ${isSuccessful ? "animate-purchase-success bg-success/10 text-success" : isProblem ? "bg-destructive/10 text-destructive" : status.key === "unrecorded" ? "bg-muted text-muted-foreground" : "bg-bluepay-soft text-bluepay"}`} aria-hidden="true">
            {isSuccessful ? <BadgeCheck size={31} strokeWidth={2.2} /> : statusIcon}
          </div>
          <h2 className="mt-4 text-balance text-xl font-bold tracking-tight text-foreground">{title}</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {status.key === "pending"
              ? "Confirmation has not been recorded yet. Check Recent Activities for updates."
              : status.key === "unrecorded"
                ? "This saved transaction does not include a confirmed result."
                : isSuccessful
                  ? `Your ${kind === "airtime" ? "airtime" : "data bundle"} purchase has been recorded successfully.`
                  : `The saved transaction record is marked ${status.label.toLowerCase()}.`}
          </p>
          <div className="mt-5 text-3xl font-bold tracking-tight text-foreground">{amount}</div>
          <div className={`mx-auto mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle}`} role="status" aria-live="polite">
            {isSuccessful ? <Check size={14} /> : status.key === "pending" ? <Clock3 size={14} /> : null}
            {status.label}
          </div>
          {isSuccessful && typeof transaction.balanceAfter === "number" ? (
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-success/10 px-4 py-3 text-left">
              <span className="text-xs font-medium text-muted-foreground">Available balance</span>
              <span className="text-sm font-bold text-foreground">{formatNaira(transaction.balanceAfter)}</span>
            </div>
          ) : null}
        </div>

        <div className="rounded-3xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            {network ? (
              <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl border border-border bg-bluepay-soft p-2">
                <img src={network.logoSrc} alt={`${network.name} network logo`} width={36} height={36} className="size-full object-contain" />
              </span>
            ) : (
              <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-bluepay-soft text-bluepay">
                {kind === "airtime" ? <Phone size={22} /> : <Wifi size={22} />}
              </span>
            )}
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">{kind === "airtime" ? "Airtime top-up" : "Data bundle"}</p>
              <p className="mt-0.5 truncate text-base font-bold">{transaction.network || "Network not recorded"}</p>
              <p className="mt-0.5 truncate text-sm text-muted-foreground">{transaction.phoneNumber || "Phone number not recorded"}</p>
            </div>
          </div>

          {kind === "data" && (transaction.plan || transaction.validity) ? (
            <div className="my-3 flex items-center justify-between gap-3 rounded-2xl bg-bluepay-soft px-3.5 py-3">
              <div className="flex min-w-0 items-center gap-2.5 text-bluepay">
                <Wifi size={19} />
                <div className="min-w-0"><p className="truncate text-sm font-bold">{transaction.plan || "Bundle not recorded"}</p><p className="text-xs text-bluepay/75">{transaction.validity ? `Valid for ${transaction.validity}` : "Validity not recorded"}</p></div>
              </div>
              <span className="shrink-0 text-sm font-bold text-bluepay">{amount}</span>
            </div>
          ) : null}

          <div className="flex flex-col">
            {rows.map((row, index) => (
              <div key={row.label} className={`flex items-start justify-between gap-4 py-3 ${index < rows.length - 1 ? "border-b border-border" : ""}`}>
                <span className="shrink-0 text-xs text-muted-foreground">{row.label}</span>
                <span className={`min-w-0 break-all text-right text-xs font-semibold text-foreground ${row.label === "Transaction ID" ? "font-mono" : ""}`}>{row.value}</span>
              </div>
            ))}
          </div>

          <button type="button" onClick={() => copyValue(transaction.reference || transaction.id, transaction.reference ? "Transaction reference" : "Transaction ID")} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-bluepay/20 bg-bluepay-soft px-3 py-2.5 text-xs font-semibold text-bluepay transition hover:bg-bluepay/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bluepay/30">
            <Copy size={15} />
            Copy {transaction.reference ? "transaction reference" : "transaction ID"}
          </button>
        </div>

        <div className="rounded-2xl border border-bluepay/10 bg-bluepay-soft/70 px-4 py-3 text-xs leading-relaxed text-foreground/75">
          Wallet debit recorded successfully. Carrier delivery is not verified here because no airtime or data provider is connected.
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={shareReceipt} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card text-sm font-semibold text-foreground transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bluepay/30">
            <Share2 size={17} /> Share receipt
          </button>
          <button type="button" onClick={downloadReceipt} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-bluepay text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bluepay/40">
            <Download size={17} /> Download receipt
          </button>
        </div>
        <button type="button" onClick={() => router.push("/dashboard")} className="h-11 rounded-xl border border-bluepay/20 bg-card text-sm font-semibold text-bluepay transition hover:bg-bluepay-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bluepay/30">
          Done · Back to dashboard
        </button>
        <p className="min-h-5 text-center text-xs text-muted-foreground" aria-live="polite">{feedback}</p>
      </section>
    </main>
  )
}

function findNetwork(value?: string) {
  if (!value) return undefined
  const normalized = value.toLowerCase().replace(/[^a-z0-9]/g, "")
  return supportedNetworks.find((network) => [network.id, network.name].some((candidate) => candidate.toLowerCase().replace(/[^a-z0-9]/g, "") === normalized))
}

function formatNaira(value: number) {
  const formattedAmount = new Intl.NumberFormat("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
  return `NGN ${formattedAmount}`
}

function buildReceiptRows(transaction: Transaction, kind: PurchaseKind, statusLabel: string): ReceiptRow[] {
  const savedDate = transaction.timestamp || transaction.createdAt || transaction.date
  const date = savedDate && Number.isFinite(new Date(savedDate).getTime())
    ? new Intl.DateTimeFormat("en-NG", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(savedDate))
    : "Not recorded"
  const time = transaction.timestamp && Number.isFinite(new Date(transaction.timestamp).getTime())
    ? new Intl.DateTimeFormat("en-NG", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(transaction.timestamp))
    : "Not recorded"
  const rows: ReceiptRow[] = [
    { label: "Amount", value: formatNaira(transaction.amount) },
    ...(typeof transaction.balanceAfter === "number" ? [{ label: "Balance after purchase", value: formatNaira(transaction.balanceAfter) }] : []),
    ...(kind === "data" && transaction.plan ? [{ label: "Data bundle", value: transaction.plan }] : []),
    ...(kind === "data" && transaction.validity ? [{ label: "Validity", value: transaction.validity }] : []),
    ...(transaction.phoneNumber ? [{ label: "Recipient phone", value: transaction.phoneNumber }] : []),
    ...(transaction.network ? [{ label: "Network", value: transaction.network }] : []),
    ...(transaction.reference ? [{ label: "Provider reference", value: transaction.reference }] : []),
    { label: "Transaction ID", value: transaction.id },
    { label: "Date", value: date },
    { label: "Time", value: time },
    { label: "Status", value: statusLabel },
  ]
  return rows
}

function buildShareText(transaction: Transaction, kind: PurchaseKind, rows: ReceiptRow[]) {
  const title = kind === "airtime" ? "Airtime purchase receipt" : "Data purchase receipt"
  return ["BLUEPAY MOBILE", title, "", ...rows.map(({ label, value }) => `${label}: ${value}`)].join("\n")
}

function createReceiptImage(transaction: Transaction, kind: PurchaseKind, rows: ReceiptRow[], amount: string, statusLabel: string) {
  const canvas = document.createElement("canvas")
  const width = 900
  const rowHeight = 76
  const height = 490 + rows.length * rowHeight
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d")
  if (!context) return Promise.reject(new Error("Canvas is unavailable"))

  context.fillStyle = "#f4f7fc"
  context.fillRect(0, 0, width, height)
  context.fillStyle = "#ffffff"
  roundRect(context, 30, 30, width - 60, height - 60, 34)
  context.fill()
  context.fillStyle = "#0000ff"
  roundRect(context, 30, 30, width - 60, 14, 7)
  context.fill()

  const left = 76
  const right = width - 76
  context.fillStyle = "#0000ff"
  context.font = "700 22px Arial, sans-serif"
  context.fillText("BLUEPAY MOBILE", left, 105)
  context.fillStyle = "#64748b"
  context.font = "600 18px Arial, sans-serif"
  context.fillText(kind === "airtime" ? "AIRTIME PURCHASE RECEIPT" : "DATA PURCHASE RECEIPT", left, 151)
  context.fillStyle = "#111827"
  context.font = "700 46px Arial, sans-serif"
  context.fillText(amount, left, 222)
  context.fillStyle = "#0000ff"
  context.font = "600 19px Arial, sans-serif"
  context.fillText(statusLabel.toUpperCase(), left, 266)

  let y = 326
  context.strokeStyle = "#e2e8f0"
  context.lineWidth = 2
  context.beginPath()
  context.moveTo(left, y)
  context.lineTo(right, y)
  context.stroke()
  y += 34

  context.font = "400 18px Arial, sans-serif"
  for (const row of rows) {
    context.fillStyle = "#64748b"
    context.textAlign = "left"
    context.fillText(row.label, left, y)
    context.fillStyle = "#111827"
    context.font = "600 18px Arial, sans-serif"
    context.textAlign = "right"
    const value = row.value.length > 42 ? `${row.value.slice(0, 39)}…` : row.value
    context.fillText(value, right, y)
    context.font = "400 18px Arial, sans-serif"
    context.textAlign = "left"
    y += rowHeight
    context.strokeStyle = "#edf1f6"
    context.beginPath()
    context.moveTo(left, y - 20)
    context.lineTo(right, y - 20)
    context.stroke()
  }

  context.fillStyle = "#64748b"
  context.font = "400 15px Arial, sans-serif"
  context.fillText("Receipt reflects the saved BLUEPAY transaction record.", left, height - 82)

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Receipt image export failed")), "image/png")
  })
}

function roundRect(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  context.beginPath()
  context.roundRect(x, y, width, height, radius)
}

function safeFileName(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]/g, "") || "transaction"
}

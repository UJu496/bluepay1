"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Phone } from "lucide-react"
import { NetworkPicker } from "@/components/network-picker"
import { saveTransaction } from "@/lib/transactions"
import { isValidBpcCode } from "@/lib/bpc"
import { supportedNetworks } from "@/lib/networks"

export default function AirtimePage() {
  const router = useRouter()
  const [phoneNumber, setPhoneNumber] = useState("")
  const [amount, setAmount] = useState("")
  const [selectedNetwork, setSelectedNetwork] = useState("")
  const [bpcCode, setBpcCode] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState<"success" | "error" | "">("")

  const amounts = ["₦100", "₦200", "₦500", "₦1,000", "₦2,000", "₦5,000"]

  const handlePurchase = async () => {
    if (!phoneNumber || !amount || !selectedNetwork || !bpcCode) {
      setMessage("Please fill all fields")
      setMessageType("error")
      return
    }

    setIsLoading(true)
    setMessage("")

    try {
      if (!(await isValidBpcCode(bpcCode))) {
        setIsLoading(false)
        setMessage("Invalid BPC CODE kindly purchase a valid BPC CODE directly from BLUEPAY2026 platform")
        setMessageType("error")
        return
      }
    } catch {
      setIsLoading(false)
      setMessage("Unable to verify your BPC code right now. Please try again.")
      setMessageType("error")
      return
    }

    const selectedNetworkName = supportedNetworks.find((network) => network.id === selectedNetwork)?.name || ""
    const numericAmount = Number(amount.replace(/[₦,]/g, "").trim())
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setIsLoading(false)
      setMessage("Enter a valid airtime amount greater than zero.")
      setMessageType("error")
      return
    }

    const currentBalance = Number(localStorage.getItem("userBalance") || "200000")
    if (!Number.isFinite(currentBalance) || currentBalance < numericAmount) {
      setIsLoading(false)
      setMessage("Insufficient available balance for this purchase.")
      setMessageType("error")
      return
    }

    const newBalance = Number((currentBalance - numericAmount).toFixed(2))
    const transaction = saveTransaction({
      type: "expense",
      category: "Airtime",
      description: `${selectedNetworkName} Airtime`,
      amount: numericAmount,
      balanceAfter: newBalance,
      date: new Date().toISOString().split("T")[0],
      phoneNumber,
      network: selectedNetworkName,
      paymentMethod: "Wallet",
      totalAmountDebited: numericAmount,
      status: "pending_verification",
    })

    localStorage.setItem("userBalance", newBalance.toString())
    localStorage.setItem("lastTransaction", JSON.stringify({ id: transaction.id, type: "airtime", status: transaction.status }))
    setIsLoading(false)
    router.push(`/airtime/success?transactionId=${encodeURIComponent(transaction.id)}`)
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-5 rounded-xl text-center">
            <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-800 font-semibold">Processing airtime purchase...</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between p-4 pt-12" style={{ backgroundColor: "#0000FF" }}>
        <button onClick={() => router.back()}>
          <ArrowLeft className="text-white" size={20} />
        </button>
        <h1 className="text-white text-xl font-bold">Buy Airtime</h1>
        <div className="w-6"></div>
      </div>

      <div className="p-4">
        {/* Message Display */}
        {message && (
          <div
            className={`p-4 rounded-xl mb-4 ${
              messageType === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
            }`}
          >
            <p className="font-semibold text-center">{message}</p>
          </div>
        )}

        {/* Phone Number Input */}
        <div className="mb-6">
          <label className="block text-gray-700 font-semibold mb-2">Phone Number</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="Enter phone number"
              className="w-full pl-12 pr-4 py-4 border-2 rounded-xl focus:outline-none"
              style={{ borderColor: "#0000FF" }}
            />
          </div>
        </div>

        {/* Network Selection */}
        <NetworkPicker
          networks={supportedNetworks}
          selectedNetwork={selectedNetwork}
          onSelect={setSelectedNetwork}
        />

        {/* Amount Selection */}
        <div className="mb-6">
          <label className="block text-gray-700 font-semibold mb-2">Select Amount</label>
          <div className="grid grid-cols-3 gap-3 mb-4">
            {amounts.map((amt) => (
              <button
                key={amt}
                onClick={() => setAmount(amt)}
                className={`p-3 rounded-xl border-2 font-semibold ${
                  amount === amt ? "bg-blue-50" : "border-gray-200 text-gray-700 hover:border-blue-300"
                }`}
                style={{
                  borderColor: amount === amt ? "#0000FF" : "#d1d5db",
                  color: amount === amt ? "#0000FF" : undefined,
                }}
              >
                {amt}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Or enter custom amount"
            className="w-full p-4 border-2 rounded-xl focus:outline-none"
            style={{ borderColor: "#0000FF" }}
          />
        </div>

        {/* BPC Code Input */}
        <div className="mb-6">
          <label className="block text-gray-700 font-semibold mb-2">BPC Code</label>
          <input
            type="text"
            value={bpcCode}
            onChange={(e) => setBpcCode(e.target.value)}
            placeholder="Enter your BPC code"
            className="w-full p-4 border-2 rounded-xl focus:outline-none"
            style={{ borderColor: "#0000FF" }}
          />
          <p className="text-sm text-gray-500 mt-2">
            Don't have a BPC code?{" "}
            <button
              onClick={() => router.push("/buy-bpc")}
              className="font-semibold hover:underline"
              style={{ color: "#0000FF" }}
            >
              Buy BPC Code
            </button>
          </p>
        </div>

        {/* Purchase Button */}
        <button
          onClick={handlePurchase}
          disabled={isLoading}
          className="w-full py-4 rounded-xl text-white font-bold text-lg disabled:opacity-50"
          style={{ backgroundColor: "#0000FF" }}
        >
          {isLoading ? "Processing..." : "Purchase Airtime"}
        </button>

        {/* Info Card */}
        <div className="mt-3 p-4 bg-blue-50 rounded-xl">
          <h3 className="font-semibold mb-2" style={{ color: "#0000FF" }}>
            Purchase Information
          </h3>
          <ul className="text-sm space-y-1" style={{ color: "#0000FF" }}>
            <li>• Purchase is recorded after valid BPC verification</li>
            <li>• Valid BPC code required for purchase</li>
            <li>• Transaction history available in profile</li>
            <li>• 24/7 customer support available</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

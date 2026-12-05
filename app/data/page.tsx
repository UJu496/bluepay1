"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Phone, Wifi } from "lucide-react"
import { NetworkPicker } from "@/components/network-picker"
import { saveTransaction } from "@/lib/transactions"
import { isValidBpcCode } from "@/lib/bpc"
import { supportedNetworks } from "@/lib/networks"

export default function DataPage() {
  const router = useRouter()
  const [phoneNumber, setPhoneNumber] = useState("")
  const [selectedPlan, setSelectedPlan] = useState("")
  const [selectedNetwork, setSelectedNetwork] = useState("")
  const [bpcCode, setBpcCode] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState<"success" | "error" | "">("")

  const dataPlans = [
    { id: "100mb", size: "100MB", price: "₦100", validity: "1 Day" },
    { id: "500mb", size: "500MB", price: "₦200", validity: "3 Days" },
    { id: "1gb", size: "1GB", price: "₦350", validity: "7 Days" },
    { id: "2gb", size: "2GB", price: "₦700", validity: "14 Days" },
    { id: "5gb", size: "5GB", price: "₦1,500", validity: "30 Days" },
    { id: "10gb", size: "10GB", price: "₦2,500", validity: "30 Days" },
  ]

  const handlePurchase = async () => {
    if (!phoneNumber || !selectedPlan || !selectedNetwork || !bpcCode) {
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

    const selectedPlanDetails = dataPlans.find((plan) => plan.id === selectedPlan)
    const selectedNetworkName = supportedNetworks.find((network) => network.id === selectedNetwork)?.name || ""
    const numericAmount = Number(selectedPlanDetails?.price.replace(/[₦,]/g, "") || "0")
    if (!selectedPlanDetails || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setIsLoading(false)
      setMessage("Select a valid data plan before continuing.")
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
      category: "Data",
      description: `${selectedNetworkName} ${selectedPlanDetails.size} Data`,
      amount: numericAmount,
      balanceAfter: newBalance,
      date: new Date().toISOString().split("T")[0],
      phoneNumber,
      network: selectedNetworkName,
      plan: selectedPlanDetails.size,
      validity: selectedPlanDetails.validity,
      paymentMethod: "Wallet",
      totalAmountDebited: numericAmount,
      status: "pending_verification",
    })

    localStorage.setItem("userBalance", newBalance.toString())
    localStorage.setItem("lastTransaction", JSON.stringify({ id: transaction.id, type: "data", status: transaction.status }))
    setIsLoading(false)
    router.push(`/data/success?transactionId=${encodeURIComponent(transaction.id)}`)
  }

  const selectedPlanDetails = dataPlans.find((plan) => plan.id === selectedPlan)

  return (
    <div className="min-h-screen bg-white">
      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-5 rounded-xl text-center">
            <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-800 font-semibold">Processing data purchase...</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between p-4 pt-12" style={{ backgroundColor: "#0000FF" }}>
        <button onClick={() => router.back()}>
          <ArrowLeft className="text-white" size={20} />
        </button>
        <h1 className="text-white text-xl font-bold">Buy Data</h1>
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

        {/* Data Plan Selection */}
        {selectedNetwork ? (
          <div className="mb-6">
            <label className="mb-2 block font-semibold text-slate-700">Select Data Plan</label>
            <div className="grid grid-cols-2 gap-3">
              {dataPlans.map((plan) => (
                <button
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`rounded-2xl border-2 p-4 text-left transition ${
                    selectedPlan === plan.id ? "border-[#0000ff] bg-blue-50" : "border-slate-200 bg-white hover:border-blue-300"
                  }`}
                >
                  <div className="mb-2 flex items-center gap-2">
                    <Wifi size={16} className="text-[#0000ff]" />
                    <span className="font-bold text-slate-900">{plan.size}</span>
                  </div>
                  <p className="text-sm text-slate-600">{plan.price}</p>
                  <p className="text-xs text-slate-500">{plan.validity}</p>
                </button>
              ))}
            </div>

            {/* Selected Plan Summary */}
            {selectedPlanDetails && (
              <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50 p-4">
                <h4 className="mb-2 font-semibold text-[#0000ff]">Selected Plan</h4>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[#0000ff]">{selectedPlanDetails.size}</p>
                    <p className="text-sm text-[#0000ff]">Valid for {selectedPlanDetails.validity}</p>
                  </div>
                  <p className="text-xl font-bold text-[#0000ff]">{selectedPlanDetails.price}</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mb-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm leading-relaxed text-slate-500">
            Choose a network to view its available data bundles.
          </div>
        )}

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
          {isLoading ? "Processing..." : "Purchase Data"}
        </button>

        {/* Info Card */}
        <div className="mt-3 p-4 bg-blue-50 rounded-xl">
          <h3 className="font-semibold mb-2" style={{ color: "#0000FF" }}>
            Purchase Information
          </h3>
          <ul className="text-sm space-y-1" style={{ color: "#0000FF" }}>
            <li>• Purchase is recorded after valid BPC verification</li>
            <li>• Valid BPC code required for purchase</li>
            <li>• Check data balance by dialing network code</li>
            <li>• 24/7 customer support available</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

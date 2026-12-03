"use client"

import { useId, useState } from "react"
import { Check, ChevronDown } from "lucide-react"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import type { TelecomNetwork } from "@/lib/networks"

type NetworkPickerProps = {
  networks: TelecomNetwork[]
  selectedNetwork: string
  onSelect: (networkId: string) => void
}

export function NetworkPicker({ networks, selectedNetwork, onSelect }: NetworkPickerProps) {
  const [open, setOpen] = useState(false)
  const labelId = useId()
  const titleId = useId()
  const selected = networks.find((network) => network.id === selectedNetwork)

  return (
    <div className="mb-6">
      <p id={labelId} className="mb-2 block font-semibold text-slate-700">
        Select Network
      </p>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-labelledby={`${labelId} ${titleId}`}
            className="flex min-h-14 w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-left shadow-sm transition hover:border-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0000ff]/25"
          >
            <span className="flex min-w-0 items-center gap-3">
              {selected ? (
                <NetworkLogo network={selected} />
              ) : (
                <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
                  <span className="size-2 rounded-full bg-slate-300" />
                </span>
              )}
              <span id={titleId} className={selected ? "truncate font-semibold text-slate-900" : "text-slate-500"}>
                {selected?.name ?? "Choose network"}
              </span>
            </span>
            <ChevronDown aria-hidden="true" size={18} className="ml-3 shrink-0 text-slate-400" />
          </button>
        </DrawerTrigger>
        <DrawerContent className="mx-auto max-h-[82vh] w-full max-w-lg rounded-t-3xl border-slate-200 bg-slate-50 px-0 pb-2">
          <DrawerHeader className="border-b border-slate-200 px-5 pb-4 pt-5 text-left">
            <DrawerTitle id="network-picker-title" className="text-lg font-bold text-slate-900">
              Choose your network
            </DrawerTitle>
            <DrawerDescription className="text-sm leading-relaxed text-slate-500">
              Select the mobile network for this purchase.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex flex-col gap-2 overflow-y-auto px-4 pb-5 pt-3" aria-labelledby="network-picker-title">
            {networks.map((network) => {
              const isSelected = network.id === selectedNetwork

              return (
                <DrawerClose asChild key={network.id}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelect(network.id)}
                    className={`flex min-h-16 w-full items-center gap-3 rounded-2xl border bg-white px-3.5 py-2.5 text-left shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0000ff]/25 ${
                      isSelected ? "border-[#0000ff] bg-blue-50/70" : "border-slate-200 hover:border-blue-300"
                    }`}
                  >
                    <NetworkLogo network={network} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-slate-900">{network.name}</span>
                      <span className="block text-xs text-slate-500">Mobile network</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        isSelected ? "border-[#0000ff] bg-[#0000ff] text-white" : "border-slate-300 bg-white text-transparent"
                      }`}
                    >
                      {isSelected && <Check size={12} strokeWidth={3} />}
                    </span>
                  </button>
                </DrawerClose>
              )
            })}
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

function NetworkLogo({ network }: { network: TelecomNetwork }) {
  return (
    <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5">
      <img
        src={network.logoSrc}
        alt=""
        width={32}
        height={32}
        loading="eager"
        decoding="async"
        className="size-full object-contain"
      />
    </span>
  )
}

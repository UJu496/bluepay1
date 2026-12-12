import { useState } from "react"
import { Landmark } from "lucide-react"
import type { Bank } from "@/lib/banks"

const bankLogoSlugs: Record<string, string> = {
  accessbank: "access-bank",
  accessbankplc: "access-bank",
  accessbanknigeria: "access-bank",
  ecobank: "ecobank",
  fairmoney: "fairmoney",
  fairmoneymfb: "fairmoney",
  fairmoneymicrofinancebank: "fairmoney",
  fcmb: "fcmb",
  fidelitybank: "fidelity-bank",
  firstbank: "first-bank",
  firstbankofnigeria: "first-bank",
  firstcitymonumentbank: "fcmb",
  firstmonie: "firstmonie",
  firstmoniewallet: "firstmonie",
  globusbank: "globus-bank",
  gtbank: "gtbank",
  gtbankplc: "gtbank",
  jaizbank: "jaiz-bank",
  keystonebank: "keystone-bank",
  kuda: "kuda",
  kudamicrofinancebank: "kuda",
  kudabank: "kuda",
  kudamfb: "kuda",
  lotusbank: "lotus-bank",
  moniepoint: "moniepoint",
  moniepointmfb: "moniepoint",
  moniepointmicrofinancebank: "moniepoint",
  opay: "opay",
  opaydigitalserviceslimited: "opay",
  paga: "paga",
  palmpay: "palmpay",
  parallexbank: "parallex-bank",
  polarisbank: "polaris-bank",
  premiumtrustbank: "premium-trust-bank",
  providusbank: "providus-bank",
  rubies: "rubies",
  rubiesmfb: "rubies",
  sparkle: "sparkle",
  sparklemfb: "sparkle",
  stanbicibtc: "stanbic-ibtc",
  stanbicibtcbank: "stanbic-ibtc",
  sterlingbank: "sterling-bank",
  tajbank: "tajbank",
  uba: "uba",
  unitedbankforafrica: "uba",
  unionbank: "union-bank",
  unitybank: "unity-bank",
  vfd: "vfd-mfb",
  vfdmfb: "vfd-mfb",
  vfdmicrofinancebanklimited: "vfd-mfb",
  wema: "wema-bank",
  wemabank: "wema-bank",
  zenithbank: "zenith-bank",
  zenithbankplc: "zenith-bank",
}

function normalizeBankName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "")
}

export function getBankLogoPath(name: string) {
  const normalized = normalizeBankName(name)
  const exactMatch = bankLogoSlugs[normalized]
  if (exactMatch) return `/bank-logos/${exactMatch}.svg`

  const supportedAlias = Object.keys(bankLogoSlugs).find((alias) => normalized.startsWith(alias) || normalized.includes(alias))
  return supportedAlias ? `/bank-logos/${bankLogoSlugs[supportedAlias]}.svg` : null
}

type BankLogoProps = {
  bank: Pick<Bank, "name">
  size?: "xs" | "sm" | "md"
}

export function BankLogo({ bank, size = "sm" }: BankLogoProps) {
  const src = getBankLogoPath(bank.name)
  const dimensions = size === "xs" ? "size-6" : size === "md" ? "size-10" : "size-8"

  return <span aria-hidden="true" className={`relative flex ${dimensions} shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white text-[#0000ff] shadow-sm`}>
    {src ? <LocalBankImage key={src} src={src} /> : <Landmark size={size === "md" ? 18 : 15} strokeWidth={1.8} />}
  </span>
}

function LocalBankImage({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)

  if (failed) return <Landmark size={15} strokeWidth={1.8} />

  return <img src={src} alt="" className="h-full w-full bg-white object-contain p-1" onError={() => setFailed(true)} />
}

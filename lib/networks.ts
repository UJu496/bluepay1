export type TelecomNetwork = {
  id: string
  name: string
  logoSrc: string
}

export const supportedNetworks: TelecomNetwork[] = [
  { id: "mtn", name: "MTN", logoSrc: "/logos/networks/mtn.svg" },
  { id: "glo", name: "Glo", logoSrc: "/logos/networks/glo.svg" },
  { id: "airtel", name: "Airtel", logoSrc: "/logos/networks/airtel.svg" },
  { id: "9mobile", name: "9mobile", logoSrc: "/logos/networks/9mobile.svg" },
]

const networkAliases: Record<string, string[]> = {
  mtn: ["mtn", "mtn nigeria"],
  glo: ["glo", "globacom", "globacom nigeria"],
  airtel: ["airtel", "airtel nigeria"],
  "9mobile": ["9mobile", "9 mobile", "etisalat", "t2", "t2 mobile"],
}

function normalizeNetworkName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "")
}

export function getSupportedNetwork(value: string | null | undefined) {
  if (!value?.trim()) return undefined
  const normalized = normalizeNetworkName(value)
  return supportedNetworks.find((network) =>
    [network.id, network.name, ...(networkAliases[network.id] || [])].some((alias) => {
      const normalizedAlias = normalizeNetworkName(alias)
      return normalized === normalizedAlias || normalized.startsWith(normalizedAlias)
    }),
  )
}

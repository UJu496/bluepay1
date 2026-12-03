export type TelecomNetwork = {
  id: string
  name: string
  logoSrc: string
}

export const supportedNetworks: TelecomNetwork[] = [
  { id: "mtn", name: "MTN", logoSrc: "/logos/networks/mtn.svg" },
  { id: "glo", name: "Glo", logoSrc: "/logos/networks/glo.png" },
  { id: "airtel", name: "Airtel", logoSrc: "/logos/networks/airtel.svg" },
  { id: "9mobile", name: "T2 Mobile", logoSrc: "/logos/networks/t2-mobile.png" },
]

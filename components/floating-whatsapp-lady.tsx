"use client"

import Image from "next/image"
import { usePathname } from "next/navigation"

const TELEGRAM_GROUP_URL = "https://t.me/bluepay2"

export function FloatingWhatsappLady() {
  const pathname = usePathname()
  if (pathname === "/transactions" || pathname.startsWith("/transactions/") || pathname === "/withdraw" || pathname === "/airtime/success" || pathname === "/data/success") return null

  return (
    <a
      href={TELEGRAM_GROUP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Join the BluePay Telegram group"
      className="group fixed bottom-4 right-4 z-40 flex items-end gap-2 sm:bottom-6 sm:right-6"
    >
      <span className="mb-2 hidden rounded-full bg-slate-950 px-3 py-2 text-xs font-semibold text-white shadow-lg transition-transform group-hover:-translate-y-1 sm:block">
        Join our Telegram group
      </span>
      <span className="relative block h-16 w-16 overflow-hidden rounded-full border-4 border-white bg-blue-100 shadow-xl transition-transform group-hover:scale-105 sm:h-20 sm:w-20">
        <Image
          src="/support-lady.png"
          alt="Friendly BluePay support lady"
          fill
          sizes="80px"
          className="object-cover object-top"
        />
      </span>
    </a>
  )
}

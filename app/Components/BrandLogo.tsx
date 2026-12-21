import Link from "next/link"
import { Disc3 } from "lucide-react"

type BrandLogoProps = {
  compact?: boolean
  className?: string
  href?: string
  wordmarkClassName?: string
}

export default function BrandLogo({ compact = false, className = "", href = "/home", wordmarkClassName = "" }: BrandLogoProps) {
  return (
    <Link href={href} aria-label="Wonder Music home" className={`inline-flex items-center gap-2.5 rounded-lg text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--wm-brand)] ${className}`}>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--wm-brand)] text-[#1a0d08]">
        <Disc3 size={21} strokeWidth={2.2} aria-hidden="true" />
      </span>
      {!compact && <span className={`text-[15px] font-bold tracking-tight ${wordmarkClassName}`}>wonder<span className="text-[var(--wm-brand)]">music</span></span>}
    </Link>
  )
}

import { cn } from "@/lib/utils"

interface BadgeProps {
  children: React.ReactNode
  color?: "cyan" | "green" | "purple" | "red" | "yellow" | "slate"
  className?: string
}

const colorMap = {
  cyan: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  green: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  purple: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  red: "bg-red-500/10 text-red-400 border-red-500/20",
  yellow: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  slate: "bg-slate-500/10 text-slate-400 border-slate-500/20",
}

export function Badge({ children, color = "cyan", className }: BadgeProps) {
  return (
    <span className={cn(
      "px-3 py-1 rounded-full text-xs font-medium border",
      colorMap[color],
      className
    )}>
      {children}
    </span>
  )
}

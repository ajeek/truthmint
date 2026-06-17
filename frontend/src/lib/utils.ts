import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatAddress(addr: string): string {
  if (!addr || addr.length < 10) return addr
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`
}

export function formatTimestamp(ts: string | number): string {
  const num = typeof ts === 'string' ? parseInt(ts) : ts
  if (isNaN(num)) return 'Invalid date'
  // Handle both seconds and milliseconds
  const date = num > 1e12 ? new Date(num) : new Date(num * 1000)
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function truncate(str: string, maxLen: number = 50): string {
  if (str.length <= maxLen) return str
  return str.slice(0, maxLen - 3) + '...'
}

import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "TruthMint — Autonomous Content Provenance",
  description: "Mint content claims with AI-verified provenance. Track derivation chains. Auto-split royalties. All on-chain, all autonomous. Built on GenLayer.",
  keywords: ["GenLayer", "content provenance", "blockchain", "AI consensus", "royalties", "NFT"],
  authors: [{ name: "TruthMint" }],
  openGraph: {
    title: "TruthMint — Autonomous Content Provenance",
    description: "Mint content claims with AI-verified provenance on GenLayer",
    type: "website",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  )
}

"use client"

import { useState, useCallback } from "react"
import { useGenlayer, type Claim, type MintResult } from "@/hooks/useGenlayer"
import { GradientText } from "@/components/gradient-text"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { formatAddress, formatTimestamp } from "@/lib/utils"
import {
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Link2,
  TreePine,
  Coins,
  Shield,
  Globe,
  Cpu,
  ChevronLeft,
  Plus,
  FileText,
  Search,
  Info
} from "lucide-react"

type Tab = "mint" | "explore" | "provenance" | "about"

// Demo data for initial view
const demoClaims: Claim[] = [
  {
    content_hash: "0x7a3f9e2b1c4d8e5f6a0b2c3d4e5f6a7b8c9d0e1f",
    url: "https://example.com/original-article",
    timestamp: "1718582400",
    creator: "0x742d35Cc6b14A8b3C7b2e4E8F5d6C7a8B9C0D1E2",
    parent_hash: null,
    title: "The Future of Decentralized Content Ownership",
    description: "An original essay exploring how blockchain technology and AI consensus can fundamentally transform how creators claim, track, and monetize their intellectual property in the digital age.",
    is_verified: true
  },
  {
    content_hash: "0x9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c",
    url: "https://example.com/remix-response",
    timestamp: "1718668800",
    creator: "0x1234567890abcdef1234567890abcdef12345678",
    parent_hash: "0x7a3f9e2b1c4d8e5f6a0b2c3d4e5f6a7b8c9d0e1f",
    title: "Response: Decentralized Content Reimagined",
    description: "A thoughtful remix and response to the original essay, introducing new perspectives on fair attribution and automated royalty distribution in creator economies.",
    is_verified: true
  },
  {
    content_hash: "0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b",
    url: "https://example.com/third-generation",
    timestamp: "1718755200",
    creator: "0xabcdef1234567890abcdef1234567890abcdef12",
    parent_hash: "0x9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c",
    title: "Building the Provenance Stack: A Technical Deep Dive",
    description: "A technical exploration of implementing content provenance chains using GenLayer's AI consensus mechanism, with code examples and architecture diagrams.",
    is_verified: true
  },
  {
    content_hash: "0xfedcba0987654321fedcba0987654321fedcba09",
    url: "https://example.com/independent-work",
    timestamp: "1718841600",
    creator: "0x9876543210fedcba9876543210fedcba98765432",
    parent_hash: null,
    title: "Content Authenticity in the Age of AI",
    description: "An independent analysis of how artificial intelligence is reshaping content creation and the urgent need for verifiable provenance systems.",
    is_verified: true
  }
]

export default function TruthMintApp() {
  const { isConnected, account, loading, connect, mintClaim } = useGenlayer()
  const [activeTab, setActiveTab] = useState<Tab>("mint")

  // Mint form state
  const [mintForm, setMintForm] = useState({
    content_hash: "",
    url: "",
    title: "",
    description: "",
    parent_hash: ""
  })
  const [mintResult, setMintResult] = useState<MintResult | null>(null)
  const [mintError, setMintError] = useState("")
  const [isMinting, setIsMinting] = useState(false)

  // Explore state
  const [claims] = useState<Claim[]>(demoClaims)
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null)
  const [provenanceChain, setProvenanceChain] = useState<Claim[]>([])

  const handleMint = async () => {
    if (!isConnected) {
      connect()
      return
    }

    setIsMinting(true)
    setMintError("")
    setMintResult(null)

    try {
      const result = await mintClaim(
        mintForm.content_hash,
        mintForm.url,
        mintForm.title,
        mintForm.description,
        mintForm.parent_hash || undefined
      )
      setMintResult(result)
    } catch (err: any) {
      setMintError(err.message || "Failed to mint claim")
    } finally {
      setIsMinting(false)
    }
  }

  const handleExploreClaim = useCallback((claim: Claim) => {
    setSelectedClaim(claim)

    // Build provenance chain
    const chain: Claim[] = []
    let current: Claim | undefined = claim
    const visited = new Set<string>()

    while (current && !visited.has(current.content_hash)) {
      visited.add(current.content_hash)
      chain.unshift(current)
      if (current.parent_hash) {
        current = claims.find(c => c.content_hash === current!.parent_hash)
      } else {
        break
      }
    }

    setProvenanceChain(chain)
    setActiveTab("provenance")
  }, [claims])

  const resetMint = () => {
    setMintResult(null)
    setMintError("")
    setMintForm({ content_hash: "", url: "", title: "", description: "", parent_hash: "" })
  }

  const isFormValid = mintForm.content_hash && mintForm.url && mintForm.title

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-cyan-500/30">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse-slower" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-slate-800/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                <GradientText>TruthMint</GradientText>
              </h1>
              <p className="text-xs text-slate-500">Autonomous Content Provenance</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <nav className="hidden md:flex items-center gap-1 bg-slate-900/50 rounded-xl p-1 border border-slate-800">
              {(["mint", "explore", "about"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                    activeTab === tab || (activeTab === "provenance" && tab === "explore")
                      ? "bg-slate-800 text-white shadow-sm" 
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {tab === "mint" && <Plus className="w-4 h-4 inline mr-1 -mt-0.5" />}
                  {tab === "explore" && <Search className="w-4 h-4 inline mr-1 -mt-0.5" />}
                  {tab === "about" && <Info className="w-4 h-4 inline mr-1 -mt-0.5" />}
                  {tab}
                </button>
              ))}
            </nav>

            <Button 
              onClick={connect} 
              variant={isConnected ? "secondary" : "primary"}
            >
              {isConnected ? formatAddress(account || "") : "Connect Wallet"}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 py-12">

        {/* HERO */}
        {activeTab === "mint" && !mintResult && (
          <div className="text-center mb-16 space-y-6">
            <h2 className="text-5xl md:text-7xl font-bold tracking-tight">
              Prove What&apos;s <GradientText>Yours</GradientText>
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Mint content claims with AI-verified provenance. Track derivation chains. 
              Auto-split royalties. All on-chain, all autonomous.
            </p>
            <div className="flex items-center justify-center gap-4 pt-4">
              <Badge color="cyan"><Cpu className="w-3 h-3 inline mr-1" />AI Consensus</Badge>
              <Badge color="purple"><Globe className="w-3 h-3 inline mr-1" />Live Web Fetch</Badge>
              <Badge color="green"><Coins className="w-3 h-3 inline mr-1" />Auto-Royalties</Badge>
            </div>
          </div>
        )}

        {/* MINT TAB */}
        {activeTab === "mint" && (
          <div className="max-w-2xl mx-auto space-y-8">
            {!mintResult ? (
              <Card className="space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-cyan-500/10 rounded-lg flex items-center justify-center">
                    <FileText className="w-4 h-4 text-cyan-400" />
                  </div>
                  <h3 className="text-lg font-semibold">Mint New Claim</h3>
                </div>

                <div className="space-y-4">
                  <Input
                    label="Content Hash"
                    value={mintForm.content_hash}
                    onChange={(e) => setMintForm(p => ({ ...p, content_hash: e.target.value }))}
                    placeholder="e.g., sha256 hash or custom identifier"
                    required
                  />

                  <Input
                    label="Source URL"
                    value={mintForm.url}
                    onChange={(e) => setMintForm(p => ({ ...p, url: e.target.value }))}
                    placeholder="https://your-content-url.com"
                    required
                  />

                  <Input
                    label="Title"
                    value={mintForm.title}
                    onChange={(e) => setMintForm(p => ({ ...p, title: e.target.value }))}
                    placeholder="Content title"
                    required
                  />

                  <Textarea
                    label="Description"
                    value={mintForm.description}
                    onChange={(e) => setMintForm(p => ({ ...p, description: e.target.value }))}
                    placeholder="Brief description of the content..."
                    rows={3}
                  />

                  <div className="pt-2 border-t border-slate-800">
                    <p className="text-xs text-slate-500 mb-3">Optional: Link to parent content for derivation tracking</p>
                    <Input
                      label="Parent Hash (Optional)"
                      value={mintForm.parent_hash}
                      onChange={(e) => setMintForm(p => ({ ...p, parent_hash: e.target.value }))}
                      placeholder="0x... (leave empty for original content)"
                    />
                  </div>
                </div>

                {mintError && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-red-400">{mintError}</p>
                  </div>
                )}

                <Button 
                  onClick={handleMint} 
                  loading={isMinting}
                  disabled={!isFormValid}
                  className="w-full"
                >
                  {isMinting ? "Verifying with AI Consensus..." : "Mint Claim"}
                </Button>

                <p className="text-xs text-center text-slate-600">
                  GenLayer validators will fetch and verify your URL before minting
                </p>
              </Card>
            ) : (
              <div className="space-y-6">
                <Card className="border-emerald-500/20">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-emerald-500/10 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-emerald-400">Claim Minted Successfully</h3>
                      <p className="text-sm text-slate-400">Verified by AI consensus on GenLayer</p>
                    </div>
                  </div>

                  <div className="space-y-3 bg-slate-900/50 rounded-xl p-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Content Hash</span>
                      <span className="text-sm font-mono text-cyan-400">{formatAddress(mintResult.content_hash)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Timestamp</span>
                      <span className="text-sm text-slate-300">{formatTimestamp(mintResult.timestamp)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Verification</span>
                      <Badge color="green">{mintResult.verification}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Derivation Confidence</span>
                      <span className="text-sm font-semibold text-purple-400">{mintResult.derivation_confidence}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Type</span>
                      <Badge color={mintResult.derivation_confidence === "100" ? "cyan" : "purple"}>
                        {mintResult.derivation_confidence === "100" ? "Original" : "Remix"}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <Button onClick={() => { resetMint(); setActiveTab("explore"); }} variant="primary">
                      View in Explorer
                    </Button>
                    <Button onClick={resetMint} variant="secondary">
                      Mint Another
                    </Button>
                  </div>
                </Card>
              </div>
            )}
          </div>
        )}

        {/* EXPLORE TAB */}
        {activeTab === "explore" && (
          <div className="space-y-8">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold">
                <GradientText>Content Explorer</GradientText>
              </h2>
              <p className="text-slate-400">Browse verified content claims and their provenance chains</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {claims.map((claim) => (
                <Card 
                  key={claim.content_hash} 
                  onClick={() => handleExploreClaim(claim)}
                  className="cursor-pointer group hover:scale-[1.02]"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Badge color={claim.parent_hash ? "purple" : "cyan"}>
                        {claim.parent_hash ? (
                          <><Link2 className="w-3 h-3 inline mr-1" />Remix</>
                        ) : (
                          <><FileText className="w-3 h-3 inline mr-1" />Original</>
                        )}
                      </Badge>
                      {claim.is_verified && <Badge color="green">Verified</Badge>}
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-600 group-hover:text-cyan-400 transition-colors" />
                  </div>

                  <h3 className="text-lg font-semibold mb-2 group-hover:text-cyan-400 transition-colors">
                    {claim.title}
                  </h3>
                  <p className="text-sm text-slate-400 mb-4 line-clamp-2">{claim.description}</p>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-4 border-t border-slate-800">
                    <span className="font-mono">{formatAddress(claim.creator)}</span>
                    <span>{formatTimestamp(claim.timestamp)}</span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* PROVENANCE TAB */}
        {activeTab === "provenance" && selectedClaim && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-4 mb-8">
              <Button onClick={() => setActiveTab("explore")} variant="ghost">
                <ChevronLeft className="w-4 h-4 mr-1" /> Back to Explorer
              </Button>
            </div>

            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold">{selectedClaim.title}</h2>
              <p className="text-slate-400 max-w-2xl mx-auto">{selectedClaim.description}</p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <Badge color={selectedClaim.parent_hash ? "purple" : "cyan"}>
                  {selectedClaim.parent_hash ? "Remix" : "Original"}
                </Badge>
                <Badge color="green">Verified</Badge>
              </div>
            </div>

            {/* Provenance Chain */}
            <Card>
              <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                <TreePine className="w-5 h-5 text-cyan-400" />
                Provenance Chain
              </h3>

              <div className="space-y-4">
                {provenanceChain.length > 0 ? (
                  provenanceChain.map((claim, idx) => {
                    const isLast = idx === provenanceChain.length - 1
                    const isRoot = idx === 0

                    return (
                      <div key={claim.content_hash} className="flex items-start gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            isRoot ? "bg-cyan-500/20 text-cyan-400" : 
                            isLast ? "bg-emerald-500/20 text-emerald-400" : "bg-purple-500/20 text-purple-400"
                          }`}>
                            {isRoot ? (
                              <TreePine className="w-5 h-5" />
                            ) : (
                              <span className="text-sm font-bold">{idx}</span>
                            )}
                          </div>
                          {!isLast && (
                            <div className="w-0.5 h-8 bg-slate-700 my-1" />
                          )}
                        </div>

                        <div className="flex-1 pb-4">
                          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-mono text-slate-400">{formatAddress(claim.content_hash)}</span>
                              <Badge color={isRoot ? "cyan" : isLast ? "green" : "purple"}>
                                {isRoot ? "Root" : isLast ? "Current" : `Gen ${idx}`}
                              </Badge>
                            </div>
                            <div className="text-sm text-slate-300">
                              <p className="font-medium">{claim.title}</p>
                              <p className="text-xs text-slate-500 mt-1">{formatAddress(claim.creator)} • {formatTimestamp(claim.timestamp)}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <p>No provenance chain available</p>
                    <p className="text-sm mt-2">This is an original content with no parent</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Royalty Split */}
            <Card>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Coins className="w-5 h-5 text-emerald-400" />
                Royalty Distribution
              </h3>

              <div className="space-y-3">
                {provenanceChain.map((claim, idx) => {
                  const isRoot = idx === 0
                  const isLast = idx === provenanceChain.length - 1
                  let percentage = "50%"
                  if (provenanceChain.length === 1) percentage = "100%"
                  else if (!isRoot && !isLast) percentage = "25%"
                  else if (isLast && !isRoot) percentage = "25%"

                  return (
                    <div key={claim.content_hash} className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          isRoot ? "bg-cyan-500/10" : isLast ? "bg-emerald-500/10" : "bg-purple-500/10"
                        }`}>
                          <span className={`text-xs font-bold ${
                            isRoot ? "text-cyan-400" : isLast ? "text-emerald-400" : "text-purple-400"
                          }`}>
                            {isRoot ? "R" : isLast ? "C" : "M"}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium">{isRoot ? "Root Creator" : isLast ? "Current Creator" : `Gen ${idx} Creator`}</p>
                          <p className="text-xs text-slate-500">{formatAddress(claim.creator)}</p>
                        </div>
                      </div>
                      <span className={`text-lg font-bold ${
                        isRoot ? "text-cyan-400" : isLast ? "text-emerald-400" : "text-purple-400"
                      }`}>{percentage}</span>
                    </div>
                  )
                })}
              </div>

              <div className="mt-6 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">Total Royalties Accumulated</span>
                  <span className="text-xl font-bold text-emerald-400">0.00 ETH</span>
                </div>
              </div>
            </Card>

            <div className="flex gap-4">
              <Button variant="primary" className="flex-1">
                <Coins className="w-4 h-4 mr-2" /> Deposit Royalty
              </Button>
              <Button variant="secondary" className="flex-1">
                <AlertCircle className="w-4 h-4 mr-2" /> File Dispute
              </Button>
            </div>
          </div>
        )}

        {/* ABOUT TAB */}
        {activeTab === "about" && (
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-bold">
                <GradientText>How TruthMint Works</GradientText>
              </h2>
              <p className="text-lg text-slate-400">Autonomous content provenance powered by GenLayer AI consensus</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  icon: <FileText className="w-6 h-6" />,
                  title: "Mint",
                  desc: "Submit your content URL. GenLayer validators fetch and verify it through AI consensus.",
                  color: "text-cyan-400",
                  bg: "bg-cyan-500/10"
                },
                {
                  icon: <Link2 className="w-6 h-6" />,
                  title: "Link",
                  desc: "Connect to parent content. AI evaluates if your work derives from the original.",
                  color: "text-purple-400",
                  bg: "bg-purple-500/10"
                },
                {
                  icon: <Coins className="w-6 h-6" />,
                  title: "Earn",
                  desc: "Royalties auto-split to the provenance chain. No manual intervention needed.",
                  color: "text-emerald-400",
                  bg: "bg-emerald-500/10"
                }
              ].map((step, idx) => (
                <Card key={idx} className="text-center space-y-4">
                  <div className={`w-12 h-12 mx-auto ${step.bg} rounded-xl flex items-center justify-center ${step.color}`}>
                    {step.icon}
                  </div>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="text-sm text-slate-400">{step.desc}</p>
                </Card>
              ))}
            </div>

            <Card className="mt-8">
              <h3 className="text-lg font-semibold mb-4">Technical Architecture</h3>
              <div className="space-y-4 text-sm text-slate-400">
                <div className="flex items-start gap-3">
                  <Badge color="cyan">Contract</Badge>
                  <p>GenLayer Python intelligent contract with <code className="text-cyan-400">prompt_non_comparative</code> for AI consensus on content verification and derivation evaluation.</p>
                </div>
                <div className="flex items-start gap-3">
                  <Badge color="purple">Consensus</Badge>
                  <p>Optimistic Democracy: leader validator fetches URLs and evaluates content, other validators independently verify results.</p>
                </div>
                <div className="flex items-start gap-3">
                  <Badge color="green">Frontend</Badge>
                  <p>Next.js 15 + React 19 + Tailwind CSS. Direct genlayer-js integration for seamless contract interaction.</p>
                </div>
              </div>
            </Card>

            <Card>
              <h3 className="text-lg font-semibold mb-4">Key Features</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  "AI-verified URL fetching via validator consensus",
                  "Derivation evaluation with confidence scoring",
                  "Auto-royalty splits through provenance chains",
                  "AI jury dispute resolution",
                  "Cross-content provenance visualization",
                  "No human in the loop — fully autonomous"
                ].map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-slate-300">{feature}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-800/50 mt-20">
        <div className="max-w-7xl mx-auto px-6 py-8 flex items-center justify-between text-sm text-slate-600">
          <p>Built for GenLayer Builder Challenge</p>
          <p>TruthMint v1.0.0</p>
        </div>
      </footer>
    </div>
  )
}

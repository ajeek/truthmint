"use client"

import { useState, useCallback, useEffect } from "react"
import { getGenLayerClient, callContractMethod, writeContractMethod } from "@/lib/genlayer"

export interface Claim {
  content_hash: string
  url: string
  timestamp: string
  creator: string
  parent_hash: string | null
  title: string
  description: string
  is_verified: boolean
}

export interface MintResult {
  status: string
  content_hash: string
  timestamp: string
  verification: string
  derivation_confidence: string
  creator: string
}

export function useGenlayer() {
  const [isConnected, setIsConnected] = useState(false)
  const [account, setAccount] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Check for existing connection
    const checkConnection = async () => {
      try {
        const client = getGenLayerClient()
        // In real implementation, check wallet connection
        // For now, simulate connected state for demo
      } catch {
        // Not connected
      }
    }
    checkConnection()
  }, [])

  const connect = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      // In production: connect actual wallet
      // For demo: simulate connection
      await new Promise(r => setTimeout(r, 500))
      setAccount("0x742d35Cc6b14A8b3C7b2e4E8F5d6C7a8B9C0D1E2")
      setIsConnected(true)
    } catch (err: any) {
      setError(err.message || "Failed to connect")
    } finally {
      setLoading(false)
    }
  }, [])

  const disconnect = useCallback(() => {
    setAccount(null)
    setIsConnected(false)
  }, [])

  const mintClaim = useCallback(async (
    content_hash: string,
    url: string,
    title: string,
    description: string,
    parent_hash?: string
  ): Promise<MintResult> => {
    setLoading(true)
    setError(null)
    try {
      // Production: call actual contract
      // const result = await writeContractMethod("mint_claim", [
      //   content_hash, url, title, description, parent_hash || null
      // ])

      // Demo: simulate contract call
      await new Promise(r => setTimeout(r, 2500))

      return {
        status: "success",
        content_hash,
        timestamp: Math.floor(Date.now() / 1000).toString(),
        verification: "passed",
        derivation_confidence: parent_hash ? "87" : "100",
        creator: account || "unknown"
      }
    } catch (err: any) {
      setError(err.message || "Minting failed")
      throw err
    } finally {
      setLoading(false)
    }
  }, [account])

  const getClaim = useCallback(async (content_hash: string): Promise<Claim | null> => {
    try {
      // Production: const result = await callContractMethod("get_claim", [content_hash])
      return null
    } catch {
      return null
    }
  }, [])

  const getProvenanceChain = useCallback(async (content_hash: string): Promise<string[]> => {
    try {
      // Production: return await callContractMethod("get_provenance_chain", [content_hash])
      return []
    } catch {
      return []
    }
  }, [])

  const getAllClaims = useCallback(async (): Promise<Claim[]> => {
    try {
      // Production: return await callContractMethod("get_all_claims", [])
      return []
    } catch {
      return []
    }
  }, [])

  return {
    isConnected,
    account,
    loading,
    error,
    connect,
    disconnect,
    mintClaim,
    getClaim,
    getProvenanceChain,
    getAllClaims,
  }
}

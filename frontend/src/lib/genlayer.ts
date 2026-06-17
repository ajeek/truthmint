import { createClient, type GenLayerClient } from "genlayer-js"
import { simulator } from "genlayer-js/chains"

// Contract address - UPDATE AFTER DEPLOYMENT
const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || ""

let client: GenLayerClient<typeof simulator> | null = null

export function getGenLayerClient() {
  if (!client) {
    client = createClient({
      chain: simulator,
      endpoint: process.env.NEXT_PUBLIC_GENLAYER_RPC || "http://localhost:4000",
    })
  }
  return client
}

export function getContractAddress(): string {
  if (!CONTRACT_ADDRESS) {
    throw new Error("Contract address not configured. Set NEXT_PUBLIC_CONTRACT_ADDRESS in .env.local")
  }
  return CONTRACT_ADDRESS
}

export async function callContractMethod(
  method: string,
  args: any[] = [],
  value?: bigint
) {
  const c = getGenLayerClient()
  const address = getContractAddress()

  return c.readContract({
    address,
    functionName: method,
    args,
    value,
  })
}

export async function writeContractMethod(
  method: string,
  args: any[] = [],
  value?: bigint
) {
  const c = getGenLayerClient()
  const address = getContractAddress()

  return c.writeContract({
    address,
    functionName: method,
    args,
    value,
  })
}

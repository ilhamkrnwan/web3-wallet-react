import { createPublicClient, createWalletClient, custom, http } from "viem"
import { mainnet, sepolia } from "viem/chains"

export const NETWORKS = {
  mainnet: {
    id: 1,
    name: "Ethereum Mainnet",
    chain: mainnet,
    rpcUrl: import.meta.env.VITE_MAINNET_RPC,
  },
  sepolia: {
    id: 11155111,
    name: "Sepolia Testnet",
    chain: sepolia,
    rpcUrl: import.meta.env.VITE_SEPOLIA_RPC,
  },
}

export const getPublicClient = (network = "sepolia") => {
  return createPublicClient({
    chain: NETWORKS[network].chain,
    transport: http(NETWORKS[network].rpcUrl),
  })
}

export const getWalletClient = (network = "sepolia") => {
  if (!window.ethereum) return null

  return createWalletClient({
    chain: NETWORKS[network].chain,
    transport: custom(window.ethereum),
  })
}

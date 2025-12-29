import { useState, useEffect } from "react"
import { getWalletClient, getPublicClient, NETWORKS } from "../lib/viemClient"
import { formatEther } from "viem"

export function useWallet() {
  const [address, setAddress] = useState(null)
  const [chainId, setChainId] = useState(null)
  const [balance, setBalance] = useState(null)
  const [currentNetwork, setCurrentNetwork] = useState("sepolia")

  const connect = async () => {
    if (!window.ethereum) {
      alert("MetaMask tidak ditemukan")
      return
    }

    try {
      const walletClient = getWalletClient(currentNetwork)
      const [account] = await walletClient.requestAddresses()
      const chainId = await walletClient.getChainId()

      setAddress(account)
      setChainId(chainId)

      // Get balance
      await fetchBalance(account, currentNetwork)
    } catch (error) {
      console.error("Error connecting wallet:", error)
      alert("Gagal menghubungkan wallet")
    }
  }

  const fetchBalance = async (addr, network) => {
    if (!addr) return

    try {
      const publicClient = getPublicClient(network)
      const bal = await publicClient.getBalance({ address: addr })
      setBalance(formatEther(bal))
    } catch (error) {
      console.error("Error fetching balance:", error)
    }
  }

  const switchNetwork = async (networkKey) => {
    if (!window.ethereum) return

    const network = NETWORKS[networkKey]

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: `0x${network.id.toString(16)}` }],
      })

      setCurrentNetwork(networkKey)
      setChainId(network.id)

      // Refresh balance after switch
      if (address) {
        await fetchBalance(address, networkKey)
      }
    } catch (error) {
      console.error("Error switching network:", error)
      alert("Gagal mengganti jaringan")
    }
  }

  // Listen for account changes
  useEffect(() => {
    if (!window.ethereum) return

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        setAddress(null)
        setBalance(null)
      } else {
        setAddress(accounts[0])
        fetchBalance(accounts[0], currentNetwork)
      }
    }

    const handleChainChanged = (chainIdHex) => {
      const newChainId = parseInt(chainIdHex, 16)
      setChainId(newChainId)

      // Update current network based on chainId
      const networkKey = Object.keys(NETWORKS).find(
        key => NETWORKS[key].id === newChainId
      )
      if (networkKey) {
        setCurrentNetwork(networkKey)
        if (address) {
          fetchBalance(address, networkKey)
        }
      }
    }

    window.ethereum.on("accountsChanged", handleAccountsChanged)
    window.ethereum.on("chainChanged", handleChainChanged)

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged)
      window.ethereum.removeListener("chainChanged", handleChainChanged)
    }
  }, [address, currentNetwork])

  return {
    address,
    chainId,
    balance,
    currentNetwork,
    connect,
    switchNetwork,
  }
}

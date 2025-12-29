# Praktikum Web3

## React + Vite + Viem Wallet (Multi-Chain)

Dokumen ini adalah **panduan praktikum lengkap** untuk membangun aplikasi **Web3 Wallet Connector** menggunakan **React + Vite + Viem**.

Target akhir praktikum:

* Mahasiswa memahami arsitektur frontend Web3
* Mahasiswa mampu menghubungkan wallet (MetaMask)
* Mahasiswa mampu membaca data blockchain
* Mahasiswa mampu melihat balance ETH
* Mahasiswa mampu switch network (Mainnet & Sepolia)
* Siap dikembangkan ke smart contract

---

## 1. Prasyarat

Pastikan sudah terpasang:

* Node.js >= 18
* PNPM
* Browser dengan MetaMask

Cek versi:

```bash
node -v
pnpm -v
```

---

## 2. Inisialisasi Project

Buat project React menggunakan Vite:

```bash
pnpm create vite web3-wallet --template react
cd web3-wallet
pnpm install
pnpm dev
```

Akses:

```
http://localhost:5173
```

---

## 3. Instalasi Library Web3

Gunakan **viem** sebagai core Web3 library:

```bash
pnpm add viem
```

Kenapa viem?

* Modern
* Type-safe
* Lightweight
* Digunakan oleh wagmi & ecosystem terbaru

---

## 4. Konfigurasi Environment

### 4.1 File `.env`

Buat file `.env` di root project:

```env
VITE_MAINNET_RPC=https://eth.llamarpc.com
VITE_SEPOLIA_RPC=https://rpc.sepolia.org
```

Catatan:

* Vite **wajib** prefix `VITE_`
* RPC bisa diganti Alchemy / Infura

---

## 5. Struktur Folder

Gunakan struktur berikut:

```txt
src/
 ├─ components/
 │   ├─ ConnectWallet.jsx
 │   ├─ WalletInfo.jsx
 │   └─ NetworkSwitcher.jsx
 ├─ hooks/
 │   └─ useWallet.js
 ├─ lib/
 │   └─ viemClient.js
 ├─ App.jsx
 └─ main.jsx
```

---

## 6. Viem Client

### `src/lib/viemClient.js`

```js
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
```

Fungsi:

* `getPublicClient` → read-only blockchain
* `getWalletClient` → transaksi & signing
* `NETWORKS` → konfigurasi multi-chain

---

## 7. Wallet Hook

### `src/hooks/useWallet.js`

```js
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
```

---

## 8. Komponen UI

### 8.1 Connect Wallet

`src/components/ConnectWallet.jsx`

```jsx
export default function ConnectWallet({ onConnect }) {
  return (
    <button 
      onClick={onConnect}
      style={{
        padding: "12px 24px",
        fontSize: "16px",
        backgroundColor: "#4CAF50",
        color: "white",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
      }}
    >
      Connect Wallet
    </button>
  )
}
```

### 8.2 Wallet Info

`src/components/WalletInfo.jsx`

```jsx
export default function WalletInfo({ address, chainId, balance }) {
  if (!address) return null

  return (
    <div style={{
      marginTop: "20px",
      padding: "20px",
      backgroundColor: "#f5f5f5",
      borderRadius: "8px",
    }}>
      <h3>Wallet Information</h3>
      <p><strong>Address:</strong> {address}</p>
      <p><strong>Chain ID:</strong> {chainId}</p>
      <p><strong>Balance:</strong> {balance ? `${parseFloat(balance).toFixed(4)} ETH` : "Loading..."}</p>
    </div>
  )
}
```

### 8.3 Network Switcher

`src/components/NetworkSwitcher.jsx`

```jsx
import { NETWORKS } from "../lib/viemClient"

export default function NetworkSwitcher({ currentNetwork, onSwitch }) {
  return (
    <div style={{ marginTop: "20px" }}>
      <h3>Switch Network</h3>
      <div style={{ display: "flex", gap: "10px" }}>
        {Object.keys(NETWORKS).map((key) => (
          <button
            key={key}
            onClick={() => onSwitch(key)}
            style={{
              padding: "10px 20px",
              backgroundColor: currentNetwork === key ? "#2196F3" : "#e0e0e0",
              color: currentNetwork === key ? "white" : "black",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            {NETWORKS[key].name}
          </button>
        ))}
      </div>
    </div>
  )
}
```

---

## 9. App Utama

### `src/App.jsx`

```jsx
import { useWallet } from "./hooks/useWallet"
import ConnectWallet from "./components/ConnectWallet"
import WalletInfo from "./components/WalletInfo"
import NetworkSwitcher from "./components/NetworkSwitcher"

function App() {
  const { address, chainId, balance, currentNetwork, connect, switchNetwork } = useWallet()

  return (
    <div style={{ padding: 40, maxWidth: 800, margin: "0 auto" }}>
      <h1>Web3 Wallet Connector</h1>

      {!address && <ConnectWallet onConnect={connect} />}

      {address && (
        <>
          <WalletInfo address={address} chainId={chainId} balance={balance} />
          <NetworkSwitcher currentNetwork={currentNetwork} onSwitch={switchNetwork} />
        </>
      )}
    </div>
  )
}

export default App
```

---

## 10. Uji Coba Praktikum

Langkah pengujian:

1. Jalankan `pnpm dev`
2. Buka browser
3. Klik **Connect Wallet**
4. Approve MetaMask
5. Address, Chain ID, dan Balance tampil
6. Coba switch antara **Ethereum Mainnet** dan **Sepolia Testnet**
7. Perhatikan balance berubah sesuai jaringan

---

## 11. Fitur yang Telah Diimplementasi

✅ **Connect Wallet** - Hubungkan MetaMask  
✅ **Display Address** - Tampilkan alamat wallet  
✅ **Get Balance** - Tampilkan saldo ETH  
✅ **Switch Network** - Pindah antara Mainnet & Sepolia  
✅ **Auto Refresh** - Balance update otomatis saat ganti network  
✅ **Event Listeners** - Deteksi perubahan account & network

---

## 12. Materi Pengembangan Lanjutan (Opsional)

Mahasiswa dapat dikembangkan ke:

### 12.1 Sign Message

```js
const signature = await walletClient.signMessage({ 
  message: "Hello Web3" 
})
```

### 12.2 Send Transaction

```js
const hash = await walletClient.sendTransaction({
  to: "0x...",
  value: parseEther("0.01"),
})
```

### 12.3 Interaksi Smart Contract

* ERC20 Token
* ERC721 NFT
* Certificate / Sertifikat Digital

---

## 13. Tujuan Pembelajaran

Setelah praktikum ini, mahasiswa mampu:

* Memahami arsitektur frontend Web3
* Menggunakan viem untuk interaksi blockchain
* Menghubungkan dan mengelola wallet
* Membaca balance dan data blockchain
* Switch network secara dinamis
* Siap masuk ke pengembangan smart contract

---

## 14. Troubleshooting

### MetaMask tidak muncul?
- Pastikan MetaMask terinstall
- Refresh halaman
- Cek console browser untuk error

### Balance tidak muncul?
- Pastikan sudah connect wallet
- Pastikan RPC URL valid
- Cek koneksi internet

### Gagal switch network?
- Pastikan network sudah ditambahkan di MetaMask
- Approve request switch network di MetaMask

---

## 15. Penutup

Modul ini dirancang **lengkap**, **modern**, dan **siap produksi**.

Dapat digunakan untuk:

* Praktikum kampus
* Workshop Web3
* Project akhir
* Portfolio developer

---

✨ **Selamat!** Kamu telah membangun aplikasi Web3 Wallet dengan fitur lengkap!
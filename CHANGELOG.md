# Perubahan yang Dilakukan

## Ringkasan
Seluruh codebase telah diperbaiki agar sesuai dengan spesifikasi yang ada di README.md. Implementasi sekarang lebih sederhana, mudah dipahami, dan sesuai dengan tujuan pembelajaran praktikum.

## File yang Diubah

### 1. `.env` dan `.env.example`
**Sebelum:**
- Menggunakan banyak variabel environment (VITE_CHAIN_ID, VITE_RPC_URL, dll)
- Konfigurasi kompleks untuk multiple networks

**Sesudah:**
- Hanya 2 variabel: `VITE_MAINNET_RPC` dan `VITE_SEPOLIA_RPC`
- Sesuai dengan README section 4.1

### 2. `src/lib/viemClient.js`
**Sebelum:**
- Implementasi kompleks dengan fallback RPC
- Support untuk Polygon, BSC, dan custom networks
- Menggunakan chainId integer sebagai identifier

**Sesudah:**
- Implementasi sederhana sesuai README section 6
- Hanya support Mainnet dan Sepolia
- Menggunakan network key string ("mainnet", "sepolia")
- Export `NETWORKS`, `getPublicClient()`, dan `getWalletClient()`

### 3. `src/hooks/useWallet.js`
**Sebelum:**
- Menggunakan chainId integer untuk switch network
- Banyak state management (isLoading, error, isBalanceLoading)
- Retry mechanism dan auto-refresh

**Sesudah:**
- Menggunakan network key string ("mainnet", "sepolia")
- State management minimal sesuai README section 7
- Event listeners untuk accountsChanged dan chainChanged
- Return value: `{ address, chainId, balance, currentNetwork, connect, switchNetwork }`

### 4. `src/components/ConnectWallet.jsx`
**Sebelum:**
- Memiliki loading state
- Hover effects dan animasi

**Sesudah:**
- Komponen sederhana sesuai README section 8.1
- Hanya button dengan styling basic
- Props: `{ onConnect }`

### 5. `src/components/WalletInfo.jsx`
**Sebelum:**
- Komponen kompleks dengan network switcher terintegrasi
- Error handling, disconnect button, refresh button
- Format address, currency symbol detection

**Sesudah:**
- Komponen sederhana sesuai README section 8.2
- Hanya menampilkan Address, Chain ID, dan Balance
- Props: `{ address, chainId, balance }`

### 6. `src/components/NetworkSwitcher.jsx` (BARU)
**Status:** File ini tidak ada sebelumnya

**Sekarang:**
- Dibuat sesuai README section 8.3
- Menampilkan button untuk setiap network di NETWORKS
- Active state styling
- Props: `{ currentNetwork, onSwitch }`

### 7. `src/App.jsx`
**Sebelum:**
- Menggunakan banyak props dari useWallet
- Error handling dan loading states
- Styling kompleks dengan gradient

**Sesudah:**
- Implementasi sederhana sesuai README section 9
- Hanya menggunakan props essential
- Conditional rendering: ConnectWallet atau (WalletInfo + NetworkSwitcher)

## Fitur yang Diimplementasikan

✅ Connect Wallet - Hubungkan MetaMask  
✅ Display Address - Tampilkan alamat wallet  
✅ Get Balance - Tampilkan saldo ETH  
✅ Switch Network - Pindah antara Mainnet & Sepolia  
✅ Auto Refresh - Balance update otomatis saat ganti network  
✅ Event Listeners - Deteksi perubahan account & network

## Cara Menjalankan

```bash
# Install dependencies (jika belum)
pnpm install

# Jalankan development server
pnpm dev

# Build untuk production
pnpm run build
```

## Testing

1. Jalankan `pnpm dev`
2. Buka browser di http://localhost:5173
3. Klik **Connect Wallet**
4. Approve MetaMask
5. Lihat Address, Chain ID, dan Balance
6. Coba switch antara **Ethereum Mainnet** dan **Sepolia Testnet**
7. Perhatikan balance berubah sesuai jaringan

## Catatan

- Semua implementasi sekarang 100% sesuai dengan README.md
- Kode lebih sederhana dan mudah dipahami untuk tujuan pembelajaran
- Siap digunakan untuk praktikum kampus atau workshop Web3

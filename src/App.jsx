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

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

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

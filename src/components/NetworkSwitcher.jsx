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

import React from "react";

const PHASES = [
  { key: "understand", label: "Understand", icon: "🔍" },
  { key: "pattern", label: "Pattern", icon: "🧩" },
  { key: "plan", label: "Plan", icon: "📐" },
  { key: "implement", label: "Implement", icon: "⚡" },
  { key: "verify", label: "Verify", icon: "✓" },
];

export default function PhaseIndicator({ phase }) {
  const activeIdx = PHASES.findIndex((p) => p.key === phase);

  return (
    <div style={{ display: "flex", gap: 4, alignItems: "center", padding: "12px 0" }}>
      {PHASES.map((p, i) => (
        <div key={p.key} style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "6px 14px",
              borderRadius: 100,
              fontSize: 12,
              fontWeight: i <= activeIdx ? 700 : 500,
              fontFamily: "'JetBrains Mono', monospace",
              letterSpacing: "0.3px",
              background:
                i === activeIdx
                  ? "linear-gradient(135deg, #f59e42, #f97316)"
                  : i < activeIdx
                    ? "#1e293b"
                    : "transparent",
              color:
                i === activeIdx
                  ? "#0d1117"
                  : i < activeIdx
                    ? "#f59e42"
                    : "#475569",
              border: i === activeIdx ? "none" : "1px solid #1e293b",
              transition: "all 0.3s ease",
            }}
          >
            <span style={{ fontSize: 13 }}>{p.icon}</span>
            {p.label}
          </div>
          {i < PHASES.length - 1 && (
            <div
              style={{
                width: 16,
                height: 1,
                background: i < activeIdx ? "#f59e42" : "#1e293b",
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

import { useState, useRef, useEffect, useCallback } from "react";
import { EXAMPLE_PROBLEMS } from "./problems.js";
import { renderMarkdown } from "./Markdown.jsx";
import PhaseIndicator from "./PhaseIndicator.jsx";

function detectPhase(text) {
  const lower = text.toLowerCase();
  if (lower.includes("verify") || lower.includes("edge case") || lower.includes("test"))
    return "verify";
  if (lower.includes("implement") || lower.includes("```python")) return "implement";
  if (lower.includes("plan") || lower.includes("approach") || lower.includes("steps"))
    return "plan";
  if (lower.includes("pattern") || lower.includes("concept") || lower.includes("technique"))
    return "pattern";
  return "understand";
}

export default function PythonTutor() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState("understand");
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [showProblems, setShowProblems] = useState(true);
  const [customProblem, setCustomProblem] = useState("");
  const messagesEndRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(scrollToBottom, [messages, scrollToBottom]);

  async function sendMessage(text) {
    if (!text.trim() || loading) return;
    const userMsg = { role: "user", content: text };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) throw new Error("Server error");

      const data = await response.json();
      const assistantText =
        data.text || "I'm having trouble responding. Let's try again!";

      setPhase(detectPhase(assistantText));
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: assistantText },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Connection error. Please check that the server is running and try again.",
        },
      ]);
    }
    setLoading(false);
  }

  function startProblem(problem) {
    setSelectedProblem(problem);
    setShowProblems(false);
    setMessages([]);
    setPhase("understand");
    const prompt = `I'd like to work through this problem:\n\n**${problem.title}** (${problem.difficulty})\n${problem.description}\n\nCan you help me think through how to approach this?`;
    sendMessage(prompt);
  }

  function startCustomProblem() {
    if (!customProblem.trim()) return;
    setSelectedProblem({
      title: "Custom Problem",
      difficulty: "—",
      description: customProblem,
    });
    setShowProblems(false);
    setMessages([]);
    setPhase("understand");
    sendMessage(customProblem);
  }

  function resetSession() {
    setMessages([]);
    setSelectedProblem(null);
    setShowProblems(true);
    setPhase("understand");
    setCustomProblem("");
  }

  // ─── Problem picker ─────────────────────────────────────────
  if (showProblems) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#0a0e17",
          color: "#e2e8f0",
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "40px 32px 0",
            maxWidth: 900,
            margin: "0 auto",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 8 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "linear-gradient(135deg, #f59e42, #f97316)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
                fontWeight: 800,
                color: "#0a0e17",
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              Py
            </div>
            <div>
              <h1
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  margin: 0,
                  fontFamily: "'Space Grotesk', sans-serif",
                  background: "linear-gradient(135deg, #f1f5f9, #94a3b8)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Python Practice Lab
              </h1>
              <p
                style={{
                  fontSize: 13,
                  color: "#64748b",
                  margin: 0,
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                collaborative coding tutor · powered by Claude
              </p>
            </div>
          </div>
        </div>

        {/* Problem Cards */}
        <div
          style={{
            flex: 1,
            padding: "32px 32px",
            maxWidth: 900,
            margin: "0 auto",
            width: "100%",
          }}
        >
          <h2
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: "#64748b",
              textTransform: "uppercase",
              letterSpacing: "1.5px",
              marginBottom: 20,
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            Choose a Problem
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
              gap: 14,
            }}
          >
            {EXAMPLE_PROBLEMS.map((p) => {
              const diffColor =
                p.difficulty === "Easy"
                  ? "#22c55e"
                  : p.difficulty === "Medium"
                    ? "#f59e42"
                    : "#ef4444";
              return (
                <button
                  key={p.title}
                  onClick={() => startProblem(p)}
                  style={{
                    background: "#111827",
                    border: "1px solid #1e293b",
                    borderRadius: 12,
                    padding: "20px 18px",
                    textAlign: "left",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    color: "#e2e8f0",
                    position: "relative",
                    overflow: "hidden",
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = "#f59e42";
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow =
                      "0 8px 24px rgba(245, 158, 66, 0.1)";
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = "#1e293b";
                    e.currentTarget.style.transform = "none";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 10,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Space Grotesk', sans-serif",
                        fontWeight: 700,
                        fontSize: 16,
                      }}
                    >
                      {p.title}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: diffColor,
                        background: `${diffColor}18`,
                        padding: "3px 10px",
                        borderRadius: 100,
                        fontFamily: "'JetBrains Mono', monospace",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                      }}
                    >
                      {p.difficulty}
                    </span>
                  </div>
                  <p
                    style={{
                      fontSize: 13,
                      color: "#94a3b8",
                      lineHeight: 1.6,
                      margin: "0 0 12px",
                    }}
                  >
                    {p.description}
                  </p>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {p.tags.map((t) => (
                      <span
                        key={t}
                        style={{
                          fontSize: 11,
                          color: "#64748b",
                          border: "1px solid #1e293b",
                          padding: "2px 8px",
                          borderRadius: 6,
                          fontFamily: "'JetBrains Mono', monospace",
                        }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Custom problem */}
          <div style={{ marginTop: 32 }}>
            <h2
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: "#64748b",
                textTransform: "uppercase",
                letterSpacing: "1.5px",
                marginBottom: 14,
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              Or Describe Your Own
            </h2>
            <div style={{ display: "flex", gap: 10 }}>
              <textarea
                value={customProblem}
                onChange={(e) => setCustomProblem(e.target.value)}
                placeholder="Describe the programming problem you want to work on..."
                rows={3}
                style={{
                  flex: 1,
                  background: "#111827",
                  border: "1px solid #1e293b",
                  borderRadius: 10,
                  padding: "14px 16px",
                  color: "#e2e8f0",
                  fontSize: 14,
                  fontFamily: "'Inter', sans-serif",
                  resize: "vertical",
                  outline: "none",
                  lineHeight: 1.6,
                }}
                onFocus={(e) => (e.target.style.borderColor = "#f59e42")}
                onBlur={(e) => (e.target.style.borderColor = "#1e293b")}
              />
              <button
                onClick={startCustomProblem}
                disabled={!customProblem.trim()}
                style={{
                  background: customProblem.trim()
                    ? "linear-gradient(135deg, #f59e42, #f97316)"
                    : "#1e293b",
                  color: customProblem.trim() ? "#0a0e17" : "#475569",
                  border: "none",
                  borderRadius: 10,
                  padding: "0 24px",
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: customProblem.trim() ? "pointer" : "default",
                  fontFamily: "'Space Grotesk', sans-serif",
                  whiteSpace: "nowrap",
                  transition: "all 0.2s ease",
                }}
              >
                Start →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── Chat session ───────────────────────────────────────────
  return (
    <div
      style={{
        height: "100vh",
        background: "#0a0e17",
        color: "#e2e8f0",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Top bar */}
      <div
        style={{
          padding: "14px 24px",
          borderBottom: "1px solid #1e293b",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "#0d1117",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              background: "linear-gradient(135deg, #f59e42, #f97316)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
              fontWeight: 800,
              color: "#0a0e17",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            Py
          </div>
          <div>
            <span
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              {selectedProblem?.title || "Practice Session"}
            </span>
            {selectedProblem?.difficulty && selectedProblem.difficulty !== "—" && (
              <span
                style={{
                  marginLeft: 10,
                  fontSize: 11,
                  fontWeight: 700,
                  color:
                    selectedProblem.difficulty === "Easy"
                      ? "#22c55e"
                      : selectedProblem.difficulty === "Medium"
                        ? "#f59e42"
                        : "#ef4444",
                  fontFamily: "'JetBrains Mono', monospace",
                  textTransform: "uppercase",
                }}
              >
                {selectedProblem.difficulty}
              </span>
            )}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <PhaseIndicator phase={phase} />
          <button
            onClick={resetSession}
            style={{
              background: "transparent",
              border: "1px solid #1e293b",
              borderRadius: 8,
              padding: "7px 16px",
              color: "#94a3b8",
              fontSize: 12,
              cursor: "pointer",
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 600,
              transition: "all 0.2s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = "#f59e42";
              e.currentTarget.style.color = "#f59e42";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = "#1e293b";
              e.currentTarget.style.color = "#94a3b8";
            }}
          >
            New Problem
          </button>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px 0" }}>
        <div style={{ maxWidth: 780, margin: "0 auto", padding: "0 24px" }}>
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                marginBottom: 24,
                display: "flex",
                gap: 14,
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background:
                    msg.role === "user"
                      ? "linear-gradient(135deg, #3b82f6, #6366f1)"
                      : "linear-gradient(135deg, #f59e42, #f97316)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#0a0e17",
                  flexShrink: 0,
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                {msg.role === "user" ? "Y" : "T"}
              </div>
              <div
                style={{
                  maxWidth: msg.role === "user" ? "70%" : "100%",
                  background: msg.role === "user" ? "#1e293b" : "transparent",
                  borderRadius: msg.role === "user" ? 14 : 0,
                  padding: msg.role === "user" ? "12px 18px" : "0",
                  fontSize: 14,
                  lineHeight: 1.75,
                  color: "#cbd5e1",
                }}
              >
                <div>{renderMarkdown(msg.content)}</div>
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: "flex", gap: 14, marginBottom: 24 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: "linear-gradient(135deg, #f59e42, #f97316)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#0a0e17",
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                T
              </div>
              <div
                style={{
                  display: "flex",
                  gap: 6,
                  alignItems: "center",
                  padding: "12px 0",
                }}
              >
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: "#f59e42",
                      opacity: 0.4,
                      animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                    }}
                  />
                ))}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input bar */}
      <div
        style={{
          borderTop: "1px solid #1e293b",
          padding: "16px 24px 20px",
          background: "#0d1117",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            maxWidth: 780,
            margin: "0 auto",
            display: "flex",
            gap: 10,
            alignItems: "flex-end",
          }}
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input);
              }
            }}
            placeholder="Share your thinking, ask a question, or try a solution..."
            rows={2}
            style={{
              flex: 1,
              background: "#111827",
              border: "1px solid #1e293b",
              borderRadius: 12,
              padding: "14px 16px",
              color: "#e2e8f0",
              fontSize: 14,
              fontFamily: "'Inter', sans-serif",
              resize: "none",
              outline: "none",
              lineHeight: 1.6,
              transition: "border-color 0.2s ease",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#f59e42")}
            onBlur={(e) => (e.target.style.borderColor = "#1e293b")}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            style={{
              background:
                input.trim() && !loading
                  ? "linear-gradient(135deg, #f59e42, #f97316)"
                  : "#1e293b",
              color: input.trim() && !loading ? "#0a0e17" : "#475569",
              border: "none",
              borderRadius: 12,
              width: 48,
              height: 48,
              cursor: input.trim() && !loading ? "pointer" : "default",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              flexShrink: 0,
              transition: "all 0.2s ease",
            }}
          >
            ↑
          </button>
        </div>
        <div
          style={{
            maxWidth: 780,
            margin: "8px auto 0",
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          {[
            "I'm not sure where to start",
            "Can you give me a hint?",
            "Let me try implementing it",
            "Can we check edge cases?",
          ].map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              style={{
                background: "transparent",
                border: "1px solid #1e293b",
                borderRadius: 100,
                padding: "5px 14px",
                color: "#64748b",
                fontSize: 12,
                cursor: "pointer",
                fontFamily: "'JetBrains Mono', monospace",
                transition: "all 0.15s ease",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.borderColor = "#f59e42";
                e.currentTarget.style.color = "#f59e42";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.borderColor = "#1e293b";
                e.currentTarget.style.color = "#64748b";
              }}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.3); }
        }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #334155; }
      `}</style>
    </div>
  );
}

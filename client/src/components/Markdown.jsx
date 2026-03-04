import React from "react";

function renderInline(text) {
  const parts = [];
  let key = 0;
  const regex = /(\*\*(.+?)\*\*|`([^`]+)`|_(.+?)_)/g;
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<span key={key++}>{text.slice(lastIndex, match.index)}</span>);
    }
    if (match[2]) {
      parts.push(
        <strong key={key++} style={{ color: "#f1f5f9", fontWeight: 700 }}>
          {match[2]}
        </strong>
      );
    } else if (match[3]) {
      parts.push(
        <code
          key={key++}
          style={{
            background: "#1e293b",
            color: "#f59e42",
            padding: "2px 7px",
            borderRadius: 4,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "0.9em",
          }}
        >
          {match[3]}
        </code>
      );
    } else if (match[4]) {
      parts.push(
        <em key={key++} style={{ color: "#94a3b8" }}>
          {match[4]}
        </em>
      );
    }
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push(<span key={key++}>{text.slice(lastIndex)}</span>);
  }
  return parts.length ? parts : text;
}

export function renderMarkdown(text) {
  if (!text) return null;
  const blocks = [];
  const lines = text.split("\n");
  let currentBlock = [];
  let inCodeBlock = false;
  let codeLang = "";
  let codeLines = [];

  for (const line of lines) {
    if (line.startsWith("```") && !inCodeBlock) {
      if (currentBlock.length) {
        blocks.push({ type: "text", content: currentBlock.join("\n") });
        currentBlock = [];
      }
      inCodeBlock = true;
      codeLang = line.slice(3).trim();
      codeLines = [];
    } else if (line.startsWith("```") && inCodeBlock) {
      blocks.push({ type: "code", lang: codeLang, content: codeLines.join("\n") });
      inCodeBlock = false;
      codeLines = [];
    } else if (inCodeBlock) {
      codeLines.push(line);
    } else {
      currentBlock.push(line);
    }
  }
  if (inCodeBlock) {
    blocks.push({ type: "code", lang: codeLang, content: codeLines.join("\n") });
  }
  if (currentBlock.length) {
    blocks.push({ type: "text", content: currentBlock.join("\n") });
  }

  return blocks.map((block, idx) => {
    if (block.type === "code") {
      return (
        <div key={idx} style={{ position: "relative", margin: "16px 0" }}>
          {block.lang && (
            <div
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                background: "#1a1a2e",
                color: "#7f8ea3",
                fontSize: 11,
                padding: "4px 12px",
                borderRadius: "0 8px 0 8px",
                fontFamily: "'JetBrains Mono', monospace",
                letterSpacing: "0.5px",
                textTransform: "uppercase",
              }}
            >
              {block.lang}
            </div>
          )}
          <pre
            style={{
              background: "#0d1117",
              border: "1px solid #1e293b",
              borderRadius: 8,
              padding: "20px 16px",
              overflowX: "auto",
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              fontSize: 13.5,
              lineHeight: 1.7,
              color: "#c9d1d9",
              margin: 0,
            }}
          >
            <code>{block.content}</code>
          </pre>
        </div>
      );
    }

    return (
      <div key={idx} style={{ lineHeight: 1.75 }}>
        {block.content.split("\n").map((line, li) => {
          if (line.startsWith("# "))
            return (
              <h2
                key={li}
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  margin: "20px 0 8px",
                  color: "#e2e8f0",
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                {renderInline(line.slice(2))}
              </h2>
            );
          if (line.startsWith("## "))
            return (
              <h3
                key={li}
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  margin: "18px 0 6px",
                  color: "#cbd5e1",
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                {renderInline(line.slice(3))}
              </h3>
            );
          if (line.startsWith("### "))
            return (
              <h4
                key={li}
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  margin: "14px 0 4px",
                  color: "#94a3b8",
                }}
              >
                {renderInline(line.slice(4))}
              </h4>
            );
          if (line.startsWith("- ") || line.startsWith("* "))
            return (
              <div
                key={li}
                style={{ display: "flex", gap: 8, marginLeft: 8, marginBottom: 4 }}
              >
                <span style={{ color: "#f59e42", fontWeight: 700 }}>→</span>
                <span>{renderInline(line.slice(2))}</span>
              </div>
            );
          if (/^\d+\.\s/.test(line)) {
            const num = line.match(/^(\d+)\.\s/)[1];
            return (
              <div
                key={li}
                style={{ display: "flex", gap: 8, marginLeft: 8, marginBottom: 4 }}
              >
                <span
                  style={{
                    background: "linear-gradient(135deg, #f59e42, #f97316)",
                    color: "#0d1117",
                    borderRadius: "50%",
                    width: 22,
                    height: 22,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                    fontWeight: 800,
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                >
                  {num}
                </span>
                <span>{renderInline(line.replace(/^\d+\.\s/, ""))}</span>
              </div>
            );
          }
          if (line.trim() === "") return <div key={li} style={{ height: 10 }} />;
          return (
            <p key={li} style={{ margin: "4px 0" }}>
              {renderInline(line)}
            </p>
          );
        })}
      </div>
    );
  });
}

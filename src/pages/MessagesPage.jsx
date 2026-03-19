import { useState } from "react";
import { Card, Avatar, PageWrapper } from "../components/shared";
import { messages, messageThread } from "../data/mockData";

export default function MessagesPage() {
  const [selected, setSelected] = useState(messages[0]);
  const [input, setInput] = useState("");
  const [thread, setThread] = useState(messageThread);

  const send = () => {
    if (!input.trim()) return;
    setThread(prev => [...prev, { id: Date.now(), from: "Me", me: true, text: input, time: "Just now" }]);
    setInput("");
  };

  return (
    <div style={{ padding: "20px 24px", height: "calc(100vh - var(--topbar-height))", display: "flex", flexDirection: "column" }}>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>Messages</h2>
        <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}>Communicate with tenants and applicants</p>
      </div>

      <div style={{ flex: 1, display: "flex", gap: 16, overflow: "hidden" }}>
        {/* Conversation list */}
        <Card style={{ width: 300, flexShrink: 0, display: "flex", flexDirection: "column", overflow: "hidden" }} padding="0">
          <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border-light)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--surface-2)", borderRadius: 8, padding: "8px 12px" }}>
              <span style={{ color: "var(--text-muted)" }}>🔍</span>
              <input placeholder="Search messages..." style={{ border: "none", background: "transparent", outline: "none", fontSize: 13, width: "100%" }} />
            </div>
          </div>
          <div style={{ flex: 1, overflowY: "auto" }}>
            {messages.map(m => (
              <div key={m.id} onClick={() => setSelected(m)} style={{
                display: "flex", gap: 10, padding: "14px 16px",
                cursor: "pointer",
                background: selected?.id === m.id ? "var(--blue-light)" : "transparent",
                borderBottom: "1px solid var(--border-light)",
                transition: "background 0.12s",
              }}>
                <div style={{ position: "relative" }}>
                  <Avatar initials={m.avatar} color={m.color} size={38} />
                  {m.unread > 0 && (
                    <div style={{
                      position: "absolute", top: -2, right: -2,
                      width: 16, height: 16, borderRadius: "50%",
                      background: "var(--red)", color: "white",
                      fontSize: 9, fontWeight: 700,
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>{m.unread}</div>
                  )}
                </div>
                <div style={{ flex: 1, overflow: "hidden" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 13, fontWeight: m.unread ? 700 : 500 }}>{m.from}</span>
                    <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{m.time}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginTop: 2 }}>{m.preview}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Chat area */}
        <Card style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }} padding="0">
          {/* Chat header */}
          <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border-light)", display: "flex", alignItems: "center", gap: 12 }}>
            <Avatar initials={selected.avatar} color={selected.color} size={38} />
            <div>
              <div style={{ fontWeight: 600 }}>{selected.from}</div>
              <div style={{ fontSize: 12, color: "var(--green)", display: "flex", alignItems: "center", gap: 4 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--green)" }} /> Online
              </div>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: 12 }}>
            {thread.map(msg => (
              <div key={msg.id} style={{ display: "flex", justifyContent: msg.me ? "flex-end" : "flex-start" }}>
                <div style={{
                  maxWidth: "70%",
                  background: msg.me ? "var(--blue)" : "var(--surface-2)",
                  color: msg.me ? "white" : "var(--text-primary)",
                  borderRadius: msg.me ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                  padding: "10px 14px",
                  fontSize: 13,
                }}>
                  <div>{msg.text}</div>
                  <div style={{ fontSize: 10, opacity: 0.6, marginTop: 4, textAlign: "right" }}>{msg.time}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div style={{ padding: "14px 20px", borderTop: "1px solid var(--border-light)", display: "flex", gap: 10 }}>
            <input
              value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && send()}
              placeholder="Type a message..."
              style={{
                flex: 1, border: "1px solid var(--border)", borderRadius: 10,
                padding: "10px 16px", fontSize: 13, outline: "none",
                background: "var(--surface-2)",
              }}
            />
            <button onClick={send} style={{
              background: "var(--blue)", color: "white", border: "none",
              borderRadius: 10, padding: "10px 20px", fontWeight: 600,
              fontSize: 13, cursor: "pointer",
            }}>Send →</button>
          </div>
        </Card>
      </div>
    </div>
  );
}

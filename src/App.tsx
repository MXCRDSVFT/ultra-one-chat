import { useMemo, useState, type FormEvent } from "react";
import { KnowledgeLibrary } from "./KnowledgeLibrary";

type Message = { role: "you" | "eve"; text: string };
type Health = { ok: boolean; identity?: string; engine?: string; circuit7Receiver?: boolean };

const configuredBase = (import.meta.env.VITE_EVE_CONNECT_URL as string | undefined)?.trim() ?? "";

function resolveBase(): string {
  if (!configuredBase) throw new Error("VITE_EVE_CONNECT_URL is not configured");
  const url = new URL(configuredBase);
  const localDevelopment = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (url.protocol !== "https:" && !(localDevelopment && url.protocol === "http:")) {
    throw new Error("Eve Connect URL must use HTTPS");
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error("Eve Connect URL must not contain credentials, query, or fragment");
  }
  return url.toString().replace(/\/+$/, "");
}

export default function App() {
  const base = useMemo(() => {
    try { return resolveBase(); } catch { return ""; }
  }, []);
  const [accessToken, setAccessToken] = useState("");
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState(configuredBase ? "Not connected" : "Connect URL not configured");
  const [busy, setBusy] = useState(false);
  const [circuit7, setCircuit7] = useState("Private");
  const [tab, setTab] = useState<"chat" | "knowledge">("chat");

  async function connect() {
    if (!base || !accessToken.trim()) {
      setStatus(!base ? "Connect URL not configured" : "Access token required");
      return;
    }
    setBusy(true);
    setStatus("Checking Eve Ultra…");
    try {
      const response = await fetch(base + "/api/health", {
        headers: { Authorization: "Bearer " + accessToken },
        cache: "no-store",
      });
      const data = (await response.json()) as Health;
      if (!response.ok || data.identity !== "Eve" || data.engine !== "Ultra") {
        throw new Error("Eve Ultra identity or health check not verified");
      }
      setStatus("Eve Ultra reachable");
      setCircuit7(data.circuit7Receiver ? "Receiver advertised; not exposed here" : "Private");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Connection failed");
      setCircuit7("Private");
    } finally {
      setBusy(false);
    }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = prompt.trim();
    if (!base || !text || !accessToken.trim() || busy) return;
    setMessages((items) => [...items, { role: "you", text }]);
    setPrompt("");
    setBusy(true);
    setStatus("Waiting for Eve…");
    try {
      const response = await fetch(base + "/api/infer", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + accessToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: text }),
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok || data.ok !== true || data.identity !== "Eve" || data.engine !== "Ultra") {
        throw new Error("Eve Ultra did not return a verified inference response");
      }
      const answer = typeof data.result === "string" ? data.result : JSON.stringify(data.result, null, 2);
      setMessages((items) => [...items, { role: "eve", text: answer }]);
      setStatus("Response received");
    } catch (error) {
      setMessages((items) => [...items, {
        role: "eve",
        text: error instanceof Error ? "Request failed: " + error.message : "Request failed",
      }]);
      setStatus("Request failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell">
      <header className="header">
        <div>
          <p className="eyebrow">MXCRDSVFT · ULTRA ONE</p>
          <h1>Ultra One Chat</h1>
          <p className="subtitle">Mobile-first client for the existing Eve Ultra runtime.</p>
        </div>
        <span className="status" aria-live="polite">{status}</span>
      </header>

      <section className="panel connection">
        <label htmlFor="access-token">Eve Connect access token</label>
        <input
          id="access-token"
          type="password"
          autoComplete="off"
          value={accessToken}
          onChange={(event) => setAccessToken(event.target.value)}
          placeholder="Enter access token"
        />
        <button type="button" onClick={connect} disabled={busy || !accessToken.trim() || !base}>
          Check connection
        </button>
        <p className="hint">Token stays in memory only. It is not stored in localStorage, cookies, or the service worker.</p>
        <div className="meta"><span>Identity: Eve</span><span>Engine: Ultra</span><span>Circuit 7: {circuit7}</span></div>
      </section>

      <nav className="tabs" aria-label="Ultra One sections">
        <button type="button" className={tab === "chat" ? "active" : ""} aria-pressed={tab === "chat"} onClick={() => setTab("chat")}>Chat</button>
        <button type="button" className={tab === "knowledge" ? "active" : ""} aria-pressed={tab === "knowledge"} onClick={() => setTab("knowledge")}>Knowledge</button>
      </nav>

      {tab === "chat" ? (
      <section className="panel">
        <div className="chat-head"><div><p className="eyebrow">SESSION</p><h2>Conversation</h2></div><span className="local-only">Memory only</span></div>
        <div className="messages" aria-live="polite">
          {messages.length === 0 ? (
            <div className="empty">Connect to Eve Ultra to begin. This client exposes chat only; it does not enroll devices or control Circuit 7.</div>
          ) : messages.map((message, index) => (
            <article className={"message " + message.role} key={index}>
              <span>{message.role === "you" ? "YOU" : "EVE"}</span>
              <p>{message.text}</p>
            </article>
          ))}
        </div>
        <form className="composer" onSubmit={send}>
          <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} maxLength={4096} rows={3} placeholder="Write to Eve…" />
          <div className="composer-foot">
            <span className="hint">{prompt.length}/4096 · Prompt only</span>
            <button type="submit" disabled={busy || !base || !accessToken.trim() || !prompt.trim()}>{busy ? "Working…" : "Send"}</button>
          </div>
        </form>
      </section>
      ) : (
        <KnowledgeLibrary base={base} accessToken={accessToken} />
      )}
      <footer>Only Eve Connect's authenticated health, inference, and read-only knowledge APIs are used. No direct Eve bearer token, device control, memory administration, or identity transfer is exposed.</footer>
    </main>
  );
}

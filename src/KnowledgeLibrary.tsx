import { useState, type FormEvent } from "react";

type Resource = { section: string; title: string; url: string };
type SearchResponse = {
  ok: boolean;
  source_repository?: string;
  upstream_repository?: string;
  license?: string;
  results?: Resource[];
  error?: string;
};

export function KnowledgeLibrary({ base, accessToken }: { base: string; accessToken: string }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Resource[]>([]);
  const [status, setStatus] = useState("Search the read-only BSK resource index.");
  const [busy, setBusy] = useState(false);
  const [source, setSource] = useState("MXCRDSVFT/the-book-of-secret-knowledge · MIT");

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    if (!base || !accessToken.trim() || term.length < 2 || term.length > 100 || busy) {
      setStatus(!base ? "Eve Connect URL is not configured." : !accessToken.trim() ? "Enter the Eve Connect access token above." : "Search must be 2–100 characters.");
      return;
    }
    setBusy(true);
    setStatus("Searching the curated index…");
    try {
      const response = await fetch(base + "/api/knowledge?q=" + encodeURIComponent(term), {
        headers: { Authorization: "Bearer " + accessToken },
        cache: "no-store",
      });
      const data = (await response.json()) as SearchResponse;
      if (!response.ok || data.ok !== true) throw new Error(data.error || "Knowledge search failed");
      setResults(data.results ?? []);
      setSource((data.source_repository ?? "BSK") + " · " + (data.license ?? "license not reported"));
      setStatus((data.results?.length ?? 0) + " resource links found.");
    } catch (error) {
      setResults([]);
      setStatus(error instanceof Error ? error.message : "Knowledge search failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel knowledge">
      <div className="chat-head">
        <div><p className="eyebrow">READ-ONLY LIBRARY</p><h2>Book of Secret Knowledge</h2></div>
        <span className="local-only">No execution</span>
      </div>
      <p className="hint knowledge-intro">Search curated resource links. The hacking/penetration-testing chapter and offensive-tool entries are excluded. Nothing is downloaded, installed, or executed.</p>
      <form className="knowledge-search" onSubmit={search}>
        <input value={query} onChange={(event) => setQuery(event.target.value)} minLength={2} maxLength={100} placeholder="Search tools, systems, documentation…" aria-label="Search knowledge resources" />
        <button type="submit" disabled={busy || !base || !accessToken.trim() || query.trim().length < 2}>{busy ? "Searching…" : "Search"}</button>
      </form>
      <p className="hint knowledge-status" aria-live="polite">{status}</p>
      <div className="resource-list">
        {results.map((item) => (
          <article className="resource" key={item.url}>
            <span>{item.section}</span>
            <a href={item.url} target="_blank" rel="noopener noreferrer">{item.title}</a>
          </article>
        ))}
        {results.length === 0 && <p className="empty">Search results will appear here. External links open separately.</p>}
      </div>
      <p className="attribution">Source: {source}. Read-only metadata index; see the source repository for full attribution and license terms.</p>
    </section>
  );
}

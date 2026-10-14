import { useState } from "react";
import ReactMarkdown from "react-markdown";

function ForgeMark({ className = "h-5 w-5" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d="M13.4 2.8 5.7 13h5.2l-.8 8.2L18.4 11h-5.2l.2-8.2Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
      <path
        d="m18.9 3.1.4 1.5 1.5.4-1.5.4-.4 1.5-.4-1.5-1.5-.4 1.5-.4.4-1.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CopyIcon({ copied }) {
  return copied ? (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="h-4 w-4">
      <path
        d="m4.5 10.2 3.4 3.3 7.6-7.4"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  ) : (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="h-4 w-4">
      <rect
        x="7"
        y="6"
        width="9"
        height="10"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M12.5 4.5V4A1.5 1.5 0 0 0 11 2.5H5A1.5 1.5 0 0 0 3.5 4v8A1.5 1.5 0 0 0 5 13.5h.5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}

const HISTORY_STORAGE_KEY = "promptforge.enhancement-history";
const MAX_HISTORY_ITEMS = 20;

function readHistory() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(HISTORY_STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) return [];

    return saved
      .filter(
        (entry) =>
          entry &&
          (typeof entry.id === "string" || typeof entry.id === "number") &&
          typeof entry.timestamp === "string" &&
          typeof entry.userInput === "string" &&
          typeof entry.enhancedPrompt === "string",
      )
      .map((entry) => ({
        ...entry,
        id: String(entry.id),
        mode: entry.mode === "refine" ? "refine" : "enhance",
      }))
      .slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

function writeHistory(entries) {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Keep the current session usable if browser storage is unavailable.
  }
}

function historyTitle(userInput) {
  const trimmed = userInput.trim();
  return trimmed.length > 60 ? `${trimmed.slice(0, 60).trimEnd()}…` : trimmed;
}

function relativeTimestamp(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "Saved earlier";

  const now = new Date();
  const minutes = Math.floor(Math.max(0, now.getTime() - date.getTime()) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const savedDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const days = Math.floor((today.getTime() - savedDay.getTime()) / 86_400_000);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function App() {
  const [userInput, setUserInput] = useState("");
  const [originalInput, setOriginalInput] = useState("");
  const [enhancedPrompt, setEnhancedPrompt] = useState("");
  const [mode, setMode] = useState("enhance");
  const [resultMode, setResultMode] = useState("enhance");
  const [history, setHistory] = useState(readHistory);
  const [activeHistoryId, setActiveHistoryId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const inputLimit = mode === "refine" ? 20_000 : 2_000;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!userInput.trim() || loading) return;

    const submittedInput = userInput.trim();
    const submittedMode = mode;
    setLoading(true);
    setEnhancedPrompt("");
    setOriginalInput("");
    setCopied(false);

    try {
      const response = await fetch("/api/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userInput: submittedInput, mode: submittedMode }),
      });
      const data = await response.json();

      if (!response.ok || typeof data.enhancedPrompt !== "string") {
        throw new Error("Prompt request failed.");
      }

      const newEntry = {
        id: window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        timestamp: new Date().toISOString(),
        userInput: submittedInput,
        enhancedPrompt: data.enhancedPrompt,
        mode: submittedMode,
      };
      const nextHistory = [newEntry, ...history].slice(0, MAX_HISTORY_ITEMS);
      setHistory(nextHistory);
      writeHistory(nextHistory);
      setActiveHistoryId(newEntry.id);
      setOriginalInput(submittedInput);
      setEnhancedPrompt(data.enhancedPrompt);
      setResultMode(submittedMode);
    } catch {
      // API key and provider failures are handled by the server's built-in fallback.
    } finally {
      setLoading(false);
    }
  }

  function openHistoryEntry(entry) {
    setUserInput(entry.userInput);
    setOriginalInput(entry.userInput);
    setEnhancedPrompt(entry.enhancedPrompt);
    setMode(entry.mode === "refine" ? "refine" : "enhance");
    setResultMode(entry.mode === "refine" ? "refine" : "enhance");
    setActiveHistoryId(entry.id);
    setCopied(false);
    setSidebarOpen(false);
  }

  function deleteHistoryEntry(id) {
    const nextHistory = history.filter((entry) => entry.id !== id);
    setHistory(nextHistory);
    writeHistory(nextHistory);
    if (activeHistoryId === id) setActiveHistoryId(null);
  }

  function clearHistory() {
    setHistory([]);
    setActiveHistoryId(null);
    writeHistory([]);
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(enhancedPrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  return (
    <div className="app-shell min-h-screen text-stone-100">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />

      <aside
        className={`history-sidebar ${sidebarOpen ? "is-open" : ""}`}
        id="promptforge-history"
        aria-label="Enhancement history"
      >
        <div className="history-sidebar-header">
          <div className="history-heading">
            <span className="history-mark"><ForgeMark className="h-4 w-4" /></span>
            <h2>History <span>({history.length})</span></h2>
          </div>
          <button
            type="button"
            className="history-close"
            aria-label="Close history"
            onClick={() => setSidebarOpen(false)}
          >
            ×
          </button>
        </div>

        <div className="history-list">
          {history.length === 0 ? (
            <p className="history-empty">No history yet. Your enhancements will appear here.</p>
          ) : (
            <ul>
              {history.map((entry) => {
                const title = historyTitle(entry.userInput);
                return (
                  <li
                    className={`history-entry ${activeHistoryId === entry.id ? "is-active" : ""}`}
                    key={entry.id}
                  >
                    <button
                      type="button"
                      className="history-entry-open"
                      onClick={() => openHistoryEntry(entry)}
                      aria-current={activeHistoryId === entry.id ? "true" : undefined}
                    >
                      <span className="history-entry-title">{title}</span>
                      <span className="history-entry-meta">
                        {relativeTimestamp(entry.timestamp)}
                        <span className="history-mode-tag">
                          {entry.mode === "refine" ? "Refine" : "Enhance"}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className="history-entry-delete"
                      aria-label={`Delete history item: ${title}`}
                      onClick={() => deleteHistoryEntry(entry.id)}
                    >
                      ×
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="history-sidebar-footer">
          <button
            type="button"
            className="clear-history-button"
            onClick={clearHistory}
            disabled={history.length === 0}
          >
            Clear history
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          className="history-backdrop"
          aria-label="Close history menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="app-content">
      <div className="relative mx-auto flex min-h-screen w-full max-w-[1040px] flex-col px-5 pb-7 pt-6 sm:px-8 sm:pt-8">
        <header className="flex items-center justify-between">
          <div className="header-brand-group">
            <button
              type="button"
              className="mobile-history-button"
              aria-label="Open enhancement history"
              aria-controls="promptforge-history"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3 5h14M3 10h14M3 15h14" />
              </svg>
            </button>
            <a className="brand-lockup" href="/" aria-label="PromptForge home">
              <span className="brand-icon">
                <ForgeMark />
              </span>
              <span className="text-[15px] font-semibold tracking-[-0.04em]">
                Prompt<span className="text-orange-300">Forge</span>
              </span>
            </a>
          </div>
          <div className="status-pill">
            <span className="status-dot" />
            AI prompt studio
          </div>
        </header>

        <main className="flex flex-1 flex-col items-center">
          <section className="hero-copy mt-14 text-center sm:mt-[76px]">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              YOUR IDEAS, BETTER BRIEFED
              <span className="eyebrow-line" />
            </div>
            <h1 className="mt-5 text-[clamp(3.35rem,9vw,6.5rem)] font-semibold leading-[0.94] tracking-[-0.085em]">
              Prompt<span className="forge-gradient">Forge</span>
              <span className="title-period">.</span>
            </h1>
            <p className="mt-6 text-base font-medium tracking-[-0.02em] text-stone-200 sm:text-lg">
              Twenty years of design experience. One click away.
            </p>
            <p className="mt-2 text-sm leading-6 text-stone-500 sm:text-[15px]">
              Forge rough ideas into professional website prompts.
            </p>
          </section>

          <section className="prompt-card mt-10 w-full sm:mt-12" aria-label="Prompt enhancer">
            <form onSubmit={handleSubmit}>
              <div className="mode-switch-row">
                <span className="mode-switch-label">MODE</span>
                <div className="mode-switch" role="group" aria-label="Prompt mode">
                  <button
                    type="button"
                    className={`mode-switch-button ${mode === "enhance" ? "is-selected" : ""}`}
                    aria-pressed={mode === "enhance"}
                    onClick={() => setMode("enhance")}
                  >
                    Enhance
                  </button>
                  <button
                    type="button"
                    className={`mode-switch-button ${mode === "refine" ? "is-selected" : ""}`}
                    aria-pressed={mode === "refine"}
                    onClick={() => setMode("refine")}
                  >
                    Refine
                  </button>
                </div>
              </div>
              <div className="card-topline">
                <label htmlFor="website-idea" className="field-label">
                  <span className="label-dot" />
                  {mode === "refine" ? "PASTE AN EXISTING PROMPT" : "START WITH A ROUGH IDEA"}
                </label>
                <span className="character-count">
                  {userInput.length}
                  <span className="count-divider">/</span>{inputLimit}
                </span>
              </div>
              <textarea
                id="website-idea"
                className="idea-input"
                maxLength={inputLimit}
                placeholder={
                  mode === "refine"
                    ? "Paste an existing website design prompt to refine..."
                    : "Describe your website idea (e.g. I want to build a coffee shop website with online ordering)"
                }
                value={userInput}
                onChange={(event) => {
                  setUserInput(event.target.value);
                  setActiveHistoryId(null);
                }}
                onKeyDown={(event) => {
                  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                    handleSubmit(event);
                  }
                }}
              />
              <div className="form-bottom">
                <p className="input-hint">
                  <kbd>⌘</kbd><kbd>↵</kbd>
                  <span className="ml-2">to forge</span>
                </p>
                <button
                  type="submit"
                  className="forge-button"
                  disabled={!userInput.trim() || loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner" />
                      {mode === "refine" ? "Refining..." : "Enhancing..."}
                    </>
                  ) : (
                    <>
                      <ForgeMark className="h-[17px] w-[17px]" />
                      {mode === "refine" ? "Refine Prompt" : "Enhance Prompt"}
                      <span className="button-arrow" aria-hidden="true">↗</span>
                    </>
                  )}
                </button>
              </div>
            </form>
            <div className="card-footnote">
              <span className="sparkle-mark" aria-hidden="true">✳</span>
              {mode === "refine"
                ? "Sharpen your brief and explore alternative directions"
                : "A complete, ready-to-use design brief in seconds"}
            </div>
          </section>

          {enhancedPrompt && (
            <section className="result-card mt-7 w-full" aria-live="polite">
              <div className="result-header">
                <div className="result-heading">
                  <span className="result-icon"><ForgeMark className="h-4 w-4" /></span>
                  <div>
                    <p className="result-title">Your forged prompt</p>
                    <p className="result-subtitle">
                      {resultMode === "refine"
                        ? "Your brief, sharpened with more detail and alternatives"
                        : "A structured brief, ready to build from"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={copyPrompt}
                  className="copy-button"
                  aria-label={copied ? "Prompt copied" : "Copy prompt to clipboard"}
                >
                  <CopyIcon copied={copied} />
                  {copied ? "Copied" : "Copy prompt"}
                </button>
              </div>

              <div className="original-input">
                <span className="original-label">YOUR INPUT</span>
                <p>{originalInput}</p>
              </div>
              <article className="markdown-content">
                <ReactMarkdown>{enhancedPrompt}</ReactMarkdown>
              </article>
            </section>
          )}
        </main>

        <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] pt-5 text-center text-[11px] text-stone-600 sm:mt-16 sm:flex-row sm:text-left">
          <p>PromptForge — built with React, Express, and Gemini</p>
          <p className="footer-note">Made for the first idea, and everything after.</p>
        </footer>
      </div>
      </div>
    </div>
  );
}

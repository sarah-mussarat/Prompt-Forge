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

export default function App() {
  const [userInput, setUserInput] = useState("");
  const [originalInput, setOriginalInput] = useState("");
  const [enhancedPrompt, setEnhancedPrompt] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!userInput.trim() || loading) return;

    setLoading(true);
    setError("");
    setEnhancedPrompt("");
    setCopied(false);

    try {
      const response = await fetch("/api/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userInput }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      setOriginalInput(userInput.trim());
      setEnhancedPrompt(data.enhancedPrompt);
    } catch (requestError) {
      setError(requestError.message || "Could not connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(enhancedPrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Clipboard access was blocked. Select the prompt and copy it manually.");
    }
  }

  return (
    <div className="app-shell min-h-screen text-stone-100">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1040px] flex-col px-5 pb-7 pt-6 sm:px-8 sm:pt-8">
        <header className="flex items-center justify-between">
          <a className="brand-lockup" href="/" aria-label="PromptForge home">
            <span className="brand-icon">
              <ForgeMark />
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.04em]">
              Prompt<span className="text-orange-300">Forge</span>
            </span>
          </a>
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
            {error && (
              <div className="error-banner" role="alert">
                <span className="error-symbol" aria-hidden="true">!</span>
                <span>{error}</span>
                <button
                  type="button"
                  className="error-dismiss"
                  aria-label="Dismiss error"
                  onClick={() => setError("")}
                >
                  ×
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="card-topline">
                <label htmlFor="website-idea" className="field-label">
                  <span className="label-dot" />
                  START WITH A ROUGH IDEA
                </label>
                <span className="character-count">
                  {userInput.length}
                  <span className="count-divider">/</span>2000
                </span>
              </div>
              <textarea
                id="website-idea"
                className="idea-input"
                maxLength={2000}
                placeholder="Describe your website idea (e.g. I want to build a coffee shop website with online ordering)"
                value={userInput}
                onChange={(event) => setUserInput(event.target.value)}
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
                      Enhancing...
                    </>
                  ) : (
                    <>
                      <ForgeMark className="h-[17px] w-[17px]" />
                      Enhance Prompt
                      <span className="button-arrow" aria-hidden="true">↗</span>
                    </>
                  )}
                </button>
              </div>
            </form>
            <div className="card-footnote">
              <span className="sparkle-mark" aria-hidden="true">✳</span>
              A complete, ready-to-use design brief in seconds
            </div>
          </section>

          {enhancedPrompt && (
            <section className="result-card mt-7 w-full" aria-live="polite">
              <div className="result-header">
                <div className="result-heading">
                  <span className="result-icon"><ForgeMark className="h-4 w-4" /></span>
                  <div>
                    <p className="result-title">Your forged prompt</p>
                    <p className="result-subtitle">A structured brief, ready to build from</p>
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
          <p>PromptForge — built with React, Express, and OpenAI</p>
          <p className="footer-note">Made for the first idea, and everything after.</p>
        </footer>
      </div>
    </div>
  );
}

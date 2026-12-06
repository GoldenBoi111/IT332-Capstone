"use client";

import { useEffect, useRef, useState } from "react";

type SimulatedAttempt = {
  channel: string;
  displayName: string;
  role: string;
  spoofedHandle: string;
  genuineHandle: string;
  accountCreated: string;
  subject: string;
  message: string;
  clues: { label: string; detail: string }[];
  verifyAction: string;
  verifyOutcome: string;
  trustOutcome: string;
};

const simulatorScenarios = [
  { id: "executive", label: "Executive / Manager" },
  { id: "it-helpdesk", label: "IT Helpdesk" },
  { id: "remote-applicant", label: "Remote Applicant" },
  { id: "new-number", label: "New Phone Number" },
] as const;

export function ImpersonationDemo() {
  const [availability, setAvailability] = useState<{ available: boolean; provider?: string | null } | null>(null);
  const [scenario, setScenario] = useState<(typeof simulatorScenarios)[number]["id"]>("executive");
  const [roleHint, setRoleHint] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState<SimulatedAttempt | null>(null);
  const [revealedClues, setRevealedClues] = useState<number[]>([]);
  const [simDecision, setSimDecision] = useState<"verify" | "trust" | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    fetch("/api/impersonation", { cache: "no-store" })
      .then((res) => res.json() as Promise<{ available: boolean; provider?: string | null }>)
      .then(setAvailability)
      .catch(() => setAvailability({ available: false }));
    return () => abortRef.current?.abort();
  }, []);

  async function generateAttempt(event: React.FormEvent) {
    event.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    setSimDecision(null);
    setRevealedClues([]);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/impersonation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario, roleHint: roleHint.trim() || undefined }),
        signal: controller.signal,
      });
      const payload = (await response.json()) as SimulatedAttempt & { error?: string };
      if (!response.ok || !payload.message) {
        throw new Error(payload.error || "Could not generate an impersonation simulation.");
      }
      setAttempt(payload);
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : "Could not generate an impersonation simulation.");
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  }

  function toggleClue(index: number) {
    setRevealedClues((prev) => (prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]));
  }

  const initials = attempt
    ? attempt.displayName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("") || "ID"
    : "ID";

  return (
    <div className="impersonation-stack">
      <section className="impersonation-simulator" aria-labelledby="impersonation-sim-heading">
        <div className="sim-header">
          <div>
            <h2 id="impersonation-sim-heading">Practice spotting a spoofed message</h2>
            <p>Generate a fictional social-engineering message to practice spotting lookalike handles, channel switches, and urgency pressure.</p>
          </div>
          {availability?.available === false && (
            <span className="demo-badge">Scenario generator unavailable</span>
          )}
        </div>

        <form className="sim-controls" onSubmit={generateAttempt}>
          <div className="sim-scenario-row" role="group" aria-label="Choose an impersonation pretext">
            {simulatorScenarios.map((item) => (
              <button
                key={item.id}
                type="button"
                className="button"
                aria-pressed={scenario === item.id}
                disabled={loading}
                onClick={() => setScenario(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="sim-input-row">
            <label className="sim-hint-field">
              <span>Optional context (e.g. Campus club, Payroll, Engineering)</span>
              <input
                type="text"
                value={roleHint}
                maxLength={120}
                disabled={loading}
                placeholder="Any person, role, or situation"
                onChange={(event) => setRoleHint(event.target.value)}
              />
            </label>
            <button
              type="submit"
              className="button button-primary"
              disabled={loading || availability?.available === false}
            >
              {loading ? "Generating attempt…" : attempt ? "Generate another attempt" : "Generate impersonation attempt"}
            </button>
          </div>
        </form>

        {error && <p className="voice-error" role="alert">{error}</p>}

        {attempt && (
          <div className="sim-workspace">
            <article className="impersonation-message sim-card">
              <div className="impersonation-sender">
                <span className="sender-avatar" aria-hidden="true">{initials}</span>
                <div>
                  <strong>{attempt.displayName}</strong>
                  <p>{attempt.spoofedHandle}</p>
                </div>
                <span className="impersonation-channel">{attempt.channel}</span>
              </div>
              <p className="sim-subject">{attempt.subject} · <small>{attempt.role}</small></p>
              <blockquote>“{attempt.message}”</blockquote>
              <dl className="impersonation-meta">
                <div><dt>Account age</dt><dd>{attempt.accountCreated}</dd></div>
                <div><dt>Expected genuine contact</dt><dd>{attempt.genuineHandle}</dd></div>
              </dl>
            </article>

            <div className="sim-inspector">
              <div className="sim-clues-head">
                <h3>Inspect red flags</h3>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => setRevealedClues(revealedClues.length === attempt.clues.length ? [] : attempt.clues.map((_, i) => i))}
                >
                  {revealedClues.length === attempt.clues.length ? "Hide all clues" : "Reveal all clues"}
                </button>
              </div>
              <div className="sim-clue-list">
                {attempt.clues.map((clue, index) => {
                  const open = revealedClues.includes(index);
                  return (
                    <button
                      key={`${clue.label}-${index}`}
                      type="button"
                      className="sim-clue-item"
                      aria-expanded={open}
                      onClick={() => toggleClue(index)}
                    >
                      <strong>{clue.label}</strong>
                      <span>{open ? clue.detail : "Click to inspect clue"}</span>
                    </button>
                  );
                })}
              </div>

              <div className="sim-actions" role="group" aria-label="Test your response">
                <button type="button" className="button button-primary" onClick={() => setSimDecision("verify")}>
                  {attempt.verifyAction}
                </button>
                <button type="button" className="button" onClick={() => setSimDecision("trust")}>
                  Trust message and comply
                </button>
              </div>

              {simDecision && (
                <div className="impersonation-result" role="status">
                  <strong>{simDecision === "verify" ? "Out-of-band check stopped the spoof" : "The spoofed identity succeeded"}</strong>
                  <p>{simDecision === "verify" ? attempt.verifyOutcome : attempt.trustOutcome}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

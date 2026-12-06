"use client";

import { useState } from "react";
import { Building2, Check, Copy, KeyRound, Phone, Printer, RotateCcw, ShieldAlert, ShieldCheck, UserCheck } from "lucide-react";
import { source } from "../research";

function Ref({ id, label }: { id: string; label?: string }) {
  const item = source(id);
  return (
    <a className="visual-source" href={item.url} target="_blank" rel="noreferrer">
      {label ?? `${item.author.split(",")[0]} (${item.year})`} ↗
    </a>
  );
}

const protectionPaths = [
  {
    title: "A family emergency",
    tag: "Voice clone / urgent SMS",
    icon: Phone,
    request: "“Send money now. Don’t tell anyone.”",
    tactic: "Panic and secrecy keep you from checking with the real person.",
    script: "“I'm hanging up right now and calling your saved number to verify.”",
    steps: [
      { label: "End the incoming call.", why: "Do not stay on the line or call back the number shown on caller ID." },
      { label: "Call the person on a saved number.", why: "Use a contact stored before today, never a number read out by the caller." },
      { label: "If unreachable, check with another trusted contact.", why: "A sibling, spouse, or coworker can confirm where your relative actually is." },
    ],
    precaution: "Agree on a private verification phrase before an emergency.",
    ref: "ftc-voice",
  },
  {
    title: "A workplace transfer",
    tag: "Executive / vendor spoof",
    icon: Building2,
    request: "“The deal is confidential. Skip the usual approval.”",
    tactic: "Authority plus false urgency bypasses dual-control finance checks.",
    script: "“Per policy, all payment and bank-detail changes require verification through our company directory.”",
    steps: [
      { label: "Pause the transfer.", why: "No legitimate vendor or executive penalty requires skipping fraud controls." },
      { label: "Contact finance through the existing directory.", why: "Look up the approver in your internal directory instead of replying to the thread." },
      { label: "Keep dual approval and payee checks in place.", why: "Require two independent sign-offs before changing routing or account numbers." },
    ],
    precaution: "An attorney or vendor introduced by the caller is still part of that request.",
    ref: "sdny",
  },
  {
    title: "A new hire",
    tag: "Synthetic identity / remote IT",
    icon: UserCheck,
    request: "“I need extra access to finish setup.”",
    tactic: "Stolen identity details and AI-altered headshots can pass a standard video interview.",
    script: "“Initial onboarding access stays restricted until HR and endpoint security checks clear.”",
    steps: [
      { label: "Keep initial access restricted.", why: "Grant least-privilege permissions until shipping, tax, and device signals match." },
      { label: "Review identity, address and endpoint inconsistencies.", why: "Watch for redirected laptop shipping, VoIP numbers, or unapproved remote-desktop tools." },
      { label: "Escalate unusual behavior through security and HR.", why: "Coordinate HR, IT, and security teams before revoking or questioning the account." },
    ],
    precaution: "A successful video interview does not make device activity safe.",
    ref: "knowbe4",
  },
  {
    title: "Money already sent",
    tag: "Incident triage",
    icon: ShieldAlert,
    request: "The request was false. A payment has left the account.",
    tactic: "Speed matters: payment rails move quickly, and follow-up 'recovery' scams often target victims next.",
    script: "“I am reporting an unauthorized impersonation transfer and requesting an immediate recall or freeze.”",
    steps: [
      { label: "Contact your payment provider immediately.", why: "Call the fraud number on the back of your card or inside your official banking app." },
      { label: "Ask about a recall, reversal or freeze.", why: "Wire recalls, Zelle/ACH disputes, and card chargebacks are time-sensitive." },
      { label: "Preserve messages and transaction references.", why: "Save screenshots, timestamps, handles, and confirmation numbers before deleting anything." },
    ],
    precaution: "Recovery is not guaranteed. Report the incident and secure exposed accounts.",
    ref: "ftc-recovery",
  },
] as const;

const hardeningItems = [
  { id: "sim-pin", label: "Set a carrier SIM / port-out PIN", detail: "Stops attackers from hijacking your phone number to intercept SMS codes." },
  { id: "app-mfa", label: "Use an authenticator app or passkey instead of SMS", detail: "Prevents SIM swaps and spoofed-voice resets from unlocking key accounts." },
  { id: "credit-freeze", label: "Freeze credit reports at Equifax, Experian, and TransUnion", detail: "Blocks new loans or credit lines opened with stolen personal details." },
  { id: "bank-alerts", label: "Turn on instant transfer alerts and lower daily send limits", detail: "Gives you immediate notice if someone initiates an unauthorized payment." },
  { id: "private-voice", label: "Limit public voice and face clips on open social profiles", detail: "Reduces high-quality reference audio and photos available for cloning." },
] as const;

const samplePhrases = [
  "Blue bicycle on Tuesday",
  "Yellow kettle in Boston",
  "Cedar bench by the pier",
] as const;

export default function ProtectionLab() {
  const [situation, setSituation] = useState(0);
  const [done, setDone] = useState<number[]>([]);
  const [completedSituations, setCompletedSituations] = useState<number[]>([]);

  const [phrase, setPhrase] = useState("");
  const [trustedContact, setTrustedContact] = useState("");
  const [hardening, setHardening] = useState<string[]>(["app-mfa"]);
  const [copied, setCopied] = useState(false);

  const path = protectionPaths[situation];
  const PathIcon = path.icon;

  function toggleStep(index: number) {
    const next = done.includes(index) ? done.filter((value) => value !== index) : [...done, index];
    setDone(next);
    if (next.length === path.steps.length && !completedSituations.includes(situation)) {
      setCompletedSituations((prev) => [...prev, situation]);
    }
  }

  function toggleHardening(id: string) {
    setHardening((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  async function copyPlan() {
    const lines = [
      "MY VERIFICATION & ANTI-IMPERSONATION PLAN",
      `1. Private verification phrase: ${phrase.trim() || "[Choose offline with family — never share over text]"}`,
      `2. Backup trusted contact: ${trustedContact.trim() || "[Saved family member or workplace directory]"}`,
      "3. Golden rule: Never trust caller ID, urgent requests, or video alone. Hang up and call a saved number.",
      `4. Accounts hardened (${hardening.length}/${hardeningItems.length}): ${
        hardeningItems
          .filter((item) => hardening.includes(item.id))
          .map((item) => item.label)
          .join("; ") || "None checked yet"
      }`,
      "5. Reporting links: FBI IC3 (ic3.gov) · FTC ReportFraud (reportfraud.ftc.gov) · IdentityTheft.gov",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <div className="learning-heading protect-heading">
        <h1>Protect yourself</h1>
        <p className="reading-lead">
          Practice how to verify urgent requests before money, access, or information moves — then put an offline verification plan in place.
        </p>
      </div>

      <div className="protect-situation-bar">
        <div className="learning-choices" role="group" aria-label="Choose your situation">
          {protectionPaths.map((item, i) => (
            <button
              key={item.title}
              type="button"
              aria-pressed={situation === i}
              onClick={() => {
                setSituation(i);
                setDone([]);
              }}
            >
              {item.title}
            </button>
          ))}
        </div>
        <span className="protect-mastery" aria-live="polite">
          {completedSituations.length} of {protectionPaths.length} scenarios practiced
        </span>
      </div>

      <div className="protection-workspace">
        <div className="request-fragment">
          <div className="fragment-top">
            <PathIcon aria-hidden="true" />
            <span className="fragment-tag">{path.tag}</span>
          </div>
          <h2>{path.request}</h2>
          <p className="fragment-tactic">{path.tactic}</p>
          <div className="broken-trust">
            <span>Incoming request</span>
            <span aria-hidden="true">↛</span>
            <span>Automatic approval</span>
          </div>
          <div className="boundary-script">
            <span>What to say</span>
            <p>{path.script}</p>
          </div>
          <p>{path.precaution}</p>
          <Ref id={path.ref} />
        </div>

        <div className="protection-checklist">
          <div className="checklist-head">
            <div>
              <h2>Steps to take</h2>
              <p>Check off each step as you practice.</p>
            </div>
            {done.length > 0 && (
              <button type="button" className="text-link" onClick={() => setDone([])}>
                <RotateCcw size={14} aria-hidden="true" /> Reset
              </button>
            )}
          </div>
          {path.steps.map((step, i) => (
            <button
              className="plan-step"
              key={`${situation}-${i}`}
              type="button"
              aria-pressed={done.includes(i)}
              onClick={() => toggleStep(i)}
            >
              <span className="plan-check">{done.includes(i) && <Check aria-hidden="true" />}</span>
              <span className="plan-step-copy">
                <strong>{step.label}</strong>
                <small>{step.why}</small>
              </span>
            </button>
          ))}
          <p className="plan-progress" aria-live="polite">
            {done.length === path.steps.length
              ? "Practice complete. Use a saved contact or your usual approval process."
              : `${done.length} of ${path.steps.length} steps checked`}
          </p>
          <p className="diagram-note">Your checkmarks stay on this page until you leave. They don&apos;t report or resolve a real incident.</p>
        </div>
      </div>

      <section className="protection-builder" aria-labelledby="builder-heading">
        <div className="builder-head">
          <div>
            <h2 id="builder-heading">Build your personal verification plan</h2>
            <p>Nothing you type here leaves your browser. Agree on your safe word offline (in person or on a call you started).</p>
          </div>
          <div className="builder-actions">
            <button type="button" className="button" onClick={() => void copyPlan()}>
              <Copy size={16} aria-hidden="true" /> {copied ? "Plan copied" : "Copy plan"}
            </button>
            <button type="button" className="button" onClick={() => window.print()}>
              <Printer size={16} aria-hidden="true" /> Print
            </button>
          </div>
        </div>

        <div className="builder-grid">
          <div className="builder-card">
            <h3><KeyRound size={18} aria-hidden="true" /> Offline verification rules</h3>
            <label className="builder-field">
              <span>Private family or team code phrase</span>
              <input
                type="text"
                value={phrase}
                maxLength={60}
                placeholder="Pick an unrelated two- or three-word phrase"
                onChange={(event) => setPhrase(event.target.value)}
              />
            </label>
            <div className="phrase-suggestions" aria-label="Example offline phrases">
              <span>Examples:</span>
              {samplePhrases.map((item) => (
                <button key={item} type="button" className="text-link" onClick={() => setPhrase(item)}>
                  {item}
                </button>
              ))}
            </div>
            <label className="builder-field">
              <span>Backup person to double-check emergencies</span>
              <input
                type="text"
                value={trustedContact}
                maxLength={60}
                placeholder="e.g. Mom, sibling, or workplace directory"
                onChange={(event) => setTrustedContact(event.target.value)}
              />
            </label>
            <p className="builder-tip">
              Avoid facts found on social media (pet names, high school, birth city). If someone refuses to answer or pressures you to skip calling back, treat it as a scam.
            </p>
          </div>

          <div className="builder-card">
            <h3><ShieldCheck size={18} aria-hidden="true" /> Account &amp; device hardening ({hardening.length}/{hardeningItems.length})</h3>
            <div className="hardening-list">
              {hardeningItems.map((item) => {
                const checked = hardening.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="hardening-item"
                    aria-pressed={checked}
                    onClick={() => toggleHardening(item.id)}
                  >
                    <span className="plan-check">{checked && <Check aria-hidden="true" />}</span>
                    <span>
                      <strong>{item.label}</strong>
                      <small>{item.detail}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="reporting-links">
        <div className="reporting-intro">
          <h2>Need to report or recover?</h2>
          <p>Save phone numbers, message screenshots, handles, and transaction IDs before blocking or deleting accounts.</p>
        </div>
        <div className="reporting-cards">
          <a href="https://www.ic3.gov/" target="_blank" rel="noreferrer">
            <span>Internet &amp; wire fraud</span>
            <strong>FBI IC3 ↗</strong>
            <small>File cybercrime and wire-fraud complaints for law-enforcement intake.</small>
          </a>
          <a href="https://reportfraud.ftc.gov/" target="_blank" rel="noreferrer">
            <span>Consumer &amp; imposter scams</span>
            <strong>FTC ReportFraud ↗</strong>
            <small>Report voice-cloning, Zelle/payment app, or gift-card impersonation scams.</small>
          </a>
          <a href="https://www.identitytheft.gov/" target="_blank" rel="noreferrer">
            <span>Identity recovery</span>
            <strong>IdentityTheft.gov ↗</strong>
            <small>Get a step-by-step recovery plan if SSN, ID, or accounts were exposed.</small>
          </a>
        </div>
      </div>
    </>
  );
}

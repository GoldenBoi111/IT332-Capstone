"use client";

import { useState } from "react";

const messages = [
  { handle: "@maya-team", verified: false, reply: "That account isn't mine. I didn't ask for the file." },
  { handle: "@maya.team", verified: true, reply: "Yes, I sent that request. You can share the draft through our usual work folder." },
] as const;

export function ImpersonationDemo() {
  const [messageIndex, setMessageIndex] = useState(0);
  const [decision, setDecision] = useState<"verify" | "trust" | null>(null);
  const message = messages[messageIndex];
  return (
    <section className="threat-demo impersonation-demo" aria-labelledby="impersonation-demo-heading">
      <div className="impersonation-message">
        <div className="impersonation-sender">
          <span className="sender-avatar" aria-hidden="true">MC</span>
          <div><strong>Maya Chen</strong><p aria-live="polite">{message.handle}</p></div>
        </div>
        <blockquote>“Can you send me the internal event schedule? I can’t open the shared folder.”</blockquote>
      </div>
      <div>
        <h2 id="impersonation-demo-heading">Who sent the message?</h2>
        <p>A message arrives under a coworker’s name and avatar. Decide whether to trust the account or verify the request through a contact you already have.</p>
        <div className="impersonation-actions" role="group" aria-label="Respond to the message">
          <button className="button button-primary" type="button" onClick={() => setDecision("verify")}>Call Maya using the work directory</button>
          <button className="button" type="button" onClick={() => setDecision("trust")}>Trust the account and share the file</button>
        </div>
        {decision && (
          <div className="impersonation-result" role="status">
            {decision === "verify" ? (
              <><strong>Maya answers on her work number</strong><p>“{message.reply}”</p></>
            ) : message.verified ? (
              <><strong>The account happened to be genuine</strong><p>You shared the schedule without verifying the request.</p></>
            ) : (
              <><strong>You shared the file with an impersonator</strong><p>The account copied Maya’s name and avatar.</p></>
            )}
          </div>
        )}
        <button className="text-link impersonation-reset" type="button" onClick={() => {
          setMessageIndex((messageIndex + 1) % messages.length);
          setDecision(null);
        }}>Try another message</button>
      </div>
    </section>
  );
}

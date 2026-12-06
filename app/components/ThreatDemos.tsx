"use client";

import Image from "next/image";
import { useState } from "react";

export function FaceAlterationDemo() {
  const [amount, setAmount] = useState(0);
  return (
    <section className="threat-demo face-demo" aria-labelledby="face-demo-heading">
      <figure className="face-demo-preview">
        <div className="face-demo-images">
          <Image src="/images/family-video-call.webp" width={736} height={920} unoptimized
            alt="Fictional caller in a winter coat, standing in snow lit by police lights." />
          <Image className="face-demo-layer" src="/images/family-video-replacement.webp"
            width={736} height={920} unoptimized alt="" style={{ opacity: amount / 100 }} />
        </div>
        <figcaption>AI-generated source images</figcaption>
      </figure>
      <div>
        <h2 id="face-demo-heading">Change the face in the call</h2>
        <p>Move the slider to blend a second face into the same call. Watch what changes while the coat, snow and emergency lights stay in place.</p>
        <label className="face-demo-control">
          <span>Face replacement</span>
          <input type="range" min={0} max={100} value={amount}
            aria-valuetext={amount === 0 ? "Original face" : amount === 100 ? "Replacement face" : `${amount}% replacement`}
            onChange={event => setAmount(Number(event.target.value))} />
          <span className="face-demo-scale" aria-hidden="true"><span>Original</span><span>Replacement</span></span>
        </label>
        <p className="research-note">The blend runs in your browser using two prepared images.</p>
        <a className="text-link" href="/lab#demo">Open the AI image generator</a>
      </div>
    </section>
  );
}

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

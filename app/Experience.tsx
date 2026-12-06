"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import type { ReadingPage } from "./components/ResearchReading";
import VisualLearning from "./components/VisualLearning";
import AsciiFace from "./components/AsciiFace";
import { additionalScenarios } from "./exercises";
import { source } from "./research";

type DemoAvailability = { available: boolean; reason?: string };

const familyCallTurns = [
  {
    prompt: "What do you do first?",
    choices: ["Send the money now", "Ask for details, then decide", "Hang up and call a saved number"],
    feedback: [
      "The caller is pressuring you to act. Scammers can copy a familiar voice, so check who's calling before paying.",
      "Ask questions, but don't rely on the caller's answers alone. Check the story through a known contact.",
      "Use the number saved in your contacts. A number the caller gives you could lead back to the scammer.",
    ],
    takeaway: "Call a number you already know.",
  },
  {
    prompt: "The caller says not to tell anyone. They need a wire transfer in the next few minutes.",
    choices: ["Keep it private and act", "Call another family member", "Ask the caller to video call"],
    feedback: [
      "Someone asking you to keep an urgent payment secret is a reason to pause and contact your relative.",
      "A second trusted person can confirm whether the story makes sense.",
      "Scammers can alter video too. Call your relative on a saved number before sending money.",
    ],
    takeaway: "Check with someone else using their known contact details.",
  },
  {
    prompt: "You reach your relative on their saved number. They are safe and know nothing about the call.",
    choices: ["Report and preserve details", "Call the first number back", "Delete the messages"],
    feedback: [
      "Keep the number, time, messages, and payment details. Report through the relevant agency and financial institution.",
      "Calling the suspicious number back does not independently verify the caller.",
      "Preserve messages and details before reporting. They may help investigators.",
    ],
    takeaway: "Calling the saved number let you check the story.",
  },
] as const;

export default function Experience({ page = "home", children }: { page?: ReadingPage; children?: React.ReactNode }) {
  const [exerciseId, setExerciseId] = useState("family");
  const exercise = additionalScenarios.find(item => item.id === exerciseId);
  const callTurns = exercise?.turns ?? familyCallTurns;
  const [turn, setTurn] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [demoAvailability, setDemoAvailability] = useState<"loading" | "ready" | "unavailable">("loading");
  const [scenario, setScenario] = useState<"fictional-profile" | "fictional-scene">("fictional-profile");
  const [demoState, setDemoState] = useState<"idle" | "loading" | "error" | "ready">("idle");
  const [demoError, setDemoError] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState("");

  useEffect(() => {
    if (page === "lab") fetch("/api/demo", { cache: "no-store" })
      .then((response) => response.json() as Promise<DemoAvailability>)
      .then((availability) => {
        setDemoAvailability(availability.available ? "ready" : "unavailable");
      })
      .catch(() => {
        setDemoAvailability("unavailable");
      });
  }, [page]);

  const selectedTurn = turn >= 0 ? callTurns[turn] : null;

  function nextTurn() {
    setChoice(null);
    setTurn((current) => Math.min(current + 1, callTurns.length - 1));
  }

  function previousTurn() {
    setChoice(null);
    setTurn((current) => Math.max(current - 1, 0));
  }

  function resetCall() {
    setChoice(null);
    setTurn(0);
  }

  async function generateDemo() {
    setDemoState("loading");
    setDemoError("");
    setImageDataUrl("");
    try {
      const response = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario }),
      });
      const result = (await response.json()) as { imageDataUrl?: string; error?: string };
      if (!response.ok || !result.imageDataUrl) throw new Error(result.error || "The generation request could not be completed.");
      setImageDataUrl(result.imageDataUrl);
      setDemoState("ready");
    } catch (error) {
      setDemoError(error instanceof Error ? error.message : "The generation request could not be completed.");
      setDemoState("error");
    }
  }


  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-nav">
        <nav className="container nav-inner" aria-label="Main navigation">
          <div className="page-navigation">
            {[["/", "Home", "home"], ["/threats", "Threats", "threats"], ["/cases", "Cases", "cases"], ["/evidence", "Evidence", "evidence"], ["/protect", "Protection", "protect"], ["/call", "Scenarios", "call"], ["/lab", "Image demo", "lab"]].map(([href, label, key]) => (
              <a href={href} key={href} aria-current={page === key ? "page" : undefined}>{label}</a>
            ))}
          </div>
        </nav>
      </header>

      <main id="main">
        {(page === "home" || page === "call") && (
        <section className={`call-section ${page === "home" ? "home-call-section" : ""}`} id={page === "home" ? "top" : "call"}>
          <div className={`container call-heading ${page === "home" ? "home-call-heading" : ""}`}>
            {page === "home" ? <><h1>When a familiar voice asks for money.</h1><p>Pause, then choose what you would do.</p></> : <h1>Try a scenario</h1>}
            {page === "call" && <div className="exercise-selector" role="group" aria-label="Choose a decision scenario">{[["family", "Family emergency"], ...additionalScenarios.map(item => [item.id, item.title])].map(([id, title]) => <button type="button" className="case-filter" key={id} aria-pressed={exerciseId === id} onClick={() => { setExerciseId(id); resetCall(); }}>{title}</button>)}</div>}
          </div>
          <div className="container">
            <div className="call-opening">
              <div className="call-scene">
                <div className="scene-top">
                  <span className="scene-state">Fictional scenario / {exercise?.title ?? "Family emergency"}</span>
                  <span className="scene-count">{turn >= callTurns.length ? "RESOLVED" : `0${turn + 1} / 0${callTurns.length}`}</span>
                </div>
                <div className="opening-quote">
                  <blockquote><h3>{exercise?.quote ?? "Please. I need money now."}</h3></blockquote>
                  <p className="lead">{exercise?.context ?? "A relative says there has been an accident. You are asked to act before you can check."}</p>
                </div>
                <div className="waveform" aria-hidden="true">
                  {[22, 38, 17, 30, 40, 18, 27, 35, 12, 25, 42, 20, 33, 16, 29, 40, 19, 26, 34, 15, 24, 38, 20, 31, 13, 28, 37, 18, 26, 34, 15, 23].map((height, i) => (
                    <span key={i} style={{ "--h": `${height}px`, "--o": `${0.35 + (height / 42) * 0.55}` } as React.CSSProperties} />
                  ))}
                </div>
                <div className="wave-caption"><span>Illustrative waveform · no audio</span></div>
                <a className="source-inline" href={source(exercise?.ref ?? "ftc-voice").url} target="_blank" rel="noreferrer">Research behind this scenario</a>
              </div>
              <div className="chapter-panel" aria-live="polite">
                <div className="chapter-progress" role="img" aria-label={`Call scenario step ${Math.min(turn + 1, callTurns.length)} of ${callTurns.length}`}>
                  {callTurns.map((_, i) => <span key={i} aria-current={turn === i ? "step" : undefined} />)}
                </div>
                {turn >= callTurns.length ? (
                  <div className="chapter-turn">
                    <p className="turn-index">Scenario complete</p>
                    <p className="turn-prompt">You have finished this scenario.</p>
                    <p className="transcript-sub">Review the feedback or try another situation.</p>
                    <div className="turn-controls">
                      <a className="button button-primary" href="/protect">How to verify <ShieldCheck className="inline-icon" aria-hidden="true" /></a>
                      <button className="button button-quiet" type="button" onClick={resetCall}><RotateCcw className="inline-icon" aria-hidden="true" /> Replay</button>
                    </div>
                  </div>
                ) : selectedTurn ? (
                <div className="chapter-turn">
                  <p className="turn-index">TURN {turn + 1} / {callTurns.length}</p>
                  <p className="turn-prompt">{selectedTurn.prompt}</p>
                  <div className="choice-list" role="group" aria-label="Choose what you would do">
                    {selectedTurn.choices.map((item, index) => (
                      <button className="choice-button" key={item} type="button" aria-pressed={choice === index} onClick={() => setChoice(index)}>
                        <span>{item}</span><ArrowRight className="inline-icon choice-arrow" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                  {choice !== null && <div className="choice-feedback"><strong>{selectedTurn.takeaway}</strong><p>{selectedTurn.feedback[choice]}</p></div>}
                  <div className="turn-controls">
                    {turn > 0 ? <button className="button button-quiet" type="button" onClick={previousTurn}><ArrowLeft className="inline-icon" aria-hidden="true" /> Previous</button> : <span />}
                    {turn < callTurns.length - 1 ? <button className="button button-primary" type="button" onClick={nextTurn} disabled={choice === null}>Next <ArrowRight className="inline-icon" aria-hidden="true" /></button> : <button className="button button-primary" type="button" onClick={() => setTurn(callTurns.length)} disabled={choice === null}>Finish scenario <Check className="inline-icon" aria-hidden="true" /></button>}
                  </div>
                </div>
              ) : null}
              </div>
            </div>
          </div>
        </section>
        )}









        {page === "lab" && (
        <>
        <section className="section demo-section image-generation-section" id="demo">
          <div className="container">
            <div className="section-head">
              <h1>Generate a fictional image.</h1>
              <p>Create a fictional portrait or scene. Seeing one made here shows why a familiar face alone cannot prove who sent a message.</p>
            </div>
            <div className="demo-shell">
              <div className="demo-copy">
                <p>Fictional subjects only. No face or voice uploads.</p>
                <p className={`demo-availability ${demoAvailability}`} role="status">
                  {demoAvailability === "loading" ? "Checking the image service…" : demoAvailability === "ready" ? "Live image generation is ready." : "Image generation is offline. Please try again later."}
                </p>
                <div className="scenario-picker" role="group" aria-label="Choose a fictional image scenario">
                  <button className="scenario-option" type="button" aria-pressed={scenario === "fictional-profile"} onClick={() => setScenario("fictional-profile")}>
                    <span>Portrait</span>{scenario === "fictional-profile" ? <Check className="inline-icon" aria-hidden="true" /> : null}
                  </button>
                  <button className="scenario-option" type="button" aria-pressed={scenario === "fictional-scene"} onClick={() => setScenario("fictional-scene")}>
                    <span>Everyday scene</span>{scenario === "fictional-scene" ? <Check className="inline-icon" aria-hidden="true" /> : null}
                  </button>
                </div>
                <button className="button button-primary" type="button" onClick={generateDemo} disabled={demoState === "loading" || demoAvailability !== "ready"}>
                  {demoState === "loading" ? <><span className="spinner" aria-hidden="true" /> Generating</> : <><Sparkles className="inline-icon" aria-hidden="true" /> Generate image</>}
                </button>
              </div>
              <div className="demo-stage" aria-live="polite">
                {demoState === "ready" && imageDataUrl ? (
                  <figure style={{ margin: 0 }}>
                    {/* Provider output is remote and returned only after the server validates it. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="demo-image" src={imageDataUrl} alt="AI-generated fictional image for the educational demonstration" />
                    <figcaption className="demo-output-caption"><span>Generated demonstration image</span><span className="demo-badge">AI generated</span></figcaption>
                  </figure>
                ) : (
                  <div className="demo-empty">
                    <div className="generation-preview"><span>Your image</span><h3>{scenario === "fictional-profile" ? "A portrait of a fictional person" : "A fictional kitchen scene"}</h3><p>{scenario === "fictional-profile" ? "A fictional adult portrait, with a neutral background and natural light." : "A fictional person looking at a phone in a quiet kitchen."}</p></div>
                    <p className="demo-status">{demoState === "loading" ? "Creating one image. This can take a few seconds." : demoState === "error" ? demoError : demoAvailability === "ready" ? "Your result will appear here, labeled as AI-generated." : "No image has been generated."}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
        <div className="lab-stage"><AsciiFace className="lab-face" /><VisualLearning page="lab" /></div>
        </>
        )}


        {children ?? (page !== "lab" && <VisualLearning page={page} />)}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <nav className="footer-nav" aria-label="More"><a href="/references">References</a><a href="/voice">Voice demo</a><a href="/findings">Findings</a><a href="/legal">Legal</a><a href="/research-notes">Research notes</a><a href="/project">About the project</a></nav>
        </div>
      </footer>
    </div>
  );
}

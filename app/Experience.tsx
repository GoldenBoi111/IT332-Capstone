"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, RotateCcw, ShieldCheck, Sparkles, Video } from "lucide-react";
import type { ReadingPage } from "./components/ResearchReading";
import VisualLearning, { type ThreatLessonTopic } from "./components/VisualLearning";
import AsciiFace from "./components/AsciiFace";
import CallAudio from "./components/CallAudio";
import { additionalScenarios } from "./exercises";
import { familyDialogue, familyFailureDialogue, familyVideoTurn } from "./family-dialogue";
import { source } from "./research";

type DemoAvailability = { available: boolean };
type ScenarioTurn = {
  prompt: string;
  choices: readonly string[];
  feedback: readonly string[];
  takeaway: string;
  consequences?: Partial<Record<number, string>>;
};

const lessonSteps = [
  { href: "/", label: "Scam scenario", stage: "scenario" },
  { href: "/threats/voice-cloning", label: "Voice cloning", stage: "voice-cloning" },
  { href: "/voice", label: "Voice Lab", stage: "voice" },
  { href: "/threats/deepfakes", label: "Deepfakes", stage: "deepfakes" },
  { href: "/threats/digital-impersonation", label: "Digital impersonation", stage: "digital-impersonation" },
] as const;

const familyCallTurns = [
  {
    prompt: "What do you say first?",
    choices: ["Okay, I'll send the money now.", "What happened? Tell me where you are.", "I'm going to hang up and call you on the number I have saved."],
    consequences: { 0: "You sent the money before calling your relative. The payment went to the impersonator." },
    feedback: [
      "The caller is pressuring you to act. Scammers can copy a familiar voice, so check who's calling before paying.",
      "Ask questions, but don't rely on the caller's answers alone. Check the story through a known contact.",
      "Use the number saved in your contacts. A number the caller gives you could lead back to the scammer.",
    ],
    takeaway: "Call a number you already know.",
  },
  {
    prompt: "How do you reply to the pressure?",
    choices: ["Okay, I'll keep it between us and send it.", "I'm going to check with someone in the family first.", "Can you switch to a video call so I can see you?"],
    consequences: { 0: "You kept the request secret and sent the money. Your relative had never asked for it." },
    feedback: [
      "Pause before paying. Verify the request with your relative through a number you already know.",
      "A second trusted person can confirm whether the story makes sense.",
      "Scammers can alter video too. Call your relative on a saved number before sending money.",
    ],
    takeaway: "Check with someone else using their known contact details.",
  },
  {
    prompt: "What do you tell them you'll do next?",
    choices: ["I'm glad you're safe. I'll save the call details and report it.", "I'll call the first number back and ask who they are.", "Since you're okay, I'll delete the messages."],
    feedback: [
      "Keep the number, time, messages, and payment details. Report through the relevant agency and financial institution.",
      "Calling the suspicious number back does not independently verify the caller.",
      "Preserve messages and details before reporting. They may help investigators.",
    ],
    takeaway: "Save the details and report the attempt.",
  },
] as const;

export default function Experience({ page = "home", lesson, children }: { page?: ReadingPage; lesson?: ThreatLessonTopic; children?: React.ReactNode }) {
  const guideStage = lesson ?? (page === "home" || page === "call" ? "scenario" : page);
  const [exerciseId, setExerciseId] = useState("family");
  const exercise = additionalScenarios.find(item => item.id === exerciseId);
  const callTurns = exercise?.turns ?? familyCallTurns;
  const [turn, setTurn] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const videoFrame = useRef<HTMLElement>(null);
  const focusQuestion = useRef(false);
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

  const choice = answers[turn];
  const familyScene = exercise ? undefined : familyDialogue[turn]?.[turn === 0 ? 0 : answers[turn - 1]];
  const conversation = familyScene ?? exercise?.turns[turn];
  const videoBranch = familyScene?.clip === "caller-video";
  const selectedTurn: ScenarioTurn | undefined = videoBranch ? familyVideoTurn : callTurns[turn];
  const loss = choice === undefined ? undefined : selectedTurn?.consequences?.[choice];
  const showResult = !selectedTurn || loss !== undefined;
  const endingDialogue = loss ? (exercise ? undefined : familyFailureDialogue[turn]) : familyScene;

  useEffect(() => {
    if (focusQuestion.current) {
      focusQuestion.current = false;
      (videoFrame.current ?? questionHeading.current)?.focus();
    }
  }, [turn, showResult]);

  function goToTurn(next: number) {
    focusQuestion.current = true;
    setTurn(next);
  }

  function resetCall(focus = false) {
    setAnswers({});
    focusQuestion.current = focus;
    setTurn(0);
  }

  function selectReply(index: number) {
    if (selectedTurn?.consequences?.[index]) focusQuestion.current = true;
    setAnswers(current => {
      if (current[turn] === index) return current;
      const next = { ...current, [turn]: index };
      if (!exercise) {
        for (let later = turn + 1; later < callTurns.length; later++) delete next[later];
      }
      return next;
    });
  }

  function retryDecision() {
    focusQuestion.current = true;
    setAnswers(current => {
      const next = { ...current };
      for (let step = turn; step < callTurns.length; step++) delete next[step];
      return next;
    });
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
            {lessonSteps.map(({ href, label, stage }) => (
              <a href={href} key={href} aria-current={guideStage === stage ? "step" : undefined}>{label}</a>
            ))}
          </div>
        </nav>
      </header>

      <main id="main">
        {(page === "home" || page === "call") && (
        <section className={`call-section ${page === "home" ? "home-call-section" : ""}`} id={page === "home" ? "top" : "call"}>
          <div className={`container call-heading ${page === "home" ? "home-call-heading" : ""}`}>
            <h1>{page === "home" ? "When a familiar voice asks for money." : "Try a scenario"}</h1>
            {page === "call" && <div className="exercise-selector" role="group" aria-label="Choose a decision scenario">{[["family", "Family emergency"], ...additionalScenarios.map(item => [item.id, item.title])].map(([id, title]) => <button type="button" className="case-filter" key={id} aria-pressed={exerciseId === id} onClick={() => { setExerciseId(id); resetCall(); }}>{title}</button>)}</div>}
          </div>
          <div className="container">
            <div className={showResult ? "call-opening call-complete" : "call-opening"}>
              {!showResult && conversation && (
              <div className="call-scene">
                <div className="opening-quote">
                  <p className="conversation-speaker">{conversation.speaker}</p>
                  <h2>{conversation.scene}</h2>
                  {"context" in conversation && <p className="lead">{conversation.context}</p>}
                </div>
                {videoBranch && (
                  <figure className="video-call-frame" tabIndex={-1} ref={videoFrame} aria-labelledby="video-call-label">
                    <figcaption id="video-call-label"><Video size={18} aria-hidden="true" /> Video call <span>Simulated</span></figcaption>
                    <Image src="/images/family-video-call.webp" width={736} height={920} unoptimized
                      alt="A woman in a dark winter coat stands in falling snow, with red and blue patrol-car lights reflecting on her face." />
                  </figure>
                )}
                {familyScene && <CallAudio key={familyScene.clip} clip={familyScene.clip} />}
                <a className="source-inline" href={source(exercise?.ref ?? "ftc-voice").url} target="_blank" rel="noreferrer">Research behind this scenario</a>
              </div>
              )}
              <div className="chapter-panel">
                {showResult ? (
                  <div className="chapter-turn">
                    <h2 className="scenario-result-title" data-outcome={loss ? "scammed" : "safe"} tabIndex={-1} ref={questionHeading}>
                      {loss ? "You got scammed." : "Phew, that was close."}
                    </h2>
                    {loss && <p className="scenario-consequence">{loss}</p>}
                    {endingDialogue && <div className="scenario-ending">
                      {!loss && answers[1] === 2 && <p>You call your relative on the number you already had saved. They confirm they never asked for money.</p>}
                      <p className="conversation-speaker">{endingDialogue.speaker}</p>
                      <blockquote>{endingDialogue.scene}</blockquote>
                      <CallAudio key={endingDialogue.clip} clip={endingDialogue.clip} />
                    </div>}
                    {loss && selectedTurn ? (
                      <div className="choice-feedback"><strong>What to do instead</strong><p>{selectedTurn.takeaway}</p></div>
                    ) : (
                      <>
                        <h3 className="turn-prompt">What to remember</h3>
                        <ol className="scenario-recap">
                          {callTurns.map(step => <li key={step.takeaway}>{step.takeaway}</li>)}
                        </ol>
                      </>
                    )}
                    <div className="turn-controls">
                      {loss ? (
                        <button className="button button-quiet" type="button" onClick={retryDecision}><ArrowLeft className="inline-icon" aria-hidden="true" /> Try this step again</button>
                      ) : (
                        <button className="button button-quiet" type="button" onClick={() => goToTurn(callTurns.length - 1)}><ArrowLeft className="inline-icon" aria-hidden="true" /> Review answers</button>
                      )}
                      <button className="button button-quiet" type="button" onClick={() => resetCall(true)}><RotateCcw className="inline-icon" aria-hidden="true" /> Replay</button>
                      {exercise ? (
                        <a className="button button-primary" href="/protect">How to verify <ShieldCheck className="inline-icon" aria-hidden="true" /></a>
                      ) : (
                        <a className="button button-primary" href="/threats/voice-cloning">Next: How voice cloning works <ArrowRight className="inline-icon" aria-hidden="true" /></a>
                      )}
                    </div>
                  </div>
                ) : selectedTurn && (
                <div className="chapter-turn">
                  <p className="turn-index">Step {turn + 1} of {callTurns.length}</p>
                  <h2 className="turn-prompt" tabIndex={-1} ref={questionHeading}>{selectedTurn.prompt}</h2>
                  <div className="choice-list" role="group" aria-label="Choose your reply">
                    {selectedTurn.choices.map((item, index) => (
                      <button className="choice-button" key={item} type="button" aria-pressed={choice === index} onClick={() => selectReply(index)}>
                        <span>{item}</span>{choice === index ? <Check className="inline-icon choice-arrow" aria-hidden="true" /> : <ArrowRight className="inline-icon choice-arrow" aria-hidden="true" />}
                      </button>
                    ))}
                  </div>
                  {choice !== undefined && (
                    <div role="status">
                      <div className="conversation-reply">
                        <p className="conversation-speaker">You</p>
                        <blockquote>{selectedTurn.choices[choice]}</blockquote>
                      </div>
                      <div className="choice-feedback"><strong>{selectedTurn.takeaway}</strong><p>{selectedTurn.feedback[choice]}</p></div>
                    </div>
                  )}
                  <div className="turn-controls">
                    {turn > 0 ? <button className="button button-quiet" type="button" onClick={() => goToTurn(turn - 1)}><ArrowLeft className="inline-icon" aria-hidden="true" /> Previous</button> : <span />}
                    <button className="button button-primary" type="button" onClick={() => goToTurn(turn + 1)} disabled={choice === undefined}>
                      {turn < callTurns.length - 1 ? <>Next <ArrowRight className="inline-icon" aria-hidden="true" /></> : <>Finish scenario <Check className="inline-icon" aria-hidden="true" /></>}
                    </button>
                  </div>
                </div>
              )}
              </div>
            </div>
          </div>
        </section>
        )}









        {page === "lab" && (
        <>
        <section className="section demo-section image-generation-section" id="demo" data-availability={demoAvailability}>
          <div className="container">
            <div className="section-head">
              <h1>Image lab</h1>
              <p>Practice checking requests that come with convincing images or voices.</p>
            </div>
            {demoAvailability !== "ready" ? (
              <p role="status">{demoAvailability === "loading" ? "Checking image generation availability…" : "Image generation is currently unavailable. Try the verification exercise below."}</p>
            ) : (
            <div className="demo-shell">
              <div className="demo-copy">
                <p>Create a fictional portrait or scene.</p>
                <div className="scenario-picker" role="group" aria-label="Choose a fictional image scenario">
                  <button className="scenario-option" type="button" aria-pressed={scenario === "fictional-profile"} disabled={demoState === "loading"} onClick={() => setScenario("fictional-profile")}>
                    <span>Portrait</span>{scenario === "fictional-profile" ? <Check className="inline-icon" aria-hidden="true" /> : null}
                  </button>
                  <button className="scenario-option" type="button" aria-pressed={scenario === "fictional-scene"} disabled={demoState === "loading"} onClick={() => setScenario("fictional-scene")}>
                    <span>Everyday scene</span>{scenario === "fictional-scene" ? <Check className="inline-icon" aria-hidden="true" /> : null}
                  </button>
                </div>
                <button className="button button-primary" type="button" onClick={generateDemo} disabled={demoState === "loading"}>
                  {demoState === "loading" ? <><span className="spinner" aria-hidden="true" /> Generating</> : <><Sparkles className="inline-icon" aria-hidden="true" /> Generate image</>}
                </button>
              </div>
              <div className="demo-stage" aria-live="polite">
                {demoState === "ready" && imageDataUrl ? (
                  <figure style={{ margin: 0 }}>
                    {/* Provider output is remote and returned only after the server validates it. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="demo-image" src={imageDataUrl} alt="AI-generated fictional image for the educational demonstration" />
                    <figcaption className="demo-output-caption"><span className="demo-badge">AI-generated image</span></figcaption>
                  </figure>
                ) : (
                  <div className="demo-empty">
                    <p className="demo-status">{demoState === "loading" ? "Creating your image…" : demoState === "error" ? demoError : "The generated image will appear here."}</p>
                  </div>
                )}
              </div>
            </div>
            )}
          </div>
        </section>
        <div className={demoAvailability === "ready" ? "lab-stage" : undefined}>
          {demoAvailability === "ready" && <AsciiFace className="lab-face" />}
          <VisualLearning page="lab" />
        </div>
        </>
        )}


        {children ?? (page !== "lab" && <VisualLearning page={page} />)}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <nav className="footer-nav" aria-label="Resources">
            <a href="/call">Other scenarios</a>
            <a href="/threats">All threats</a>
            <a href="/cases">Cases</a>
            <a href="/evidence">Evidence</a>
            <a href="/protect">Protection</a>
            <a href="/lab">Image lab</a>
            <a href="/findings">Findings</a>
            <a href="/legal">Legal</a>
            <a href="/references">References</a>
            <a href="/research-notes">Research notes</a>
            <a href="/project">About the project</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

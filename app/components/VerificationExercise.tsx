"use client";

import { useState } from "react";
import { source, verificationItems } from "../research";

export default function VerificationExercise() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const item = verificationItems[index];
  const independent = index === 1;
  return <div className="verification-exercise">
    <p className="reading-meta">Practice {index + 1} of {verificationItems.length} · Fictional examples</p>
    <h3>{item.text}</h3><p>Does this check the request through a separate, trusted contact or source?</p>
    <div className="exercise-actions"><button type="button" className="button" aria-pressed={answer === true} onClick={() => setAnswer(true)}>Yes</button><button type="button" className="button" aria-pressed={answer === false} onClick={() => setAnswer(false)}>No</button></div>
    {answer !== null && <div className="exercise-feedback" role="status"><strong>{answer === independent ? "Correct. " : "Look again. "}{item.answer}</strong><p>{item.explanation}</p><a href={source(item.ref).url} target="_blank" rel="noreferrer">Source</a></div>}
    <div className="exercise-actions"><button type="button" className="button button-primary" disabled={answer === null} onClick={() => { setIndex((index + 1) % verificationItems.length); setAnswer(null); }}>{index === verificationItems.length - 1 ? "Start again" : "Next example"}</button><span>Your answers are not saved.</span></div>
  </div>;
}

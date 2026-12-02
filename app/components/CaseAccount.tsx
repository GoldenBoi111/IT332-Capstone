import type { CaseStudy } from "../research";

export default function CaseAccount({ record }: { record: CaseStudy }) {
  return <div className="case-account">
    <dl className="case-facts"><div><dt>Target</dt><dd>{record.target}</dd></div><div><dt>Contact</dt><dd>{record.channel}</dd></div></dl>
    <h2>What happened</h2>
    <ol className="case-sequence">{record.sequence.map(step => <li key={step.title}><h3>{step.title}</h3><p>{step.detail}</p></li>)}</ol>
    <div className="case-evidence"><h2>Where AI fits</h2><p>{record.aiEvidence}</p></div>
    <div className="case-lesson"><p><strong>What to check</strong>{record.lesson}</p></div>
    <h2>Outcome and limits</h2><p>{record.impact}</p><p className="case-status">{record.status}</p><p>{record.limit}</p>
    <div className="source-row"><a className="visual-source" href={record.source} target="_blank" rel="noreferrer">{record.sourceLabel} ↗</a>{record.secondary && <a className="visual-source" href={record.secondary} target="_blank" rel="noreferrer">AP: later state acquittal ↗</a>}</div>
    <p className="research-note">Sources checked November 29, 2026. Later developments may change the case status.</p>
  </div>;
}

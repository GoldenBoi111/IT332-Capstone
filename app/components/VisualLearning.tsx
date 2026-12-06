"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight, Check, FileText, Fingerprint, Lock, Mic, Phone, Search, ShieldCheck, User, Video } from "lucide-react";
import { aiReportBars, detectionBars } from "../data";
import { bibliography, caseStudies, legalTopics, source, studies, technologies } from "../research";
import FullResearch, { type ReadingPage } from "./ResearchReading";
import DecadeChart from "./DecadeChart";
import { HumanDetectionChart, Ic3CategoryChart } from "./ResearchCharts";
import VerificationExercise from "./VerificationExercise";
import CaseCatalog from "./CaseCatalog";
import LessonNavigation from "./LessonNavigation";

function Ref({ id, label }: { id: string; label?: string }) {
  const item = source(id);
  return <a className="visual-source" href={item.url} target="_blank" rel="noreferrer">{label ?? `${item.author.split(",")[0]} (${item.year})`} ↗</a>;
}

function Header({ title }: { title: string }) {
  return <div className="learning-heading"><h1>{title}</h1></div>;
}

function ChoiceBar({ label, options, active, onChange }: { label: string; options: string[]; active: number; onChange: (index: number) => void }) {
  return <div className="learning-choices" role="group" aria-label={label}>{options.map((option, i) => <button key={option} type="button" aria-pressed={active === i} onClick={() => onChange(i)}>{option}</button>)}</div>;
}

const attackStages = [
  { title: "Borrow an identity", request: "The scammer uses someone else's name, face or voice.", control: "Check their details against your saved contacts or work directory.", icon: User },
  { title: "Start the conversation", request: "The scammer calls or messages you and says the matter is urgent or confidential.", control: "End the conversation and contact the person on a number you already know.", icon: Phone },
  { title: "Make it convincing", request: "The scammer adds a video call or introduces someone posing as a lawyer or colleague.", control: "The person they introduce could be working with them. Look up the contact yourself.", icon: Video },
  { title: "Ask for the action", request: "The scammer asks you to send money, share a login code or grant access to an account.", control: "Follow your usual payment approvals and access rules.", icon: Lock },
  { title: "Hide the trail", request: "The scammer may move the money, delete messages or contact people you know.", control: "Save the messages and payment details. Contact your bank or security team.", icon: FileText },
];

function TechnologyExplainer({ technology }: { technology: number }) {
  const tech = technologies[technology];
  const diagrams = [
    { input: "Recorded voice", center: "Voice model", output: "Speech in the copied voice", icon: Mic, takeaway: "A cloned voice can sound like someone you know." },
    { input: "Face or recorded footage", center: "Face or video editing", output: "Altered image or video", icon: Video, takeaway: "Scammers can alter a face or play edited footage during a call." },
    { input: "Stolen or invented details", center: "Combined identity details", output: "False profile or application", icon: Fingerprint, takeaway: "A profile can combine stolen details with invented ones." },
  ];
  const diagram = diagrams[technology];
  const MediaIcon = diagram.icon;
  return (
    <div className="media-explainer" aria-live="polite">
      <div className="media-flow"><div><MediaIcon aria-hidden="true" /><span>{diagram.input}</span></div><ArrowRight className="flow-arrow" aria-hidden="true" /><div className="flow-transform"><span>{diagram.center}</span>{technology === 0 ? <div className="signal-bars" aria-hidden="true">{[18, 35, 52, 28, 63, 40, 22, 48, 58, 30, 44, 20].map((height, i) => <i key={i} style={{ height }} />)}</div> : technology === 1 ? <div className="face-replacement" aria-hidden="true"><User /><ArrowRight /><User /></div> : <div className="identity-attributes" aria-hidden="true"><span>Name</span><span>Role</span><span>Profile</span></div>}</div><ArrowRight className="flow-arrow" aria-hidden="true" /><div><MediaIcon aria-hidden="true" /><span>{diagram.output}</span></div></div>
      <h2>{diagram.takeaway}</h2>
      <details className="inline-research"><summary>Technical details and limits</summary><p>{tech.process}</p><p>{tech.boundary}</p></details>
      <div className="source-row">{tech.refs.map(id => <Ref key={id} id={id} />)}</div>
    </div>
  );
}

export type ThreatLessonTopic = "voice-cloning" | "deepfakes";

const threatLessons = {
  "voice-cloning": {
    title: "How voice cloning works",
    intro: "The familiar voice in the opening scenario was generated. Voice cloning uses a recording as a reference to create new speech that sounds like the speaker.",
    technology: 0,
    previous: { href: "/", label: "Scam scenario" },
    next: { href: "/voice", label: "Try the Voice Lab" },
  },
  deepfakes: {
    title: "Deepfakes",
    intro: "A voice clone changes what someone appears to say. A visual deepfake can also change who appears on screen or what they appear to do.",
    technology: 1,
    previous: { href: "/voice", label: "Voice Lab" },
    next: { href: "/lab#lab", label: "Practice verifying a request" },
  },
} as const;

export function ThreatLesson({ topic }: { topic: ThreatLessonTopic }) {
  const lesson = threatLessons[topic];
  return <section className="learning-section"><div className="container">
    <Header title={lesson.title} />
    <p className="reading-lead">{lesson.intro}</p>
    <TechnologyExplainer technology={lesson.technology} />
    {topic === "deepfakes" && (
      <div className="deepfake-example">
        <Image src="/images/family-video-call.webp" width={736} height={920} unoptimized
          alt="AI-generated still of a caller in a winter coat, lit by police lights on a snowy roadside." />
        <div>
          <h2>When a caller switches to video</h2>
          <p>This AI-generated still appeared on one path through the opening scenario. A convincing face and setting can make the story feel real. If someone asks you for money or access on a video call, verify the request using a contact you already trust.</p>
          <Ref id="fbi-alert" label="FBI guidance on impersonation" />
        </div>
      </div>
    )}
    <LessonNavigation previous={lesson.previous} next={lesson.next} />
  </div></section>;
}

function ThreatExplorer() {
  const [technology, setTechnology] = useState(0);
  const [stage, setStage] = useState(0);
  const [showDefense, setShowDefense] = useState(false);
  const StageIcon = attackStages[stage].icon;
  return <>
    <Header title="Threats" />
    <ChoiceBar label="Explore a technology" options={["Cloned voice", "Altered video", "False identity"]} active={technology} onChange={setTechnology} />
    <TechnologyExplainer technology={technology} />
    <div className="learning-subheading"><h2>How the scam unfolds</h2></div>
    <div className="attack-path" role="group" aria-label="Attack stages">{attackStages.map((item, i) => { const Icon = item.icon; return <button key={item.title} type="button" aria-pressed={stage === i} onClick={() => { setStage(i); setShowDefense(false); }}><Icon aria-hidden="true" /><span>{item.title}</span>{i < attackStages.length - 1 && <ArrowRight className="path-connector" aria-hidden="true" />}</button>; })}</div>
    <div className={`attack-detail ${showDefense ? "defense-visible" : ""}`} aria-live="polite"><StageIcon aria-hidden="true" /><div><h3>{showDefense ? "How to respond" : attackStages[stage].title}</h3><p>{showDefense ? attackStages[stage].control : attackStages[stage].request}</p></div><button type="button" className="button" aria-pressed={showDefense} onClick={() => setShowDefense(!showDefense)}>{showDefense ? "Show the scam" : "Show how to respond"}</button></div>
    <div className="source-row"><Ref id="sdny" /><Ref id="knowbe4" /><Ref id="ftc-recovery" /></div>
  </>;
}

function EvidenceExplorer() {
  const [view, setView] = useState(0);
  const [study, setStudy] = useState(0);
  const current = studies[study];
  const resultLabels = ["55.54%", "73%", "48.2%", "Wrong model advice", "45-50%"];
  const resultDescriptions = ["deepfake samples correctly identified", "fake speech samples identified in this experiment", "accuracy in the first face-classification experiment", "when the model gives an incorrect prediction", "reported relative AUC declines across modalities"];
  return <>
    <Header title="Evidence" />
    <ChoiceBar label="Evidence view" options={["Ten-year trend", "Human & AI detection", "AI-linked reports"]} active={view} onChange={setView} />
    {view === 0 && <div className="evidence-view"><div className="trend-context"><span><strong>15.7×</strong>reported losses</span><span><strong>3.4×</strong>complaints</span><p>2016 → 2025, using rounded published endpoints.<br />IC3 includes all reported Internet-crime categories here. This chart cannot tell us how much involved AI.</p></div><DecadeChart /><div className="source-row"><Ref id="ic3-2016" /><Ref id="ic3-2025" /></div></div>}
    {view === 1 && <div className="evidence-view"><div className="study-picker" role="group" aria-label="Choose a study">{["Pooled studies", "Speech", "Faces", "Model advice", "Real-world models"].map((label, i) => <button type="button" aria-pressed={study === i} key={label} onClick={() => setStudy(i)}>{label}</button>)}</div><div className="study-focus" aria-live="polite"><div className="study-result"><span>{source(current.ref).kind}</span><strong>{resultLabels[study]}</strong><p>{resultDescriptions[study]}</p></div><div><h2>{current.title}</h2><p>{current.interpretation}</p><p className="study-boundary">{current.limit}</p><Ref id={current.ref} label="Read the study" /></div></div>{study === 0 && <><HumanDetectionChart data={[...detectionBars]} /><p className="research-note">Participants correctly identified 55.54% of the fake samples in the pooled studies (95% CI 48.87-62.10%). The paper reports 60.60% accuracy when it includes real samples too. The dashed line shows the 50% rate from random binary guesses.</p></>}<details className="inline-research"><summary>Study sample and results</summary><p>{current.sample}</p><p>{current.result}</p></details></div>}
    {view === 2 && <div className="evidence-view"><div className="reporting-pair"><div><strong>22,364</strong><span>IC3 complaints mentioning AI</span></div><div><strong>$893.3M</strong><span>adjusted losses in those complaints</span></div></div><div className="scope-boundary"><span>AI reference</span><span aria-hidden="true">≠</span><span>Confirmed deepfake</span></div><p className="research-note">The FBI counted complaints that mentioned AI in 2025. Some involved uses other than cloned voices or altered video.</p><Ic3CategoryChart data={[...aiReportBars]} /><Ref id="ic3-2025" label="FBI IC3 2025 Annual Report, pages 39–41" /><details className="inline-research"><summary>FTC figures</summary><p>The FTC recorded 845,806 imposter-scam reports and $2.95B in reported losses in 2024. Those figures don't identify which scams used AI. Some reports may overlap with IC3, so we keep the totals separate.</p><Ref id="sentinel" /></details></div>}
  </>;
}

const protectionPaths = [
  { title: "A family emergency", request: "“Send money now. Don’t tell anyone.”", steps: ["End the incoming call.", "Call the person on a saved number.", "If unreachable, check with another trusted contact."], precaution: "Agree on a private verification phrase before an emergency.", ref: "ftc-voice" },
  { title: "A workplace transfer", request: "“The deal is confidential. Skip the usual approval.”", steps: ["Pause the transfer.", "Contact finance through the existing directory.", "Keep dual approval and payee checks in place."], precaution: "An attorney introduced by the caller is still part of that request.", ref: "sdny" },
  { title: "A new hire", request: "“I need extra access to finish setup.”", steps: ["Keep initial access restricted.", "Review identity, address and endpoint inconsistencies.", "Escalate unusual behavior through security and HR."], precaution: "A successful video interview does not make device activity safe.", ref: "knowbe4" },
  { title: "Money already sent", request: "The request was false. A payment has left the account.", steps: ["Contact your payment provider immediately.", "Ask about a recall, reversal or freeze.", "Preserve messages and transaction references."], precaution: "Recovery is not guaranteed. Report the incident and secure exposed accounts.", ref: "ftc-recovery" },
];

function ProtectionExplorer() {
  const [situation, setSituation] = useState(0);
  const [done, setDone] = useState<number[]>([]);
  const path = protectionPaths[situation];
  return <>
    <Header title="Protect yourself" />
    <ChoiceBar label="Choose your situation" options={protectionPaths.map(item => item.title)} active={situation} onChange={i => { setSituation(i); setDone([]); }} />
    <div className="protection-workspace"><div className="request-fragment"><Phone aria-hidden="true" /><h2>{path.request}</h2><div className="broken-trust"><span>Incoming request</span><span aria-hidden="true">↛</span><span>Automatic approval</span></div><p>{path.precaution}</p><Ref id={path.ref} /></div><div className="protection-checklist"><h2>Steps to take</h2><p>Check off each step as you practice.</p>{path.steps.map((step, i) => <button className="plan-step" key={`${situation}-${i}`} type="button" aria-pressed={done.includes(i)} onClick={() => setDone(done.includes(i) ? done.filter(value => value !== i) : [...done, i])}><span className="plan-check">{done.includes(i) && <Check aria-hidden="true" />}</span><span>{step}</span></button>)}<p className="plan-progress" aria-live="polite">{done.length === path.steps.length ? "Practice complete. Use a saved contact or your usual approval process." : `${done.length} of ${path.steps.length} steps checked`}</p><p className="diagram-note">Your checkmarks stay on this page until you leave. They don't report or resolve a real incident.</p></div></div>
    <div className="reporting-links"><h2>Need to report or recover?</h2><a href="https://www.ic3.gov/" target="_blank" rel="noreferrer">Internet crime <strong>FBI IC3 ↗</strong></a><a href="https://reportfraud.ftc.gov/" target="_blank" rel="noreferrer">Consumer fraud <strong>FTC ReportFraud ↗</strong></a><a href="https://www.identitytheft.gov/" target="_blank" rel="noreferrer">Identity recovery <strong>IdentityTheft.gov ↗</strong></a></div>
  </>;
}

function LegalExplorer() {
  const [active, setActive] = useState(0);
  const labels = ["Fraud", "New Jersey", "AI calls", "Intimate imagery"];
  const summaries = ["Using AI in a fraud scheme", "New Jersey’s law on deceptive media", "Consent requirements for AI calls", "Nonconsensual intimate images"];
  const topic = legalTopics[active];
  return <>
    <Header title="Legal" />
    <div className="legal-workspace"><div className="legal-index" role="group" aria-label="Legal issues">{labels.map((label, i) => <button type="button" key={label} aria-pressed={active === i} onClick={() => setActive(i)}><span>{label}</span><ArrowRight aria-hidden="true" /></button>)}</div><div className="legal-focus" aria-live="polite"><p className="reading-meta">{topic.jurisdiction}</p><h2>{summaries[active]}</h2><p>{topic.detail}</p><details className="inline-research"><summary>Who the law covers</summary><p>{topic.responsibility}</p></details><div className="source-row">{topic.refs.map(id => <Ref id={id} key={id} />)}</div></div></div>
    <div className="legal-distinction"><div><FileText aria-hidden="true" /><h3>An indictment</h3><p>Prosecutors have filed charges. The charges do not establish guilt.</p><Ref id="sdny" /></div><span aria-hidden="true">≠</span><div><ShieldCheck aria-hidden="true" /><h3>A sentence</h3><p>A court has imposed a punishment after a conviction.</p><Ref id="streamer" /></div></div><p className="research-note">Reviewed November 29, 2026. These summaries cover federal and New Jersey law for this project. The facts of a case and the requirements of each law determine the outcome.</p>
  </>;
}

function FindingsExplorer() {
  const [active, setActive] = useState(0);
  const findings = [
    { title: "Check who approved the payment.", before: "“That sounds like my manager.”", after: "“I’ll call finance before sending anything.”", detail: "A copied voice or face can persuade an employee to send money. A callback and the usual payment checks give the employee a way to confirm the request.", ref: "sdny", link: "/call", action: "Try the workplace scenario" },
    { title: "Check what the crime total includes.", before: "“These losses went up because of AI.”", after: "“Does the report say which scams used AI?”", detail: "The ten-year IC3 chart includes all reported Internet crime. Its separate AI category includes more than confirmed deepfake incidents.", ref: "ic3-2025", link: "/evidence", action: "Inspect the source data" },
    { title: "Check the detector’s test results.", before: "“The model says it is genuine.”", after: "“Was this detector tested on videos like this one?”", detail: "A detector may do well on its test dataset and miss fakes shared online. Even a good score cannot confirm who approved a transfer.", ref: "eval", link: "/lab", action: "Practice judging the evidence" },
  ];
  const item = findings[active];
  return <>
    <Header title="Findings" />
    <ChoiceBar label="Choose a finding" options={["Verify the request", "Check the statistics", "Check the detector"]} active={active} onChange={setActive} />
    <div className="finding-focus" aria-live="polite"><h2>{item.title}</h2><div className="thinking-shift"><div><span>Initial reaction</span><p>{item.before}</p></div><ArrowRight aria-hidden="true" /><div><span>Follow-up check</span><p>{item.after}</p></div></div><p>{item.detail}</p><Ref id={item.ref} /><a className="button button-primary" href={item.link}>{item.action}<ArrowRight aria-hidden="true" /></a></div>
  </>;
}

function ReferenceExplorer() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(0);
  const categories = ["All sources", "Research", "Government & law", "Technical & other"];
  const visible = bibliography.filter(item => `${item.author} ${item.title} ${item.year}`.toLowerCase().includes(query.trim().toLowerCase()) && (category === 0 || (category === 1 ? /research/i.test(item.kind) : category === 2 ? /government|statute|legislation|regulatory|enforcement|indictment|sentencing|advisory|consumer guidance/i.test(item.kind) : /specification|technical|first-party|news/i.test(item.kind))));
  return <><Header title="References" /><label className="reference-search"><Search aria-hidden="true" /><span className="sr-only">Search references</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try voice, 2024, or New Jersey" /></label><ChoiceBar label="Source category" options={categories} active={category} onChange={setCategory} /><p className="result-count" aria-live="polite">{visible.length} sources</p><div className="reference-results">{visible.map(item => <details key={item.id} className="reference-record"><summary><span>{item.year}</span><span><strong>{item.title}</strong><small>{item.author}</small></span><span className="reference-kind">{item.kind}</span></summary><p>{item.note}</p><a className="visual-source" href={item.url} target="_blank" rel="noreferrer">Open original source ↗</a></details>)}</div>{!visible.length && <p>No matching sources. Try a broader topic or a different category.</p>}</>;
}

function ProjectOverview() {
  return <>
    <Header title="About the project" />
    <div className="project-journey">
      <div><Search aria-hidden="true" /><h2>Research</h2><p>We used government reports, original studies and accounts from the organizations involved.</p></div>
      <ArrowRight aria-hidden="true" />
      <div><FileText aria-hidden="true" /><h2>Analyze</h2><p>We compared how the scams worked and checked what each statistic measured.</p></div>
      <ArrowRight aria-hidden="true" />
      <div><Fingerprint aria-hidden="true" /><h2>Practice</h2><p>We turned the research into exercises about checking suspicious requests.</p></div>
    </div>
    <div className="research-takeaway">
      <h2>Explore the site</h2>
      <div className="demo-route">
        <a href="/call">Practice a scenario</a>
        <ArrowRight aria-hidden="true" />
        <a href="/lab">Try the verification exercise</a>
        <ArrowRight aria-hidden="true" />
        <a href="/evidence">Inspect the data</a>
      </div>
    </div>
  </>;
}

const noteTopics: { page: ReadingPage; label: string }[] = [
  { page: "home", label: "Overview" },
  { page: "threats", label: "Threats" },
  { page: "cases", label: "Cases" },
  { page: "evidence", label: "Evidence" },
  { page: "protect", label: "Protection" },
  { page: "call", label: "Scenarios" },
  { page: "lab", label: "Image lab" },
  { page: "legal", label: "Legal" },
  { page: "findings", label: "Findings" },
  { page: "project", label: "Project" },
];

function ResearchNotes() {
  const [topic, setTopic] = useState(0);
  return <section className="learning-section research-notes-page"><div className="container">
    <Header title="Research notes" />
    <label className="year-explorer note-topic">Topic <select value={topic} onChange={event => setTopic(Number(event.target.value))}>{noteTopics.map((item, index) => <option value={index} key={item.page}>{item.label}</option>)}</select></label>
    <FullResearch page={noteTopics[topic].page} />
  </div></section>;
}

export default function VisualLearning({ page }: { page: ReadingPage }) {
  if (page === "research") return <ResearchNotes />;
  if (page === "home") return null;
  if (page === "call") return <section className="learning-section"><div className="container"><div className="debrief-strip"><Phone aria-hidden="true" /><span>Familiar voice or face</span><span>≠</span><ShieldCheck aria-hidden="true" /><span>Verified request</span></div></div></section>;
  return <section className="learning-section" id={page}><div className="container">
    {page === "threats" && <ThreatExplorer />}
    {page === "cases" && <CaseCatalog />}
    {page === "evidence" && <EvidenceExplorer />}
    {page === "protect" && <ProtectionExplorer />}
    {page === "legal" && <LegalExplorer />}
    {page === "findings" && <FindingsExplorer />}
    {page === "references" && <ReferenceExplorer />}
    {page === "project" && <ProjectOverview />}
    {page === "lab" && <><h2 className="verification-heading">Which checks verify the request?</h2><VerificationExercise /></>}

  </div></section>;
}

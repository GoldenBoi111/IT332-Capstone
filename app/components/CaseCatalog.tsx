"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import type { CaseStudy } from "../research";
import { caseFilters } from "../case-details";
import CaseAccount from "./CaseAccount";

export default function CaseCatalog() {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [records, setRecords] = useState<CaseStudy[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const topic = params.get("topic");
    if (topic && (caseFilters.some(([id]) => id === topic) || ["image-impersonation", "family-emergency"].includes(topic))) setFilter(topic);
    setQuery((params.get("q") ?? "").slice(0, 120));
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setState("loading");
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ topic: filter, q: query });
        const response = await fetch(`/api/cases?${params}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Catalog unavailable");
        const data = await response.json();
        setRecords(data.records);
        setState("ready");
        const visibleParams = new URLSearchParams();
        if (filter !== "all") visibleParams.set("topic", filter);
        if (query.trim()) visibleParams.set("q", query.trim());
        window.history.replaceState(null, "", `/cases${visibleParams.size ? `?${visibleParams}` : ""}`);
      } catch { if (!controller.signal.aborted) setState("error"); }
    }, 180);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [filter, query, retry]);
  return <>
    <div className="learning-heading"><h1>Cases</h1></div>
    <label className="reference-search case-search">Search the catalog<input type="search" value={query} maxLength={120} placeholder="Try CEO, hiring or New Hampshire" onChange={event => setQuery(event.target.value)} /></label>
    <div className="case-filters" role="group" aria-label="Filter case records by topic">{caseFilters.map(([id, label]) => <button className="case-filter" type="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}</div>
    <p className="result-count" role="status">{state === "loading" ? "Loading records…" : state === "ready" ? `${records.length} records` : "The catalog could not load."}</p>
    {state === "error" && <button type="button" className="button" onClick={() => setRetry(retry + 1)}>Try again</button>}
    <div className="case-gallery" aria-busy={state === "loading"}>{state === "ready" && records.map(item => <details className="case-row visual-case" key={item.id}>
      <summary className="case-summary"><span className="case-context"><span>{item.year}</span><span>{item.kind}</span></span><h2>{item.title}</h2><p className="case-location">{item.location}</p><p className="case-preview">{item.description}</p><span className="case-amount"><strong>{item.amount}</strong><span>{item.unit}</span></span><span className="case-route"><span>{item.identity}</span><ArrowRight aria-hidden="true" /><span>{item.action}</span></span><span className="case-open-label">Open case <span aria-hidden="true">+</span></span></summary>
      <div className="case-details"><CaseAccount record={item} /><a className="text-link" href={`/cases/${item.id}`}>Link to this case <ArrowRight className="inline-icon" aria-hidden="true" /></a></div>
    </details>)}</div>
    {state === "ready" && !records.length && <p className="research-note">No matching records. Try another search or choose All records.</p>}
    <p className="research-note">All amounts are in USD. Reported losses, allegations and fines describe different outcomes; do not add them together.</p>
  </>;
}

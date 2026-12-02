"use client";

import { useState } from "react";
import { decade, source } from "../research";

export default function DecadeChart() {
  const [metric, setMetric] = useState<"lossBillions" | "complaints">("lossBillions");
  const [selected, setSelected] = useState(9);
  const maximum = metric === "lossBillions" ? 25 : 1200000;
  const format = (value: number) => metric === "lossBillions" ? `$${value}B` : value.toLocaleString("en-US");
  const csv = "Year,Complaints,Reported loss (USD billions; nominal rounded),Source\n" + decade.map(row => `${row.year},${row.complaints},${row.lossBillions},${source(row.source).url}`).join("\n");
  return <div className="research-chart-panel decade-panel">
    <div className="research-chart-heading"><h3>Internet-crime reports, 2016-2025</h3><div className="chart-switch" role="group" aria-label="Chart measure">
      <button type="button" aria-pressed={metric === "lossBillions"} onClick={() => setMetric("lossBillions")}>Reported losses</button>
      <button type="button" aria-pressed={metric === "complaints"} onClick={() => setMetric("complaints")}>Complaints</button>
    </div></div>
    <svg className="decade-svg" viewBox="0 0 900 340" role="img" aria-label={`FBI IC3 ${metric === "lossBillions" ? "nominal reported losses" : "complaint counts"}, 2016–2025. Full values and original report links follow in the table.`}>
      {[0, .25, .5, .75, 1].map(fraction => <g key={fraction}><line x1="82" x2="875" y1={280 - fraction * 240} y2={280 - fraction * 240} stroke="var(--color-rule)" /><text x="68" y={285 - fraction * 240} textAnchor="end" fill="var(--color-muted)" fontSize="12">{metric === "lossBillions" ? `$${maximum * fraction}B` : `${maximum * fraction / 1000}k`}</text></g>)}
      {decade.map((row, i) => <g key={row.year}><rect x={100 + i * 77} y={280 - row[metric] / maximum * 240} width="44" height={row[metric] / maximum * 240} fill={i === selected ? "var(--color-accent)" : "var(--color-cool)"}><title>{`${row.year}: ${format(row[metric])}`}</title></rect><text x={122 + i * 77} y="308" textAnchor="middle" fill="var(--color-ink-2)" fontSize="12">{row.year}</text></g>)}
    </svg>
    <div className="decade-mobile-bars" role="list" aria-label={`Annual ${metric === "lossBillions" ? "reported losses" : "complaints"}`}>
      {decade.map((row, i) => <div className="decade-mobile-row" role="listitem" key={row.year}><span>{row.year}</span><span className="decade-mobile-track" aria-hidden="true"><span style={{ width: `${row[metric] / maximum * 100}%`, background: i === selected ? "var(--color-accent)" : "var(--color-cool)" }} /></span><span>{metric === "lossBillions" ? `$${row.lossBillions.toFixed(row.year === 2016 ? 2 : 1)}B` : `${(row.complaints / 1000).toFixed(0)}k`}</span></div>)}
      <p>The table below has the full figures.</p>
    </div>
    <label className="year-explorer">Choose a year <select value={selected} onChange={event => setSelected(Number(event.target.value))}>{decade.map((row, i) => <option key={row.year} value={i}>{row.year}</option>)}</select></label>
    <p className="year-reading" aria-live="polite"><strong>{decade[selected].year}</strong>: {decade[selected].complaints.toLocaleString("en-US")} complaints; ${decade[selected].lossBillions}B reported losses. <a href={source(decade[selected].source).url} target="_blank" rel="noreferrer">Read the source report</a>.</p>
    <p className="chart-caveat">These are all Internet-crime complaints filed with IC3, including reports from outside the U.S. We can't tell from these totals how much involved AI. Losses use rounded dollar amounts with no inflation adjustment. Reporting changes and differences between cases can also affect the totals.</p>
    <details className="chart-data-table"><summary>Data table and sources</summary><div className="table-scroll"><table><caption>IC3 annual reporting series, 2016–2025</caption><thead><tr><th scope="col">Year</th><th scope="col">Complaints</th><th scope="col">Losses (USD billions)</th><th scope="col">Source</th></tr></thead><tbody>{decade.map(row => <tr key={row.year}><th scope="row">{row.year}</th><td>{row.complaints.toLocaleString("en-US")}</td><td>{row.lossBillions}</td><td><a href={source(row.source).url} target="_blank" rel="noreferrer">IC3 report</a></td></tr>)}</tbody></table></div></details>
    <p className="data-source">For 2020, we use the $4.2B figure in the FBI’s later, 2022 report. The original 2020 introduction said losses exceeded $4.1B.</p>
    <a className="source-inline" download="ic3-2016-2025.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}>Download the data as CSV</a>
  </div>;
}

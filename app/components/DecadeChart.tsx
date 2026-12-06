"use client";

import { useEffect, useRef, useState } from "react";
import { LineChart } from "echarts/charts";
import { AriaComponent, GridComponent, TooltipComponent } from "echarts/components";
import type { EChartsOption } from "echarts";
import { graphic, init, use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { decade, source } from "../research";

use([LineChart, AriaComponent, GridComponent, TooltipComponent, CanvasRenderer]);

type Metric = "lossBillions" | "complaints";

function cssColor(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return fallback;
  context.fillStyle = fallback;
  context.fillStyle = value;
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
  return `rgb(${red}, ${green}, ${blue})`;
}

function withAlpha(color: string, alpha: number) {
  const match = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  return match ? `rgba(${match[1]}, ${match[2]}, ${match[3]}, ${alpha})` : color;
}

function formatMetric(metric: Metric, value: number) {
  return metric === "lossBillions"
    ? `$${value.toLocaleString("en-US", { maximumFractionDigits: 3 })}B`
    : value.toLocaleString("en-US");
}

function buildTrendOption(metric: Metric, selected: number): EChartsOption {
  const ink = cssColor("--color-ink", "#f3efe6");
  const muted = cssColor("--color-muted", "#a6a19a");
  const rule = cssColor("--color-rule", "#4a4844");
  const cool = cssColor("--color-cool", "#a6c8e8");
  const accent = cssColor("--color-accent", "#e3a56f");
  const paper = cssColor("--color-paper-2", "#242321");
  const maximum = metric === "lossBillions" ? 25 : 1_200_000;
  const interval = metric === "lossBillions" ? 5 : 300_000;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return {
    animationDuration: reducedMotion ? 0 : 850,
    animationEasing: "cubicOut",
    aria: { enabled: true, decal: { show: true } },
    grid: { left: 16, right: 24, top: 38, bottom: 16, containLabel: true },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "line", lineStyle: { color: muted, type: "dashed" } },
      backgroundColor: paper,
      borderColor: rule,
      textStyle: { color: ink, fontFamily: "Atkinson Hyperlegible Mono, monospace" },
      valueFormatter: (value) => metric === "lossBillions"
        ? `${formatMetric(metric, Number(value))} reported losses`
        : `${formatMetric(metric, Number(value))} complaints`,
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: decade.map((row) => row.year),
      axisLabel: { color: muted, fontSize: 11, fontFamily: "Atkinson Hyperlegible Mono, monospace", formatter: (value: string | number) => `’${String(value).slice(-2)}` },
      axisLine: { lineStyle: { color: rule } },
      axisTick: { show: false },
      axisPointer: { label: { backgroundColor: paper, color: ink } },
    },
    yAxis: {
      type: "value",
      min: 0,
      max: maximum,
      interval,
      axisLabel: {
        color: muted,
        fontSize: 10,
        fontFamily: "Atkinson Hyperlegible Mono, monospace",
        formatter: (value: number) => metric === "lossBillions"
          ? `$${value}B`
          : value >= 1_000_000 ? `${(value / 1_000_000).toFixed(1)}M` : `${Math.round(value / 1_000)}k`,
      },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: rule, opacity: 0.66, type: "dashed" } },
    },
    series: [{
      type: "line",
      name: metric === "lossBillions" ? "Reported losses" : "Complaints",
      smooth: false,
      showSymbol: true,
      symbol: "circle",
      symbolSize: 7,
      lineStyle: { color: cool, width: 3, shadowColor: withAlpha(cool, 0.35), shadowBlur: 12 },
      areaStyle: {
        color: new graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: withAlpha(cool, 0.27) },
          { offset: 0.72, color: withAlpha(cool, 0.07) },
          { offset: 1, color: withAlpha(cool, 0) },
        ]),
      },
      emphasis: { focus: "series", itemStyle: { borderColor: paper, borderWidth: 3, shadowColor: withAlpha(accent, 0.62), shadowBlur: 16 } },
      data: decade.map((row, index) => ({
        value: row[metric],
        symbolSize: index === selected ? 12 : 7,
        itemStyle: { color: index === selected ? accent : cool },
        label: index === decade.length - 1 ? {
          show: true,
          position: "top",
          distance: 10,
          color: accent,
          fontSize: 12,
          fontWeight: 600,
          fontFamily: "Atkinson Hyperlegible Mono, monospace",
          formatter: formatMetric(metric, row[metric]),
        } : { show: false },
      })),
    }],
  };
}

export default function DecadeChart() {
  const chartRef = useRef<HTMLDivElement>(null);
  const [metric, setMetric] = useState<Metric>("lossBillions");
  const [selected, setSelected] = useState(9);
  const csv = "Year,Complaints,Reported loss (USD billions; nominal rounded),Source\n" + decade.map(row => `${row.year},${row.complaints},${row.lossBillions},${source(row.source).url}`).join("\n");

  useEffect(() => {
    const node = chartRef.current;
    if (!node) return;

    const chart = init(node, undefined, { renderer: "canvas" });
    chart.setOption(buildTrendOption(metric, selected));
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(node);

    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [metric, selected]);

  return <div className="research-chart-panel decade-panel">
    <div className="research-chart-heading"><div><h3>Internet-crime reports, 2016 to 2025</h3><span className="chart-period">FBI IC3 · all reported categories</span></div><div className="chart-switch" role="group" aria-label="Chart measure">
      <button type="button" aria-pressed={metric === "lossBillions"} onClick={() => setMetric("lossBillions")}>Reported losses</button>
      <button type="button" aria-pressed={metric === "complaints"} onClick={() => setMetric("complaints")}>Complaints</button>
    </div></div>
    <div className="echart echart-decade" ref={chartRef} role="img" aria-label={`FBI Internet Crime Complaint Center ${metric === "lossBillions" ? "nominal reported losses in billions of U.S. dollars" : "complaints"}, from 2016 to 2025. The data includes all reported Internet crime categories, not only AI-related crimes. Full values and original report links follow in the table.`} />
    <label className="year-explorer">Choose a year <select value={selected} onChange={event => setSelected(Number(event.target.value))}>{decade.map((row, i) => <option key={row.year} value={i}>{row.year}</option>)}</select></label>
    <p className="year-reading" aria-live="polite"><strong>{decade[selected].year}</strong>: {decade[selected].complaints.toLocaleString("en-US")} complaints; ${decade[selected].lossBillions}B reported losses. <a href={source(decade[selected].source).url} target="_blank" rel="noreferrer">Read the source report</a>.</p>
    <p className="chart-caveat">These are all Internet-crime complaints filed with IC3, including reports from outside the U.S. The totals do not identify how many involved AI. Losses use rounded dollar amounts with no inflation adjustment. Reporting changes and differences between cases can also affect the totals.</p>
    <details className="chart-data-table"><summary>Data table and sources</summary><div className="table-scroll"><table><caption>IC3 annual reporting series, 2016 to 2025</caption><thead><tr><th scope="col">Year</th><th scope="col">Complaints</th><th scope="col">Losses (USD billions)</th><th scope="col">Source</th></tr></thead><tbody>{decade.map(row => <tr key={row.year}><th scope="row">{row.year}</th><td>{row.complaints.toLocaleString("en-US")}</td><td>{row.lossBillions}</td><td><a href={source(row.source).url} target="_blank" rel="noreferrer">IC3 report</a></td></tr>)}</tbody></table></div></details>
    <p className="data-source">For 2020, this chart uses the $4.2B figure in the FBI's later 2022 report. The original 2020 introduction said losses exceeded $4.1B.</p>
    <a className="source-inline" download="ic3-2016-2025.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}>Download the data as CSV</a>
  </div>;
}

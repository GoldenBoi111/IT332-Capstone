"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { graphic, init, use } from "echarts/core";
import { BarChart, CustomChart } from "echarts/charts";
import { AriaComponent, GridComponent, MarkLineComponent, TooltipComponent } from "echarts/components";
import type { CustomSeriesRenderItem, EChartsOption } from "echarts";
import { CanvasRenderer } from "echarts/renderers";

use([BarChart, CustomChart, AriaComponent, GridComponent, MarkLineComponent, TooltipComponent, CanvasRenderer]);

type CountPoint = { label: string; value: number };
type DetectionPoint = { label: string; value: number; lower?: number; upper?: number };
type ThemeColors = { ink: string; muted: string; rule: string; cool: string; accent: string; paper: string };

function withAlpha(color: string, alpha: number) {
  const match = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  return match ? `rgba(${match[1]}, ${match[2]}, ${match[3]}, ${alpha})` : color;
}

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

function useChart<T>(
  ref: RefObject<HTMLDivElement | null>,
  data: T[],
  buildOption: (data: T[], colors: ThemeColors) => EChartsOption,
) {
  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const colors = {
      ink: cssColor("--color-ink", "#f2f2f2"),
      muted: cssColor("--color-muted", "#a7b1c0"),
      rule: cssColor("--color-rule", "#454a54"),
      cool: cssColor("--color-cool", "#9ab8f2"),
      accent: cssColor("--color-accent", "#efc36c"),
      paper: cssColor("--color-paper-2", "#242832"),
    };
    const chart = init(node, undefined, { renderer: "canvas" });
    chart.setOption(buildOption(data, colors));
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(node);

    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [data, ref, buildOption]);
}

const complaintOption = (data: CountPoint[], colors: ThemeColors): EChartsOption => {
  const rows = [...data].sort((a, b) => b.value - a.value);
  const topValue = Math.max(...rows.map((row) => row.value), 1);
  const axisMaximum = Math.ceil(topValue / 1000) * 1000;
  const narrow = window.innerWidth <= 500;

  return {
    animationDuration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 620,
    animationEasing: "cubicOut",
    aria: { enabled: true, decal: { show: true } },
    grid: { left: 4, right: narrow ? 58 : 82, top: 10, bottom: 22, containLabel: true },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      backgroundColor: colors.paper,
      borderColor: colors.rule,
      textStyle: { color: colors.ink, fontFamily: "Atkinson Hyperlegible Mono, monospace" },
      valueFormatter: (value) => `${Number(value).toLocaleString("en-US")} complaints`,
    },
    xAxis: {
      type: "value",
      min: 0,
      max: axisMaximum,
      interval: axisMaximum / 4,
      axisLabel: { color: colors.muted, fontSize: 11, fontFamily: "Atkinson Hyperlegible Mono, monospace", formatter: (value: number) => value === 0 ? "0" : `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k` },
      axisLine: { lineStyle: { color: colors.rule } },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: colors.rule, opacity: 0.62, type: "dashed" } },
    },
    yAxis: {
      type: "category",
      inverse: true,
      data: rows.map((row) => row.label),
      axisLabel: { color: colors.ink, fontSize: narrow ? 10 : 12, fontFamily: "Atkinson Hyperlegible Mono, monospace", margin: narrow ? 8 : 14, width: narrow ? 124 : 182, overflow: "truncate" },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [{
      type: "bar",
      data: rows.map((row, index) => ({
        name: row.label,
        value: row.value,
        itemStyle: {
          color: index < 2
            ? colors.accent
            : new graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: colors.cool }, { offset: 1, color: withAlpha(colors.cool, 0.72) }]),
          borderRadius: [0, 4, 4, 0],
        },
      })),
      barWidth: 15,
      showBackground: true,
      backgroundStyle: { color: withAlpha(colors.rule, 0.4), borderRadius: [0, 4, 4, 0] },
      label: { show: true, position: "right", distance: 10, color: colors.ink, fontSize: 11, fontFamily: "Atkinson Hyperlegible Mono, monospace", formatter: (params) => Number(params.value).toLocaleString("en-US") },
      emphasis: { focus: "series", itemStyle: { shadowBlur: 14, shadowColor: withAlpha(colors.cool, 0.34) } },
    }],
  };
};

const confidenceRenderItem = (colors: ThemeColors): CustomSeriesRenderItem => (_params, api) => {
  const category = api.value(3) as string;
  const [lowX, centerY] = api.coord([api.value(0), category]) as number[];
  const [midX] = api.coord([api.value(1), category]) as number[];
  const [highX] = api.coord([api.value(2), category]) as number[];
  const cap = 9;
  return {
    type: "group",
    children: [
      { type: "line", shape: { x1: lowX, y1: centerY, x2: highX, y2: centerY }, style: { stroke: colors.cool, lineWidth: 8, opacity: 0.82 } },
      { type: "line", shape: { x1: lowX, y1: centerY - cap, x2: lowX, y2: centerY + cap }, style: { stroke: colors.cool, lineWidth: 2 } },
      { type: "line", shape: { x1: highX, y1: centerY - cap, x2: highX, y2: centerY + cap }, style: { stroke: colors.cool, lineWidth: 2 } },
      { type: "circle", shape: { cx: midX, cy: centerY, r: 9 }, style: { fill: colors.accent, stroke: colors.paper, lineWidth: 3 } },
    ],
  };
};

const detectionOption = (data: DetectionPoint[], colors: ThemeColors): EChartsOption => ({
  animationDuration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 620,
  animationEasing: "cubicOut",
  aria: { enabled: true, decal: { show: true } },
  grid: { left: 10, right: 62, top: 16, bottom: 30, containLabel: true },
  tooltip: {
    trigger: "axis",
    axisPointer: { type: "shadow" },
    backgroundColor: colors.paper,
    borderColor: colors.rule,
    textStyle: { color: colors.ink, fontFamily: "Atkinson Hyperlegible Mono, monospace" },
    valueFormatter: (value) => `${Number(value).toFixed(2)}% pooled accuracy`,
  },
  xAxis: {
    type: "value",
    min: 0,
    max: 100,
    interval: 25,
    axisLabel: { color: colors.muted, fontSize: 11, fontFamily: "Atkinson Hyperlegible Mono, monospace", formatter: (value: number) => `${value}%` },
    axisLine: { lineStyle: { color: colors.rule } },
    axisTick: { show: false },
    splitLine: { lineStyle: { color: colors.rule, opacity: 0.62, type: "dashed" } },
  },
  yAxis: {
    type: "category",
    inverse: true,
    data: data.map((row) => row.label),
    axisLabel: { color: colors.ink, fontSize: 12, fontFamily: "Atkinson Hyperlegible Mono, monospace", margin: 14 },
    axisLine: { show: false },
    axisTick: { show: false },
  },
  series: [
    {
      type: "bar",
      name: "Deepfake sample identification",
      data: data.map((row, index) => ({
        name: row.label,
        value: row.value,
        itemStyle: { color: index === 0 ? colors.accent : colors.cool, borderRadius: [0, 4, 4, 0] },
      })),
      barWidth: 15,
      showBackground: true,
      backgroundStyle: { color: withAlpha(colors.rule, 0.4), borderRadius: [0, 4, 4, 0] },
      label: { show: true, position: "right", distance: 10, color: colors.ink, fontSize: 11, fontFamily: "Atkinson Hyperlegible Mono, monospace", formatter: (params) => `${Number(params.value).toFixed(2)}%` },
      markLine: {
        silent: true,
        symbol: "none",
        lineStyle: { color: colors.accent, width: 1.5, type: "dashed" },
        label: { show: true, formatter: "50% chance", position: "insideEndTop", color: colors.accent, fontSize: 10, fontFamily: "Atkinson Hyperlegible Mono, monospace" },
        data: [{ xAxis: 50 }],
      },
    },
    {
      type: "custom",
      name: "Overall 95% confidence interval",
      renderItem: confidenceRenderItem(colors),
      encode: { x: [0, 1, 2], y: 3 },
      data: (() => {
        const pooled = data.find((row) => row.lower !== undefined && row.upper !== undefined);
        return pooled ? [[pooled.lower!, pooled.value, pooled.upper!, pooled.label]] : [];
      })(),
      dimensions: ["lower", "estimate", "upper", "media"],
      itemStyle: { color: colors.cool, borderColor: colors.paper },
      tooltip: { show: false },
      z: 4,
    },
  ],
});

export function Ic3CategoryChart({ data }: { data: CountPoint[] }) {
  const chartRef = useRef<HTMLDivElement>(null);
  useChart(chartRef, data, complaintOption);
  const sorted = [...data].sort((a, b) => b.value - a.value);
  return <>
    <div className="echart echart-complaints" ref={chartRef} role="img" aria-label="Horizontal bar chart of the top 14 crime types among FBI IC3 complaints containing an AI reference in 2025. Investment 4,356; extortion 1,764; personal data breach 1,204; phishing or spoofing 803; harassment or stalking 763; employment 691; confidence or romance 626; non-payment or non-delivery 609; tech or customer support 574; other 504; identity theft 460; government impersonation 260; credit card or check fraud 139; business email compromise 135." />
    <details className="chart-data-table">
      <summary>View chart data</summary>
      <table><caption className="sr-only">Top 14 FBI IC3 crime types with an AI reference in 2025</caption><thead><tr><th scope="col">Crime type</th><th scope="col">Complaints</th></tr></thead><tbody>{sorted.map((row) => <tr key={row.label}><th scope="row">{row.label}</th><td>{row.value.toLocaleString("en-US")}</td></tr>)}</tbody></table>
    </details>
  </>;
}

export function HumanDetectionChart({ data }: { data: DetectionPoint[] }) {
  const chartRef = useRef<HTMLDivElement>(null);
  useChart(chartRef, data, detectionOption);
  return <>
    <div className="echart echart-detection" ref={chartRef} role="img" aria-label="Horizontal bar chart of pooled correct identification of deepfake samples: all media 55.54 percent, audio 62.08 percent, video 57.31 percent, image 53.16 percent, and text 52 percent. A dashed line marks 50 percent chance. The overall 95 percent confidence interval, 48.87 to 62.10 percent, crosses chance." />
    <details className="chart-data-table">
      <summary>View chart data</summary>
      <table><caption className="sr-only">Deepfake sample identification estimates by media type</caption><thead><tr><th scope="col">Media</th><th scope="col">Deepfake identification</th><th scope="col">95% confidence interval</th></tr></thead><tbody>{data.map((row) => <tr key={row.label}><th scope="row">{row.label}</th><td>{row.value.toFixed(2)}%</td><td>{row.lower !== undefined && row.upper !== undefined ? `${row.lower.toFixed(2)} to ${row.upper.toFixed(2)}%` : "Not shown in this chart"}</td></tr>)}</tbody></table>
    </details>
  </>;
}
